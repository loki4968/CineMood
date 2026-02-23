import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    host: true, // listen on 0.0.0.0 so 127.0.0.1 and localhost both work
    strictPort: false, // try next port if 5173 is in use
  },
  optimizeDeps: {
    exclude: ['lucide-react'],
  },
});
