"use client";
import e, { forwardRef as t, useCallback as n, useEffect as r, useImperativeHandle as i, useRef as a, useState as o, useSyncExternalStore as s } from "react";
import { Fragment as c, jsx as l, jsxs as u } from "react/jsx-runtime";
// src/icons.tsx
var d = {
	play: "M7 4.5v15l12.5-7.5z",
	pause: "M6 4.5h4.2v15H6zM13.8 4.5H18v15h-4.2z",
	replay: "M12 5V1.8L6.8 6.5 12 11.2V7.5a5.5 5.5 0 1 1-5.5 5.5H4a8 8 0 1 0 8-8z",
	next: "M5 5v14l10-7zM16.5 5H19v14h-2.5z",
	prev: "M19 5v14L9 12zM5 5h2.5v14H5z",
	volume: "M3.5 9v6h4l5 4.5v-15L7.5 9zM15 8.2a5 5 0 0 1 0 7.6zM15 4.2v2.1a7 7 0 0 1 0 11.4v2.1a9 9 0 0 0 0-15.6z",
	volumeLow: "M3.5 9v6h4l5 4.5v-15L7.5 9zM15 8.2a5 5 0 0 1 0 7.6z",
	muted: "M3.5 9v6h4l5 4.5v-15L7.5 9zM21.5 9.6 20.1 8.2 18 10.3l-2.1-2.1-1.4 1.4 2.1 2.1-2.1 2.1 1.4 1.4 2.1-2.1 2.1 2.1 1.4-1.4-2.1-2.1z",
	captions: "M4.5 4.5h15a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2h-15a2 2 0 0 1-2-2v-11a2 2 0 0 1 2-2zm6.5 6V9.8c0-.7-.5-1.3-1.2-1.3H7.2C6.5 8.5 6 9.1 6 9.8v4.4c0 .7.5 1.3 1.2 1.3h2.6c.7 0 1.2-.6 1.2-1.3v-.7H9.5v.5h-2v-4h2v.5zm7 0V9.8c0-.7-.5-1.3-1.2-1.3h-2.6c-.7 0-1.2.6-1.2 1.3v4.4c0 .7.5 1.3 1.2 1.3h2.6c.7 0 1.2-.6 1.2-1.3v-.7h-1.5v.5h-2v-4h2v.5z",
	settings: "M19.4 13a7.6 7.6 0 0 0 0-2l2-1.6c.2-.15.25-.4.12-.62l-1.9-3.3a.48.48 0 0 0-.58-.2l-2.36.95a7.3 7.3 0 0 0-1.62-.94l-.36-2.5a.47.47 0 0 0-.47-.4h-3.8a.47.47 0 0 0-.47.4l-.36 2.5c-.58.24-1.12.56-1.62.94l-2.36-.95a.47.47 0 0 0-.58.2l-1.9 3.3c-.13.22-.08.47.12.62L5 11a7.6 7.6 0 0 0 0 2l-2 1.6c-.2.15-.25.4-.12.62l1.9 3.3c.12.22.37.3.58.2l2.36-.95c.5.38 1.04.7 1.62.94l.36 2.5c.04.23.23.4.47.4h3.8c.24 0 .43-.17.47-.4l.36-2.5a7.3 7.3 0 0 0 1.62-.94l2.36.95c.21.08.46 0 .58-.2l1.9-3.3a.48.48 0 0 0-.12-.62zM12 15.5a3.5 3.5 0 1 1 0-7 3.5 3.5 0 0 1 0 7z",
	mini: "M3 5h18v6.5h-2V7H5v10h6v2H3zM12.5 13H21v6h-8.5z",
	theater: "M3 6.5h18v11H3zm2 2v7h14v-7z",
	theaterExit: "M5 5.5h14v13H5zm2 2v9h10v-9z",
	full: "M4 4h6v2H6v4H4zM14 4h6v6h-2V6h-4zM4 14h2v4h4v2H4zM18 14h2v6h-6v-2h4z",
	fullExit: "M8 4h2v6H4V8h4zM14 4h2v4h4v2h-6zM4 14h6v6H8v-4H4zM14 14h6v2h-4v4h-2z",
	back: "M20 11H7.8l5.6-5.6L12 4l-8 8 8 8 1.4-1.4L7.8 13H20z",
	right: "m9 5.5 6.5 6.5L9 18.5l1.4 1.4L18.3 12l-7.9-7.9z",
	left: "m15 5.5-6.5 6.5 6.5 6.5-1.4 1.4L5.7 12l7.9-7.9z",
	check: "m9.5 16.2-4.2-4.2-1.4 1.4 5.6 5.6 11-11-1.4-1.4z",
	speed: "M12 4a9 9 0 0 0-7.6 13.8c.2.3.5.5.9.5h13.4c.4 0 .7-.2.9-.5A9 9 0 0 0 12 4zm1.6 10.6a2.2 2.2 0 1 1-2-3.3l4.9-3-2.9 4.9c.2.4.2.9 0 1.4z",
	quality: "M4 6h9v2H4zM17 6h3v2h-3zM14 4.5h2v5h-2zM4 11h3v2H4zM11 11h9v2h-9zM8 9.5h2v5H8zM4 16h9v2H4zM17 16h3v2h-3zM14 14.5h2v5h-2z",
	moon: "M20 14.5A8.5 8.5 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5z",
	size: "M3 5h11v3h-4v11H7V8H3zM14 11h7v2.5h-2.3V19h-2.4v-5.5H14z",
	ahead: "M4 5.5v13l8-6.5zM12.5 5.5v13l8-6.5z",
	behind: "M20 5.5v13L12 12zM11.5 5.5v13l-8-6.5z",
	loop: "M7 7h10v3l4-4-4-4v3H5v6h2zM17 17H7v-3l-4 4 4 4v-3h12v-6h-2z",
	link: "M3.9 12c0-1.7 1.4-3.1 3.1-3.1h4V7H7a5 5 0 0 0 0 10h4v-1.9H7A3.1 3.1 0 0 1 3.9 12zM8 13h8v-2H8zm9-6h-4v1.9h4a3.1 3.1 0 0 1 0 6.2h-4V17h4a5 5 0 0 0 0-10z",
	info: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zm1 13.5h-2v-6h2zm0-7.5h-2V7h2z",
	keys: "M3 6h18v12H3zm3 3v2h2V9zm3.5 0v2h2V9zM13 9v2h2V9zm3.5 0v2h2V9zM7.5 13v2h9v-2z",
	close: "m18.5 7-1.4-1.5L12 10.6 6.9 5.5 5.5 6.9l5.1 5.1-5.1 5.1 1.4 1.4 5.1-5.1 5.1 5.1 1.4-1.4-5.1-5.1z"
}, f = ({ n: e, size: t = 24 }) => /* @__PURE__ */ l("svg", {
	width: t,
	height: t,
	viewBox: "0 0 24 24",
	fill: "currentColor",
	fillRule: "evenodd",
	"aria-hidden": "true",
	children: /* @__PURE__ */ l("path", { d: d[e] })
}), p = {
	volume: 1,
	muted: !1,
	rate: 1,
	quality: 0,
	captions: "",
	lastCaptions: "",
	captionSize: 1,
	remaining: !1,
	autoplay: !0
}, m = "plavio-player", h = null, g = /* @__PURE__ */ new Set(), _ = () => {
	if (!h) try {
		h = {
			...p,
			...JSON.parse(localStorage.getItem(m) ?? "{}")
		};
	} catch {
		h = p;
	}
	return h;
}, v = (e) => {
	h = {
		..._(),
		...e
	};
	try {
		localStorage.setItem(m, JSON.stringify(h));
	} catch {}
	g.forEach((e) => e());
}, y = _, b = () => s((e) => (g.add(e), () => g.delete(e)), _, () => p), x = null, S = () => x ??= import("hls.js").then((e) => e.default).catch((e) => {
	throw x = null, e;
}), C = {
	heights: [],
	height: 0,
	captions: [],
	failed: !1
}, ee = (e) => /\.m3u8($|[?#])/i.test(e), w = (e) => e.lang ?? e.name;
function te(e, t, i, s, c) {
	let [l, u] = o(C), [d, f] = o(0), p = a(null), m = a(s);
	m.current = s;
	let h = a(c);
	h.current = c;
	let g = n((e, t) => {
		let n = p.current;
		if (!n) return;
		let r = n.levels.reduce((t, r, i) => r.height <= e && (t < 0 || r.height > n.levels[t].height) ? i : t, -1), i = e ? r < 0 ? 0 : r : -1;
		t && i >= 0 ? n.nextLevel = i : n.loadLevel = i;
	}, []);
	r(() => {
		if (!e || !t) return;
		let n = !1, r = null, a = new AbortController(), o = [], s = d && e.currentTime || m.current;
		u(C);
		let c = () => {
			n || u((e) => ({
				...e,
				failed: !0
			}));
		}, l = () => {
			e.src = t, e.addEventListener("loadedmetadata", () => {
				s > 0 && (e.currentTime = s);
			}, {
				once: !0,
				signal: a.signal
			}), e.addEventListener("error", c, {
				once: !0,
				signal: a.signal
			});
		}, f = () => {
			n = !0, a.abort(), r?.destroy(), p.current === r && (p.current = null), e.removeAttribute("src"), e.load();
		};
		return (i ? i === "file" : !ee(t)) ? (u({
			...C,
			captions: (h.current ?? []).map(({ lang: e, label: t }) => ({
				lang: e,
				label: t
			}))
		}), l(), f) : (S().then((i) => {
			n || (i.isSupported() ? (e.disableRemotePlayback = !0, r = new i({
				startPosition: s > 0 ? s : -1,
				capLevelToPlayerSize: !0,
				maxDevicePixelRatio: 2,
				backBufferLength: 60,
				maxBufferLength: 40
			}), p.current = r, r.subtitleDisplay = !1, r.on(i.Events.MANIFEST_PARSED, () => {
				let e = [...new Set(r.levels.map((e) => e.height))].filter(Boolean).sort((e, t) => t - e);
				u((t) => ({
					...t,
					heights: e
				})), y().quality && g(y().quality, !1);
			}), r.on(i.Events.LEVEL_SWITCHED, (e, t) => u((e) => ({
				...e,
				height: r.levels[t.level]?.height ?? 0
			}))), r.on(i.Events.SUBTITLE_TRACKS_UPDATED, (e, t) => u((e) => ({
				...e,
				captions: t.subtitleTracks.filter((e) => !e.forced).map((e) => ({
					lang: w(e),
					label: e.name
				}))
			}))), r.on(i.Events.ERROR, (e, t) => {
				if (!t.fatal) return;
				let a = performance.now();
				o.push(a), o.filter((e) => a - e < 1e4).length > 4 ? (r.destroy(), c()) : t.type === i.ErrorTypes.MEDIA_ERROR ? r.recoverMediaError() : t.type === i.ErrorTypes.NETWORK_ERROR ? setTimeout(() => {
					n || r.startLoad();
				}, 800 * o.length) : (r.destroy(), c());
			}), r.loadSource(t), r.attachMedia(e)) : l());
		}).catch(() => {
			n || l();
		}), f);
	}, [
		e,
		t,
		i,
		d,
		g
	]);
	let _ = n((e) => {
		let t = p.current;
		t && (t.subtitleTrack = e ? t.subtitleTracks.findIndex((t) => !t.forced && w(t) === e) : -1);
	}, []);
	return {
		...l,
		hls: p,
		pin: g,
		setCaption: _,
		retry: n(() => f((e) => e + 1), [])
	};
}
function ne(e, t) {
	let [n, i] = o([]);
	return r(() => {
		if (i([]), !e || !t) return;
		let n = e.textTracks, r = /* @__PURE__ */ new Set(), a = () => {
			let e = [];
			for (let r of Array.from(n)) if (r.language === t && r.mode !== "disabled") {
				for (let t of Array.from(r.activeCues ?? [])) e.push(...t.text.replace(/<[^>]+>/g, "").split("\n").filter(Boolean));
				if (e.length) break;
			}
			i((t) => t.join("\n") === e.join("\n") ? t : e);
		}, o = () => {
			for (let e of Array.from(n)) {
				if (e.kind !== "subtitles" && e.kind !== "captions") continue;
				let n = e.language === t ? "hidden" : "disabled";
				(e.mode === "showing" || n === "hidden" && e.mode !== "hidden") && (e.mode = n), r.has(e) || (r.add(e), e.addEventListener("cuechange", a));
			}
			a();
		};
		return o(), n.addEventListener("addtrack", o), n.addEventListener("change", o), () => {
			n.removeEventListener("addtrack", o), n.removeEventListener("change", o), r.forEach((e) => e.removeEventListener("cuechange", a));
		};
	}, [e, t]), n;
}
function re(e, t) {
	let [i, s] = o(null), [c, l] = o(!1), u = a(null), d = a(-1);
	return r(() => (l(!1), d.current = -1, () => {
		u.current?.player.destroy(), u.current = null;
	}), [t, i]), {
		ref: s,
		ready: c,
		show: n((n) => {
			let r = Math.max(0, Math.round(n));
			if (i && e.current && r !== d.current) {
				if (d.current = r, !u.current) {
					let n = e.current.createIFramePlayer();
					if (!n) return;
					u.current = {
						player: n,
						src: t
					}, n.attachMedia(i), i.addEventListener("seeked", () => l(!0)), i.addEventListener("loadeddata", () => l(!0));
				}
				u.current.player.loadMediaAt(r);
			}
		}, [
			i,
			e,
			t
		])
	};
}
var T = {
	player: "plavio-player",
	video: "plavio-video",
	picture: "plavio-picture",
	spinner: "plavio-spinner",
	spin: "plavio-spin",
	appear: "plavio-appear",
	bezel: "plavio-bezel",
	fast: "plavio-fast",
	elsewhere: "plavio-elsewhere",
	captions: "plavio-captions",
	failed: "plavio-failed",
	controls: "plavio-controls",
	topbar: "plavio-topbar",
	buttons: "plavio-buttons",
	gap: "plavio-gap",
	timeline: "plavio-timeline",
	track: "plavio-track",
	buffered: "plavio-buffered",
	hovered: "plavio-hovered",
	played: "plavio-played",
	knob: "plavio-knob",
	preview: "plavio-preview",
	volume: "plavio-volume",
	time: "plavio-time",
	now: "plavio-now",
	auto: "plavio-auto",
	underlined: "plavio-underlined",
	gear: "plavio-gear",
	tipped: "plavio-tipped",
	over: "plavio-over",
	fill: "plavio-fill",
	menu: "plavio-menu",
	context: "plavio-context",
	menuHead: "plavio-menuHead",
	phoneRow: "plavio-phoneRow",
	stats: "plavio-stats",
	help: "plavio-help",
	middle: "plavio-middle",
	wide: "plavio-wide",
	theaterButton: "plavio-theaterButton",
	sheet: "plavio-sheet"
}, ie = [
	.25,
	.5,
	.75,
	1,
	1.25,
	1.5,
	1.75,
	2
], ae = [
	10,
	15,
	30,
	45,
	60
], oe = [
	["Small", .8],
	["Normal", 1],
	["Large", 1.3],
	["Extra large", 1.7]
], se = 2800, ce = () => matchMedia("(pointer: coarse)").matches, E = (e) => {
	let t = Math.max(0, Math.floor(Number.isFinite(e) ? e : 0)), n = Math.floor(t / 3600), r = Math.floor(t % 3600 / 60);
	return `${n ? `${n}:${String(r).padStart(2, "0")}` : r}:${String(t % 60).padStart(2, "0")}`;
}, D = (e) => e === 1 ? "Normal" : `${e}x`;
function O(e, t, n, i) {
	let [s, c] = o(i), l = a(n);
	return l.current = n, r(() => {
		if (!e) return;
		let n = () => c(l.current(e));
		n();
		let r = t.split(" ");
		return r.forEach((t) => e.addEventListener(t, n)), () => r.forEach((t) => e.removeEventListener(t, n));
	}, [e, t]), s;
}
var k = null;
function le(e) {
	let [t, n] = o({
		compact: !1,
		narrow: !1
	});
	return r(() => {
		if (!e.current) return;
		let t = new ResizeObserver(([e]) => {
			let t = e.contentRect.width, r = t < 600 || ce(), i = t < 860;
			n((e) => e.compact === r && e.narrow === i ? e : {
				compact: r,
				narrow: i
			});
		});
		return t.observe(e.current), () => t.disconnect();
	}, [e]), t;
}
var A = t(function(e, t) {
	let [s, c] = o(null), d = a(null), p = b(), { autoplay: m } = p, { hotkeys: h = "page" } = e, { compact: g, narrow: _ } = le(d), x = a({}).current, S = n(() => {
		k = x;
	}, [x]);
	r(() => (k ??= x, () => {
		k === x && (k = null);
	}), [x]);
	let C = te(s, e.src, e.type, e.startAt ?? 0, e.captions), ee = ne(s, p.captions), w = O(s, "play pause playing ended emptied", (e) => e.paused, !0), re = O(s, "play playing ended seeking emptied", (e) => e.ended, !1), ae = O(s, "durationchange loadedmetadata emptied", (e) => Number.isFinite(e.duration) ? e.duration : 0, 0), [oe, E] = o(!0), [D, A] = o(!e.autoPlay), [ue, M] = o(!1), [N, at] = o(!1), [ot, st] = o(!1), [P, ct] = o(!1), [F, I] = o(null), [L, R] = o(null), [z, lt] = o(!1), [ut, B] = o(!1), [V, dt] = o(null), [en, tn] = o(!1), [H, nn] = o(null), U = a(e);
	U.current = e;
	let W = n((e) => dt((t) => ({
		...e,
		n: (t?.n ?? 0) + 1
	})), []);
	r(() => {
		if (!V) return;
		let e = setTimeout(() => dt(null), 700);
		return () => clearTimeout(e);
	}, [V]);
	let G = n(() => {
		s?.play().then(() => A(!1)).catch((e) => {
			e.name === "NotAllowedError" && A(!0);
		});
	}, [s]), K = n((e = !0) => {
		if (!s) return;
		let t = s.paused;
		t ? G() : s.pause(), e && W({ icon: t ? "play" : "pause" });
	}, [
		s,
		G,
		W
	]), q = n((e) => {
		s && (s.currentTime = Math.min(Math.max(0, e), Number.isFinite(s.duration) ? s.duration - .1 : e));
	}, [s]), rn = a({
		at: 0,
		sum: 0
	}), J = n((e) => {
		if (!s) return;
		let t = performance.now(), n = rn.current;
		n.sum = t - n.at < 700 && Math.sign(n.sum) === Math.sign(e) ? n.sum + e : e, n.at = t, q(s.currentTime + e), W({
			icon: e > 0 ? "ahead" : "behind",
			text: `${Math.abs(n.sum)} seconds`,
			side: e > 0 ? "right" : "left"
		});
	}, [
		s,
		q,
		W
	]), Y = n((e, t = !1) => {
		let n = Math.round(Math.min(1, Math.max(0, e)) * 100) / 100;
		v({
			volume: n || y().volume,
			muted: n === 0
		}), t && W({
			icon: n === 0 ? "muted" : "volume",
			text: `${Math.round(n * 100)}%`
		});
	}, [W]), an = n(() => {
		let e = !y().muted;
		v({ muted: e }), W({ icon: e ? "muted" : "volume" });
	}, [W]), on = n((e, t = !1) => {
		v({ rate: e }), t && W({
			icon: "speed",
			text: `${e}x`
		});
	}, [W]), X = n(() => {
		let e = d.current, t = document;
		t.fullscreenElement || t.webkitFullscreenElement ? (t.exitFullscreen ?? t.webkitExitFullscreen)?.call(t) : e?.requestFullscreen ? e.requestFullscreen().then(() => screen.orientation?.lock?.("landscape")?.catch(() => {})).catch(() => {}) : e?.webkitRequestFullscreen ? e.webkitRequestFullscreen() : s?.webkitEnterFullscreen?.();
	}, [s]), sn = n(() => {
		document.pictureInPictureElement ? document.exitPictureInPicture().catch(() => {}) : s?.requestPictureInPicture?.().catch(() => {});
	}, [s]), cn = n(() => U.current.onTheaterChange?.(!U.current.theater), []), ln = n((e) => {
		v(e ? {
			captions: e,
			lastCaptions: e
		} : { captions: "" });
	}, []), un = n(() => {
		if (!C.captions.length) return;
		let { captions: e, lastCaptions: t } = y(), n = C.captions.find((e) => e.lang === t) ?? C.captions.find((e) => e.lang === "en") ?? C.captions[0];
		ln(e ? "" : n.lang), W({
			icon: "captions",
			text: e ? "Captions off" : `Captions: ${n.label}`
		});
	}, [
		C.captions,
		ln,
		W
	]), dn = n((e) => {
		v({ quality: e }), C.pin(e, !0);
	}, [C.pin]);
	i(t, () => ({
		video: s,
		play: G,
		seek: q,
		pause: () => s?.pause(),
		currentTime: () => s?.currentTime ?? 0
	}), [
		s,
		G,
		q
	]), r(() => {
		s && (s.volume = p.volume, s.muted = p.muted);
	}, [
		s,
		p.volume,
		p.muted
	]);
	let er = O(s, "loadedmetadata", (e) => e.currentSrc, "");
	r(() => {
		s && (s.defaultPlaybackRate = p.rate, s.playbackRate = en ? 2 : p.rate);
	}, [
		s,
		p.rate,
		en,
		er
	]), r(() => {
		s && (s.loop = P);
	}, [s, P]), r(() => {
		C.setCaption(p.captions);
	}, [
		C.setCaption,
		C.captions,
		p.captions
	]);
	let tr = a(!1), nr = a(!1);
	r(() => {
		let t = !!e.autoPlay || nr.current;
		tr.current = !!e.src && t, E(!0), A(!t), M(!1);
	}, [e.src]);
	let rr = a(() => {});
	rr.current = () => {
		e.onEnded?.(), H === "end" ? (nn(null), W({
			icon: "moon",
			text: "Sleep timer ended"
		})) : e.next && !e.children && (m && (document.hidden || document.pictureInPictureElement) ? e.next.onSelect() : M(!0));
	}, r(() => {
		if (!s) return;
		let e = (e, t) => (e.split(" ").forEach((e) => s.addEventListener(e, t)), () => e.split(" ").forEach((e) => s.removeEventListener(e, t))), t = [
			e("canplay", () => {
				E(!1), tr.current && (tr.current = !1, G());
			}),
			e("playing seeked", () => E(s.readyState < 3)),
			e("playing", () => {
				nr.current = !0, S(), A(!1);
			}),
			e("playing seeking emptied", () => M(!1)),
			e("waiting seeking emptied", () => E(!0)),
			e("timeupdate", () => {
				!s.seeking && s.currentTime > 0 && U.current.onTimeUpdate?.(s.currentTime);
			}),
			e("pause", () => {
				s.ended || U.current.onPause?.(s.currentTime);
			}),
			e("ended", () => rr.current()),
			e("enterpictureinpicture", () => st(!0)),
			e("leavepictureinpicture", () => st(!1))
		];
		return () => t.forEach((e) => e());
	}, [
		s,
		G,
		S
	]), r(() => {
		let e = () => at(!!d.current && (document.fullscreenElement ?? document.webkitFullscreenElement) === d.current);
		return document.addEventListener("fullscreenchange", e), document.addEventListener("webkitfullscreenchange", e), () => {
			document.removeEventListener("fullscreenchange", e), document.removeEventListener("webkitfullscreenchange", e);
		};
	}, []), r(() => {
		if (typeof H != "number") return;
		let e = setTimeout(() => {
			s?.pause(), nn(null), W({
				icon: "moon",
				text: "Sleep timer ended"
			});
		}, H - Date.now());
		return () => clearTimeout(e);
	}, [
		H,
		s,
		W
	]), r(() => {
		let t = navigator.mediaSession;
		if (!t || !s || w) return;
		let n = e.artwork ?? e.poster;
		t.metadata = new MediaMetadata({
			title: e.title ?? "",
			artist: e.subtitle ?? "",
			artwork: n ? [{ src: n }] : []
		});
		let r = (e, n) => {
			try {
				t.setActionHandler(e, n);
			} catch {}
		};
		r("play", G), r("pause", () => s.pause()), r("seekbackward", () => q(s.currentTime - 10)), r("seekforward", () => q(s.currentTime + 10)), r("seekto", (e) => {
			e.seekTime != null && q(e.seekTime);
		}), r("previoustrack", e.previous ? () => U.current.previous?.onSelect() : null), r("nexttrack", e.next ? () => U.current.next?.onSelect() : null);
	}, [
		s,
		w,
		e.title,
		e.subtitle,
		e.artwork,
		e.poster,
		!!e.previous,
		!!e.next,
		G,
		q
	]), r(() => () => {
		let e = navigator.mediaSession;
		e && nr.current && ([
			"play",
			"pause",
			"seekbackward",
			"seekforward",
			"seekto",
			"previoustrack",
			"nexttrack"
		].forEach((t) => {
			try {
				e.setActionHandler(t, null);
			} catch {}
		}), e.metadata = null);
	}, []);
	let [ir, ar] = o(!0), Z = a(void 0), Q = n(() => {
		ar(!0), clearTimeout(Z.current), Z.current = setTimeout(() => ar(!1), se);
	}, []);
	r(() => () => clearTimeout(Z.current), []), r(() => {
		Q();
	}, [w, Q]);
	let or = ir || w || !!F || !!L || D, $ = a(null), sr = a({
		at: 0,
		x: 0
	}), cr = () => {
		if (!$.current) return !1;
		clearTimeout($.current.timer);
		let e = $.current.held;
		return $.current = null, e && tn(!1), e;
	}, lr = (e) => {
		if (e.button !== 0) return;
		let t = {
			held: !1,
			timer: setTimeout(() => {
				s && !s.paused && (t.held = !0, tn(!0));
			}, 500)
		};
		$.current = t;
	}, ur = (e) => {
		if (e.button !== 0 || cr()) return;
		if (F || L) {
			I(null), R(null);
			return;
		}
		if (e.pointerType === "mouse") {
			K();
			return;
		}
		let t = e.currentTarget.getBoundingClientRect(), n = (e.clientX - t.left) / t.width, r = performance.now(), i = r - sr.current.at < 320 && Math.abs(n - sr.current.x) < .25, a = r - rn.current.at < 700;
		sr.current = {
			at: r,
			x: n
		}, (i || a) && n < .36 ? J(-10) : (i || a) && n > .64 ? J(10) : or && !w ? (clearTimeout(Z.current), ar(!1)) : Q();
	};
	r(() => {
		if (h === "off") return;
		let e = (e) => {
			let t = e.target instanceof Element ? e.target : document.body;
			if (!s || e.metaKey || e.ctrlKey || e.altKey || t.closest("input:not([type=range]), textarea, select, [contenteditable=true]")) return;
			let n = !!d.current?.contains(t) || N;
			if (!n && (h === "focus" || k !== x || t.closest("dialog, [role=dialog]"))) return;
			let r = t.closest("button, a, [role=slider], input"), i = e.key, a = !0;
			if (!(i === " " && r) && !(i === "Enter" && r)) {
				if (i === " " || i === "k" || i === "K") K();
				else if (i === "j" || i === "J") J(-10);
				else if (i === "l" || i === "L") J(10);
				else if (i === "ArrowLeft") J(-5);
				else if (i === "ArrowRight") J(5);
				else if (i === "ArrowUp" && n && !F) Y((y().muted ? 0 : y().volume) + .05, !0);
				else if (i === "ArrowDown" && n && !F) Y((y().muted ? 0 : y().volume) - .05, !0);
				else if (i === "m" || i === "M") an();
				else if (i === "f" || i === "F") X();
				else if (i === "t" || i === "T") !N && U.current.onTheaterChange ? cn() : a = !1;
				else if (i === "i" || i === "I") sn();
				else if (i === "c" || i === "C") un();
				else if (i === "N" && e.shiftKey) U.current.next?.onSelect();
				else if (i === "P" && e.shiftKey) U.current.previous?.onSelect();
				else if (i === ">" || i === "<") {
					let e = ie.indexOf(y().rate);
					on(ie[Math.min(ie.length - 1, Math.max(0, e + (i === ">" ? 1 : -1)))], !0);
				} else (i === "." || i === ",") && s.paused ? q(s.currentTime + (i === "." ? 1 : -1) / 30) : i === "Home" ? q(0) : i === "End" ? q(s.duration) : /^[0-9]$/.test(i) ? q(s.duration * Number(i) / 10) : i === "?" ? B((e) => !e) : i === "Escape" && (F || L || ut || z) ? (I(null), R(null), B(!1), lt(!1)) : a = !1;
				a && (e.preventDefault(), Q());
			}
		};
		return document.addEventListener("keydown", e), () => document.removeEventListener("keydown", e);
	}, [
		s,
		h,
		x,
		N,
		F,
		L,
		ut,
		z,
		K,
		J,
		Y,
		an,
		X,
		cn,
		sn,
		un,
		on,
		q,
		Q
	]), r(() => {
		if (!F && !L) return;
		let e = (e) => {
			let t = e.target;
			t.closest("[data-menu]") || d.current?.contains(t) && t.closest("[data-picture]") || (I(null), R(null));
		};
		return document.addEventListener("pointerdown", e), () => document.removeEventListener("pointerdown", e);
	}, [F, L]);
	let dr = C.height >= 720 ? "HD" : "", ei = !!e.children || ue && !!e.next, ti = typeof document < "u" && document.pictureInPictureEnabled;
	return /* @__PURE__ */ u("div", {
		ref: d,
		className: e.className ? `${T.player} ${e.className}` : T.player,
		style: e.accent ? { "--accent": e.accent } : void 0,
		role: "region",
		"aria-label": "Video player",
		tabIndex: -1,
		"data-shown": or || void 0,
		"data-full": N || void 0,
		"data-menu-open": !!F || void 0,
		"data-covered": ei || void 0,
		"data-compact": g || void 0,
		"data-narrow": _ || void 0,
		"data-page-sheet": g && !N ? "" : void 0,
		onPointerDownCapture: S,
		onFocusCapture: S,
		onPointerMove: (e) => {
			e.pointerType === "mouse" && Q();
		},
		onPointerLeave: (e) => {
			e.pointerType === "mouse" && !w && (clearTimeout(Z.current), ar(!1));
		},
		onFocus: Q,
		children: [
			/* @__PURE__ */ l("video", {
				ref: c,
				className: T.video,
				playsInline: !0,
				preload: "auto",
				crossOrigin: e.crossOrigin,
				poster: e.poster,
				"aria-label": e.title,
				children: e.captions?.map((e) => /* @__PURE__ */ l("track", {
					kind: "subtitles",
					src: e.src,
					srcLang: e.lang,
					label: e.label
				}, e.src))
			}),
			/* @__PURE__ */ l("div", {
				className: T.picture,
				"data-picture": "",
				onPointerDown: lr,
				onPointerUp: ur,
				onPointerCancel: cr,
				onPointerLeave: cr,
				onDoubleClick: (e) => {
					e.nativeEvent.pointerType !== "touch" && !ce() && X();
				},
				onContextMenu: (e) => {
					if (e.preventDefault(), cr(), ce()) return;
					let t = d.current.getBoundingClientRect();
					I(null), R(L ? null : {
						x: Math.min(e.clientX - t.left, t.width - 270),
						y: Math.min(e.clientY - t.top, Math.max(8, t.height - 250))
					});
				}
			}),
			ee.length > 0 && /* @__PURE__ */ l("div", {
				className: T.captions,
				style: { "--scale": p.captionSize },
				children: ee.map((e, t) => /* @__PURE__ */ l("span", { children: e }, t))
			}),
			oe && !C.failed && !D && !ei && /* @__PURE__ */ l("div", {
				className: T.spinner,
				role: "status",
				"aria-label": "Loading"
			}),
			V && /* @__PURE__ */ u("div", {
				className: T.bezel,
				"data-side": V.side,
				children: [V.icon && /* @__PURE__ */ l("i", { children: /* @__PURE__ */ l(f, {
					n: V.icon,
					size: 30
				}) }), V.text && /* @__PURE__ */ l("b", { children: V.text })]
			}, V.n),
			en && /* @__PURE__ */ u("div", {
				className: T.fast,
				children: ["2x ", /* @__PURE__ */ l(f, {
					n: "ahead",
					size: 16
				})]
			}),
			ot && /* @__PURE__ */ l("p", {
				className: T.elsewhere,
				children: "Playing in the small window"
			}),
			C.failed && /* @__PURE__ */ u("div", {
				className: T.failed,
				role: "alert",
				children: [
					/* @__PURE__ */ l("b", { children: "This video did not load" }),
					/* @__PURE__ */ l("p", { children: "Check your connection, then try again." }),
					/* @__PURE__ */ l("button", {
						type: "button",
						onClick: () => {
							tr.current = !0, C.retry();
						},
						children: "Try again"
					})
				]
			}),
			/* @__PURE__ */ u("div", {
				className: T.topbar,
				children: [
					e.onBack && /* @__PURE__ */ l("button", {
						type: "button",
						"data-back": "",
						onClick: e.onBack,
						"aria-label": "Back",
						children: /* @__PURE__ */ l(f, { n: "back" })
					}),
					/* @__PURE__ */ l("p", { children: e.title }),
					/* @__PURE__ */ l("button", {
						type: "button",
						"data-menu": "",
						"aria-label": "Settings",
						"aria-expanded": !!F,
						onClick: () => I((e) => e ? null : "root"),
						children: /* @__PURE__ */ l(f, { n: "settings" })
					})
				]
			}),
			!ei && !C.failed && /* @__PURE__ */ u("div", {
				className: T.middle,
				"data-blocked": D || void 0,
				children: [
					(e.previous || e.next) && /* @__PURE__ */ l("button", {
						type: "button",
						disabled: !e.previous,
						onClick: e.previous?.onSelect,
						"aria-label": "Previous video",
						children: /* @__PURE__ */ l(f, {
							n: "prev",
							size: 30
						})
					}),
					/* @__PURE__ */ l("button", {
						type: "button",
						"data-main": "",
						onClick: () => K(!1),
						"aria-label": w ? "Play" : "Pause",
						children: /* @__PURE__ */ l(f, {
							n: re ? "replay" : w ? "play" : "pause",
							size: 42
						})
					}),
					(e.previous || e.next) && /* @__PURE__ */ l("button", {
						type: "button",
						disabled: !e.next,
						onClick: e.next?.onSelect,
						"aria-label": "Next video",
						children: /* @__PURE__ */ l(f, {
							n: "next",
							size: 30
						})
					})
				]
			}),
			e.children ?? (ue && e.next && /* @__PURE__ */ l(de, {
				next: e.next,
				auto: m,
				replay: G
			})),
			/* @__PURE__ */ u("div", {
				className: T.controls,
				children: [/* @__PURE__ */ l(et, {
					video: s,
					duration: ae,
					stream: C,
					src: e.src,
					seek: q,
					wake: Q
				}), /* @__PURE__ */ u("div", {
					className: T.buttons,
					children: [
						/* @__PURE__ */ l(j, {
							label: re ? "Replay" : w ? "Play" : "Pause",
							k: "k",
							children: /* @__PURE__ */ l("button", {
								type: "button",
								className: T.wide,
								onClick: () => K(!1),
								"aria-label": w ? "Play" : "Pause",
								children: /* @__PURE__ */ l(f, {
									n: re ? "replay" : w ? "play" : "pause",
									size: 30
								})
							})
						}),
						e.previous && /* @__PURE__ */ l(j, {
							label: `Previous: ${e.previous.title}`,
							k: "Shift+P",
							children: /* @__PURE__ */ l("button", {
								type: "button",
								className: T.wide,
								onClick: e.previous.onSelect,
								"aria-label": "Previous video",
								children: /* @__PURE__ */ l(f, { n: "prev" })
							})
						}),
						e.next && /* @__PURE__ */ l(j, {
							label: `Next: ${e.next.title}`,
							k: "Shift+N",
							children: /* @__PURE__ */ l("button", {
								type: "button",
								className: T.wide,
								onClick: e.next.onSelect,
								"aria-label": "Next video",
								children: /* @__PURE__ */ l(f, { n: "next" })
							})
						}),
						/* @__PURE__ */ u("div", {
							className: T.volume,
							children: [/* @__PURE__ */ l(j, {
								label: p.muted ? "Unmute" : "Mute",
								k: "m",
								children: /* @__PURE__ */ l("button", {
									type: "button",
									onClick: an,
									"aria-label": p.muted ? "Unmute" : "Mute",
									children: /* @__PURE__ */ l(f, { n: p.muted ? "muted" : p.volume < .5 ? "volumeLow" : "volume" })
								})
							}), /* @__PURE__ */ l("input", {
								type: "range",
								min: 0,
								max: 100,
								value: p.muted ? 0 : Math.round(p.volume * 100),
								"aria-label": "Volume",
								style: { "--at": `${p.muted ? 0 : p.volume * 100}%` },
								onChange: (e) => Y(Number(e.target.value) / 100)
							})]
						}),
						/* @__PURE__ */ l(tt, {
							video: s,
							duration: ae,
							remaining: p.remaining
						}),
						e.title && /* @__PURE__ */ l("p", {
							className: T.now,
							children: e.title
						}),
						/* @__PURE__ */ l("span", { className: T.gap }),
						(e.previous || e.next) && /* @__PURE__ */ l(j, {
							label: `Autoplay is ${m ? "on" : "off"}`,
							children: /* @__PURE__ */ l("button", {
								type: "button",
								className: `${T.auto} ${T.wide}`,
								role: "switch",
								"aria-checked": m,
								"aria-label": "Autoplay the next video",
								onClick: () => v({ autoplay: !m }),
								children: /* @__PURE__ */ l("i", { children: /* @__PURE__ */ l(f, {
									n: m ? "play" : "pause",
									size: 11
								}) })
							})
						}),
						C.captions.length > 0 && /* @__PURE__ */ l(j, {
							label: "Captions",
							k: "c",
							children: /* @__PURE__ */ l("button", {
								type: "button",
								className: T.underlined,
								"aria-pressed": !!p.captions,
								"aria-label": "Captions",
								onClick: un,
								children: /* @__PURE__ */ l(f, { n: "captions" })
							})
						}),
						/* @__PURE__ */ l(j, {
							label: "Settings",
							off: !!F,
							children: /* @__PURE__ */ u("button", {
								type: "button",
								className: T.gear,
								"data-menu": "",
								"aria-label": "Settings",
								"aria-expanded": !!F,
								onClick: () => {
									R(null), I((e) => e ? null : "root");
								},
								children: [/* @__PURE__ */ l(f, { n: "settings" }), dr && /* @__PURE__ */ l("b", { children: dr })]
							})
						}),
						ti && /* @__PURE__ */ l(j, {
							label: "Small window",
							k: "i",
							children: /* @__PURE__ */ l("button", {
								type: "button",
								className: T.wide,
								"aria-label": "Play in a small window",
								onClick: sn,
								children: /* @__PURE__ */ l(f, { n: "mini" })
							})
						}),
						e.onTheaterChange && /* @__PURE__ */ l(j, {
							label: e.theater ? "Default view" : "Theatre mode",
							k: "t",
							children: /* @__PURE__ */ l("button", {
								type: "button",
								className: T.theaterButton,
								"aria-pressed": !!e.theater,
								"aria-label": "Theatre mode",
								onClick: cn,
								children: /* @__PURE__ */ l(f, {
									n: e.theater ? "theaterExit" : "theater",
									size: 26
								})
							})
						}),
						/* @__PURE__ */ l(j, {
							label: N ? "Exit full screen" : "Full screen",
							k: "f",
							end: !0,
							children: /* @__PURE__ */ l("button", {
								type: "button",
								"aria-label": N ? "Exit full screen" : "Full screen",
								onClick: X,
								children: /* @__PURE__ */ l(f, { n: N ? "fullExit" : "full" })
							})
						})
					]
				})]
			}),
			F && /* @__PURE__ */ l(nt, {
				page: F,
				go: I,
				stream: C,
				prefs: p,
				series: !!(e.previous || e.next),
				sleepAt: H,
				onSpeed: on,
				onQuality: dn,
				onCaptions: ln,
				onSleep: nn
			}),
			L && /* @__PURE__ */ u("div", {
				className: T.context,
				"data-menu": "",
				role: "menu",
				style: {
					left: L.x,
					top: L.y
				},
				onClick: () => R(null),
				children: [
					/* @__PURE__ */ u("button", {
						type: "button",
						role: "menuitemcheckbox",
						"aria-checked": P,
						onClick: () => ct(!P),
						children: [
							/* @__PURE__ */ l(f, {
								n: "loop",
								size: 20
							}),
							"Loop",
							P && /* @__PURE__ */ l(f, {
								n: "check",
								size: 18
							})
						]
					}),
					e.onCopyLink && /* @__PURE__ */ u("button", {
						type: "button",
						role: "menuitem",
						onClick: () => e.onCopyLink?.(),
						children: [/* @__PURE__ */ l(f, {
							n: "link",
							size: 20
						}), "Copy link"]
					}),
					e.onCopyLink && /* @__PURE__ */ u("button", {
						type: "button",
						role: "menuitem",
						onClick: () => e.onCopyLink?.(s?.currentTime),
						children: [/* @__PURE__ */ l(f, {
							n: "link",
							size: 20
						}), "Copy link at current time"]
					}),
					/* @__PURE__ */ u("button", {
						type: "button",
						role: "menuitem",
						onClick: () => B(!0),
						children: [/* @__PURE__ */ l(f, {
							n: "keys",
							size: 20
						}), "Keyboard shortcuts"]
					}),
					/* @__PURE__ */ u("button", {
						type: "button",
						role: "menuitem",
						onClick: () => lt(!z),
						children: [/* @__PURE__ */ l(f, {
							n: "info",
							size: 20
						}), "Stats for nerds"]
					})
				]
			}),
			z && s && /* @__PURE__ */ l(rt, {
				video: s,
				stream: C,
				onClose: () => lt(!1)
			}),
			ut && /* @__PURE__ */ l(it, {
				series: !!(e.previous || e.next),
				theater: !!e.onTheaterChange,
				onClose: () => B(!1)
			})
		]
	});
}), ue = 5;
function de({ next: e, auto: t, replay: n }) {
	let [i, s] = o(t ? ue : 0), c = a(e.onSelect);
	return c.current = e.onSelect, r(() => {
		if (!i) return;
		let e = setTimeout(() => {
			i === 1 ? c.current() : s(i - 1);
		}, 1e3);
		return () => clearTimeout(e);
	}, [i]), /* @__PURE__ */ u("div", {
		className: T.over,
		children: [
			/* @__PURE__ */ l("p", { children: i ? `Up next in ${i}` : "Up next" }),
			/* @__PURE__ */ l("h2", { children: e.title }),
			!!e.duration && /* @__PURE__ */ l("small", { children: E(e.duration) }),
			/* @__PURE__ */ u("div", { children: [/* @__PURE__ */ l("button", {
				type: "button",
				onClick: i ? () => s(0) : n,
				children: i ? "Cancel" : "Watch again"
			}), /* @__PURE__ */ u("button", {
				type: "button",
				"data-main": "",
				onClick: e.onSelect,
				children: [/* @__PURE__ */ l(f, {
					n: "play",
					size: 20
				}), "Play now"]
			})] }),
			i > 0 && /* @__PURE__ */ l("i", { style: { animationDuration: `${ue}s` } })
		]
	});
}
function et({ video: e, duration: t, stream: n, src: r, seek: i, wake: s }) {
	let c = a(null), d = O(e, "timeupdate seeking seeked loadedmetadata emptied", (e) => e.currentTime, 0), f = O(e, "progress timeupdate seeked emptied", (e) => {
		for (let t = 0; t < e.buffered.length; t++) if (e.buffered.start(t) <= e.currentTime + .5 && e.buffered.end(t) >= e.currentTime) return e.buffered.end(t);
		return 0;
	}, 0), [p, m] = o(null), [h, g] = o(null), _ = re(n.hls, r), v = h ?? d, y = (e) => `${t ? Math.min(100, e / t * 100) : 0}%`, b = (e) => {
		let n = c.current.getBoundingClientRect(), r = Math.min(Math.max(0, e.clientX - n.left), n.width), i = r / n.width * t;
		return m({
			t: i,
			x: r
		}), _.show(i), s(), i;
	};
	return /* @__PURE__ */ u("div", {
		ref: c,
		className: T.timeline,
		"data-drag": h !== null || void 0,
		role: "slider",
		tabIndex: 0,
		"aria-label": "Position",
		"aria-valuemin": 0,
		"aria-valuemax": Math.round(t),
		"aria-valuenow": Math.round(v),
		"aria-valuetext": `${E(v)} of ${E(t)}`,
		onPointerDown: (e) => {
			e.button === 0 && t && (e.currentTarget.setPointerCapture(e.pointerId), g(b(e)));
		},
		onPointerMove: (e) => {
			if (!t) return;
			let n = b(e);
			h !== null && g(n);
		},
		onPointerUp: () => {
			h !== null && (i(h), g(null)), ce() && m(null);
		},
		onPointerCancel: () => {
			g(null), m(null);
		},
		onPointerLeave: () => {
			h === null && m(null);
		},
		children: [
			/* @__PURE__ */ u("div", {
				className: T.track,
				children: [
					/* @__PURE__ */ l("i", {
						className: T.buffered,
						style: { width: y(f) }
					}),
					p && /* @__PURE__ */ l("i", {
						className: T.hovered,
						style: { width: y(p.t) }
					}),
					/* @__PURE__ */ l("i", {
						className: T.played,
						style: { width: y(v) }
					})
				]
			}),
			/* @__PURE__ */ l("b", {
				className: T.knob,
				style: { left: y(v) }
			}),
			/* @__PURE__ */ u("div", {
				className: T.preview,
				"data-on": !!p || void 0,
				"data-picture": _.ready || void 0,
				style: { left: p ? `clamp(84px, ${p.x}px, calc(100% - 84px))` : 0 },
				"aria-hidden": "true",
				children: [/* @__PURE__ */ l("video", {
					ref: _.ref,
					muted: !0,
					playsInline: !0,
					tabIndex: -1
				}), /* @__PURE__ */ l("span", { children: E(p?.t ?? 0) })]
			})
		]
	});
}
function tt({ video: e, duration: t, remaining: n }) {
	let r = O(e, "timeupdate seeking seeked loadedmetadata emptied", (e) => Math.floor(e.currentTime), 0);
	return /* @__PURE__ */ u("button", {
		type: "button",
		className: T.time,
		title: n ? "Show time played" : "Show time left",
		onClick: () => v({ remaining: !n }),
		children: [
			n ? `-${E(t - r)}` : E(r),
			" ",
			/* @__PURE__ */ l("i", { children: "/" }),
			" ",
			E(t)
		]
	});
}
var j = ({ label: e, k: t, off: n, end: r, children: i }) => /* @__PURE__ */ u("span", {
	className: T.tipped,
	children: [i, !n && /* @__PURE__ */ u("em", {
		"data-end": r || void 0,
		"aria-hidden": "true",
		children: [e, t && /* @__PURE__ */ l("kbd", { children: t })]
	})]
});
function nt({ page: e, go: t, stream: n, prefs: i, series: o, sleepAt: s, onSpeed: d, onQuality: p, onCaptions: m, onSleep: h }) {
	let g = a(null);
	r(() => {
		g.current?.querySelector("[aria-checked=true], button")?.focus({ preventScroll: !0 });
	}, [e]);
	let _ = n.heights.length && i.quality ? n.heights.find((e) => e <= i.quality) ?? n.heights.at(-1) : 0, y = `Auto${n.height ? ` (${n.height}p)` : ""}`, b = n.captions.find((e) => e.lang === i.captions)?.label ?? "Off", x = s === "end" ? "End of video" : s ? `${Math.max(1, Math.round((s - Date.now()) / 6e4))} min left` : "Off", S = (e, n, r, i) => /* @__PURE__ */ u("button", {
		type: "button",
		role: "menuitem",
		onClick: () => t(e),
		children: [
			/* @__PURE__ */ l(f, {
				n,
				size: 22
			}),
			/* @__PURE__ */ l("span", { children: r }),
			/* @__PURE__ */ l("small", { children: i }),
			/* @__PURE__ */ l(f, {
				n: "right",
				size: 18
			})
		]
	}), C = (e, n, r = "root") => /* @__PURE__ */ u(c, { children: [/* @__PURE__ */ u("button", {
		type: "button",
		className: T.menuHead,
		onClick: () => t(r),
		children: [/* @__PURE__ */ l(f, {
			n: "left",
			size: 20
		}), /* @__PURE__ */ l("span", { children: e })]
	}), n.map((e, n) => /* @__PURE__ */ u("button", {
		type: "button",
		role: "menuitemradio",
		"aria-checked": e.on,
		onClick: () => {
			e.pick(), t(null);
		},
		children: [/* @__PURE__ */ l("i", { children: e.on && /* @__PURE__ */ l(f, {
			n: "check",
			size: 20
		}) }), /* @__PURE__ */ l("span", { children: e.label })]
	}, n))] });
	return /* @__PURE__ */ u("div", {
		ref: g,
		className: T.menu,
		"data-menu": "",
		role: "menu",
		"aria-label": "Settings",
		onKeyDown: (n) => {
			if (![
				"ArrowDown",
				"ArrowUp",
				"ArrowLeft"
			].includes(n.key)) return;
			if (n.preventDefault(), n.stopPropagation(), n.nativeEvent.stopImmediatePropagation(), n.key === "ArrowLeft") {
				e !== "root" && t("root");
				return;
			}
			let r = [...g.current.querySelectorAll("button")];
			r[(r.indexOf(document.activeElement) + (n.key === "ArrowDown" ? 1 : -1) + r.length) % r.length]?.focus();
		},
		children: [
			e === "root" && /* @__PURE__ */ u(c, { children: [
				o && /* @__PURE__ */ u("button", {
					type: "button",
					role: "menuitemcheckbox",
					"aria-checked": i.autoplay,
					className: T.phoneRow,
					onClick: () => v({ autoplay: !i.autoplay }),
					children: [
						/* @__PURE__ */ l(f, {
							n: "next",
							size: 22
						}),
						/* @__PURE__ */ l("span", { children: "Autoplay next video" }),
						/* @__PURE__ */ l("small", { children: i.autoplay ? "On" : "Off" })
					]
				}),
				n.captions.length > 0 && S("captions", "captions", "Captions", b),
				S("sleep", "moon", "Sleep timer", x),
				S("speed", "speed", "Playback speed", D(i.rate)),
				n.heights.length > 0 && S("quality", "quality", "Quality", _ ? `${_}p` : y)
			] }),
			e === "speed" && C("Playback speed", ie.map((e) => ({
				label: D(e),
				on: i.rate === e,
				pick: () => d(e)
			}))),
			e === "quality" && C("Quality", [...n.heights.map((e) => ({
				label: /* @__PURE__ */ u(c, { children: [
					e,
					"p",
					e >= 720 && /* @__PURE__ */ l("sup", { children: "HD" })
				] }),
				on: _ === e,
				pick: () => p(e)
			})), {
				label: y,
				on: !_,
				pick: () => p(0)
			}]),
			e === "captions" && /* @__PURE__ */ u(c, { children: [C("Captions", [{
				label: "Off",
				on: !i.captions,
				pick: () => m("")
			}, ...n.captions.map((e) => ({
				label: e.label,
				on: i.captions === e.lang,
				pick: () => m(e.lang)
			}))]), S("size", "size", "Text size", oe.find((e) => e[1] === i.captionSize)?.[0] ?? "Normal")] }),
			e === "size" && C("Text size", oe.map(([e, t]) => ({
				label: e,
				on: i.captionSize === t,
				pick: () => v({ captionSize: t })
			})), "captions"),
			e === "sleep" && C("Sleep timer", [
				{
					label: "Off",
					on: !s,
					pick: () => h(null)
				},
				...ae.map((e) => ({
					label: `${e} minutes`,
					on: !1,
					pick: () => h(Date.now() + e * 6e4)
				})),
				{
					label: "End of this video",
					on: s === "end",
					pick: () => h("end")
				}
			])
		]
	});
}
function rt({ video: t, stream: n, onClose: i }) {
	let [, a] = o(0);
	r(() => {
		let e = setInterval(() => a((e) => e + 1), 1e3);
		return () => clearInterval(e);
	}, []);
	let s = t.getVideoPlaybackQuality?.(), c = n.hls.current, d = c?.levels[c.currentLevel], p = (() => {
		for (let e = 0; e < t.buffered.length; e++) if (t.buffered.start(e) <= t.currentTime + .3 && t.buffered.end(e) > t.currentTime) return t.buffered.end(e) - t.currentTime;
		return 0;
	})(), m = [
		["Player size", `${t.clientWidth}x${t.clientHeight}${s ? ` · ${s.droppedVideoFrames} dropped of ${s.totalVideoFrames}` : ""}`],
		["Now / best", `${t.videoWidth}x${t.videoHeight} / ${n.heights[0] ? `${n.heights[0]}p` : "?"}`],
		["Volume", `${Math.round(t.volume * 100)}%${t.muted ? " (muted)" : ""}`],
		["Codecs", [d?.videoCodec, d?.audioCodec].filter(Boolean).join(", ") || "?"],
		["Connection", c ? `${Math.round(c.bandwidthEstimate / 1e3).toLocaleString()} Kbps` : "?"],
		["Buffer ahead", `${p.toFixed(1)} s`],
		["Player", c ? "hls.js" : "browser"]
	];
	return /* @__PURE__ */ u("div", {
		className: T.stats,
		children: [/* @__PURE__ */ l("button", {
			type: "button",
			onClick: i,
			"aria-label": "Close stats",
			children: /* @__PURE__ */ l(f, {
				n: "close",
				size: 18
			})
		}), /* @__PURE__ */ l("dl", { children: m.map(([t, n]) => /* @__PURE__ */ u(e.Fragment, { children: [/* @__PURE__ */ l("dt", { children: t }), /* @__PURE__ */ l("dd", { children: n })] }, t)) })]
	});
}
var M = [
	["k or Space", "Play or pause"],
	["j / l", "Back or forward 10 seconds"],
	["← / →", "Back or forward 5 seconds"],
	["↑ / ↓", "Volume"],
	["0 to 9", "Jump to 0% to 90%"],
	["Home / End", "Start or end"],
	[", / .", "One frame, while paused"],
	["< / >", "Slower or faster"],
	["Shift+N / Shift+P", "Next or previous video"],
	["m", "Mute"],
	["c", "Captions"],
	["f", "Full screen"],
	["t", "Theatre mode"],
	["i", "Small window"],
	["?", "This list"]
];
function it({ series: t, theater: n, onClose: i }) {
	let o = M.filter(([e]) => (t || e !== "Shift+N / Shift+P") && (n || e !== "t")), s = a(null);
	return r(() => s.current?.focus(), []), /* @__PURE__ */ l("div", {
		className: T.help,
		role: "dialog",
		"aria-label": "Keyboard shortcuts",
		onClick: (e) => {
			e.target === e.currentTarget && i();
		},
		children: /* @__PURE__ */ u("div", { children: [/* @__PURE__ */ u("header", { children: [/* @__PURE__ */ l("h2", { children: "Keyboard shortcuts" }), /* @__PURE__ */ l("button", {
			ref: s,
			type: "button",
			onClick: i,
			"aria-label": "Close",
			children: /* @__PURE__ */ l(f, { n: "close" })
		})] }), /* @__PURE__ */ l("dl", { children: o.map(([t, n]) => /* @__PURE__ */ u(e.Fragment, { children: [/* @__PURE__ */ l("dt", { children: n }), /* @__PURE__ */ l("dd", { children: t })] }, t)) })] })
	});
}
export { A as Player, A as default };
