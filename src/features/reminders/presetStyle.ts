import type { ReminderPreset } from '../../services';

/** Accent colour per preset, shared by the reminder list and the popup. */
export const PRESET_ACCENT: Record<ReminderPreset, string> = {
  'rest-eyes': 'var(--c-mint)',
  homework: 'var(--c-pink)',
  break: 'var(--c-lav)',
  'off-work': 'var(--c-lav)',
  'drink-water': 'var(--c-mint)',
  medicine: 'var(--c-yel)',
  custom: 'var(--c-pink)',
};
