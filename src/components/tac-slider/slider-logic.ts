const DETENT_LIMIT = 12;

const decimalsOf = (n: number): number => String(n).split('.')[1]?.length ?? 0;

/** The nearest reachable value, the same way a native range input rounds. */
export function snap(value: number, min: number, max: number, step: number): number {
  [min, max] = [min ?? 0, max ?? Infinity]; // a framework passes undefined for a limit nobody set
  if (!Number.isFinite(value) || max <= min) return min;
  const clamped = Math.min(max, Math.max(min, value));
  if (!(step > 0)) return clamped;
  let steps = Math.round((clamped - min) / step);
  const decimals = Math.max(decimalsOf(step), decimalsOf(min));
  if (Number((min + steps * step).toFixed(decimals)) > max) steps--;
  return Number((min + steps * step).toFixed(decimals));
}

/** Where the value sits between min and max, 0 to 1. */
export const fractionOf = (value: number, min: number, max: number): number =>
  max > min ? Math.min(1, Math.max(0, (value - min) / (max - min))) : 0;

/** How many detents to draw, 0 when there are too many steps to feel them. */
export function detentsOf(min: number, max: number, step: number): number {
  const steps = step > 0 ? Math.floor((max - min) / step + 1e-9) : 0;
  return steps > 0 && steps <= DETENT_LIMIT ? steps : 0;
}

/** "70%" but "30 detik": words get a space, symbols don't. */
export function withUnit(value: number, unit: string): string {
  const number = value.toLocaleString('id-ID', { maximumFractionDigits: 6 });
  return `${number}${/^\p{L}/u.test(unit) ? '\u00a0' : ''}${unit}`;
}
