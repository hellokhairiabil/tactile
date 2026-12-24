/** Where an item is while nothing is growing. */
export interface Slot {
  left: number;
  width: number;
}

const SQRT_PI = Math.sqrt(Math.PI);
const NARROWEST = 40; // px, with less than this the neighbours would hardly react

/** How much of the growth reaches an item at this distance: all of it at 0, then less and less, like a bell curve. */
export const falloff = (distance: number, spread: number): number => Math.exp(-(distance ** 2) / spread ** 2);

/** The items together get `grow * spread * √π` px wider. If that is more than `room`, the wave gets narrower, then lower. */
export function fit(scale: number, spread: number, room: number): { grow: number; spread: number } {
  const grow = scale - 1;
  if (grow <= 0 || room <= 0) return { grow: 0, spread };
  const fitting = Math.min(spread, Math.max(NARROWEST, room / (grow * SQRT_PI)));
  return { grow: Math.min(grow, room / (fitting * SQRT_PI)), spread: fitting };
}

/** One frame of the dock. The point under the pointer stays where it is, everything else moves aside. */
export function layOut(slots: Slot[], pointer: number, grow: number, spread: number) {
  const extra = slots.map(({ left, width }) => grow * falloff(left + width / 2 - pointer, spread));
  const addedBefore = (x: number) => slots.reduce((sum, { left, width }, i) => sum + extra[i] * Math.min(width, Math.max(0, x - left)), 0);
  const anchor = addedBefore(pointer);
  return {
    items: slots.map(({ left, width }, i) => ({ scale: 1 + extra[i], shift: addedBefore(left + width / 2) - anchor })),
    /** How far the two ends of the row move, negative is to the left. */
    left: -anchor,
    right: addedBefore(Infinity) - anchor,
  };
}
