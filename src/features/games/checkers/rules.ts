export type Side = 'player' | 'bot';

export interface Piece {
  side: Side;
  king: boolean;
}

export type Cell = Piece | null;
export type Board = Cell[][]; // 8x8: [row][col]

export interface Move {
  fromRow: number;
  fromCol: number;
  toRow: number;
  toCol: number;
  captures: Array<{ row: number; col: number }>;
}

export const BOARD_SIZE = 8;

export function createInitialBoard(): Board {
  const board: Board = Array.from({ length: BOARD_SIZE }, () =>
    Array.from({ length: BOARD_SIZE }, () => null),
  );

  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < BOARD_SIZE; c++) {
      if ((r + c) % 2 === 1) board[r][c] = { side: 'bot', king: false };
    }
  }

  for (let r = 5; r < BOARD_SIZE; r++) {
    for (let c = 0; c < BOARD_SIZE; c++) {
      if ((r + c) % 2 === 1) board[r][c] = { side: 'player', king: false };
    }
  }

  return board;
}

export function cloneBoard(board: Board): Board {
  return board.map((row) => row.map((cell) => (cell ? { ...cell } : null)));
}

function inBounds(r: number, c: number): boolean {
  return r >= 0 && r < BOARD_SIZE && c >= 0 && c < BOARD_SIZE;
}

export function getMovesForPiece(board: Board, row: number, col: number): Move[] {
  const piece = board[row]?.[col];
  if (!piece) return [];

  const dirs: Array<[number, number]> = [];
  if (piece.side === 'player' || piece.king) dirs.push([-1, -1], [-1, 1]);
  if (piece.side === 'bot' || piece.king) dirs.push([1, -1], [1, 1]);

  const captures: Move[] = [];
  const steps: Move[] = [];

  for (const [dr, dc] of dirs) {
    const midR = row + dr;
    const midC = col + dc;
    const jumpR = row + dr * 2;
    const jumpC = col + dc * 2;

    if (inBounds(jumpR, jumpC) && board[jumpR][jumpC] === null) {
      const midPiece = board[midR][midC];
      if (midPiece && midPiece.side !== piece.side) {
        captures.push({
          fromRow: row,
          fromCol: col,
          toRow: jumpR,
          toCol: jumpC,
          captures: [{ row: midR, col: midC }],
        });
      }
    }

    const stepR = row + dr;
    const stepC = col + dc;
    if (inBounds(stepR, stepC) && board[stepR][stepC] === null) {
      steps.push({
        fromRow: row,
        fromCol: col,
        toRow: stepR,
        toCol: stepC,
        captures: [],
      });
    }
  }

  return captures.length > 0 ? captures : steps;
}

export function getLegalMovesForSide(board: Board, side: Side): Move[] {
  const allCaptures: Move[] = [];
  const allSteps: Move[] = [];

  for (let r = 0; r < BOARD_SIZE; r++) {
    for (let c = 0; c < BOARD_SIZE; c++) {
      const piece = board[r][c];
      if (!piece || piece.side !== side) continue;
      const moves = getMovesForPiece(board, r, c);
      for (const m of moves) {
        if (m.captures.length > 0) allCaptures.push(m);
        else allSteps.push(m);
      }
    }
  }

  return allCaptures.length > 0 ? allCaptures : allSteps;
}

export function applyMove(board: Board, move: Move): Board {
  const next = cloneBoard(board);
  const piece = next[move.fromRow][move.fromCol];
  if (!piece) return next;

  next[move.fromRow][move.fromCol] = null;
  for (const cap of move.captures) {
    next[cap.row][cap.col] = null;
  }

  const promoted =
    (piece.side === 'player' && move.toRow === 0) ||
    (piece.side === 'bot' && move.toRow === BOARD_SIZE - 1);

  next[move.toRow][move.toCol] = {
    side: piece.side,
    king: piece.king || promoted,
  };

  return next;
}

export function countPieces(board: Board): { player: number; bot: number } {
  let player = 0;
  let bot = 0;
  for (const row of board) {
    for (const cell of row) {
      if (!cell) continue;
      if (cell.side === 'player') player += 1;
      else bot += 1;
    }
  }
  return { player, bot };
}

export function pickBotMove(board: Board): Move | null {
  const legal = getLegalMovesForSide(board, 'bot');
  if (legal.length === 0) return null;

  // ให้ความสำคัญกับการกินก่อน แล้วค่อยเลือกตาที่เดินไปข้างหน้าหรือขึ้นฮอส
  const scored = legal.map((move) => {
    let score = move.captures.length * 10;
    if (move.toRow === BOARD_SIZE - 1) score += 5;
    score += Math.random() * 0.5;
    return { move, score };
  });

  scored.sort((a, b) => b.score - a.score);
  return scored[0].move;
}
