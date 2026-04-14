import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// vite.config.ts preservado mas desactivado — usar vite.config.js
// Este ficheiro não é carregado quando vite.config.js existe no mesmo directório
export default defineConfig({
  plugins: [react()],
});
