// What the tooltip and the menu share: a popover="manual" panel next to an anchor, with a reversible exit.
import { place, type Align, type Side } from '../../utils/place';

/** Puts a shown panel next to its anchor and aims its transform-origin at it. */
export function placeBeside(panel: HTMLElement, anchor: Element, options: { side: Side; align?: Align }): void {
  const { style } = panel;
  const scrolled = panel.scrollTop;
  // Measured from the corner, so the edge of the screen doesn't squeeze it first.
  style.left = style.top = '0px';
  style.maxHeight = 'none';
  const { clientWidth, clientHeight } = document.documentElement;
  const placed = place(
    anchor.getBoundingClientRect(),
    { width: panel.offsetWidth, height: panel.offsetHeight },
    { width: clientWidth, height: clientHeight },
    options,
  );
  style.left = `${placed.x}px`;
  style.top = `${placed.y}px`;
  style.maxHeight = `${placed.maxHeight}px`;
  style.transformOrigin = `${placed.originX}px ${placed.originY}px`;
  style.setProperty('--origin-x', `${placed.originX}px`);
  panel.dataset.side = placed.side;
  panel.scrollTop = scrolled;
}

/** Puts the panel in the top layer, still in its closed look. Place it, then call `reveal`. */
export function mount(panel: HTMLElement, instant: boolean): void {
  panel.toggleAttribute('data-instant', instant);
  if (!panel.matches(':popover-open')) panel.showPopover();
}

/** Starts the entrance, or turns a running exit around. */
export function reveal(panel: HTMLElement): void {
  void panel.offsetWidth; // the closed look has to exist before there is something to move from
  panel.setAttribute('data-open', '');
}

export function dismiss(panel: HTMLElement, instant = false): void {
  panel.toggleAttribute('data-instant', instant);
  panel.removeAttribute('data-open');
  const unmount = () => {
    const stillMoving = panel.getAnimations().some(animation => animation.playState === 'running');
    if (!panel.hasAttribute('data-open') && !stillMoving && panel.matches(':popover-open')) panel.hidePopover();
  };
  void Promise.allSettled(panel.getAnimations().map(animation => animation.finished)).then(unmount);
}

/** The element a screen reader lands on. `tac-button` keeps its real button in its shadow root. */
export async function controlOf(trigger: Element): Promise<HTMLElement> {
  await (trigger as Element & { componentOnReady?(): Promise<unknown> }).componentOnReady?.();
  return trigger.shadowRoot?.querySelector('button') ?? (trigger as HTMLElement);
}
