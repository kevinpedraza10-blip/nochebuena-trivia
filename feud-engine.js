// 100 Mexicanos Dijeron (Family Feud) game engine & Spanish fuzzy answer matcher

const STOPWORDS = new Set([
  'el', 'la', 'los', 'las', 'un', 'una', 'unos', 'unas', 'de', 'del', 'al',
  'con', 'en', 'por', 'para', 'mi', 'mis', 'tu', 'tus', 'su', 'sus', 'que',
  'a', 'y', 'o', 'e', 'u', 'me', 'te', 'se', 'lo', 'le', 'les', 'muy', 'mas'
]);

function normalizeEs(str) {
  return String(str || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function stripStopwords(norm) {
  return norm
    .split(' ')
    .filter((w) => w && !STOPWORDS.has(w))
    .join(' ');
}

function levenshtein(a, b) {
  const m = a.length;
  const n = b.length;
  if (m === 0) return n;
  if (n === 0) return m;
  const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
    }
  }
  return dp[m][n];
}

function tokensMatch(inputClean, inputWords, candidateNorm) {
  if (!candidateNorm) return false;
  const candClean = stripStopwords(candidateNorm) || candidateNorm;
  if (!inputClean || !candClean) return false;

  if (inputClean === candClean) return true;
  if (candClean.length >= 4 && inputClean.includes(candClean)) return true;
  if (inputClean.length >= 4 && candClean.includes(inputClean)) return true;

  const candWords = candClean.split(' ').filter((w) => w.length >= 3);
  for (const iw of inputWords) {
    if (iw.length < 3) continue;
    for (const cw of candWords) {
      if (iw === cw) return true;
      if (iw.length >= 4 && cw.length >= 4) {
        if (iw.startsWith(cw) || cw.startsWith(iw)) return true;
        const maxDist = Math.min(iw.length, cw.length) >= 6 ? 2 : 1;
        if (levenshtein(iw, cw) <= maxDist) return true;
      }
    }
  }
  return false;
}

function matchFeudAnswer(board, revealed, rawInput) {
  const norm = normalizeEs(rawInput);
  if (!norm) return { matched: false };
  const clean = stripStopwords(norm) || norm;
  const words = clean.split(' ').filter(Boolean);

  for (let i = 0; i < board.answers.length; i++) {
    const ans = board.answers[i];
    const candidates = [ans.text, ...(ans.synonyms || [])].map(normalizeEs);
    const hit = candidates.some((c) => tokensMatch(clean, words, c));
    if (hit) {
      if (revealed[i]) {
        return { matched: false, alreadyRevealed: true, index: i, answer: ans };
      }
      return { matched: true, index: i, answer: ans };
    }
  }
  return { matched: false };
}

function getActiveFamiliesMap(room, familyMap) {
  const byFam = new Map();
  for (const p of room.players.values()) {
    const fid = p.familyId || 'invitados';
    if (!byFam.has(fid)) {
      const info = familyMap.get(fid) || { id: fid, name: 'Invitados', color: '#7A3E65' };
      byFam.set(fid, { familyId: fid, name: info.name, color: info.color, members: [] });
    }
    byFam.get(fid).members.push(p);
  }
  return byFam;
}

function pickNextMember(room, familyBucket) {
  if (!room.feudTurnCursor) room.feudTurnCursor = {};
  const fid = familyBucket.familyId;
  const members = familyBucket.members;
  if (!members.length) return null;
  const idx = (room.feudTurnCursor[fid] || 0) % members.length;
  room.feudTurnCursor[fid] = idx + 1;
  return members[idx];
}

function awardPotToFamily(room, familyId, potAmount) {
  if (!familyId || potAmount <= 0) return;
  for (const p of room.players.values()) {
    if ((p.familyId || 'invitados') === familyId) {
      p.score += potAmount;
      p.lastDelta = potAmount;
      p.correctCount += 1;
    } else {
      p.lastDelta = 0;
    }
  }
}

