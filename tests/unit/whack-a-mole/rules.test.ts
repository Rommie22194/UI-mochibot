import { describe, expect, it } from 'vitest';
import {
  HOLE_COUNT,
  nextMoleIndex,
  ROUND_SECONDS,
  scoreHit,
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

  it('adds one point for every successful hit, including repeated hits', () => {
    const firstHit = scoreHit(0, 4, 4);
    const repeatedHit = scoreHit(firstHit, 4, 4);
    expect(firstHit).toBe(1);
    expect(repeatedHit).toBe(2);
  });

  it('does not award points for an empty hole', () => {
    expect(scoreHit(3, 2, 5)).toBe(3);
  });

  it('rejects an invalid current hole', () => {
    expect(() => nextMoleIndex(9, () => 0)).toThrow(RangeError);
  });
});
