import { h } from './dom';

export function Dropdown<T extends string>(
  label: string,
  options: readonly { value: T; label: string }[],
  value: T,
  onChange: (value: T) => void,
): HTMLLabelElement {
  const select = h(
    'select',
    {
      class: 'field__input',
      onchange: (e: Event) => onChange((e.target as HTMLSelectElement).value as T),
    },
    ...options.map((o) => h('option', { value: o.value, selected: o.value === value }, o.label)),
  );
  return h('label', { class: 'field' }, h('span', { class: 'field__label' }, label), select);
}
