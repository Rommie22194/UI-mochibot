import { emit, on, type TimerConfig, type TimerStatus } from '../../services';
import {
  pauseTimer,
  remainingMs,
  resumeTimer,
  skipBreak,
  startTimer,
  tickTimer,
  type TimerState,
} from './pomodoro';

export interface TimerEngine {
  start(config: TimerConfig): void;
  stop(): void;
  status(): TimerStatus | null;
}

function toStatus(s: TimerState, now: number): TimerStatus {
  const total = (s.phase === 'focus' ? s.config.focusMinutes : s.config.breakMinutes) * 60;
  return {
    phase: s.phase,
    round: s.round,
    rounds: s.config.rounds,
    label: s.config.label,
    secondsLeft: Math.ceil(remainingMs(s, now) / 1000),
    totalSeconds: total,
    breakMinutes: s.config.breakMinutes,
    paused: s.endsAt === null,
    sound: s.config.sound,
    showPopup: s.config.showPopup,
  };
}

/**
 * Runs the Pomodoro timer and broadcasts `timer:*` events. Runs in the reminders window;
 * the popup controls it through `timer:control`. `onChange` fires after every update.
 */
export function createTimerEngine(onChange: (status: TimerStatus | null) => void): TimerEngine {
  let state: TimerState | null = null;

  const publish = (kind: 'timer:tick' | 'timer:phase') => {
    const status = state && toStatus(state, Date.now());
    if (status) void emit(kind, status);
    onChange(status);
  };

  const stopped = () => {
    void emit('timer:stopped', {});
    onChange(null);
  };

  window.setInterval(() => {
    if (!state) return;
    const { state: next, step } = tickTimer(state, Date.now());
    const finished = state;
    state = next;
    if (step.kind === 'done') {
      void emit('timer:done', {
        rounds: finished.config.rounds,
        label: finished.config.label,
        sound: finished.config.sound,
      });
      onChange(null);
    } else publish(step.kind === 'phase' ? 'timer:phase' : 'timer:tick');
  }, 1000);

  void on('timer:control', ({ action }) => {
    if (!state) return;
    const now = Date.now();
    if (action === 'stop') state = null;
    else if (action === 'pause') state = pauseTimer(state, now);
    else if (action === 'resume') state = resumeTimer(state, now);
    else state = skipBreak(state, now);
    if (state) publish(action === 'skip-break' ? 'timer:phase' : 'timer:tick');
    else stopped();
  });

  return {
    start(config) {
      state = startTimer(config, Date.now());
      publish('timer:phase');
    },
    stop() {
      state = null;
      stopped();
    },
    status: () => state && toStatus(state, Date.now()),
  };
}
