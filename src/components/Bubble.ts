import { h } from './dom';

export function Bubble(text: string, from: 'mochi' | 'user'): HTMLDivElement {
  return h('div', { class: from === 'user' ? 'bubble bubble--user' : 'bubble' }, text);
}
