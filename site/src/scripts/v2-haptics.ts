/**
 * Tactile haptics + physically modeled Web Audio foley for janmejai.in V2.
 *
 * Acoustic design from `docs/canon/domain_g_tactile_acoustics_and_physics.md`:
 * - Resonant Modal Synthesis of Ceramic (*Kintsugi Clink*): 3ms pink/white
 *   noise impulse fed into 3 parallel narrow bandpass biquads (1820Hz, 2740Hz,
 *   4120Hz, Q=34) with fast high-mode decay and warm fundamental ring.
 * - Urushi Lacquer Brush Friction: 800-1400Hz bandpass noise modulated softly
 *   as Tsugi sweeps gold along the seam.
 * - Android `navigator.vibrate()` (strictly guarded behind `unlocked` gesture)
 *   + runtime-created iOS 17.4+ `<input type="checkbox" switch>` Taptic bridge.
 */

export interface V2Haptics {
  unlock(): void;
  setMuted(muted: boolean): void;
  isMuted(): boolean;
  penDot(): void;
  nodeSnap(): void;
  holdStart(): void;
  holdPulse(progress: number): void;
  holdStop(): void;
  holdComplete(): void;
  ceramicCrack(): void;
  brushStroke(intensity?: number): void;
  goldMend(): void;
  dispose(): void;
}

