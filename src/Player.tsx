// The player: the video element, its controls, menus, keyboard and touch.
// It plays one video at a time. Which one comes next, and what to remember, is up to the page.
import React, { forwardRef, useCallback, useEffect, useImperativeHandle, useRef, useState } from 'react';

import { G, type Glyph } from './icons';
import { getPrefs, setPrefs, usePrefs } from './prefs';
import { useCues, usePreview, useStream } from './stream';
import css from './Player.module.css';

export type Neighbor = {
    title: string;
    /** In seconds, shown on the end screen. */
    duration?: number;
    onSelect: () => void;
};
/** What `hide` can take away. The rest only shows when its own option is given. */
export type Control = 'volume' | 'time' | 'title' | 'autoplay' | 'captions' | 'settings' | 'speed' | 'quality' | 'sleep' | 'pip' | 'fullscreen' | 'contextMenu';
export type CaptionFile = { src: string; lang: string; label: string };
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

const SPEEDS = [0.25, 0.5, 0.75, 1, 1.25, 1.5, 1.75, 2];
const SLEEPS = [10, 15, 30, 45, 60];
const SIZES = [['Small', 0.8], ['Normal', 1], ['Large', 1.3], ['Extra large', 1.7]] as const;
const IDLE_MS = 2800;
const coarse = () => matchMedia('(pointer: coarse)').matches;

export const clock = (s: number): string => {
    const t = Math.max(0, Math.floor(Number.isFinite(s) ? s : 0));
    const h = Math.floor(t / 3600), m = Math.floor((t % 3600) / 60);
    return `${h ? `${h}:${String(m).padStart(2, '0')}` : m}:${String(t % 60).padStart(2, '0')}`;
};
const speedName = (r: number) => (r === 1 ? 'Normal' : `${r}x`);

/** Re-renders with the media's own events, a few times a second at most. */
function useMedia<T>(video: HTMLVideoElement | null, events: string, read: (v: HTMLVideoElement) => T, first: T): T {
    const [value, setValue] = useState(first);
    const readRef = useRef(read);
    readRef.current = read;
    useEffect(() => {
        if (!video) return;
        const update = () => setValue(readRef.current(video));
        update();
        const list = events.split(' ');
        list.forEach(e => video.addEventListener(e, update));
        return () => list.forEach(e => video.removeEventListener(e, update));
    }, [video, events]);
    return value;
}

// With several players on a page, the keyboard belongs to the one used last.
let active: object | null = null;

/** The layout follows the player's own width, so it also fits in a sidebar. */
function useSize(box: React.RefObject<HTMLDivElement | null>) {
    const [size, setSize] = useState({ compact: false, narrow: false });
    useEffect(() => {
        if (!box.current) return;
        const o = new ResizeObserver(([e]) => {
            const w = e.contentRect.width, compact = w < 600 || coarse(), narrow = w < 860;
            setSize(s => (s.compact === compact && s.narrow === narrow ? s : { compact, narrow }));
        });
        o.observe(box.current);
        return () => o.disconnect();
    }, [box]);
    return size;
}

type Bezel = { n: number; icon?: Glyph; text?: string; side?: 'left' | 'right' };

