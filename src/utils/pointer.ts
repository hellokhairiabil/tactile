const VELOCITY_WINDOW_MS = 100; // a finger that rests this long before lifting is not a flick

export interface Release {
  dx: number;
  dy: number;
  /** px per ms, 0 when the finger rested before lifting */
  vx: number;
  vy: number;
  /** The browser took the gesture away, for example to scroll the page. */
  cancelled: boolean;
}

/** Whether a press inside `currentTarget` landed on something that needs the drag for itself, like a slider or a text field. */
export function landedOnDraggable(event: PointerEvent): boolean {
  const path = event.composedPath();
  const inside = path.slice(0, path.indexOf(event.currentTarget!));
  // A control that follows a finger sideways says so in CSS, or the browser would scroll instead.
  return inside.some(el => el instanceof HTMLElement && (el.matches('input, textarea, select') || /^(none|pan-y)/.test(getComputedStyle(el).touchAction)));
}

/** Follows one finger or mouse from pointerdown until it lifts. Call it inside a pointerdown handler. */
export function followPointer(
  down: PointerEvent,
  { move, end }: { move(dx: number, dy: number, event: PointerEvent): void; end(release: Release): void },
): void {
  const el = down.currentTarget as HTMLElement;
  const { pointerId, clientX, clientY } = down;
  let last = { x: clientX, y: clientY, t: down.timeStamp };
  let vx = 0;
  let vy = 0;
  el.setPointerCapture(pointerId);

  const onMove = (event: PointerEvent) => {
    if (event.pointerId !== pointerId) return;
    const dt = event.timeStamp - last.t;
    if (dt > 0) {
      vx = (event.clientX - last.x) / dt;
      vy = (event.clientY - last.y) / dt;
    }
    last = { x: event.clientX, y: event.clientY, t: event.timeStamp };
    move(event.clientX - clientX, event.clientY - clientY, event);
  };
  const onEnd = (event: PointerEvent) => {
    if (event.pointerId !== pointerId) return;
    el.removeEventListener('pointermove', onMove);
    el.removeEventListener('pointerup', onEnd);
    el.removeEventListener('pointercancel', onEnd);
    const rested = event.timeStamp - last.t > VELOCITY_WINDOW_MS;
    end({
      dx: last.x - clientX,
      dy: last.y - clientY,
      vx: rested ? 0 : vx,
      vy: rested ? 0 : vy,
      cancelled: event.type === 'pointercancel',
    });
  };
  el.addEventListener('pointermove', onMove);
  el.addEventListener('pointerup', onEnd);
  el.addEventListener('pointercancel', onEnd);
}
