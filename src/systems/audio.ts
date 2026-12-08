let audioCtx: AudioContext | null = null;
let noiseBuffer: AudioBuffer | null = null;
let sfxBus: GainNode | null = null;
let musicBus: GainNode | null = null;
let musicStarted = false;
let currentSfxVolume = 0.85;
let currentMusicVolume = 0.35;

function ensureAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const Ctx =
      window.AudioContext ||
      (window as unknown as { readonly webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!Ctx) return null;
    audioCtx = new Ctx();
  }
  if (audioCtx.state === 'suspended') {
    void audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function getSfxBus(ctx: AudioContext): GainNode {
  if (!sfxBus) {
    sfxBus = ctx.createGain();
    sfxBus.gain.value = currentSfxVolume;
    sfxBus.connect(ctx.destination);
  }
  return sfxBus;
}

function ensureAmbientMusic(ctx: AudioContext): void {
  if (!musicBus) {
    musicBus = ctx.createGain();
    musicBus.gain.value = currentMusicVolume * 0.035;
    musicBus.connect(ctx.destination);
  }
  if (musicStarted || ctx.state !== 'running') return;
  musicStarted = true;
  // Soft Kerala tanpura-inspired warm drone (root Sa + fifth Pa + octave)
  for (const freq of [130.81, 196.0, 261.63]) {
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.value = freq;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 420;
    osc.connect(filter).connect(musicBus);
    osc.start();
  }
}

export function setSfxMasterVolume(volume: number): void {
  currentSfxVolume = Math.max(0, Math.min(1, volume));
  if (sfxBus && audioCtx) {
    sfxBus.gain.setTargetAtTime(currentSfxVolume, audioCtx.currentTime, 0.03);
  }
}

export function setAmbientMusicVolume(volume: number): void {
  currentMusicVolume = Math.max(0, Math.min(1, volume));
  if (musicBus && audioCtx) {
    musicBus.gain.setTargetAtTime(currentMusicVolume * 0.035, audioCtx.currentTime, 0.05);
  }
}

function getNoiseBuffer(ctx: AudioContext): AudioBuffer {
  if (noiseBuffer) return noiseBuffer;
  const length = Math.floor(ctx.sampleRate * 0.25);
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) {
    data[i] = Math.random() * 2 - 1;
  }
  noiseBuffer = buffer;
  return buffer;
}

export function unlockAudio(): void {
  const ctx = ensureAudioContext();
  if (ctx) {
    getSfxBus(ctx);
    ensureAmbientMusic(ctx);
  }
}

export function playFootstepSound(isWet: boolean, isSprinting: boolean): void {
  const ctx = ensureAudioContext();
  if (!ctx || ctx.state !== 'running') return;

  const now = ctx.currentTime;
  const baseVol = isSprinting ? 0.14 : 0.085;

  // Low earthen thud
  const osc = ctx.createOscillator();
  const oscGain = ctx.createGain();
  osc.type = 'triangle';
  const pitchJitter = 0.92 + Math.random() * 0.16;
  osc.frequency.setValueAtTime((isWet ? 115 : 135) * pitchJitter, now);
  osc.frequency.exponentialRampToValueAtTime(48, now + 0.07);
  oscGain.gain.setValueAtTime(baseVol, now);
  oscGain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
  osc.connect(oscGain).connect(getSfxBus(ctx));
  osc.start(now);
  osc.stop(now + 0.085);

  // Grit crunch or wet water splash layer
  const src = ctx.createBufferSource();
  src.buffer = getNoiseBuffer(ctx);
  const filter = ctx.createBiquadFilter();
  filter.type = isWet ? 'bandpass' : 'lowpass';
  filter.frequency.setValueAtTime(isWet ? 1900 : 950, now);
  if (isWet) filter.Q.setValueAtTime(1.4, now);

  const noiseGain = ctx.createGain();
  const splashVol = isWet ? baseVol * 1.15 : baseVol * 0.45;
  const duration = isWet ? 0.12 : 0.055;
  noiseGain.gain.setValueAtTime(splashVol, now);
  noiseGain.gain.exponentialRampToValueAtTime(0.001, now + duration);

  src.connect(filter).connect(noiseGain).connect(getSfxBus(ctx));
  src.start(now);
  src.stop(now + duration + 0.01);
}

