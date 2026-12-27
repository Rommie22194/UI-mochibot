import { h } from '../components/dom';
import type { Mood } from '../services/contracts';
import alert from './emotes/alert.gif';
import cheer from './emotes/cheer.gif';
import focus from './emotes/focus.gif';
import happy from './emotes/happy.gif';
import idle from './emotes/idle.gif';
import listen from './emotes/listen.gif';
import sad from './emotes/sad.gif';
import sleep from './emotes/sleep.gif';
import surprised from './emotes/surprised.gif';
import thinking from './emotes/thinking.gif';
import walk from './emotes/walk.gif';

export const EMOTES: Record<Mood, string> = {
  idle,
  happy,
  sad,
  surprised,
  thinking,
  sleep,
  focus,
  alert,
  walk,
  listen,
  cheer,
};

export function Mochi(mood: Mood, size = 160): HTMLImageElement {
  return h('img', {
    class: 'mochi',
    src: EMOTES[mood],
    alt: `Mochi ${mood}`,
    width: String(size),
    height: String(size),
    draggable: 'false',
  });
}

export function setMood(el: Element, mood: Mood): Element {
  const size = Number(el.getAttribute('width')) || 160;
  const next = Mochi(mood, size);
  el.replaceWith(next);
  return next;
}
