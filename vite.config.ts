import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Two entries: the public site at / and the admin panel at /admin/.
export default defineConfig({
    plugins: [react()],
    base: '/',
    build: {
        outDir: 'dist',
        rollupOptions: {
            input: { main: 'index.html', admin: 'admin/index.html' },
        },
    },
});
