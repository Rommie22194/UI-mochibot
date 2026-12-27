import { Button, h } from '../../../components';
import { Mochi } from '../../../character';
import type { Mood } from '../../../services';
import type { MountGame } from '../registry';
import {
  applyMove,
  BOARD_SIZE,
  type Board,
  countPieces,
  createInitialBoard,
  getLegalMovesForSide,
  type Move,
  pickBotMove,
  type Side,
} from './rules';
import { STRINGS } from './strings';

type Line = keyof typeof STRINGS.say;

const START_PIECES = 12;
const BOT_DELAY_MS = 600;

const MOOD: Record<Line, Mood> = {
  start: 'happy',
  thinking: 'thinking',
  playerCaptured: 'surprised',
  botCaptured: 'cheer',
  botKing: 'cheer',
  playerKing: 'surprised',
  botStep: 'idle',
  mustCapture: 'alert',
  invalid: 'alert',
  undone: 'happy',
  playerWin: 'cheer',
  botWin: 'happy',
  resigned: 'sad',
};

const countKings = (board: Board, side: Side) =>
  board.flat().filter((cell) => cell?.side === side && cell.king).length;

const becameKing = (before: Board, move: Move) =>
  !before[move.fromRow][move.fromCol]?.king && (move.toRow === 0 || move.toRow === BOARD_SIZE - 1);

