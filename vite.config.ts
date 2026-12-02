import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// three.js and R3F are split out automatically because the canvas is loaded with React.lazy.
export default defineConfig({
  plugins: [react()],
});
