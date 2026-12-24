const FLICK_VELOCITY = 0.3; // px per ms

/** Which tab a swipe ends on: a quick flick decides by itself, a slow one has to get past halfway. */
export function swipeTarget(from: number, count: number, progress: number, velocity: number): number {
  const flicked = Math.abs(velocity) >= FLICK_VELOCITY;
  const step = flicked ? Math.sign(velocity) * -1 : Math.abs(progress) > 0.5 ? Math.sign(progress) : 0;
  // A flick back to where it came from is a change of mind.
  if (flicked && Math.sign(progress) !== step) return from;
  return Math.min(count - 1, Math.max(0, from + step));
}

/** How far the list has to scroll to show a tab with a piece of its neighbour. Stays put when it already does. */
export function scrollToShow(tab: { left: number; right: number }, list: { scroll: number; width: number }, peek: number): number {
  if (tab.left - peek < list.scroll) return Math.max(0, tab.left - peek);
  if (tab.right + peek > list.scroll + list.width) return tab.right + peek - list.width;
  return list.scroll;
}

/** The mark halfway between two tabs: the front edge is ahead, the back edge follows. */
export function stretched(from: Edges, to: Edges, progress: number): Edges {
  const [ahead, behind] = [1 - (1 - progress) ** 2, progress ** 2];
  const right = to.left > from.left;
  return {
    left: from.left + (to.left - from.left) * (right ? behind : ahead),
    right: from.right + (to.right - from.right) * (right ? ahead : behind),
  };
}

export interface Edges {
  left: number;
  right: number;
}
