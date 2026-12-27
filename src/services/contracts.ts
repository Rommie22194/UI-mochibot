export const WINDOWS = ['character', 'chat', 'reminders', 'popup', 'settings', 'games'] as const;
export type WindowName = (typeof WINDOWS)[number];

export const MOODS = [
  'idle',
  'happy',
  'sad',
  'surprised',
  'thinking',
  'sleep',
  'focus',
  'alert',
  'walk',
  'listen',
  'cheer',
] as const;
export type Mood = (typeof MOODS)[number];

export const REMINDER_PRESETS = [
  'rest-eyes',
  'homework',
  'break',
  'off-work',
  'drink-water',
  'medicine',
] as const;
export type ReminderPreset = (typeof REMINDER_PRESETS)[number] | 'custom';

/** 0 = Sunday … 6 = Saturday, same as `Date.getDay()`. */
export type Weekday = 0 | 1 | 2 | 3 | 4 | 5 | 6;

export interface Reminder {
  id: string;
  title: string;
  preset: ReminderPreset;
  /** Local time `HH:MM`. */
  time: string;
  /** Days it repeats on. Empty means it fires once, on `date`. */
  days: Weekday[];
  /** Local date `YYYY-MM-DD` for a one-off reminder, otherwise null. */
  date: string | null;
  sound: boolean;
  enabled: boolean;
}

export interface TimerConfig {
  focusMinutes: number;
  breakMinutes: number;
  rounds: number;
  label: string;
  autoBreak: boolean;
  sound: boolean;
  showPopup: boolean;
}

export type TimerPhase = 'focus' | 'break';

export interface AppEntry {
  id: string;
  name: string;
  kind: 'web' | 'program';
  target: string;
  builtIn: boolean;
}

export interface Settings {
  sound: { enabled: boolean; volume: number; tone: 'chime' | 'bell' | 'pop' };
  character: { size: 'small' | 'medium' | 'large'; roam: boolean; alwaysOnTop: boolean };
  ai: { provider: 'gemini' | 'openai' | 'other'; apiKeySet: boolean };
  quota: { saver: boolean; dailyLimit: number };
}

export interface ChatMessage {
  id: string;
  from: 'mochi' | 'user';
  text: string;
  at: number;
  mood?: Mood;
}
