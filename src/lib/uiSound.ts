/**
 * Interface sounds synthesised with the Web Audio API: short bursts of
 * filtered noise and quiet sine tones, so nothing is downloaded and every
 * play is a fresh, slightly different take.
 *
 * - press: a dry, close "tk" the moment a control is pressed.
 * - sheet: a soft breath of air for page changes.
 * - switchOn / switchOff: a light switch's "click-clack" for the theme,
 *   a touch brighter into light and deeper into dark.
 */

type NoiseLayer = {
  kind: "noise";
  filter: BiquadFilterType;
  frequency: number;
  /** Optional sweep of the filter over the layer's attack + decay. */
  sweepTo?: number;
  q?: number;
  offset?: number;
  attack: number;
  decay: number;
  peak: number;
};

type ToneLayer = {
  kind: "tone";
  frequency: number;
  glideTo?: number;
  offset?: number;
  attack: number;
  decay: number;
  peak: number;
};

type Sound = { gain: number; layers: (NoiseLayer | ToneLayer)[] };

const SOUNDS = {
  press: {
    gain: 1,
    layers: [
      { kind: "noise", filter: "bandpass", frequency: 1850, q: 1.4, attack: 0.001, decay: 0.022, peak: 0.16 },
      { kind: "noise", filter: "bandpass", frequency: 4300, q: 1.8, offset: 0.011, attack: 0.001, decay: 0.014, peak: 0.05 },
    ],
  },
  switchOn: {
    gain: 1,
    layers: [
      { kind: "noise", filter: "bandpass", frequency: 2100, q: 1.6, attack: 0.001, decay: 0.018, peak: 0.13 },
      { kind: "tone", frequency: 210, attack: 0.002, decay: 0.045, peak: 0.022 },
      { kind: "noise", filter: "bandpass", frequency: 3600, q: 1.8, offset: 0.032, attack: 0.001, decay: 0.016, peak: 0.09 },
    ],
  },
  switchOff: {
    gain: 1,
    layers: [
      { kind: "noise", filter: "bandpass", frequency: 2900, q: 1.8, attack: 0.001, decay: 0.016, peak: 0.09 },
      { kind: "noise", filter: "bandpass", frequency: 1500, q: 1.5, offset: 0.034, attack: 0.001, decay: 0.022, peak: 0.13 },
      { kind: "tone", frequency: 160, offset: 0.034, attack: 0.002, decay: 0.05, peak: 0.024 },
    ],
  },
  sheet: {
    gain: 0.9,
    layers: [
      { kind: "noise", filter: "lowpass", frequency: 650, sweepTo: 1900, q: 0.6, attack: 0.06, decay: 0.26, peak: 0.07 },
      { kind: "noise", filter: "bandpass", frequency: 3600, q: 1.1, offset: 0.05, attack: 0.03, decay: 0.12, peak: 0.018 },
      { kind: "tone", frequency: 990, glideTo: 740, offset: 0.04, attack: 0.02, decay: 0.16, peak: 0.008 },
    ],
  },
} satisfies Record<string, Sound>;

export type UiSound = keyof typeof SOUNDS;

const SILENCE = 0.0001;
const TAIL = 0.05;
// Two calls this close together are the same gesture; play it once.
const DEDUPE_MS = 40;

let context: AudioContext | null = null;
let noise: AudioBuffer | null = null;
const lastPlayed: Partial<Record<UiSound, number>> = {};

function getContext() {
  if (context) return context;
  if (typeof window === "undefined" || typeof window.AudioContext !== "function") return null;
  try {
    context = new AudioContext();
  } catch {
    return null;
  }
  return context;
}

/** One second of white noise, reused from a random point on every play. */
function getNoise(ctx: AudioContext) {
  if (noise) return noise;
  noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
  const data = noise.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  return noise;
}

function envelope(ctx: AudioContext, start: number, layer: { attack: number; decay: number; peak: number }) {
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(SILENCE, start);
  gain.gain.exponentialRampToValueAtTime(layer.peak, start + layer.attack);
  gain.gain.exponentialRampToValueAtTime(SILENCE, start + layer.attack + layer.decay);
  return gain;
}

function playLayer(ctx: AudioContext, out: AudioNode, layer: NoiseLayer | ToneLayer, now: number) {
  const start = now + (layer.offset ?? 0);
  const length = layer.attack + layer.decay;
  const gain = envelope(ctx, start, layer);

  if (layer.kind === "tone") {
    const osc = ctx.createOscillator();
    osc.type = "sine";
    osc.frequency.setValueAtTime(layer.frequency, start);
    if (layer.glideTo) osc.frequency.exponentialRampToValueAtTime(layer.glideTo, start + length);
    osc.connect(gain).connect(out);
    osc.start(start);
    osc.stop(start + length + TAIL);
    return;
  }

  const buffer = getNoise(ctx);
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = layer.filter;
  filter.frequency.setValueAtTime(layer.frequency, start);
  if (layer.sweepTo) filter.frequency.exponentialRampToValueAtTime(layer.sweepTo, start + length);
  if (layer.q !== undefined) filter.Q.value = layer.q;
  source.connect(filter).connect(gain).connect(out);
  source.start(start, Math.random() * (buffer.duration - length - TAIL));
  source.stop(start + length + TAIL);
}

export function playUiSound(name: UiSound) {
  const now = performance.now();
  if (now - (lastPlayed[name] ?? 0) < DEDUPE_MS) return;
  lastPlayed[name] = now;

  const ctx = getContext();
  if (!ctx) return;

  const play = () => {
    const sound: Sound = SOUNDS[name];
    const master = ctx.createGain();
    master.gain.value = sound.gain;
    master.connect(ctx.destination);
    for (const layer of sound.layers) playLayer(ctx, master, layer, ctx.currentTime);
    const longest = Math.max(...sound.layers.map((l) => (l.offset ?? 0) + l.attack + l.decay));
    window.setTimeout(() => master.disconnect(), (longest + TAIL * 2) * 1000);
  };

  if (ctx.state === "running") play();
  else ctx.resume().then(play, () => {});
}
