import type { WindowName } from './contracts';
import { inTauri } from './tauri';

export async function openWindow(name: WindowName): Promise<void> {
  if (inTauri) {
    const { WebviewWindow } = await import('@tauri-apps/api/webviewWindow');
    const win = await WebviewWindow.getByLabel(name);
    await win?.show();
    await win?.unminimize();
    await win?.setFocus();
    return;
  }
  window.open(`/src/windows/${name}/index.html`, name, 'width=900,height=700');
}

export async function closeWindow(name: WindowName): Promise<void> {
  if (inTauri) {
    const { WebviewWindow } = await import('@tauri-apps/api/webviewWindow');
    await (await WebviewWindow.getByLabel(name))?.hide();
    return;
  }
  if (window.name === name) window.close();
}

export async function minimizeWindow(name: WindowName): Promise<void> {
  if (!inTauri) return;
  const { WebviewWindow } = await import('@tauri-apps/api/webviewWindow');
  await (await WebviewWindow.getByLabel(name))?.minimize();
}

export async function quitApp(): Promise<void> {
  if (inTauri) {
    const { invoke } = await import('@tauri-apps/api/core');
    await invoke('quit_app');
    return;
  }
  window.close();
}

const INTERACTIVE = 'button, a, input, select, textarea, [role="switch"], [role="tab"]';

/** Lets the user move the window by dragging `el` or anything inside it, except controls. */
export function makeDraggable<T extends HTMLElement>(el: T): T {
  el.style.cursor = 'grab';
  el.addEventListener('pointerdown', async (e) => {
    if (e.button !== 0 || (e.target as Element).closest(INTERACTIVE)) return;
    if (!inTauri) return;
    const { getCurrentWindow } = await import('@tauri-apps/api/window');
    await getCurrentWindow().startDragging();
  });
  return el;
}
