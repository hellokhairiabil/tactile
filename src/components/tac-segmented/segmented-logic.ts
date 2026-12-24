export interface Option {
  value: string;
  label: string;
}

export interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
}

/** "Hari, Minggu" and ['Hari', 'Minggu'] both become value and label pairs. */
export function parseOptions(options?: string | (string | Option)[] | null): Option[] {
  const list = typeof options === 'string' ? options.split(',') : (options ?? []);
  return list.flatMap(option => {
    if (typeof option !== 'string') return [option];
    const text = option.trim();
    return text ? [{ value: text, label: text }] : [];
  });
}

const centreOf = (rect: Rect, axis: 'x' | 'y') => (axis === 'x' ? rect.x + rect.width / 2 : rect.y + rect.height / 2);

export function nearest(rects: Rect[], centre: number, axis: 'x' | 'y'): number {
  const gaps = rects.map(rect => Math.abs(centreOf(rect, axis) - centre));
  return gaps.indexOf(Math.min(...gaps));
}

/**
 * The thumb while its centre is dragged to `centre`: its size blends from one option to the next.
 * Past either end it follows only a quarter of the way.
 */
export function thumbAt(rects: Rect[], centre: number, axis: 'x' | 'y'): Rect {
  const centres = rects.map(rect => centreOf(rect, axis));
  const [first, last] = [centres[0], centres[centres.length - 1]];
  const inside = Math.min(last, Math.max(first, centre));
  let i = 0;
  while (i < rects.length - 2 && inside > centres[i + 1]) i++;
  const from = rects[i];
  const to = rects[i + 1] ?? from;
  const t = to === from ? 0 : (inside - centres[i]) / (centres[i + 1] - centres[i]);
  const mix = (key: keyof Rect) => from[key] + (to[key] - from[key]) * t;
  const rect = { x: mix('x'), y: mix('y'), width: mix('width'), height: mix('height') };
  rect[axis] += (centre - inside) / 4;
  return rect;
}
