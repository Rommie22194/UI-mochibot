import { Button, h } from '../../../components';
import type { MountGame } from '../registry';
import {
  checkEmojiGuess,
  EMOJI_GUESS_ERROR_STATES,
  EMOJI_PUZZLES,
  type EmojiGuessErrorState,
} from './puzzles';
import { STRINGS } from './strings';

const MAX_ATTEMPTS = 3;

export const mount: MountGame = (root, exit) => {
  let puzzleIndex = 0;
  let attemptsLeft = MAX_ATTEMPTS;
  let status: 'playing' | 'won' | 'lost' = 'playing';
  let feedback = '';
  let inputValue = '';
  let errorState: EmojiGuessErrorState = 'NONE';

  const currentPuzzle = () => EMOJI_PUZZLES[puzzleIndex];

  const handleSubmit = () => {
    if (status !== 'playing') return;
    if (!inputValue.trim()) {
      errorState = 'INVALID_INPUT';
      render();
      return;
    }

    errorState = 'NONE';
    const puzzle = currentPuzzle();
    if (!puzzle) {
      errorState = 'EMPTY_PUZZLE_BANK';
      render();
      return;
    }

    if (checkEmojiGuess(puzzle, inputValue)) {
      status = 'won';
      feedback = STRINGS.correctTitle;
    } else {
      attemptsLeft -= 1;
      if (attemptsLeft <= 0) {
        status = 'lost';
        feedback = STRINGS.outOfAttemptsTitle;
      } else {
        feedback = STRINGS.wrongTryAgain;
      }
    }
    render();
  };

  const handleNext = () => {
    puzzleIndex = (puzzleIndex + 1) % EMOJI_PUZZLES.length;
    attemptsLeft = MAX_ATTEMPTS;
    status = 'playing';
    feedback = '';
    inputValue = '';
    errorState = 'NONE';
    render();
  };

  const setErrorDemo = (next: EmojiGuessErrorState) => {
    errorState = next;
    render();
  };

  const render = () => {
    const puzzle = currentPuzzle();
    const minBtnStyle = 'min-width: 40px; min-height: 40px;';

    const header = h(
      'div',
      {
        style:
          'display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:12px;',
      },
      h('h2', { style: 'margin:0;' }, STRINGS.title),
      Button(STRINGS.backToGames, exit, { kind: 'ghost' }),
    );

    const errorBanner =
      errorState !== 'NONE'
        ? h(
            'div',
            {
              role: 'alert',
              style:
                'padding:10px 12px;border-radius:8px;background:#fef2f2;color:#b91c1c;margin-bottom:12px;',
            },
            STRINGS.errors[errorState],
          )
        : '';

    let body: HTMLElement;
    if (errorState === 'EMPTY_PUZZLE_BANK' || !puzzle) {
      body = h('div', { style: 'padding:16px 0;' }, STRINGS.errors.EMPTY_PUZZLE_BANK);
    } else if (status === 'won' || status === 'lost') {
      body = h(
        'div',
        { style: 'display:flex;flex-direction:column;gap:10px;padding:12px 0;' },
        h('div', { style: 'font-size:2rem;letter-spacing:6px;' }, puzzle.emojis.join(' ')),
        h('strong', {}, feedback),
        h('div', {}, STRINGS.answerLabel(puzzle.answer)),
        h(
          'div',
          { style: `display:flex;gap:8px;${minBtnStyle}` },
          Button(STRINGS.nextPuzzle, handleNext),
        ),
      );
    } else {
      const input = h('input', {
        type: 'text',
        value: inputValue,
        placeholder: STRINGS.inputPlaceholder,
        style: 'min-height:40px;padding:0 12px;border-radius:8px;border:1px solid #cbd5e1;flex:1;',
        oninput: (e: Event) => {
          inputValue = (e.target as HTMLInputElement).value;
        },
        onkeydown: (e: Event) => {
          const ke = e as KeyboardEvent;
          if (ke.key === 'Enter') handleSubmit();
        },
      });

      body = h(
        'div',
        { style: 'display:flex;flex-direction:column;gap:10px;' },
        h(
          'div',
          { style: 'font-size:2.2rem;letter-spacing:8px;text-align:center;' },
          puzzle.emojis.join(' '),
        ),
        h('div', { style: 'text-align:center;color:#475569;' }, STRINGS.hintLabel(puzzle.hint)),
        h(
          'div',
          { style: 'text-align:center;font-weight:600;' },
          STRINGS.attemptsLeft(attemptsLeft, MAX_ATTEMPTS),
        ),
        feedback ? h('div', { style: 'color:#c2410c;text-align:center;' }, feedback) : '',
        h(
          'div',
          { style: 'display:flex;gap:8px;align-items:center;' },
          input,
          Button(STRINGS.submit, handleSubmit),
        ),
      );
    }

    const demoPanel = h(
      'details',
      { style: 'margin-top:16px;padding-top:12px;border-top:1px dashed #cbd5e1;' },
      h(
        'summary',
        { style: 'cursor:pointer;min-height:40px;display:flex;align-items:center;' },
        STRINGS.demoPanelTitle,
      ),
      h(
        'div',
        { style: 'display:flex;flex-wrap:wrap;gap:6px;margin-top:8px;' },
        Button(STRINGS.clearError, () => setErrorDemo('NONE'), { kind: 'ghost' }),
        ...EMOJI_GUESS_ERROR_STATES.map((state) =>
          Button(state, () => setErrorDemo(state), { kind: 'ghost' }),
        ),
      ),
    );

    root.replaceChildren(
      h(
        'div',
        { style: 'padding:16px;max-width:480px;margin:0 auto;' },
        header,
        errorBanner,
        body,
        demoPanel,
      ),
    );
  };

  render();
  return () => root.replaceChildren();
};
