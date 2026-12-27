import { h, WindowFrame } from '../../components';
import { Mochi } from '../../character';
import { boot } from '../../services';

const root = boot();

root.append(
  WindowFrame(
    'reminders',
    'ตั้งแจ้งเตือน & จับเวลา',
    h('div', { class: 'todo' }, Mochi('thinking', 140), 'TODO ตั้งแจ้งเตือน & จับเวลา · board 03 · T3'),
  ),
);