export function playJumpSound(): void {
  const ctx = ensureAudioContext();
  if (!ctx || ctx.state !== 'running') return;
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(180, now);
  osc.frequency.exponentialRampToValueAtTime(320, now + 0.11);
  gain.gain.setValueAtTime(0.08, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
  osc.connect(gain).connect(getSfxBus(ctx));
  osc.start(now);
  osc.stop(now + 0.13);
}

export function playSlipSound(): void {
  const ctx = ensureAudioContext();
  if (!ctx || ctx.state !== 'running') return;
  const now = ctx.currentTime;

  // Cartoon slide whistle downward + thud
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sawtooth';
  osc.frequency.setValueAtTime(520, now);
  osc.frequency.exponentialRampToValueAtTime(135, now + 0.34);
  gain.gain.setValueAtTime(0.11, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.36);

  const lpf = ctx.createBiquadFilter();
  lpf.type = 'lowpass';
  lpf.frequency.setValueAtTime(1400, now);

  osc.connect(lpf).connect(gain).connect(getSfxBus(ctx));
  osc.start(now);
  osc.stop(now + 0.38);

  // Soft puddle splash on slip
  const src = ctx.createBufferSource();
  src.buffer = getNoiseBuffer(ctx);
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(1300, now + 0.12);
  const splashGain = ctx.createGain();
  splashGain.gain.setValueAtTime(0.001, now);
  splashGain.gain.linearRampToValueAtTime(0.16, now + 0.16);
  splashGain.gain.exponentialRampToValueAtTime(0.001, now + 0.38);
  src.connect(filter).connect(splashGain).connect(getSfxBus(ctx));
  src.start(now + 0.1);
  src.stop(now + 0.4);
}

export function playParcelSound(action: 'pickup' | 'drop'): void {
  const ctx = ensureAudioContext();
  if (!ctx || ctx.state !== 'running') return;
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'triangle';
  if (action === 'pickup') {
    osc.frequency.setValueAtTime(320, now);
    osc.frequency.exponentialRampToValueAtTime(560, now + 0.1);
  } else {
    osc.frequency.setValueAtTime(280, now);
    osc.frequency.exponentialRampToValueAtTime(140, now + 0.14);
  }
  gain.gain.setValueAtTime(0.1, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
  osc.connect(gain).connect(getSfxBus(ctx));
  osc.start(now);
  osc.stop(now + 0.16);
}

export function playBusHornSound(): void {
  const ctx = ensureAudioContext();
  if (!ctx || ctx.state !== 'running') return;
  const now = ctx.currentTime;

  // Classic Kerala bus twin-tone horn (two short blasts)
  for (const offset of [0, 0.22]) {
    for (const freq of [392, 494]) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, now + offset);

      const lpf = ctx.createBiquadFilter();
      lpf.type = 'lowpass';
      lpf.frequency.setValueAtTime(1350, now + offset);

      gain.gain.setValueAtTime(0.001, now + offset);
      gain.gain.linearRampToValueAtTime(0.055, now + offset + 0.02);
      gain.gain.setValueAtTime(0.055, now + offset + 0.13);
      gain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.17);

      osc.connect(lpf).connect(gain).connect(getSfxBus(ctx));
      osc.start(now + offset);
      osc.stop(now + offset + 0.18);
    }
  }
}

export function playBusEngineSound(): void {
  const ctx = ensureAudioContext();
  if (!ctx || ctx.state !== 'running') return;
  const now = ctx.currentTime;

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sawtooth';
  osc.frequency.setValueAtTime(58, now);
  osc.frequency.linearRampToValueAtTime(74, now + 0.35);

  const lpf = ctx.createBiquadFilter();
  lpf.type = 'lowpass';
  lpf.frequency.setValueAtTime(220, now);

  gain.gain.setValueAtTime(0.04, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
  osc.connect(lpf).connect(gain).connect(getSfxBus(ctx));
  osc.start(now);
  osc.stop(now + 0.46);
}

export function playPuddleSplashSound(): void {
  const ctx = ensureAudioContext();
  if (!ctx || ctx.state !== 'running') return;
  const now = ctx.currentTime;

  const src = ctx.createBufferSource();
  src.buffer = getNoiseBuffer(ctx);
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(1500, now);
  filter.frequency.exponentialRampToValueAtTime(650, now + 0.24);
  filter.Q.setValueAtTime(0.9, now);

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.18, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);

  src.connect(filter).connect(gain).connect(getSfxBus(ctx));
  src.start(now);
  src.stop(now + 0.26);
}

