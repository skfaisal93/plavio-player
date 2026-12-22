import type HlsType from 'hls.js';
import type { CaptionFile } from './Player';
export type Caption = {
    lang: string;
    label: string;
};
export declare function useStream(video: HTMLVideoElement | null, src: string | null, type: 'hls' | 'file' | undefined, start: number, quality: number, files?: CaptionFile[]): {
    /** Heights on offer, best first. Empty for files, and where the browser plays HLS itself. */
    heights: number[];
    /** The height playing now. */
    height: number;
    captions: Caption[];
    failed: boolean;
    hls: import("react").RefObject<HlsType | null>;
    pin: (height: number, now: boolean) => void;
    setCaption: (lang: string) => void;
    retry: () => void;
};
/** The lines to show now, in the chosen language. */
export declare function useCues(video: HTMLVideoElement | null, lang: string): string[];
/**
 * The little picture over the timeline. Playlists with an I-frame stream carry their key frames
 * separately, and hls.js fetches those one at a time into a second, silent video. Without one,
 * only the time shows.
 */
export declare function usePreview(hls: React.RefObject<HlsType | null>, src: string | null): {
    ref: import("react").Dispatch<import("react").SetStateAction<HTMLVideoElement | null>>;
    ready: boolean;
    show: (time: number) => void;
};
