import { Button, Chip, Field, h, Toggle } from '../../components';
import type { TimerEngine } from '../../features/timer/engine';
import { validateTimer } from '../../features/timer/pomodoro';
import { emit, read, write, type TimerConfig, type TimerStatus } from '../../services';

const PRESETS: readonly [number, number][] = [
  [25, 5],
  [45, 10],
  [50, 10],
  [90, 15],
];

export function formatClock(seconds: number): string {
  const m = Math.floor(seconds / 60);
  return `${String(m).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;
}

export function TimerTab(engine: TimerEngine): {
  root: HTMLElement;
  onStatus(status: TimerStatus | null): void;
} {
  let config: TimerConfig = read('timer');

  const focus = Field('เวลาโฟกัส (นาที) *', {
    type: 'number',
    value: String(config.focusMinutes),
    min: 1,
  });
  const rest = Field('เวลาพัก (นาที) *', {
    type: 'number',
    value: String(config.breakMinutes),
    min: 1,
  });
  const rounds = Field('จำนวนรอบ', { type: 'number', value: String(config.rounds), min: 1 });
  const label = h('input', {
    class: 'field__input option__input',
    value: config.label,
    'aria-label': 'ชื่อรอบ',
  });
  const banner = h('div', { class: 'banner banner--error', role: 'alert', hidden: true });
  const presetRow = h('div', { class: 'chips' });
  const startBtn = Button('เริ่มจับเวลา', start, { kind: 'mint' });
  const running = h('div', { class: 'running', hidden: true });

  function current(): TimerConfig {
    return {
      ...config,
      focusMinutes: Number(focus.input.value),
      breakMinutes: Number(rest.input.value),
      rounds: Number(rounds.input.value),
      label: label.value.trim() || 'จับเวลา',
    };
  }

  function check(): boolean {
    const errors = validateTimer(current());
    focus.setError(errors.focusMinutes ?? null);
    rest.setError(errors.breakMinutes ?? null);
    rounds.setError(errors.rounds ?? null);
    const bad = Boolean(errors.focusMinutes || errors.breakMinutes || errors.rounds);
    banner.hidden = !bad;
    banner.textContent = bad ? 'กรุณาระบุเวลามากกว่า 0 นาที' : '';
    startBtn.disabled = bad || engine.status() !== null;
    renderPresets();
    return !bad;
  }

  function renderPresets() {
    const c = current();
    presetRow.replaceChildren(
      ...PRESETS.map(([f, b]) =>
        Chip(`${f} / ${b}`, c.focusMinutes === f && c.breakMinutes === b, () => {
          focus.input.value = String(f);
          rest.input.value = String(b);
          check();
        }),
      ),
    );
  }

  function option(name: string, key: 'autoBreak' | 'sound' | 'showPopup') {
    return h(
      'div',
      { class: 'option' },
      h('span', {}, name),
      Toggle(name, config[key], (on) => {
        config = { ...config, [key]: on };
        write('timer', current());
      }),
    );
  }

  function start() {
    if (!check()) return;
    config = current();
    write('timer', config);
    engine.start(config);
  }

  function onStatus(status: TimerStatus | null) {
    running.hidden = status === null;
    if (!status) return void check();
    startBtn.disabled = true;
    running.replaceChildren(
      h(
        'div',
        { class: 'running__text' },
        h('strong', { class: 'running__clock' }, formatClock(status.secondsLeft)),
        h(
          'span',
          {},
          `${status.label} · ${status.phase === 'focus' ? 'โฟกัส' : 'ช่วงพัก'} · รอบ ${status.round}/${status.rounds}` +
            (status.paused ? ' · หยุดชั่วคราว' : ''),
        ),
      ),
      Button(
        status.paused ? 'ทำต่อ' : 'หยุดชั่วคราว',
        () => void emit('timer:control', { action: status.paused ? 'resume' : 'pause' }),
        { kind: 'secondary' },
      ),
      Button('หยุด', () => engine.stop(), { kind: 'ghost' }),
    );
  }

  for (const f of [focus, rest, rounds]) f.input.addEventListener('input', check);
  label.addEventListener('change', () => write('timer', current()));
  check();

  const root = h(
    'section',
    { class: 'tab' },
    h('h3', { class: 'section-title' }, 'ตั้งรอบอ่านหนังสือ / ทำงาน'),
    h('div', { class: 'form-row' }, focus.root, rest.root, rounds.root),
    banner,
    h(
      'div',
      { class: 'form-row form-row--center' },
      h('span', { class: 'muted' }, 'Preset'),
      presetRow,
    ),
    h('div', { class: 'option' }, h('span', {}, 'ชื่อรอบ'), label),
    option('เข้าช่วงพักอัตโนมัติ', 'autoBreak'),
    option('เสียงแจ้งเมื่อครบเวลา', 'sound'),
    option('แสดงเวลาเป็น Popup ข้างตัวละคร', 'showPopup'),
    h('p', { class: 'muted' }, 'เวลาจะแสดงใน Popup แยกต่างหาก ปิดหน้าต่างนี้ได้ ตัวจับเวลายังเดินต่อ'),
    running,
    startBtn,
  );
  return { root, onStatus };
}
