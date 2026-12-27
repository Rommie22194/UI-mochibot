export interface DemoFlags {
  offline: boolean;
  noMicrophone: boolean;
  deviceMuted: boolean;
}

const KEY = 'mochibot:demo';
const OFF: DemoFlags = { offline: false, noMicrophone: false, deviceMuted: false };

function load(): DemoFlags {
  try {
    return { ...OFF, ...JSON.parse(localStorage.getItem(KEY) ?? '{}') };
  } catch {
    return { ...OFF };
  }
}

export const demo = {
  get: load,
  set(patch: Partial<DemoFlags>): DemoFlags {
    const next = { ...load(), ...patch };
    localStorage.setItem(KEY, JSON.stringify(next));
    window.dispatchEvent(new CustomEvent('mochibot:demo', { detail: next }));
    return next;
  },
  onChange(handler: (flags: DemoFlags) => void): () => void {
    const local = (e: Event) => handler((e as CustomEvent<DemoFlags>).detail);
    const remote = (e: StorageEvent) => e.key === KEY && handler(load());
    window.addEventListener('mochibot:demo', local);
    window.addEventListener('storage', remote);
    return () => {
      window.removeEventListener('mochibot:demo', local);
      window.removeEventListener('storage', remote);
    };
  },
};