export function createV2Haptics(): V2Haptics {
  let muted = false;
  let unlocked = false;
  let audioCtx: AudioContext | null = null;
  let master: GainNode | null = null;
  let noiseBuf: AudioBuffer | null = null;

  let droneOscA: OscillatorNode | null = null;
  let droneOscB: OscillatorNode | null = null;
  let droneFilter: BiquadFilterNode | null = null;
  let droneGain: GainNode | null = null;

  let iosSwitch: HTMLInputElement | null = null;
  let iosLabel: HTMLLabelElement | null = null;

  let lastPulseAt = 0;
  let lastDotAt = 0;
  let lastBrushAt = 0;

  const ensureIosSwitch = () => {
    if (iosSwitch || typeof document === 'undefined') return;
    try {
      const wrap = document.createElement('div');
      wrap.setAttribute('aria-hidden', 'true');
      wrap.style.cssText =
        'position:fixed;left:-9999px;top:-9999px;width:1px;height:1px;overflow:hidden;opacity:0;pointer-events:none;';
      const input = document.createElement('input');
      input.type = 'checkbox';
      input.id = 'waibi-v2-haptic-sw';
      input.tabIndex = -1;
      input.setAttribute('switch', '');
      const label = document.createElement('label');
      label.htmlFor = input.id;
      label.textContent = 'haptic';
      wrap.appendChild(input);
      wrap.appendChild(label);
      document.body.appendChild(wrap);
      iosSwitch = input;
      iosLabel = label;
    } catch {
      // Ignore if DOM mutation is unavailable.
    }
  };

  const tapticClick = () => {
    if (!unlocked) return;
    ensureIosSwitch();
    if (!iosLabel) return;
    try {
      iosLabel.click();
    } catch {
      // Silent fallback on browsers without switch haptic support.
    }
  };

  const vibe = (pattern: number | number[]) => {
    if (!unlocked) return;
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      try {
        navigator.vibrate(pattern);
      } catch {
        // Blocked outside gesture or unsupported.
      }
    }
  };

  const ensureAudio = () => {
    if (muted || !unlocked || typeof window === 'undefined') return null;
    if (!audioCtx) {
      const Ctor =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!Ctor) return null;
      try {
        audioCtx = new Ctor();
        master = audioCtx.createGain();
        master.gain.value = 0.08;
        master.connect(audioCtx.destination);

        // 120ms pseudo-pink noise buffer for ceramic modal synthesis & lacquer brush
        const len = Math.max(1, Math.floor(audioCtx.sampleRate * 0.12));
        noiseBuf = audioCtx.createBuffer(1, len, audioCtx.sampleRate);
        const data = noiseBuf.getChannelData(0);
        let b0 = 0;
        let b1 = 0;
        let b2 = 0;
        for (let i = 0; i < len; i++) {
          const white = ((Math.sin(i * 12.9898) * 43758.5453) % 1) * 2 - 1;
          b0 = 0.997 * b0 + white * 0.029;
          b1 = 0.985 * b1 + white * 0.032;
          b2 = 0.95 * b2 + white * 0.048;
          data[i] = Math.max(-1, Math.min(1, (b0 + b1 + b2 + white * 0.18) * 1.4));
        }
      } catch {
        audioCtx = null;
        master = null;
        return null;
      }
    }
    if (audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  };

  const playNoiseTap = (freq: number, q: number, durSec: number, vol: number) => {
    const ctx = ensureAudio();
    if (!ctx || !master || !noiseBuf) return;
    const now = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = noiseBuf;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(freq, now);
    filter.Q.setValueAtTime(q, now);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(vol, now + 0.002);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + durSec);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(master);
    src.start(now);
    src.stop(now + durSec + 0.02);
  };

  const stopDrone = (fadeSec = 0.22) => {
    if (!audioCtx || !droneGain) return;
    const now = audioCtx.currentTime;
    const g = droneGain;
    const oA = droneOscA;
    const oB = droneOscB;
    droneGain = null;
    droneOscA = null;
    droneOscB = null;
    droneFilter = null;
    try {
      g.gain.cancelScheduledValues(now);
      g.gain.setValueAtTime(Math.max(0.0001, g.gain.value), now);
      g.gain.exponentialRampToValueAtTime(0.0001, now + fadeSec);
      oA?.stop(now + fadeSec + 0.04);
      oB?.stop(now + fadeSec + 0.04);
    } catch {
      // Already stopped.
    }
  };

  return {
    unlock() {
      unlocked = true;
      ensureIosSwitch();
      ensureAudio();
    },

    setMuted(next: boolean) {
      muted = next;
      if (muted) stopDrone(0.1);
      if (master && audioCtx) {
        master.gain.setTargetAtTime(muted ? 0.0 : 0.08, audioCtx.currentTime, 0.04);
      }
    },

    isMuted() {
      return muted;
    },

    penDot() {
      if (!unlocked) return;
      const now = performance.now();
      if (now - lastDotAt < 65) return;
      lastDotAt = now;
      vibe(6);
      if (audioCtx?.state === 'running' && !muted) {
        playNoiseTap(2800, 3.4, 0.016, 0.14);
      }
    },

    nodeSnap() {
      vibe(10);
      tapticClick();
      if (!muted && ensureAudio()) {
        playNoiseTap(1950, 4.2, 0.022, 0.26);
      }
    },

    holdStart() {
      tapticClick();
      vibe(10);
      const ctx = ensureAudio();
      if (!ctx || !master || muted) return;
      stopDrone(0.06);
      const now = ctx.currentTime;
      const oscA = ctx.createOscillator();
      const oscB = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();
      oscA.type = 'sine';
      oscB.type = 'triangle';
      oscA.frequency.setValueAtTime(196, now);
      oscB.frequency.setValueAtTime(294, now);
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(320, now);
      filter.Q.setValueAtTime(1.8, now);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.42, now + 0.22);
      oscA.connect(filter);
      oscB.connect(filter);
      filter.connect(gain);
      gain.connect(master);
      oscA.start(now);
      oscB.start(now);
      droneOscA = oscA;
      droneOscB = oscB;
      droneFilter = filter;
      droneGain = gain;
    },

    holdPulse(progress: number) {
      const p = Math.max(0, Math.min(1, progress));
      if (audioCtx && droneFilter && droneOscA && droneOscB) {
        const now = audioCtx.currentTime;
        droneFilter.frequency.setTargetAtTime(320 + p * 1120, now, 0.06);
        droneOscA.frequency.setTargetAtTime(196 + p * 48, now, 0.08);
        droneOscB.frequency.setTargetAtTime(294 + p * 72, now, 0.08);
      }
      const nowMs = performance.now();
      const interval = 185 - p * 90;
      if (nowMs - lastPulseAt >= interval) {
        lastPulseAt = nowMs;
        vibe(Math.round(8 + p * 18));
        if (p > 0.25) tapticClick();
      }
    },

    holdStop() {
      stopDrone(0.24);
    },

    holdComplete() {
      stopDrone(0.32);
      vibe([24, 30, 40]);
      tapticClick();
      const ctx = ensureAudio();
      if (!ctx || !master || muted) return;
      const now = ctx.currentTime;
      [293.66, 440, 659.25].forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = i === 0 ? 'sine' : 'triangle';
        osc.frequency.setValueAtTime(freq, now + i * 0.045);
        g.gain.setValueAtTime(0.0001, now + i * 0.045);
        g.gain.exponentialRampToValueAtTime(i === 0 ? 0.42 : 0.2, now + i * 0.045 + 0.06);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 1.5 + i * 0.15);
        osc.connect(g);
        g.connect(master!);
        osc.start(now + i * 0.045);
        osc.stop(now + 1.75 + i * 0.15);
      });
    },

    /** Canonical Resonant Modal Synthesis of fired ceramic fracture */
    ceramicCrack() {
      vibe([36, 16, 14]);
      const ctx = ensureAudio();
      if (!ctx || !master || !noiseBuf || muted) return;
      const now = ctx.currentTime;
      const modes = [
        { freq: 1820, q: 30, dur: 0.22, gain: 0.58 },
        { freq: 2740, q: 38, dur: 0.14, gain: 0.44 },
        { freq: 4120, q: 46, dur: 0.055, gain: 0.34 },
      ];
      for (const m of modes) {
        const src = ctx.createBufferSource();
        src.buffer = noiseBuf;
        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.setValueAtTime(m.freq, now);
        bp.Q.setValueAtTime(m.q, now);
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.0001, now);
        g.gain.exponentialRampToValueAtTime(m.gain, now + 0.003);
        g.gain.exponentialRampToValueAtTime(0.0001, now + m.dur);
        src.connect(bp);
        bp.connect(g);
        g.connect(master);
        src.start(now);
        src.stop(now + m.dur + 0.02);
      }
    },

    /** Urushi lacquer bristle friction along unglazed bisque stoneware */
    brushStroke(intensity = 0.6) {
      const nowMs = performance.now();
      if (nowMs - lastBrushAt < 110) return;
      lastBrushAt = nowMs;
      if (muted) return;
      const freq = 820 + Math.min(1, Math.max(0, intensity)) * 540;
      playNoiseTap(freq, 2.4, 0.085, 0.18 * Math.max(0.3, intensity));
    },

    goldMend() {
      vibe([12, 24, 16]);
      const ctx = ensureAudio();
      if (!ctx || !master || muted) return;
      const now = ctx.currentTime;
      [
        { freq: 528, amp: 0.44, dur: 1.85 },
        { freq: 792, amp: 0.22, dur: 1.5 },
        { freq: 1056, amp: 0.09, dur: 1.15 },
      ].forEach(({ freq, amp, dur }) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now);
        g.gain.setValueAtTime(0.0001, now);
        g.gain.exponentialRampToValueAtTime(amp, now + 0.015);
        g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
        osc.connect(g);
        g.connect(master!);
        osc.start(now);
        osc.stop(now + dur + 0.05);
      });
    },

    dispose() {
      stopDrone(0.05);
      if (iosSwitch?.parentElement) {
        iosSwitch.parentElement.remove();
      }
      iosSwitch = null;
      iosLabel = null;
      if (audioCtx) {
        audioCtx.close().catch(() => {});
        audioCtx = null;
        master = null;
      }
    },
  };
}
