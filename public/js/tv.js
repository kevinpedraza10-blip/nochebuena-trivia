(function initTvApp() {
  const socket = io();
  const sound = window.NochebuenaSound;

  const screens = {
    setup: document.getElementById('screenSetup'),
    lobby: document.getElementById('screenLobby'),
    intro: document.getElementById('screenIntro'),
    get_ready: document.getElementById('screenGetReady'),
    feud: document.getElementById('screenFeud'),
    question: document.getElementById('screenQuestion'),
    leaderboard: document.getElementById('screenLeaderboard'),
    podium: document.getElementById('screenPodium')
  };

  const els = {
    gameTitle: document.getElementById('tvGameTitle'),
    gameSubtitle: document.getElementById('tvGameSubtitle'),
    headerModeChip: document.getElementById('headerModeChip'),
    headerProgressChip: document.getElementById('headerProgressChip'),
    headerRoomCode: document.getElementById('headerRoomCode'),
    showQrModalBtn: document.getElementById('showQrModalBtn'),
    narratorToggleBtn: document.getElementById('narratorToggleBtn'),
    openPhonePreviewLink: document.getElementById('openPhonePreviewLink'),
    soundToggleBtn: document.getElementById('soundToggleBtn'),
    fullscreenBtn: document.getElementById('fullscreenBtn'),
    tvReactionsLayer: document.getElementById('tvReactionsLayer'),
    qrModal: document.getElementById('qrModal'),
    qrModalImage: document.getElementById('qrModalImage'),
    qrModalCode: document.getElementById('qrModalCode'),
    qrModalUrl: document.getElementById('qrModalUrl'),
    closeQrModalBtn: document.getElementById('closeQrModalBtn'),
    getReadyNum: document.getElementById('getReadyNum'),
    getReadyDifficulty: document.getElementById('getReadyDifficulty'),
    getReadyDoubleBadge: document.getElementById('getReadyDoubleBadge'),
    getReadyCategory: document.getElementById('getReadyCategory'),
    getReadyCountdown: document.getElementById('getReadyCountdown'),
    introSceneBadge: document.getElementById('introSceneBadge'),
    introTimerText: document.getElementById('introTimerText'),
    introVisualStage: document.getElementById('introVisualStage'),
    introHeadline: document.getElementById('introHeadline'),
    introSubtitle: document.getElementById('introSubtitle'),
    introChapters: document.getElementById('introChapters'),
    introTimelineFill: document.getElementById('introTimelineFill'),
    introPauseBtn: document.getElementById('introPauseBtn'),
    skipIntroBtn: document.getElementById('skipIntroBtn'),
    feudRoundPill: document.getElementById('feudRoundPill'),
    feudCatPill: document.getElementById('feudCatPill'),
    feudDoubleBadge: document.getElementById('feudDoubleBadge'),
    feudPotNum: document.getElementById('feudPotNum'),
    feudStrikesRow: document.getElementById('feudStrikesRow'),
    feudTimerBadge: document.getElementById('feudTimerBadge'),
    feudQuestionBanner: document.getElementById('feudQuestionBanner'),
    feudSlotsList: document.getElementById('feudSlotsList'),
    feudEventToast: document.getElementById('feudEventToast'),
    feudTurnCard: document.getElementById('feudTurnCard'),
    feudFamiliesMini: document.getElementById('feudFamiliesMini'),
    feudBackSetupBtn: document.getElementById('feudBackSetupBtn'),
    feudHostHint: document.getElementById('feudHostHint'),
    feudNextRoundBtn: document.getElementById('feudNextRoundBtn'),
    feudStrikeFlash: document.getElementById('feudStrikeFlash'),

    setupGameCards: document.getElementById('setupGameCards'),
    setupModeCards: document.getElementById('setupModeCards'),
    setupTimerSegmented: document.getElementById('setupTimerSegmented'),
    setupLengthSegmented: document.getElementById('setupLengthSegmented'),
    resetDeckBtn: document.getElementById('resetDeckBtn'),
    openLobbyBtn: document.getElementById('openLobbyBtn'),

    qrImage: document.getElementById('qrImage'),
    lobbyRoomCode: document.getElementById('lobbyRoomCode'),
    joinUrlText: document.getElementById('joinUrlText'),
    copyLinkBtn: document.getElementById('copyLinkBtn'),
    lobbyGameBadge: document.getElementById('lobbyGameBadge'),
    lobbyTeamBadge: document.getElementById('lobbyTeamBadge'),
    backToSetupBtn: document.getElementById('backToSetupBtn'),
    lobbyTitle: document.getElementById('lobbyTitle'),
    lobbyDescription: document.getElementById('lobbyDescription'),
    rosterCount: document.getElementById('rosterCount'),
    lobbyFeudBalance: document.getElementById('lobbyFeudBalance'),
    playerGrid: document.getElementById('playerGrid'),
    rosterEmpty: document.getElementById('rosterEmpty'),
    lobbyStartHint: document.getElementById('lobbyStartHint'),
    startGameBtn: document.getElementById('startGameBtn'),

    timerFill: document.getElementById('timerFill'),
    questionEraBadge: document.getElementById('questionEraBadge'),
    questionCategory: document.getElementById('questionCategory'),
    doublePointsBadge: document.getElementById('doublePointsBadge'),
    unanimousBadge: document.getElementById('unanimousBadge'),
    answeredPill: document.getElementById('answeredPill'),
    timerBadge: document.getElementById('timerBadge'),
    questionText: document.getElementById('questionText'),
    voterStatusRow: document.getElementById('voterStatusRow'),
    optionsGrid: document.getElementById('optionsGrid'),
    funfactBox: document.getElementById('funfactBox'),
    funfactLabel: document.getElementById('funfactLabel'),
    funfactText: document.getElementById('funfactText'),
    pauseBtn: document.getElementById('pauseBtn'),
    addTimeBtn: document.getElementById('addTimeBtn'),
    skipToNextBtn: document.getElementById('skipToNextBtn'),
    shortcutHint: document.getElementById('shortcutHint'),
    revealNowBtn: document.getElementById('revealNowBtn'),
    showLeaderboardBtn: document.getElementById('showLeaderboardBtn'),

    winnerSpotlight: document.getElementById('winnerSpotlight'),
    leaderboardTitle: document.getElementById('leaderboardTitle'),
    leaderboardSub: document.getElementById('leaderboardSub'),
    photoScoreboard: document.getElementById('photoScoreboard'),
    lbPauseBtn: document.getElementById('lbPauseBtn'),
    lbAutoHint: document.getElementById('lbAutoHint'),
    nextQuestionBtn: document.getElementById('nextQuestionBtn'),

    podiumSub: document.getElementById('podiumSub'),
    podiumStage: document.getElementById('podiumStage'),
    awardsGrid: document.getElementById('awardsGrid'),
    podiumRest: document.getElementById('podiumRest'),
    podiumBackSetupBtn: document.getElementById('podiumBackSetupBtn'),
    restartLobbyBtn: document.getElementById('restartLobbyBtn'),
    switchOtherGameBtn: document.getElementById('switchOtherGameBtn')
  };

  let state = null;
  let networkInfo = { lanIp: window.location.hostname, port: window.location.port || '3000' };
  let lastPlayerCount = 0;
  let lastPhase = null;
  let lastQuestionIndex = -1;
  let serverOffsetMs = 0;
  let lastTickSecond = -1;
  let qrGeneratedForUrl = '';
  let currentJoinUrl = '';

  function showScreen(name) {
    Object.entries(screens).forEach(([key, el]) => {
      el.classList.toggle('active', key === name);
    });
    document.body.classList.toggle('is-setup', name === 'setup');
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function buildJoinUrl(roomCode) {
    const loc = window.location;
    const isLocalHost = loc.hostname === 'localhost' || loc.hostname === '127.0.0.1';
    if (isLocalHost && networkInfo.lanIp && networkInfo.lanIp !== 'localhost') {
      return `http://${networkInfo.lanIp}:${networkInfo.port}/play?room=${roomCode}`;
    }
    return `${loc.origin}/play?room=${roomCode}`;
  }

  async function refreshQr(roomCode) {
    const url = buildJoinUrl(roomCode);
    currentJoinUrl = url;
    els.joinUrlText.textContent = url.replace(/^https?:\/\//, '');
    els.openPhonePreviewLink.href = `/play?room=${encodeURIComponent(roomCode)}`;
    const setupPhoneLink = document.getElementById('setupPhoneLink');
    if (setupPhoneLink) setupPhoneLink.href = `/play?room=${encodeURIComponent(roomCode)}`;
    const setupRoomCode = document.getElementById('setupRoomCode');
    if (setupRoomCode) setupRoomCode.textContent = roomCode;

    if (qrGeneratedForUrl === url) return;
    qrGeneratedForUrl = url;
    try {
      const res = await fetch(`/api/qr?text=${encodeURIComponent(url)}`);
      const data = await res.json();
      if (data.dataUrl) {
        els.qrImage.src = data.dataUrl;
      }
    } catch (e) {}
  }

  async function fetchNetworkInfo() {
    try {
      const res = await fetch('/api/network-info');
      const data = await res.json();
      if (data.lanIp) {
        networkInfo = data;
        if (state && state.code) {
          refreshQr(state.code);
        }
      }
    } catch (e) {}
  }

  const icons = window.HolidayIcons;
  if (icons) {
    const brandMarkEl = document.getElementById('tvBrandMark');
    if (brandMarkEl) brandMarkEl.innerHTML = icons.get('tree', 30);
    const setupTreeEl = document.getElementById('setupTreeEmblem');
    if (setupTreeEl) setupTreeEl.innerHTML = icons.get('tree', 74);
    const modeIndEl = document.getElementById('modeIconIndividual');
    if (modeIndEl) modeIndEl.innerHTML = icons.get('stocking', 30);
    const modeFamEl = document.getElementById('modeIconFamilies');
    if (modeFamEl) modeFamEl.innerHTML = icons.get('santa', 30);
    const funfactIconEl = document.querySelector('#funfactBox .funfact-icon');
    if (funfactIconEl) funfactIconEl.innerHTML = icons.get('candy', 28);
    document.querySelectorAll('[data-hicon]').forEach((el) => {
      el.innerHTML = icons.get(el.dataset.hicon, Number(el.dataset.size || 18));
    });
  }

  function renderSetup(s) {
    showScreen('setup');
    els.headerProgressChip.hidden = true;
    els.headerModeChip.hidden = true;
    els.gameTitle.textContent = 'Nochebuena Familiar';
    els.gameSubtitle.textContent = 'Panel Principal · Elige dinámica y modalidad';
    refreshQr(s.code);

    const games = s.availableGames || [];
    els.setupGameCards.innerHTML = games
      .map((g) => {
        const isActive = g.gameId === s.gameId;
        const iconName = g.mode === 'feud' ? 'trophy' : g.mode === 'consensus' ? 'reindeer' : 'gift';
        const iconHtml = icons ? icons.get(iconName, 40) : '';
        const shortSub = g.mode === 'feud' ? 'Solo por familias · ¡Con robo!' : g.mode === 'consensus' ? 'Votación en lista' : 'Duelo entre edades';
        const deckInfo = `${g.remainingCount} de ${g.questionCount} sin repetir`;
        return `
          <button type="button" class="dyn-card ${isActive ? 'active' : ''}" data-setup-game="${escapeHtml(g.gameId)}" role="radio" aria-checked="${isActive}">
            <span class="dyn-card-icon" aria-hidden="true">${iconHtml}</span>
            <span class="dyn-card-body">
              <strong class="dyn-card-title">${escapeHtml(g.title)}</strong>
              <span class="dyn-card-sub">${shortSub}</span>
              <span class="dyn-card-deck">${deckInfo}</span>
            </span>
            <span class="dyn-card-check" aria-hidden="true">✓</span>
          </button>
        `;
      })
      .join('');

    const activeGame = games.find((g) => g.gameId === s.gameId);
    if (els.resetDeckBtn) {
      els.resetDeckBtn.hidden = !(activeGame && activeGame.playedCount > 0);
    }

    const isFeud = s.mode === 'feud';
    els.setupModeCards.querySelectorAll('[data-team-mode]').forEach((btn) => {
      const isInd = btn.dataset.teamMode === 'individual';
      const locked = isFeud && isInd;
      const active = btn.dataset.teamMode === s.teamMode;
      btn.classList.toggle('active', active);
      btn.classList.toggle('is-locked', locked);
      btn.disabled = locked;
      btn.setAttribute('aria-checked', String(active));
    });

    els.setupTimerSegmented.querySelectorAll('.seg-btn').forEach((btn) => {
      btn.classList.toggle('active', Number(btn.dataset.timer) === s.settings.timerSeconds);
    });
    els.setupLengthSegmented.querySelectorAll('.seg-btn').forEach((btn) => {
      btn.classList.toggle('active', Number(btn.dataset.limit) === s.settings.questionLimit);
    });
  }

  function renderLobby(s) {
    showScreen('lobby');
    els.headerProgressChip.hidden = true;
    els.headerModeChip.hidden = false;
    els.headerModeChip.innerHTML = s.teamMode === 'families' ? `${icons.get('santa', 16)} Por familias` : `${icons.get('stocking', 16)} Todos contra todos`;
    els.lobbyRoomCode.textContent = s.code;
    refreshQr(s.code);

    const gameIcon = icons.get(s.mode === 'feud' ? 'trophy' : s.mode === 'consensus' ? 'reindeer' : 'gift', 18);
    els.lobbyGameBadge.innerHTML = `${gameIcon} ${escapeHtml(s.gameTitle)}`;
    els.lobbyTeamBadge.innerHTML = s.teamMode === 'families' ? `${icons.get('santa', 16)} Por familias` : `${icons.get('stocking', 16)} Todos contra todos`;
    const isFeud = s.mode === 'feud';
    const fb = s.feudBalance;

    els.lobbyTitle.textContent = isFeud ? 'Formen 2 familias con los mismos integrantes' : 'Escojan su usuario en el celular';
    els.lobbyDescription.textContent = isFeud
      ? 'En 100 Mexicanos Dijeron compiten exactamente 2 familias con la misma cantidad de integrantes (ej. 4 vs 4, 5 vs 5). Cualquiera puede cambiar de familia para nivelar.'
      : s.teamMode === 'families'
        ? 'Cada integrante elige su nombre de la lista alfabética (o escribe otro invitado) y suma puntos para su familia.'
        : 'Cada integrante elige su nombre de la lista alfabética (o escribe otro invitado). Los nombres ya tomados aparecen marcados como utilizados.';

    if (els.lobbyFeudBalance) {
      if (isFeud && fb) {
        els.lobbyFeudBalance.hidden = false;
        els.lobbyFeudBalance.className = `feud-balance-banner ${fb.valid ? 'is-valid' : 'is-invalid'}`;
        const famsHtml = (fb.families || [])
          .map(
            (fam, idx) =>
              `<span class="feud-bal-chip team-${idx % 2}">${escapeHtml(fam.familyName)}: <strong>${fam.count}</strong></span>`
          )
          .join('<span class="feud-bal-vs">VS</span>');
        els.lobbyFeudBalance.innerHTML = `
          <div class="feud-bal-row">${famsHtml || '<span class="feud-bal-chip">Sin equipos aún</span>'}</div>
          <div class="feud-bal-msg">${fb.valid ? '✓ ' : '⚠ '}${escapeHtml(fb.reason)}</div>
        `;
      } else {
        els.lobbyFeudBalance.hidden = true;
      }
    }

    const count = s.players.length;
    els.rosterCount.textContent = count === 1 ? '1 conectado' : `${count} conectados`;
    els.rosterEmpty.hidden = count > 0;

    const allFamilies = s.families || [];
    els.playerGrid.innerHTML = s.players
      .map((p) => {
        let famHtml = '';
        if (isFeud && allFamilies.length > 0) {
          const opts = allFamilies
            .map((f) => `<option value="${escapeHtml(f.id)}" ${f.id === p.familyId ? 'selected' : ''}>${escapeHtml(f.name)}</option>`)
            .join('');
          famHtml = `<select class="player-chip-fam-select" data-move-player="${escapeHtml(p.id)}" title="Cambiar de familia para nivelar equipos">${opts}</select>`;
        } else if (s.teamMode === 'families') {
          famHtml = `<span class="player-chip-fam">${escapeHtml(p.familyName)}</span>`;
        }
        return `
          <div class="player-chip ${p.connected ? '' : 'offline'}">
            <img class="player-chip-photo" src="${escapeHtml(p.photoUrl)}" alt="${escapeHtml(p.name)}" />
            <span>${escapeHtml(p.name)}</span>
            ${famHtml}
            <button type="button" class="player-chip-kick" data-kick="${escapeHtml(p.id)}" title="Quitar de la sala">×</button>
          </div>
        `;
      })
      .join('');

    if (isFeud) {
      const canStart = Boolean(fb && fb.valid);
      els.startGameBtn.disabled = !canStart;
      els.lobbyStartHint.textContent = fb ? fb.reason : 'Se necesitan 2 familias niveladas para iniciar.';
      els.startGameBtn.textContent = canStart
        ? `Iniciar 100 Mexicanos (${fb.families[0].count} vs ${fb.families[1].count}) →`
        : 'Nivela 2 familias iguales para iniciar';
    } else {
      els.startGameBtn.disabled = count === 0;
      if (count === 0) {
        els.lobbyStartHint.textContent = 'Se necesita al menos 1 usuario conectado para iniciar el juego.';
        els.startGameBtn.textContent = 'Iniciar juego →';
      } else {
        els.lobbyStartHint.textContent = 'Cada participante tendrá 4 botones grandes y 2 Comodines x2.';
        els.startGameBtn.textContent = `Iniciar ${s.gameTitle} (${count}) →`;
      }
    }
  }

  function renderVoterStatusStrip(s) {
    const isReveal = s.phase === 'reveal';
    if (isReveal || s.players.length === 0) {
      els.voterStatusRow.hidden = true;
      return;
    }
    els.voterStatusRow.hidden = false;
    els.voterStatusRow.innerHTML = s.players
      .map((p) => {
        const cls = p.hasAnswered ? 'voted' : p.connected ? '' : 'offline';
        const icon = p.hasAnswered ? '✓' : icons.get('clock', 14);
        return `
          <span class="voter-pill ${cls}" title="${escapeHtml(p.name)}">
            <span>${icon}</span>
            <img class="voter-pill-photo" src="${escapeHtml(p.photoUrl)}" alt="${escapeHtml(p.name)}" />
            <span>${escapeHtml(p.name.split(' ')[0])}</span>
          </span>
        `;
      })
      .join('');
  }

  function renderQuestionOrReveal(s, isFreshQuestion = false) {
    showScreen('question');
    const q = s.question;
    if (!q) return;

    const isConsensus = s.mode === 'consensus';
    const isReveal = s.phase === 'reveal';

    els.headerModeChip.hidden = false;
    els.headerModeChip.innerHTML = s.teamMode === 'families' ? `${icons.get('santa', 16)} Por familias` : `${icons.get('stocking', 16)} Todos contra todos`;
    els.headerProgressChip.hidden = false;
    els.headerProgressChip.textContent = `Pregunta ${q.number} de ${q.total}`;

    els.questionEraBadge.textContent = q.eraLabel;
    els.questionEraBadge.className = `era-badge era-${q.era}`;
    const diffBadge = document.getElementById('questionDiffBadge');
    if (diffBadge) {
      const dKey = q.difficulty || 'media';
      const dStars = q.difficultyStars || '★★';
      const dLabel = q.difficultyLabel || 'Media';
      const dPts = (q.maxPoints || 1000).toLocaleString('es-MX');
      diffBadge.textContent = `${dStars} ${dLabel} · ${dPts} pts`;
      diffBadge.className = `diff-badge diff-${dKey}`;
    }
    els.questionCategory.textContent = q.category;
    els.doublePointsBadge.hidden = !q.doublePoints;
    els.unanimousBadge.hidden = !(isReveal && isConsensus && s.reveal && s.reveal.isUnanimous);

    const qCardEl = document.getElementById('questionCard');
    const qArtEl = document.getElementById('questionArtFrame');

    if (qArtEl && window.QuestionArt && (isFreshQuestion || !qArtEl.dataset.artQid || qArtEl.dataset.artQid !== q.id)) {
      const art = window.QuestionArt.getForQuestion(q);
      qArtEl.dataset.artQid = q.id;
      qArtEl.innerHTML = `${art.svg}<span class="question-art-caption">${escapeHtml(art.caption)}</span>`;
    }

    if (qCardEl) {
      if (isFreshQuestion) {
        qCardEl.classList.remove('mg-pop');
        void qCardEl.offsetWidth;
        qCardEl.classList.add('mg-pop');
      } else if (isReveal) {
        qCardEl.classList.remove('mg-pop');
      }
    }

    els.questionText.textContent = q.question;
    els.answeredPill.textContent = `${s.answeredCount} / ${Math.max(s.connectedCount, s.players.length)} votaron`;

    renderVoterStatusStrip(s);

    const isFamilyList = q.voteType === 'family_list';
    const famBoard = document.getElementById('familyVoteBoard');
    els.optionsGrid.hidden = isFamilyList;
    if (famBoard) {
      famBoard.hidden = !isFamilyList;
      if (isFamilyList) {
        if (isReveal && s.reveal) {
          const ranked = s.reveal.rankedCandidates || [];
          if (ranked.length === 0) {
            famBoard.innerHTML = `
              <div class="family-vote-prompt">
                <h3>¡Nadie alcanzó a votar en esta ronda!</h3>
                <p>Prepárense para la siguiente pregunta…</p>
              </div>
            `;
          } else {
            famBoard.innerHTML = `<div class="family-vote-results">${ranked
              .map((c) => {
                const votersHtml = (c.voters || [])
                  .map(
                    (v) => `
                      <span class="option-voter-chip" title="${escapeHtml(v.name)}">
                        <img class="option-voter-photo" src="${escapeHtml(v.photoUrl)}" alt="${escapeHtml(v.name)}" />
                        ${v.usedDouble ? '<span class="chip-x2">x2</span>' : ''}
                      </span>`
                  )
                  .join('');
                return `
                  <div class="family-vote-card ${c.isMajority ? 'is-winner' : ''}">
                    <img class="family-vote-card-img" src="${escapeHtml(c.photoUrl)}" alt="${escapeHtml(c.name)}" />
                    <div class="family-vote-card-body">
                      <div class="family-vote-card-name">${c.isMajority ? '★ ' : ''}${escapeHtml(c.name)}</div>
                      <div class="family-vote-card-bar"><div style="width:${c.pct}%"></div></div>
                      <div class="family-vote-card-stats">${c.count} ${c.count === 1 ? 'voto' : 'votos'} (${c.pct}%)</div>
                      <div class="family-vote-card-voters">${votersHtml}</div>
                    </div>
                  </div>
                `;
              })
              .join('')}</div>`;
          }
        } else {
          const sampleAvatars = (q.voteCandidates || [])
            .slice(0, 12)
            .map((c) => `<img src="${escapeHtml(c.photoUrl)}" alt="${escapeHtml(c.name)}" title="${escapeHtml(c.name)}" />`)
            .join('');
          famBoard.innerHTML = `
            <div class="family-vote-prompt">
              <h3>${icons ? icons.get('santa', 28) : ''} Votación libre de la familia</h3>
              <p>Elige en tu celular a cualquier integrante de la lista (A–Z). ¡Quien reciba más votos gana!</p>
              <div class="family-vote-avatars">${sampleAvatars}</div>
            </div>
          `;
        }
      }
    }

    if (!isFamilyList) {
      els.optionsGrid.classList.toggle('is-reveal', isReveal);
      els.optionsGrid.classList.toggle('is-consensus', isConsensus);

      const totalVotes = isReveal && s.reveal ? Math.max(1, s.reveal.totalAnswers) : 1;
      const winners = isReveal && s.reveal ? s.reveal.majorityIndices || [] : [];

      for (let i = 0; i < 4; i++) {
        const tile = els.optionsGrid.querySelector(`.option-tile[data-index="${i}"]`);
        const textEl = document.getElementById(`optText${i}`);
        const barEl = document.getElementById(`optBar${i}`);
        const votesEl = document.getElementById(`optVotes${i}`);
        const votersEl = document.getElementById(`optVoters${i}`);
        const checkEl = document.getElementById(`optCheck${i}`);

        textEl.textContent = q.options[i] || '';
        tile.classList.remove('is-correct', 'is-wrong');
        if (isFreshQuestion) {
          tile.classList.remove(`mg-stagger-${i}`);
          void tile.offsetWidth;
          tile.classList.add(`mg-stagger-${i}`);
        } else if (isReveal) {
          tile.classList.remove(`mg-stagger-${i}`);
        }
        checkEl.textContent = isConsensus ? '★' : '✓';

        if (isReveal && s.reveal) {
          const count = s.reveal.counts[i] || 0;
          const pct = s.reveal.totalAnswers > 0 ? Math.round((count / totalVotes) * 100) : 0;
          barEl.style.width = `${pct}%`;
          votesEl.textContent = isConsensus
            ? `${count} ${count === 1 ? 'voto' : 'votos'} (${pct}%)`
            : count === 1
              ? '1 voto'
              : `${count} votos`;

          const isWinner = isConsensus ? winners.includes(i) : i === s.reveal.correctIndex;
          if (isWinner) {
            tile.classList.add('is-correct');
          } else {
            tile.classList.add('is-wrong');
          }

          if (isConsensus && s.reveal.votersByOption && s.reveal.votersByOption[i]) {
            votersEl.innerHTML = s.reveal.votersByOption[i]
              .map(
                (v) => `
                <span class="option-voter-chip" title="${escapeHtml(v.name)}">
                  <img class="option-voter-photo" src="${escapeHtml(v.photoUrl)}" alt="${escapeHtml(v.name)}" />
                  ${v.usedDouble ? '<span class="chip-x2">x2</span>' : ''}
                </span>
              `
              )
              .join('');
          } else {
            votersEl.innerHTML = '';
          }
        } else {
          barEl.style.width = '0%';
          votersEl.innerHTML = '';
        }
      }
    }

    if (isReveal && s.reveal) {
      els.funfactLabel.textContent = isConsensus ? 'Para la sobremesa:' : 'Dato de sobremesa:';
      els.funfactText.textContent = s.reveal.funFact;
      els.funfactBox.classList.add('visible');
      els.pauseBtn.hidden = false;
      els.pauseBtn.textContent = s.paused ? 'Reanudar avance (P)' : 'Pausar avance (P)';
      els.addTimeBtn.hidden = true;
      els.revealNowBtn.hidden = true;

      const isLast = q.number >= q.total;
      els.showLeaderboardBtn.hidden = false;
      els.showLeaderboardBtn.innerHTML = isLast ? `${icons.get('trophy', 18)} Ver Podio ahora` : 'Ver marcador ahora →';
      els.skipToNextBtn.hidden = true;
      els.timerFill.style.width = '0%';
      els.timerBadge.textContent = isConsensus ? '★' : '✓';
      els.timerBadge.className = 'timer-badge';
      updateTimerVisual();
    } else {
      els.funfactBox.classList.remove('visible');
      els.pauseBtn.hidden = false;
      els.pauseBtn.textContent = s.paused ? 'Reanudar reloj (P)' : 'Pausar reloj (P)';
      els.addTimeBtn.hidden = false;
      els.revealNowBtn.hidden = false;
      els.revealNowBtn.textContent = isConsensus ? 'Cerrar votación y revelar' : 'Revelar respuesta';
      els.showLeaderboardBtn.hidden = true;
      els.skipToNextBtn.hidden = true;
      if (els.shortcutHint) els.shortcutHint.textContent = 'Avance automático al terminar el reloj';
      updateTimerVisual();
    }
  }

  function renderLeaderboard(s) {
    showScreen('leaderboard');
    els.headerProgressChip.hidden = false;
    els.headerProgressChip.textContent = `Pregunta ${s.currentIndex + 1} de ${s.totalQuestions}`;
    els.leaderboardSub.textContent = `Después de la pregunta ${s.currentIndex + 1} de ${s.totalQuestions}`;
    if (els.lbPauseBtn) {
      els.lbPauseBtn.textContent = s.paused ? 'Reanudar avance (P)' : 'Pausar avance (P)';
    }
    updateTimerVisual();

    const isFamilies = s.teamMode === 'families';
    const medals = [icons.get('medal1', 22), icons.get('medal2', 22), icons.get('medal3', 22)];

    if (isFamilies) {
      const famWin = s.roundFamilyWinner;
      els.leaderboardTitle.textContent = 'Marcador General por Familias';
      if (famWin) {
        const eyebrow = famWin.isOverallFallback
          ? `${icons.get('crown', 16)} Familia líder general`
          : `${icons.get('trophy', 16)} Familia ganadora de esta ronda`;
        const photosHtml = famWin.members
          .slice(0, 6)
          .map((m) => `<img class="winner-fam-img" src="${escapeHtml(m.photoUrl)}" alt="${escapeHtml(m.name)}" title="${escapeHtml(m.name)}" />`)
          .join('');
        els.winnerSpotlight.innerHTML = `
          <div class="winner-family-photos">${photosHtml}</div>
          <div class="winner-info">
            <div class="winner-eyebrow">${eyebrow}</div>
            <div class="winner-name">${icons.get('santa', 24)} ${escapeHtml(famWin.name)}</div>
            <div class="winner-stats">
              ${famWin.avgRoundDelta > 0 ? `<span class="winner-delta-pill">+${famWin.avgRoundDelta.toLocaleString('es-MX')} pts prom.</span>` : ''}
              <span class="winner-total-pill">Promedio general: ${famWin.avgScore.toLocaleString('es-MX')} pts</span>
            </div>
          </div>
        `;
      } else {
        els.winnerSpotlight.innerHTML = '';
      }

      els.photoScoreboard.className = 'photo-scoreboard is-families';
      els.photoScoreboard.innerHTML = (s.familyStandings || [])
        .map((f, idx) => {
          const rankLabel = medals[idx] || `#${f.rank}`;
          const rd = f.rankDelta || 0;
          const rankDeltaHtml = rd > 0
            ? `<span class="rank-delta-badge is-up" title="Subió ${rd}">▲ +${rd}</span>`
            : rd < 0
              ? `<span class="rank-delta-badge is-down" title="Bajó ${Math.abs(rd)}">▼ ${rd}</span>`
              : '';
          const membersImgs = f.members
            .map((m) => `<img class="family-member-img" src="${escapeHtml(m.photoUrl)}" alt="${escapeHtml(m.name)}" title="${escapeHtml(m.name)}" />`)
            .join('');
          return `
            <div class="family-rank-row ${idx === 0 ? 'is-first' : ''}">
              <div class="family-rank-pos">${rankLabel}</div>
              <div class="family-rank-meta">
                <div class="family-rank-name">${escapeHtml(f.name)}${rankDeltaHtml}</div>
                <div class="family-rank-sub">${f.memberCount} ${f.memberCount === 1 ? 'integrante' : 'integrantes'}</div>
              </div>
              <div class="family-member-photos">${membersImgs}</div>
              <div class="family-rank-score-box">
                <div class="family-rank-avg">${f.avgScore.toLocaleString('es-MX')} pts</div>
                <div class="family-rank-delta">${f.avgRoundDelta > 0 ? `+${f.avgRoundDelta.toLocaleString('es-MX')} prom.` : ''}</div>
              </div>
            </div>
          `;
        })
        .join('');
    } else {
      const win = s.roundWinner;
      els.leaderboardTitle.textContent = 'Marcador General';
      if (win) {
        const eyebrow = win.isOverallFallback ? `${icons.get('crown', 18)} Líder general` : `${icons.get('trophy', 18)} Ganador de esta ronda`;
        const fastestPill = win.correctRank === 1 ? `<span class="winner-total-pill">${icons.get('bolt', 16)} 1° más rápido</span>` : '';
        const streakPill = win.streak >= 2 ? `<span class="winner-total-pill">${icons.get('fire', 16)} Racha x${win.streak}</span>` : '';
        const x2Pill = win.usedDouble ? `<span class="winner-total-pill">${icons.get('star', 16)} Comodín x2</span>` : '';
        const confettiColors = ['#FFD65A', '#FFF7E8', '#B71C3A', '#FFD65A', '#CCE2CE', '#FFF7E8', '#FFD65A', '#B71C3A'];
        const confettiHtml = `<div class="confetti-layer" aria-hidden="true">${confettiColors
          .map((c, ci) => `<span class="confetti-piece" style="left:${8 + ci * 12}%;background:${c};animation-delay:${(ci * 0.35).toFixed(2)}s;animation-duration:${(2.6 + (ci % 3) * 0.45).toFixed(2)}s;"></span>`)
          .join('')}</div>`;
        els.winnerSpotlight.innerHTML = `
          ${confettiHtml}
          <div class="winner-photo-frame">
            <img class="winner-photo-img" src="${escapeHtml(win.photoUrl)}" alt="${escapeHtml(win.name)}" />
            <div class="winner-crown-badge" aria-hidden="true">${icons.get('crown', 26)}</div>
          </div>
          <div class="winner-info" style="position:relative;z-index:1;">
            <div class="winner-eyebrow">${eyebrow}</div>
            <div class="winner-name">${escapeHtml(win.name)}</div>
            <div class="winner-stats">
              ${win.lastDelta > 0 ? `<span class="winner-delta-pill" data-count-target="${win.lastDelta}" data-count-prefix="+" data-count-suffix=" pts">+0 pts</span>` : ''}
              <span class="winner-total-pill" data-count-target="${win.score}" data-count-prefix="Total: " data-count-suffix=" pts">Total: 0 pts</span>
              ${fastestPill}
              ${streakPill}
              ${x2Pill}
            </div>
          </div>
        `;
        runCountUps(els.winnerSpotlight);
      } else {
        els.winnerSpotlight.innerHTML = '';
      }

      // Photo-only general scoreboard (images instead of text names!)
      els.photoScoreboard.className = 'photo-scoreboard';
      els.photoScoreboard.innerHTML = s.players
        .map((p, idx) => {
          const rankLabel = medals[idx] || `#${p.rank}`;
          const deltaText = p.lastDelta > 0 ? `+${p.lastDelta.toLocaleString('es-MX')}` : '';
          const rd = p.rankDelta || 0;
          const rankDeltaHtml = rd > 0
            ? `<span class="rank-delta-badge is-up" title="Subió ${rd}">▲+${rd}</span>`
            : rd < 0
              ? `<span class="rank-delta-badge is-down" title="Bajó ${Math.abs(rd)}">▼${rd}</span>`
              : '';
          return `
            <div class="photo-rank-tile ${idx === 0 ? 'is-first' : ''}" title="${escapeHtml(p.name)} · ${p.score} pts">
              <span class="photo-rank-badge">${rankLabel}${rankDeltaHtml}</span>
              <img class="photo-rank-img" src="${escapeHtml(p.photoUrl)}" alt="${escapeHtml(p.name)}" />
              <div class="photo-rank-score">${p.score.toLocaleString('es-MX')} pts</div>
              <div class="photo-rank-delta">${deltaText}</div>
            </div>
          `;
        })
        .join('');
    }
  }

  function runCountUps(container) {
    if (!container) return;
    const nodes = container.querySelectorAll('[data-count-target]');
    nodes.forEach((node) => {
      const target = Number(node.dataset.countTarget || 0);
      const prefix = node.dataset.countPrefix || '';
      const suffix = node.dataset.countSuffix || '';
      const duration = 950;
      const start = performance.now();
      function step(now) {
        const t = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - t, 3);
        const val = Math.round(target * eased);
        node.textContent = `${prefix}${val.toLocaleString('es-MX')}${suffix}`;
        if (t < 1) {
          requestAnimationFrame(step);
        } else {
          node.classList.add('score-pop-done');
        }
      }
      requestAnimationFrame(step);
    });
  }

  function renderPodium(s) {
    showScreen('podium');
    els.headerProgressChip.hidden = false;
    els.headerProgressChip.textContent = '¡Juego completado!';
    els.podiumSub.textContent = `Gracias por jugar ${s.gameTitle} en familia`;

    const podiumConfettiEl = document.getElementById('podiumConfetti');
    if (podiumConfettiEl) {
      const colors = ['#FFD65A', '#FFF7E8', '#B71C3A', '#CCE2CE', '#FFD65A', '#B71C3A'];
      podiumConfettiEl.innerHTML = Array.from({ length: 24 })
        .map((_, i) => {
          const left = ((i * 4.3 + (i % 3) * 1.7) % 96) + 2;
          const color = colors[i % colors.length];
          const delay = ((i * 0.23) % 3.2).toFixed(2);
          const dur = (2.8 + (i % 4) * 0.55).toFixed(2);
          return `<span class="podium-confetti-piece" style="left:${left}%;background:${color};animation-delay:${delay}s;animation-duration:${dur}s;"></span>`;
        })
        .join('');
    }

    const otherGame = (s.availableGames || []).find((g) => g.gameId !== s.gameId);
    if (otherGame) {
      els.switchOtherGameBtn.hidden = false;
      els.switchOtherGameBtn.textContent = `Cambiar a ${otherGame.title} →`;
      els.switchOtherGameBtn.dataset.targetGame = otherGame.gameId;
    } else {
      els.switchOtherGameBtn.hidden = true;
    }

    if (s.teamMode === 'families') {
      const top3Fam = (s.familyStandings || []).slice(0, 3);
      const displayOrder = [];
      if (top3Fam[1]) displayOrder.push({ fam: top3Fam[1], place: 2, medal: icons.get('medal2', 28) });
      if (top3Fam[0]) displayOrder.push({ fam: top3Fam[0], place: 1, medal: icons.get('trophy', 30) });
      if (top3Fam[2]) displayOrder.push({ fam: top3Fam[2], place: 3, medal: icons.get('medal3', 28) });

      els.podiumStage.innerHTML = displayOrder
        .map(({ fam, place, medal }) => {
          const leadPhoto = fam.members[0] ? fam.members[0].photoUrl : '';
          return `
            <div class="podium-slot place-${place}">
              <div class="podium-avatar-wrap">
                ${place === 1 ? `<span class="podium-crown" aria-hidden="true">${icons.get('crown', 24)}</span>` : ''}
                ${leadPhoto ? `<img class="podium-photo-img" src="${escapeHtml(leadPhoto)}" alt="${escapeHtml(fam.name)}" />` : `<div class="podium-avatar">${escapeHtml(fam.icon)}</div>`}
              </div>
              <div class="podium-name">${escapeHtml(fam.name)}</div>
              <div class="podium-pts" data-count-target="${fam.avgScore}" data-count-suffix=" pts prom.">0 pts prom.</div>
              <div class="podium-pedestal">${medal} ${place}°</div>
            </div>
          `;
        })
        .join('');
      els.podiumRest.innerHTML = '';
    } else {
      const top3 = s.players.slice(0, 3);
      const displayOrder = [];
      if (top3[1]) displayOrder.push({ player: top3[1], place: 2, medal: icons.get('medal2', 28) });
      if (top3[0]) displayOrder.push({ player: top3[0], place: 1, medal: icons.get('trophy', 30) });
      if (top3[2]) displayOrder.push({ player: top3[2], place: 3, medal: icons.get('medal3', 28) });

      els.podiumStage.innerHTML = displayOrder
        .map(
          ({ player, place, medal }) => `
          <div class="podium-slot place-${place}">
            <div class="podium-avatar-wrap">
              ${place === 1 ? `<span class="podium-crown" aria-hidden="true">${icons.get('crown', 24)}</span>` : ''}
              <img class="podium-photo-img" src="${escapeHtml(player.photoUrl)}" alt="${escapeHtml(player.name)}" />
            </div>
            <div class="podium-name">${escapeHtml(player.name)}</div>
            <div class="podium-pts" data-count-target="${player.score}" data-count-suffix=" pts">0 pts</div>
            <div class="podium-pedestal">${medal} ${place}°</div>
          </div>
        `
        )
        .join('');

      const rest = s.players.slice(3);
      els.podiumRest.innerHTML = rest
        .map(
          (p) =>
            `<div class="rest-pill">#${p.rank} <img class="voter-pill-photo" src="${escapeHtml(p.photoUrl)}" alt="${escapeHtml(p.name)}" style="vertical-align: middle;" /> ${p.score.toLocaleString('es-MX')} pts</div>`
        )
        .join('');
    }
    runCountUps(els.podiumStage);

    els.awardsGrid.innerHTML = (s.superlatives || [])
      .map(
        (a) => `
        <div class="award-card">
          ${a.photoUrl ? `<img class="award-photo-img" src="${escapeHtml(a.photoUrl)}" alt="${escapeHtml(a.playerName)}" />` : `<div class="award-icon">${escapeHtml(a.icon)}</div>`}
          <div>
            <div class="award-title">${escapeHtml(a.title)}</div>
            <div class="award-winner">${escapeHtml(a.playerName)}</div>
            <div class="award-detail">${escapeHtml(a.detail)}</div>
          </div>
        </div>
      `
      )
      .join('');
  }

  let lastIntroSceneIdx = -1;

  function getIntroScenes() {
    if (state && state.mode === 'feud') {
      return [
        {
          headline: '¡Bienvenidos a 100 Mexicanos Dijeron!',
          subtitle: 'Duelo navideño por familias: adivinen las 5 respuestas más populares de nuestra encuesta mexicana.',
          visual: () => `<div style="display:flex;align-items:center;gap:18px;">${icons ? icons.get('trophy', 74) : ''}${icons ? icons.get('santa', 74) : ''}${icons ? icons.get('star', 74) : ''}</div>`
        },
        {
          headline: '1. Duelo al botón (Face-Off)',
          subtitle: 'Al iniciar cada ronda, un integrante de cada familia presiona ¡YO LA SÉ! en su celular. Quien dé la respuesta más alta gana el tablero.',
          visual: () => `<div class="intro-x2-pill" style="background:linear-gradient(135deg,#b71c3a,#8b132b);color:#fff7e8;border:3px solid #ffd65a;">¡YO LA SÉ!</div>`
        },
        {
          headline: '2. Turnos por integrante y 3 Strikes',
          subtitle: 'Los miembros de la familia ganadora responden por turno en su celular. Cada error suma un Strike rojo (✕ ✕ ✕).',
          visual: () => `<div style="display:flex;gap:16px;font-size:3.2rem;font-weight:900;color:#ff2a4b;text-shadow:0 0 24px rgba(183,28,58,0.8);"><span>✕</span><span>✕</span><span>✕</span></div>`
        },
        {
          headline: '3. ¡ROBO DE PUNTOS!',
          subtitle: 'Si juntan 3 Strikes, la familia rival tiene 1 oportunidad para acertar una casilla y robarse TODA la bolsa. ¡Ronda final al doble!',
          visual: () => `<div class="intro-x2-pill">★ ROBO DE BOLSA ★</div>`
        }
      ];
    }
    return [
      {
        headline: '¡Cómo se juega Consenso Familiar!',
        subtitle: 'Aquí no hay respuestas correctas ni incorrectas: ¡gana quien piense como la mayoría de la familia!',
        visual: () => `<div style="display:flex;align-items:center;gap:18px;">${icons ? icons.get('santa', 76) : ''}${icons ? icons.get('wreath', 76) : ''}${icons ? icons.get('reindeer', 76) : ''}</div>`
      },
      {
        headline: '1. Elige a un familiar de la lista',
        subtitle: 'En cada pregunta verás la lista A–Z de toda la familia en tu celular. ¡Toca a quien mejor encaje antes de que acabe el tiempo!',
        visual: () => `
          <div class="intro-mini-phone">
            <div class="intro-mini-row"><span>Adriana Soberano</span><span>Votar</span></div>
            <div class="intro-mini-row is-picked"><span>Alan Pedraza</span><span>✓ Elegido</span></div>
            <div class="intro-mini-row"><span>Arturo Colorado</span><span>Votar</span></div>
          </div>`
      },
      {
        headline: '2. Suma puntos por coincidir',
        subtitle: 'Entre más familiares voten por la misma persona que tú, ¡más puntos ganas! Si todos votan igual hay bono de +200 pts.',
        visual: () => `
          <div class="intro-bars-demo">
            <div class="intro-bar-row"><span style="width:110px;text-align:right;">★ Mayoría</span><div class="intro-bar-track"><div class="intro-bar-fill" style="width:72%;"></div></div><span>72%</span></div>
            <div class="intro-bar-row"><span style="width:110px;text-align:right;">2° lugar</span><div class="intro-bar-track"><div class="intro-bar-fill" style="width:20%;background:#cce2ce;"></div></div><span>20%</span></div>
            <div class="intro-bar-row"><span style="width:110px;text-align:right;">3° lugar</span><div class="intro-bar-track"><div class="intro-bar-fill" style="width:8%;background:#fff7e8;"></div></div><span>8%</span></div>
          </div>`
      },
      {
        headline: '3. Usa tus 2 Comodines x2',
        subtitle: 'Activa tu Comodín x2 antes de votar en las preguntas donde estés seguro de quién ganará… ¡y duplica tus puntos!',
        visual: () => `<div class="intro-x2-pill">★ COMODÍN x2 ★</div>`
      }
    ];
  }

  let lastFeudEventTs = 0;
  let lastFeudStrikeTs = 0;
  let lastFeudQuestionId = null;

  function triggerFeudStrikeFlash() {
    if (!els.feudStrikeFlash) return;
    els.feudStrikeFlash.hidden = false;
    els.feudStrikeFlash.style.animation = 'none';
    void els.feudStrikeFlash.offsetWidth;
    els.feudStrikeFlash.style.animation = '';
    setTimeout(() => {
      if (els.feudStrikeFlash) els.feudStrikeFlash.hidden = true;
    }, 1050);
  }

  function renderFeud(s) {
    showScreen('feud');
    const f = s.feud;
    if (!f) return;

    els.headerModeChip.hidden = false;
    els.headerModeChip.innerHTML = `${icons ? icons.get('santa', 16) : ''} Por familias`;
    els.headerProgressChip.hidden = false;
    els.headerProgressChip.textContent = `Ronda ${f.roundNumber} de ${f.totalRounds}`;

    if (els.feudRoundPill) els.feudRoundPill.textContent = `Ronda ${f.roundNumber} de ${f.totalRounds}`;
    if (els.feudCatPill) els.feudCatPill.textContent = f.category || 'Encuesta';
    if (els.feudDoubleBadge) els.feudDoubleBadge.hidden = f.multiplier <= 1;
    if (els.feudPotNum) els.feudPotNum.textContent = String(f.pot * f.multiplier);
    if (els.feudQuestionBanner) els.feudQuestionBanner.textContent = f.question;

    // Narrate new survey question in es-MX
    if (f.question && lastFeudQuestionId !== `${f.roundNumber}:${f.question}`) {
      lastFeudQuestionId = `${f.roundNumber}:${f.question}`;
      speakQuestionEsMx(f.question);
    }

    // Strikes row
    if (els.feudStrikesRow) {
      els.feudStrikesRow.querySelectorAll('.feud-strike-dot').forEach((dot, i) => {
        dot.classList.toggle('is-active', i < (f.strikes || 0));
      });
    }

    // Play sound effects & giant red X on new events
    if (f.lastStrikeAt && f.lastStrikeAt !== lastFeudStrikeTs) {
      lastFeudStrikeTs = f.lastStrikeAt;
      if (sound && sound.playStrike) sound.playStrike();
      triggerFeudStrikeFlash();
    }
    if (f.lastEvent && f.lastEvent.ts && f.lastEvent.ts !== lastFeudEventTs) {
      lastFeudEventTs = f.lastEvent.ts;
      if (f.lastEvent.type === 'hit' && sound && sound.playFeudHit) sound.playFeudHit();
      else if (f.lastEvent.type === 'buzz' && sound && sound.playBuzz) sound.playBuzz();
      else if ((f.lastEvent.type === 'steal_win' || f.lastEvent.type === 'board_clear') && sound && sound.playApplause) {
        sound.playApplause(2.8);
      }
    }

    // 5 Survey Slots
    if (els.feudSlotsList) {
      els.feudSlotsList.innerHTML = (f.answers || [])
        .map((a) => {
          const rev = Boolean(a.revealed);
          return `
            <button type="button" class="feud-slot ${rev ? 'is-revealed' : ''}" data-feud-slot="${a.index}" ${rev ? 'disabled' : ''}>
              <span class="feud-slot-rank">${a.index + 1}</span>
              <span class="feud-slot-text">${rev ? escapeHtml(a.text) : 'Respuesta oculta'}</span>
              <span class="feud-slot-pts">${rev ? a.points : '?'}</span>
            </button>
          `;
        })
        .join('');
    }

    // Event Toast
    if (els.feudEventToast) {
      if (f.lastEvent && f.lastEvent.text) {
        els.feudEventToast.hidden = false;
        els.feudEventToast.className = `feud-event-toast ${f.lastEvent.type === 'miss' || f.lastEvent.type === 'steal_fail' ? 'is-miss' : ''}`;
        els.feudEventToast.textContent = f.lastEvent.text;
      } else {
        els.feudEventToast.hidden = true;
      }
    }

    // Turn Spotlight Card
    if (els.feudTurnCard) {
      const isSteal = f.subPhase === 'steal_turn';
      const teamClass = f.activeFamilyId ? `is-team-${f.activeTeamSlot === 1 ? 1 : 0}` : '';
      els.feudTurnCard.className = `feud-turn-card ${teamClass} ${isSteal ? 'is-steal' : ''}`;

      if (f.subPhase === 'faceoff_buzz') {
        const chips = (f.faceoffPlayers || [])
          .map(
            (fp, idx) => `
            <div class="feud-faceoff-chip team-${idx % 2}">
              <img src="${escapeHtml(fp.photoUrl)}" alt="${escapeHtml(fp.playerName)}" />
              <span>${escapeHtml(fp.playerName.split(' ')[0])}</span>
              <small>${escapeHtml(fp.familyName)}</small>
            </div>`
          )
          .join('<span class="feud-faceoff-vs">VS</span>');
        els.feudTurnCard.innerHTML = `
          <span class="feud-turn-badge">⚡ Duelo al Botón</span>
          <div class="feud-turn-name">¡Presionen ¡YO LA SÉ!!</div>
          <div class="feud-turn-sub">El primero en tocar el botón en su celular responde</div>
          <div class="feud-faceoff-avatars">${chips}</div>
        `;
      } else if (f.subPhase === 'round_end') {
        const hasWinner = Boolean(f.winnerFamilyId);
        els.feudTurnCard.innerHTML = `
          <span class="feud-turn-badge">${icons ? icons.get(hasWinner ? 'trophy' : 'clock', 15) : ''} ${hasWinner ? 'Ganador de la Ronda' : 'Encuesta Terminada'}</span>
          <div class="feud-turn-name">${escapeHtml(hasWinner ? (f.winnerFamilyName || 'Familia ganadora') : 'Sin ganador esta ronda')}</div>
          <div class="feud-turn-sub">${hasWinner ? `+${(f.finalAward || 0).toLocaleString('es-MX')} puntos a su marcador` : 'Nadie sumó puntos · Pasando a la siguiente encuesta'}</div>
        `;
      } else if (f.activePlayer) {
        const badgeText =
          f.subPhase === 'faceoff_answer'
            ? '⚡ GANÓ EL BOTÓN · RESPONDE'
            : f.subPhase === 'steal_turn'
              ? '🚨 ¡OPORTUNIDAD DE ROBO!'
              : '🎯 TURNO EN EL TABLERO';
        const teamMembers = f.activeTeamMembers || [];
        const queueHtml =
          teamMembers.length > 1
            ? `<div class="feud-turn-queue">${teamMembers
                .map(
                  (m) => `
                <div class="feud-queue-chip ${m.isCurrent ? 'is-current' : ''}">
                  <img src="${escapeHtml(m.photoUrl)}" alt="${escapeHtml(m.name)}" />
                  <span>${escapeHtml(m.name.split(' ')[0])}</span>
                </div>`
                )
                .join('')}</div>`
            : '';
        els.feudTurnCard.innerHTML = `
          <div class="feud-turn-team-banner">${escapeHtml(f.activeFamilyName || 'Equipo en turno')}</div>
          <span class="feud-turn-badge">${badgeText}</span>
          <img class="feud-turn-photo" src="${escapeHtml(f.activePlayer.photoUrl)}" alt="${escapeHtml(f.activePlayer.name)}" />
          <div class="feud-turn-name">${escapeHtml(f.activePlayer.name)}</div>
          <div class="feud-turn-sub">Escribe tu respuesta en tu celular ahora</div>
          ${queueHtml}
        `;
      }
    }

    // Mini Family Standings
    if (els.feudFamiliesMini) {
      els.feudFamiliesMini.innerHTML = (s.familyStandings || [])
        .map((fam) => {
          const isCtrl = fam.familyId === f.controllingFamilyId || fam.familyId === f.activeFamilyId;
          return `
            <div class="feud-fam-row ${isCtrl ? 'is-controlling' : ''}">
              <span>${escapeHtml(fam.name)}</span>
              <strong style="color:#ffd65a;">${fam.avgScore.toLocaleString('es-MX')} pts</strong>
            </div>
          `;
        })
        .join('');
    }

    if (els.feudNextRoundBtn) {
      els.feudNextRoundBtn.hidden = false;
      if (f.subPhase === 'round_end') {
        els.feudNextRoundBtn.textContent = f.roundNumber >= f.totalRounds ? 'Ver Podio Final →' : 'Siguiente ronda →';
      } else {
        els.feudNextRoundBtn.textContent = f.roundNumber >= f.totalRounds ? 'Terminar y ver Podio →' : 'Saltar encuesta →';
      }
    }

    updateTimerVisual();
  }

  function renderIntroScene(idx) {
    const scenes = getIntroScenes();
    const safeIdx = Math.max(0, Math.min(scenes.length - 1, idx));
    if (safeIdx === lastIntroSceneIdx) return;
    lastIntroSceneIdx = safeIdx;
    const sc = scenes[safeIdx];
    if (els.introSceneBadge) els.introSceneBadge.textContent = `Video explicativo · ${safeIdx + 1} / ${scenes.length}`;
    if (els.introHeadline) els.introHeadline.textContent = sc.headline;
    if (els.introSubtitle) els.introSubtitle.textContent = sc.subtitle;
    if (els.introVisualStage) {
      els.introVisualStage.style.animation = 'none';
      void els.introVisualStage.offsetWidth;
      els.introVisualStage.style.animation = '';
      els.introVisualStage.innerHTML = sc.visual();
    }
    if (els.introChapters) {
      els.introChapters.querySelectorAll('.intro-dot').forEach((d, i) => {
        d.classList.toggle('active', i === safeIdx);
      });
    }
    if (sound && safeIdx > 0) sound.playTick(false, safeIdx);
    speakQuestionEsMx(`${sc.headline}. ${sc.subtitle}`);
  }

  function renderIntro(s) {
    showScreen('intro');
    els.headerModeChip.hidden = false;
    els.headerModeChip.textContent = s.teamMode === 'families' ? 'Por familias' : 'Todos contra todos';
    els.headerProgressChip.hidden = false;
    els.headerProgressChip.textContent = 'Reglas · Consenso Familiar';
    if (els.introPauseBtn) {
      els.introPauseBtn.textContent = s.paused ? 'Reanudar video' : 'Pausar video';
    }
    updateTimerVisual();
  }

  function renderGetReady(s) {
    showScreen('get_ready');
    const q = s.question;
    if (q) {
      els.headerModeChip.hidden = false;
      els.headerModeChip.textContent = s.teamMode === 'families' ? 'Por familias' : 'Todos contra todos';
      els.headerProgressChip.hidden = false;
      els.headerProgressChip.textContent = `Pregunta ${q.number} de ${q.total}`;
      if (els.getReadyNum) els.getReadyNum.textContent = `Pregunta ${q.number} de ${q.total}`;
      if (els.getReadyDifficulty) {
        const dKey = q.difficulty || 'media';
        const dLabel = q.difficultyLabel || 'Media';
        const dStars = q.difficultyStars || '★★';
        const dPts = (q.maxPoints || 1000).toLocaleString('es-MX');
        els.getReadyDifficulty.textContent = `${dStars} ${dLabel} · ${dPts} pts`;
        els.getReadyDifficulty.className = `difficulty-pill diff-${dKey}`;
      }
      if (els.getReadyDoubleBadge) els.getReadyDoubleBadge.hidden = !q.doublePoints;
      if (els.getReadyCategory) els.getReadyCategory.textContent = q.eraLabel || q.category || '';
    }
    updateTimerVisual();
  }

  function updateTimerVisual() {
    if (!state) return;

    if (state.phase === 'intro') {
      const totalMs = 14000;
      const remMs = state.paused
        ? Math.max(0, state.remainingMsWhenPaused || totalMs)
        : Math.max(0, (state.phaseEndsAt || Date.now()) - (Date.now() + serverOffsetMs));
      const elapsedMs = Math.max(0, Math.min(totalMs, totalMs - remMs));
      const pct = Math.min(100, (elapsedMs / totalMs) * 100);
      const sec = Math.max(0, Math.ceil(remMs / 1000));
      if (els.introTimelineFill) els.introTimelineFill.style.width = `${pct.toFixed(1)}%`;
      if (els.introTimerText) {
        els.introTimerText.textContent = state.paused ? 'Video en pausa' : `Inicia en ${sec}s…`;
      }
      const sceneIdx = Math.min(3, Math.floor(elapsedMs / 3500));
      renderIntroScene(sceneIdx);
      return;
    }

    if (state.phase === 'feud' && state.feud && els.feudTimerBadge) {
      const f = state.feud;
      if (f.subPhase === 'faceoff_buzz') {
        els.feudTimerBadge.textContent = 'BOTÓN';
        els.feudTimerBadge.className = 'timer-badge';
      } else if (f.turnEndsAt) {
        const remMs = Math.max(0, f.turnEndsAt - (Date.now() + serverOffsetMs));
        const sec = Math.ceil(remMs / 1000);
        els.feudTimerBadge.textContent = f.subPhase === 'round_end' ? `${sec}s` : String(sec);
        els.feudTimerBadge.className = f.subPhase !== 'round_end' && sec <= 5 ? 'timer-badge danger is-urgent' : 'timer-badge';
        if (f.subPhase !== 'round_end' && sec > 0 && sec !== lastTickSecond) {
          lastTickSecond = sec;
          if (sound) sound.playTick(sec <= 5, sec);
        }
      } else {
        els.feudTimerBadge.textContent = '--';
      }
      return;
    }

    if (state.phase === 'get_ready' && els.getReadyCountdown) {
      if (state.paused) {
        els.getReadyCountdown.textContent = '⏸';
      } else if (state.phaseEndsAt) {
        const sec = Math.max(1, Math.ceil((state.phaseEndsAt - (Date.now() + serverOffsetMs)) / 1000));
        els.getReadyCountdown.textContent = String(sec);
        if (sec !== lastTickSecond) {
          lastTickSecond = sec;
          sound.playTick(sec === 1);
        }
      }
      return;
    }

    if (state.phase === 'question') {
      const totalMs = Math.max(1000, state.currentDurationMs || state.settings.timerSeconds * 1000);
      let remainingMs;

      if (state.paused) {
        remainingMs = state.remainingMsWhenPaused;
        els.timerBadge.textContent = 'PAUSA';
        els.timerBadge.className = 'timer-badge paused';
      } else {
        const approxServerNow = Date.now() + serverOffsetMs;
        remainingMs = Math.max(0, state.questionEndsAt - approxServerNow);
        const sec = Math.ceil(remainingMs / 1000);
        els.timerBadge.textContent = String(sec);
        els.timerBadge.className = sec <= 5 ? 'timer-badge danger is-urgent' : 'timer-badge';

        if (sec > 0 && sec !== lastTickSecond) {
          lastTickSecond = sec;
          sound.playTick(sec <= 5, sec);
        }
      }

      const pct = Math.max(0, Math.min(100, (remainingMs / totalMs) * 100));
      els.timerFill.style.width = `${pct}%`;
      els.timerFill.classList.remove('warn', 'danger');
      if (remainingMs <= 5000) {
        els.timerFill.classList.add('danger');
      } else if (remainingMs <= 10000) {
        els.timerFill.classList.add('warn');
      }
      return;
    }

    if (state.phase === 'reveal' && els.shortcutHint) {
      const isLast = state.question && state.question.number >= state.question.total;
      if (state.paused) {
        els.shortcutHint.innerHTML = `${icons.get('pause', 14)} Avance automático en pausa`;
      } else if (state.phaseEndsAt) {
        const sec = Math.max(0, Math.ceil((state.phaseEndsAt - (Date.now() + serverOffsetMs)) / 1000));
        els.shortcutHint.textContent = isLast
          ? `Podio final automático en ${sec}s…`
          : `Marcador automático en ${sec}s…`;
      }
      return;
    }

    if (state.phase === 'leaderboard' && els.lbAutoHint) {
      if (state.paused) {
        els.lbAutoHint.innerHTML = `${icons.get('pause', 14)} Avance automático en pausa`;
      } else if (state.phaseEndsAt) {
        const sec = Math.max(0, Math.ceil((state.phaseEndsAt - (Date.now() + serverOffsetMs)) / 1000));
        els.lbAutoHint.textContent = `Siguiente pregunta automática en ${sec}s…`;
      }
    }
  }

  setInterval(updateTimerVisual, 150);

  function render(newState) {
    serverOffsetMs = newState.serverNow - Date.now();
    state = newState;

    els.headerRoomCode.textContent = state.code;
    if (els.showQrModalBtn) {
      els.showQrModalBtn.hidden = state.phase === 'setup' || state.phase === 'lobby';
    }
    if (state.phase !== 'setup') {
      els.gameTitle.textContent = state.gameTitle;
      els.gameSubtitle.textContent = state.gameSubtitle;
    }

    const isFreshQuestion =
      state.phase === 'question' && (lastPhase !== 'question' || lastQuestionIndex !== state.currentIndex);

    if (state.phase === 'lobby' && state.players.length > lastPlayerCount) {
      sound.playJoin();
    }
    if (state.phase === 'intro' && lastPhase !== 'intro') {
      lastIntroSceneIdx = -1;
      sound.playQuestionStart();
    } else if (state.phase === 'get_ready' && lastPhase !== 'get_ready') {
      lastTickSecond = -1;
      stopNarrator();
    } else if (isFreshQuestion) {
      lastTickSecond = -1;
      sound.playQuestionStart();
      if (state.question && state.question.question) {
        speakQuestionEsMx(state.question.question);
      }
    } else if (state.phase === 'reveal' && lastPhase !== 'reveal') {
      stopNarrator();
      sound.playReveal();
    } else if (state.phase === 'leaderboard' && lastPhase !== 'leaderboard') {
      stopNarrator();
      if (sound.playApplause) sound.playApplause(2.6);
    } else if (state.phase === 'podium' && lastPhase !== 'podium') {
      stopNarrator();
      sound.playPodium();
    } else if (state.phase === 'setup' || state.phase === 'lobby') {
      stopNarrator();
    }

    lastPlayerCount = state.players.length;
    lastPhase = state.phase;
    lastQuestionIndex = state.currentIndex;

    if (state.phase === 'setup') {
      renderSetup(state);
    } else if (state.phase === 'lobby') {
      renderLobby(state);
    } else if (state.phase === 'intro') {
      renderIntro(state);
    } else if (state.phase === 'feud') {
      renderFeud(state);
    } else if (state.phase === 'get_ready') {
      renderGetReady(state);
    } else if (state.phase === 'question' || state.phase === 'reveal') {
      renderQuestionOrReveal(state, isFreshQuestion);
    } else if (state.phase === 'leaderboard') {
      renderLeaderboard(state);
    } else if (state.phase === 'podium') {
      renderPodium(state);
    }
  }

  // Socket events
  socket.on('connect', () => {
    const savedCode = sessionStorage.getItem('nochebuena_host_room');
    socket.emit('host:create-room', { gameId: 'choque-generaciones', existingCode: savedCode }, (resp) => {
      if (resp && resp.ok && resp.state) {
        sessionStorage.setItem('nochebuena_host_room', resp.state.code);
        render(resp.state);
      }
    });
  });

  socket.on('tv:state', (newState) => {
    sessionStorage.setItem('nochebuena_host_room', newState.code);
    render(newState);
  });

  // Panel Principal (Setup) events
  els.setupGameCards.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-setup-game]');
    if (!btn) return;
    socket.emit('host:configure-setup', { gameId: btn.dataset.setupGame });
  });

  els.setupModeCards.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-team-mode]');
    if (!btn) return;
    socket.emit('host:configure-setup', { teamMode: btn.dataset.teamMode });
  });

  els.setupTimerSegmented.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-timer]');
    if (!btn) return;
    socket.emit('host:configure-setup', { timerSeconds: Number(btn.dataset.timer) });
  });

  els.setupLengthSegmented.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-limit]');
    if (!btn) return;
    socket.emit('host:configure-setup', { questionLimit: Number(btn.dataset.limit) });
  });

  if (els.resetDeckBtn) {
    els.resetDeckBtn.addEventListener('click', () => {
      socket.emit('host:reset-deck');
    });
  }

  els.openLobbyBtn.addEventListener('click', () => {
    socket.emit('host:open-lobby');
  });

  els.backToSetupBtn.addEventListener('click', () => {
    socket.emit('host:back-to-setup');
  });

  els.podiumBackSetupBtn.addEventListener('click', () => {
    socket.emit('host:back-to-setup');
  });

  ['questionBackSetupBtn', 'lbBackSetupBtn'].forEach((id) => {
    const btn = document.getElementById(id);
    if (btn) {
      btn.addEventListener('click', () => {
        socket.emit('host:back-to-setup');
      });
    }
  });

  // Lobby & game controls
  els.copyLinkBtn.addEventListener('click', async () => {
    if (!currentJoinUrl) return;
    try {
      await navigator.clipboard.writeText(currentJoinUrl);
      els.copyLinkBtn.textContent = '¡Enlace copiado!';
      setTimeout(() => {
        els.copyLinkBtn.textContent = 'Copiar enlace';
      }, 1800);
    } catch (e) {
      els.copyLinkBtn.textContent = currentJoinUrl;
    }
  });

  els.playerGrid.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-kick]');
    if (!btn) return;
    socket.emit('host:kick-player', { playerId: btn.dataset.kick });
  });

  els.playerGrid.addEventListener('change', (e) => {
    const sel = e.target.closest('[data-move-player]');
    if (!sel) return;
    socket.emit('host:move-player-family', {
      playerId: sel.dataset.movePlayer,
      familyId: sel.value
    });
  });

  els.startGameBtn.addEventListener('click', () => {
    socket.emit('host:start-game');
  });

  els.pauseBtn.addEventListener('click', () => {
    socket.emit('host:toggle-pause');
  });

  if (els.lbPauseBtn) {
    els.lbPauseBtn.addEventListener('click', () => {
      socket.emit('host:toggle-pause');
    });
  }

  els.addTimeBtn.addEventListener('click', () => {
    socket.emit('host:add-time', { seconds: 10 });
  });

  els.revealNowBtn.addEventListener('click', () => {
    socket.emit('host:reveal-now');
  });

  els.showLeaderboardBtn.addEventListener('click', () => {
    socket.emit('host:show-leaderboard');
  });

  els.skipToNextBtn.addEventListener('click', () => {
    socket.emit('host:next-question');
  });

  els.nextQuestionBtn.addEventListener('click', () => {
    socket.emit('host:next-question');
  });

  els.restartLobbyBtn.addEventListener('click', () => {
    socket.emit('host:restart-lobby');
  });

  els.switchOtherGameBtn.addEventListener('click', () => {
    const target = els.switchOtherGameBtn.dataset.targetGame;
    if (target) {
      socket.emit('host:select-game', { gameId: target });
    }
  });

  function syncSoundLabels(isMuted) {
    const label = isMuted ? `${icons.get('mute', 16)} Silencio` : `${icons.get('sound', 16)} Sonido`;
    els.soundToggleBtn.innerHTML = label;
    const sBtn = document.getElementById('setupSoundBtn');
    if (sBtn) sBtn.innerHTML = label;
  }

  els.soundToggleBtn.addEventListener('click', () => {
    syncSoundLabels(sound.toggleMute());
  });

  const setupSoundBtn = document.getElementById('setupSoundBtn');
  if (setupSoundBtn) {
    setupSoundBtn.addEventListener('click', () => {
      syncSoundLabels(sound.toggleMute());
    });
  }

  function toggleFullscreen() {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
    } else {
      document.exitFullscreen().catch(() => {});
    }
  }

  els.fullscreenBtn.addEventListener('click', toggleFullscreen);
  const setupFullscreenBtn = document.getElementById('setupFullscreenBtn');
  if (setupFullscreenBtn) {
    setupFullscreenBtn.addEventListener('click', toggleFullscreen);
  }

  // Keyboard shortcuts
  document.addEventListener('keydown', (e) => {
    if (!state) return;
    if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;

    if (e.code === 'Space' || e.code === 'Enter') {
      e.preventDefault();
      if (state.phase === 'setup') {
        socket.emit('host:open-lobby');
      } else if (state.phase === 'lobby' && state.players.length > 0) {
        socket.emit('host:start-game');
      } else if (state.phase === 'question') {
        socket.emit('host:reveal-now');
      } else if (state.phase === 'reveal') {
        socket.emit('host:show-leaderboard');
      } else if (state.phase === 'leaderboard') {
        socket.emit('host:next-question');
      }
    } else if (e.key === 'p' || e.key === 'P') {
      if (['question', 'reveal', 'leaderboard'].includes(state.phase)) {
        socket.emit('host:toggle-pause');
      }
    } else if (e.key === '+' || e.key === '=' || e.key === 't' || e.key === 'T') {
      if (state.phase === 'question') {
        socket.emit('host:add-time', { seconds: 10 });
      }
    } else if (e.key === 'm' || e.key === 'M') {
      const isMuted = sound.toggleMute();
      syncSoundLabels(isMuted);
    }
  });

  // ===== MEXICAN SPANISH (es-MX) NARRATOR =====
  let narratorEnabled = localStorage.getItem('nochebuena_narrator_mx') === '1';

  function syncNarratorBtn() {
    if (!els.narratorToggleBtn) return;
    els.narratorToggleBtn.setAttribute('aria-pressed', narratorEnabled ? 'true' : 'false');
    els.narratorToggleBtn.classList.toggle('is-active', narratorEnabled);
    els.narratorToggleBtn.innerHTML = `${icons ? icons.get(narratorEnabled ? 'sound' : 'mute', 16) : ''} Voz MX: ${narratorEnabled ? 'On' : 'Off'}`;
  }

  function scoreEsMxVoice(v) {
    const lang = String(v.lang || '').toLowerCase();
    const name = String(v.name || '').toLowerCase();
    if (!lang.startsWith('es')) return -999;
    let score = 0;
    if (/^es[-_]mx$/.test(lang)) score += 120;
    else if (/^es[-_](419|us)$/.test(lang)) score += 85;
    else score += 20;
    if (/natural|neural|online|premium|enhanced|wavenet|chirp/.test(name)) score += 110;
    if (/google/.test(name)) score += 90;
    if (/dalia|jorge|paulina|mia|sabina|angelica|juan/.test(name)) score += 50;
    if (/espeak|compact|zarvox|fred|eloquence|reed|shelley|grandma|grandpa/.test(name)) score -= 120;
    return score;
  }

  function pickEsMxVoice() {
    if (!('speechSynthesis' in window)) return null;
    const voices = (window.speechSynthesis.getVoices() || []).filter((v) => /^es/i.test(v.lang || ''));
    if (!voices.length) return null;
    voices.sort((a, b) => scoreEsMxVoice(b) - scoreEsMxVoice(a));
    return voices[0];
  }

  function stopNarrator() {
    if ('speechSynthesis' in window) {
      try { window.speechSynthesis.cancel(); } catch (e) {}
    }
  }

  function speakQuestionEsMx(text) {
    if (!narratorEnabled || !text || !('speechSynthesis' in window)) return;
    stopNarrator();
    const utter = new SpeechSynthesisUtterance(text);
    const voice = pickEsMxVoice();
    utter.lang = voice ? voice.lang : 'es-MX';
    utter.rate = 1.0;
    utter.pitch = 1.0;
    if (voice) utter.voice = voice;
    try { window.speechSynthesis.speak(utter); } catch (e) {}
  }

  if ('speechSynthesis' in window && window.speechSynthesis.onvoiceschanged !== undefined) {
    window.speechSynthesis.onvoiceschanged = () => { pickEsMxVoice(); };
  }
  syncNarratorBtn();

  if (els.narratorToggleBtn) {
    els.narratorToggleBtn.addEventListener('click', () => {
      narratorEnabled = !narratorEnabled;
      localStorage.setItem('nochebuena_narrator_mx', narratorEnabled ? '1' : '0');
      syncNarratorBtn();
      if (!narratorEnabled) {
        stopNarrator();
      } else if (state && state.phase === 'question' && state.question && state.question.question) {
        speakQuestionEsMx(state.question.question);
      } else {
        speakQuestionEsMx('Narrador activado en español de México.');
      }
    });
  }

  // ===== MID-GAME QR MODAL =====
  function openQrModal() {
    if (!els.qrModal || !state) return;
    if (els.qrModalImage && els.qrImage && els.qrImage.src) {
      els.qrModalImage.src = els.qrImage.src;
    }
    if (els.qrModalCode) els.qrModalCode.textContent = state.code || '----';
    if (els.qrModalUrl) els.qrModalUrl.textContent = (currentJoinUrl || '').replace(/^https?:\/\//, '');
    els.qrModal.hidden = false;
  }

  function closeQrModal() {
    if (els.qrModal) els.qrModal.hidden = true;
  }

  if (els.showQrModalBtn) els.showQrModalBtn.addEventListener('click', openQrModal);
  if (els.closeQrModalBtn) els.closeQrModalBtn.addEventListener('click', closeQrModal);
  if (els.qrModal) {
    els.qrModal.addEventListener('click', (e) => {
      if (e.target === els.qrModal) closeQrModal();
    });
  }

  // ===== LIVE FLOATING REACTIONS FROM PHONES (PURE VECTOR SHAPE, NO BOX) =====
  socket.on('tv:reaction', (payload) => {
    if (!els.tvReactionsLayer || !payload) return;
    const node = document.createElement('div');
    node.className = 'tv-reaction-float';
    const leftPct = 10 + Math.random() * 80;
    const sway = (Math.random() > 0.5 ? 1 : -1) * (18 + Math.random() * 24);
    const rot = (Math.random() > 0.5 ? 1 : -1) * (6 + Math.random() * 10);
    const dur = (2.4 + Math.random() * 0.9).toFixed(2);
    const size = Math.round(42 + Math.random() * 12);
    node.style.left = `${leftPct.toFixed(1)}%`;
    node.style.setProperty('--sway', `${sway.toFixed(0)}px`);
    node.style.setProperty('--rot', `${rot.toFixed(0)}deg`);
    node.style.setProperty('--dur', `${dur}s`);
    node.innerHTML = icons ? icons.get(payload.icon || 'star', size) : '★';
    els.tvReactionsLayer.appendChild(node);
    setTimeout(() => node.remove(), Number(dur) * 1000 + 120);
  });

  // ===== SCREEN WAKE LOCK (KEEP TV AWAKE) =====
  let wakeLockSentinel = null;
  async function acquireWakeLock() {
    if (!('wakeLock' in navigator)) return;
    try {
      wakeLockSentinel = await navigator.wakeLock.request('screen');
    } catch (e) {}
  }
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') acquireWakeLock();
  });
  document.addEventListener('pointerdown', acquireWakeLock, { once: true });
  acquireWakeLock();

  // ===== RENDER FREE-TIER ANTI-SLEEP KEEP-ALIVE PING (EVERY 8 MIN) =====
  setInterval(() => {
    fetch('/api/health').catch(() => {});
  }, 8 * 60 * 1000);

  if (els.skipIntroBtn) {
    els.skipIntroBtn.addEventListener('click', () => {
      stopNarrator();
      socket.emit('host:skip-intro');
    });
  }
  if (els.introPauseBtn) {
    els.introPauseBtn.addEventListener('click', () => {
      socket.emit('host:toggle-pause');
    });
  }

  if (els.feudSlotsList) {
    els.feudSlotsList.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-feud-slot]');
      if (!btn || btn.disabled) return;
      socket.emit('host:feud-reveal-slot', { index: Number(btn.dataset.feudSlot), awardToActive: true });
    });
  }
  if (els.feudNextRoundBtn) {
    els.feudNextRoundBtn.addEventListener('click', () => {
      socket.emit('host:feud-next-round');
    });
  }
  if (els.feudBackSetupBtn) {
    els.feudBackSetupBtn.addEventListener('click', () => {
      stopNarrator();
      socket.emit('host:back-to-setup');
    });
  }

  fetchNetworkInfo();
})();
