import { beforeEach, describe, expect, it } from 'vitest';
import { DEFAULTS, read, write } from '../../../src/services/store';

describe('store', () => {
  beforeEach(() => localStorage.clear());

  it('returns the default app list before anything is saved', () => {
    expect(read('apps').map((a) => a.name)).toEqual(['Netflix', 'YouTube']);
  });

  it('keeps what was written', () => {
    const timer = { ...DEFAULTS.timer, focusMinutes: 50, breakMinutes: 10, rounds: 2 };
    write('timer', timer);
    expect(read('timer')).toEqual(timer);
  });

  it('does not let callers mutate the defaults', () => {
    read('apps').push({
      id: 'x',
      name: 'X',
      kind: 'web',
      target: 'https://x.test',
      builtIn: false,
    });
    expect(DEFAULTS.apps).toHaveLength(2);
  });

  it('falls back to defaults when saved data is corrupt', () => {
    localStorage.setItem('mochibot:timer', '{oops');
    expect(read('timer')).toEqual(DEFAULTS.timer);
  });
});
