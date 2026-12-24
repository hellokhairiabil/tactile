import { Spring } from '../../utils/spring';

type Stroke = [x: number, y: number, angle: number, from: number, to: number, farFrom: number, farTo: number, width: number];

const SIZE = 8;
const D = Math.SQRT2; // one step along a diagonal

/** A line on a hinge at `x, y`, reaching `from` and `to` along `angle`. Lines that share a hinge stay joined while they turn. */
const line = (x: number, y: number, angle: number, from: number, to: number): Stroke => [x, y, angle, from, to, from, to, 0];

/** A line with a second side, `width` away, which makes it solid. */
const solid = (...stroke: Stroke): Stroke => stroke;

/** Three strokes can draw all of these. A stroke that isn't needed hides under another one. */
const hidden = (x: number, y: number) => line(x, y, 0, 0, 0);

const family: Partial<Record<string, Stroke[]>> = {
  menu: [line(12, 5, 0, -8, 8), line(12, 12, 0, -8, 8), line(12, 19, 0, -8, 8)],
  x: [line(12, 12, 45, -6 * D, 6 * D), hidden(12, 12), line(12, 12, -45, -6 * D, 6 * D)],
  plus: [line(12, 12, 90, -7, 7), hidden(12, 12), line(12, 12, 0, -7, 7)],
  minus: [line(12, 12, 0, -7, 7), hidden(12, 12), line(12, 12, 0, -7, 7)],
  check: [line(9, 17, 45, -5 * D, 0), hidden(9, 17), line(9, 17, -45, 0, 11 * D)],
  'chevron-down': [line(12, 15, 45, -6 * D, 0), hidden(12, 15), line(12, 15, -45, 0, 6 * D)],
  'chevron-up': [line(12, 9, -45, -6 * D, 0), hidden(12, 9), line(12, 9, 45, 0, 6 * D)],
  'arrow-right': [line(19, 12, 45, -7 * D, 0), line(19, 12, 0, -14, 0), line(19, 12, -45, -7 * D, 0)],
  // The triangle is cut in two, each half becomes a bar.
  play: [solid(7.5, 12, 90, -7.25, 7.25, -3.625, 3.625, 6.25), hidden(9, 12), solid(13.75, 12, -90, -3.625, 3.625, 0, 0, -6.25)],
  pause: [solid(6, 12, 90, -6.75, 6.75, -6.75, 6.75, 3), hidden(7.5, 12), solid(15, 12, -90, -6.75, 6.75, -6.75, 6.75, -3)],
};

const round = (value: number) => Math.round(value * 100) / 100;

/** A spring can swing past a point. This keeps the two ends of a side from crossing there, which would show as a knot. */
const uncrossed = (from: number, to: number) => (from > to ? [(from + to) / 2, (from + to) / 2] : [from, to]);

function outline(values: number[]): string {
  let path = '';
  for (let i = 0; i < values.length; i += SIZE) {
    const [x, y, angle, a, b, farA, farB, width] = values.slice(i, i + SIZE);
    const [from, to] = uncrossed(a, b);
    const [farFrom, farTo] = uncrossed(farA, farB);
    const cos = Math.cos((angle * Math.PI) / 180);
    const sin = Math.sin((angle * Math.PI) / 180);
    const at = (along: number, across: number) => `${round(x + along * cos + across * sin)} ${round(y + along * sin - across * cos)}`;
    path += `M${at(from, 0)}L${at(to, 0)}L${at(farTo, width)}L${at(farFrom, width)}Z`;
  }
  return path;
}

export const canMorph = (from: string, to: string): boolean => !!family[from] && !!family[to];

/** An icon that can turn into any other of the family. Every number has its own spring, so it can turn around at any point. */
export class Morph {
  private readonly springs: Spring[];

  constructor(name: string) {
    this.springs = family[name]!.flat().map(value => new Spring(value));
  }

  to(name: string): void {
    family[name]!.flat().forEach((value, i) => (this.springs[i].target = value));
  }

  /** Moves `seconds` forward. Returns false once it has come to rest. */
  step(seconds: number): boolean {
    return this.springs.map(spring => spring.step(seconds)).includes(true);
  }

  get path(): string {
    return outline(this.springs.map(spring => spring.value));
  }
}
