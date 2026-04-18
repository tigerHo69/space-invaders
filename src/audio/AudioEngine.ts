// All audio synthesized via Web Audio API — no audio files loaded.
// AudioEngine.init() MUST be called inside a user gesture handler (first keydown).

let ctx: AudioContext | null = null;
let ufoOsc: OscillatorNode | null = null;
let ufoLfo: OscillatorNode | null = null;
let ufoGain: GainNode | null = null;
let marchStep = 0;

const MARCH_FREQS = [160, 120, 100, 80] as const;

function playTone(
  freq: number,
  freqEnd: number,
  duration: number,
  type: OscillatorType,
  gainLevel: number,
): void {
  if (!ctx) return;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.connect(g);
  g.connect(ctx.destination);
  osc.type = type;
  osc.frequency.setValueAtTime(freq, ctx.currentTime);
  osc.frequency.linearRampToValueAtTime(freqEnd, ctx.currentTime + duration);
  g.gain.setValueAtTime(gainLevel, ctx.currentTime);
  g.gain.linearRampToValueAtTime(0, ctx.currentTime + duration);
  osc.start(ctx.currentTime);
  osc.stop(ctx.currentTime + duration);
}

function playNoise(duration: number, gainLevel: number): void {
  if (!ctx) return;
  const bufSize = Math.floor(ctx.sampleRate * duration);
  const buffer = ctx.createBuffer(1, bufSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufSize; i++) {
    data[i] = Math.random() * 2 - 1;
  }
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = 400;
  filter.Q.value = 0.5;
  const g = ctx.createGain();
  g.gain.setValueAtTime(gainLevel, ctx.currentTime);
  g.gain.linearRampToValueAtTime(0, ctx.currentTime + duration);
  source.connect(filter);
  filter.connect(g);
  g.connect(ctx.destination);
  source.start(ctx.currentTime);
  source.stop(ctx.currentTime + duration);
}

export const AudioEngine = {
  init(): void {
    if (ctx) return;
    ctx = new AudioContext();
  },

  playShoot(): void {
    playTone(600, 150, 0.08, 'square', 0.15);
  },

  playExplosion(): void {
    playNoise(0.25, 0.35);
  },

  playMarch(aliveRatio: number): void {
    if (!ctx) return;
    const freq = MARCH_FREQS[marchStep % MARCH_FREQS.length] ?? 160;
    marchStep = (marchStep + 1) % MARCH_FREQS.length;
    // Duration shrinks as enemies die — march speeds up
    const dur = 0.04 + aliveRatio * 0.06;
    playTone(freq, freq, dur, 'square', 0.12);
  },

  startUfo(): void {
    if (!ctx || ufoOsc) return;
    ufoOsc = ctx.createOscillator();
    ufoGain = ctx.createGain();
    ufoLfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();

    ufoLfo.frequency.value = 6;
    lfoGain.gain.value = 30;
    ufoLfo.connect(lfoGain);
    lfoGain.connect(ufoOsc.frequency);

    ufoOsc.type = 'sine';
    ufoOsc.frequency.value = 80;
    ufoGain.gain.value = 0.08;
    ufoOsc.connect(ufoGain);
    ufoGain.connect(ctx.destination);

    ufoLfo.start();
    ufoOsc.start();
  },

  stopUfo(): void {
    try { ufoOsc?.stop(); } catch { /* already stopped */ }
    try { ufoLfo?.stop(); } catch { /* already stopped */ }
    ufoGain?.disconnect();
    ufoOsc = null;
    ufoLfo = null;
    ufoGain = null;
  },

  playUfoKill(): void {
    playTone(300, 50, 0.3, 'sawtooth', 0.2);
  },
};
