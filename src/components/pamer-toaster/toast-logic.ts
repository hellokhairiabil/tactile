const DISTANCE_RATIO = 0.4; // share of toast width that closes it
const FLICK_VELOCITY = 0.5; // px per ms
const FLICK_MIN_DISTANCE = 16; // below this it is a tap, not a flick

export function shouldDismiss(dx: number, velocity: number, width: number): boolean {
  if (Math.abs(dx) >= width * DISTANCE_RATIO) return true;
  const sameDirection = Math.sign(velocity) === Math.sign(dx);
  return sameDirection && Math.abs(dx) >= FLICK_MIN_DISTANCE && Math.abs(velocity) >= FLICK_VELOCITY;
}

export class PausableTimer {
  private handle?: ReturnType<typeof setTimeout>;
  private startedAt = 0;
  private stopped = false;

  constructor(private remaining: number, private readonly onDone: () => void) {}

  resume(): void {
    if (this.stopped || this.handle !== undefined) return;
    this.startedAt = Date.now();
    this.handle = setTimeout(() => {
      this.stop();
      this.onDone();
    }, this.remaining);
  }

  pause(): void {
    if (this.handle === undefined) return;
    clearTimeout(this.handle);
    this.handle = undefined;
    this.remaining -= Date.now() - this.startedAt;
  }

  stop(): void {
    this.pause();
    this.stopped = true;
  }
}
