(function initPlayApp() {
  const socket = io();

  const SHAPES = ['▲', '◆', '●', '■'];
  const LETTERS = ['A', 'B', 'C', 'D'];

  const screens = {
    roomCode: document.getElementById('screenRoomCode'),
    picker: document.getElementById('screenPicker'),
    waiting: document.getElementById('screenWaiting'),
    intro: document.getElementById('screenIntro'),
    get_ready: document.getElementById('screenGetReady'),
    pad: document.getElementById('screenPad'),
    locked: document.getElementById('screenLocked'),
    result: document.getElementById('screenResult'),
    standings: document.getElementById('screenStandings'),
    final: document.getElementById('screenFinal'),
    feud: document.getElementById('screenFeud')
  };

  const els = {
    topbar: document.getElementById('playTopbar'),
    topPhoto: document.getElementById('topPhoto'),
    topName: document.getElementById('topName'),
    topScore: document.getElementById('topScore'),
    connStatusPill: document.getElementById('connStatusPill'),
    connStatusText: document.getElementById('connStatusText'),
    largeTextToggleBtn: document.getElementById('largeTextToggleBtn'),
    phoneIntroTitle: document.getElementById('phoneIntroTitle'),
    phoneIntroRules: document.getElementById('phoneIntroRules'),
    phoneIntroTimer: document.getElementById('phoneIntroTimer'),
    phoneGetReadyMeta: document.getElementById('phoneGetReadyMeta'),
    phoneGetReadyNum: document.getElementById('phoneGetReadyNum'),
    phoneFeudMeta: document.getElementById('phoneFeudMeta'),
    phoneFeudTimer: document.getElementById('phoneFeudTimer'),
    phoneFeudQuestion: document.getElementById('phoneFeudQuestion'),
    phoneFeudStage: document.getElementById('phoneFeudStage'),

    roomCodeForm: document.getElementById('roomCodeForm'),
    roomCodeInput: document.getElementById('roomCodeInput'),
    roomCodeError: document.getElementById('roomCodeError'),
    findRoomBtn: document.getElementById('findRoomBtn'),

    pickerGamePill: document.getElementById('pickerGamePill'),
    pickerModePill: document.getElementById('pickerModePill'),
    presetFamilyConfirm: document.getElementById('presetFamilyConfirm'),
    presetFamilyPhoto: document.getElementById('presetFamilyPhoto'),
    presetFamilyName: document.getElementById('presetFamilyName'),
    presetFamilySelect: document.getElementById('presetFamilySelect'),
    confirmPresetFamilyBtn: document.getElementById('confirmPresetFamilyBtn'),
    cancelPresetFamilyBtn: document.getElementById('cancelPresetFamilyBtn'),
    pickerList: document.getElementById('pickerList'),
    toggleCustomUserBtn: document.getElementById('toggleCustomUserBtn'),
    customUserForm: document.getElementById('customUserForm'),
    customNameInput: document.getElementById('customNameInput'),
    customAvatarGrid: document.getElementById('customAvatarGrid'),
    customFamilyGroup: document.getElementById('customFamilyGroup'),
    customFamilySelect: document.getElementById('customFamilySelect'),
    customJoinSubmitBtn: document.getElementById('customJoinSubmitBtn'),
    pickerError: document.getElementById('pickerError'),
    changeRoomBtn: document.getElementById('changeRoomBtn'),

    waitGamePill: document.getElementById('waitGamePill'),
    waitModePill: document.getElementById('waitModePill'),
    waitPhoto: document.getElementById('waitPhoto'),
    waitName: document.getElementById('waitName'),
    waitFeudBalance: document.getElementById('waitFeudBalance'),
    waitFamilyBox: document.getElementById('waitFamilyBox'),
    waitFamilySelect: document.getElementById('waitFamilySelect'),
    waitDesc: document.getElementById('waitDesc'),
    leaveRoomBtn: document.getElementById('leaveRoomBtn'),

    phoneQMeta: document.getElementById('phoneQMeta'),
    phoneTimer: document.getElementById('phoneTimer'),
    phonePausedBanner: document.getElementById('phonePausedBanner'),
    phoneQuestionPrompt: document.getElementById('phoneQuestionPrompt'),
    powerupBtn: document.getElementById('powerupBtn'),
    padGrid: document.getElementById('padGrid'),

    lockedX2Badge: document.getElementById('lockedX2Badge'),
    chosenPill: document.getElementById('chosenPill'),

    resultCard: document.getElementById('resultCard'),
    resultEmoji: document.getElementById('resultEmoji'),
    resultHeadline: document.getElementById('resultHeadline'),
    resultPoints: document.getElementById('resultPoints'),
    resultSubnote: document.getElementById('resultSubnote'),
    resultStreak: document.getElementById('resultStreak'),
    resultCorrectAnswer: document.getElementById('resultCorrectAnswer'),
    resultRank: document.getElementById('resultRank'),

    standingsRank: document.getElementById('standingsRank'),

    finalEmoji: document.getElementById('finalEmoji'),
    finalTitle: document.getElementById('finalTitle'),
    finalRank: document.getElementById('finalRank')
  };

  const hIcons = window.HolidayIcons;
  const joinBrandIconEl = document.getElementById('joinBrandIcon');
  if (joinBrandIconEl && hIcons) {
    joinBrandIconEl.innerHTML = hIcons.get('tree', 56);
  }
  const lockedIconEl = document.getElementById('lockedIcon');
  if (lockedIconEl && hIcons) lockedIconEl.innerHTML = hIcons.get('gift', 52);
  const standingsIconEl = document.getElementById('standingsIcon');
  if (standingsIconEl && hIcons) standingsIconEl.innerHTML = hIcons.get('bauble', 52);
  if (hIcons) {
    document.querySelectorAll('[data-micon]').forEach((el) => {
      el.innerHTML = hIcons.get(el.getAttribute('data-micon'), 24);
    });
  }

  let state = null;
  let currentRoster = null;
  let currentRoomCode = '';
  let serverOffsetMs = 0;
  let armedDouble = false;
  let lastQuestionId = null;
  let lastFeudTurnKey = null;
  let urgentVibratedForQ = null;

  const STORAGE_KEY = 'nochebuena_player_session_v2';

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function saveSession(data) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (e) {}
  }

  function loadSession() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (e) {
      return null;
    }
  }

  function clearSession() {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch (e) {}
  }

  function showScreen(name) {
    Object.entries(screens).forEach(([key, el]) => {
      el.classList.toggle('active', key === name);
    });
    els.topbar.hidden = name === 'roomCode' || name === 'picker';
  }

  const params = new URLSearchParams(window.location.search);
  const urlRoom = (params.get('room') || '').trim().toUpperCase().slice(0, 4);
  if (urlRoom) {
    els.roomCodeInput.value = urlRoom;
    currentRoomCode = urlRoom;
  }

  let pendingPresetUser = null;

  function hidePresetFamilyConfirm() {
    pendingPresetUser = null;
    if (els.presetFamilyConfirm) els.presetFamilyConfirm.hidden = true;
    if (els.pickerList) els.pickerList.hidden = false;
    if (els.toggleCustomUserBtn) els.toggleCustomUserBtn.hidden = false;
  }

  function renderRoster(roster) {
    currentRoster = roster;
    currentRoomCode = roster.roomCode;

    const gameIconName = roster.mode === 'feud' ? 'trophy' : roster.mode === 'consensus' ? 'reindeer' : 'gift';
    const gameIcon = hIcons ? hIcons.get(gameIconName, 16) : '';
    els.pickerGamePill.innerHTML = `${gameIcon} ${escapeHtml(roster.gameTitle)}`;
    els.pickerModePill.innerHTML = roster.teamMode === 'families' ? `${hIcons.get('santa', 16)} Por familias` : `${hIcons.get('stocking', 16)} Todos contra todos`;

    const showFamily = roster.teamMode === 'families';
    els.customFamilyGroup.hidden = !showFamily;
    if (!showFamily) {
      hidePresetFamilyConfirm();
    }

    if (roster.families && roster.families.length > 0) {
      const optionsHtml = roster.families
        .map((f) => `<option value="${escapeHtml(f.id)}">${escapeHtml(f.name)}</option>`)
        .join('');
      const prevVal = els.customFamilySelect.value;
      els.customFamilySelect.innerHTML = optionsHtml;
      if (prevVal && roster.families.some((f) => f.id === prevVal)) {
        els.customFamilySelect.value = prevVal;
      } else {
        els.customFamilySelect.value = 'invitados';
      }
      if (els.presetFamilySelect) {
        const prevPresetFam = els.presetFamilySelect.value;
        els.presetFamilySelect.innerHTML = optionsHtml;
        if (prevPresetFam && roster.families.some((f) => f.id === prevPresetFam)) {
          els.presetFamilySelect.value = prevPresetFam;
        }
      }
    }

    els.pickerList.innerHTML = (roster.users || [])
      .map((u) => {
        const famLine = showFamily ? `<span class="user-row-fam">${escapeHtml(u.familyName)}</span>` : '';
        const statusHtml = u.taken
          ? `<span class="user-row-status taken">✓ Utilizado</span>`
          : `<span class="user-row-status available">Elegir</span>`;
        return `
          <button type="button" class="user-row-btn" data-preset-id="${escapeHtml(u.id)}" ${u.taken ? 'disabled' : ''}>
            <img class="user-row-photo" src="${escapeHtml(u.photoUrl)}" alt="${escapeHtml(u.name)}" />
            <div class="user-row-info">
              <span class="user-row-name">${escapeHtml(u.name)}</span>
              ${famLine}
            </div>
            ${statusHtml}
          </button>
        `;
      })
      .join('');

    renderGuestAvatars(roster.guestAvatars || []);
  }

  let selectedGuestAvatarId = null;

  function renderGuestAvatars(avatars) {
    if (!els.customAvatarGrid) return;
    const list = Array.isArray(avatars) ? avatars : [];
    const selectedStillFree = list.some((a) => a.id === selectedGuestAvatarId && !a.taken);
    if (!selectedStillFree) {
      const firstFree = list.find((a) => !a.taken);
      selectedGuestAvatarId = firstFree ? firstFree.id : null;
    }

    els.customAvatarGrid.innerHTML = list
      .map((a) => {
        const isSelected = !a.taken && a.id === selectedGuestAvatarId;
        return `
          <button
            type="button"
            class="guest-avatar-btn ${isSelected ? 'is-selected' : ''} ${a.taken ? 'is-taken' : ''}"
            data-guest-avatar="${escapeHtml(a.id)}"
            role="radio"
            aria-checked="${isSelected ? 'true' : 'false'}"
            ${a.taken ? 'disabled' : ''}
          >
            ${a.taken ? '<span class="guest-avatar-taken-tag">Usado</span>' : ''}
            <img src="${escapeHtml(a.photoUrl)}" alt="${escapeHtml(a.label)}" />
            <span>${escapeHtml(a.label)}</span>
          </button>
        `;
      })
      .join('');
  }

  function loadRoomRoster(roomCode, silent = false) {
    const code = String(roomCode || '').trim().toUpperCase();
    if (code.length < 4) {
      if (!silent) els.roomCodeError.textContent = 'Escribe los 4 caracteres del código de sala.';
      return;
    }

    els.roomCodeError.textContent = '';
    els.pickerError.textContent = '';
    els.findRoomBtn.disabled = true;

    socket.emit('room:get-roster', { roomCode: code }, (resp) => {
      els.findRoomBtn.disabled = false;
      if (!resp || !resp.ok) {
        if (!silent) {
          els.roomCodeError.textContent = (resp && resp.error) || 'No encontramos esa sala.';
        }
        showScreen('roomCode');
        return;
      }
      renderRoster(resp.roster);
      showScreen('picker');
    });
  }

  function renderPowerupButton(s) {
    const left = s.player.powerupsLeft || 0;
    if (left <= 0) {
      armedDouble = false;
      els.powerupBtn.disabled = true;
      els.powerupBtn.classList.remove('armed');
      els.powerupBtn.setAttribute('aria-pressed', 'false');
      els.powerupBtn.textContent = 'Ya usaste tus 2 Comodines x2';
      return;
    }

    els.powerupBtn.disabled = Boolean(s.paused);
    els.powerupBtn.classList.toggle('armed', armedDouble);
    els.powerupBtn.setAttribute('aria-pressed', armedDouble ? 'true' : 'false');
    if (armedDouble) {
      els.powerupBtn.textContent = '¡COMODÍN x2 ACTIVADO! Toca tu respuesta';
    } else {
      const word = left === 1 ? 'Te queda 1' : `Te quedan ${left}`;
      els.powerupBtn.textContent = `Activar Comodín x2 (${word})`;
    }
  }

  function formatRankSummary(s) {
    if (s.teamMode === 'families' && s.player.familyRank) {
      return `${s.player.familyName} #${s.player.familyRank} (${s.player.familyAvgScore.toLocaleString('es-MX')} prom.) · Tú: ${s.player.score.toLocaleString('es-MX')} pts`;
    }
    return `Lugar #${s.player.rank} de ${s.totalPlayers} · ${s.player.score.toLocaleString('es-MX')} pts`;
  }

  function renderRevealScreen(s) {
    const isConsensus = s.mode === 'consensus';
    const answered = Boolean(s.myAnswer);
    const pts = answered ? s.myAnswer.pointsEarned || 0 : 0;
    const usedX2 = answered && s.myAnswer.usedDouble;

    els.resultSubnote.hidden = true;
    els.resultStreak.hidden = true;

    if (isConsensus) {
      if (!answered) {
        els.resultCard.className = 'result-card is-wrong';
        els.resultEmoji.innerHTML = hIcons.get('clock', 48);
        els.resultHeadline.textContent = 'Se acabó el tiempo';
        els.resultPoints.hidden = true;
      } else if (s.myAnswer.inMajority) {
        els.resultCard.className = 'result-card is-correct';
        els.resultEmoji.innerHTML = hIcons.get('wreath', 52);
        els.resultHeadline.textContent = s.reveal.isUnanimous
          ? '¡Consenso Total!'
          : '¡Pensaste como la mayoría!';
        els.resultPoints.textContent = `+${pts.toLocaleString('es-MX')} pts`;
        els.resultPoints.hidden = false;
        els.resultSubnote.textContent = usedX2
          ? `★ ¡Comodín x2 aplicado! Coincidiste con el ${s.myAnswer.votePct}% de la familia.`
          : `Coincidiste con el ${s.myAnswer.votePct}% de la familia.`;
        els.resultSubnote.hidden = false;
      } else if (s.myAnswer.isRebel) {
        els.resultCard.className = 'result-card is-rebel';
        els.resultEmoji.innerHTML = hIcons.get('reindeer', 52);
        els.resultHeadline.textContent = '¡Voto Rebelde!';
        els.resultPoints.textContent = `+${pts.toLocaleString('es-MX')} pts`;
        els.resultPoints.hidden = pts <= 0;
        els.resultSubnote.textContent = '¡Fuiste la única persona en elegir esta opción!';
        els.resultSubnote.hidden = false;
      } else {
        els.resultCard.className = 'result-card is-partial';
        els.resultEmoji.innerHTML = hIcons.get('bauble', 52);
        els.resultHeadline.textContent = '¡Sumaste puntos!';
        els.resultPoints.textContent = `+${pts.toLocaleString('es-MX')} pts`;
        els.resultPoints.hidden = pts <= 0;
        els.resultSubnote.textContent = usedX2
          ? `Comodín x2 aplicado · Coincidiste con el ${s.myAnswer.votePct}% de la familia.`
          : `Coincidiste con el ${s.myAnswer.votePct}% de la familia.`;
        els.resultSubnote.hidden = false;
      }

      if (answered && s.myAnswer.inMajority && s.player.streak >= 2) {
        els.resultStreak.innerHTML = `${hIcons.get('star', 16)} Sintonía familiar x${s.player.streak}`;
        els.resultStreak.hidden = false;
      }

      if (s.reveal.voteType === 'family_list') {
        const majTexts = s.reveal.majorityTexts || [];
        if (majTexts.length > 0) {
          els.resultCorrectAnswer.textContent =
            majTexts.length > 1 ? `Empate en la mayoría: ${majTexts.join(' / ')}` : `Mayoría familiar: ${majTexts[0]}`;
        } else {
          els.resultCorrectAnswer.textContent = 'Nadie votó en esta ronda.';
        }
      } else {
        const maj = s.reveal.majorityIndices || [];
        if (maj.length > 0) {
          const majLabel = maj
            .map((idx, i) => `${SHAPES[idx]} ${LETTERS[idx]} · ${(s.reveal.majorityTexts || [])[i] || ''}`)
            .join(' / ');
          els.resultCorrectAnswer.textContent =
            maj.length > 1 ? `Empate en la mayoría: ${majLabel}` : `Mayoría familiar: ${majLabel}`;
        } else {
          els.resultCorrectAnswer.textContent = 'Nadie votó en esta ronda.';
        }
      }
    } else {
      const isCorrect = answered && s.myAnswer.isCorrect;
      els.resultCard.className = `result-card ${isCorrect ? 'is-correct' : 'is-wrong'}`;

      if (isCorrect) {
        const cRank = s.myAnswer.correctRank || 1;
        els.resultEmoji.innerHTML = hIcons.get(cRank === 1 ? 'bolt' : 'wreath', 52);
        els.resultHeadline.textContent = cRank === 1 ? '¡1° más rápido!' : '¡Correcto!';
        els.resultPoints.textContent = `+${pts.toLocaleString('es-MX')} pts`;
        els.resultPoints.hidden = false;
        const rankNote =
          cRank === 1
            ? 'Puntaje completo por contestar primero'
            : `${cRank}° en responder bien · Puntos proporcionales`;
        els.resultSubnote.textContent = usedX2 ? `${rankNote} · Comodín x2` : rankNote;
        els.resultSubnote.hidden = false;
      } else if (answered) {
        els.resultEmoji.innerHTML = hIcons.get('bauble', 52);
        els.resultHeadline.textContent = '¡Casi! A la próxima';
        els.resultPoints.hidden = true;
        if (usedX2) {
          els.resultSubnote.textContent = 'Usaste tu Comodín x2 en esta pregunta.';
          els.resultSubnote.hidden = false;
        }
      } else {
        els.resultEmoji.innerHTML = hIcons.get('clock', 48);
        els.resultHeadline.textContent = 'Se acabó el tiempo';
        els.resultPoints.hidden = true;
      }

      if (isCorrect && s.player.streak >= 2) {
        els.resultStreak.innerHTML = `${hIcons.get('fire', 16)} Racha de ${s.player.streak} seguidas`;
        els.resultStreak.hidden = false;
      }

      const cIdx = s.reveal.correctIndex;
      els.resultCorrectAnswer.textContent = `Respuesta correcta: ${SHAPES[cIdx]} ${LETTERS[cIdx]} · ${s.reveal.correctText}`;
    }

    els.resultRank.textContent = formatRankSummary(s);
    showScreen('result');
  }

  function buildFeudReactionsHtml(label) {
    const ic = (name) => (hIcons ? hIcons.get(name, 22) : '');
    return `
      <div class="reaction-wrap" style="margin-top: 10px;">
        <div class="reaction-label">${escapeHtml(label)}</div>
        <div class="reaction-bar" data-reaction-bar>
          <button type="button" class="reaction-btn" data-react="trophy"><span>${ic('trophy')}</span><span>¡Bravo!</span></button>
          <button type="button" class="reaction-btn" data-react="crown"><span>${ic('crown')}</span><span>¡Crack!</span></button>
          <button type="button" class="reaction-btn" data-react="fire"><span>${ic('fire')}</span><span>¡Fuego!</span></button>
          <button type="button" class="reaction-btn" data-react="star"><span>${ic('star')}</span><span>¡Wow!</span></button>
        </div>
      </div>
    `;
  }

  function buildMiniStrikesHtml(strikes) {
    const count = Number(strikes) || 0;
    return `
      <div class="feud-mini-strikes" aria-label="${count} de 3 strikes">
        ${[0, 1, 2]
          .map((i) => `<span class="feud-mini-x ${i < count ? 'is-on' : ''}">✕</span>`)
          .join('')}
      </div>
    `;
  }

  function renderFeudScreen(s) {
    const f = s.feud;
    if (!f || !els.phoneFeudStage) return;

    const potTotal = (f.pot || 0) * (f.multiplier || 1);
    const multTag = f.multiplier > 1 ? ` · ×${f.multiplier}` : '';
    if (els.phoneFeudMeta) {
      els.phoneFeudMeta.textContent = `Ronda ${f.roundNumber}/${f.totalRounds}${multTag} · Bolsa: ${potTotal} pts`;
    }
    if (els.phoneFeudQuestion) {
      els.phoneFeudQuestion.textContent = f.question || '';
    }

    const myFamId = s.player.familyId;
    const isMyTurnToAnswer =
      ['faceoff_answer', 'play_turn', 'steal_turn'].includes(f.subPhase) &&
      f.activePlayer &&
      f.activePlayer.id === s.player.id;

    const isMyFaceoffBuzz =
      f.subPhase === 'faceoff_buzz' &&
      Array.isArray(f.faceoffPlayers) &&
      f.faceoffPlayers.some((fp) => fp.playerId === s.player.id);

    const turnKey = `${f.roundNumber}:${f.subPhase}:${f.activePlayer ? f.activePlayer.id : 'none'}:${f.turnEndsAt || 0}:${f.strikes}:${f.pot}`;

    // STATE 1: IT IS MY TURN TO ANSWER!
    if (isMyTurnToAnswer) {
      const inputTurnKey = `input:${f.roundNumber}:${f.subPhase}:${f.activePlayer.id}:${f.turnEndsAt || 0}`;
      if (lastFeudTurnKey !== inputTurnKey) {
        lastFeudTurnKey = inputTurnKey;
        const isSteal = f.subPhase === 'steal_turn';
        const isFaceoff = f.subPhase === 'faceoff_answer';
        const roleBanner = isSteal
          ? '⚡ ¡ROBO DE PUNTOS — TE TOCA A TI! ⚡'
          : isFaceoff
            ? '⚡ ¡GANASTE EL BOTÓN — RESPONDE AHORA! ⚡'
            : '★ ¡ES TU TURNO! ★';
        const subHint = isSteal
          ? `Si aciertas 1 respuesta oculta, tu familia se roba los ${potTotal} pts.`
          : 'Escribe tu respuesta (no importan acentos ni mayúsculas):';

        els.phoneFeudStage.innerHTML = `
          <div class="feud-answer-card ${isSteal ? 'feud-state-steal-me is-steal' : 'feud-state-my-turn'}">
            <div class="feud-role-banner">${escapeHtml(roleBanner)}</div>
            <img class="feud-turn-mini-photo" src="${escapeHtml(s.player.photoUrl)}" alt="${escapeHtml(s.player.name)}" />
            ${buildMiniStrikesHtml(f.strikes)}
            <p class="status-desc" style="margin: 0; font-size: 0.9rem;">${escapeHtml(subHint)}</p>
            <form id="feudAnswerForm" class="feud-answer-form" autocomplete="off">
              <input
                type="text"
                id="feudAnswerInput"
                class="feud-answer-input"
                placeholder="Escribe tu respuesta…"
                maxlength="60"
                autocomplete="off"
                autocorrect="off"
                required
              />
              <button type="submit" id="feudAnswerSubmitBtn" class="btn-join btn-gold-cta">
                Enviar respuesta →
              </button>
            </form>
          </div>
        `;
        if (navigator.vibrate) {
          try { navigator.vibrate([80, 40, 80]); } catch (e) {}
        }
        const inp = document.getElementById('feudAnswerInput');
        if (inp) {
          setTimeout(() => {
            try { inp.focus(); } catch (e) {}
          }, 80);
        }
      }
      updatePhoneTimer();
      showScreen('feud');
      return;
    }

    if (lastFeudTurnKey === turnKey) {
      updatePhoneTimer();
      showScreen('feud');
      return;
    }
    lastFeudTurnKey = turnKey;

    if (f.subPhase === 'faceoff_buzz') {
      if (isMyFaceoffBuzz) {
        if (navigator.vibrate) {
          try { navigator.vibrate([60, 30, 60]); } catch (e) {}
        }
        els.phoneFeudStage.innerHTML = `
          <div class="feud-buzz-wrap feud-state-my-turn">
            <div class="feud-role-banner">⚡ ¡DUELO AL BOTÓN — TE TOCA! ⚡</div>
            <button type="button" class="feud-buzz-btn" id="feudBuzzBtn">¡YO LA SÉ!</button>
            <p class="status-desc" style="margin: 0;">Tócalo primero para responder y ganar el control del tablero.</p>
          </div>
        `;
      } else {
        const myFamRep = (f.faceoffPlayers || []).find((fp) => fp.familyId === myFamId);
        const repsText = (f.faceoffPlayers || [])
          .map((fp) => `${fp.playerName} (${fp.familyName})`)
          .join(' vs ');
        els.phoneFeudStage.innerHTML = `
          <div class="status-card feud-state-my-family">
            <div class="feud-role-banner">🤝 DUELO AL BOTÓN · TU FAMILIA COMPITE</div>
            ${myFamRep ? `<img class="wait-photo" src="${escapeHtml(myFamRep.photoUrl)}" alt="${escapeHtml(myFamRep.playerName)}" />` : ''}
            <h2 class="status-title">${myFamRep ? `¡Vamos, ${escapeHtml(myFamRep.playerName.split(' ')[0])}!` : '¡Échale porras a tu familia!'}</h2>
            <p class="status-desc">${escapeHtml(repsText || 'Los representantes están listos en el botón.')}</p>
            ${buildFeudReactionsHtml('Anima en la TV')}
          </div>
        `;
      }
    } else if (f.subPhase === 'round_end') {
      const hasWinner = Boolean(f.winnerFamilyId);
      const iWon = hasWinner && f.winnerFamilyId === myFamId;
      const award = hasWinner ? (f.finalAward || 0) : 0;
      const winText = hasWinner
        ? `¡${f.winnerFamilyName} ganó +${award.toLocaleString('es-MX')} pts!`
        : 'Nadie sumó puntos en esta encuesta';
      els.phoneFeudStage.innerHTML = `
        <div class="status-card ${iWon ? 'feud-state-my-family' : 'feud-state-rival'}">
          <div class="feud-role-banner">${iWon ? '🏆 ¡GANÓ TU FAMILIA!' : '📢 ENCUESTA TERMINADA'}</div>
          <div class="status-big-emoji">${hIcons ? hIcons.get(hasWinner ? 'trophy' : 'clock', 48) : ''}</div>
          <h2 class="status-title">${escapeHtml(winText)}</h2>
          <p class="status-desc">Mira las respuestas faltantes en la TV · Ya viene la siguiente ronda.</p>
          ${buildFeudReactionsHtml('¡Celebra en la TV!')}
        </div>
      `;
    } else if (f.activePlayer) {
      const isSameFamily = f.activeFamilyId === myFamId;
      const isSteal = f.subPhase === 'steal_turn';
      const lastEvt =
        f.lastEvent && f.lastEvent.text
          ? `<div class="rank-highlight">${escapeHtml(f.lastEvent.text)}</div>`
          : '';

      if (isSameFamily) {
        // STATE 2: MY FAMILY'S TURN (teammate answering)
        const roleBanner = isSteal
          ? `⚡ ¡TU FAMILIA INTENTA ROBAR! · ${f.activeFamilyName || ''}`
          : `🤝 TURNO DE TU FAMILIA · ${f.activeFamilyName || ''}`;
        els.phoneFeudStage.innerHTML = `
          <div class="status-card feud-state-my-family">
            <div class="feud-role-banner">${escapeHtml(roleBanner)}</div>
            <img class="wait-photo" src="${escapeHtml(f.activePlayer.photoUrl)}" alt="${escapeHtml(f.activePlayer.name)}" />
            <h2 class="status-title">Responde ${escapeHtml(f.activePlayer.name)}</h2>
            ${buildMiniStrikesHtml(f.strikes)}
            <p class="status-desc" style="margin: 0;">¡Es de tu mismo equipo! Ayúdale a pensar una buena respuesta.</p>
            ${lastEvt}
            ${buildFeudReactionsHtml('Anima a tu familia')}
          </div>
        `;
      } else {
        // STATE 3: RIVAL FAMILY'S TURN
        const roleBanner = isSteal
          ? `🚨 ¡LA FAMILIA RIVAL INTENTA ROBAR!`
          : `⚔️ TURNO DE LA FAMILIA RIVAL · ${f.activeFamilyName || ''}`;
        const rivalSub = isSteal
          ? '¡Crucen los dedos! Si fallan, ustedes conservan toda la Bolsa.'
          : '¡Atentos! Si juntan 3 Strikes (✕✕✕), su familia podrá ROBAR toda la Bolsa.';
        els.phoneFeudStage.innerHTML = `
          <div class="status-card feud-state-rival">
            <div class="feud-role-banner">${escapeHtml(roleBanner)}</div>
            <img class="wait-photo" src="${escapeHtml(f.activePlayer.photoUrl)}" alt="${escapeHtml(f.activePlayer.name)}" />
            <h2 class="status-title">Responde ${escapeHtml(f.activePlayer.name)}</h2>
            ${buildMiniStrikesHtml(f.strikes)}
            <p class="status-desc" style="margin: 0;">${escapeHtml(rivalSub)}</p>
            ${lastEvt}
            ${buildFeudReactionsHtml('Reacciona en la TV')}
          </div>
        `;
      }
    } else {
      els.phoneFeudStage.innerHTML = `
        <div class="status-card">
          <h2 class="status-title">¡Mira el tablero en la TV!</h2>
          <p class="status-desc">Prepárate para tu turno…</p>
          ${buildFeudReactionsHtml('Reacciona en la TV')}
        </div>
      `;
    }

    updatePhoneTimer();
    showScreen('feud');
  }

  function renderState(s) {
    state = s;
    serverOffsetMs = s.serverNow - Date.now();

    els.topPhoto.src = s.player.photoUrl;
    els.topPhoto.alt = s.player.name;
    els.topName.textContent = s.player.name;
    els.topScore.textContent = `${s.player.score.toLocaleString('es-MX')} pts`;

    if (s.phase === 'setup' || s.phase === 'lobby') {
      armedDouble = false;
      lastQuestionId = null;
      lastFeudTurnKey = null;
      hidePresetFamilyConfirm();
      const waitIconName = s.mode === 'feud' ? 'trophy' : s.mode === 'consensus' ? 'reindeer' : 'gift';
      const icon = hIcons ? hIcons.get(waitIconName, 16) : '';
      els.waitGamePill.innerHTML = `${icon} ${escapeHtml(s.gameTitle)}`;
      els.waitModePill.innerHTML =
        s.teamMode === 'families' ? `${hIcons.get('santa', 16)} ${escapeHtml(s.player.familyName)}` : `${hIcons.get('stocking', 16)} Todos contra todos`;
      els.waitPhoto.src = s.player.photoUrl;
      els.waitPhoto.alt = s.player.name;
      els.waitName.textContent = s.player.name;

      if (els.waitFeudBalance) {
        if (s.mode === 'feud' && s.feudBalance) {
          els.waitFeudBalance.hidden = false;
          els.waitFeudBalance.className = `phone-feud-balance ${s.feudBalance.valid ? 'is-valid' : 'is-invalid'}`;
          els.waitFeudBalance.innerHTML = `
            <strong>${escapeHtml(s.feudBalance.summary || 'Balance de 2 familias')}</strong>
            <span>${s.feudBalance.valid ? '✓ ' : '⚠ '}${escapeHtml(s.feudBalance.reason)}</span>
          `;
        } else {
          els.waitFeudBalance.hidden = true;
        }
      }

      if (els.waitFamilyBox && els.waitFamilySelect) {
        const showFamSwitch = s.teamMode === 'families' && Array.isArray(s.families) && s.families.length > 0;
        els.waitFamilyBox.hidden = !showFamSwitch;
        if (showFamSwitch) {
          els.waitFamilySelect.innerHTML = s.families
            .map((f) => `<option value="${escapeHtml(f.id)}">${escapeHtml(f.name)}</option>`)
            .join('');
          els.waitFamilySelect.value = s.player.familyId || 'invitados';
        }
      }
      if (s.phase === 'setup') {
        els.waitDesc.textContent =
          'El anfitrión está terminando de configurar la dinámica en la TV. ¡En un momento empezamos!';
      } else if (s.mode === 'feud') {
        els.waitDesc.textContent =
          'En 100 Mexicanos Dijeron compiten exactamente 2 familias con los mismos integrantes. Si hace falta nivelar, cambia tu familia arriba.';
      } else {
        els.waitDesc.textContent =
          'Busca tu foto en la TV. Tendrás 4 botones grandes y 2 Comodines x2 para usar durante el juego.';
      }
      showScreen('waiting');
      return;
    }

    if (s.phase === 'intro') {
      armedDouble = false;
      lastFeudTurnKey = null;
      urgentVibratedForQ = null;
      if (screens.pad) screens.pad.classList.remove('is-urgent-pad');
      if (els.phoneIntroTitle && els.phoneIntroRules) {
        if (s.mode === 'feud') {
          els.phoneIntroTitle.textContent = '¿Cómo se juega 100 Mexicanos Dijeron?';
          els.phoneIntroRules.innerHTML =
            '1. <strong>Duelo al botón:</strong> 1 integrante por familia toca <em>¡YO LA SÉ!</em> para ganar el control.<br />' +
            '2. <strong>Por turnos:</strong> cada miembro de la familia responde en su celular; <strong>3 Strikes (✕✕✕)</strong> dan oportunidad de robo.<br />' +
            '3. <strong>Robo y Ronda Final:</strong> la familia rival puede robar toda la Bolsa con 1 acierto. ¡La última ronda vale al doble!';
        } else {
          els.phoneIntroTitle.textContent = '¿Cómo se juega Consenso Familiar?';
          els.phoneIntroRules.innerHTML =
            '1. En cada pregunta elige a un <strong>integrante de la familia</strong> de la lista.<br />' +
            '2. <strong>Gana la mayoría:</strong> entre más coincidan contigo, ¡más puntos sumas!<br />' +
            '3. Usa tus <strong>2 Comodines x2</strong> cuando estés seguro de quién ganará.';
        }
      }
      updatePhoneTimer();
      showScreen('intro');
      return;
    }

    if (s.phase === 'feud' && s.feud) {
      armedDouble = false;
      if (screens.pad) screens.pad.classList.remove('is-urgent-pad');
      renderFeudScreen(s);
      return;
    }

    if (s.phase === 'get_ready') {
      armedDouble = false;
      urgentVibratedForQ = null;
      if (screens.pad) screens.pad.classList.remove('is-urgent-pad');
      const q = s.question;
      if (els.phoneGetReadyMeta && q) {
        const dStars = q.difficultyStars || '★★';
        const dLabel = q.difficultyLabel || 'Media';
        const dPts = (q.maxPoints || 1000).toLocaleString('es-MX');
        els.phoneGetReadyMeta.textContent = `Pregunta ${q.number}/${q.total} · ${dStars} ${dLabel} (${dPts} pts)`;
      }
      updatePhoneTimer();
      showScreen('get_ready');
      return;
    }

    if (s.phase === 'question' && s.question) {
      if (s.question.id !== lastQuestionId) {
        lastQuestionId = s.question.id;
        armedDouble = false;
        urgentVibratedForQ = null;
      }

      const q = s.question;
      const isFamilyList = q.voteType === 'family_list';

      if (s.myAnswer) {
        if (screens.pad) screens.pad.classList.remove('is-urgent-pad');
        els.lockedX2Badge.hidden = !s.myAnswer.usedDouble;
        if (isFamilyList || s.myAnswer.candidateName) {
          els.chosenPill.className = 'chosen-pill opt-3';
          els.chosenPill.textContent = `Elegiste a: ${s.myAnswer.candidateName || ''}`;
        } else {
          const idx = s.myAnswer.optionIndex;
          const optText = q.options[idx] || '';
          els.chosenPill.className = `chosen-pill opt-${idx}`;
          els.chosenPill.textContent = `${SHAPES[idx]} ${LETTERS[idx]} · ${optText}`;
        }
        showScreen('locked');
        return;
      }

      const dbl = q.doublePoints ? ' · ★ DOBLE' : '';
      const diffText = q.difficultyStars ? ` · ${q.difficultyStars} ${(q.maxPoints || 1000).toLocaleString('es-MX')} pts` : '';
      els.phoneQMeta.textContent = `P${q.number}/${q.total}${diffText}${dbl}`;
      const phoneArtEl = document.getElementById('phoneQuestionArt');
      const phoneTextEl = document.getElementById('phoneQuestionText');
      if (phoneArtEl && window.QuestionArt) {
        phoneArtEl.innerHTML = window.QuestionArt.getForQuestion(q).svg;
      }
      if (phoneTextEl) {
        phoneTextEl.textContent = q.question;
      } else {
        els.phoneQuestionPrompt.textContent = q.question;
      }
      els.phonePausedBanner.hidden = !s.paused;

      renderPowerupButton(s);

      const famListEl = document.getElementById('familyVoteList');
      els.padGrid.hidden = isFamilyList;
      if (famListEl) {
        famListEl.hidden = !isFamilyList;
        if (isFamilyList) {
          famListEl.innerHTML = (q.voteCandidates || [])
            .map(
              (c) => `
              <button type="button" class="family-vote-item" data-candidate-id="${escapeHtml(c.id)}" ${s.paused ? 'disabled' : ''}>
                <img src="${escapeHtml(c.photoUrl)}" alt="${escapeHtml(c.name)}" />
                <span class="family-vote-item-name">${escapeHtml(c.name)}</span>
                <span class="family-vote-item-cta">Votar</span>
              </button>
            `
            )
            .join('');
        }
      }

      if (!isFamilyList) {
        for (let i = 0; i < 4; i++) {
          const label = document.getElementById(`padLabel${i}`);
          const btn = document.getElementById(`padBtn${i}`);
          label.textContent = q.options[i] || '';
          btn.disabled = Boolean(s.paused);
        }
      }

      updatePhoneTimer();
      showScreen('pad');
      return;
    }

    if (s.phase === 'reveal' && s.reveal) {
      armedDouble = false;
      if (screens.pad) screens.pad.classList.remove('is-urgent-pad');
      renderRevealScreen(s);
      return;
    }

    if (s.phase === 'leaderboard') {
      if (screens.pad) screens.pad.classList.remove('is-urgent-pad');
      els.standingsRank.textContent = formatRankSummary(s);
      showScreen('standings');
      return;
    }

    if (s.phase === 'podium') {
      lastFeudTurnKey = null;
      if (screens.pad) screens.pad.classList.remove('is-urgent-pad');
      const r = s.teamMode === 'families' && s.player.familyRank ? s.player.familyRank : s.player.rank;
      els.finalEmoji.innerHTML = hIcons.get(r === 1 ? 'trophy' : r === 2 ? 'medal2' : r === 3 ? 'medal3' : 'tree', 56);
      els.finalTitle.textContent = r === 1 ? '¡Ganaron la Nochebuena!' : '¡Feliz Nochebuena!';
      els.finalRank.textContent = formatRankSummary(s);
      showScreen('final');
    }
  }

  function updatePhoneTimer() {
    if (!state) return;

    if (state.phase === 'intro' && els.phoneIntroTimer) {
      if (state.paused) {
        els.phoneIntroTimer.textContent = 'Video en pausa en la TV';
      } else if (state.phaseEndsAt) {
        const sec = Math.max(0, Math.ceil((state.phaseEndsAt - (Date.now() + serverOffsetMs)) / 1000));
        els.phoneIntroTimer.textContent = `Iniciando en ${sec}s…`;
      }
      return;
    }

    if (state.phase === 'feud' && state.feud && els.phoneFeudTimer) {
      const f = state.feud;
      if (state.paused) {
        els.phoneFeudTimer.textContent = 'PAUSA';
        els.phoneFeudTimer.className = 'phone-timer';
        return;
      }
      if (f.subPhase === 'faceoff_buzz') {
        els.phoneFeudTimer.textContent = 'BOTÓN';
        els.phoneFeudTimer.className = 'phone-timer danger';
        return;
      }
      if (f.subPhase === 'round_end' || !f.turnEndsAt) {
        els.phoneFeudTimer.textContent = 'FIN';
        els.phoneFeudTimer.className = 'phone-timer';
        return;
      }
      const approxNow = Date.now() + serverOffsetMs;
      const sec = Math.max(0, Math.ceil((f.turnEndsAt - approxNow) / 1000));
      els.phoneFeudTimer.textContent = `${sec}s`;
      els.phoneFeudTimer.className = sec <= 5 && sec > 0 ? 'phone-timer danger is-urgent' : 'phone-timer';
      return;
    }

    if (state.phase === 'get_ready' && els.phoneGetReadyNum) {
      if (state.paused) {
        els.phoneGetReadyNum.textContent = '⏸';
      } else if (state.phaseEndsAt) {
        const sec = Math.max(1, Math.ceil((state.phaseEndsAt - (Date.now() + serverOffsetMs)) / 1000));
        els.phoneGetReadyNum.textContent = String(sec);
      }
      return;
    }

    if (state.phase !== 'question') return;
    if (state.paused) {
      els.phoneTimer.textContent = 'PAUSA';
      els.phoneTimer.className = 'phone-timer';
      if (screens.pad) screens.pad.classList.remove('is-urgent-pad');
      return;
    }
    const approxNow = Date.now() + serverOffsetMs;
    const remMs = Math.max(0, state.questionEndsAt - approxNow);
    const sec = Math.ceil(remMs / 1000);
    els.phoneTimer.textContent = `${sec}s`;
    const isUrgent = !state.myAnswer && sec <= 3 && sec > 0;
    els.phoneTimer.className = isUrgent ? 'phone-timer danger is-urgent' : sec <= 5 ? 'phone-timer danger' : 'phone-timer';
    if (screens.pad) screens.pad.classList.toggle('is-urgent-pad', isUrgent);

    if (isUrgent && state.question && urgentVibratedForQ !== state.question.id) {
      urgentVibratedForQ = state.question.id;
      if (navigator.vibrate) {
        try { navigator.vibrate([70, 50, 70]); } catch (e) {}
      }
    }
  }

  setInterval(updatePhoneTimer, 200);

  function attemptJoin(payload, silent = false) {
    els.pickerError.textContent = '';
    socket.emit('player:join', payload, (resp) => {
      if (!resp || !resp.ok) {
        if (!silent) {
          els.pickerError.textContent = (resp && resp.error) || 'No pudimos conectarte. Intenta de nuevo.';
        } else {
          clearSession();
          if (currentRoomCode) {
            loadRoomRoster(currentRoomCode, true);
          } else {
            showScreen('roomCode');
          }
        }
        return;
      }

      saveSession({
        roomCode: resp.state.roomCode,
        playerId: resp.playerId,
        presetId: resp.state.player.presetId
      });
      renderState(resp.state);
    });
  }

  // Room code form submit
  els.roomCodeForm.addEventListener('submit', (e) => {
    e.preventDefault();
    loadRoomRoster(els.roomCodeInput.value);
  });

  // Tap an alphabetical predetermined user
  els.pickerList.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-preset-id]');
    if (!btn || btn.disabled) return;
    const presetId = btn.dataset.presetId;

    if (currentRoster && currentRoster.teamMode === 'families' && els.presetFamilyConfirm) {
      const userObj = (currentRoster.users || []).find((u) => u.id === presetId);
      if (userObj) {
        pendingPresetUser = userObj;
        if (els.presetFamilyPhoto) {
          els.presetFamilyPhoto.src = userObj.photoUrl;
          els.presetFamilyPhoto.alt = userObj.name;
        }
        if (els.presetFamilyName) els.presetFamilyName.textContent = userObj.name;
        if (els.presetFamilySelect) {
          els.presetFamilySelect.value = userObj.familyId || 'invitados';
        }
        els.presetFamilyConfirm.hidden = false;
        els.pickerList.hidden = true;
        els.toggleCustomUserBtn.hidden = true;
        els.customUserForm.hidden = true;
        els.pickerError.textContent = '';
        return;
      }
    }

    attemptJoin({
      roomCode: currentRoomCode,
      presetId
    });
  });

  if (els.confirmPresetFamilyBtn) {
    els.confirmPresetFamilyBtn.addEventListener('click', () => {
      if (!pendingPresetUser) return;
      attemptJoin({
        roomCode: currentRoomCode,
        presetId: pendingPresetUser.id,
        familyId: els.presetFamilySelect ? els.presetFamilySelect.value : pendingPresetUser.familyId
      });
    });
  }

  if (els.cancelPresetFamilyBtn) {
    els.cancelPresetFamilyBtn.addEventListener('click', () => {
      hidePresetFamilyConfirm();
    });
  }

  if (els.waitFamilySelect) {
    els.waitFamilySelect.addEventListener('change', () => {
      socket.emit('player:change-family', { familyId: els.waitFamilySelect.value });
    });
  }

  // Toggle "Escribir otro usuario"
  els.toggleCustomUserBtn.addEventListener('click', () => {
    const isHidden = els.customUserForm.hidden;
    els.customUserForm.hidden = !isHidden;
    els.toggleCustomUserBtn.textContent = isHidden ? '− Ocultar campo de otro usuario' : '+ Escribir otro usuario';
    if (isHidden) {
      els.customNameInput.focus();
    }
  });

  // Pick guest avatar
  if (els.customAvatarGrid) {
    els.customAvatarGrid.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-guest-avatar]');
      if (!btn || btn.disabled) return;
      selectedGuestAvatarId = btn.dataset.guestAvatar;
      if (currentRoster && currentRoster.guestAvatars) {
        renderGuestAvatars(currentRoster.guestAvatars);
      }
    });
  }

  // Submit custom user
  els.customUserForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const customName = els.customNameInput.value.trim();
    if (!customName) {
      els.pickerError.textContent = 'Escribe el nombre del invitado.';
      return;
    }
    const hasFreeAvatars = currentRoster && Array.isArray(currentRoster.guestAvatars) && currentRoster.guestAvatars.some((a) => !a.taken);
    if (hasFreeAvatars && !selectedGuestAvatarId) {
      els.pickerError.textContent = 'Elige uno de los avatares disponibles.';
      return;
    }
    attemptJoin({
      roomCode: currentRoomCode,
      customName,
      guestAvatarId: selectedGuestAvatarId || undefined,
      familyId: els.customFamilySelect.value || 'invitados'
    });
  });

  els.changeRoomBtn.addEventListener('click', () => {
    currentRoomCode = '';
    els.roomCodeInput.value = '';
    showScreen('roomCode');
  });

  els.leaveRoomBtn.addEventListener('click', () => {
    socket.emit('player:leave');
    clearSession();
    state = null;
    if (currentRoomCode) {
      loadRoomRoster(currentRoomCode, false);
    } else {
      showScreen('roomCode');
    }
  });

  // Comodín x2 toggle
  els.powerupBtn.addEventListener('click', () => {
    if (!state || state.phase !== 'question' || state.paused) return;
    if ((state.player.powerupsLeft || 0) <= 0) return;
    armedDouble = !armedDouble;
    if (navigator.vibrate) navigator.vibrate(15);
    renderPowerupButton(state);
  });

  // 4-Button Pad tap
  els.padGrid.addEventListener('click', (e) => {
    const btn = e.target.closest('.pad-btn');
    if (!btn || btn.disabled) return;
    const optIndex = Number(btn.dataset.opt);
    const useDouble = armedDouble;

    if (navigator.vibrate) navigator.vibrate(25);

    els.padGrid.querySelectorAll('.pad-btn').forEach((b) => {
      b.disabled = true;
    });
    els.powerupBtn.disabled = true;

    socket.emit('player:answer', { optionIndex: optIndex, useDouble }, (resp) => {
      if (!resp || !resp.ok) {
        if (state && state.phase === 'question' && !state.paused) {
          els.padGrid.querySelectorAll('.pad-btn').forEach((b) => {
            b.disabled = false;
          });
          renderPowerupButton(state);
        }
      } else {
        armedDouble = false;
      }
    });
  });

  // Open Family-List vote tap
  const familyVoteListEl = document.getElementById('familyVoteList');
  if (familyVoteListEl) {
    familyVoteListEl.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-candidate-id]');
      if (!btn || btn.disabled) return;
      const candidateId = btn.dataset.candidateId;
      const useDouble = armedDouble;

      if (navigator.vibrate) navigator.vibrate(25);
      familyVoteListEl.querySelectorAll('.family-vote-item').forEach((b) => {
        b.disabled = true;
      });
      els.powerupBtn.disabled = true;

      socket.emit('player:answer', { candidateId, useDouble }, (resp) => {
        if (!resp || !resp.ok) {
          if (state && state.phase === 'question' && !state.paused) {
            familyVoteListEl.querySelectorAll('.family-vote-item').forEach((b) => {
              b.disabled = false;
            });
            renderPowerupButton(state);
          }
        } else {
          armedDouble = false;
        }
      });
    });
  }

  // 100 Mexicanos Dijeron: Face-Off Buzzer & Answer Form
  if (els.phoneFeudStage) {
    els.phoneFeudStage.addEventListener('click', (e) => {
      const buzzBtn = e.target.closest('#feudBuzzBtn');
      if (!buzzBtn || buzzBtn.disabled) return;
      buzzBtn.disabled = true;
      buzzBtn.textContent = '¡ENVIADO!';
      if (navigator.vibrate) {
        try { navigator.vibrate(45); } catch (err) {}
      }
      socket.emit('player:feud-buzz');
    });

    els.phoneFeudStage.addEventListener('submit', (e) => {
      const form = e.target.closest('#feudAnswerForm');
      if (!form) return;
      e.preventDefault();
      const input = form.querySelector('#feudAnswerInput');
      const submitBtn = form.querySelector('#feudAnswerSubmitBtn');
      const text = input ? input.value.trim() : '';
      if (!text) return;

      if (input) input.disabled = true;
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Revisando…';
      }
      if (navigator.vibrate) {
        try { navigator.vibrate(30); } catch (err) {}
      }
      socket.emit('player:feud-answer', { text }, (resp) => {
        if (!resp || !resp.ok) {
          if (input) input.disabled = false;
          if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.textContent = 'Enviar respuesta →';
          }
        }
      });
    });
  }

  // Connection status indicator
  function setConnStatus(online) {
    if (!els.connStatusPill || !els.connStatusText) return;
    els.connStatusPill.classList.toggle('is-online', online);
    els.connStatusPill.classList.toggle('is-offline', !online);
    els.connStatusText.textContent = online ? 'En línea' : 'Reconectando…';
  }

  // Socket lifecycle
  socket.on('connect', () => {
    setConnStatus(true);
    const saved = loadSession();
    if (saved && saved.roomCode && saved.playerId && (!urlRoom || urlRoom === saved.roomCode)) {
      currentRoomCode = saved.roomCode;
      attemptJoin({ roomCode: saved.roomCode, playerId: saved.playerId }, true);
    } else if (urlRoom) {
      loadRoomRoster(urlRoom, false);
    } else {
      showScreen('roomCode');
    }
  });

  socket.on('disconnect', () => setConnStatus(false));
  socket.io.on('reconnect_attempt', () => setConnStatus(false));

  socket.on('room:roster-updated', (roster) => {
    if (!state && roster.roomCode === currentRoomCode) {
      renderRoster(roster);
    }
  });

  socket.on('player:state', (newState) => {
    renderState(newState);
  });

  socket.on('player:kicked', () => {
    clearSession();
    state = null;
    els.pickerError.textContent = 'Fuiste desconectado de la sala. Puedes volver a elegir tu usuario.';
    if (currentRoomCode) {
      loadRoomRoster(currentRoomCode, false);
    } else {
      showScreen('roomCode');
    }
  });

  // A+ Large text accessibility toggle (65+)
  let largeTextEnabled = localStorage.getItem('nochebuena_large_text') === '1';
  function syncLargeText() {
    document.body.classList.toggle('is-large-text', largeTextEnabled);
    if (els.largeTextToggleBtn) {
      els.largeTextToggleBtn.classList.toggle('is-active', largeTextEnabled);
      els.largeTextToggleBtn.setAttribute('aria-pressed', largeTextEnabled ? 'true' : 'false');
    }
  }
  syncLargeText();
  if (els.largeTextToggleBtn) {
    els.largeTextToggleBtn.addEventListener('click', () => {
      largeTextEnabled = !largeTextEnabled;
      localStorage.setItem('nochebuena_large_text', largeTextEnabled ? '1' : '0');
      syncLargeText();
    });
  }

  // Live reactions sender (leaderboard / podium)
  document.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-react]');
    if (!btn) return;
    const icon = btn.getAttribute('data-react');
    socket.emit('player:react', { icon });
    if (navigator.vibrate) {
      try { navigator.vibrate(25); } catch (err) {}
    }
  });

  // Screen Wake Lock (prevent phone from sleeping during dinner)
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
})();
