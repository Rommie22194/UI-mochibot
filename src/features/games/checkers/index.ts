import { Button, h } from '../../../components';
import type { MountGame } from '../registry';

export const mount: MountGame = (root, exit) => {
  root.replaceChildren(
    h(
      'div',
      { class: 'todo' },
      'TODO หมากฮอส · board 08c · T8',
      Button('กลับหน้ารวมเกม', exit, { kind: 'ghost' }),
    ),
  );
  return () => root.replaceChildren();
};
