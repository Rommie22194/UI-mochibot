import { describe, expect, it } from 'vitest';
import type { TimerConfig } from '../../../src/services';
import {
  pauseTimer,
  remainingMs,
  resumeTimer,
  skipBreak,
  startTimer,
  tickTimer,
  validateTimer,
} from '../../../src/features/timer/pomodoro';

const MIN = 60_000;
const config: TimerConfig = {
  focusMinutes: 25,
  breakMinutes: 5,
  rounds: 2,
  label: 'อ่านหนังสือ',
  autoBreak: true,
  sound: true,
  showPopup: true,
};

describe('validateTimer', () => {
  it('rejects zero and negative minutes', () => {
    const e = validateTimer({ focusMinutes: 0, breakMinutes: -5, rounds: 4 });
    expect(e.focusMinutes).toBeDefined();
    expect(e.breakMinutes).toBeDefined();
    expect(e.rounds).toBeUndefined();
  });

  it('accepts a normal setup', () => {
    expect(validateTimer(config)).toEqual({});
  });
});

describe('pomodoro', () => {
  it('goes focus → break → focus → done', () => {
    let s = startTimer(config, 0);
    expect(tickTimer(s, 10 * MIN).step).toEqual({ kind: 'tick' });

    let r = tickTimer(s, 25 * MIN);
    expect(r.step).toEqual({ kind: 'phase', phase: 'break' });
    s = r.state!;
    expect(s.round).toBe(1);
    expect(remainingMs(s, 25 * MIN)).toBe(5 * MIN);

    r = tickTimer(s, 30 * MIN);
    expect(r.step).toEqual({ kind: 'phase', phase: 'focus' });
    s = r.state!;
    expect(s.round).toBe(2);

    r = tickTimer(s, 55 * MIN);
    expect(r).toEqual({ state: null, step: { kind: 'done' } });
  });

  it('counts the next phase from when the last one ended, not from a late tick', () => {
    const r = tickTimer(startTimer(config, 0), 25 * MIN + 3000);
    expect(remainingMs(r.state!, 25 * MIN + 3000)).toBe(5 * MIN - 3000);
  });

  it('holds the break at its start when auto break is off', () => {
    const s = tickTimer(startTimer({ ...config, autoBreak: false }, 0), 25 * MIN).state!;
    expect(remainingMs(s, 40 * MIN)).toBe(5 * MIN);
  });

  it('stops the clock while paused', () => {
    const paused = pauseTimer(startTimer(config, 0), 10 * MIN);
    expect(remainingMs(paused, 20 * MIN)).toBe(15 * MIN);
    expect(remainingMs(resumeTimer(paused, 20 * MIN), 21 * MIN)).toBe(14 * MIN);
  });

  it('skips the break into the next round', () => {
    const brk = tickTimer(startTimer(config, 0), 25 * MIN).state!;
    const s = skipBreak(brk, 26 * MIN);
    expect(s.phase).toBe('focus');
    expect(s.round).toBe(2);
    expect(remainingMs(s, 26 * MIN)).toBe(25 * MIN);
  });
});
