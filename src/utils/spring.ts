/** A value that chases its target like a weight on a spring. Changing the target keeps the current speed. */
export class Spring {
  velocity = 0; // units per second

  constructor(
    public value: number,
    public target = value,
    private readonly stiffness = 320,
    private readonly damping = 26,
  ) {}

  /** Moves `seconds` forward. Returns false once it has come to rest. */
  step(seconds: number): boolean {
    // Small fixed steps keep it stable when a frame arrives late.
    for (let left = Math.min(seconds, 0.064); left > 0; left -= 0.004) {
      const dt = Math.min(left, 0.004);
      this.velocity += (this.stiffness * (this.target - this.value) - this.damping * this.velocity) * dt;
      this.value += this.velocity * dt;
    }
    if (Math.abs(this.target - this.value) > 0.001 || Math.abs(this.velocity) > 0.01) return true;
    this.value = this.target;
    this.velocity = 0;
    return false;
  }

  jump(value: number): void {
    this.value = this.target = value;
    this.velocity = 0;
  }
}

/** Calls `step` with the seconds since the last frame until it returns false. Returns a function that starts it. */
export function frameLoop(step: (seconds: number) => boolean): { start(): void; stop(): void } {
  let handle = 0;
  let last = 0;
  const frame = (now: number) => {
    const seconds = last ? (now - last) / 1000 : 1 / 60;
    last = now;
    handle = step(seconds) ? requestAnimationFrame(frame) : 0;
  };
  return {
    start() {
      if (handle) return;
      last = 0;
      handle = requestAnimationFrame(frame);
    },
    stop() {
      cancelAnimationFrame(handle);
      handle = 0;
    },
  };
}
