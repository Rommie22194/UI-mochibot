import type { AppEntry, Settings } from '../../services/contracts';
import { read, write } from '../../services/store';
import { emit } from '../../services/events';

export type Draft = Settings & { apps: AppEntry[] };

export const load = (): Draft => ({ ...read('settings'), apps: read('apps') });

export async function save({ apps, ...settings }: Draft): Promise<void> {
  write('settings', settings);
  write('apps', apps);
  await emit('settings:changed', { key: 'settings' });
  await emit('settings:changed', { key: 'apps' });
}

// ลบ API Key มีผลทันที โดยไม่บันทึกค่าอื่นที่ยังแก้ค้างอยู่
export async function clearApiKey(): Promise<void> {
  const s = read('settings');
  write('settings', { ...s, ai: { ...s.ai, apiKeySet: false } });
  await emit('settings:changed', { key: 'settings' });
}

export function checkApp(name: string, kind: AppEntry['kind'], target: string, apps: AppEntry[]) {
  if (!name) return 'name' as const;
  if (apps.some((a) => a.name.toLowerCase() === name.toLowerCase())) return 'duplicate' as const;
  if (kind === 'program') return target ? null : ('target' as const);
  return /^https:\/\/[^\s/]+\.[^\s]+$/i.test(target) ? null : ('https' as const);
}

// จำลองการทดสอบ: สั้นกว่า 10 ตัว = ไม่ถูกต้อง (ไม่เก็บตัว key ลง store)
export async function testKey(key: string) {
  await new Promise((r) => setTimeout(r, 800));
  if (!key) return 'empty' as const;
  if (!navigator.onLine) return 'offline' as const;
  return key.length < 10 ? ('invalid' as const) : ('ok' as const);
}
