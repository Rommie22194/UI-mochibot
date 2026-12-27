import { Button, h } from '../../../components';
import { Mochi } from '../../../character';
import type { MountGame } from '../registry';
import { HOLE_COUNT, nextMoleIndex, ROUND_SECONDS, scoreHit } from './rules';

export const mount: MountGame = (root, exit) => {
  let score = 0;
  let secondsLeft = ROUND_SECONDS;
  let activeHole = Math.floor(Math.random() * HOLE_COUNT);
  let status: 'playing' | 'finished' = 'playing';
  let tickTimer: ReturnType<typeof setInterval> | undefined;
  let moleTimer: ReturnType<typeof setInterval> | undefined;
  let feedback = '';
  let feedbackTimer: ReturnType<typeof setTimeout> | undefined;

  const stopTimers = () => {
    if (tickTimer) clearInterval(tickTimer);
    if (moleTimer) clearInterval(moleTimer);
    if (feedbackTimer) clearTimeout(feedbackTimer);
    tickTimer = undefined;
    moleTimer = undefined;
    feedbackTimer = undefined;
  };

  const finish = () => {
    if (status === 'finished') return;
    status = 'finished';
    secondsLeft = 0;
    stopTimers();
    render();
  };

  const hit = (hole: number) => {
    if (status !== 'playing' || hole !== activeHole) return;
    // Every successful hit scores, including repeated hits on the same mole.
    score = scoreHit(score, hole, activeHole);
    feedback = '+1';
    if (feedbackTimer) clearTimeout(feedbackTimer);
    feedbackTimer = setTimeout(() => {
      feedback = '';
      if (status === 'playing') render();
    }, 450);
    render();
  };

  const startTimers = () => {
    tickTimer = setInterval(() => {
      if (status !== 'playing') return;
      secondsLeft -= 1;
      if (secondsLeft <= 0) finish();
      else render();
    }, 1000);

    moleTimer = setInterval(() => {
      if (status !== 'playing') return;
      activeHole = nextMoleIndex(activeHole);
      render();
    }, 850);
  };

  const restart = () => {
    stopTimers();
    score = 0;
    secondsLeft = ROUND_SECONDS;
    activeHole = Math.floor(Math.random() * HOLE_COUNT);
    status = 'playing';
    feedback = '';
    render();
    startTimers();
  };

  const renderHeader = () =>
    h(
      'div',
      { class: 'wam-header' },
      h(
        'div',
        {},
        h('p', { class: 'wam-eyebrow' }, 'MOCHIBOT MINI GAME · 08A'),
        h('h2', { class: 'wam-title' }, 'ตีตุ่นกันเถอะ!'),
        h('p', { class: 'wam-subtitle' }, 'แตะ Mochi ให้ไว เก็บคะแนนให้ได้มากที่สุด'),
      ),
      Button('← เกมทั้งหมด', exit, { kind: 'ghost' }),
    );

  const render = () => {
    if (status === 'finished') {
      root.replaceChildren(
        h(
          'section',
          { class: 'wam-screen wam-result', 'aria-live': 'polite' },
          h('div', { class: 'wam-result-mochi', 'aria-hidden': 'true' }, Mochi('happy', 112)),
          h('p', { class: 'wam-eyebrow' }, 'TIME IS UP!'),
          h('h2', { class: 'wam-title' }, 'หมดเวลาแล้ว!'),
          h('p', { class: 'wam-result-caption' }, 'วันนี้ Mochi สนุกมากเลย'),
          h(
            'div',
            { class: 'wam-final-score' },
            h('span', {}, 'คะแนนที่ทำได้'),
            h('strong', {}, String(score)),
          ),
          h(
            'div',
            { class: 'wam-actions' },
            Button('เล่นอีกครั้ง', restart),
            Button('กลับหน้ารวมเกม', exit, { kind: 'ghost' }),
          ),
        ),
      );
      return;
    }

    const board = h(
      'div',
      { class: 'wam-board', role: 'group', 'aria-label': 'กระดานตีตุ่น 3 คูณ 3' },
      ...Array.from({ length: HOLE_COUNT }, (_, index) => {
        const isActive = index === activeHole;
        const button = h(
          'button',
          {
            type: 'button',
            class: `wam-hole${isActive ? ' is-active' : ''}`,
            'aria-label': isActive ? `ตี Mochi ช่องที่ ${index + 1}` : `ช่องที่ ${index + 1} ว่าง`,
            'aria-pressed': isActive ? 'true' : 'false',
            onclick: () => hit(index),
          },
          h('span', { class: 'wam-hole-shadow', 'aria-hidden': 'true' }),
          isActive
            ? h('span', { class: 'wam-mole', 'aria-hidden': 'true' }, Mochi('cheer', 68))
            : '',
        );
        return button;
      }),
    );

    const timerPercent = (secondsLeft / ROUND_SECONDS) * 100;
    root.replaceChildren(
      h(
        'section',
        { class: 'wam-screen' },
        renderHeader(),
        h(
          'div',
          { class: 'wam-layout' },
          h(
            'div',
            { class: 'wam-play-panel' },
            h(
              'div',
              { class: 'wam-panel-top' },
              h('span', { class: 'wam-live-dot' }, '● กำลังเล่น'),
              h('span', { class: 'wam-instruction' }, 'แตะตัว Mochi เพื่อรับ +1 คะแนน'),
            ),
            board,
            h('div', { class: 'wam-feedback', 'aria-live': 'polite' }, feedback || 'สู้ ๆ นะ!'),
          ),
          h(
            'aside',
            { class: 'wam-side-panel' },
            h(
              'div',
              { class: 'wam-stat-card wam-score-card' },
              h('span', { class: 'wam-stat-label' }, 'คะแนนของคุณ'),
              h('strong', { class: 'wam-score', 'aria-live': 'polite' }, String(score)),
              h('span', { class: 'wam-stat-note' }, '⭐ ทุกครั้งที่ตีโดน +1'),
            ),
            h(
              'div',
              { class: 'wam-stat-card wam-time-card' },
              h('span', { class: 'wam-stat-label' }, 'เวลาที่เหลือ'),
              h('strong', { class: 'wam-time' }, `${String(secondsLeft).padStart(2, '0')}s`),
              h(
                'div',
                {
                  class: 'wam-progress',
                  role: 'progressbar',
                  'aria-valuemin': '0',
                  'aria-valuemax': String(ROUND_SECONDS),
                  'aria-valuenow': String(secondsLeft),
                },
                h('span', { style: `width:${timerPercent}%` }),
              ),
            ),
            h(
              'div',
              { class: 'wam-tip-card' },
              h('span', { class: 'wam-tip-mochi', 'aria-hidden': 'true' }, Mochi('idle', 44)),
              h('strong', {}, 'ทิปจาก Mochi'),
              h('p', {}, 'ตุ่นจะย้ายช่องไปเรื่อย ๆ แตะให้ทันนะ!'),
            ),
          ),
        ),
      ),
    );
  };

  render();
  startTimers();
  return () => {
    status = 'finished';
    stopTimers();
    root.replaceChildren();
  };
};
