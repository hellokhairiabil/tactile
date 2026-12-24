/** How many times slower than normal, from --tac-speed. For animations and timers made in JS. */
export const speedOf = (el: Element): number => Number(getComputedStyle(el).getPropertyValue('--tac-speed')) || 1;

export const prefersLessMotion = (): boolean => matchMedia('(prefers-reduced-motion: reduce)').matches;

/** A short buzz on phones that support it. Only call it from a tap or a drag. */
export const tick = (): void => {
  if (!prefersLessMotion()) navigator.vibrate?.(8);
};
