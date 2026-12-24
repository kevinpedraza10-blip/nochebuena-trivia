// Pure Web Audio API festive sound effects (zero external dependencies)
(function attachSoundEngine(global) {
  let ctx = null;
  let muted = false;
  let noiseBuffer = null;

  function ensureContext() {
    if (muted) return null;
    if (!ctx) {
      const AudioCtx = global.AudioContext || global.webkitAudioContext;
      if (!AudioCtx) return null;
      ctx = new AudioCtx();
    }
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function getNoiseBuffer(audio) {
    if (noiseBuffer && noiseBuffer.sampleRate === audio.sampleRate) return noiseBuffer;
    const len = audio.sampleRate * 2;
    const buf = audio.createBuffer(1, len, audio.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    noiseBuffer = buf;
    return buf;
  }

  function playTone(freq, duration, startOffset = 0, type = 'triangle', volume = 0.14) {
    const audio = ensureContext();
    if (!audio) return;
    const now = audio.currentTime + startOffset;
    const osc = audio.createOscillator();
    const gain = audio.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + duration);

    osc.connect(gain);
    gain.connect(audio.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  // Realistic layered crowd applause (staggered band-pass filtered claps + warm fanfare)
  function playApplause(durationSec = 2.6) {
    const audio = ensureContext();
    if (!audio) return;
    const buf = getNoiseBuffer(audio);
    const baseNow = audio.currentTime;

    // 26 staggered individual claps for rich organic crowd texture
    const clapCount = Math.round(durationSec * 14);
    for (let i = 0; i < clapCount; i++) {
      const t = baseNow + (i / clapCount) * (durationSec * 0.78) + Math.random() * 0.12;
      const clapDur = 0.055 + Math.random() * 0.06;
      const src = audio.createBufferSource();
      src.buffer = buf;

      const filter = audio.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = 950 + Math.random() * 1400;
      filter.Q.value = 1.4 + Math.random() * 1.6;

      const gain = audio.createGain();
      const envFade = 1 - (i / clapCount) * 0.55;
      const peak = (0.045 + Math.random() * 0.035) * envFade;
      gain.gain.setValueAtTime(0.0005, t);
      gain.gain.exponentialRampToValueAtTime(peak, t + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0005, t + clapDur);

      src.connect(filter);
      filter.connect(gain);
      gain.connect(audio.destination);
      src.start(t, Math.random() * 1.2, clapDur + 0.02);
    }

    // Soft celebratory brass/chime chord over the applause
    playTone(523.25, 0.22, 0.02, 'triangle', 0.11); // C5
    playTone(659.25, 0.24, 0.11, 'triangle', 0.11); // E5
    playTone(783.99, 0.28, 0.2, 'triangle', 0.12);  // G5
    playTone(1046.5, 0.52, 0.3, 'triangle', 0.14);  // C6
  }

  global.NochebuenaSound = {
    isMuted() {
      return muted;
    },
    toggleMute() {
      muted = !muted;
      return muted;
    },
    playJoin() {
      playTone(587.33, 0.16, 0, 'sine', 0.11); // D5
      playTone(880.0, 0.24, 0.09, 'sine', 0.12); // A5
    },
    playQuestionStart() {
      playTone(523.25, 0.14, 0, 'triangle', 0.12); // C5
      playTone(659.25, 0.14, 0.09, 'triangle', 0.12); // E5
      playTone(783.99, 0.26, 0.18, 'triangle', 0.14); // G5
    },
    playTick(urgent = false, sec = 0) {
      if (urgent) {
        playTone(1040, 0.055, 0, 'triangle', 0.13);
        playTone(1320, 0.05, 0.075, 'sine', 0.09);
      } else {
        // Subtle gameshow tick-tock every second
        const freq = sec % 2 === 0 ? 820 : 660;
        playTone(freq, 0.045, 0, 'sine', 0.075);
      }
    },
    playReveal() {
      playTone(523.25, 0.18, 0, 'triangle', 0.13);
      playTone(659.25, 0.18, 0.11, 'triangle', 0.13);
      playTone(783.99, 0.2, 0.22, 'triangle', 0.14);
      playTone(1046.5, 0.45, 0.33, 'triangle', 0.16);
    },
    playApplause(durationSec = 2.6) {
      playApplause(durationSec);
    },
    playBuzz() {
      playTone(620, 0.14, 0, 'sawtooth', 0.12);
      playTone(880, 0.22, 0.08, 'triangle', 0.15);
    },
    playStrike() {
      // Classic low gameshow buzzer (BZZZT!)
      playTone(155, 0.42, 0, 'sawtooth', 0.16);
      playTone(146, 0.42, 0.02, 'square', 0.11);
    },
    playFeudHit() {
      // Bright classic survey board flip chime (DING-DING!)
      playTone(783.99, 0.12, 0, 'triangle', 0.15);
      playTone(1046.5, 0.34, 0.09, 'triangle', 0.17);
    },
    playPodium() {
      playApplause(3.2);
      const notes = [
        [523.25, 0.16, 0],
        [659.25, 0.16, 0.13],
        [783.99, 0.16, 0.26],
        [1046.5, 0.34, 0.39],
        [783.99, 0.16, 0.62],
        [1046.5, 0.6, 0.76]
      ];
      notes.forEach(([f, d, o]) => playTone(f, d, o, 'triangle', 0.14));
    }
  };
})(window);
