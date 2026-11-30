// Small line icons in the site's own style: 24px, currentColor, 1.7 stroke.
const base = { width: 20, height: 20, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.7, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, 'aria-hidden': true, focusable: false };

export const IconCar = () => (
    <svg {...base}>
        <path d="M3 13.5 4.7 8.2A2 2 0 0 1 6.6 6.8h10.8a2 2 0 0 1 1.9 1.4L21 13.5" />
        <path d="M3 13.5h18v4.2a1 1 0 0 1-1 1h-1.6a1 1 0 0 1-1-1v-.8H6.6v.8a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z" />
        <path d="M6.5 16.2h.01M17.5 16.2h.01" />
    </svg>
);

export const IconGlasses = () => (
    <svg {...base}>
        <circle cx="6.5" cy="14" r="3.4" />
        <circle cx="17.5" cy="14" r="3.4" />
        <path d="M9.9 13.4c.7-.6 1.5-.9 2.1-.9s1.4.3 2.1.9" />
        <path d="M3.1 13.4 4 9.6M20.9 13.4 20 9.6" />
    </svg>
);

export const IconDownload = () => (
    <svg {...base}>
        <path d="M12 4v10" />
        <path d="m8 10.5 4 4 4-4" />
        <path d="M5 19h14" />
    </svg>
);
