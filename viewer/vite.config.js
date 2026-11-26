import { defineConfig } from 'vite';

export default defineConfig({
  base: './',
  preview: { host: '127.0.0.1', port: 32643, strictPort: true },
  build: {
    target: 'es2022',
    sourcemap: true,
    assetsInlineLimit: 0,
    chunkSizeWarningLimit: 900,
  },
  server: {
    host: '127.0.0.1',
    port: 32643,
    strictPort: true,
    watch: {
      ignored: ['**/.tmp/**', '**/reports/**', '**/public/robot/meshes/**', '**/public/policy/*.bin', '**/node_modules/**'],
    },
  },
});
