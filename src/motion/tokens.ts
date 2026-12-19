export const MOTION_DURATION = {
  stateChange: 120,
  surfaceEnter: 280,
  surfaceExit: 180,
  reveal: 520,
  textReveal: 580,
} as const;

export const MOTION_EASING = {
  standard: 'cubic-bezier(0.16, 1, 0.3, 1)',
  exit: 'cubic-bezier(0.3, 0, 1, 1)',
} as const;

export const MOTION_STAGGER = {
  tight: 55,
  base: 85,
  maxDelay: 420,
} as const;

export const MOTION_DISTANCE = {
  subtle: 14,
  standard: 24,
  text: 28,
  magneticMax: 5,
} as const;

export function getStaggerDelay(
  index: number,
  step: number = MOTION_STAGGER.base,
): number {
  return Math.min(index * step, MOTION_STAGGER.maxDelay);
}
