import { inTauri } from '../../services';

/** ลากเมื่อเมาส์ขยับเกิน 4px เท่านั้น การคลิกเฉย ๆ จึงยังใช้ทักทายได้ */
export function enableDrag(
  stage: HTMLElement,
  handle: HTMLElement,
  hooks: { click: () => void; drag: () => void },
): void {
  handle.addEventListener('pointerdown', (down) => {
    if (down.button !== 0) return;
    const box = stage.getBoundingClientRect();
    let dragging = false;
    const stop = () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
    };
    const move = async (e: PointerEvent) => {
      // ปุ่มถูกปล่อยระหว่างที่ระบบปฏิบัติการลากหน้าต่าง
      if (e.buttons === 0) return stop();
      if (!dragging && Math.hypot(e.clientX - down.clientX, e.clientY - down.clientY) < 4) return;
      if (!dragging) hooks.drag();
      dragging = true;
      if (inTauri) {
        stop();
        const { getCurrentWindow } = await import('@tauri-apps/api/window');
        await getCurrentWindow().startDragging();
        return;
      }
      stage.style.left = `${box.left + e.clientX - down.clientX}px`;
      stage.style.top = `${box.top + e.clientY - down.clientY}px`;
    };
    const up = () => {
      stop();
      if (!dragging) hooks.click();
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
  });
}

/** เดินแนวนอนหนึ่งช่วง คืนเมื่อถึงปลายทางหรือถูกสั่งหยุด */
export async function walk(
  stage: HTMLElement,
  onDirection: (dir: 1 | -1) => void,
  stopped: () => boolean,
): Promise<void> {
  let x: number;
  let min = 0;
  let max: number;
  let scale = 1;
  let place: (x: number) => Promise<void> | void;

  if (inTauri) {
    const { getCurrentWindow, currentMonitor } = await import('@tauri-apps/api/window');
    const { PhysicalPosition } = await import('@tauri-apps/api/dpi');
    const win = getCurrentWindow();
    const [pos, size, monitor] = await Promise.all([
      win.outerPosition(),
      win.outerSize(),
      currentMonitor(),
    ]);
    if (!monitor) return;
    x = pos.x;
    min = monitor.position.x;
    max = min + monitor.size.width - size.width;
    scale = monitor.scaleFactor;
    place = (next) => win.setPosition(new PhysicalPosition(Math.round(next), pos.y));
  } else {
    x = stage.getBoundingClientRect().left;
    max = window.innerWidth - stage.offsetWidth;
    place = (next) => void (stage.style.left = `${next}px`);
  }

  const distance = (80 + Math.random() * 120) * scale;
  let dir: 1 | -1 = Math.random() < 0.5 ? -1 : 1;
  if (x + distance * dir < min || x + distance * dir > max) dir = dir === 1 ? -1 : 1;
  const target = Math.min(max, Math.max(min, x + distance * dir));
  onDirection(dir);

  let last = performance.now();
  while (!stopped() && x !== target) {
    const now = await new Promise<number>(requestAnimationFrame);
    const step = ((now - last) / 1000) * 60 * scale;
    last = now;
    if (stopped()) return;
    x = dir === 1 ? Math.min(target, x + step) : Math.max(target, x - step);
    await place(x);
  }
}
