// What the viewer chose in the player, kept in localStorage and shared by every player on the site.
import { useSyncExternalStore } from 'react';

const DEFAULTS = {
    volume: 1, muted: false, rate: 1,
    /** A height in pixels that playback stays on, or 0 to follow the connection. */
    quality: 0,
    /** A caption language, or '' for none. */
    captions: '', lastCaptions: '', captionSize: 1,
    /** Show the time left instead of the time played. */
    remaining: false,
    /** Go on to the next video by itself. */
    autoplay: true,
};
export type Prefs = typeof DEFAULTS;

const KEY = 'plavio-player';
let prefs: Prefs | null = null;
const listeners = new Set<() => void>();

const read = (): Prefs => {
    if (!prefs) {
        try { prefs = { ...DEFAULTS, ...JSON.parse(localStorage.getItem(KEY) ?? '{}') }; } catch { prefs = DEFAULTS; }
    }
    return prefs!;
};
export const setPrefs = (next: Partial<Prefs>) => {
    prefs = { ...read(), ...next };
    try { localStorage.setItem(KEY, JSON.stringify(prefs)); } catch { /* private window: kept for this visit */ }
    listeners.forEach(l => l());
};
export const getPrefs = read;
export const usePrefs = (): Prefs => useSyncExternalStore(l => { listeners.add(l); return () => listeners.delete(l); }, read, () => DEFAULTS);
