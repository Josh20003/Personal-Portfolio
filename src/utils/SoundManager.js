/**
 * SoundManager — Synthesized RPG sound effects using the Web Audio API.
 * No external audio files needed. Each sound is generated procedurally
 * with oscillators, giving that classic 8-bit / retro RPG feel.
 */

let audioCtx = null;

function getCtx() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }
  // Resume if suspended (browser autoplay policy)
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
  return audioCtx;
}

/**
 * Quick 8-bit "blip" — menu select / house click sound.
 * Two rapid ascending square-wave tones.
 */
export function playMenuSelect() {
  const ctx = getCtx();
  const now = ctx.currentTime;

  const masterGain = ctx.createGain();
  masterGain.gain.setValueAtTime(0.15, now);
  masterGain.connect(ctx.destination);

  // First tone — low blip
  const osc1 = ctx.createOscillator();
  const gain1 = ctx.createGain();
  osc1.type = 'square';
  osc1.frequency.setValueAtTime(600, now);
  osc1.frequency.linearRampToValueAtTime(900, now + 0.06);
  gain1.gain.setValueAtTime(0.6, now);
  gain1.gain.exponentialRampToValueAtTime(0.01, now + 0.08);
  osc1.connect(gain1).connect(masterGain);
  osc1.start(now);
  osc1.stop(now + 0.1);

  // Second tone — higher blip
  const osc2 = ctx.createOscillator();
  const gain2 = ctx.createGain();
  osc2.type = 'square';
  osc2.frequency.setValueAtTime(900, now + 0.06);
  osc2.frequency.linearRampToValueAtTime(1200, now + 0.12);
  gain2.gain.setValueAtTime(0, now);
  gain2.gain.setValueAtTime(0.5, now + 0.06);
  gain2.gain.exponentialRampToValueAtTime(0.01, now + 0.15);
  osc2.connect(gain2).connect(masterGain);
  osc2.start(now + 0.06);
  osc2.stop(now + 0.18);
}

/**
 * Rising two-tone confirm chime — button press / action confirm.
 * Classic RPG "ding-ding!" confirmation.
 */
export function playConfirm() {
  const ctx = getCtx();
  const now = ctx.currentTime;

  const masterGain = ctx.createGain();
  masterGain.gain.setValueAtTime(0.12, now);
  masterGain.connect(ctx.destination);

  // Tone 1
  const osc1 = ctx.createOscillator();
  const gain1 = ctx.createGain();
  osc1.type = 'square';
  osc1.frequency.setValueAtTime(880, now);
  gain1.gain.setValueAtTime(0.6, now);
  gain1.gain.exponentialRampToValueAtTime(0.01, now + 0.1);
  osc1.connect(gain1).connect(masterGain);
  osc1.start(now);
  osc1.stop(now + 0.12);

  // Tone 2 — higher, slightly delayed
  const osc2 = ctx.createOscillator();
  const gain2 = ctx.createGain();
  osc2.type = 'square';
  osc2.frequency.setValueAtTime(1175, now + 0.1); // D6
  gain2.gain.setValueAtTime(0, now);
  gain2.gain.setValueAtTime(0.5, now + 0.1);
  gain2.gain.exponentialRampToValueAtTime(0.01, now + 0.25);
  osc2.connect(gain2).connect(masterGain);
  osc2.start(now + 0.1);
  osc2.stop(now + 0.3);
}

/**
 * Soft sweep / whoosh — navigation / scroll transition.
 * A filtered sawtooth sweep that sounds like page turning.
 */
export function playNavigate() {
  const ctx = getCtx();
  const now = ctx.currentTime;

  const masterGain = ctx.createGain();
  masterGain.gain.setValueAtTime(0.08, now);
  masterGain.connect(ctx.destination);

  // Noise-like sweep using a sawtooth oscillator through a bandpass filter
  const osc = ctx.createOscillator();
  const filter = ctx.createBiquadFilter();
  const gain = ctx.createGain();

  osc.type = 'sawtooth';
  osc.frequency.setValueAtTime(200, now);
  osc.frequency.exponentialRampToValueAtTime(800, now + 0.15);

  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(600, now);
  filter.frequency.exponentialRampToValueAtTime(2000, now + 0.15);
  filter.Q.setValueAtTime(2, now);

  gain.gain.setValueAtTime(0.5, now);
  gain.gain.exponentialRampToValueAtTime(0.01, now + 0.2);

  osc.connect(filter).connect(gain).connect(masterGain);
  osc.start(now);
  osc.stop(now + 0.25);
}
