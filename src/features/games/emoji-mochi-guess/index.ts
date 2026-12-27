import { Button, h } from '../../../components';
import type { MountGame } from '../registry';
import { findMochiGuess, MOCHI_GUESS_TABLE, type MochiGuessEntry } from './guesses';
import { STRINGS } from './strings';

const EMOJI_POOL = ['🍜', '🌙', '🎮', '🔥', '📚', '💤', '☕', '💻', '🌧️', '🏠', '🧋', '🎉'];

export const mount: MountGame = (root, exit) => {
  let selected: string[] = ['🍜', '🌙'];
  let currentGuess: MochiGuessEntry | null = null;
  let feedback = '';
  let errorMsg = '';
  let score = 0;
  let rounds = 1;
  let waitingConfirm = false;

  const toggleEmoji = (emoji: string) => {
    errorMsg = '';
    feedback = '';
    waitingConfirm = false;
    currentGuess = null;

    if (selected.includes(emoji)) {
      selected = selected.filter((item) => item !== emoji);
    } else if (selected.length < 4) {
      selected = [...selected, emoji];
    }
    render();
  };

  const askMochi = () => {
    if (selected.length === 0) {
      errorMsg = STRINGS.emptySelection;
      render();
      return;
    }
    errorMsg = '';
    feedback = '';
    currentGuess = findMochiGuess(selected);
    waitingConfirm = true;
    render();
  };

  const confirmResult = (isCorrect: boolean) => {
    if (!waitingConfirm) return;
    if (isCorrect) {
      score += 1;
      feedback = STRINGS.feedbackCorrect;
    } else {
      feedback = STRINGS.feedbackWrong;
    }
    waitingConfirm = false;
    render();
  };

  const nextRound = () => {
    rounds += 1;
    const preset = MOCHI_GUESS_TABLE[(rounds - 1) % MOCHI_GUESS_TABLE.length];
    selected = [...preset.emojis];
    currentGuess = null;
    feedback = '';
    errorMsg = '';
    waitingConfirm = false;
    render();
  };

  const render = () => {
    const header = h(
      'div',
      {
        style:
          'display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:12px;',
      },
      h(
        'div',
        {},
        h('h2', { style: 'margin:0;' }, STRINGS.title),
        h('small', {}, STRINGS.scoreLabel(score, rounds)),
      ),
      Button(STRINGS.backToGames, exit, { kind: 'ghost' }),
    );

    const picker = h(
      'div',
      { style: 'display:flex;flex-wrap:wrap;gap:6px;margin:10px 0;' },
      ...EMOJI_POOL.map((emoji) => {
        const active = selected.includes(emoji);
        return h(
          'button',
          {
            type: 'button',
            style: `min-width:44px;min-height:44px;font-size:1.25rem;border-radius:8px;cursor:pointer;border:1px solid ${active ? '#2563eb' : '#cbd5e1'};background:${active ? '#eff6ff' : '#fff'};`,
            onclick: () => toggleEmoji(emoji),
          },
          emoji,
        );
      }),
    );

    const selectedBar = h(
      'div',
      {
        style:
          'padding:10px;border-radius:8px;background:#f8fafc;font-size:1.5rem;min-height:48px;display:flex;align-items:center;gap:8px;',
      },
      selected.length > 0 ? selected.join(' ') : '—',
    );

    const actionRow = h(
      'div',
      { style: 'display:flex;flex-wrap:wrap;gap:8px;margin-top:10px;' },
      Button(STRINGS.guessButton, askMochi),
      Button(STRINGS.nextRound, nextRound, { kind: 'ghost' }),
    );

    const guessBox = currentGuess
      ? h(
          'div',
          {
            style:
              'margin-top:12px;padding:12px;border-radius:10px;border:1px solid #e2e8f0;display:flex;flex-direction:column;gap:8px;',
          },
          h(
            'div',
            {},
            `${STRINGS.moodLabels[currentGuess.mood]} · ${STRINGS.mochiGuessLabel(currentGuess.guess)}`,
          ),
          waitingConfirm
            ? h(
                'div',
                { style: 'display:flex;gap:8px;' },
                Button(STRINGS.correctButton, () => confirmResult(true)),
                Button(STRINGS.wrongButton, () => confirmResult(false), { kind: 'ghost' }),
              )
            : '',
        )
      : '';

    const messageBox =
      errorMsg || feedback
        ? h(
            'div',
            { style: `margin-top:10px;color:${errorMsg ? '#b91c1c' : '#0f766e'};font-weight:600;` },
            errorMsg || feedback,
          )
        : '';

    root.replaceChildren(
      h(
        'div',
        { style: 'padding:16px;max-width:480px;margin:0 auto;' },
        header,
        h('div', {}, STRINGS.prompt),
        picker,
        selectedBar,
        actionRow,
        guessBox,
        messageBox,
      ),
    );
  };

  render();
  return () => root.replaceChildren();
};
