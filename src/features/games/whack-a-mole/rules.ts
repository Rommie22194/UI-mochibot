export const ROUND_SECONDS = 30;
export const HOLE_COUNT = 9;

/** Returns a different valid hole from the current one. */
export function nextMoleIndex(current: number, random: () => number = Math.random): number {
  if (!Number.isInteger(current) || current < 0 || current >= HOLE_COUNT) {
    throw new RangeError(`current hole must be between 0 and ${HOLE_COUNT - 1}`);
  }
  const offset = 1 + Math.floor(random() * (HOLE_COUNT - 1));
  return (current + offset) % HOLE_COUNT;
}

/** A hit scores one point only when the selected hole contains the mole. */
export function scoreHit(score: number, selectedHole: number, moleHole: number): number {
  return selectedHole === moleHole ? score + 1 : score;
}
