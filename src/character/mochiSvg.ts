import type { Mood } from '../services/contracts';

const C = {
  pink: '#FF8FB1',
  pinkD: '#E8638C',
  mint: '#7FD6C0',
  lav: '#B9A4FF',
  lavL: '#EEE8FF',
  yel: '#FFD978',
  dark: '#2B2440',
  mochi: '#FFF1F5',
  mochiS: '#F6C9D8',
};

const circ = (cx: number, cy: number, r: number, fill: string, stroke?: string, sw = 1) =>
  `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}"${stroke ? ` stroke="${stroke}" stroke-width="${sw}"` : ''}/>`;
const text = (x: number, y: number, s: string, size: number, fill: string, anchor = 'start') =>
  `<text x="${x}" y="${y}" font-size="${size}" font-weight="700" fill="${fill}" text-anchor="${anchor}" style="font-family:var(--font)">${s}</text>`;
const stroke = (d: string, color: string, w: number) =>
  `<path d="${d}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round"/>`;

const OPEN_EYES: Mood[] = ['idle', 'walk', 'thinking', 'focus', 'alert', 'listen'];

function eyes(mood: Mood): string {
  const d = C.dark;
  if (OPEN_EYES.includes(mood))
    return (
      circ(-20, 0, 6, d) + circ(20, 0, 6, d) + circ(-18, -2, 2, '#fff') + circ(22, -2, 2, '#fff')
    );
  switch (mood) {
    case 'happy':
    case 'cheer':
      return stroke('M-27 2 Q-20 -8 -13 2', d, 4) + stroke('M13 2 Q20 -8 27 2', d, 4);
    case 'sad':
      return (
        circ(-20, 2, 5, d) +
        circ(20, 2, 5, d) +
        stroke('M-30 -10 L-12 -6 M30 -10 L12 -6', d, 3) +
        '<path d="M24 10 Q27 20 24 24 Q21 20 24 10Z" fill="#8EC5FF"/>'
      );
    case 'surprised':
      return (
        circ(-20, 0, 8, '#fff', d, 3) +
        circ(20, 0, 8, '#fff', d, 3) +
        circ(-20, 0, 4, d) +
        circ(20, 0, 4, d)
      );
    case 'sleep':
      return stroke('M-27 2 Q-20 8 -13 2 M13 2 Q20 8 27 2', d, 4);
    default:
      return '';
  }
}

const MOUTH: Partial<Record<Mood, string>> = {
  happy: `<path d="M-10 18 Q0 30 10 18 Z" fill="${C.pinkD}"/>`,
  cheer: `<path d="M-12 16 Q0 34 12 16 Z" fill="${C.pinkD}"/>`,
  sad: stroke('M-8 24 Q0 16 8 24', C.dark, 3),
  surprised: `<ellipse cx="0" cy="22" rx="6" ry="8" fill="${C.pinkD}"/>`,
  thinking: stroke('M-6 20 L8 18', C.dark, 3),
  focus: stroke('M-7 20 L7 20', C.dark, 3),
  listen: `<ellipse cx="0" cy="20" rx="4" ry="3.5" fill="${C.pinkD}"/>`,
  sleep: circ(0, 20, 4, C.dark),
};

const ARMS: Partial<Record<Mood, string>> = {
  happy: stroke('M-58 0 Q-78 -20 -70 -40 M58 0 Q78 -20 70 -40', C.mochiS, 8),
  cheer: stroke('M-56 -4 Q-80 -30 -66 -56 M56 -4 Q80 -30 66 -56', C.mochiS, 8),
};

const EXTRAS: Partial<Record<Mood, string>> = {
  thinking:
    circ(58, -48, 6, C.lavL, C.lav, 2) +
    circ(72, -66, 9, C.lavL, C.lav, 2) +
    `<rect x="64" y="-112" width="60" height="34" rx="17" fill="${C.lavL}" stroke="${C.lav}" stroke-width="2"/>` +
    text(94, -89, '...', 20, C.lav, 'middle'),
  alert: circ(48, -48, 16, C.yel, '#fff', 3) + text(48, -41, '!', 20, C.dark, 'middle'),
  sleep: text(50, -40, 'z', 18, C.lav) + text(64, -58, 'Z', 24, C.lav),
  walk: stroke('M-80 40 h-20 M-80 24 h-28 M-80 8 h-18', C.mochiS, 4),
  focus: `<rect x="-40" y="-40" width="80" height="10" rx="5" fill="${C.pink}"/><path d="M40 -35 l14 8 l-4 -14" fill="${C.pink}"/>`,
  listen: stroke('M66 -14 Q74 0 66 14 M78 -24 Q90 0 78 24', C.mint, 4),
  cheer:
    text(-70, -62, '✦', 20, C.yel) + text(60, -72, '✦', 24, C.yel) + text(76, -30, '✦', 14, C.pink),
};

export function mochiSvg(mood: Mood, size: number): string {
  const tilt = mood === 'walk' ? -8 : 0;
  const body =
    `<path d="M-58 30 C-58 -30 -30 -55 0 -55 C30 -55 58 -30 58 30 C58 52 30 56 0 56 C-30 56 -58 52 -58 30 Z" fill="${C.mochi}" stroke="${C.mochiS}" stroke-width="3"/>` +
    stroke('M-14 -54 C-8 -70 6 -72 10 -58', C.mint, 5) +
    `<ellipse cx="14" cy="-64" rx="12" ry="7" fill="${C.mint}" transform="rotate(-20 14 -64)"/>` +
    `<ellipse cx="-34" cy="16" rx="10" ry="6" fill="${C.pink}" opacity="0.55"/>` +
    `<ellipse cx="34" cy="16" rx="10" ry="6" fill="${C.pink}" opacity="0.55"/>`;
  const mouth = MOUTH[mood] ?? stroke('M-8 16 Q0 24 8 16', C.dark, 3);
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-130 -125 260 200" width="${size}" height="${(size * 200) / 260}" role="img" aria-label="Mochi ${mood}">` +
    '<ellipse cx="0" cy="58" rx="52" ry="9" fill="#000" opacity="0.08"/>' +
    `<g transform="rotate(${tilt})">${body}${eyes(mood)}${mouth}${ARMS[mood] ?? ''}</g>` +
    (EXTRAS[mood] ?? '') +
    '</svg>'
  );
}
