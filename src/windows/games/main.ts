import { h, WindowFrame } from '../../components';
import { GAMES, type Unmount } from '../../features/games/registry';
import { boot } from '../../services';
import '../../styles/games.css';

const root = boot();
const stage = h('div', { style: 'height:100%' });
let unmount: Unmount | null = null;

function showList(): void {
  unmount?.();
  unmount = null;
  stage.replaceChildren(
    h(
      'section',
      { class: 'games-home' },
      h(
        'header',
        { class: 'games-home__intro' },
        h('p', { class: 'games-home__eyebrow' }, 'MOCHIBOT PLAYROOM'),
        h('h2', { class: 'games-home__title' }, 'เลือกเกมที่อยากเล่น'),
        h('p', { class: 'games-home__desc' }, 'พักจากงานสักนิด แล้วมาเล่นกับ Mochi กัน!'),
      ),
      h(
        'div',
        { class: 'games-grid' },
        ...GAMES.map((game) =>
          h(
            'button',
            {
              type: 'button',
              class: 'game-card',
              onclick: () => {
                unmount?.();
                unmount = game.mount(stage, showList);
              },
            },
            h('span', { class: 'game-card__emoji', 'aria-hidden': 'true' }, game.emoji),
            h('span', { class: 'game-card__title' }, game.title),
            h('span', { class: 'game-card__meta' }, `Board ${game.board}`),
            game.id === 'whack-a-mole' ? h('span', { class: 'game-card__tag' }, 'เล่นได้เลย') : '',
          ),
        ),
      ),
    ),
  );
}

root.append(WindowFrame('games', 'มินิเกม', stage));
showList();
