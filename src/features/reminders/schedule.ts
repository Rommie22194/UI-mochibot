import type { Reminder, ReminderPreset, Weekday } from '../../services';

export const PRESETS: readonly {
  id: Exclude<ReminderPreset, 'custom'>;
  label: string;
  title: string;
}[] = [
  { id: 'rest-eyes', label: 'พักสายตา', title: 'พักสายตาสักหน่อยนะ' },
  { id: 'homework', label: 'ทำการบ้าน', title: 'ได้เวลาทำการบ้านแล้วนะ!' },
  { id: 'break', label: 'พักเบรก', title: 'ลุกไปพักเบรกกันเถอะ' },
  { id: 'off-work', label: 'เลิกงาน', title: 'ได้เวลาเลิกงานแล้ว พักผ่อนได้นะ!' },
  { id: 'drink-water', label: 'ดื่มน้ำ', title: 'อย่าลืมดื่มน้ำนะ!' },
  { id: 'medicine', label: 'ทานยา', title: 'ได้เวลาทานยาแล้วนะ' },
];

/** Display order Monday first, as on board 03. */
export const WEEKDAYS: readonly { day: Weekday; short: string }[] = [
  { day: 1, short: 'จ' },
  { day: 2, short: 'อ' },
  { day: 3, short: 'พ' },
  { day: 4, short: 'พฤ' },
  { day: 5, short: 'ศ' },
  { day: 6, short: 'ส' },
  { day: 0, short: 'อา' },
];

export interface ReminderDraft {
  title: string;
  time: string;
  date: string;
  days: Weekday[];
}

export interface DraftErrors {
  title?: string;
  time?: string;
}

const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;

export function toDateKey(d: Date): string {
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

function at(dateKey: string, time: string): Date {
  const [y, m, d] = dateKey.split('-').map(Number);
  const [hh, mm] = time.split(':').map(Number);
  return new Date(y, m - 1, d, hh, mm, 0, 0);
}

export function validateDraft(draft: ReminderDraft, now: Date): DraftErrors {
  const errors: DraftErrors = {};
  if (!draft.title.trim()) errors.title = 'กรุณาระบุหัวข้อ';
  if (!TIME.test(draft.time)) errors.time = 'กรุณาเลือกเวลา';
  else if (draft.days.length === 0 && at(draft.date || toDateKey(now), draft.time) <= now)
    errors.time = 'เวลานี้ผ่านไปแล้ว';
  return errors;
}

/** True when the reminder has an occurrence in the window (from, to]. */
export function dueBetween(reminder: Reminder, from: Date, to: Date): boolean {
  if (!reminder.enabled || !TIME.test(reminder.time)) return false;
  if (reminder.days.length === 0) {
    if (!reminder.date) return false;
    const t = at(reminder.date, reminder.time);
    return t > from && t <= to;
  }
  const day = new Date(from.getFullYear(), from.getMonth(), from.getDate());
  for (; day <= to; day.setDate(day.getDate() + 1)) {
    if (!reminder.days.includes(day.getDay() as Weekday)) continue;
    const t = at(toDateKey(day), reminder.time);
    if (t > from && t <= to) return true;
  }
  return false;
}

export function describeSchedule(reminder: Pick<Reminder, 'time' | 'days' | 'date'>): string {
  const days = [...reminder.days].sort();
  const key = days.join(',');
  let when: string;
  if (days.length === 0) {
    when = reminder.date
      ? `ครั้งเดียว ${at(reminder.date, reminder.time).toLocaleDateString('th-TH', { day: 'numeric', month: 'short' })}`
      : 'ครั้งเดียว';
  } else if (days.length === 7) when = 'ทุกวัน';
  else if (key === '1,2,3,4,5') when = 'จ–ศ';
  else if (key === '0,6') when = 'ส–อา';
  else
    when = WEEKDAYS.filter((w) => days.includes(w.day))
      .map((w) => w.short)
      .join(' ');
  return `${reminder.time} · ${when}`;
}
