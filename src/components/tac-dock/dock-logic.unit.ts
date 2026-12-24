import { describe, expect, test } from 'vitest';
import { falloff, fit, layOut, type Slot } from './dock-logic';

const slots: Slot[] = [0, 1, 2, 3, 4, 5].map(i => ({ left: 4 + i * 44, width: 44 }));
const everywhere = Array.from({ length: 60 }, (_, i) => i * 6 - 40);
const boxes = (pointer: number, grow = 0.5, spread = 60) =>
  layOut(slots, pointer, grow, spread).items.map(({ scale, shift }, i) => {
    const centre = slots[i].left + 22 + shift;
    return { left: centre - 22 * scale, right: centre + 22 * scale, scale };
  });

describe('layOut', () => {
  test('neighbours touch but never overlap, wherever the pointer is', () => {
    for (const pointer of everywhere) {
      const row = boxes(pointer);
      row.slice(1).forEach((box, i) => expect(box.left).toBeCloseTo(row[i].right, 6));
    }
  });

  test('the point under the pointer does not move', () => {
    for (const pointer of [4, 25, 48, 131, 200, 267]) {
      const { items } = layOut(slots, pointer, 0.5, 60);
      const i = slots.findIndex(({ left, width }) => pointer <= left + width);
      const centre = slots[i].left + 22;
      expect(centre + items[i].shift + (pointer - centre) * items[i].scale).toBeCloseTo(pointer, 6);
    }
  });

  test('neighbours react before the pointer reaches them, evenly on both sides', () => {
    const [, left, middle, right] = boxes(slots[2].left + 22);
    expect(middle.scale).toBe(1.5);
    expect(left.scale).toBeCloseTo(right.scale, 6);
    expect(left.scale).toBeGreaterThan(1.2);
    expect(falloff(44, 60)).toBeGreaterThan(falloff(88, 60));
  });

  test('without growth nothing moves', () => {
    expect(layOut(slots, 100, 0, 110)).toMatchObject({ left: -0, right: 0, items: slots.map(() => ({ scale: 1, shift: 0 })) });
  });
});

describe('fit', () => {
  test('leaves the wave alone when there is room', () => {
    expect(fit(1.5, 110, 400)).toEqual({ grow: 0.5, spread: 110 });
  });

  test('keeps the row inside the room, with a narrower wave first and a lower one last', () => {
    for (const [scale, room] of [[1.5, 52], [2, 52], [1.5, 20]]) {
      const { grow, spread } = fit(scale, 110, room);
      for (const pointer of everywhere) {
        const { left, right } = layOut(slots, pointer, grow, spread);
        expect(right - left).toBeLessThanOrEqual(room * 1.02);
      }
    }
    expect(fit(1.5, 110, 52)).toMatchObject({ grow: 0.5 });
    expect(fit(2, 110, 52)).toMatchObject({ spread: 40 });
    expect(fit(1.5, 110, -8).grow).toBe(0);
  });
});
