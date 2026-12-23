let ctx: AudioContext | null = null;
let enabled = false;

export function setSoundEnabled(value: boolean) {
  enabled = value;
  if (enabled && !ctx && typeof window !== 'undefined') {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (AudioCtx) ctx = new AudioCtx();
  }
  if (enabled && ctx?.state === 'suspended') {
    ctx.resume().catch(() => {});
  }
}

function playTone(
  freq: number,
  duration: number,
  type: OscillatorType = 'sine',
  gainPeak = 0.08,
  delay = 0,
  slideTo?: number
) {
  if (!enabled) return;
  try {
    if (!ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      ctx = new AudioCtx();
    }
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, now + duration);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(gainPeak, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  } catch {
    // Ignore audio errors on restricted devices
  }
}

export const sfx = {
  click: () => playTone(520, 0.06, 'triangle', 0.05, 0, 680),
  pad: (freq: number) => playTone(freq, 0.22, 'sine', 0.09, 0),
  hint: () => {
    playTone(620, 0.09, 'sine', 0.05, 0);
    playTone(830, 0.14, 'triangle', 0.045, 0.07);
  },
  wrong: () => {
    playTone(210, 0.15, 'sawtooth', 0.06, 0, 140);
    playTone(165, 0.18, 'sawtooth', 0.05, 0.1, 110);
  },
  correct: () => {
    playTone(523.25, 0.12, 'triangle', 0.08, 0);
    playTone(659.25, 0.12, 'triangle', 0.08, 0.08);
    playTone(783.99, 0.2, 'triangle', 0.09, 0.16);
    playTone(1046.5, 0.3, 'sine', 0.07, 0.24);
  },
  victory: () => {
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5, 1567.98];
    notes.forEach((n, i) => playTone(n, 0.28, i % 2 === 0 ? 'triangle' : 'sine', 0.08, i * 0.085));
  },
  gameOver: () => {
    playTone(330, 0.2, 'sawtooth', 0.06, 0, 220);
    playTone(246.94, 0.32, 'sawtooth', 0.05, 0.18, 146.83);
  },
  achievement: () => {
    playTone(880, 0.14, 'sine', 0.07, 0);
    playTone(1174.66, 0.16, 'sine', 0.07, 0.09);
    playTone(1567.98, 0.32, 'triangle', 0.08, 0.18);
  },
};
