import { fileURLToPath } from 'node:url';
import { devvit } from '@devvit/start/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig(({ mode }) => {
  const localPlaytest = mode === 'local-playtest';

  return {
    define: { __LOCAL_PLAYTEST__: JSON.stringify(localPlaytest) },
    plugins: [
      react(),
      devvit(localPlaytest ? {
        client: { build: { outDir: fileURLToPath(new URL('./dist/playtest/client', import.meta.url)) } },
        server: { build: { outDir: fileURLToPath(new URL('./dist/playtest/server', import.meta.url)) } },
      } : {
        client: { build: { rollupOptions: { output: { sourcemapExcludeSources: true } } } },
      }),
    ],
  };
});
