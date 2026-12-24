import { describe, expect, it } from 'vitest';
import { place } from './place';

const viewport = { width: 360, height: 640 };
const panel = { width: 200, height: 160 };
const anchor = (left: number, top: number) => ({ left, top, width: 80, height: 40 });

describe('place', () => {
  it('sits on the asked side when it fits, centred on the anchor', () => {
    expect(place(anchor(140, 100), panel, viewport)).toEqual({
      x: 80,
      y: 148,
      side: 'bottom',
      originX: 100,
      originY: 0,
      maxHeight: 484,
    });
  });

  it('flips when the other side has more room, and the origin follows', () => {
    const placed = place(anchor(140, 560), panel, viewport);
    expect(placed).toMatchObject({ side: 'top', y: 392, originY: 160 });
  });

  it('stays on the asked side if that still has more room', () => {
    expect(place(anchor(140, 200), { width: 200, height: 900 }, viewport).side).toBe('bottom');
  });

  it('shifts back inside at both edges and still points at the anchor', () => {
    expect(place(anchor(0, 100), panel, viewport)).toMatchObject({ x: 8, originX: 32 });
    expect(place(anchor(280, 100), panel, viewport)).toMatchObject({ x: 152, originX: 168 });
  });

  it('lines up with either end of the anchor', () => {
    expect(place(anchor(100, 100), panel, viewport, { align: 'start' }).x).toBe(100);
    expect(place(anchor(200, 100), panel, viewport, { align: 'end' }).x).toBe(80);
  });

  it('takes the roomier side and says how tall a too tall panel may be', () => {
    const placed = place(anchor(140, 400), { width: 200, height: 900 }, viewport);
    expect(placed).toMatchObject({ side: 'top', y: 8, maxHeight: 384, originY: 384 });
  });
});
