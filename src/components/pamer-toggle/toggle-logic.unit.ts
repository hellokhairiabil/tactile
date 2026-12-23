import { describe, expect, it, vi } from 'vitest';
import { landsOn, OptimisticSwitch } from './toggle-logic';

describe('landsOn', () => {
  const travel = 20;
  it('goes to the nearer side after a slow drag', () => {
    expect(landsOn(false, 12, 0, travel)).toBe(true);
    expect(landsOn(false, 8, 0, travel)).toBe(false);
    expect(landsOn(true, -12, 0, travel)).toBe(false);
  });
  it('follows a flick even when short', () => {
    expect(landsOn(false, 6, 0.8, travel)).toBe(true);
    expect(landsOn(true, -6, -0.8, travel)).toBe(false);
  });
});

function deferredSave() {
  const calls: { value: boolean; ok: () => void; fail: () => void }[] = [];
  const save = (value: boolean) =>
    new Promise<void>((ok, fail) => calls.push({ value, ok, fail: () => fail(new Error('no')) }));
  return { calls, save };
}
const tick = () => new Promise(resolve => setTimeout(resolve));

describe('OptimisticSwitch', () => {
  it('flips at once and settles when the save succeeds', async () => {
    const { calls, save } = deferredSave();
    const onChange = vi.fn();
    const sw = new OptimisticSwitch(false, save, onChange);
    sw.set(true);
    expect(sw).toMatchObject({ value: true, pending: true });
    calls[0].ok();
    await tick();
    expect(sw).toMatchObject({ value: true, pending: false, failed: false });
    expect(onChange).toHaveBeenCalled();
  });

  it('goes back to the last saved value when the save fails', async () => {
    const { calls, save } = deferredSave();
    const sw = new OptimisticSwitch(false, save, () => {});
    sw.set(true);
    calls[0].fail();
    await tick();
    expect(sw).toMatchObject({ value: false, pending: false, failed: true });
  });

  it('keeps one save in flight and sends the latest wish afterwards', async () => {
    const { calls, save } = deferredSave();
    const sw = new OptimisticSwitch(false, save, () => {});
    sw.set(true);
    sw.set(false);
    expect(calls).toHaveLength(1);
    calls[0].ok();
    await tick();
    expect(calls.map(c => c.value)).toEqual([true, false]);
    calls[1].ok();
    await tick();
    expect(sw).toMatchObject({ value: false, pending: false });
  });

  it('sends nothing more when the wish returns to what was just saved', async () => {
    const { calls, save } = deferredSave();
    const sw = new OptimisticSwitch(false, save, () => {});
    sw.set(true);
    sw.set(false);
    sw.set(true);
    calls[0].ok();
    await tick();
    expect(calls).toHaveLength(1);
    expect(sw.pending).toBe(false);
  });
});
