export type HapticPattern =
  | 'tap'
  | 'soft'
  | 'success'
  | 'hit'
  | 'ally'
  | 'heavy'
  | 'victory'
  | 'gacha'
  | 'error';

const PATTERNS: Record<HapticPattern, number | number[]> = {
  tap: 10,
  soft: 14,
  success: [14, 38, 24],
  hit: [22, 16, 12],
  ally: [12, 24, 18, 22, 28],
  heavy: [38, 28, 48],
  victory: [20, 35, 20, 35, 65],
  gacha: [12, 24, 16, 24, 22, 28, 45],
  error: [28, 36, 28],
};

export function triggerHaptic(pattern: HapticPattern, enabled: boolean): void {
  if (!enabled) return;
  if (typeof navigator === 'undefined' || typeof navigator.vibrate !== 'function') return;
  try {
    navigator.vibrate(PATTERNS[pattern]);
  } catch {
    // Ignore on browsers/devices blocking vibration
  }
}