export function playPowerCutSound(isOutage: boolean): void {
  const ctx = ensureAudioContext();
  if (!ctx || ctx.state !== 'running') return;
  const now = ctx.currentTime;

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = isOutage ? 'sawtooth' : 'triangle';

  if (isOutage) {
    // Transformer hum winding down + cricket chirp ping
    osc.frequency.setValueAtTime(140, now);
    osc.frequency.exponentialRampToValueAtTime(36, now + 0.55);
    gain.gain.setValueAtTime(0.09, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.58);
  } else {
    // Electricity restoration chime
    osc.frequency.setValueAtTime(280, now);
    osc.frequency.exponentialRampToValueAtTime(540, now + 0.25);
    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
  }

  osc.connect(gain).connect(getSfxBus(ctx));
  osc.start(now);
  osc.stop(now + 0.6);
}

export function playCrowSound(scaredOff: boolean): void {
  const ctx = ensureAudioContext();
  if (!ctx || ctx.state !== 'running') return;
  const now = ctx.currentTime;

  for (const offset of scaredOff ? [0, 0.14] : [0]) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(scaredOff ? 680 : 540, now + offset);
    osc.frequency.exponentialRampToValueAtTime(340, now + offset + 0.11);
    gain.gain.setValueAtTime(0.08, now + offset);
    gain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.12);
    osc.connect(gain).connect(getSfxBus(ctx));
    osc.start(now + offset);
    osc.stop(now + offset + 0.13);
  }
}

export function playMicFeedbackSound(): void {
  const ctx = ensureAudioContext();
  if (!ctx || ctx.state !== 'running') return;
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(2150, now);
  osc.frequency.linearRampToValueAtTime(2400, now + 0.16);
  gain.gain.setValueAtTime(0.035, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
  osc.connect(gain).connect(getSfxBus(ctx));
  osc.start(now);
  osc.stop(now + 0.19);
}

export function playChairScrapeSound(): void {
  const ctx = ensureAudioContext();
  if (!ctx || ctx.state !== 'running') return;
  const now = ctx.currentTime;

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sawtooth';
  osc.frequency.setValueAtTime(190, now);
  osc.frequency.linearRampToValueAtTime(620, now + 0.11);
  osc.frequency.exponentialRampToValueAtTime(140, now + 0.28);
  gain.gain.setValueAtTime(0.09, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
  osc.connect(gain).connect(getSfxBus(ctx));
  osc.start(now);
  osc.stop(now + 0.31);
}

export function playDogBarkSound(): void {
  const ctx = ensureAudioContext();
  if (!ctx || ctx.state !== 'running') return;
  const now = ctx.currentTime;

  for (const offset of [0, 0.13]) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(420, now + offset);
    osc.frequency.exponentialRampToValueAtTime(210, now + offset + 0.08);
    gain.gain.setValueAtTime(0.09, now + offset);
    gain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.09);
    osc.connect(gain).connect(getSfxBus(ctx));
    osc.start(now + offset);
    osc.stop(now + offset + 0.1);
  }
}

export function playPaChimeSound(): void {
  const ctx = ensureAudioContext();
  if (!ctx || ctx.state !== 'running') return;
  const now = ctx.currentTime;

  for (const [idx, freq] of [523, 659, 784].entries()) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now + idx * 0.08);
    gain.gain.setValueAtTime(0.055, now + idx * 0.08);
    gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.08 + 0.14);
    osc.connect(gain).connect(getSfxBus(ctx));
    osc.start(now + idx * 0.08);
    osc.stop(now + idx * 0.08 + 0.15);
  }
}

