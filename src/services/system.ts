import { demo } from './demo';
import { inTauri } from './tauri';

export async function openUrl(url: string): Promise<void> {
  if (!url.startsWith('https://')) throw new Error('ต้องเป็นลิงก์ https:// เท่านั้น');
  if (inTauri) {
    const { openUrl: tauriOpenUrl } = await import('@tauri-apps/plugin-opener');
    await tauriOpenUrl(url);
    return;
  }
  window.open(url, '_blank', 'noopener');
}

export type SoundName = 'chime' | 'bell' | 'pop';

export function playSound(name: SoundName, volume = 70): void {
  if (demo.get().deviceMuted) return;
  const freq = { chime: 880, bell: 660, pop: 520 }[name];
  const ctx = new AudioContext();
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(volume / 400, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.6);
  osc.connect(gain).connect(ctx.destination);
  osc.start();
  osc.stop(ctx.currentTime + 0.6);
}