export const Player = forwardRef<PlayerHandle, PlayerProps>(function Player(p, ref) {
    const [video, setVideo] = useState<HTMLVideoElement | null>(null);
    const box = useRef<HTMLDivElement>(null);
    const prefs = usePrefs();
    const { autoplay } = prefs;
    const { hotkeys = 'page' } = p;
    const { compact, narrow } = useSize(box);
    const me = useRef({}).current;
    const claim = useCallback(() => { active = me; }, [me]);
    useEffect(() => { active ??= me; return () => { if (active === me) active = null; }; }, [me]);
    const hidden = (c: Control) => !!p.hide?.includes(c);
    // Without its button a saved choice could never be undone: a muted player would stay muted.
    const volume = hidden('volume') ? 1 : prefs.volume;
    const muted = !hidden('volume') && prefs.muted;
    const rate = hidden('speed') ? 1 : prefs.rate;
    const lang = hidden('captions') ? '' : prefs.captions;
    const stream = useStream(video, p.src, p.type, p.startAt ?? 0, hidden('quality') ? 0 : prefs.quality, p.captions);
    const lines = useCues(video, lang);

    const paused = useMedia(video, 'play pause playing ended emptied', v => v.paused, true);
    const ended = useMedia(video, 'play playing ended seeking emptied', v => v.ended, false);
    const duration = useMedia(video, 'durationchange loadedmetadata emptied', v => (Number.isFinite(v.duration) ? v.duration : 0), 0);
    const [waiting, setWaiting] = useState(true);
    /** Waiting for a press: not started yet, or the browser said no. */
    const [blocked, setBlocked] = useState(!p.autoPlay);
    const [over, setOver] = useState(false);
    const [full, setFull] = useState(false);
    const [pip, setPip] = useState(false);
    const [loop, setLoop] = useState(false);
    const [menu, setMenu] = useState<Page | null>(null);
    const [context, setContext] = useState<{ x: number; y: number } | null>(null);
    const [stats, setStats] = useState(false);
    const [help, setHelp] = useState(false);
    const [bezel, setBezel] = useState<Bezel | null>(null);
    const [fast, setFast] = useState(false);
    const [sleepAt, setSleepAt] = useState<number | 'end' | null>(null);

    // The latest props, for listeners that are attached once.
    const cb = useRef(p);
    cb.current = p;

    const flash = useCallback((b: Omit<Bezel, 'n'>) => setBezel(o => ({ ...b, n: (o?.n ?? 0) + 1 })), []);
    useEffect(() => {
        if (!bezel) return;
        const t = setTimeout(() => setBezel(null), 700);
        return () => clearTimeout(t);
    }, [bezel]);

    // ---- what the buttons do ----------------------------------------------------------------

    const play = useCallback(() => {
        video?.play().then(() => setBlocked(false)).catch((e: Error) => { if (e.name === 'NotAllowedError') setBlocked(true); });
    }, [video]);
    const toggle = useCallback((show = true) => {
        if (!video) return;
        const going = video.paused;
        if (going) play(); else video.pause();
        if (show) flash({ icon: going ? 'play' : 'pause' });
    }, [video, play, flash]);
    const seek = useCallback((to: number) => {
        if (!video) return;
        video.currentTime = Math.min(Math.max(0, to), Number.isFinite(video.duration) ? video.duration - 0.1 : to);
    }, [video]);
    const hop = useRef({ at: 0, sum: 0 });
    const jump = useCallback((by: number) => {
        if (!video) return;
        // Quick repeats add up on screen: 10, 20, 30 seconds.
        const now = performance.now(), h = hop.current;
        h.sum = now - h.at < 700 && Math.sign(h.sum) === Math.sign(by) ? h.sum + by : by;
        h.at = now;
        seek(video.currentTime + by);
        flash({ icon: by > 0 ? 'ahead' : 'behind', text: `${Math.abs(h.sum)} seconds`, side: by > 0 ? 'right' : 'left' });
    }, [video, seek, flash]);
    const setVolume = useCallback((v: number, show = false) => {
        const volume = Math.round(Math.min(1, Math.max(0, v)) * 100) / 100;
        setPrefs({ volume: volume || getPrefs().volume, muted: volume === 0 });
        if (show) flash({ icon: volume === 0 ? 'muted' : 'volume', text: `${Math.round(volume * 100)}%` });
    }, [flash]);
    const mute = useCallback(() => {
        const muted = !getPrefs().muted;
        setPrefs({ muted });
        flash({ icon: muted ? 'muted' : 'volume' });
    }, [flash]);
    const setRate = useCallback((rate: number, show = false) => {
        setPrefs({ rate });
        if (show) flash({ icon: 'speed', text: `${rate}x` });
    }, [flash]);
    const fullscreen = useCallback(() => {
        const el = box.current as (HTMLDivElement & { webkitRequestFullscreen?: () => void }) | null;
        const doc = document as Document & { webkitExitFullscreen?: () => void; webkitFullscreenElement?: Element };
        if (doc.fullscreenElement || doc.webkitFullscreenElement) { (doc.exitFullscreen ?? doc.webkitExitFullscreen)?.call(doc); return; }
        if (el?.requestFullscreen) {
            el.requestFullscreen().then(() => (screen.orientation as any)?.lock?.('landscape')?.catch(() => {})).catch(() => {});
        } else if (el?.webkitRequestFullscreen) el.webkitRequestFullscreen();
        // iPhones give full screen to the video alone, with their own controls.
        else (video as any)?.webkitEnterFullscreen?.();
    }, [video]);
    const mini = useCallback(() => {
        if (document.pictureInPictureElement) document.exitPictureInPicture().catch(() => {});
        else video?.requestPictureInPicture?.().catch(() => {});
    }, [video]);
    const theater = useCallback(() => cb.current.onTheaterChange?.(!cb.current.theater), []);
    const captions = useCallback((lang: string) => {
        setPrefs(lang ? { captions: lang, lastCaptions: lang } : { captions: '' });
    }, []);
    const toggleCaptions = useCallback(() => {
        if (!stream.captions.length) return;
        const { captions: on, lastCaptions } = getPrefs();
        const pick = stream.captions.find(c => c.lang === lastCaptions) ?? stream.captions.find(c => c.lang === 'en') ?? stream.captions[0];
        captions(on ? '' : pick.lang);
        flash({ icon: 'captions', text: on ? 'Captions off' : `Captions: ${pick.label}` });
    }, [stream.captions, captions, flash]);
    const quality = useCallback((height: number) => { setPrefs({ quality: height }); stream.pin(height, true); }, [stream.pin]);

    useImperativeHandle(ref, () => ({ video, play, seek, pause: () => video?.pause(), currentTime: () => video?.currentTime ?? 0 }), [video, play, seek]);

    // ---- keeping the element in step -------------------------------------------------------------

    useEffect(() => { if (video) { video.volume = volume; video.muted = muted; } }, [video, volume, muted]);
    // A new source resets the rate, so it is set again each time one loads.
    const loads = useMedia(video, 'loadedmetadata', v => v.currentSrc, '');
    useEffect(() => { if (video) { video.defaultPlaybackRate = rate; video.playbackRate = fast ? 2 : rate; } }, [video, rate, fast, loads]);
    useEffect(() => { if (video) video.loop = loop; }, [video, loop]);
    // Hidden while a quality is pinned: back to following the connection, and the other way round.
    const autoOnly = hidden('quality');
    useEffect(() => { stream.pin(autoOnly ? 0 : getPrefs().quality, true); }, [stream.pin, autoOnly]);
    // A remembered language this video does not have stays remembered for the next one.
    useEffect(() => { stream.setCaption(lang); }, [stream.setCaption, stream.captions, lang]);

    // The first video waits for a press unless autoPlay is on. The ones after it just carry on.
    const starting = useRef(false);
    const started = useRef(false);
    useEffect(() => {
        const go = !!p.autoPlay || started.current;
        starting.current = !!p.src && go;
        setWaiting(true); setBlocked(!go); setOver(false);
    }, [p.src]);
    const finish = useRef(() => {});
    finish.current = () => {
        p.onEnded?.();
        if (sleepAt === 'end') { setSleepAt(null); flash({ icon: 'moon', text: 'Sleep timer ended' }); return; }
        if (!p.next || p.children) return;
        // In a background tab or the small window nobody is there to press anything.
        if (autoplay && (document.hidden || document.pictureInPictureElement)) p.next.onSelect(); else setOver(true);
    };
    useEffect(() => {
        if (!video) return;
        const on = (names: string, fn: () => void) => {
            names.split(' ').forEach(n => video.addEventListener(n, fn));
            return () => names.split(' ').forEach(n => video.removeEventListener(n, fn));
        };
        const off = [
            on('canplay', () => { setWaiting(false); if (starting.current) { starting.current = false; play(); } }),
            on('playing seeked', () => setWaiting(video.readyState < 3)),
            on('playing', () => { started.current = true; claim(); setBlocked(false); }),
            on('playing seeking emptied', () => setOver(false)),
            on('waiting seeking emptied', () => setWaiting(true)),
            on('timeupdate', () => { if (!video.seeking && video.currentTime > 0) cb.current.onTimeUpdate?.(video.currentTime); }),
            on('pause', () => { if (!video.ended) cb.current.onPause?.(video.currentTime); }),
            on('ended', () => finish.current()),
            on('enterpictureinpicture', () => setPip(true)),
            on('leavepictureinpicture', () => setPip(false)),
        ];
        return () => off.forEach(f => f());
    }, [video, play, claim]);

    useEffect(() => {
        const on = () => setFull(!!box.current && (document.fullscreenElement ?? (document as any).webkitFullscreenElement) === box.current);
        document.addEventListener('fullscreenchange', on);
        document.addEventListener('webkitfullscreenchange', on);
        return () => { document.removeEventListener('fullscreenchange', on); document.removeEventListener('webkitfullscreenchange', on); };
    }, []);

    // Sleep: pause at the time, or let this video be the last.
    useEffect(() => {
        if (typeof sleepAt !== 'number') return;
        const t = setTimeout(() => { video?.pause(); setSleepAt(null); flash({ icon: 'moon', text: 'Sleep timer ended' }); }, sleepAt - Date.now());
        return () => clearTimeout(t);
    }, [sleepAt, video, flash]);

    // The keyboard's media keys, headphones and the phone's lock screen.
    useEffect(() => {
        const ms = navigator.mediaSession;
        // One set of keys for the whole page, so only a player that is playing takes them.
        if (!ms || !video || paused) return;
        const art = p.artwork ?? p.poster;
        ms.metadata = new MediaMetadata({ title: p.title ?? '', artist: p.subtitle ?? '', artwork: art ? [{ src: art }] : [] });
        const set = (a: MediaSessionAction, h: MediaSessionActionHandler | null) => { try { ms.setActionHandler(a, h); } catch { /* not known here */ } };
        set('play', play);
        set('pause', () => video.pause());
        set('seekbackward', () => seek(video.currentTime - 10));
        set('seekforward', () => seek(video.currentTime + 10));
        set('seekto', d => { if (d.seekTime != null) seek(d.seekTime); });
        set('previoustrack', p.previous ? () => cb.current.previous?.onSelect() : null);
        set('nexttrack', p.next ? () => cb.current.next?.onSelect() : null);
    }, [video, paused, p.title, p.subtitle, p.artwork, p.poster, !!p.previous, !!p.next, play, seek]);
    // Left in place while paused, or the lock screen loses its play button.
    useEffect(() => () => {
        const ms = navigator.mediaSession;
        if (!ms || !started.current) return;
        (['play', 'pause', 'seekbackward', 'seekforward', 'seekto', 'previoustrack', 'nexttrack'] as MediaSessionAction[]).forEach(a => { try { ms.setActionHandler(a, null); } catch { /* not known here */ } });
        ms.metadata = null;
    }, []);

    // ---- showing and hiding the controls -----------------------------------------------------------

    const [awake, setAwake] = useState(true);
    const nap = useRef<ReturnType<typeof setTimeout>>(undefined);
    const wake = useCallback(() => {
        setAwake(true);
        clearTimeout(nap.current);
        nap.current = setTimeout(() => setAwake(false), IDLE_MS);
    }, []);
    useEffect(() => () => clearTimeout(nap.current), []);
    useEffect(() => { wake(); }, [paused, wake]);
    const busy = !!menu || !!context || blocked;
    const shown = awake || paused || busy;

    // ---- the picture: mouse and touch ------------------------------------------------------------

    const press = useRef<{ timer: ReturnType<typeof setTimeout>; held: boolean } | null>(null);
    const tap = useRef({ at: 0, x: 0 });
    const release = () => {
        if (!press.current) return false;
        clearTimeout(press.current.timer);
        const held = press.current.held;
        press.current = null;
        if (held) setFast(false);
        return held;
    };
    const onDown = (e: React.PointerEvent) => {
        if (e.button !== 0) return;
        // Held down: twice the speed until let go.
        const state = { held: false, timer: setTimeout(() => { if (video && !video.paused && !hidden('speed')) { state.held = true; setFast(true); } }, 500) };
        press.current = state;
    };
    const onUp = (e: React.PointerEvent) => {
        if (e.button !== 0) return;
        if (release()) return;
        if (menu || context) { setMenu(null); setContext(null); return; }
        if (e.pointerType === 'mouse') { toggle(); return; }
        const r = e.currentTarget.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width, now = performance.now();
        const twice = now - tap.current.at < 320 && Math.abs(x - tap.current.x) < 0.25;
        // Still counting from the last double tap: one more tap adds another ten.
        const again = now - hop.current.at < 700;
        tap.current = { at: now, x };
        if ((twice || again) && x < 0.36) { jump(-10); return; }
        if ((twice || again) && x > 0.64) { jump(10); return; }
        if (shown && !paused) { clearTimeout(nap.current); setAwake(false); } else wake();
    };

    // ---- keyboard ---------------------------------------------------------------------------------

    useEffect(() => {
        if (hotkeys === 'off') return;
        const onKey = (e: KeyboardEvent) => {
            const t = e.target instanceof Element ? e.target : document.body;
            if (!video || e.metaKey || e.ctrlKey || e.altKey || t.closest('input:not([type=range]), textarea, select, [contenteditable=true]')) return;
            const inside = !!box.current?.contains(t) || full;
            if (!inside && (hotkeys === 'focus' || active !== me || t.closest('dialog, [role=dialog]'))) return;
            const button = t.closest('button, a, [role=slider], input');
            const k = e.key;
            const control = KEY_CONTROLS[k.toLowerCase()];
            if (control && cb.current.hide?.includes(control)) return;
            let did = true;
            if (k === ' ' && button) return;
            if (k === 'Enter' && button) return;
            if (k === ' ' || k === 'k' || k === 'K') toggle();
            else if (k === 'j' || k === 'J') jump(-10);
            else if (k === 'l' || k === 'L') jump(10);
            else if (k === 'ArrowLeft') jump(-5);
            else if (k === 'ArrowRight') jump(5);
            // Up and down scroll the page unless the player has the focus.
            else if (k === 'ArrowUp' && inside && !menu) setVolume((getPrefs().muted ? 0 : getPrefs().volume) + 0.05, true);
            else if (k === 'ArrowDown' && inside && !menu) setVolume((getPrefs().muted ? 0 : getPrefs().volume) - 0.05, true);
            else if (k === 'm' || k === 'M') mute();
            else if (k === 'f' || k === 'F') fullscreen();
            else if (k === 't' || k === 'T') { if (!full && cb.current.onTheaterChange) theater(); else did = false; }
            else if (k === 'i' || k === 'I') mini();
            else if (k === 'c' || k === 'C') toggleCaptions();
            else if (k === 'N' && e.shiftKey) cb.current.next?.onSelect();
            else if (k === 'P' && e.shiftKey) cb.current.previous?.onSelect();
            else if (k === '>' || k === '<') { const i = SPEEDS.indexOf(getPrefs().rate); setRate(SPEEDS[Math.min(SPEEDS.length - 1, Math.max(0, i + (k === '>' ? 1 : -1)))], true); }
            else if ((k === '.' || k === ',') && video.paused) seek(video.currentTime + (k === '.' ? 1 : -1) / 30);
            else if (k === 'Home') seek(0);
            else if (k === 'End') seek(video.duration);
            else if (/^[0-9]$/.test(k)) seek((video.duration * Number(k)) / 10);
            else if (k === '?') setHelp(h => !h);
            else if (k === 'Escape' && (menu || context || help || stats)) { setMenu(null); setContext(null); setHelp(false); setStats(false); }
            else did = false;
            if (did) { e.preventDefault(); wake(); }
        };
        document.addEventListener('keydown', onKey);
        return () => document.removeEventListener('keydown', onKey);
    }, [video, hotkeys, me, full, menu, context, help, stats, toggle, jump, setVolume, mute, fullscreen, theater, mini, toggleCaptions, setRate, seek, wake]);

    // A press anywhere else closes the menus.
    useEffect(() => {
        if (!menu && !context) return;
        const on = (e: PointerEvent) => {
            const t = e.target as HTMLElement;
            if (t.closest('[data-menu]') || (box.current?.contains(t) && t.closest('[data-picture]'))) return;
            setMenu(null); setContext(null);
        };
        document.addEventListener('pointerdown', on);
        return () => document.removeEventListener('pointerdown', on);
    }, [menu, context]);

    const badge = stream.height >= 720 ? 'HD' : '';
    const covered = !!p.children || (over && !!p.next);
    const canPip = !hidden('pip') && typeof document !== 'undefined' && document.pictureInPictureEnabled;
    const series = !!(p.previous || p.next);
    const hasCaptions = !hidden('captions') && stream.captions.length > 0;
    const hasQuality = !hidden('quality') && stream.heights.length > 0;
    // No button for a menu with nothing in it.
    const hasSettings = !hidden('settings') && (hasCaptions || hasQuality || !hidden('speed') || !hidden('sleep') || (compact && series && !hidden('autoplay')));

    return (
        <div
            ref={box} className={p.className ? `${css.player} ${p.className}` : css.player} style={p.accent ? { '--accent': p.accent } as React.CSSProperties : undefined} role="region" aria-label="Video player" tabIndex={-1}
            data-shown={shown || undefined} data-full={full || undefined} data-menu-open={!!menu || undefined} data-covered={covered || undefined}
            data-compact={compact || undefined} data-narrow={narrow || undefined} data-page-sheet={compact && !full ? '' : undefined}
            onPointerDownCapture={claim} onFocusCapture={claim}
            onPointerMove={e => { if (e.pointerType === 'mouse') wake(); }}
            onPointerLeave={e => { if (e.pointerType === 'mouse' && !paused) { clearTimeout(nap.current); setAwake(false); } }}
            onFocus={wake}
        >
            <video ref={setVideo} className={css.video} playsInline preload="auto" crossOrigin={p.crossOrigin} poster={p.poster} aria-label={p.title}>
                {p.captions?.map(c => <track key={c.src} kind="subtitles" src={c.src} srcLang={c.lang} label={c.label} />)}
            </video>
            <div
                className={css.picture} data-picture=""
                onPointerDown={onDown} onPointerUp={onUp} onPointerCancel={release} onPointerLeave={release}
                onDoubleClick={e => { if ((e.nativeEvent as PointerEvent).pointerType !== 'touch' && !coarse() && !hidden('fullscreen')) fullscreen(); }}
                onContextMenu={e => {
                    release();
                    if (hidden('contextMenu')) return;
                    e.preventDefault();
                    if (coarse()) return;
                    const r = box.current!.getBoundingClientRect();
                    setMenu(null);
                    setContext(context ? null : { x: Math.min(e.clientX - r.left, r.width - 270), y: Math.min(e.clientY - r.top, Math.max(8, r.height - 250)) });
                }}
            />

            {lines.length > 0 && <div className={css.captions} style={{ '--scale': prefs.captionSize } as React.CSSProperties}>{lines.map((l, i) => <span key={i}>{l}</span>)}</div>}
            {waiting && !stream.failed && !blocked && !covered && <div className={css.spinner} role="status" aria-label="Loading" />}
            {bezel && <div key={bezel.n} className={css.bezel} data-side={bezel.side}>{bezel.icon && <i><G n={bezel.icon} size={30} /></i>}{bezel.text && <b>{bezel.text}</b>}</div>}
            {fast && <div className={css.fast}>2x <G n="ahead" size={16} /></div>}
            {pip && <p className={css.elsewhere}>Playing in the small window</p>}

            {stream.failed && (
                <div className={css.failed} role="alert">
                    <b>This video did not load</b>
                    <p>Check your connection, then try again.</p>
                    <button type="button" onClick={() => { starting.current = true; stream.retry(); }}>Try again</button>
                </div>
            )}

            <div className={css.topbar}>
                {p.onBack && <button type="button" data-back="" onClick={p.onBack} aria-label="Back"><G n="back" /></button>}
                <p>{!hidden('title') && p.title}</p>
                {hasSettings && <button type="button" data-menu="" aria-label="Settings" aria-expanded={!!menu} onClick={() => setMenu(m => (m ? null : 'root'))}><G n="settings" /></button>}
            </div>

            {/* A phone's big buttons, in the middle of the picture; also the one press a browser may ask for. */}
            {!covered && !stream.failed && (
                <div className={css.middle} data-blocked={blocked || undefined}>
                    {series && <button type="button" disabled={!p.previous} onClick={p.previous?.onSelect} aria-label="Previous video"><G n="prev" size={30} /></button>}
                    <button type="button" data-main="" onClick={() => toggle(false)} aria-label={paused ? 'Play' : 'Pause'}><G n={ended ? 'replay' : paused ? 'play' : 'pause'} size={42} /></button>
                    {series && <button type="button" disabled={!p.next} onClick={p.next?.onSelect} aria-label="Next video"><G n="next" size={30} /></button>}
                </div>
            )}

            {p.children ?? (over && p.next && <UpNext next={p.next} auto={autoplay} replay={play} />)}

            <div className={css.controls}>
                <Timeline video={video} duration={duration} stream={stream} src={p.src} seek={seek} wake={wake} />
                <div className={css.buttons}>
                    <Tip label={ended ? 'Replay' : paused ? 'Play' : 'Pause'} k="k"><button type="button" className={css.wide} onClick={() => toggle(false)} aria-label={paused ? 'Play' : 'Pause'}><G n={ended ? 'replay' : paused ? 'play' : 'pause'} size={30} /></button></Tip>
                    {p.previous && <Tip label={`Previous: ${p.previous.title}`} k="Shift+P"><button type="button" className={css.wide} onClick={p.previous.onSelect} aria-label="Previous video"><G n="prev" /></button></Tip>}
                    {p.next && <Tip label={`Next: ${p.next.title}`} k="Shift+N"><button type="button" className={css.wide} onClick={p.next.onSelect} aria-label="Next video"><G n="next" /></button></Tip>}
                    {!hidden('volume') && <div className={css.volume}>
                        <Tip label={prefs.muted ? 'Unmute' : 'Mute'} k="m"><button type="button" onClick={mute} aria-label={prefs.muted ? 'Unmute' : 'Mute'}><G n={prefs.muted ? 'muted' : prefs.volume < 0.5 ? 'volumeLow' : 'volume'} /></button></Tip>
                        <input type="range" min={0} max={100} value={prefs.muted ? 0 : Math.round(prefs.volume * 100)} aria-label="Volume" style={{ '--at': `${prefs.muted ? 0 : prefs.volume * 100}%` } as React.CSSProperties} onChange={e => setVolume(Number(e.target.value) / 100)} />
                    </div>}
                    {!hidden('time') && <Time video={video} duration={duration} remaining={prefs.remaining} />}
                    {p.title && !hidden('title') && <p className={css.now}>{p.title}</p>}
                    <span className={css.gap} />
                    {series && !hidden('autoplay') && <Tip label={`Autoplay is ${autoplay ? 'on' : 'off'}`}><button type="button" className={`${css.auto} ${css.wide}`} role="switch" aria-checked={autoplay} aria-label="Autoplay the next video" onClick={() => setPrefs({ autoplay: !autoplay })}><i><G n={autoplay ? 'play' : 'pause'} size={11} /></i></button></Tip>}
                    {hasCaptions && <Tip label="Captions" k="c"><button type="button" className={css.underlined} aria-pressed={!!prefs.captions} aria-label="Captions" onClick={toggleCaptions}><G n="captions" /></button></Tip>}
                    {hasSettings && <Tip label="Settings" off={!!menu}><button type="button" className={css.gear} data-menu="" aria-label="Settings" aria-expanded={!!menu} onClick={() => { setContext(null); setMenu(m => (m ? null : 'root')); }}><G n="settings" />{badge && <b>{badge}</b>}</button></Tip>}
                    {canPip && <Tip label="Small window" k="i"><button type="button" className={css.wide} aria-label="Play in a small window" onClick={mini}><G n="mini" /></button></Tip>}
                    {p.onTheaterChange && <Tip label={p.theater ? 'Default view' : 'Theatre mode'} k="t"><button type="button" className={css.theaterButton} aria-pressed={!!p.theater} aria-label="Theatre mode" onClick={theater}><G n={p.theater ? 'theaterExit' : 'theater'} size={26} /></button></Tip>}
                    {!hidden('fullscreen') && <Tip label={full ? 'Exit full screen' : 'Full screen'} k="f" end><button type="button" aria-label={full ? 'Exit full screen' : 'Full screen'} onClick={fullscreen}><G n={full ? 'fullExit' : 'full'} /></button></Tip>}
                </div>
            </div>

            {menu && hasSettings && (
                <Settings
                    page={menu} go={setMenu} stream={stream} prefs={prefs} hidden={hidden} series={series} sleepAt={sleepAt}
                    onSpeed={setRate} onQuality={quality} onCaptions={captions} onSleep={setSleepAt}
                />
            )}
            {context && (
                <div className={css.context} data-menu="" role="menu" style={{ left: context.x, top: context.y }} onClick={() => setContext(null)}>
                    <button type="button" role="menuitemcheckbox" aria-checked={loop} onClick={() => setLoop(!loop)}><G n="loop" size={20} />Loop{loop && <G n="check" size={18} />}</button>
                    {p.onCopyLink && <button type="button" role="menuitem" onClick={() => p.onCopyLink?.()}><G n="link" size={20} />Copy link</button>}
                    {p.onCopyLink && <button type="button" role="menuitem" onClick={() => p.onCopyLink?.(video?.currentTime)}><G n="link" size={20} />Copy link at current time</button>}
                    <button type="button" role="menuitem" onClick={() => setHelp(true)}><G n="keys" size={20} />Keyboard shortcuts</button>
                    <button type="button" role="menuitem" onClick={() => setStats(!stats)}><G n="info" size={20} />Stats for nerds</button>
                </div>
            )}
            {stats && video && <Stats video={video} stream={stream} onClose={() => setStats(false)} />}
            {help && <Help hidden={hidden} series={series} theater={!!p.onTheaterChange} onClose={() => setHelp(false)} />}
        </div>
    );
});

