import { Button, h, Toggle } from '../components';
import { demo, type DemoFlags } from './demo';
import { emit } from './events';
import { read } from './store';

const FLAGS: { key: keyof DemoFlags; label: string }[] = [
  { key: 'offline', label: 'ไม่มีอินเทอร์เน็ต' },
  { key: 'noMicrophone', label: 'ไม่พบไมโครโฟน' },
  { key: 'deviceMuted', label: 'ปิดเสียงเครื่อง' },
];

function panel(): HTMLElement {
  const flags = demo.get();
  const timer = read('timer');
  return h(
    'aside',
    {
      id: 'mochibot-demo',
      style:
        'position:fixed;right:12px;bottom:12px;z-index:9999;display:grid;gap:10px;padding:16px;width:280px;' +
        'background:#fff;border:2px dashed var(--c-lav);border-radius:var(--r-md);box-shadow:var(--shadow)',
    },
    h('strong', {}, 'Demo panel (Ctrl+Shift+D)'),
    ...FLAGS.map((f) =>
      h(
        'div',
        { style: 'display:flex;justify-content:space-between;align-items:center' },
        f.label,
        Toggle(f.label, flags[f.key], (on) => demo.set({ [f.key]: on })),
      ),
    ),
    Button(
      'ยิงแจ้งเตือนตอนนี้',
      () =>
        void emit('reminder:due', {
          reminder: {
            id: 'demo',
            title: 'ดื่มน้ำ',
            preset: 'drink-water',
            at: new Date().toISOString(),
            repeat: 'once',
            enabled: true,
          },
          muted: demo.get().deviceMuted,
        }),
      { kind: 'secondary' },
    ),
    Button(
      'จับเวลา: เข้าช่วงพัก',
      () => void emit('timer:phase', { phase: 'break', round: 1, rounds: timer.rounds }),
      { kind: 'secondary' },
    ),
    Button('จับเวลา: ครบทุกรอบ', () => void emit('timer:done', { rounds: timer.rounds }), {
      kind: 'secondary',
    }),
  );
}

export function installDemoPanel(): void {
  window.addEventListener('keydown', (e) => {
    if (!(e.ctrlKey && e.shiftKey && e.key.toLowerCase() === 'd')) return;
    e.preventDefault();
    const existing = document.getElementById('mochibot-demo');
    if (existing) existing.remove();
    else document.body.append(panel());
  });
}
