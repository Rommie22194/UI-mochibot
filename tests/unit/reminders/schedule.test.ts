import { describe, expect, it } from 'vitest';
import type { Reminder } from '../../../src/services';
import {
  describeSchedule,
  dueBetween,
  validateDraft,
} from '../../../src/features/reminders/schedule';

// Sunday 27 Dec 2026, 10:00 local time.
const NOW = new Date(2026, 11, 27, 10, 0, 0);

const reminder = (over: Partial<Reminder>): Reminder => ({
  id: 'r',
  title: 'ดื่มน้ำ',
  preset: 'drink-water',
  time: '10:30',
  days: [],
  date: '2026-12-27',
  sound: true,
  enabled: true,
  ...over,
});

const plus = (d: Date, ms: number) => new Date(d.getTime() + ms);

describe('validateDraft', () => {
  const ok = { title: 'ดื่มน้ำ', time: '10:30', date: '2026-12-27', days: [] };

  it('accepts a future one-off reminder', () => {
    expect(validateDraft(ok, NOW)).toEqual({});
  });

  it('rejects an empty title', () => {
    expect(validateDraft({ ...ok, title: '   ' }, NOW).title).toBeDefined();
  });

  it('rejects a missing time', () => {
    expect(validateDraft({ ...ok, time: '' }, NOW).time).toBe('กรุณาเลือกเวลา');
  });

  it('rejects a one-off time in the past', () => {
    expect(validateDraft({ ...ok, time: '09:59' }, NOW).time).toBe('เวลานี้ผ่านไปแล้ว');
  });

  it('allows a past time of day when the reminder repeats', () => {
    expect(validateDraft({ ...ok, time: '09:00', days: [1, 2] }, NOW)).toEqual({});
  });
});

describe('dueBetween', () => {
  it('fires a one-off reminder once its minute arrives', () => {
    const r = reminder({});
    const due = new Date(2026, 11, 27, 10, 30, 0);
    expect(dueBetween(r, plus(due, -1000), due)).toBe(true);
    expect(dueBetween(r, due, plus(due, 1000))).toBe(false);
  });

  it('fires a late check once when ticks were delayed', () => {
    const due = new Date(2026, 11, 27, 10, 30, 0);
    expect(dueBetween(reminder({}), plus(due, -60_000), plus(due, 45_000))).toBe(true);
  });

  it('fires a repeating reminder only on its days', () => {
    const sat = new Date(2026, 11, 26, 8, 0, 0);
    const r = reminder({ time: '08:00', days: [6], date: null });
    expect(dueBetween(r, plus(sat, -1000), sat)).toBe(true);
    const sun = new Date(2026, 11, 27, 8, 0, 0);
    expect(dueBetween(r, plus(sun, -1000), sun)).toBe(false);
  });

  it('never fires a disabled reminder', () => {
    const due = new Date(2026, 11, 27, 10, 30, 0);
    expect(dueBetween(reminder({ enabled: false }), plus(due, -1000), due)).toBe(false);
  });
});

describe('describeSchedule', () => {
  it('names common day sets', () => {
    expect(describeSchedule({ time: '18:00', days: [1, 2, 3, 4, 5], date: null })).toBe(
      '18:00 · จ–ศ',
    );
    expect(describeSchedule({ time: '08:00', days: [0, 1, 2, 3, 4, 5, 6], date: null })).toBe(
      '08:00 · ทุกวัน',
    );
    expect(describeSchedule({ time: '09:00', days: [1, 3], date: null })).toBe('09:00 · จ พ');
  });
});
