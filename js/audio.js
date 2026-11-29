// GT2D V3 — Sintetizador Web Audio API com Volume Mestre, Passos, Portas, Clima e Motores Distintos
window.GT2D_AUDIO = (function () {
  let ctx = null, masterGain = null, muted = false, musicOn = true, volume = 0.7;
  let musicTimer = null, engineOsc = null, engineGain = null, engineProfile = 'car', sirenTimer = null, lastStepAt = 0;

  function init() {
    if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    ctx = new AudioCtx();
    masterGain = ctx.createGain();
    masterGain.gain.value = muted ? 0 : volume;
    masterGain.connect(ctx.destination);
    startMusicLoop();
  }

  function applyGain() {
    if (masterGain && ctx) masterGain.gain.setTargetAtTime(muted ? 0 : volume, ctx.currentTime, 0.03);
  }

  function tone(freq, dur, type = 'square', vol = 0.08, slideTo = null) {
    if (muted || !ctx || !masterGain) return;
    try {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), now + dur);
      g.gain.setValueAtTime(vol, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + dur);
      osc.connect(g); g.connect(masterGain);
      osc.start(now); osc.stop(now + dur);
    } catch (e) {}
  }

  function noiseBurst(dur, vol = 0.05) {
    if (muted || !ctx || !masterGain) return;
    try {
      const bufferSize = Math.floor(ctx.sampleRate * dur);
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
      const src = ctx.createBufferSource();
      src.buffer = buffer;
      const g = ctx.createGain(); g.gain.value = vol;
      src.connect(g); g.connect(masterGain); src.start();
    } catch (e) {}
  }

  function playJump()    { tone(260, 0.12, 'square', 0.06, 520); }
  function playClick()   { tone(620, 0.05, 'triangle', 0.05, 820); }
  function playDoor()    { tone(210, 0.09, 'triangle', 0.08, 140); setTimeout(() => tone(320, 0.07, 'sine', 0.05), 80); }
  function playCash()    { tone(880, 0.08, 'sine', 0.09); setTimeout(() => tone(1320, 0.14, 'sine', 0.09), 75); }
  function playError()   { tone(180, 0.18, 'sawtooth', 0.08, 110); }
  function playHorn()    { tone(340, 0.25, 'sawtooth', 0.09); tone(425, 0.25, 'sawtooth', 0.07); }
  function playSplash()  { noiseBurst(0.18, 0.07); tone(160, 0.2, 'triangle', 0.06, 65); }
  function playThunder() { noiseBurst(0.55, 0.12); tone(75, 0.5, 'sawtooth', 0.08, 35); }
  function playAlarm()   { tone(920, 0.18, 'sawtooth', 0.09, 600); setTimeout(() => tone(600, 0.18, 'sawtooth', 0.09, 920), 190); }
  function playCollect() { tone(523, 0.07, 'square', 0.07); setTimeout(() => tone(659, 0.07, 'square', 0.07), 70); setTimeout(() => tone(1046, 0.15, 'square', 0.08), 140); }

  function playStep(running) {
    const now = performance.now();
    if (now - lastStepAt < (running ? 210 : 340)) return;
    lastStepAt = now;
    tone(running ? 135 : 110, 0.04, 'triangle', 0.03, 60);
  }

  function updateEngine(active, speedRatio, profile = 'car') {
    if (muted || !ctx || !masterGain) { if (engineGain) engineGain.gain.value = 0; return; }
    if (active && (!engineOsc || engineProfile !== profile)) {
      if (engineOsc) { try { engineOsc.stop(); } catch (e) {} engineOsc = null; }
      engineProfile = profile;
      engineOsc = ctx.createOscillator();
      engineGain = ctx.createGain();
      const waveMap = { car: 'sawtooth', sport: 'sawtooth', heavy: 'square', moto: 'sawtooth', electric: 'sine', bike: 'triangle', boat: 'triangle' };
      engineOsc.type = waveMap[profile] || 'sawtooth';
      engineOsc.frequency.value = 55;
      engineGain.gain.value = 0;
      engineOsc.connect(engineGain); engineGain.connect(masterGain); engineOsc.start();
    }
    if (engineOsc && engineGain) {
      if (!active || profile === 'bike') {
        engineGain.gain.setTargetAtTime(0, ctx.currentTime, 0.05);
      } else {
        const baseMap = { car: 52, sport: 68, heavy: 36, moto: 88, electric: 140, boat: 62 };
        const spanMap = { car: 135, sport: 210, heavy: 85, moto: 230, electric: 180, boat: 115 };
        const freq = (baseMap[profile] || 52) + Math.abs(speedRatio) * (spanMap[profile] || 135);
        engineOsc.frequency.setTargetAtTime(freq, ctx.currentTime, 0.05);
        engineGain.gain.setTargetAtTime(0.024 + Math.abs(speedRatio) * 0.022, ctx.currentTime, 0.06);
      }
    }
  }

  function setPoliceSiren(on) {
    if (on && !sirenTimer) {
      let hi = true;
      sirenTimer = setInterval(() => { if (!muted && ctx) tone(hi ? 790 : 540, 0.28, 'sine', 0.055); hi = !hi; }, 310);
    } else if (!on && sirenTimer) { clearInterval(sirenTimer); sirenTimer = null; }
  }

  function startMusicLoop() {
    if (musicTimer) return;
    const notes = [261.6, 329.6, 392.0, 440.0, 392.0, 329.6, 293.7, 349.2];
    let step = 0;
    musicTimer = setInterval(() => {
      if (muted || !musicOn || !ctx || ctx.state !== 'running') return;
      const n = notes[step % notes.length];
      tone(n * 0.5, 0.28, 'triangle', 0.02);
      if (step % 2 === 0) tone(n, 0.14, 'sine', 0.014);
      step++;
    }, 540);
  }

  return {
    init, playJump, playClick, playDoor, playCash, playError, playHorn, playSplash, playThunder,
    playAlarm, playCollect, playStep, updateEngine, setPoliceSiren,
    setVolume(v) { volume = Math.max(0, Math.min(1, Number(v))); applyGain(); return volume; },
    getVolume()  { return volume; },
    toggleMute() { muted = !muted; applyGain(); return muted; },
    toggleMusic(){ musicOn = !musicOn; return musicOn; },
    isMuted()    { return muted; },
    isMusicOn()  { return musicOn; }
  };
})();
