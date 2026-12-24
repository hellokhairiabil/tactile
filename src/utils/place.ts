export type Side = 'top' | 'bottom';
export type Align = 'start' | 'center' | 'end';

export interface Size {
  width: number;
  height: number;
}

export interface Box extends Size {
  left: number;
  top: number;
}

export interface Placement {
  x: number;
  y: number;
  side: Side;
  /** Point inside the panel closest to the anchor's centre, for transform-origin. */
  originX: number;
  originY: number;
  /** Height the panel has on that side. It should scroll inside when it needs more. */
  maxHeight: number;
}

const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), Math.max(min, max));

/** Where a floating panel goes, in viewport pixels, next to an anchor. */
export function place(
  anchor: Box,
  panel: Size,
  viewport: Size,
  { side = 'bottom', align = 'center', gap = 8, padding = 8 }: { side?: Side; align?: Align; gap?: number; padding?: number } = {},
): Placement {
  const room = {
    top: anchor.top - gap - padding,
    bottom: viewport.height - padding - (anchor.top + anchor.height + gap),
  };
  const other: Side = side === 'top' ? 'bottom' : 'top';
  const landed = panel.height > room[side] && room[other] > room[side] ? other : side;
  const maxHeight = Math.max(0, room[landed]);
  const height = Math.min(panel.height, maxHeight);

  const centreX = anchor.left + anchor.width / 2;
  const wanted = {
    start: anchor.left,
    center: centreX - panel.width / 2,
    end: anchor.left + anchor.width - panel.width,
  }[align];
  const x = clamp(wanted, padding, viewport.width - padding - panel.width);
  const y = landed === 'bottom' ? anchor.top + anchor.height + gap : anchor.top - gap - height;

  return {
    x,
    y,
    side: landed,
    originX: clamp(centreX - x, 0, panel.width),
    originY: clamp(anchor.top + anchor.height / 2 - y, 0, height),
    maxHeight,
  };
}
