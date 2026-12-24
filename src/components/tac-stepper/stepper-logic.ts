/** One digit column: the characters on its strip, and which one it is heading to. */
export interface Reel {
  items: string[];
  at: number;
}

/**
 * Sends a column to `char`, coming from below when the number goes up and from above when it goes down.
 * Returns how many cells the strip grew at the front, so the caller can keep what is on screen still.
 */
export function roll(reel: Reel, char: string, up: boolean): number {
  const { items, at } = reel;
  if (items[at] === char) return 0;
  const next = at + (up ? 1 : -1);
  if (items[next] === char) {
    reel.at = next; // turning back: it is already on the strip
    return 0;
  }
  if (up) {
    items.splice(at + 1, items.length, char);
    reel.at = at + 1;
    return 0;
  }
  items.splice(0, at, char);
  reel.at = 0;
  return 1 - at;
}

/** The characters of a number from the right, so ones stay ones when a digit is gained. */
export const placesOf = (value: number): string[] => format(value).split('').reverse();

/** 95000 as "95.000". */
export const format = (value: number): string => value.toLocaleString('id-ID', { maximumFractionDigits: 6 });

/** Reads back what was typed, dots as thousands and a comma for decimals. NaN when it is no number. */
export const parse = (text: string): number => (text.trim() ? Number(text.trim().replace(/\./g, '').replace(',', '.')) : NaN);
