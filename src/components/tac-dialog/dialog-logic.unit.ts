import { describe, expect, it } from 'vitest';
import { resist, shouldDismiss } from './dialog-logic';

describe('shouldDismiss', () => {
  it('goes by distance after a slow drag', () => {
    expect(shouldDismiss(150, 0, 300)).toBe(true);
    expect(shouldDismiss(90, 0.1, 300)).toBe(false);
  });
  it('goes by direction after a flick', () => {
    expect(shouldDismiss(30, 0.9, 300)).toBe(true);
    expect(shouldDismiss(200, -0.9, 300)).toBe(false);
    expect(shouldDismiss(-10, 0.9, 300)).toBe(false);
  });
});

describe('resist', () => {
  it('follows less the further it is pulled, within a limit', () => {
    expect(resist(0)).toBe(0);
    expect(resist(20)).toBeLessThan(11);
    expect(resist(200) - resist(180)).toBeLessThan(resist(20));
    expect(resist(10_000)).toBeLessThan(80);
  });
});
