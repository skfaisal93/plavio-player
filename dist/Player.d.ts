import React from 'react';
export type Neighbor = {
    title: string;
    /** In seconds, shown on the end screen. */
    duration?: number;
    onSelect: () => void;
};
/** What `hide` can take away. The rest only shows when its own option is given. */
export type Control = 'volume' | 'time' | 'title' | 'autoplay' | 'captions' | 'settings' | 'speed' | 'quality' | 'sleep' | 'pip' | 'fullscreen' | 'contextMenu';
export type CaptionFile = {
    src: string;
    lang: string;
    label: string;
};
export type PlayerHandle = {
    readonly video: HTMLVideoElement | null;
    play: () => void;
    pause: () => void;
    seek: (seconds: number) => void;
    currentTime: () => number;
};
export type PlayerProps = {
    /** An HLS playlist, or any file the browser can play. Null shows the loading state. */
    src: string | null;
    /** Only needed when the address does not end in .m3u8 but is a playlist, or the other way round. */
    type?: 'hls' | 'file';
    /** WebVTT files, for videos that are not HLS. HLS captions are found in the playlist. */
    captions?: CaptionFile[];
    /** Seconds. Read when `src` changes, so set the two together. */
    startAt?: number;
    /** Browsers often refuse this until the visitor has clicked something; a big play button shows then. */
    autoPlay?: boolean;
    title?: string;
    /** The second line on the lock screen: a series, a channel, an author. */
    subtitle?: string;
    poster?: string;
    /** Square picture for the lock screen. The poster is used without it. */
    artwork?: string;
    crossOrigin?: 'anonymous' | 'use-credentials';
    /** Any CSS colour, for the progress line and the main buttons. */
    accent?: string;
    previous?: Neighbor;
    next?: Neighbor;
    /** 'page' listens everywhere on the page, 'focus' only while the player has the focus. */
    hotkeys?: 'page' | 'focus' | 'off';
    /** Controls to leave out, together with their shortcuts and whatever the visitor chose for them before. */
    hide?: Control[];
    theater?: boolean;
    /** The theatre button only shows when this is given. The page does the resizing. */
    onTheaterChange?: (on: boolean) => void;
    /** Shows a back arrow on small players. */
    onBack?: () => void;
    /** Shows "Copy link" in the right-click menu. Gets the time for "at current time". */
    onCopyLink?: (seconds?: number) => void;
    onTimeUpdate?: (seconds: number) => void;
    onPause?: (seconds: number) => void;
    onEnded?: () => void;
    className?: string;
    /** Drawn over the picture instead of the controls, for an end screen of your own. */
    children?: React.ReactNode;
};
export declare const clock: (s: number) => string;
export declare const Player: React.ForwardRefExoticComponent<PlayerProps & React.RefAttributes<PlayerHandle>>;
