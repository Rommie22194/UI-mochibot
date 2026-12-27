import { demo, emit, read, write } from '../../services';
import { dueBetween } from './schedule';

/** Checks reminders every second and sends `reminder:due`. Runs in the reminders window. */
export function startReminderEngine(): () => void {
  let last = new Date();
  const id = window.setInterval(() => {
    const now = new Date();
    const reminders = read('reminders');
    const sound = read('settings').sound.enabled && !demo.get().deviceMuted;
    let changed = false;
    for (const reminder of reminders) {
      if (!dueBetween(reminder, last, now)) continue;
      void emit('reminder:due', { reminder, muted: !(sound && reminder.sound) });
      if (reminder.days.length === 0) {
        reminder.enabled = false;
        changed = true;
      }
    }
    if (changed) write('reminders', reminders);
    last = now;
  }, 1000);
  return () => window.clearInterval(id);
}