function startFeudRound(room, roundIndex, totalRounds, familyMap, clearTimersFn, broadcastFn, scheduleRoundEndFn) {
  clearTimersFn(room);
  const board = room.matchQuestions[roundIndex];
  if (!board) return false;

  const famBuckets = Array.from(getActiveFamiliesMap(room, familyMap).values());
  if (famBuckets.length === 0) return false;

  for (const p of room.players.values()) {
    p.lastDelta = 0;
  }

  const multiplier = roundIndex === totalRounds - 1 && totalRounds >= 2 ? 2 : 1;
  const faceoffPlayers = famBuckets.map((fb) => {
    const m = pickNextMember(room, fb);
    return {
      familyId: fb.familyId,
      familyName: fb.name,
      playerId: m.id,
      playerName: m.name,
      photoUrl: m.photoUrl
    };
  });

  room.phase = 'feud';
  room.currentIndex = roundIndex;
  room.paused = false;

  room.feud = {
    roundNumber: roundIndex + 1,
    totalRounds,
    board,
    revealed: board.answers.map(() => false),
    pot: 0,
    multiplier,
    strikes: 0,
    lastStrikeAt: 0,
    lastEvent: null,
    subPhase: faceoffPlayers.length >= 2 ? 'faceoff_buzz' : 'play_turn',
    faceoffPlayers,
    faceoffQueue: [],
    faceoffBest: null,
    faceoffAttempts: 0,
    controllingFamilyId: faceoffPlayers.length === 1 ? faceoffPlayers[0].familyId : null,
    stealingFamilyId: null,
    activeFamilyId: faceoffPlayers.length === 1 ? faceoffPlayers[0].familyId : null,
    activePlayerId: faceoffPlayers.length === 1 ? faceoffPlayers[0].playerId : null,
    winnerFamilyId: null,
    winnerFamilyName: null,
    turnEndsAt: null,
    turnDurationMs: 20000
  };

  if (room.feud.subPhase === 'play_turn') {
    startTurnTimer(room, 20000, familyMap, clearTimersFn, broadcastFn, scheduleRoundEndFn);
  }

  broadcastFn(room);
  return true;
}

function startTurnTimer(room, durationMs, familyMap, clearTimersFn, broadcastFn, scheduleRoundEndFn) {
  clearTimersFn(room);
  if (!room.feud) return;
  room.feud.turnDurationMs = durationMs;
  room.feud.turnEndsAt = Date.now() + durationMs;
  room.remainingMsWhenPaused = durationMs;
  room.timerHandle = setTimeout(() => {
    handleFeudTimeout(room, familyMap, clearTimersFn, broadcastFn, scheduleRoundEndFn);
  }, durationMs);
}

function finishFeudRound(room, winnerFamilyId, reasonEvent, familyMap, clearTimersFn, broadcastFn, scheduleRoundEndFn) {
  clearTimersFn(room);
  const f = room.feud;
  if (!f) return;

  const finalAward = winnerFamilyId ? f.pot * f.multiplier : 0;
  if (winnerFamilyId && finalAward > 0) {
    awardPotToFamily(room, winnerFamilyId, finalAward);
  }

  const famInfo = winnerFamilyId ? familyMap.get(winnerFamilyId) : null;
  f.subPhase = 'round_end';
  f.winnerFamilyId = winnerFamilyId || null;
  f.winnerFamilyName = winnerFamilyId ? (famInfo ? famInfo.name : 'Familia ganadora') : 'Sin ganador esta ronda';
  f.finalAward = finalAward;
  f.revealed = f.board.answers.map(() => true);
  f.activePlayerId = null;
  f.turnEndsAt = Date.now() + 8000;
  if (reasonEvent) f.lastEvent = { ...reasonEvent, ts: Date.now() };

  scheduleRoundEndFn(room, 8000);
  broadcastFn(room);
}

function beginPlayPhase(room, controllingFamilyId, familyMap, clearTimersFn, broadcastFn, scheduleRoundEndFn) {
  const f = room.feud;
  const byFam = getActiveFamiliesMap(room, familyMap);
  const bucket = byFam.get(controllingFamilyId) || Array.from(byFam.values())[0];
  if (!bucket) return;

  f.subPhase = 'play_turn';
  f.controllingFamilyId = bucket.familyId;
  f.activeFamilyId = bucket.familyId;
  f.strikes = 0;

  // Pick next family member (different from face-off rep if possible)
  const nextMember = pickNextMember(room, bucket);
  f.activePlayerId = nextMember ? nextMember.id : null;
  startTurnTimer(room, 20000, familyMap, clearTimersFn, broadcastFn, scheduleRoundEndFn);
  broadcastFn(room);
}

