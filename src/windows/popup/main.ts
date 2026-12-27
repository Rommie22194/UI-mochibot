import './popup.css';
import { Button, h, PopupCard } from '../../components';
import { Mochi } from '../../character';
import { PRESET_ACCENT } from '../../features/reminders/presetStyle';
import {
  boot,
  emit,
  inTauri,
  makeDraggable,
  on,
  playSound,
  read,
  type Reminder,
  type TimerStatus,
} from '../../services';

const root = boot({ transparent: true });

type Due = { reminder: Reminder; muted: boolean };

let queue: Due[] = [];
let done: { rounds: number; label: string } | null = null;
let timer: TimerStatus | null = null;
/** The user hid the timer card; it comes back at the next phase change. */
let timerHidden = false;

let shown = false;

/** Shows the window in the bottom-right corner above the taskbar, or hides it. */
async function setVisible(visible: boolean) {
  if (!inTauri || visible === shown) return;
  shown = visible;
  const { getCurrentWindow, currentMonitor, primaryMonitor, PhysicalPosition } =
    await import('@tauri-apps/api/window');
  const win = getCurrentWindow();
  if (!visible) return win.hide();
  const monitor = (await currentMonitor()) ?? (await primaryMonitor());
  if (monitor) {
    const size = await win.outerSize();
    const { position, size: area } = monitor.workArea;
    const margin = Math.round(24 * monitor.scaleFactor);
    await win.setPosition(
      new PhysicalPosition(
        position.x + area.width - size.width - margin,
        position.y + area.height - size.height - margin,
      ),
    );
  }
  await win.show();
}

function sound(enabled: boolean) {
  if (enabled) playSound(read('settings').sound.tone, read('settings').sound.volume);
}

function ring(status: TimerStatus): SVGSVGElement {
  const r = 46;
  const c = 2 * Math.PI * r;
  const frac = status.totalSeconds ? status.secondsLeft / status.totalSeconds : 0;
  const color = status.phase === 'focus' ? 'var(--c-pink)' : 'var(--c-mint)';
  const track = status.phase === 'focus' ? 'var(--c-pink-l)' : 'var(--c-mint-l)';
  const m = Math.floor(status.secondsLeft / 60);
  const s = String(status.secondsLeft % 60).padStart(2, '0');
  const el = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  el.setAttribute('viewBox', '0 0 120 120');
  el.setAttribute('class', 'ring');
  el.setAttribute('role', 'img');
  el.setAttribute('aria-label', `เหลือ ${m} นาที ${s} วินาที`);
  el.innerHTML = `
    <circle cx="60" cy="60" r="${r}" fill="none" stroke="${track}" stroke-width="12"/>
    <circle cx="60" cy="60" r="${r}" fill="none" stroke="${color}" stroke-width="12"
      stroke-linecap="round" stroke-dasharray="${c}" stroke-dashoffset="${c * (1 - frac)}"
      transform="rotate(-90 60 60)"/>
    <text x="60" y="66" text-anchor="middle" class="ring__time">${String(m).padStart(2, '0')}:${s}</text>
    <text x="60" y="84" text-anchor="middle" class="ring__sub">${status.phase === 'focus' ? 'โฟกัส' : 'ช่วงพัก'}</text>`;
  return el;
}