// ---- the end screen --------------------------------------------------------------------------------

const WAIT = 5;
function UpNext({ next, auto, replay }: { next: Neighbor; auto: boolean; replay: () => void }) {
    const [left, setLeft] = useState(auto ? WAIT : 0);
    const go = useRef(next.onSelect);
    go.current = next.onSelect;
    useEffect(() => {
        if (!left) return;
        const tick = setTimeout(() => { if (left === 1) go.current(); else setLeft(left - 1); }, 1000);
        return () => clearTimeout(tick);
    }, [left]);
    return (
        <div className={css.over}>
            <p>{left ? `Up next in ${left}` : 'Up next'}</p>
            <h2>{next.title}</h2>
            {!!next.duration && <small>{clock(next.duration)}</small>}
            <div>
                <button type="button" onClick={left ? () => setLeft(0) : replay}>{left ? 'Cancel' : 'Watch again'}</button>
                <button type="button" data-main="" onClick={next.onSelect}><G n="play" size={20} />Play now</button>
            </div>
            {left > 0 && <i style={{ animationDuration: `${WAIT}s` }} />}
        </div>
    );
}

// ---- timeline ------------------------------------------------------------------------------------

function Timeline({ video, duration, stream, src, seek, wake }: { video: HTMLVideoElement | null; duration: number; stream: ReturnType<typeof useStream>; src: string | null; seek: (s: number) => void; wake: () => void }) {
    const bar = useRef<HTMLDivElement>(null);
    const time = useMedia(video, 'timeupdate seeking seeked loadedmetadata emptied', v => v.currentTime, 0);
    const buffered = useMedia(video, 'progress timeupdate seeked emptied', v => {
        for (let i = 0; i < v.buffered.length; i++) if (v.buffered.start(i) <= v.currentTime + 0.5 && v.buffered.end(i) >= v.currentTime) return v.buffered.end(i);
        return 0;
    }, 0);
    const [hover, setHover] = useState<{ t: number; x: number } | null>(null);
    const [drag, setDrag] = useState<number | null>(null);
    const preview = usePreview(stream.hls, src);
    const at = drag ?? time;
    const pct = (s: number) => `${duration ? Math.min(100, (s / duration) * 100) : 0}%`;

    const read = (e: React.PointerEvent) => {
        const r = bar.current!.getBoundingClientRect();
        const x = Math.min(Math.max(0, e.clientX - r.left), r.width);
        const t = (x / r.width) * duration;
        setHover({ t, x });
        preview.show(t);
        wake();
        return t;
    };
    const half = 84;
    return (
        <div
            ref={bar} className={css.timeline} data-drag={drag !== null || undefined}
            role="slider" tabIndex={0} aria-label="Position" aria-valuemin={0} aria-valuemax={Math.round(duration)} aria-valuenow={Math.round(at)} aria-valuetext={`${clock(at)} of ${clock(duration)}`}
            onPointerDown={e => { if (e.button !== 0 || !duration) return; e.currentTarget.setPointerCapture(e.pointerId); setDrag(read(e)); }}
            onPointerMove={e => { if (!duration) return; const t = read(e); if (drag !== null) setDrag(t); }}
            onPointerUp={() => { if (drag !== null) { seek(drag); setDrag(null); } if (coarse()) setHover(null); }}
            onPointerCancel={() => { setDrag(null); setHover(null); }}
            onPointerLeave={() => { if (drag === null) setHover(null); }}
        >
            <div className={css.track}>
                <i className={css.buffered} style={{ width: pct(buffered) }} />
                {hover && <i className={css.hovered} style={{ width: pct(hover.t) }} />}
                <i className={css.played} style={{ width: pct(at) }} />
            </div>
            <b className={css.knob} style={{ left: pct(at) }} />
            <div className={css.preview} data-on={!!hover || undefined} data-picture={preview.ready || undefined} style={{ left: hover ? `clamp(${half}px, ${hover.x}px, calc(100% - ${half}px))` : 0 }} aria-hidden="true">
                <video ref={preview.ref} muted playsInline tabIndex={-1} />
                <span>{clock(hover?.t ?? 0)}</span>
            </div>
        </div>
    );
}