function beginStealPhase(room, familyMap, clearTimersFn, broadcastFn, scheduleRoundEndFn) {
  const f = room.feud;
  const byFam = getActiveFamiliesMap(room, familyMap);
  const others = Array.from(byFam.values()).filter((b) => b.familyId !== f.controllingFamilyId);
  if (others.length === 0) {
    // Only 1 family in room: controlling family keeps the pot
    finishFeudRound(
      room,
      f.controllingFamilyId,
      { type: 'steal_fail', text: 'Fin del tablero · ¡Puntos asegurados!' },
      familyMap,
      clearTimersFn,
      broadcastFn,
      scheduleRoundEndFn
    );
    return;
  }

  // Pick rival family with highest/next rotation
  const stealBucket = others[f.roundNumber % others.length];
  const rep = pickNextMember(room, stealBucket);

  f.subPhase = 'steal_turn';
  f.stealingFamilyId = stealBucket.familyId;
  f.activeFamilyId = stealBucket.familyId;
  f.activePlayerId = rep ? rep.id : null;
  f.lastEvent = {
    type: 'steal_open',
    text: `¡3 Strikes! ${stealBucket.name} puede ROBAR la bolsa`,
    ts: Date.now()
  };

  startTurnTimer(room, 25000, familyMap, clearTimersFn, broadcastFn, scheduleRoundEndFn);
  broadcastFn(room);
}

function advancePlayTurn(room, familyMap, clearTimersFn, broadcastFn, scheduleRoundEndFn) {
  const f = room.feud;
  if (f.revealed.every(Boolean)) {
    finishFeudRound(
      room,
      f.controllingFamilyId,
      { type: 'board_clear', text: '¡Tablero limpio! Se llevan toda la bolsa' },
      familyMap,
      clearTimersFn,
      broadcastFn,
      scheduleRoundEndFn
    );
    return;
  }
  if (f.strikes >= 3) {
    beginStealPhase(room, familyMap, clearTimersFn, broadcastFn, scheduleRoundEndFn);
    return;
  }

  const byFam = getActiveFamiliesMap(room, familyMap);
  const bucket = byFam.get(f.controllingFamilyId);
  const nextMember = bucket ? pickNextMember(room, bucket) : null;
  f.activePlayerId = nextMember ? nextMember.id : null;
  startTurnTimer(room, 20000, familyMap, clearTimersFn, broadcastFn, scheduleRoundEndFn);
  broadcastFn(room);
}

function advanceFaceoff(room, familyMap, clearTimersFn, broadcastFn, scheduleRoundEndFn) {
  const f = room.feud;
  if (f.faceoffBest && f.faceoffBest.rankIndex === 0) {
    // Hit #1 answer immediately wins control!
    beginPlayPhase(room, f.faceoffBest.familyId, familyMap, clearTimersFn, broadcastFn, scheduleRoundEndFn);
    return;
  }
  if (f.faceoffQueue.length > 0) {
    const nextRep = f.faceoffQueue.shift();
    f.subPhase = 'faceoff_answer';
    f.activeFamilyId = nextRep.familyId;
    f.activePlayerId = nextRep.playerId;
    startTurnTimer(room, 15000, familyMap, clearTimersFn, broadcastFn, scheduleRoundEndFn);
    broadcastFn(room);
    return;
  }
  if (f.faceoffBest) {
    beginPlayPhase(room, f.faceoffBest.familyId, familyMap, clearTimersFn, broadcastFn, scheduleRoundEndFn);
    return;
  }
  if (f.revealed.every(Boolean)) {
    const winFam = f.faceoffBest ? f.faceoffBest.familyId : null;
    finishFeudRound(
      room,
      winFam,
      { type: 'board_clear', text: winFam ? '¡Tablero completo!' : 'Tablero revelado · Pasando a la siguiente encuesta' },
      familyMap,
      clearTimersFn,
      broadcastFn,
      scheduleRoundEndFn
    );
    return;
  }
  // Nobody hit during face-off: allow 1 retry, then auto-advance to next round so game never stalls
  f.faceoffAttempts = (f.faceoffAttempts || 0) + 1;
  if (f.faceoffAttempts >= 2) {
    finishFeudRound(
      room,
      null,
      { type: 'miss', text: 'Nadie acertó tras 2 duelos · Pasando a la siguiente encuesta' },
      familyMap,
      clearTimersFn,
      broadcastFn,
      scheduleRoundEndFn
    );
    return;
  }
  f.subPhase = 'faceoff_buzz';
  f.activeFamilyId = null;
  f.activePlayerId = null;
  f.turnEndsAt = null;
  f.lastEvent = { type: 'miss', text: 'Nadie acertó · Último intento en el botón (si vuelven a fallar cambia la encuesta)', ts: Date.now() };
  clearTimersFn(room);
  broadcastFn(room);
}

