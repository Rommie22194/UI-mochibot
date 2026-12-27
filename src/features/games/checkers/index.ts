import { Button, h } from '../../../components';
import type { MountGame } from '../registry';
import {
  applyMove,
  BOARD_SIZE,
  type Board,
  countPieces,
  createInitialBoard,
  getLegalMovesForSide,
  pickBotMove,
} from './rules';

import { STRINGS } from './strings';

export const mount: MountGame = (root, exit) => {
  let board: Board = createInitialBoard();
  let turn: 'player' | 'bot' = 'player';
  let selected: { row: number; col: number } | null = null;
  let message = '';
  let winner: 'player' | 'bot' | 'draw' | null = null;
  let botTimer: number | null = null;

  const clearBotTimer = () => {
    if (botTimer !== null) {
      window.clearTimeout(botTimer);
      botTimer = null;
    }
  };

  const evaluateGameEnd = (nextBoard: Board, nextTurn: 'player' | 'bot') => {
    const counts = countPieces(nextBoard);
    if (counts.bot === 0) {
      winner = 'player';
      return true;
    }
    if (counts.player === 0) {
      winner = 'bot';
      return true;
    }
    const nextMoves = getLegalMovesForSide(nextBoard, nextTurn);
    if (nextMoves.length === 0) {
      winner = nextTurn === 'bot' ? 'player' : 'bot';
      return true;
    }
    return false;
  };

  const scheduleBotTurn = () => {
    clearBotTimer();
    botTimer = window.setTimeout(() => {
      botTimer = null;
      if (winner || turn !== 'bot') return;

      const botMove = pickBotMove(board);
      if (!botMove) {
        winner = 'player';
        render();
        return;
      }

      board = applyMove(board, botMove);
      if (!evaluateGameEnd(board, 'player')) {
        turn = 'player';
      }
      render();
    }, 350);
  };

  const restart = () => {
    clearBotTimer();
    board = createInitialBoard();
    turn = 'player';
    selected = null;
    message = '';
    winner = null;
    render();
  };

  const handleCellClick = (row: number, col: number) => {
    if (winner || turn !== 'player') return;

    const legalMoves = getLegalMovesForSide(board, 'player');
    const mustCapture = legalMoves.some((m) => m.captures.length > 0);

    if (selected) {
      const chosenMove = legalMoves.find(
        (m) =>
          m.fromRow === selected!.row &&
          m.fromCol === selected!.col &&
          m.toRow === row &&
          m.toCol === col,
      );

      if (chosenMove) {
        board = applyMove(board, chosenMove);
        selected = null;
        message = '';

        if (!evaluateGameEnd(board, 'bot')) {
          turn = 'bot';
          scheduleBotTurn();
        }
        render();
        return;
      }
    }

    const cell = board[row][col];
    if (cell && cell.side === 'player') {
      const pieceMoves = legalMoves.filter((m) => m.fromRow === row && m.fromCol === col);
      if (pieceMoves.length === 0 && mustCapture) {
        message = STRINGS.mustCaptureHint;
      } else {
        message = '';
      }
      selected = { row, col };
      render();
      return;
    }

    message = STRINGS.invalidMove;
    render();
  };

  const render = () => {
    const counts = countPieces(board);
    const legalMoves = turn === 'player' && !winner ? getLegalMovesForSide(board, 'player') : [];
    const targets = new Set(
      selected
        ? legalMoves
            .filter((m) => m.fromRow === selected!.row && m.fromCol === selected!.col)
            .map((m) => `${m.toRow},${m.toCol}`)
        : [],
    );

    const header = h(
      'div',
      {
        style:
          'display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:10px;',
      },
      h(
        'div',
        {},
        h('h2', { style: 'margin:0;' }, STRINGS.title),
        h('small', {}, STRINGS.statusCounts(counts.player, counts.bot)),
      ),
      h(
        'div',
        { style: 'display:flex;gap:8px;' },
        Button(STRINGS.restart, restart, { kind: 'ghost' }),
        Button(STRINGS.backToGames, exit, { kind: 'ghost' }),
      ),
    );

    const statusText = winner
      ? winner === 'player'
        ? STRINGS.winTitle
        : winner === 'bot'
          ? STRINGS.loseTitle
          : STRINGS.drawTitle
      : turn === 'player'
        ? STRINGS.turnPlayer
        : STRINGS.turnBot;

    const cells: HTMLElement[] = [];
    for (let r = 0; r < BOARD_SIZE; r++) {
      for (let c = 0; c < BOARD_SIZE; c++) {
        const dark = (r + c) % 2 === 1;
        const piece = board[r][c];
        const isSelected = selected?.row === r && selected?.col === c;
        const isTarget = targets.has(`${r},${c}`);

        const bg = isTarget ? '#86efac' : isSelected ? '#fde047' : dark ? '#475569' : '#f1f5f9';

        const label = piece
          ? `${piece.side === 'player' ? '🔴' : '⚪'}${piece.king ? STRINGS.kingBadge : ''}`
          : isTarget
            ? '•'
            : '';

        cells.push(
          h(
            'button',
            {
              type: 'button',
              style: `width:48px;height:48px;min-width:44px;min-height:44px;border:1px solid #94a3b8;background:${bg};font-size:1.15rem;display:flex;align-items:center;justify-content:center;cursor:${dark ? 'pointer' : 'default'};padding:0;`,
              onclick: () => handleCellClick(r, c),
            },
            label,
          ),
        );
      }
    }

    const grid = h(
      'div',
      {
        style:
          'display:grid;grid-template-columns:repeat(8, 48px);gap:0;border:2px solid #334155;width:fit-content;margin:10px auto;',
      },
      ...cells,
    );

    const endBanner = winner
      ? h(
          'div',
          {
            style:
              'display:flex;gap:8px;align-items:center;justify-content:center;margin-top:10px;',
          },
          h('strong', {}, statusText),
          Button(STRINGS.restart, restart),
        )
      : '';

    root.replaceChildren(
      h(
        'div',
        { style: 'padding:16px;max-width:460px;margin:0 auto;' },
        header,
        h('div', { style: 'text-align:center;font-weight:600;' }, statusText),
        grid,
        message
          ? h('div', { style: 'text-align:center;color:#b91c1c;margin-top:6px;' }, message)
          : '',
        endBanner,
      ),
    );
  };

  render();
  return () => {
    clearBotTimer();
    root.replaceChildren();
  };
};
