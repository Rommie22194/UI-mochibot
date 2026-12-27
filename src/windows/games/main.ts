import { h, WindowFrame } from '../../components';
import { GAMES, type Unmount } from '../../features/games/registry';
import { boot } from '../../services';
import './games.css';

const BLURB: Record<string, string> = {
  'whack-a-mole': 'แตะ Mochi ให้ทันใน 30 วินาที',
  'emoji-guess': 'ดู emoji แล้วทายว่าเป็นคำอะไร',
  'emoji-mochi-guess': 'เลือก emoji ใบ้ แล้วให้ Mochi ทาย',
  checkers: 'เล่นหมากฮอสกับ Mochi',
};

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
            h('span', { class: 'game-card__desc' }, BLURB[game.id] ?? ''),
          ),
        ),
      ),
    ),
  );
}

root.append(WindowFrame('games', 'มินิเกม', stage));
showList();