function handleFeudBuzz(room, playerId, familyMap, clearTimersFn, broadcastFn, scheduleRoundEndFn) {
  const f = room.feud;
  if (!f || f.subPhase !== 'faceoff_buzz' || room.paused) return false;
  const rep = f.faceoffPlayers.find((fp) => fp.playerId === playerId);
  if (!rep) return false;

  f.subPhase = 'faceoff_answer';
  f.activeFamilyId = rep.familyId;
  f.activePlayerId = rep.playerId;
  f.faceoffQueue = f.faceoffPlayers.filter((fp) => fp.playerId !== playerId);
  f.lastEvent = {
    type: 'buzz',
    playerName: rep.playerName,
    text: `¡${rep.playerName} ganó el botón!`,
    ts: Date.now()
  };

  startTurnTimer(room, 15000, familyMap, clearTimersFn, broadcastFn, scheduleRoundEndFn);
  broadcastFn(room);
  return true;
}

function handleFeudAnswer(room, playerId, rawText, familyMap, clearTimersFn, broadcastFn, scheduleRoundEndFn) {
  const f = room.feud;
  if (!f || room.paused) return { ok: false };
  if (!['faceoff_answer', 'play_turn', 'steal_turn'].includes(f.subPhase)) return { ok: false };
  if (f.activePlayerId !== playerId) return { ok: false };

  const player = room.players.get(playerId);
  const playerName = player ? player.name : 'Jugador';
  const res = matchFeudAnswer(f.board, f.revealed, rawText);

  if (f.subPhase === 'faceoff_answer') {
    if (res.matched) {
      f.revealed[res.index] = true;
      f.pot += res.answer.points;
      f.lastEvent = {
        type: 'hit',
        playerName,
        text: res.answer.text,
        points: res.answer.points,
        slotIndex: res.index,
        ts: Date.now()
      };
      if (!f.faceoffBest || res.index < f.faceoffBest.rankIndex) {
        f.faceoffBest = { familyId: f.activeFamilyId, rankIndex: res.index, points: res.answer.points };
      }
    } else {
      f.lastStrikeAt = Date.now();
      f.lastEvent = {
        type: 'miss',
        playerName,
        text: res.alreadyRevealed ? `¡Ya dijeron "${res.answer.text}"!` : `"${String(rawText || '').trim()}" no está en el tablero`,
        ts: Date.now()
      };
    }
    advanceFaceoff(room, familyMap, clearTimersFn, broadcastFn, scheduleRoundEndFn);
    return { ok: true, matched: Boolean(res.matched) };
  }

  if (f.subPhase === 'play_turn') {
    if (res.matched) {
      f.revealed[res.index] = true;
      f.pot += res.answer.points;
      f.lastEvent = {
        type: 'hit',
        playerName,
        text: res.answer.text,
        points: res.answer.points,
        slotIndex: res.index,
        ts: Date.now()
      };
    } else {
      f.strikes = Math.min(3, f.strikes + 1);
      f.lastStrikeAt = Date.now();
      f.lastEvent = {
        type: 'miss',
        playerName,
        text: res.alreadyRevealed ? `¡Ya dijeron "${res.answer.text}"! (Strike ${f.strikes}/3)` : `"${String(rawText || '').trim()}" · Strike ${f.strikes}/3`,
        ts: Date.now()
      };
    }
    advancePlayTurn(room, familyMap, clearTimersFn, broadcastFn, scheduleRoundEndFn);
    return { ok: true, matched: Boolean(res.matched) };
  }

  if (f.subPhase === 'steal_turn') {
    if (res.matched) {
      f.revealed[res.index] = true;
      f.pot += res.answer.points;
      finishFeudRound(
        room,
        f.stealingFamilyId,
        {
          type: 'steal_win',
          playerName,
          text: `¡ROBO EXITOSO con "${res.answer.text}"!`,
          points: f.pot * f.multiplier,
          slotIndex: res.index
        },
        familyMap,
        clearTimersFn,
        broadcastFn,
        scheduleRoundEndFn
      );
    } else {
      f.lastStrikeAt = Date.now();
      finishFeudRound(
        room,
        f.controllingFamilyId,
        {
          type: 'steal_fail',
          playerName,
          text: `¡Robo fallido ("${String(rawText || '').trim()}")! La familia defensora conserva la bolsa`
        },
        familyMap,
        clearTimersFn,
        broadcastFn,
        scheduleRoundEndFn
      );
    }
    return { ok: true, matched: Boolean(res.matched) };
  }

  return { ok: false };
}

