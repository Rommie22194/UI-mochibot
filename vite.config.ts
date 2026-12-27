import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

const windows = ['character', 'chat', 'reminders', 'popup', 'settings', 'games'] as const;

export default defineConfig({
  clearScreen: false,
  server: { port: 1420, strictPort: true, watch: { ignored: ['**/src-tauri/**'] } },
  envPrefix: ['VITE_', 'TAURI_ENV_'],
  build: {
    target: 'es2022',
    rollupOptions: {
      input: Object.fromEntries(
        windows.map((w) => [
          w,
          fileURLToPath(new URL(`src/windows/${w}/index.html`, import.meta.url)),
        ]),
      ),
    },
  },
  test: {
    environment: 'jsdom',
    include: ['tests/**/*.test.ts'],
    setupFiles: ['tests/setup.ts'],
  },
});
