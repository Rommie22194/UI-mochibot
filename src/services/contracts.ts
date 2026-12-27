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

export type ReminderPreset =
  'drink-water' | 'stretch' | 'rest-eyes' | 'meal' | 'medicine' | 'custom';

export interface Reminder {
  id: string;
  title: string;
  preset: ReminderPreset;
  at: string;
  repeat: 'once' | 'daily';
  enabled: boolean;
}

export interface TimerConfig {
  focusMinutes: number;
  breakMinutes: number;
  rounds: number;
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
