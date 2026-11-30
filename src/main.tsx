import React from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import './fonts.css';
import './style.css';
import './site.css';

createRoot(document.getElementById('root')!).render(<App />);

// PWA: register the service worker (offline shell + installable).
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('/sw.js').catch(() => { /* offline support unavailable */ });
    });
}