function handleFeudTimeout(room, familyMap, clearTimersFn, broadcastFn, scheduleRoundEndFn) {
  const f = room.feud;
  if (!f || room.paused) return;
  const player = f.activePlayerId ? room.players.get(f.activePlayerId) : null;
  const playerName = player ? player.name : 'Jugador';

  if (f.subPhase === 'faceoff_answer') {
    f.lastStrikeAt = Date.now();
    f.lastEvent = { type: 'miss', playerName, text: `Se acabó el tiempo para ${playerName}`, ts: Date.now() };
    advanceFaceoff(room, familyMap, clearTimersFn, broadcastFn, scheduleRoundEndFn);
  } else if (f.subPhase === 'play_turn') {
    f.strikes = Math.min(3, f.strikes + 1);
    f.lastStrikeAt = Date.now();
    f.lastEvent = { type: 'miss', playerName, text: `Se acabó el tiempo · Strike ${f.strikes}/3`, ts: Date.now() };
    advancePlayTurn(room, familyMap, clearTimersFn, broadcastFn, scheduleRoundEndFn);
  } else if (f.subPhase === 'steal_turn') {
    f.lastStrikeAt = Date.now();
    finishFeudRound(
      room,
      f.controllingFamilyId,
      { type: 'steal_fail', playerName, text: 'Se acabó el tiempo de robo · ¡Defensa exitosa!' },
      familyMap,
      clearTimersFn,
      broadcastFn,
      scheduleRoundEndFn
    );
  }
}

