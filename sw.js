/* Goldy Optics service worker — offline shell + installable PWA. */
const CACHE = 'goldy-optics-v7';
const SHELL = ['/', '/index.html', '/store/', '/manifest.webmanifest', '/icons/icon-192.png', '/icons/icon-512.png',
    '/admin/', '/admin/index.html', '/admin-manifest.webmanifest'];

self.addEventListener('install', (event) => {
    event.waitUntil((async () => {
        const cache = await caches.open(CACHE);
        await Promise.all(SHELL.map((url) => cache.add(url).catch(() => {})));
        self.skipWaiting();
    })());
});

self.addEventListener('activate', (event) => {
    event.waitUntil((async () => {
        const keys = await caches.keys();
        await Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)));
        await self.clients.claim();
    })());
});

self.addEventListener('fetch', (event) => {
    const req = event.request;
    if (req.method !== 'GET') return;
    const url = new URL(req.url);
    if (url.origin !== self.location.origin) return;

    // Pages: network first, cached shell when offline.
    if (req.mode === 'navigate') {
        const isAdmin = url.pathname === '/admin' || url.pathname.startsWith('/admin/');
        const key = isAdmin ? '/admin/index.html' : '/index.html';
        event.respondWith((async () => {
            try {
                // No-store: a new deploy must reach the browser at once, even when
                // the host sends a long cache lifetime for HTML.
                const fresh = await fetch(req, { cache: 'no-store' });
                const cache = await caches.open(CACHE);
                if (fresh && fresh.status === 200) cache.put(key, fresh.clone()).catch(() => {});
                return fresh;
            } catch {
                const cache = await caches.open(CACHE);
                return (await cache.match(key)) || Response.error();
            }
        })());
        return;
    }

    // Assets: serve the cached copy at once, then refresh it in the background,
    // so a replaced photo or drawing reaches the phone on the next visit instead
    // of being pinned forever by a stable file name.
    event.respondWith((async () => {
        const cache = await caches.open(CACHE);
        const hit = await cache.match(req);
        const network = fetch(req).then((fresh) => {
            if (fresh && fresh.status === 200 && fresh.type === 'basic') cache.put(req, fresh.clone()).catch(() => {});
            return fresh;
        }).catch(() => null);
        if (hit) {
            event.waitUntil(network);
            return hit;
        }
        return (await network) || Response.error();
    })());
});
