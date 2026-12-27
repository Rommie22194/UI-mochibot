import { h } from './dom';

export function Chip(label: string, pressed: boolean, onClick: () => void): HTMLButtonElement {
  return h(
    'button',
    { type: 'button', class: 'chip', 'aria-pressed': String(pressed), onclick: onClick },
    label,
  );
}