function handleHostRevealSlot(room, slotIndex, awardToActive, familyMap, clearTimersFn, broadcastFn, scheduleRoundEndFn) {
  const f = room.feud;
  if (!f || !f.board || f.subPhase === 'round_end' || slotIndex < 0 || slotIndex >= f.board.answers.length) return;
  if (f.revealed[slotIndex]) return;

  const ans = f.board.answers[slotIndex];
  f.revealed[slotIndex] = true;
  if (awardToActive) {
    f.pot += ans.points;
    f.lastEvent = {
      type: 'hit',
      playerName: 'Anfitrión',
      text: `${ans.text} (validada en TV)`,
      points: ans.points,
      slotIndex,
      ts: Date.now()
    };
    if (f.subPhase === 'steal_turn') {
      finishFeudRound(
        room,
        f.stealingFamilyId,
        { type: 'steal_win', text: `¡ROBO EXITOSO con "${ans.text}"!`, points: f.pot * f.multiplier },
        familyMap,
        clearTimersFn,
        broadcastFn,
        scheduleRoundEndFn
      );
      return;
    }
    if (f.subPhase === 'faceoff_answer' && f.activeFamilyId) {
      if (!f.faceoffBest || slotIndex < f.faceoffBest.rankIndex) {
        f.faceoffBest = { familyId: f.activeFamilyId, rankIndex: slotIndex, points: ans.points };
      }
      advanceFaceoff(room, familyMap, clearTimersFn, broadcastFn, scheduleRoundEndFn);
      return;
    }
  }

  // If all 5 slots are now revealed (in ANY phase, including faceoff_buzz), end the round cleanly!
  if (f.revealed.every(Boolean)) {
    const winFam = f.controllingFamilyId || (f.faceoffBest ? f.faceoffBest.familyId : null);
    finishFeudRound(
      room,
      winFam,
      {
        type: winFam ? 'board_clear' : 'miss',
        text: winFam ? '¡Tablero limpio! Se llevan toda la bolsa' : 'Todas las respuestas reveladas · Pasando a la siguiente encuesta'
      },
      familyMap,
      clearTimersFn,
      broadcastFn,
      scheduleRoundEndFn
    );
    return;
  }

  broadcastFn(room);
}

function getPublicFeudState(room, familyMap) {
  const f = room.feud;
  if (!f) return null;
  const activePlayer = f.activePlayerId ? room.players.get(f.activePlayerId) : null;
  const ctrlFam = f.controllingFamilyId ? familyMap.get(f.controllingFamilyId) : null;
  const activeFam = f.activeFamilyId ? familyMap.get(f.activeFamilyId) : null;
  const stealFam = f.stealingFamilyId ? familyMap.get(f.stealingFamilyId) : null;

  const teamOrder = (f.faceoffPlayers || []).map((fp) => fp.familyId);
  const activeTeamSlot = f.activeFamilyId ? Math.max(0, teamOrder.indexOf(f.activeFamilyId)) : 0;

  let activeTeamMembers = [];
  if (f.activeFamilyId) {
    activeTeamMembers = Array.from(room.players.values())
      .filter((p) => p.connected && (familyMap.has(p.familyId) ? p.familyId : 'invitados') === f.activeFamilyId)
      .sort((a, b) => a.name.localeCompare(b.name, 'es'))
      .map((p) => ({
        id: p.id,
        name: p.name,
        photoUrl: p.photoUrl,
        isCurrent: p.id === f.activePlayerId
      }));
  }

  return {
    roundNumber: f.roundNumber,
    totalRounds: f.totalRounds,
    category: f.board.category,
    question: f.board.question,
    subPhase: f.subPhase,
    pot: f.pot,
    multiplier: f.multiplier,
    strikes: f.strikes,
    lastStrikeAt: f.lastStrikeAt,
    lastEvent: f.lastEvent,
    faceoffPlayers: f.faceoffPlayers,
    teamOrder,
    activeTeamSlot,
    activeTeamMembers,
    controllingFamilyId: f.controllingFamilyId,
    controllingFamilyName: ctrlFam ? ctrlFam.name : null,
    stealingFamilyId: f.stealingFamilyId,
    stealingFamilyName: stealFam ? stealFam.name : null,
    activeFamilyId: f.activeFamilyId,
    activeFamilyName: activeFam ? activeFam.name : null,
    activePlayer: activePlayer
      ? { id: activePlayer.id, name: activePlayer.name, photoUrl: activePlayer.photoUrl }
      : null,
    winnerFamilyId: f.winnerFamilyId,
    winnerFamilyName: f.winnerFamilyName,
    finalAward: f.finalAward || 0,
    turnEndsAt: f.turnEndsAt,
    turnDurationMs: f.turnDurationMs,
    answers: f.board.answers.map((a, idx) => ({
      index: idx,
      revealed: Boolean(f.revealed[idx]),
      text: f.revealed[idx] ? a.text : null,
      points: f.revealed[idx] ? a.points : null
    }))
  };
}

module.exports = {
  matchFeudAnswer,
  startFeudRound,
  handleFeudBuzz,
  handleFeudAnswer,
  handleFeudTimeout,
  handleHostRevealSlot,
  getPublicFeudState
};
