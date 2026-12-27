import { h } from './dom';

export type ButtonKind = 'primary' | 'secondary' | 'mint' | 'ghost' | 'danger' | 'lav';

export function Button(
  label: string,
  onClick: () => void,
  opts: { kind?: ButtonKind; disabled?: boolean } = {},
): HTMLButtonElement {
  return h(
    'button',
    {
      type: 'button',
      class: `btn btn--${opts.kind ?? 'primary'}`,
      disabled: opts.disabled,
      onclick: onClick,
    },
    label,
  );
}
