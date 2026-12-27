import type { Reminder, TimerPhase } from './contracts';
import type { StoreShape } from './store';
import { inTauri } from './tauri';

export interface EventMap {
  'reminder:due': { reminder: Reminder; muted: boolean };
  'timer:tick': { phase: TimerPhase; round: number; rounds: number; secondsLeft: number };
  'timer:phase': { phase: TimerPhase; round: number; rounds: number };
  'timer:done': { rounds: number };
  'settings:changed': { key: keyof StoreShape };
}
export type EventName = keyof EventMap;

const channel = inTauri ? null : new BroadcastChannel('mochibot');

export async function emit<E extends EventName>(name: E, payload: EventMap[E]): Promise<void> {
  if (inTauri) {
    const { emit: tauriEmit } = await import('@tauri-apps/api/event');
    await tauriEmit(name, payload);
    return;
  }
  channel!.postMessage({ name, payload });
  window.dispatchEvent(new CustomEvent(`mochibot:${name}`, { detail: payload }));
}

export async function on<E extends EventName>(
  name: E,
  handler: (payload: EventMap[E]) => void,
): Promise<() => void> {
  if (inTauri) {
    const { listen } = await import('@tauri-apps/api/event');
    return listen<EventMap[E]>(name, (e) => handler(e.payload));
  }
  const fromChannel = (e: MessageEvent) => {
    if (e.data?.name === name) handler(e.data.payload);
  };
  const local = (e: Event) => handler((e as CustomEvent<EventMap[E]>).detail);
  channel!.addEventListener('message', fromChannel);
  window.addEventListener(`mochibot:${name}`, local);
  return () => {
    channel!.removeEventListener('message', fromChannel);
    window.removeEventListener(`mochibot:${name}`, local);
  };
}
