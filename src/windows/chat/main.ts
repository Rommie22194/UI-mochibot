import { h, WindowFrame } from '../../components';
import { Mochi } from '../../character';
import { boot } from '../../services';

const root = boot();

root.append(
  WindowFrame(
    'chat',
    'แชตกับ Mochi',
    h('div', { class: 'todo' }, Mochi('thinking', 140), 'TODO แชตกับ Mochi · board 02, 06 · T2'),
  ),
);
