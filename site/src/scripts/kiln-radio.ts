/**
 * The kiln radio: five quiet pieces, one by each of the crew, played by the
 * browser itself. There are no recordings, so there is nothing to download and
 * nobody else's music in it.
 *
 * Each piece is a rule, not a loop: which note falls on which beat is worked out
 * from the clock. So everyone listening hears the same bar at the same moment,
 * and when the reader moves to another page the piece carries on from where it
 * would have been, instead of starting again.
 *
 * Off until asked for. What is playing is remembered for this tab only.
 */
import type { Who } from '../lib/crew';

export interface Piece {
  who: Who;
  title: string;
  about: string;
}

interface Score extends Piece {
  /** Seconds per beat. */
  beat: number;
  /** Chance that a beat sounds at all. */
  density: number;
  /** Semitones above `root`. */
  scale: number[];
  root: number;
  voice: 'bowl' | 'clay' | 'drop' | 'felt' | 'glass';
  /** A held pair of low notes under the piece, in semitones from the root. */
  drone: number[];
  rain?: number;
  /** Semitones a note may be off by, for the one who doubts. */
  bend?: number;
}

const SCORES: Score[] = [
  { who: 'tsugi', title: 'Slow gold', about: 'Long bowls, one at a time.', beat: 1.6, density: 0.62, scale: [0, 2, 3, 7, 8, 12, 14], root: 50, voice: 'bowl', drone: [-12, -5] },
  { who: 'kiki', title: 'Rain on the lid', about: 'Mostly rain.', beat: 0.9, density: 0.3, scale: [0, 3, 5, 7, 10, 12, 15], root: 57, voice: 'drop', drone: [-12], rain: 0.05 },
  { who: 'fude', title: 'Ink, drying', about: 'For reading long things.', beat: 0.62, density: 0.5, scale: [0, 4, 7, 9, 12, 16, 19], root: 48, voice: 'felt', drone: [0, 7] },
  { who: 'oops', title: 'Sorry about the shelf', about: 'He dropped some of it.', beat: 0.42, density: 0.4, scale: [0, 2, 4, 7, 9, 12, 14], root: 62, voice: 'clay', drone: [-12] },
  { who: 'uso', title: 'Probably in tune', about: 'He is not convinced.', beat: 1.1, density: 0.5, scale: [0, 2, 4, 6, 7, 11, 14], root: 53, voice: 'glass', drone: [-12, -5], bend: 0.16 },
];

export const PLAYLIST: Piece[] = SCORES.map(({ who, title, about }) => ({ who, title, about }));

const KEY = 'waibi:kiln';
const LOOKAHEAD = 0.35;

