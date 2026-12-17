import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  plugins: [react()],
  // adb reverse forwards to the host's 127.0.0.1, so don't bind to ::1 only.
  server: { host: '127.0.0.1' },
  build: { outDir: 'dist' },
  test: { include: ['tests/**/*.test.ts'] },
});
