import { mount as checkers } from './checkers';
import { mount as emojiGuess } from './emoji-guess';
import { mount as emojiMochiGuess } from './emoji-mochi-guess';
import { mount as whackAMole } from './whack-a-mole';

export type Unmount = () => void;
export type MountGame = (root: HTMLElement, exit: () => void) => Unmount;

export interface GameEntry {
  id: string;
  title: string;
  emoji: string;
  board: string;
  mount: MountGame;
}

export const GAMES: readonly GameEntry[] = [
  { id: 'whack-a-mole', title: 'ตีตุ่น', emoji: '🔨', board: '08a', mount: whackAMole },
  { id: 'emoji-guess', title: 'ทายคำจาก Emoji', emoji: '🤔', board: '08b', mount: emojiGuess },
  {
    id: 'emoji-mochi-guess',
    title: 'ใบ้ Emoji ให้ Mochi ทาย',
    emoji: '🍡',
    board: '08b',
    mount: emojiMochiGuess,
  },
  { id: 'checkers', title: 'หมากฮอส', emoji: '♟️', board: '08c', mount: checkers },
];
