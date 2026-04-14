import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],

  server: {
    port: 3000,
    host: '0.0.0.0',
    open: false,
  },

  build: {
    outDir: 'dist',
    sourcemap: false,
    chunkSizeWarningLimit: 2000,
    rollupOptions: {
      output: {
        manualChunks: {
          three: ['three'],
          react: ['react', 'react-dom'],
        },
      },
    },
  },

  // Inclui three para pré-optimização (era exclude — causava lentidão)
  optimizeDeps: {
    include: ['react', 'react-dom', 'three'],
  },

  define: {
    __APP_VERSION__: JSON.stringify('3.2.0'),
  },

  publicDir: 'public',
});