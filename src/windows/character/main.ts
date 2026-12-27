import { h } from '../../components';
import { Mochi } from '../../character';
import {
  boot,
  makeDraggable,
  minimizeWindow,
  openWindow,
  quitApp,
  WINDOWS,
  type WindowName,
} from '../../services';

const root = boot({ transparent: true });

const LABELS: Record<Exclude<WindowName, 'character' | 'popup'>, string> = {
  chat: 'คุยกับ Mochi',
  reminders: 'ตั้งแจ้งเตือน & จับเวลา',
  games: 'มินิเกม',
  settings: 'ตั้งค่า',
};

root.append(
  makeDraggable(
    h(
      'div',
      { class: 'todo' },
      Mochi('idle', 180),
      h(
        'nav',
        { style: 'display:flex;flex-wrap:wrap;gap:6px;justify-content:center' },
        ...WINDOWS.filter((w): w is keyof typeof LABELS => w in LABELS).map((w) =>
          h(
            'button',
            { type: 'button', class: 'chip', onclick: () => void openWindow(w) },
            LABELS[w],
          ),
        ),
        h(
          'button',
          { type: 'button', class: 'chip', onclick: () => void minimizeWindow('character') },
          'ย่อหน้าต่าง',
        ),
        h(
          'button',
          { type: 'button', class: 'chip', onclick: () => void quitApp() },
          'ออกจากโปรแกรม',
        ),
      ),
      h('small', {}, 'TODO T1 · board 01'),
    ),
  ),
);
