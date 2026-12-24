import { describe, expect, it } from 'vitest';
import { scrollToShow, stretched, swipeTarget } from './tabs-logic';

describe('swipeTarget', () => {
  it('needs more than half the way when it is slow', () => {
    expect(swipeTarget(1, 4, 0.4, 0)).toBe(1);
    expect(swipeTarget(1, 4, 0.6, 0)).toBe(2);
    expect(swipeTarget(1, 4, -0.6, 0)).toBe(0);
  });
  it('follows a short flick, to the left for the next tab', () => {
    expect(swipeTarget(1, 4, 0.1, -0.5)).toBe(2);
    expect(swipeTarget(1, 4, -0.1, 0.5)).toBe(0);
  });
  it('takes a flick back as a change of mind', () => {
    expect(swipeTarget(1, 4, 0.7, 0.5)).toBe(1);
  });
  it('stays inside the list', () => {
    expect(swipeTarget(0, 4, -0.2, 0.9)).toBe(0);
    expect(swipeTarget(3, 4, 0.2, -0.9)).toBe(3);
  });
});

describe('scrollToShow', () => {
  const list = { scroll: 100, width: 200 };
  it('does not move for a tab that is in view with its neighbour', () => {
    expect(scrollToShow({ left: 150, right: 230 }, list, 32)).toBe(100);
  });
  it('brings in a hidden tab with a piece of the next one', () => {
    expect(scrollToShow({ left: 280, right: 360 }, list, 32)).toBe(192);
    expect(scrollToShow({ left: 90, right: 160 }, list, 32)).toBe(58);
    expect(scrollToShow({ left: 0, right: 60 }, list, 32)).toBe(0);
  });
});

it('stretches in the direction it is going', () => {
  const [a, b] = [{ left: 0, right: 50 }, { left: 50, right: 100 }];
  const there = stretched(a, b, 0.5);
  expect(there.right - 50).toBeGreaterThan(there.left);
  const back = stretched(b, a, 0.5);
  expect(50 - back.left).toBeGreaterThan(100 - back.right);
  expect(stretched(a, b, 1)).toEqual(b);
});
