import { expect, test } from 'vitest';
import { Spring } from './spring';

const run = (spring: Spring, seconds: number) => {
  for (let t = 0; t < seconds; t += 1 / 60) spring.step(1 / 60);
};

test('comes to rest exactly on the target', () => {
  const spring = new Spring(0, 1);
  run(spring, 2);
  expect(spring.value).toBe(1);
  expect(spring.step(1 / 60)).toBe(false);
});

test('a new target halfway keeps the current position and speed', () => {
  const spring = new Spring(0, 100);
  run(spring, 0.1);
  const { value, velocity } = spring;
  spring.target = 0;
  expect(spring.value).toBe(value);
  spring.step(0.004);
  expect(spring.velocity).toBeGreaterThan(0); // still moving forward, only braking
  expect(velocity).toBeGreaterThan(spring.velocity);
});

test('a late frame does not blow it up', () => {
  const spring = new Spring(0, 1);
  for (let i = 0; i < 20; i++) spring.step(5);
  expect(spring.value).toBeCloseTo(1, 1);
});
