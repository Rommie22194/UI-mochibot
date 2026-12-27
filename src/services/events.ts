import type { Reminder, TimerPhase } from './contracts';

export interface TimerStatus {
  phase: TimerPhase;
  round: number;
  rounds: number;
  label: string;
  secondsLeft: number;
  totalSeconds: number;
  breakMinutes: number;
  paused: boolean;
  sound: boolean;
  showPopup: boolean;
}
import type { StoreShape } from './store';
import { inTauri } from './tauri';

export interface EventMap {
  'reminder:due': { reminder: Reminder; muted: boolean };
  'timer:tick': TimerStatus;
  'timer:phase': TimerStatus;
  'timer:done': { rounds: number; label: string; sound: boolean };
  'timer:stopped': Record<string, never>;
  /** Sent by the popup to the timer, which runs in the reminders window. */
  'timer:control': { action: 'pause' | 'resume' | 'stop' | 'skip-break' };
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
