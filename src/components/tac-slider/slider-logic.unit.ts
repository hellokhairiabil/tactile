import { describe, expect, it } from 'vitest';
import { detentsOf, fractionOf, snap, withUnit } from './slider-logic';

describe('snap', () => {
  it('rounds to the nearest step without float noise', () => {
    expect(snap(0.3000001, 0, 1, 0.1)).toBe(0.3);
    expect(snap(22, 10, 40, 5)).toBe(20);
    expect(snap(23, 10, 40, 5)).toBe(25);
  });
  it('stays in range, even when max is not on a step', () => {
    expect(snap(200, 0, 100, 1)).toBe(100);
    expect(snap(10, 0, 10, 4)).toBe(8);
    expect(snap(Number.NaN, 5, 10, 1)).toBe(5);
    expect(snap(7.4, undefined!, undefined!, 1)).toBe(7);
  });
});

it('places a value along the track', () => {
  expect(fractionOf(25, 0, 100)).toBe(0.25);
  expect(fractionOf(5, 5, 5)).toBe(0);
});

it('shows detents only for 12 steps or fewer', () => {
  expect(detentsOf(10, 40, 5)).toBe(6);
  expect(detentsOf(0, 12, 1)).toBe(12);
  expect(detentsOf(0, 100, 1)).toBe(0);
});

it('spaces words but not symbols', () => {
  expect(withUnit(70, '%')).toBe('70%');
  expect(withUnit(1500, 'detik')).toBe('1.500\u00a0detik');
});
