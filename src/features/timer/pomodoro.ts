import type { TimerConfig, TimerPhase } from '../../services';

export interface TimerState {
  config: TimerConfig;
  phase: TimerPhase;
  round: number;
  /** Wall-clock end of the current phase while running, so a late tick never drifts. */
  endsAt: number | null;
  /** Time left while paused. */
  remainingMs: number;
}

export type TimerStep = { kind: 'tick' } | { kind: 'phase'; phase: TimerPhase } | { kind: 'done' };

export interface TimerErrors {
  focusMinutes?: string;
  breakMinutes?: string;
  rounds?: string;
}

const MINUTE = 60_000;

export function validateTimer(c: Pick<TimerConfig, 'focusMinutes' | 'breakMinutes' | 'rounds'>) {
  const errors: TimerErrors = {};
  const minutes = (n: number) => Number.isInteger(n) && n > 0 && n <= 600;
  if (!minutes(c.focusMinutes)) errors.focusMinutes = 'ต้องมากกว่า 0 นาที';
  if (!minutes(c.breakMinutes)) errors.breakMinutes = 'ต้องมากกว่า 0 นาที';
  if (!Number.isInteger(c.rounds) || c.rounds < 1 || c.rounds > 20) errors.rounds = '1–20 รอบ';
  return errors;
}

function phaseMs(config: TimerConfig, phase: TimerPhase): number {
  return (phase === 'focus' ? config.focusMinutes : config.breakMinutes) * MINUTE;
}

export function startTimer(config: TimerConfig, now: number): TimerState {
  const ms = phaseMs(config, 'focus');
  return { config, phase: 'focus', round: 1, endsAt: now + ms, remainingMs: ms };
}

export function remainingMs(s: TimerState, now: number): number {
  return s.endsAt === null ? s.remainingMs : Math.max(0, s.endsAt - now);
}

export function pauseTimer(s: TimerState, now: number): TimerState {
  return s.endsAt === null ? s : { ...s, endsAt: null, remainingMs: remainingMs(s, now) };
}

export function resumeTimer(s: TimerState, now: number): TimerState {
  return s.endsAt !== null ? s : { ...s, endsAt: now + s.remainingMs };
}

function enter(s: TimerState, phase: TimerPhase, round: number, now: number, run: boolean) {
  const ms = phaseMs(s.config, phase);
  return { ...s, phase, round, endsAt: run ? now + ms : null, remainingMs: ms };
}

export function skipBreak(s: TimerState, now: number): TimerState {
  return s.phase === 'break' ? enter(s, 'focus', s.round + 1, now, true) : s;
}

/** Advances the timer to `now`. Returns null when every round is finished. */
export function tickTimer(
  s: TimerState,
  now: number,
): { state: TimerState | null; step: TimerStep } {
  if (s.endsAt === null || now < s.endsAt) return { state: s, step: { kind: 'tick' } };
  if (s.phase === 'focus') {
    if (s.round >= s.config.rounds) return { state: null, step: { kind: 'done' } };
    return {
      state: enter(s, 'break', s.round, s.endsAt, s.config.autoBreak),
      step: { kind: 'phase', phase: 'break' },
    };
  }
  return {
    state: enter(s, 'focus', s.round + 1, s.endsAt, true),
    step: { kind: 'phase', phase: 'focus' },
  };
}
