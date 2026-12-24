import { describe, expect, it } from 'vitest';
import { nearest, parseOptions, thumbAt } from './segmented-logic';

it('reads a comma list, strings and pairs', () => {
  expect(parseOptions('Hari, Minggu, ,Bulan').map(o => o.value)).toEqual(['Hari', 'Minggu', 'Bulan']);
  expect(parseOptions(['A', { value: 'b', label: 'Bee' }])).toEqual([{ value: 'A', label: 'A' }, { value: 'b', label: 'Bee' }]);
  expect(parseOptions('')).toEqual([]);
  expect(parseOptions(undefined)).toEqual([]);
});

describe('a dragged thumb', () => {
  const rects = [
    { x: 0, y: 0, width: 40, height: 44 },
    { x: 40, y: 0, width: 80, height: 44 },
  ];
  it('blends size between neighbours', () => {
    expect(thumbAt(rects, 50, 'x')).toEqual({ x: 20, y: 0, width: 60, height: 44 });
  });
  it('resists past the ends', () => {
    expect(thumbAt(rects, 0, 'x').x).toBe(-5);
    expect(thumbAt(rects, 120, 'x').x).toBe(50);
  });
  it('lands on the closest option', () => {
    expect(nearest(rects, 45, 'x')).toBe(0);
    expect(nearest(rects, 55, 'x')).toBe(1);
  });
  it('copes with a single option', () => {
    expect(thumbAt(rects.slice(0, 1), 20, 'x')).toEqual(rects[0]);
  });
});
