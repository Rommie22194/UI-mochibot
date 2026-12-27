import { h } from './dom';

export function Toggle(
  label: string,
  on: boolean,
  onChange: (on: boolean) => void,
): HTMLButtonElement {
  const el = h('button', { type: 'button', role: 'switch', class: 'toggle', 'aria-label': label });
  const set = (v: boolean) => el.setAttribute('aria-checked', String(v));
  set(on);
  el.addEventListener('click', () => {
    const next = el.getAttribute('aria-checked') !== 'true';
    set(next);
    onChange(next);
  });
  return el;
}
