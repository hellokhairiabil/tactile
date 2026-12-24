import { expect, it } from 'vitest';
import { format, parse, placesOf, type Reel, roll } from './stepper-logic';

it('lists the digits from the ones upward', () => {
  expect(placesOf(120)).toEqual(['0', '2', '1']);
});

it('writes and reads numbers the Indonesian way', () => {
  expect(format(95000)).toBe('95.000');
  expect(parse('95.000')).toBe(95000);
  expect(parse('1,5')).toBe(1.5);
  expect(parse(' ')).toBeNaN();
});

it('leaves a digit that did not change alone', () => {
  const reel: Reel = { items: ['1'], at: 0 };
  expect(roll(reel, '1', true)).toBe(0);
  expect(reel).toEqual({ items: ['1'], at: 0 });
});

it('rolls 9 to 0 upward, the same way as any increase', () => {
  const reel: Reel = { items: ['9'], at: 0 };
  roll(reel, '0', true);
  expect(reel).toEqual({ items: ['9', '0'], at: 1 });
});

it('brings a lower number in from above and reports the shift', () => {
  const reel: Reel = { items: ['5'], at: 0 };
  expect(roll(reel, '4', false)).toBe(1);
  expect(reel).toEqual({ items: ['4', '5'], at: 0 });
});

it('turns back without growing the strip', () => {
  const reel: Reel = { items: ['5'], at: 0 };
  roll(reel, '6', true);
  roll(reel, '5', false);
  expect(reel).toEqual({ items: ['5', '6'], at: 0 });
});