function TimerCard(status: TimerStatus): HTMLElement {
  const focus = status.phase === 'focus';
  const waiting = !focus && status.paused && status.secondsLeft === status.totalSeconds;
  const minutesLeft = Math.ceil(status.secondsLeft / 60);
  const lastRound = status.round >= status.rounds;
  const control = (action: 'pause' | 'resume' | 'stop' | 'skip-break') =>
    void emit('timer:control', { action });

  const kicker = focus
    ? `${status.label} · รอบ ${status.round}/${status.rounds}`
    : waiting
      ? 'ช่วงพัก · กดเริ่มเมื่อพร้อม'
      : 'ช่วงพัก · เริ่มอัตโนมัติ';
  const title = focus
    ? status.paused
      ? 'หยุดไว้ก่อนนะ'
      : 'กำลังโฟกัสอยู่นะ'
    : `ครบรอบที่ ${status.round} แล้ว!`;
  const sub = focus
    ? lastRound
      ? `อีก ${minutesLeft} นาทีก็ครบทุกรอบแล้ว`
      : `อีก ${minutesLeft} นาทีได้พัก ${status.breakMinutes} นาที`
    : `ได้เวลาพัก ${status.breakMinutes} นาทีนะ`;

  const actions = focus
    ? [
        Button(
          status.paused ? 'ทำต่อ' : 'หยุดชั่วคราว',
          () => control(status.paused ? 'resume' : 'pause'),
          { kind: 'secondary' },
        ),
        Button('หยุด', () => control('stop'), { kind: 'ghost' }),
      ]
    : [
        ...(status.paused ? [Button('เริ่มพัก', () => control('resume'), { kind: 'mint' })] : []),
        Button('ข้ามช่วงพัก', () => control('skip-break'), { kind: 'ghost' }),
      ];

  return makeDraggable(
    h(
      'div',
      { class: `timer-card timer-card--${status.phase}` },
      ring(status),
      h(
        'div',
        {},
        h('div', { class: `timer-card__kicker${focus ? '' : ' timer-card__kicker--ok'}` }, kicker),
        h('div', { class: 'timer-card__title' }, title),
        h('div', { class: 'timer-card__sub' }, sub),
        h('div', { class: 'popup-card__actions' }, ...actions),
      ),
      h(
        'button',
        {
          type: 'button',
          class: 'popup-card__close',
          'aria-label': 'ซ่อนตัวจับเวลา',
          onclick: () => {
            timerHidden = true;
            render();
          },
        },
        '—',
      ),
    ),
  );
}

function ReminderCard({ reminder, muted }: Due): HTMLElement {
  const card = PopupCard({
    accent: PRESET_ACCENT[reminder.preset],
    mood: 'alert',
    kicker: `แจ้งเตือน · ${reminder.time}${muted ? ' (ไม่มีเสียง)' : ''}`,
    lines: [reminder.title],
    actions: [
      Button('รับทราบ', () => {
        queue = queue.slice(1);
        render();
      }),
    ],
  });
  if (muted) {
    card
      .querySelector('.popup-card__kicker')
      ?.after(h('div', { class: 'muted-badge' }, 'ปิดเสียงอยู่ · แสดงเฉพาะข้อความ'));
  }
  return card;
}

function DoneCard(d: { rounds: number; label: string }): HTMLElement {
  return PopupCard({
    accent: 'var(--c-lav)',
    mood: 'cheer',
    kicker: 'จับเวลาเสร็จสิ้น',
    lines: [`${d.label} ครบ ${d.rounds} รอบแล้ว`, 'เก่งมาก!'],
    actions: [
      Button('รับทราบ', () => {
        done = null;
        render();
      }),
    ],
  });
}

let shownKey = '';

function render() {
  const key = queue[0] ? `r:${queue[0].reminder.id}` : done ? 'done' : timer ? 'timer' : '';
  const card = queue[0]
    ? ReminderCard(queue[0])
    : done
      ? DoneCard(done)
      : timer && timer.showPopup && !timerHidden
        ? TimerCard(timer)
        : null;
  // In a browser tab the page stays visible, so show what it is waiting for.
  const idle = inTauri ? null : h('div', { class: 'idle' }, Mochi('sleep', 96), 'รอแจ้งเตือนอยู่…');
  // The enter animation plays once per card, not on every timer tick.
  if (card && key === shownKey) card.classList.add('steady');
  shownKey = card ? key : '';
  root.replaceChildren(...[card ?? idle].filter((n) => n !== null));
  void setVisible(card !== null);
}

void on('reminder:due', (due) => {
  queue = [...queue, due];
  sound(!due.muted);
  render();
});

void on('timer:phase', (status) => {
  const changed = timer?.phase !== status.phase || timer?.round !== status.round;
  timer = status;
  if (changed) {
    timerHidden = false;
    if (status.round > 1 || status.phase === 'break') sound(status.sound);
  }
  render();
});

void on('timer:tick', (status) => {
  timer = status;
  if (!queue[0] && !done && status.showPopup && !timerHidden) render();
});

void on('timer:stopped', () => {
  timer = null;
  timerHidden = false;
  render();
});

void on('timer:done', (d) => {
  timer = null;
  done = { rounds: d.rounds, label: d.label };
  sound(d.sound);
  render();
});

render();
