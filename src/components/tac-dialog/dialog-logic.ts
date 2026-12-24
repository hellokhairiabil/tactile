const FLICK = 0.4; // px per ms
const FAR = 0.4; // share of the sheet's height

/** Whether a sheet released `y` px below its place should close. A flick decides before the distance does. */
export function shouldDismiss(y: number, velocity: number, height: number): boolean {
  if (Math.abs(velocity) >= FLICK) return velocity > 0 && y > 0;
  return y > height * FAR;
}

/** Past the edge it keeps giving way, less and less, and never further than `limit`. */
export const resist = (over: number, limit = 80): number => (over * limit) / (over + limit / 0.55);