function Time({ video, duration, remaining }: { video: HTMLVideoElement | null; duration: number; remaining: boolean }) {
    const time = useMedia(video, 'timeupdate seeking seeked loadedmetadata emptied', v => Math.floor(v.currentTime), 0);
    return (
        <button type="button" className={css.time} title={remaining ? 'Show time played' : 'Show time left'} onClick={() => setPrefs({ remaining: !remaining })}>
            {remaining ? `-${clock(duration - time)}` : clock(time)} <i>/</i> {clock(duration)}
        </button>
    );
}

const Tip = ({ label, k, off, end, children }: { label: string; k?: string; off?: boolean; end?: boolean; children: React.ReactNode }) => (
    <span className={css.tipped}>{children}{!off && <em data-end={end || undefined} aria-hidden="true">{label}{k && <kbd>{k}</kbd>}</em>}</span>
);

// ---- settings --------------------------------------------------------------------------------------

type Page = 'root' | 'speed' | 'quality' | 'captions' | 'size' | 'sleep';

function Settings({ page, go, stream, prefs, hidden, series, sleepAt, onSpeed, onQuality, onCaptions, onSleep }: {
    page: Page; go: (p: Page | null) => void; stream: ReturnType<typeof useStream>; prefs: ReturnType<typeof usePrefs>; hidden: (c: Control) => boolean; series: boolean; sleepAt: number | 'end' | null;
    onSpeed: (r: number) => void; onQuality: (h: number) => void; onCaptions: (l: string) => void; onSleep: (a: number | 'end' | null) => void;
}) {
    const ref = useRef<HTMLDivElement>(null);
    useEffect(() => { ref.current?.querySelector<HTMLElement>('[aria-checked=true], button')?.focus({ preventScroll: true }); }, [page]);
    const pinned = stream.heights.length && prefs.quality ? (stream.heights.find(h => h <= prefs.quality) ?? stream.heights.at(-1)!) : 0;
    const auto = `Auto${stream.height ? ` (${stream.height}p)` : ''}`;
    const caption = stream.captions.find(c => c.lang === prefs.captions)?.label ?? 'Off';
    const sleeping = sleepAt === 'end' ? 'End of video' : sleepAt ? `${Math.max(1, Math.round((sleepAt - Date.now()) / 60_000))} min left` : 'Off';

    const row = (to: Page, icon: Glyph, label: string, value: string) => (
        <button type="button" role="menuitem" onClick={() => go(to)}><G n={icon} size={22} /><span>{label}</span><small>{value}</small><G n="right" size={18} /></button>
    );
    const list = (title: string, options: { label: React.ReactNode; on: boolean; pick: () => void }[], back: Page = 'root') => (
        <>
            <button type="button" className={css.menuHead} onClick={() => go(back)}><G n="left" size={20} /><span>{title}</span></button>
            {options.map((o, i) => <button key={i} type="button" role="menuitemradio" aria-checked={o.on} onClick={() => { o.pick(); go(null); }}><i>{o.on && <G n="check" size={20} />}</i><span>{o.label}</span></button>)}
        </>
    );
    const onKeyDown = (e: React.KeyboardEvent) => {
        if (!['ArrowDown', 'ArrowUp', 'ArrowLeft'].includes(e.key)) return;
        e.preventDefault(); e.stopPropagation(); e.nativeEvent.stopImmediatePropagation();
        if (e.key === 'ArrowLeft') { if (page !== 'root') go('root'); return; }
        const all = [...ref.current!.querySelectorAll('button')];
        all[(all.indexOf(document.activeElement as HTMLButtonElement) + (e.key === 'ArrowDown' ? 1 : -1) + all.length) % all.length]?.focus();
    };
    return (
        <div ref={ref} className={css.menu} data-menu="" role="menu" aria-label="Settings" onKeyDown={onKeyDown}>
            {page === 'root' && (
                <>
                    {series && !hidden('autoplay') && <button type="button" role="menuitemcheckbox" aria-checked={prefs.autoplay} className={css.phoneRow} onClick={() => setPrefs({ autoplay: !prefs.autoplay })}><G n="next" size={22} /><span>Autoplay next video</span><small>{prefs.autoplay ? 'On' : 'Off'}</small></button>}
                    {!hidden('captions') && stream.captions.length > 0 && row('captions', 'captions', 'Captions', caption)}
                    {!hidden('sleep') && row('sleep', 'moon', 'Sleep timer', sleeping)}
                    {!hidden('speed') && row('speed', 'speed', 'Playback speed', speedName(prefs.rate))}
                    {!hidden('quality') && stream.heights.length > 0 && row('quality', 'quality', 'Quality', pinned ? `${pinned}p` : auto)}
                </>
            )}
            {page === 'speed' && list('Playback speed', SPEEDS.map(r => ({ label: speedName(r), on: prefs.rate === r, pick: () => onSpeed(r) })))}
            {page === 'quality' && list('Quality', [
                ...stream.heights.map(h => ({ label: <>{h}p{h >= 720 && <sup>HD</sup>}</>, on: pinned === h, pick: () => onQuality(h) })),
                { label: auto, on: !pinned, pick: () => onQuality(0) },
            ])}
            {page === 'captions' && (
                <>
                    {list('Captions', [{ label: 'Off', on: !prefs.captions, pick: () => onCaptions('') }, ...stream.captions.map(c => ({ label: c.label, on: prefs.captions === c.lang, pick: () => onCaptions(c.lang) }))])}
                    {row('size', 'size', 'Text size', SIZES.find(s => s[1] === prefs.captionSize)?.[0] ?? 'Normal')}
                </>
            )}
            {page === 'size' && list('Text size', SIZES.map(([label, size]) => ({ label, on: prefs.captionSize === size, pick: () => setPrefs({ captionSize: size }) })), 'captions')}
            {page === 'sleep' && list('Sleep timer', [
                { label: 'Off', on: !sleepAt, pick: () => onSleep(null) },
                ...SLEEPS.map(m => ({ label: `${m} minutes`, on: false, pick: () => onSleep(Date.now() + m * 60_000) })),
                { label: 'End of this video', on: sleepAt === 'end', pick: () => onSleep('end') },
            ])}
        </div>
    );
}

