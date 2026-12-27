import type { AppEntry, Reminder, Settings, TimerConfig } from './contracts';

export interface StoreShape {
  settings: Settings;
  apps: AppEntry[];
  reminders: Reminder[];
  timer: TimerConfig;
}

export const DEFAULTS: StoreShape = {
  settings: {
    sound: { enabled: true, volume: 70, tone: 'chime' },
    character: { size: 'medium', roam: true, alwaysOnTop: true },
    ai: { provider: 'gemini', apiKeySet: false },
    quota: { saver: false, dailyLimit: 50 },
  },
  apps: [
    {
      id: 'netflix',
      name: 'Netflix',
      kind: 'web',
      target: 'https://www.netflix.com',
      builtIn: true,
    },
    {
      id: 'youtube',
      name: 'YouTube',
      kind: 'web',
      target: 'https://www.youtube.com',
      builtIn: true,
    },
  ],
  reminders: [],
  timer: {
    focusMinutes: 25,
    breakMinutes: 5,
    rounds: 4,
    label: 'อ่านหนังสือ',
    autoBreak: true,
    sound: true,
    showPopup: true,
  },
};

const PREFIX = 'mochibot:';

export function read<K extends keyof StoreShape>(key: K): StoreShape[K] {
  const raw = localStorage.getItem(PREFIX + key);
  if (raw === null) return structuredClone(DEFAULTS[key]);
  try {
    return JSON.parse(raw) as StoreShape[K];
  } catch {
    return structuredClone(DEFAULTS[key]);
  }
}

export function write<K extends keyof StoreShape>(key: K, value: StoreShape[K]): void {
  localStorage.setItem(PREFIX + key, JSON.stringify(value));
}

export function onStoreChange<K extends keyof StoreShape>(
  key: K,
  handler: (value: StoreShape[K]) => void,
): () => void {
  const listener = (e: StorageEvent) => {
    if (e.key === PREFIX + key) handler(read(key));
  };
  window.addEventListener('storage', listener);
  return () => window.removeEventListener('storage', listener);
}
