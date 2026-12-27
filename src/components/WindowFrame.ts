import { closeWindow, makeDraggable } from '../services/windows';
import type { WindowName } from '../services/contracts';
import { h } from './dom';

export function WindowFrame(name: WindowName, title: string, body: Node): HTMLDivElement {
  return h(
    'div',
    { class: 'window' },
    makeDraggable(
      h(
        'header',
        { class: 'window__bar' },
        h('span', { class: 'window__title' }, title),
        h(
          'button',
          {
            type: 'button',
            class: 'btn btn--ghost',
            'aria-label': 'ปิด',
            onclick: () => void closeWindow(name),
          },
          '✕',
        ),
      ),
    ),
    h('main', { class: 'window__body' }, body),
  );
}
