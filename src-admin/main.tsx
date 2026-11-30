import React from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import '../src/fonts.css';
import './style.css';

// The panel is its own installable app: same offline shell, own icon and name.
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker
            .register('/sw.js', { updateViaCache: 'none' })
            .then((reg) => { reg.update().catch(() => { /* offline only */ }); })
            .catch(() => { /* offline support unavailable */ });
    });
}

createRoot(document.getElementById('root')!).render(<App />);
