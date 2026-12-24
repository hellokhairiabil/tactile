import { describe, expect, it } from 'vitest';
import { landing, nearest, positionText, restingPoints } from './carousel-logic';

describe('restingPoints', () => {
  it('stops at every slide, and early at the last one because the peek moves to its left', () => {
    expect(restingPoints(4, 2.86)).toEqual([0, 1, 2, 2.86]);
  });
  it('has no double stop when nothing peeks', () => {
    expect(restingPoints(3, 2.0001)).toEqual([0, 1, 2.0001]);
  });
  it('has a single stop when everything fits', () => {
    expect(restingPoints(2, 0)).toEqual([0]);
    expect(restingPoints(0, 0)).toEqual([0]);
  });
});

describe('landing', () => {
  const stops = [0, 1, 2, 3, 3.86];
  it('goes to the nearest slide after a slow drag', () => {
    expect(landing(stops, 1.4, 0)).toBe(1);
    expect(landing(stops, 1.6, 0.5)).toBe(2);
  });
  it('moves one slide on a short quick flick, in either direction', () => {
    expect(landing(stops, 1.1, 3)).toBe(2);
    expect(landing(stops, 1.9, -3)).toBe(1);
  });
  it('goes further when thrown hard, but never past the ends', () => {
    expect(landing(stops, 0.2, 9)).toBe(2);
    expect(landing(stops, 3.95, 9)).toBe(4);
    expect(landing(stops, -0.1, -9)).toBe(0);
  });
});

it('finds the nearest stop', () => {
  expect(nearest([0, 1, 1.86], 1.5)).toBe(2);
});

it('tells which slides are in view', () => {
  expect(positionText(1, 6, 6)).toBe('Gambar 2 dari 6');
  expect(positionText(4, 5, 6)).toBe('Gambar 5 sampai 6 dari 6');
});
