// Everything between a URL and the <video> element: hls.js for playlists, the browser itself for files.
import { useCallback, useEffect, useRef, useState } from 'react';
import type HlsType from 'hls.js';
import type { HlsIFramesOnly } from 'hls.js';

import type { CaptionFile } from './Player';

type HlsClass = typeof HlsType;
// Half a megabyte, so it is only fetched when there is a playlist to play.
let hlsModule: Promise<HlsClass> | null = null;
const loadHls = () => (hlsModule ??= import('hls.js').then(m => m.default).catch(e => { hlsModule = null; throw e; }));

export type Caption = { lang: string; label: string };
type Stream = {
    /** Heights on offer, best first. Empty for files, and where the browser plays HLS itself. */
    heights: number[];
    /** The height playing now. */
    height: number;
    captions: Caption[];
    failed: boolean;
};
const EMPTY: Stream = { heights: [], height: 0, captions: [], failed: false };

const isPlaylist = (src: string) => /\.m3u8($|[?#])/i.test(src);
const langOf = (t: { lang?: string; name: string }) => t.lang ?? t.name;

export function useStream(video: HTMLVideoElement | null, src: string | null, type: 'hls' | 'file' | undefined, start: number, quality: number, files?: CaptionFile[]) {
    const [state, setState] = useState<Stream>(EMPTY);
    const [attempt, setAttempt] = useState(0);
    const hls = useRef<HlsType | null>(null);
    const startRef = useRef(start);
    startRef.current = start;
    const qualityRef = useRef(quality);
    qualityRef.current = quality;
    const filesRef = useRef(files);
    filesRef.current = files;

    const pin = useCallback((height: number, now: boolean) => {
        const h = hls.current;
        if (!h) return;
        // The nearest at or below the choice: not every video has every height.
        const best = h.levels.reduce((b, l, i) => (l.height <= height && (b < 0 || l.height > h.levels[b].height) ? i : b), -1);
        const level = height ? (best < 0 ? 0 : best) : -1;
        // nextLevel replaces what is buffered ahead, so a choice shows within a second or two.
        if (now && level >= 0) h.nextLevel = level; else h.loadLevel = level;
    }, []);

    useEffect(() => {
        if (!video || !src) return;
        let gone = false;
        let own: HlsType | null = null;
        const ended = new AbortController();
        const recoveries: number[] = [];
        const from = attempt ? video.currentTime || startRef.current : startRef.current;
        setState(EMPTY);

        const fail = () => { if (!gone) setState(s => ({ ...s, failed: true })); };
        const native = () => {
            video.src = src;
            video.addEventListener('loadedmetadata', () => { if (from > 0) video.currentTime = from; }, { once: true, signal: ended.signal });
            video.addEventListener('error', fail, { once: true, signal: ended.signal });
        };
        const cleanUp = () => {
            gone = true;
            ended.abort();
            own?.destroy();
            if (hls.current === own) hls.current = null;
            video.removeAttribute('src');
            video.load();
        };

        if (type ? type === 'file' : !isPlaylist(src)) {
            setState({ ...EMPTY, captions: (filesRef.current ?? []).map(({ lang, label }) => ({ lang, label })) });
            native();
            return cleanUp;
        }
        loadHls().then(Hls => {
            if (gone) return;
            if (!Hls.isSupported()) { native(); return; }
            // iPhones hand out their media source only to a video that will not go to AirPlay.
            video.disableRemotePlayback = true;
            own = new Hls({ startPosition: from > 0 ? from : -1, capLevelToPlayerSize: true, maxDevicePixelRatio: 2, backBufferLength: 60, maxBufferLength: 40 });
            hls.current = own;
            // Player.tsx draws the captions, clear of the controls.
            own.subtitleDisplay = false;
            own.on(Hls.Events.MANIFEST_PARSED, () => {
                const heights = [...new Set(own!.levels.map(l => l.height))].filter(Boolean).sort((a, b) => b - a);
                setState(s => ({ ...s, heights }));
                if (qualityRef.current) pin(qualityRef.current, false);
            });
            own.on(Hls.Events.LEVEL_SWITCHED, (_e, d) => setState(s => ({ ...s, height: own!.levels[d.level]?.height ?? 0 })));
            own.on(Hls.Events.SUBTITLE_TRACKS_UPDATED, (_e, d) => setState(s => ({ ...s, captions: d.subtitleTracks.filter(t => !t.forced).map(t => ({ lang: langOf(t), label: t.name })) })));
            own.on(Hls.Events.ERROR, (_e, d) => {
                if (!d.fatal) return;
                const now = performance.now();
                recoveries.push(now);
                // Some streams need a media recovery or two to get going. More than four in ten seconds is a broken one.
                if (recoveries.filter(t => now - t < 10_000).length > 4) { own!.destroy(); fail(); return; }
                if (d.type === Hls.ErrorTypes.MEDIA_ERROR) own!.recoverMediaError();
                else if (d.type === Hls.ErrorTypes.NETWORK_ERROR) setTimeout(() => { if (!gone) own!.startLoad(); }, 800 * recoveries.length);
                else { own!.destroy(); fail(); }
            });
            own.loadSource(src);
            own.attachMedia(video);
        }).catch(() => { if (!gone) native(); });

        return cleanUp;
    }, [video, src, type, attempt, pin]);

    const setCaption = useCallback((lang: string) => {
        const h = hls.current;
        if (h) h.subtitleTrack = lang ? h.subtitleTracks.findIndex(t => !t.forced && langOf(t) === lang) : -1;
    }, []);
    return { ...state, hls, pin, setCaption, retry: useCallback(() => setAttempt(a => a + 1), []) };
}

/** The lines to show now, in the chosen language. */
export function useCues(video: HTMLVideoElement | null, lang: string): string[] {
    const [lines, setLines] = useState<string[]>([]);
    useEffect(() => {
        setLines([]);
        if (!video || !lang) return;
        const tracks = video.textTracks;
        const watched = new Set<TextTrack>();
        const draw = () => {
            const out: string[] = [];
            for (const t of Array.from(tracks)) {
                if (t.language !== lang || t.mode === 'disabled') continue;
                for (const c of Array.from(t.activeCues ?? [])) out.push(...(c as VTTCue).text.replace(/<[^>]+>/g, '').split('\n').filter(Boolean));
                if (out.length) break;
            }
            setLines(l => (l.join('\n') === out.join('\n') ? l : out));
        };
        const sync = () => {
            for (const t of Array.from(tracks)) {
                if (t.kind !== 'subtitles' && t.kind !== 'captions') continue;
                // Read but not drawn by the browser, whoever made the track.
                const want = t.language === lang ? 'hidden' : 'disabled';
                if (t.mode === 'showing' || (want === 'hidden' && t.mode !== 'hidden')) t.mode = want;
                if (!watched.has(t)) { watched.add(t); t.addEventListener('cuechange', draw); }
            }
            draw();
        };
        sync();
        tracks.addEventListener('addtrack', sync);
        tracks.addEventListener('change', sync);
        return () => {
            tracks.removeEventListener('addtrack', sync);
            tracks.removeEventListener('change', sync);
            watched.forEach(t => t.removeEventListener('cuechange', draw));
        };
    }, [video, lang]);
    return lines;
}

/**
 * The little picture over the timeline. Playlists with an I-frame stream carry their key frames
 * separately, and hls.js fetches those one at a time into a second, silent video. Without one,
 * only the time shows.
 */
export function usePreview(hls: React.RefObject<HlsType | null>, src: string | null) {
    const [el, setEl] = useState<HTMLVideoElement | null>(null);
    const [ready, setReady] = useState(false);
    const frames = useRef<{ player: HlsIFramesOnly; src: string | null } | null>(null);
    const last = useRef(-1);
    useEffect(() => {
        setReady(false);
        last.current = -1;
        return () => { frames.current?.player.destroy(); frames.current = null; };
    }, [src, el]);
    const show = useCallback((time: number) => {
        const at = Math.max(0, Math.round(time));
        if (!el || !hls.current || at === last.current) return;
        last.current = at;
        if (!frames.current) {
            const player = hls.current.createIFramePlayer();
            if (!player) return;
            frames.current = { player, src };
            // The smallest picture is plenty at this size.
            player.attachMedia(el);
            el.addEventListener('seeked', () => setReady(true));
            el.addEventListener('loadeddata', () => setReady(true));
        }
        frames.current.player.loadMediaAt(at);
    }, [el, hls, src]);
    return { ref: setEl, ready, show };
}
