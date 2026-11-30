// The panel's own door: a 4-digit PIN the owner picks on first open.
// It keeps the panel shut for someone who picks up the phone; the real
// protection for the site is the GitHub token, which only this device has.
const KEY = 'goldy-admin-lock-v1';
const LEN = 4;

interface Locked { hash: string }

const digest = (pin: string): string => {
    let h = 5381;
    for (let i = 0; i < pin.length; i += 1) h = ((h * 33) ^ pin.charCodeAt(i)) >>> 0;
    return `${h.toString(36)}.${pin.length}`;
};

const read = (): Locked | null => {
    try {
        const raw = localStorage.getItem(KEY);
        return raw ? (JSON.parse(raw) as Locked) : null;
    } catch {
        return null;
    }
};

export const PIN_LENGTH = LEN;
export const hasLock = (): boolean => read() !== null;
export const setLock = (pin: string) => {
    try { localStorage.setItem(KEY, JSON.stringify({ hash: digest(pin) })); } catch { /* private mode */ }
};
export const checkPin = (pin: string): boolean => {
    const locked = read();
    return !!locked && locked.hash === digest(pin);
};
export const clearLock = () => {
    try { localStorage.removeItem(KEY); } catch { /* private mode */ }
};
