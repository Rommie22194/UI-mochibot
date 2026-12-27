import { closeWindow } from '../services/windows';
import type { WindowName } from '../services/contracts';
import { h } from './dom';

export function WindowFrame(name: WindowName, title: string, body: Node): HTMLDivElement {
  return h(
    'div',
    { class: 'window' },
    h(
      'header',
      { class: 'window__bar', 'data-tauri-drag-region': true },
      h('span', { class: 'window__title', 'data-tauri-drag-region': true }, title),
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
    h('main', { class: 'window__body' }, body),
  );
}
