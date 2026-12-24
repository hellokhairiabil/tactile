import { describe, expect, test } from 'vitest';
import { canMorph, Morph } from './morph';

const names = ['play', 'pause', 'menu', 'x', 'plus', 'minus', 'chevron-down', 'chevron-up', 'check', 'arrow-right'];
const restOf = (name: string) => new Morph(name).path;
const run = (morph: Morph, seconds: number) => {
  for (let t = 0; t < seconds; t += 1 / 60) morph.step(1 / 60);
};

describe('Morph', () => {
  test('every pair ends exactly on the target', () => {
    for (const from of names) {
      for (const to of names) {
        const morph = new Morph(from);
        morph.to(to);
        run(morph, 2);
        expect(morph.path, `${from} to ${to}`).toBe(restOf(to));
        expect(morph.step(1 / 60)).toBe(false);
      }
    }
  });

  test('halfway it is between the two', () => {
    const morph = new Morph('plus');
    morph.to('minus');
    run(morph, 0.08);
    const [x, y] = morph.path.slice(1).split(/[ L]/).map(Number); // the top of the standing bar, on its way down to 5 12
    expect(x).toBeGreaterThan(5);
    expect(x).toBeLessThan(12);
    expect(y).toBeGreaterThan(5);
    expect(y).toBeLessThan(12);
  });

  test('turning back halfway keeps its speed, then lands where it came from', () => {
    const morph = new Morph('play');
    const rightEdge = () => Number(morph.path.match(/L([\d.]+) [\d.]+Z$/)![1]);
    morph.to('pause');
    run(morph, 0.06);
    const turned = rightEdge();
    morph.to('play');
    morph.step(0.004);
    expect(rightEdge()).toBeLessThan(turned); // still on its way to the bar
    run(morph, 2);
    expect(morph.path).toBe(restOf('play'));
  });

  test('an icon outside the family cannot morph', () => {
    expect(canMorph('menu', 'x')).toBe(true);
    expect(canMorph('play', 'bell')).toBe(false);
    expect(canMorph('bell', 'play')).toBe(false);
  });
});
