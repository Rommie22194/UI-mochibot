import type { Mood } from '../../services';

export type State = 'idle' | 'walk' | 'greet' | 'thinking' | 'alert';

/** priority สูงกว่าขัดจังหวะได้ · ms = 0 คืออยู่จนกว่าจะเปลี่ยน */
export const STATES: Record<State, { mood: Mood; priority: number; ms: number }> = {
  idle: { mood: 'idle', priority: 0, ms: 0 },
  walk: { mood: 'walk', priority: 1, ms: 0 },
  thinking: { mood: 'thinking', priority: 2, ms: 4000 },
  greet: { mood: 'happy', priority: 3, ms: 3000 },
  alert: { mood: 'alert', priority: 4, ms: 10000 },
};

export function canEnter(current: State, next: State): boolean {
  return STATES[next].priority >= STATES[current].priority;
}
