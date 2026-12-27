import { h } from './dom';

export function Segmented<T extends string>(
  options: readonly { value: T; label: string }[],
  value: T,
  onChange: (value: T) => void,
): HTMLDivElement {
  const root = h('div', { class: 'segmented', role: 'tablist' });
  const buttons = options.map((o) =>
    h(
      'button',
      {
        type: 'button',
        role: 'tab',
        'aria-selected': String(o.value === value),
        onclick: () => select(o.value),
      },
      o.label,
    ),
  );
  function select(v: T) {
    buttons.forEach((b, i) => b.setAttribute('aria-selected', String(options[i].value === v)));
    onChange(v);
  }
  root.append(...buttons);
  return root;
}