const noise = (n: number, salt: number) => {
  const x = Math.sin(n * 127.1 + salt * 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const hz = (midi: number) => 440 * 2 ** ((midi - 69) / 12);

let ctx: AudioContext | null = null;
let out: GainNode | null = null;
let bus: AudioNode | null = null;
let held: (OscillatorNode | AudioBufferSourceNode)[] = [];
let timer = 0;
let playing: Score | null = null;
let lastStep = 0;
const listeners = new Set<(who: Who | null) => void>();

const remember = (who: Who | null) => {
  try {
    if (who) sessionStorage.setItem(KEY, who);
    else sessionStorage.removeItem(KEY);
  } catch {
    // Private windows can refuse storage. The radio just stops between pages.
  }
};
const remembered = () => {
  try {
    return SCORES.find((s) => s.who === sessionStorage.getItem(KEY)) ?? null;
  } catch {
    return null;
  }
};

/** A small room made of decaying noise, so nothing sounds dry or close. */
function room(ac: AudioContext) {
  const len = Math.floor(ac.sampleRate * 3.2);
  const buf = ac.createBuffer(2, len, ac.sampleRate);
  for (let c = 0; c < 2; c++) {
    const d = buf.getChannelData(c);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len) ** 3.4;
  }
  const conv = ac.createConvolver();
  conv.buffer = buf;
  return conv;
}

function engine() {
  if (ctx && out && bus) return { ac: ctx, out, bus };
  const ac = new AudioContext();
  const master = ac.createGain();
  master.gain.value = 0;
  const soft = ac.createBiquadFilter();
  soft.type = 'lowpass';
  soft.frequency.value = 3200;
  const input = ac.createGain();
  const wet = ac.createGain();
  wet.gain.value = 0.55;
  const reverb = room(ac);
  input.connect(soft);
  input.connect(reverb).connect(wet).connect(soft);
  soft.connect(master).connect(ac.destination);
  ctx = ac;
  out = master;
  bus = input;
  return { ac, out: master, bus: input };
}

/** Each voice is a few partials. Struck pottery is never quite harmonic. */
const VOICES: Record<Score['voice'], { partials: [number, number][]; attack: number; decay: number; gain: number }> = {
  bowl: { partials: [[1, 1], [2.71, 0.28], [5.2, 0.08]], attack: 0.03, decay: 5.2, gain: 0.16 },
  clay: { partials: [[1, 1], [1.83, 0.5], [3.4, 0.22]], attack: 0.002, decay: 0.5, gain: 0.13 },
  drop: { partials: [[1, 1], [2, 0.12]], attack: 0.004, decay: 1.3, gain: 0.13 },
  felt: { partials: [[1, 1], [2, 0.34], [3, 0.1]], attack: 0.012, decay: 2.4, gain: 0.12 },
  glass: { partials: [[1, 1], [2.02, 0.3], [4.1, 0.1]], attack: 0.05, decay: 3.4, gain: 0.11 },
};

function strike(s: Score, step: number, at: number) {
  const { ac, bus } = engine();
  const v = VOICES[s.voice];
  // Two slow phrases lean on each other, so the line wanders but keeps coming home.
  const phrase = Math.floor(step / 8);
  const home = step % 8 === 0;
  const pick = home ? 0 : Math.floor(noise(step, s.root + 3) * (3 + noise(phrase, 9) * (s.scale.length - 3)));
  const bend = s.bend ? (noise(step, 5) - 0.5) * 2 * s.bend : 0;
  const f = hz(s.root + s.scale[pick] + bend);
  const level = v.gain * (0.55 + noise(step, 2) * 0.45);
  const pan = ac.createStereoPanner();
  pan.pan.value = (noise(step, 7) - 0.5) * 0.9;
  pan.connect(bus);
  for (const [ratio, amp] of v.partials) {
    const o = ac.createOscillator();
    const g = ac.createGain();
    o.frequency.value = f * ratio;
    g.gain.setValueAtTime(0, at);
    g.gain.linearRampToValueAtTime(level * amp, at + v.attack);
    g.gain.exponentialRampToValueAtTime(0.0001, at + v.attack + v.decay / Math.sqrt(ratio));
    o.connect(g).connect(pan);
    o.start(at);
    o.stop(at + v.attack + v.decay + 0.1);
  }
  window.setTimeout(() => playing === s && dispatchEvent(new Event('kiln:note')), Math.max(0, (at - ac.currentTime) * 1000));
}

function schedule() {
  const s = playing;
  if (!s || !ctx || ctx.state !== 'running') return;
  const nowS = Date.now() / 1000;
  const upto = Math.floor((nowS + LOOKAHEAD) / s.beat);
  // After a sleeping tab, pick up at the present beat instead of replaying the gap.
  if (upto - lastStep > 4) lastStep = upto - 1;
  while (lastStep < upto) {
    lastStep++;
    const home = lastStep % 8 === 0;
    if (home || noise(lastStep, s.root) < s.density) strike(s, lastStep, ctx.currentTime + Math.max(0.01, lastStep * s.beat - nowS));
  }
}

function hold(s: Score) {
  const { ac, bus } = engine();
  for (const semis of s.drone) {
    const o = ac.createOscillator();
    const g = ac.createGain();
    o.type = 'sine';
    o.frequency.value = hz(s.root + semis);
    g.gain.value = 0.028;
    o.connect(g).connect(bus);
    o.start();
    held.push(o);
  }
  if (s.rain) {
    const len = ac.sampleRate * 4;
    const buf = ac.createBuffer(1, len, ac.sampleRate);
    const d = buf.getChannelData(0);
    let low = 0;
    for (let i = 0; i < len; i++) {
      low = low * 0.94 + (Math.random() * 2 - 1) * 0.06;
      d[i] = low * 3 + (Math.random() < 0.0009 ? (Math.random() - 0.5) * 1.4 : 0);
    }
    const src = ac.createBufferSource();
    src.buffer = buf;
    src.loop = true;
    const g = ac.createGain();
    g.gain.value = s.rain;
    src.connect(g).connect(bus);
    src.start();
    held.push(src);
  }
}

const letGo = () => {
  for (const h of held) h.stop();
  held = [];
};
const fade = (to: number, seconds: number) => {
  if (!ctx || !out) return;
  const t = ctx.currentTime;
  out.gain.cancelScheduledValues(t);
  out.gain.setValueAtTime(out.gain.value, t);
  out.gain.linearRampToValueAtTime(to, t + seconds);
};

export async function play(who: Who) {
  const s = SCORES.find((p) => p.who === who);
  if (!s) return;
  const { ac } = engine();
  letGo();
  playing = s;
  lastStep = Math.floor(Date.now() / 1000 / s.beat);
  remember(who);
  listeners.forEach((f) => f(who));
  hold(s);
  clearInterval(timer);
  timer = window.setInterval(schedule, 120);
  fade(0.8, 2);
  await ac.resume();
}

export function stop() {
  playing = null;
  remember(null);
  clearInterval(timer);
  fade(0, 0.8);
  window.setTimeout(() => {
    if (playing) return;
    letGo();
    void ctx?.suspend();
  }, 900);
  listeners.forEach((f) => f(null));
}

export const now = () => playing?.who ?? null;
export function onChange(f: (who: Who | null) => void) {
  listeners.add(f);
  f(now());
}

/** Carry on after a page change. A browser that wants a touch first gets one. */
export function resume() {
  addEventListener('pagehide', () => fade(0, 0.15));
  addEventListener('pageshow', (e) => {
    if (!e.persisted) return;
    // Back to a page the browser kept: match whatever the tab was last playing.
    const s = remembered();
    if (s) void play(s.who);
    else if (playing) stop();
  });
  const s = remembered();
  if (!s) return;
  void play(s.who);
  const nudge = () => void ctx?.resume();
  addEventListener('pointerdown', nudge, { once: true, passive: true });
  addEventListener('keydown', nudge, { once: true });
}
