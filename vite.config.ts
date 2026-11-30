import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Three entries: the shop page at / (browser), the shop app at /store/ (its own
// scope, so it can never capture the admin link) and the panel at /admin/.
export default defineConfig({
    plugins: [react()],
    base: '/',
    build: {
        outDir: 'dist',
        rollupOptions: {
            input: { main: 'index.html', store: 'store/index.html', admin: 'admin/index.html' },
        },
    },
});