// ---- stats and shortcuts ---------------------------------------------------------------------------

function Stats({ video, stream, onClose }: { video: HTMLVideoElement; stream: ReturnType<typeof useStream>; onClose: () => void }) {
    const [, tick] = useState(0);
    useEffect(() => { const t = setInterval(() => tick(n => n + 1), 1000); return () => clearInterval(t); }, []);
    const q = video.getVideoPlaybackQuality?.();
    const h = stream.hls.current;
    const level = h?.levels[h.currentLevel];
    const ahead = (() => { for (let i = 0; i < video.buffered.length; i++) if (video.buffered.start(i) <= video.currentTime + 0.3 && video.buffered.end(i) > video.currentTime) return video.buffered.end(i) - video.currentTime; return 0; })();
    const rows: [string, string][] = [
        ['Player size', `${video.clientWidth}x${video.clientHeight}${q ? ` · ${q.droppedVideoFrames} dropped of ${q.totalVideoFrames}` : ''}`],
        ['Now / best', `${video.videoWidth}x${video.videoHeight} / ${stream.heights[0] ? `${stream.heights[0]}p` : '?'}`],
        ['Volume', `${Math.round(video.volume * 100)}%${video.muted ? ' (muted)' : ''}`],
        ['Codecs', [level?.videoCodec, level?.audioCodec].filter(Boolean).join(', ') || '?'],
        ['Connection', h ? `${Math.round(h.bandwidthEstimate / 1000).toLocaleString()} Kbps` : '?'],
        ['Buffer ahead', `${ahead.toFixed(1)} s`],
        ['Player', h ? 'hls.js' : 'browser'],
    ];
    return <div className={css.stats}><button type="button" onClick={onClose} aria-label="Close stats"><G n="close" size={18} /></button><dl>{rows.map(([k, v]) => <React.Fragment key={k}><dt>{k}</dt><dd>{v}</dd></React.Fragment>)}</dl></div>;
}

