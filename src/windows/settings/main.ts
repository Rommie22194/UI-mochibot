import { h, WindowFrame } from '../../components';
import { Mochi } from '../../character';
import { boot } from '../../services';

const root = boot();

root.append(
  WindowFrame(
    'settings',
    'ตั้งค่า',
    h('div', { class: 'todo' }, Mochi('thinking', 140), 'TODO ตั้งค่า · board 07a–e · T5'),
  ),
);
