import './reminders.css';
import { h, Segmented, WindowFrame } from '../../components';
import { startReminderEngine } from '../../features/reminders/engine';
import { createTimerEngine } from '../../features/timer/engine';
import { boot } from '../../services';
import { NotifyTab } from './notifyTab';
import { TimerTab } from './timerTab';

const root = boot();

// This window loads hidden at startup and never closes (✕ only hides it), so the reminder
// checks and the Pomodoro timer live here and keep running while it is out of sight.
startReminderEngine();
const timer = TimerTab(createTimerEngine((status) => timer.onStatus(status)));
const notify = NotifyTab();

const body = h('div', { class: 'reminders' });
const show = (tab: 'notify' | 'timer') =>
  body.replaceChildren(tabs, tab === 'notify' ? notify : timer.root);
const tabs = Segmented(
  [
    { value: 'notify', label: 'แจ้งเตือนตามเวลา' },
    { value: 'timer', label: 'จับเวลา (Pomodoro)' },
  ] as const,
  'notify',
  show,
);
show('notify');

root.append(WindowFrame('reminders', 'แจ้งเตือน & จับเวลา', body));
