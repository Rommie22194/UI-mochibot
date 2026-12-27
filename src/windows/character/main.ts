import './character.css';
import { Bubble, h } from '../../components';
import { Mochi } from '../../character';
import {
  boot,
  inTauri,
  on,
  onStoreChange,
  openWindow,
  quitApp,
  read,
  type Settings,
  type WindowName,
} from '../../services';
import { enableDrag, walk } from './movement';
import { canEnter, STATES, type State } from './states';
import { MENU, SPEECH } from './strings';

const SIZES = { small: 130, medium: 180, large: 220 };

const root = boot({ transparent: true });
const speech = h('div', { class: 'speech', 'aria-live': 'polite' });
const pet = h('div', { class: 'pet' });
const menu = h('div', { class: 'menu', role: 'menu', hidden: true });
const show = h('button', { type: 'button', class: 'chip show', hidden: true }, MENU.show);
const stage = h('main', { class: inTauri ? 'stage' : 'stage stage--browser' }, speech, pet, menu);
root.append(stage, show);

let config = read('settings').character;
let state: State = 'idle';
let timeout = 0;
let walkId = 0;

function draw(): void {
  pet.replaceChildren(Mochi(STATES[state].mood, SIZES[config.size]));
  pet.dataset.state = state;
}

function enter(next: State, text = '', force = false): boolean {
  if (!force && !canEnter(state, next)) return false;
  clearTimeout(timeout);
  walkId++;
  state = next;
  pet.classList.remove('flip');
  speech.replaceChildren(...(text ? [Bubble(text, 'mochi')] : []));
  draw();
  if (STATES[next].ms) timeout = window.setTimeout(() => enter('idle', '', true), STATES[next].ms);
  return true;
}

async function stroll(): Promise<void> {
  if (state !== 'idle' || !enter('walk')) return;
  const id = walkId;
  try {
    await walk(
      stage,
      (dir) => pet.classList.toggle('flip', dir === -1),
      () => id !== walkId,
    );
  } catch (error) {
    // ในแอปจริงต้องมีสิทธิ์ allow-set-position ก่อนหน้าต่างจึงจะขยับ
    console.warn(error);
  }
  if (id === walkId) enter('idle', '', true);
}

function closeMenu(): void {
  menu.hidden = true;
}

function setHidden(hidden: boolean): void {
  if (inTauri) {
    void import('@tauri-apps/api/window').then((m) => m.getCurrentWindow().hide());
    return;
  }
  stage.hidden = hidden;
  show.hidden = !hidden;
}

const open = (name: WindowName) => () => void openWindow(name);
const items: [string, string, () => void][] = [
  [MENU.chat, 'pink', open('chat')],
  [MENU.reminders, 'mint', open('reminders')],
  [MENU.timer, 'yel', open('reminders')],
  [MENU.games, 'lav', open('games')],
  [MENU.settings, 'sub', open('settings')],
  [MENU.hide, 'sub', () => setHidden(true)],
  [MENU.quit, 'err', () => void quitApp()],
];
for (const [label, color, run] of items) {
  if (label === MENU.hide) menu.append(h('hr'));
  menu.append(
    h(
      'button',
      {
        type: 'button',
        role: 'menuitem',
        style: `--dot:var(--c-${color})`,
        onclick: () => {
          closeMenu();
          run();
        },
      },
      label,
    ),
  );
}
show.addEventListener('click', () => setHidden(false));

enableDrag(stage, pet, {
  click: () => {
    closeMenu();
    enter('greet', SPEECH.greet, true);
  },
  drag: () => {
    closeMenu();
    enter('idle', '', true);
  },
});

window.addEventListener('contextmenu', (e) => {
  e.preventDefault();
  if (state === 'walk') enter('idle', '', true);
  menu.hidden = false;
  menu.querySelector('button')?.focus();
});
window.addEventListener('pointerdown', (e) => {
  if (!menu.contains(e.target as Node)) closeMenu();
});
window.addEventListener('blur', closeMenu);
window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeMenu();
  // ตอนพัฒนา: กด 1–5 เพื่อดูทุกท่าใน board
  const preview = (['idle', 'walk', 'greet', 'thinking', 'alert'] as const)[Number(e.key) - 1];
  if (!import.meta.env.DEV || !preview) return;
  if (preview === 'walk') {
    enter('idle', '', true);
    void stroll();
  } else enter(preview, preview === 'greet' ? SPEECH.greet : '', true);
});

async function apply(next: Settings['character']): Promise<void> {
  config = next;
  draw();
  if (!inTauri) return;
  const { getCurrentWindow } = await import('@tauri-apps/api/window');
  await getCurrentWindow().setAlwaysOnTop(config.alwaysOnTop).catch(console.warn);
}

void on('reminder:due', ({ reminder }) => enter('alert', reminder.title));
void on('timer:phase', ({ phase }) =>
  enter('alert', phase === 'break' ? SPEECH.timerBreak : SPEECH.timerFocus),
);
void on('timer:done', () => enter('alert', SPEECH.timerDone));
void on('settings:changed', ({ key }) => {
  if (key === 'settings') void apply(read('settings').character);
});
onStoreChange('settings', (settings) => void apply(settings.character));

setInterval(() => {
  if (config.roam && menu.hidden && !stage.hidden) void stroll();
}, 12000);

void apply(config);
enter('greet', SPEECH.greet);
