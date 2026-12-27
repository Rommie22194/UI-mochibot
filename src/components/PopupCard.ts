import { Mochi } from '../character/Mochi';
import type { Mood } from '../services/contracts';
import { makeDraggable } from '../services/windows';
import { h } from './dom';

export function PopupCard(opts: {
  accent?: string;
  mood: Mood;
  kicker: string;
  lines: string[];
  actions?: Node[];
  onClose?: () => void;
}): HTMLDivElement {
  return makeDraggable(
    h(
      'div',
      { class: 'popup-card', style: opts.accent ? `--accent:${opts.accent}` : undefined },
      Mochi(opts.mood, 96),
      h(
        'div',
        {},
        h('div', { class: 'popup-card__kicker' }, opts.kicker),
        ...opts.lines.map((l) => h('div', { class: 'popup-card__title' }, l)),
        opts.actions && h('div', { class: 'popup-card__actions' }, ...opts.actions),
      ),
      opts.onClose &&
        h(
          'button',
          { type: 'button', class: 'popup-card__close', 'aria-label': 'ปิด', onclick: opts.onClose },
          '✕',
        ),
    ),
  );
}
