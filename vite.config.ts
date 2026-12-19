import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  plugins: [react()],
  server: {
    // adb reverse forwards to the host's 127.0.0.1, so don't bind to ::1 only.
    host: '127.0.0.1',
    // dev only: the GSI address search sends no CORS headers (the app calls it natively)
    proxy: {
      '/gsi': {
        target: 'https://msearch.gsi.go.jp',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/gsi/, '/address-search/AddressSearch'),
      },
    },
  },
  build: { outDir: 'dist' },
  test: { include: ['tests/**/*.test.ts'] },
});
