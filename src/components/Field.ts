import { h } from './dom';

export interface FieldHandle {
  root: HTMLLabelElement;
  input: HTMLInputElement;
  setError(message: string | null): void;
}

export function Field(
  label: string,
  opts: { type?: string; value?: string; placeholder?: string; min?: number } = {},
): FieldHandle {
  const input = h('input', {
    class: 'field__input',
    type: opts.type ?? 'text',
    value: opts.value,
    placeholder: opts.placeholder,
    min: opts.min,
  });
  const error = h('span', { class: 'field__error', role: 'alert' });
  const root = h(
    'label',
    { class: 'field' },
    h('span', { class: 'field__label' }, label),
    input,
    error,
  );
  return {
    root,
    input,
    setError(message) {
      error.textContent = message ?? '';
      root.classList.toggle('field--error', message !== null);
    },
  };
}
