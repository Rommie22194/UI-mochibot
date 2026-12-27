import { Button, h } from '../../../components';
import type { MountGame } from '../registry';

export const mount: MountGame = (root, exit) => {
  root.replaceChildren(
    h(
      'div',
      { class: 'todo' },
      'TODO ใบ้ Emoji ให้ Mochi ทาย · board 08b · T7',
      Button('กลับหน้ารวมเกม', exit, { kind: 'ghost' }),
    ),
  );
  return () => root.replaceChildren();
};