export const mount: MountGame = (root, exit) => {
  let board: Board = createInitialBoard();
  let turn: Side = 'player';
  let selected: { row: number; col: number } | null = null;
  let lastMove: Move | null = null;
  let winner: Side | null = null;
  let history: Board[] = [];
  let line: Line = 'start';
  let botTimer: number | undefined;

  const clearBotTimer = () => {
    window.clearTimeout(botTimer);
    botTimer = undefined;
  };

  const winnerAfter = (next: Board, toMove: Side): Side | null => {
    const counts = countPieces(next);
    if (counts.bot === 0) return 'player';
    if (counts.player === 0) return 'bot';
    if (getLegalMovesForSide(next, toMove).length === 0) return toMove === 'bot' ? 'player' : 'bot';
    return null;
  };

  const finish = (side: Side) => {
    winner = side;
    selected = null;
    line = side === 'player' ? 'playerWin' : 'botWin';
  };

  const botTurn = () => {
    botTimer = undefined;
    if (winner || turn !== 'bot') return;
    const move = pickBotMove(board);
    if (!move) {
      finish('player');
      render();
      return;
    }
    const before = board;
    board = applyMove(board, move);
    lastMove = move;
    turn = 'player';
    const end = winnerAfter(board, 'player');
    if (end) finish(end);
    else if (becameKing(before, move)) line = 'botKing';
    else line = move.captures.length ? 'botCaptured' : 'botStep';
    render();
  };

  const playerMove = (move: Move) => {
    history.push(board);
    const before = board;
    board = applyMove(board, move);
    lastMove = move;
    selected = null;
    const end = winnerAfter(board, 'bot');
    if (end) {
      finish(end);
    } else {
      turn = 'bot';
      if (becameKing(before, move)) line = 'playerKing';
      else line = move.captures.length ? 'playerCaptured' : 'thinking';
      botTimer = window.setTimeout(botTurn, BOT_DELAY_MS);
    }
    render();
  };

  const clickCell = (row: number, col: number) => {
    if (winner || turn !== 'player') return;
    const legal = getLegalMovesForSide(board, 'player');

    if (selected) {
      const { row: fr, col: fc } = selected;
      const move = legal.find(
        (m) => m.fromRow === fr && m.fromCol === fc && m.toRow === row && m.toCol === col,
      );
      if (move) {
        playerMove(move);
        return;
      }
    }

    if (board[row][col]?.side === 'player') {
      const canMove = legal.some((m) => m.fromRow === row && m.fromCol === col);
      const mustCapture = legal.some((m) => m.captures.length > 0);
      selected = { row, col };
      if (!canMove) line = mustCapture ? 'mustCapture' : 'invalid';
      else if (line === 'mustCapture' || line === 'invalid') line = 'botStep';
    } else {
      line = 'invalid';
    }
    render();
  };

  const undo = () => {
    const previous = history.pop();
    if (!previous) return;
    clearBotTimer();
    board = previous;
    turn = 'player';
    selected = null;
    lastMove = null;
    winner = null;
    line = 'undone';
    render();
  };

  const restart = () => {
    clearBotTimer();
    board = createInitialBoard();
    turn = 'player';
    selected = null;
    lastMove = null;
    winner = null;
    history = [];
    line = 'start';
    render();
  };

  const resign = () => {
    clearBotTimer();
    winner = 'bot';
    selected = null;
    line = 'resigned';
    render();
  };

  const renderBoard = () => {
    const legal = turn === 'player' && !winner ? getLegalMovesForSide(board, 'player') : [];
    const targets = new Set(
      selected
        ? legal
            .filter((m) => m.fromRow === selected!.row && m.fromCol === selected!.col)
            .map((m) => `${m.toRow},${m.toCol}`)
        : [],
    );
    const movable = new Set(legal.map((m) => `${m.fromRow},${m.fromCol}`));
    const lastSquares = new Set(
      lastMove
        ? [`${lastMove.fromRow},${lastMove.fromCol}`, `${lastMove.toRow},${lastMove.toCol}`]
        : [],
    );

    const cells: HTMLElement[] = [];
    for (let r = 0; r < BOARD_SIZE; r++) {
      for (let c = 0; c < BOARD_SIZE; c++) {
        const key = `${r},${c}`;
        const piece = board[r][c];
        const dark = (r + c) % 2 === 1;
        const classes = ['ck-cell', dark ? 'is-dark' : 'is-light'];
        if (selected?.row === r && selected?.col === c) classes.push('is-selected');
        else if (lastSquares.has(key)) classes.push('is-last');
        if (lastMove && lastMove.toRow === r && lastMove.toCol === c) classes.push('is-landed');
        if (targets.has(key)) classes.push('is-target');
        if (movable.has(key) && !selected) classes.push('can-move');

        const label = piece
          ? `${piece.side === 'player' ? 'หมากของคุณ' : 'หมากของ Mochi'}${piece.king ? ' (ฮอส)' : ''}`
          : targets.has(key)
            ? 'ช่องที่เดินได้'
            : '';

        cells.push(
          h(
            'button',
            {
              type: 'button',
              class: classes.join(' '),
              disabled: !dark,
              'aria-label': label || undefined,
              onclick: () => clickCell(r, c),
            },
            piece
              ? h(
                  'span',
                  { class: `ck-piece ck-piece--${piece.side}` },
                  piece.king ? h('span', { class: 'ck-crown' }, '♛') : '',
                )
              : targets.has(key)
                ? h('span', { class: 'ck-dot' })
                : '',
          ),
        );
      }
    }
    return h('div', { class: 'ck-board', role: 'grid' }, ...cells);
  };

  const render = () => {
    const counts = countPieces(board);
    const status = winner
      ? STRINGS.gameOver
      : turn === 'player'
        ? STRINGS.turnPlayer
        : STRINGS.turnBot;

    const header = h(
      'div',
      { class: 'wam-header' },
      h(
        'div',
        {},
        h('h2', { class: 'wam-title' }, STRINGS.title),
        h('p', { class: 'wam-subtitle' }, STRINGS.subtitle),
      ),
      Button(STRINGS.backToGames, exit, { kind: 'ghost' }),
    );

    const playPanel = h(
      'section',
      { class: 'wam-play-panel ck-play' },
      h(
        'div',
        { class: 'wam-panel-top' },
        h('strong', {}, STRINGS.title),
        h(
          'span',
          { class: `ck-turn ck-turn--${winner ? 'over' : turn}`, 'aria-live': 'polite' },
          status,
        ),
      ),
      h('div', { class: 'ck-frame' }, renderBoard()),
      h('p', { class: 'ck-hint' }, STRINGS.boardHint),
    );

    const sidePanel = h(
      'aside',
      { class: 'wam-side-panel ck-side' },
      h('strong', { class: 'ck-side__title' }, STRINGS.statusTitle),
      h(
        'div',
        { class: 'ck-stats' },
        h(
          'div',
          { class: 'ck-stat ck-stat--player' },
          h('span', { class: 'wam-stat-label' }, STRINGS.yourPieces),
          h('strong', {}, STRINGS.yourStat(counts.player, START_PIECES - counts.bot)),
        ),
        h(
          'div',
          { class: 'ck-stat ck-stat--bot' },
          h('span', { class: 'wam-stat-label' }, STRINGS.mochiPieces),
          h('strong', {}, STRINGS.mochiStat(counts.bot, countKings(board, 'bot'))),
        ),
      ),
      h(
        'div',
        { class: 'ck-mochi' },
        h('div', { class: 'ck-mochi__art' }, Mochi(MOOD[line], 96)),
        h('p', { class: 'ck-bubble', 'aria-live': 'polite' }, STRINGS.say[line]),
      ),
      h(
        'div',
        { class: 'ck-actions' },
        Button(STRINGS.undo, undo, { kind: 'ghost', disabled: history.length === 0 }),
        winner
          ? Button(STRINGS.playAgain, restart)
          : Button(STRINGS.restart, restart, { kind: 'secondary' }),
        Button(STRINGS.resign, resign, { kind: 'ghost', disabled: !!winner }),
      ),
      h(
        'div',
        { class: 'ck-rules' },
        h('strong', {}, STRINGS.rulesTitle),
        h('ul', {}, ...STRINGS.rules.map((rule) => h('li', {}, rule))),
      ),
    );

    root.replaceChildren(
      h(
        'div',
        { class: 'wam-screen' },
        header,
        h('div', { class: 'wam-layout ck-layout' }, playPanel, sidePanel),
      ),
    );
  };

  render();
  return () => {
    clearBotTimer();
    root.replaceChildren();
  };
};
