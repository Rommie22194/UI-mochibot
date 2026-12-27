import { h, WindowFrame } from '../../components';
import { Mochi } from '../../character';
import { boot } from '../../services';

const root = boot();

root.append(
  WindowFrame(
    'popup',
    'แจ้งเตือน',
    h('div', { class: 'todo' }, Mochi('thinking', 140), 'TODO Popup · board 04, 05 · T4'),
  ),
);
