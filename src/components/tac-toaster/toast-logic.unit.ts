import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { PausableTimer, shouldDismiss } from './toast-logic';

describe('shouldDismiss', () => {
  const width = 300;
  it('closes when dragged far enough, either direction', () => {
    expect(shouldDismiss(130, 0, width)).toBe(true);
    expect(shouldDismiss(-130, 0, width)).toBe(true);
  });
  it('snaps back on a short slow drag', () => {
    expect(shouldDismiss(60, 0.1, width)).toBe(false);
  });
  it('closes on a short fast flick', () => {
    expect(shouldDismiss(40, 0.8, width)).toBe(true);
  });
  it('ignores a flick back toward the start', () => {
    expect(shouldDismiss(40, -0.8, width)).toBe(false);
  });
  it('ignores tap jitter even when fast', () => {
    expect(shouldDismiss(5, 2, width)).toBe(false);
  });
});

describe('PausableTimer', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('keeps the remaining time across pause and resume', () => {
    const done = vi.fn();
    const timer = new PausableTimer(1000, done);
    timer.resume();
    vi.advanceTimersByTime(600);
    timer.pause();
    vi.advanceTimersByTime(5000);
    expect(done).not.toHaveBeenCalled();
    timer.resume();
    vi.advanceTimersByTime(399);
    expect(done).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1);
    expect(done).toHaveBeenCalledOnce();
  });

  it('does not extend or double-fire on repeated calls', () => {
    const done = vi.fn();
    const timer = new PausableTimer(1000, done);
    timer.resume();
    vi.advanceTimersByTime(500);
    timer.resume();
    vi.advanceTimersByTime(500);
    expect(done).toHaveBeenCalledOnce();
  });

  it('never fires after stop', () => {
    const done = vi.fn();
    const timer = new PausableTimer(1000, done);
    timer.resume();
    timer.stop();
    timer.resume();
    vi.advanceTimersByTime(5000);
    expect(done).not.toHaveBeenCalled();
  });
});
