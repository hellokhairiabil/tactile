// Positions are counted in slides: 1.5 is halfway between the second and the third.

const FLICK = 1; // slides per second, slower than this and only the distance counts
const THROW_SECONDS = 0.2; // how long a throw keeps going before it looks for a place to rest
const CLOSE = 0.01;

/** Every position the carousel can rest at. The last slide lines up on the right, so its stop comes a bit early. */
export function restingPoints(count: number, end: number): number[] {
  const starts = Array.from({ length: count }, (_, i) => i).filter(i => i < end - CLOSE);
  return [...starts, Math.max(0, end)];
}

export function nearest(stops: number[], position: number): number {
  return stops.reduce((best, stop, i) => (Math.abs(stop - position) < Math.abs(stops[best] - position) ? i : best), 0);
}

/** Which stop a carousel comes to rest at when it is let go. A quick flick always gets at least to the next one. */
export function landing(stops: number[], position: number, velocity: number): number {
  if (Math.abs(velocity) < FLICK) return nearest(stops, position);
  const thrown = nearest(stops, position + velocity * THROW_SECONDS);
  const ahead = stops.map((_, i) => i).filter(i => (stops[i] - position) * velocity > 0);
  if (!ahead.length) return velocity > 0 ? stops.length - 1 : 0;
  return velocity > 0 ? Math.max(thrown, ahead[0]) : Math.min(thrown, ahead[ahead.length - 1]);
}

/** What a screen reader says about the position. */
export function positionText(index: number, stops: number, count: number): string {
  const visible = count - stops + 1;
  const range = visible > 1 ? `${index + 1} sampai ${index + visible}` : `${index + 1}`;
  return `Gambar ${range} dari ${count}`;
}
