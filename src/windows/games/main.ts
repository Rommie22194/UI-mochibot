import { h, WindowFrame } from '../../components';
import { GAMES, type Unmount } from '../../features/games/registry';
import { boot } from '../../services';

const root = boot();
const stage = h('div', { style: 'height:100%' });
let unmount: Unmount | null = null;

function showList(): void {
  unmount?.();
  unmount = null;
  stage.replaceChildren(
    h(
      'div',
      { style: 'display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:16px' },
      ...GAMES.map((g) =>
        h(
          'button',
          {
            type: 'button',
            class: 'btn btn--secondary',
            style: 'height:140px;flex-direction:column',
            onclick: () => {
              unmount = g.mount(stage, showList);
            },
          },
          h('span', { style: 'font-size:40px;font-family:var(--font-emoji)' }, g.emoji),
          g.title,
        ),
      ),
    ),
    h('p', { class: 'todo', style: 'height:auto' }, 'TODO T6 · หน้ารวมเกมตาม board 08'),
  );
}

root.append(WindowFrame('games', 'มินิเกม', stage));
showList();
