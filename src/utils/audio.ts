let audioCtx: AudioContext | null = null;

function getCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!Ctx) return null;
    try {
      audioCtx = new Ctx();
    } catch {
      return null;
    }
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export type SfxType =
  | 'tap'
  | 'tab'
  | 'click'
  | 'complete'
  | 'levelup'
  | 'focusEnd'
  | 'timerSwitch'
  | 'hit'
  | 'slash'
  | 'allyStrike'
  | 'pickup'
  | 'gameover'
  | 'gachaCommon'
  | 'gachaRare'
  | 'gachaEpic'
  | 'gachaLegendary'
  | 'seasonShift'
  | 'error';

export function playTone(type: SfxType, enabled: boolean): void {
  if (!enabled) return;
  const ctx = getCtx();
  if (!ctx) return;

  const now = ctx.currentTime;

  const playNote = (
    freq: number,
    start: number,
    dur: number,
    wave: OscillatorType = 'sine',
    gainVal = 0.06,
    endFreq?: number
  ) => {
    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = wave;
      osc.frequency.setValueAtTime(freq, now + start);
      if (endFreq && endFreq > 0) {
        osc.frequency.exponentialRampToValueAtTime(endFreq, now + start + dur);
      }
      gain.gain.setValueAtTime(0.0001, now + start);
      gain.gain.exponentialRampToValueAtTime(Math.max(0.0002, gainVal), now + start + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + start + dur);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + start);
      osc.stop(now + start + dur + 0.05);
    } catch {
      // Ignore audio scheduling errors on restricted devices
    }
  };

  switch (type) {
    case 'tap':
      playNote(680, 0, 0.04, 'triangle', 0.025, 480);
      break;
    case 'tab':
      playNote(520, 0, 0.055, 'sine', 0.028, 700);
      break;
    case 'click':
      playNote(620, 0, 0.05, 'triangle', 0.032, 540);
      break;
    case 'complete':
      playNote(523.25, 0, 0.13, 'triangle', 0.065);
      playNote(659.25, 0.08, 0.18, 'triangle', 0.072);
      playNote(783.99, 0.16, 0.28, 'sine', 0.065);
      break;
    case 'levelup':
      playNote(440, 0, 0.12, 'triangle', 0.07);
      playNote(554.37, 0.09, 0.13, 'triangle', 0.07);
      playNote(659.25, 0.18, 0.16, 'triangle', 0.08);
      playNote(880, 0.29, 0.36, 'sine', 0.09);
      playNote(1108.73, 0.42, 0.42, 'sine', 0.06);
      break;
    case 'focusEnd':
      playNote(392, 0, 0.4, 'sine', 0.075);
      playNote(587.33, 0.18, 0.5, 'sine', 0.07);
      playNote(783.99, 0.36, 0.55, 'sine', 0.05);
      break;
    case 'timerSwitch':
      playNote(587.33, 0, 0.12, 'sine', 0.05);
      playNote(880, 0.09, 0.2, 'sine', 0.055);
      break;
    case 'hit':
      playNote(190, 0, 0.09, 'sawtooth', 0.048, 88);
      playNote(320, 0.01, 0.06, 'triangle', 0.03, 120);
      break;
    case 'slash':
      playNote(880, 0, 0.09, 'sawtooth', 0.032, 210);
      playNote(420, 0.03, 0.08, 'triangle', 0.038, 120);
      break;
    case 'allyStrike':
      playNote(520, 0, 0.08, 'triangle', 0.05, 860);
      playNote(783.99, 0.06, 0.15, 'sine', 0.06, 1046.5);
      break;
    case 'pickup':
      playNote(740, 0, 0.08, 'sine', 0.045);
      playNote(987.77, 0.055, 0.14, 'sine', 0.05);
      break;
    case 'gameover':
      playNote(260, 0, 0.22, 'sawtooth', 0.055, 195);
      playNote(195, 0.18, 0.38, 'sawtooth', 0.055, 110);
      break;
    case 'gachaCommon':
      playNote(493.88, 0, 0.12, 'sine', 0.05);
      playNote(659.25, 0.1, 0.22, 'triangle', 0.06);
      break;
    case 'gachaRare':
      playNote(523.25, 0, 0.1, 'triangle', 0.055);
      playNote(659.25, 0.09, 0.12, 'triangle', 0.06);
      playNote(987.77, 0.19, 0.28, 'sine', 0.075);
      break;
    case 'gachaEpic':
      playNote(440, 0, 0.1, 'triangle', 0.055);
      playNote(554.37, 0.08, 0.1, 'triangle', 0.06);
      playNote(659.25, 0.16, 0.12, 'triangle', 0.065);
      playNote(880, 0.24, 0.22, 'sine', 0.075);
      playNote(1174.66, 0.35, 0.34, 'sine', 0.07);
      break;
    case 'gachaLegendary':
      playNote(392, 0, 0.1, 'triangle', 0.06);
      playNote(523.25, 0.08, 0.1, 'triangle', 0.065);
      playNote(659.25, 0.16, 0.11, 'triangle', 0.07);
      playNote(783.99, 0.24, 0.14, 'triangle', 0.075);
      playNote(1046.5, 0.34, 0.32, 'sine', 0.085);
      playNote(1318.5, 0.44, 0.44, 'sine', 0.075);
      playNote(1567.98, 0.56, 0.52, 'sine', 0.055);
      break;
    case 'seasonShift':
      playNote(392, 0, 0.26, 'sine', 0.04);
      playNote(493.88, 0.06, 0.32, 'sine', 0.04);
      playNote(587.33, 0.14, 0.42, 'sine', 0.038);
      break;
    case 'error':
      playNote(210, 0, 0.09, 'square', 0.025, 165);
      playNote(160, 0.1, 0.13, 'square', 0.022, 120);
      break;
  }
}

export const playSfx = playTone;
