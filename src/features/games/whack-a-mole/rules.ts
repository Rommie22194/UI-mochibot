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

export interface MoleBoard {
  score: number;
  /** Hole the mole is showing in, or null after it was hit and before it pops up again. */
  mole: number | null;
  /** Last hole the mole used, so the next one is always a different hole. */
  last: number;
}

export function newBoard(random: () => number = Math.random): MoleBoard {
  const hole = Math.floor(random() * HOLE_COUNT);
  return { score: 0, mole: hole, last: hole };
}

/** Hitting the mole scores one point and hides it, so each appearance scores only once. */
export function whack(board: MoleBoard, hole: number): MoleBoard {
  return board.mole === hole ? { ...board, score: board.score + 1, mole: null } : board;
}

/** The mole pops up in a different hole. */
export function popUp(board: MoleBoard, random: () => number = Math.random): MoleBoard {
  const hole = nextMoleIndex(board.last, random);
  return { ...board, mole: hole, last: hole };
}