// Shortcuts that go when their control is hidden, by lower-case key.
const KEY_CONTROLS: Record<string, Control> = { m: 'volume', arrowup: 'volume', arrowdown: 'volume', c: 'captions', '<': 'speed', '>': 'speed', i: 'pip', f: 'fullscreen' };
const KEYS: [string, string, Control?][] = [
    ['k or Space', 'Play or pause'], ['j / l', 'Back or forward 10 seconds'], ['← / →', 'Back or forward 5 seconds'], ['↑ / ↓', 'Volume', 'volume'],
    ['0 to 9', 'Jump to 0% to 90%'], ['Home / End', 'Start or end'], [', / .', 'One frame, while paused'], ['< / >', 'Slower or faster', 'speed'],
    ['Shift+N / Shift+P', 'Next or previous video'], ['m', 'Mute', 'volume'], ['c', 'Captions', 'captions'], ['f', 'Full screen', 'fullscreen'], ['t', 'Theatre mode'], ['i', 'Small window', 'pip'], ['?', 'This list'],
];
function Help({ hidden, series, theater, onClose }: { hidden: (c: Control) => boolean; series: boolean; theater: boolean; onClose: () => void }) {
    const keys = KEYS.filter(([k, , control]) => !(control && hidden(control)) && (series || k !== 'Shift+N / Shift+P') && (theater || k !== 't'));
    const ref = useRef<HTMLButtonElement>(null);
    useEffect(() => ref.current?.focus(), []);
    return (
        <div className={css.help} role="dialog" aria-label="Keyboard shortcuts" onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
            <div><header><h2>Keyboard shortcuts</h2><button ref={ref} type="button" onClick={onClose} aria-label="Close"><G n="close" /></button></header>
                <dl>{keys.map(([k, v]) => <React.Fragment key={k}><dt>{v}</dt><dd>{k}</dd></React.Fragment>)}</dl></div>
        </div>
    );
}
