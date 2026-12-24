const FLICK_VELOCITY = 0.3; // px per ms

/** Which side the knob settles on after being dragged `dx` px from where it started. */
export function landsOn(start: boolean, dx: number, velocity: number, travel: number): boolean {
  if (Math.abs(velocity) >= FLICK_VELOCITY) return velocity > 0;
  return (start ? travel : 0) + dx > travel / 2;
}

/** Shows the user's choice at once, saves it behind, and goes back if saving fails. */
export class OptimisticSwitch {
  value: boolean;
  pending = false;
  failed = false;
  private saved: boolean;

  constructor(
    initial: boolean,
    private readonly save: (value: boolean) => Promise<void>,
    private readonly onChange: () => void,
  ) {
    this.value = this.saved = initial;
  }

  set(value: boolean): void {
    this.value = value;
    this.failed = false;
    if (!this.pending) void this.flush();
    this.onChange();
  }

  /** Takes over a value decided outside, which is already saved. */
  reset(value: boolean): void {
    this.value = this.saved = value;
    this.failed = false;
    this.onChange();
  }

  // One save at a time, so a slow old request can never overwrite a newer choice.
  private async flush(): Promise<void> {
    this.pending = true;
    while (this.value !== this.saved) {
      const sending = this.value;
      try {
        await this.save(sending);
        this.saved = sending;
      } catch {
        this.value = this.saved;
        this.failed = true;
      }
    }
    this.pending = false;
    this.onChange();
  }
}
