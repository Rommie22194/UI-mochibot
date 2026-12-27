import { svg } from '../components/dom';
import type { Mood } from '../services/contracts';
import { mochiSvg } from './mochiSvg';

export function Mochi(mood: Mood, size = 160): Element {
  return svg(mochiSvg(mood, size));
}

export function setMood(el: Element, mood: Mood): Element {
  const size = Number(el.getAttribute('width')) || 160;
  const next = Mochi(mood, size);
  el.replaceWith(next);
  return next;
}
