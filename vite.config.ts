import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// three.js and R3F are split out automatically because the canvas is loaded with React.lazy.
// Relative base so the build works at any sub-path, e.g. GitHub Pages /<repo>/.
export default defineConfig({
  base: './',
  plugins: [react()],
});
