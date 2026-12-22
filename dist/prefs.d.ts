declare const DEFAULTS: {
    volume: number;
    muted: boolean;
    rate: number;
    /** A height in pixels that playback stays on, or 0 to follow the connection. */
    quality: number;
    /** A caption language, or '' for none. */
    captions: string;
    lastCaptions: string;
    captionSize: number;
    /** Show the time left instead of the time played. */
    remaining: boolean;
    /** Go on to the next video by itself. */
    autoplay: boolean;
};
export type Prefs = typeof DEFAULTS;
declare const read: () => Prefs;
export declare const setPrefs: (next: Partial<Prefs>) => void;
export declare const getPrefs: typeof read;
export declare const usePrefs: () => Prefs;
export {};
