import { describe, expect, it } from 'vitest';
import {
  HOLE_COUNT,
  nextMoleIndex,
  popUp,
  ROUND_SECONDS,
  whack,
  type MoleBoard,
} from '../../../src/features/games/whack-a-mole/rules';

describe('Whack-a-Mole rules', () => {
  it('uses a 3x3 board and a 30-second round', () => {
    expect(HOLE_COUNT).toBe(9);
    expect(ROUND_SECONDS).toBe(30);
  });

  it('moves the mole to a different valid hole', () => {
    expect(nextMoleIndex(0, () => 0)).toBe(1);
    expect(nextMoleIndex(0, () => 0.999)).toBe(8);
    expect(nextMoleIndex(8, () => 0)).toBe(0);
  });

  it('scores one point per appearance and hides the mole when hit', () => {
    const start: MoleBoard = { score: 0, mole: 4, last: 4 };
    const hit = whack(start, 4);
    expect(hit).toEqual({ score: 1, mole: null, last: 4 });
    expect(whack(hit, 4).score).toBe(1);
  });

  it('does not award points for an empty hole', () => {
    expect(whack({ score: 3, mole: 5, last: 5 }, 2).score).toBe(3);
  });

  it('pops the mole up again in a different hole after a hit', () => {
    const next = popUp({ score: 1, mole: null, last: 4 }, () => 0);
    expect(next).toEqual({ score: 1, mole: 5, last: 5 });
    expect(whack(next, 5).score).toBe(2);
  });

  it('rejects an invalid current hole', () => {
    expect(() => nextMoleIndex(9, () => 0)).toThrow(RangeError);
  });
});
