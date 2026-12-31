// fivemin/sound.js — WHAT ONE HEARS IN CHAPTER 1. The files are made by docs/next/five/sound/five.py; whose recordings they are: docs/next/five/sound/CREDITS.md; what goes where, line by line: docs/next/five/sound/WHERE.md
// The places, each with its own small object, each of its words one thing that happens:
//   wedding() 3.7 to 3.9 the people (the band: band.js)
//   day() 1.1 the drive · home() 1.2 to 1.4 the dish, the night, the garage · storm() 1.5 to 1.7 the weather, one and the same from the road to the light · rope() the climb · lamp() the bulb and the light · tune() hers
// Every file already sits where it belongs under somebody talking (−18 LUFS a line), so `vol` 1 means: as meant. No sound is ever the only way something is said. Without files, without sound, with the game muted: all of it does nothing, quietly.
import { ctx, hook } from "../../core/ctx.js";
import { holdAll, audioHeld, sharedAudio, sharedOut } from "../../audio.js";
import { save3d } from "../../core/save.js";
import { far } from "../../core/far.js";
import { synth } from "../interiors/fx.js";
import { A as TA, B as TB, notes } from "./tune.js";
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, k) => a + (b - a) * clamp(k), rnd = (a, b) => a + Math.random() * (b - a);
const BASE = new URL("../../../assets/fivemin/sound/", import.meta.url).href, PAD = 0.17;      // (a file that goes round has .35 s of itself before and behind the round)
/** what goes round, and after how many seconds */
export const LOOPS = { "rain-roof": 11, "rain-ground": 12, "rain-her": 9, "rain-glass": 10, "rain-umbrella": 8, "wind-low": 13, "wind-howl": 12, "sea-storm": 14, "tires-wet": 8, wipers: 2.9, "her-room": 8, ember: 6, "lamp-hum": 6, "lamp-turn": 5, motor: 4.8, "tires-dry": 9, radio: 36.923, line: 8, laundry: 6, "street-day": 12, "street-noon": 14, "engine-idle": 6, "wet-street": 20, "old-street": 24, "water-run": 6, "van-waits": 5, leaves: 16, "rain-canopy": 9, "rain-bench": 15, polish: 6.981, "room-full": 12, "street-full": 11, "truck-old": 9, "timer-tick": 8, "kitchen-day": 9, stove: 6, "room-night": 10, clock: 8, "hall-air": 11, "hall-town": 13, "window-hum": 8, "string-hum": 3, closet: 9, "lobby-air": 15, paper: 2, fridge: 10, "breath-a": 7.7, "breath-b": 6.7, "gray-dawn": 14 };
/** what there are several of (never the same one twice in a row) */
export const TAKES = { gust: 3, breaker: 4, "thunder-near": 3, "thunder-roll": 3, "thunder-far": 3, wipe: 2, pull: 6, slip: 2, creak: 5, pulley: 3, knock: 3, kick: 2, glass: 2, strap: 2, "gull-call": 2, "gull-wings": 2, "bulb-wrong": 3, "bulb-turn": 5, "lamp-joint": 3, window: 2, coin: 3, foil: 3, stair: 5, "crate-slide": 2, slippers: 3, "box-shuffle": 3, shoulder: 2, spoon: 4, "dish-tug": 2, curtain: 3, knuckle: 3, rub: 4, pigeon: 3, "ball-wall": 2, "bike-bell": 2, splash: 4, answer: 6, torch: 2, "step-her": 3, "step-lulu": 3, hey: 3, "hey-men": 3, "hey-all": 3, cheer: 4, "cheer-all": 3, laugh: 4, kids: 3, whistle: 3, "ring-hand": 4, stamp: 3, "stamp-run": 2, "stamp-all": 2, popper: 2, pushed: 4, flash: 2, beep: 3, "foil-coin": 2, "box-in": 2, "tower-lean": 3, "hall-step": 5, "hall-step-far": 5, string: 5, "string-tug": 2, "window-on": 3, "window-off": 2, "window-knock": 3, "window-voice": 6, snip: 4, "clock-hands": 2, "shutter-pull": 2, thick: 3, eye: 5, "lobby-step": 4, "glass-door": 2, lace: 5, "wind-tooth": 5, drip: 6, "screw-touch": 3, "screw-give": 6, "screw-slip": 3, "screw-wait": 3, "chair-sits": 2, "coat-sleeve": 2, "gold-drawer": 2, "coin-picked": 2, "reed-pump-D": 2, "reed-pump-Gm": 2, "reed-pump-Cm": 2, "reed-pump-D7": 2, "reed-62": 2, "reed-63": 2, "reed-66": 2, "reed-67": 2, "reed-69": 2, "reed-70": 2, "reed-72": 2, "reed-74": 2, "reed-75": 2 };
const WEATHER = ["wind-low", "wind-howl", "sea-storm", "rain-ground", "gust", "thunder-roll"];
/** what each place fetches */
export const NEEDS = {
    day: ["tires-dry", "radio", "coin", "coin-row", "ring-car", "hang-up", "laundry", "gull-wings", "gull-call", "horn-van"],
    home: ["foil", "room-night", "clock", "rain-glass", "wind-howl", "thunder-far", "ring-night", "line", "hang-up", "stair", "stair-third", "slippers", "front-door", "rain-ground", "rain-umbrella", "crate-slide", "strap", "door-shut",
        "street-day", "coin", "brake-soft", "dish-give", "dish-tug", "door-hurry", "earring", "light-pass", "door-fall", "key-fob", "car-unlock", "relay", "box-lift", "box-down", "box-shuffle", "box-trunk", "shoulder", "stove-light", "stove", "chair-out", "bowl", "spoon"],
    block: ["street-noon", "curtain", "cat-asks", "knuckle", "chair-under", "door-opens", "door-shuts", "steps-up", "rain-pipe", "pipe-held", "he-lands", "glasses", "rub"],
    puddle: ["wet-street", "pigeon", "shutter-up", "bus-far", "old-street", "radio", "ball-wall", "bike-bell", "street-noon", "tires-wet", "tires-dry", "water-run", "splash", "splash-high", "house-lift", "house-steps", "house-down", "tram-bell", "tram-under", "tram-by", "skates", "under", "horn-here", "answer", "van-waits", "van-leaves"],
    park: ["leaves", "tires-dry", "horn-dent", "horn-park", "park-back", "kerb", "engine-off", "one-bird"],
    bench: ["flat-steps", "belt", "handbag", "bench-sit", "car-pulls", "door-shut"],      // (chapter 3, on top of "park")
    late: ["rain-canopy", "rain-bench", "rain-ground", "rain-her", "tires-wet", "wipers", "lamp-hum", "door-shut", "door-open", "belt", "pat", "wet-coat", "choc-foil", "wool-brush", "polish"],
    ring: ["room-full", "street-full", "hey", "hey-men", "hey-all", "cheer", "cheer-all", "laugh", "kids", "whistle", "ring-hand", "stamp", "stamp-run", "stamp-all", "sheet", "popper", "pushed", "ring-doors", "flash", "beep", "bus-held", "train", "foil-bag", "cake-down", "applause", "good-nights"],      // (3.7 to 3.9; the band itself: band.js)
    drive: ["starts-up", "fits", "foil-coin", "sheet", "truck-old", "pothole", "truck-dies", "truck-beep", "timer-wind", "timer-tick", "timer-ring", "box-in", "tower-in", "tower-lean", "gets-in", "bus-answers", "bus-goes", "steel-door", "kitchen-day", "bite", "flash",
        "reed-62", "reed-63", "reed-66", "reed-67", "reed-69", "reed-70", "reed-72", "reed-74", "reed-75", "reed-bass-D", "reed-bass-Gm", "reed-bass-Cm", "reed-bass-D7", "reed-pump-D", "reed-pump-Gm", "reed-pump-Cm", "reed-pump-D7"],      // (3.2 to 3.6, on top of "park")
    second: ["dish-falls", "sash", "blind", "slats-part", "slats-back", "engine-idle"],
    road: [...WEATHER, "thunder-far", "rain-roof", "tires-wet", "wipers", "breaker", "door-open", "door-shut", "wipe"],
    tower: [...WEATHER, "thunder-near", "rain-her", "breaker", "wave-road", "horn-far", "strap", "hook", "pull", "slip", "creak", "pulley", "knock", "kick", "glass", "gull-call", "gull-wings", "gull-sits", "her-room", "in-bulb", "ember"],
    write: ["coin", "sea-storm", "kick", "pulley", "brake-soft", "foil", "handbag", "step-lulu"],      // (write.js)
    town: ["tires-wet", "lamp-hum", "room-night", "bulb-click", "lamp-joint", "door-open", "door-shut", "booth-window", "torch", "sleeve", "step-her", "step-lulu"],      // (2.1, townout.js › ears: borrowed for now)
    windows: ["hall-air", "hall-town", "window-hum", "hall-step", "hall-step-far", "string", "string-letgo", "string-find", "string-tug", "string-jerk", "string-hum", "little-door", "window-on", "window-off", "window-knock", "window-voice", "hall-opens", "hall-all", "hall-bang", "last-late", "last-back", "last-with", "last-down", "last-up", "closet", "ding"],      // (4.4 and 4.5)
    lobby: ["lobby-air", "lobby-step", "glass-door", "ticket", "ding", "snip", "clock-hands", "shutter-pull", "paper-on", "paper", "paper-off", "thick", "eye", "rattle", "big-ding", "far-window", "thick-jerk", "lamps-out", "lamps-on", "lace", "bench-sit", "letter", "cushion"],      // (4.3 and 4.6; this and what follows is made by four.py)
    up: ["rain-ground", "rain-her", "tires-wet", "wipe", "key-hand", "wind-tooth", "timer-shake", "timer-tick", "pane-knock", "towel", "door-shut", "door-opens", "door-shuts", "knuckle", "up-laugh-mirel", "up-laugh-lulu"],      // (4.1, 4.2, 4.7)
    nightkitchen: ["clock", "rain-glass", "fridge", "fridge-off", "fridge-on", "drip", "screw-touch", "screw-give", "screw-slip", "screw-click", "screw-wait", "earring-hand", "chair-sits", "coat-sleeve", "lock-hand", "gold-drawer", "coin-rolls", "coin-picked", "chair-next-door", "letter", "chair-out"],      // (4.8)
    couch: ["clock", "rain-glass", "blanket", "lamp-off", "floor-sits", "breath-a", "breath-b", "four-ticks", "window-up", "gray-dawn", "cart-comes"],      // (4.9)
    lamp: [...WEATHER, "thunder-far", "rain-glass", "rain-her", "bulb-unscrew", "bulb-old-down", "bulb-seat", "bulb-push", "bulb-wrong", "bulb-turn", "bulb-click", "lamp-on", "lamp-hum", "lamp-turn", "lamp-joint", "window", "van-start", "motor-catch", "motor"],
};
export const files = L => [...new Set(L.flatMap(n => (TAKES[n] ? Array.from({ length: TAKES[n] }, (_, i) => `${n}-${i + 1}`) : [n])))];

// ───────────────────────── the player ─────────────────────────
/** where it comes out; a test puts its own in */
/** The net can be gone for a moment, and then everything that's on its way is lost at once, a whole place: so twice more, a little later. (A file that isn't there isn't asked for again) */
const again = (u, k = 0) => fetch(u).then(r => (r.ok ? r.arrayBuffer() : null)).catch(() => (k > 1 ? null : new Promise(r => setTimeout(r, 400 + 1200 * k)).then(() => again(u, k + 1))));
// A phone call takes the sound: its clock stands still, and all that began meanwhile would go off at once afterwards. So nothing begins while it doesn't run, but for the second after a touch: then it's just waking up (the very first touch, too), and what begins waits for it.
let hand = -1e9, first = null; const asleep = () => { const a = sharedAudio(); return !a || a.state !== "running"; };
for (const e of ["touchend", "click", "keydown"]) window.addEventListener(e, () => { if (asleep() && performance.now() - hand > 10000) hand = performance.now(); }, { capture: true, passive: true });
export const io = {
    get() {
        if (audioHeld()) return null; const s = synth(); if (s && s.ac.state === "running") return s; if (performance.now() - hand > 1000) return null; if (s) return s;
        const ac = sharedAudio(); if (!ac || save3d.sound === false || ctx.skipping) return null; if (!first) { first = ac.createGain(); first.gain.value = 0.55; first.connect(sharedOut()); } return { ac, out: first };      // (interiors/fx.js › synth only begins once it runs)
    }, fetch: n => again(far(`${BASE}${n}.mp3`)), log: null };
const UP = 1 / 0.55;      // (interiors/fx.js turns everything down to .55 on its way out; a file at vol 1 should come out as loud as it is)
const bufs = new Map(), busy = new Map(), held = new Map(), last = {};
/** Fetch and unpack what a place needs (call it a scene ahead); free() lets go of it again. What two places share is only there once. */
export async function load(place) {
    const L = files(NEEDS[place] || []); held.set(place, L); const C = window.OfflineAudioContext; if (!C) return;
    await Promise.race([new Promise(r => setTimeout(r, 1500)), Promise.all(L.map(n => { if (busy.has(n)) return busy.get(n);          /* (somebody else has sent for it: wait for that, too, or whoever asks thinks it's all there) */ if (bufs.has(n)) return null; const q = (async () => { bufs.set(n, null); try { const ab = await io.fetch(n), b = ab && trim(n, await new C(1, 1, RATE(n)).decodeAudioData(ab)); if (b && [...held.values()].some(q => q.includes(n))) bufs.set(n, b); else bufs.delete(n); } catch (e) { bufs.delete(n); } finally { busy.delete(n); } })(); busy.set(n, q); return q; }))]);          /* (a scene waits for its sounds, but not for good: whatever is late is heard when it comes) */
}
/** The wedding needs its room for the band: the people are unpacked smaller, the long far ones smallest; and nobody keeps the silence behind a sound. */
const FAR = new Set(["room-full", "street-full", "train", "applause", "good-nights", "bus-held"]), RATE = n => (FAR.has(n) ? 16000 : NEEDS.ring.includes(n.replace(/-\d$/, "")) && !NEEDS.drive.includes(n.replace(/-\d$/, "")) ? 22050 : 32000);
function trim(n, b) { if (LOOPS[n] || !b) return b; const D = Array.from({ length: b.numberOfChannels }, (_, c) => b.getChannelData(c)), n0 = b.length; let i = n0 - 1; while (i > 0 && D.every(d => Math.abs(d[i]) < 4e-4)) i--; i = Math.min(n0, i + 400); if (i > n0 * 0.95) return b; const o = new AudioBuffer({ length: i, numberOfChannels: D.length, sampleRate: b.sampleRate }); D.forEach((d, c) => o.copyToChannel(d.subarray(0, i), c)); return o; }
export function free(place) { held.delete(place); const stay = new Set([...held.values()].flat()); for (const n of [...bufs.keys()]) if (!stay.has(n)) bufs.delete(n); }
export const has = n => !!bufs.get(n);
export const mem = () => [...bufs.values()].reduce((s, b) => s + (b ? b.length * 4 * b.numberOfChannels : 0), 0);
/** THE PAUSE. Behind the menu most scenes stand still altogether, so nobody told their sounds: the rain and the room went on, softly. So every mouth that's open is told here. They get quiet, and then they hang on nothing: what isn't heard isn't reckoned either, and goes on where it was.
 *  In another tab, or with the phone put away, the whole sound stops. */
export const OPEN = new Set(); let still = 0;
hook("tick", dt => { if (!ctx.paused) { if (still) { still = 0; for (const m of OPEN) m.rest(0); } return; } const was = still; still += dt || 1 / 60; if (!was) for (const m of OPEN) m.rest(1); else if (was < 0.5 && still >= 0.5) for (const m of OPEN) m.rest(2); }, 990);
let mine = false;      // (only what was held here is let go here: a second tab or an ad holds it for its own reasons)
document.addEventListener("visibilitychange", () => { if (!document.hidden) { if (mine) { mine = false; holdAll(false); } return; } if (!still) { still = 1e-6; for (const m of OPEN) m.rest(1); } /* (no more pictures there, so the pause above isn't told either) */ setTimeout(() => { if (document.hidden && !mine && !audioHeld()) { mine = true; holdAll(true); } }, 200); });
/** One mouth: everything that belongs to one place comes out of it and stops with it. */
export function mouth() {
    let bus = null, ac = null, out = null, over = false, level = UP; const loops = new Map(), once = new Set();
    const open = () => { if (over) return null; const s = io.get(); if (!s) { if (bus) bus.gain.setTargetAtTime(0, ac.currentTime, 0.06); return null; } if (!bus) { ac = s.ac; bus = ac.createGain(); bus.gain.value = level; bus.connect(out = s.out); } return ac; };
    const chain = (b, o) => { const s = ac.createBufferSource(), g = ac.createGain(), f = ac.createBiquadFilter(), p = ac.createStereoPanner ? ac.createStereoPanner() : null; s.buffer = b; f.type = "lowpass"; f.frequency.value = o.hz || 16000; f.Q.value = 0.4; s.playbackRate.value = o.rate || 1; if (p) p.pan.value = clamp(o.pan || 0, -1, 1); s.connect(f).connect(g); (p ? g.connect(p) : g).connect(bus); return { s, g, f, p }; };
    const M = {
        /** play(name, { vol, pan −1…1, rate, hz: nothing above that, late: seconds from now, take, secs: let go after so many }) → { end(seconds) } or null */
        play(name, o = {}) {
            const n = TAKES[name]; let k = o.take; if (n && !k) { const L = last[name] ||= []; do k = 1 + Math.floor(Math.random() * n); while (n > 1 && L.includes(k)); L.push(k); if (L.length > n >> 1) L.shift(); } /* none of the last few again: of six voices, not one of the last three */ const id = n ? `${name}-${k}` : name, b = bufs.get(id), v = o.vol ?? 1; if (!b || v < 0.004 || !open()) return null;
            const h = chain(b, o), t = ac.currentTime + (o.late || 0); h.g.gain.value = v; h.s.start(t); if (o.secs) { h.g.gain.setTargetAtTime(0, t + o.secs, 0.022); h.s.stop(t + o.secs + 0.16); } once.add(h); h.s.onended = () => { once.delete(h); (h.p || h.g).disconnect(); }; if (io.log) io.log.push([ac.currentTime, id, v, o.late || 0]);
            return { end(s = 0.15) { try { h.g.gain.setTargetAtTime(0, ac.currentTime, s / 3); h.s.stop(ac.currentTime + s * 2); } catch (e) { /* over already */ } } };
        },
        /** to(name, vol, { pan, rate, hz, tc: how fast it gets there, late, wide: the same thing twice, half a round apart, left and right }): what goes round, as loud as this from now on (0 = it goes) */
        to(name, vol, o = {}) {
            let L = loops.get(name); if (!L) { const b = bufs.get(name); if (vol < 0.004 || !b || !open()) return; const n = LOOPS[name], at = rnd(0, n), IN = b.duration > n + 0.3 ? PAD : 0;      /* (a few are exactly one round long) */ L = { h: (o.wide ? [-0.8, 0.8] : [o.pan || 0]).map((pan, i) => { const h = chain(b, { ...o, pan }); h.g.gain.value = 0; h.s.loop = true; h.s.loopStart = IN; h.s.loopEnd = IN + n; h.s.start(0, IN + (at + i * n / 2) % n); return h; }), wide: o.wide, off: 0 }; loops.set(name, L); if (io.round) io.round.push([ac.currentTime, name, vol, 0]); /* (for tests, too, and apart from what is played once: io.log) */ }
            const t = ac.currentTime, tc = o.tc ?? 0.25, k = L.wide ? 0.72 : 1; if (vol < 0.004) { if (!L.off) L.off = t; if (t - L.off > tc * 7) { loops.delete(name); for (const h of L.h) { try { h.s.stop(); } catch (e) { /* stopped */ } (h.p || h.g).disconnect(); } return; } } else L.off = 0;
            if (Math.abs((L.v ?? -1) - vol) > 0.004 || vol < 0.004 && L.v !== 0) { L.v = vol < 0.004 ? 0 : vol; for (const h of L.h) h.g.gain.setTargetAtTime(L.v * k, t + (o.late || 0), tc); } if (o.rate && Math.abs((L.r || 1) - o.rate) > 0.004) { L.r = o.rate; for (const h of L.h) h.s.playbackRate.setTargetAtTime(o.rate, t, 0.06); }
            if (o.hz && Math.abs((L.z || 0) - o.hz) > o.hz * 0.02) { L.z = o.hz; for (const h of L.h) h.f.frequency.setTargetAtTime(o.hz, t, tc); } if (!L.wide && o.pan != null && Math.abs((L.p || 0) - o.pan) > 0.02) { L.p = o.pan; for (const h of L.h) if (h.p) h.p.pan.setTargetAtTime(clamp(o.pan, -1, 1), t, tc); }
        },
        /** once a frame: the pause, and the game's own switch */
        tick(k = 1) { const v = ctx.paused ? 0 : k * UP; if (!bus) level = v;      /* (it begins as quiet as it's meant to be, not at full and then down) */
            if (!open()) return; if (Math.abs(v - level) > 0.004) { level = v; bus.gain.setTargetAtTime(v, ac.currentTime, v < 0.01 ? 0.05 : 0.2); } },
        /** the pause: 1 quiet, 2 off the line, 0 on again as loud as it was meant to be */
        rest(k) { if (!bus || over) return; if (k === 2) return void bus.disconnect(); if (!k) bus.connect(out); bus.gain.setTargetAtTime(k ? 0 : level, ac.currentTime, k ? 0.05 : 0.2); },
        now: () => (open() ? ac.currentTime : -1),
        /** what goes round, and how loud each of it is meant to be right now (for tests) */ loops: () => Object.fromEntries([...loops].map(([n, L]) => [n, L.v || 0])),
        stop(s = 0.5) { if (over) return; over = true; OPEN.delete(M); if (!bus) return; bus.gain.setTargetAtTime(0, ac.currentTime, s / 3); const b = bus; setTimeout(() => { for (const L of loops.values()) for (const h of L.h) try { h.s.stop(); } catch (e) { /* stopped */ } for (const h of once) try { h.s.stop(); } catch (e) { /* over */ } loops.clear(); once.clear(); b.disconnect(); }, s * 2000); },
    }; OPEN.add(M); return M;
}

// ───────────────────────── 1.5 to 1.7 · the storm ─────────────────────────
// How loud each part of it is, by where she is. It comes nearer from line to line; behind the lamp's glass it's another world; when the light first stands over the sea it has all but stopped.
//                rain-roof  -ground  -her  -glass  wind-low  howl   sea   how far the thunder is (× what one sees)
const AT = {
    road:   { roof: 0.72, ground: 0.06, her: 0,    glass: 0,   low: 0.22, howl: 0.07, sea: 0.20, far: 3.6 },
    yard:   { roof: 0,    ground: 0.55, her: 0.55, glass: 0,   low: 0.40, howl: 0.18, sea: 0.60, far: 1.5 },
    rope:   { roof: 0,    ground: 0.20, her: 0.70, glass: 0,   low: 0.50, howl: 0.36, sea: 0.42, far: 1 },
    lamp:   { roof: 0,    ground: 0,    her: 0,    glass: 1.0, low: 0.34, howl: 0.30, sea: 0.30, far: 1.4, hz: 1500 },
    round:  { roof: 0,    ground: 0,    her: 0,    glass: 0.8, low: 0.42, howl: 0.20, sea: 0.62, far: 3, hz: 2400 },
    ground: { roof: 0,    ground: 0.40, her: 0.18, glass: 0,   low: 0.22, howl: 0.07, sea: 0.50, far: 5 },
};
/** Instead of storm.js › sound(), with the same three words update(S), thunder(v, late), stop(), and a few more. S: wind and windZ 0…1, calm, t; on the road also S.gust, S.near (somebody stands by the car) and S.v (how fast the car goes). */
export function storm(place = "road") {
    const W = mouth(), M = mouth(); let at = place, A = { ...AT[at] }, hush = 1, hushTo = 1, back = 0, lastG = null, brk = 3, t0 = 0, near = null, wet = 0;
    return {
        /** the mouth for things near her (the rope, the lamp: rope(S.sound.M), lamp(S.sound)); the weather has its own, that calm and hush turn down */
        M, W,
        /** road, yard, rope, lamp, round, ground: she's there now (it goes over within a second or two) */
        at(p) { if (AT[p]) at = p; },
        /** on the road: 0 = far from the light, 1 = there */
        nearer(k) { near = clamp(k); },
        update(S) {
            const dt = clamp(S.t - t0, 0, 0.1); t0 = S.t; const G = AT[at], e = 1 - Math.exp(-dt * 1.6); for (const k in AT.road) A[k] += (G[k] - A[k]) * e; const hz = G.hz || 15000;
            if ((back -= dt) < 0) hushTo = 1; hush += (hushTo - hush) * (1 - Math.exp(-dt * (hushTo < hush ? 6 : 0.7)));
            const g = clamp(Math.abs(S.wind) + Math.abs(S.windZ || 0)), q = at === "road" ? near ?? 0.3 : 1, v = clamp((S.v || 0) / 30), out = at === "road" ? clamp(S.near || 0) : 0; W.tick((S.calm ?? 1) * hush); M.tick();
            W.to("rain-roof", A.roof * mix(1, 0.45, out) * mix(0.62, 1, q), { wide: 1, tc: 0.5 }); W.to("rain-ground", (A.ground + out * 0.55 + wet * 0.5) * mix(0.8, 1, g), { wide: 1, tc: 0.5 }); W.to("rain-her", A.her * mix(0.75, 1.1, g), { tc: 0.4 }); W.to("rain-glass", A.glass * mix(0.7, 1.15, g), { wide: 1, tc: 0.4 });
            W.to("wind-low", A.low * mix(0.55, 1.35, g) * mix(0.6, 1, q), { wide: 1, tc: 0.3, hz, rate: mix(0.94, 1.08, g) }); W.to("wind-howl", (A.howl + g * g * (at === "road" ? 0.18 : 0.4)) * mix(0.6, 1, q), { tc: 0.35, hz, rate: mix(0.86, 1.2, g), pan: Math.sin(S.t * 0.31) * 0.4 });
            W.to("sea-storm", A.sea * mix(0.45, 1, q), { wide: 1, tc: 0.6, hz: hz < 9000 ? 1100 : 9000 }); if (at === "road") { M.to("tires-wet", v * (0.25 + 0.45 * v), { tc: 0.15, rate: mix(0.72, 1.12, v) }); M.to("wipers", 0.8 * mix(1, 0.3, out), { tc: 0.3 }); if (S.gust && S.gust !== lastG) { lastG = S.gust; this.gust(-0.3, 0.7); } } else { M.to("tires-wet", 0); M.to("wipers", 0); }
            if (at !== "road" && (brk -= dt) < 0) { brk = rnd(4.5, 9); if (G.sea > 0.5) this.breaker(rnd(0.3, 0.9), rnd(-0.6, 0.6)); }
        },
        /** Call it when the gust STARTS (a whole second before it pushes): one hears it come over the water, and at 1.0 s it's there. */
        gust(pan = 0, vol = 1) { W.play("gust", { vol: vol * (at === "lamp" ? 0.4 : 1), pan, hz: AT[at].hz || 15000 }); },
        /** One wave on the stones: how big (0…1), from where, how far off. */
        breaker(p = 0.5, pan = 0, metres = 20) { W.play("breaker", { vol: (0.3 + 0.5 * p) * clamp(26 / (metres + 12), 0.15, 1), pan, rate: 1.12 - p * 0.24, hz: mix(9000, 2500, metres / 90) }); },
        /** The thunder of a flash: v 0…1 how big. With metres it comes when it has to (340 m in a second) and sounds as near as it is; without: `late` says how far off it was. From the road to the light it comes nearer. 0 metres = now, here. */
        thunder(v = 0.5, late = 0, metres = null, pan = 0) {
            const seen = metres ?? late * 340, far = at === "road" ? mix(4.4, 1.6, near ?? 0.3) : AT[at].far, m = seen < 20 ? seen : seen * far, want = m < 330 ? 0 : m < 900 ? 1 : 2, n = [["thunder-near", "thunder-roll"], ["thunder-roll", "thunder-far"], ["thunder-far", "thunder-roll"]][want].find(q => has(q + "-1")) || "thunder-roll"; W.play(n, { vol: clamp(0.5 + v * 0.5, 0.3, 1) * (n === "thunder-near" ? mix(1, 0.7, m / 330) : n === "thunder-roll" ? mix(1, 0.75, (m - 330) / 600) : 1.1) * (at === "round" ? 0.5 : 1), late: m / 340, pan: pan * 0.7, hz: AT[at].hz ? 1800 : 15000 }); return m / 340;
        },
        /** The light stands over the sea for the first time: for so many seconds there's hardly any storm. Then it comes back, slowly. */
        hush(sec = 3.5, to = 0.10) { hushTo = to; back = sec; },
        /** the car door: she's out, she's in */
        door(open) { M.play(open ? "door-open" : "door-shut", { vol: 0.9 }); wet = open ? 1 : 0; },
        wipe() { M.play("wipe", { vol: 0.9 }); },
        stop() { W.stop(0.9); M.stop(0.9); },
    };
}

// ───────────────────────── 1.6 · the rope ─────────────────────────
/** No music here. It has a rhythm anyway: hers. M: the storm's mouth for near things, S.sound.M (it pauses and stops along with the storm). */
export function rope(M) {
    let side = 0, cr = 0, v0 = 0, on = 0;
    return {
        strap() { M.play("strap"); }, hook() { M.play("hook"); },
        /** one arm: left hand left, right hand right; `good`: how many good ones in a row (it runs a little lighter) */
        pull(s = 1, good = 0) { side = s; M.play("pull", { pan: s * 0.35, vol: 0.85 + Math.min(4, good) * 0.05, rate: 0.95 + Math.min(4, good) * 0.025 }); if (Math.random() < 0.3) M.play("pulley", { vol: 0.8, late: 0.12, rate: rnd(0.9, 1.05) }); },
        /** too early, the same hand twice, or into the wind: it runs through her fingers (k = how badly) */
        slip(k = 0.5, s = side) { M.play("slip", { pan: s * 0.35, vol: 0.5 + k * 0.6, rate: 1.15 - k * 0.2 }); },
        /** feet against the tower, and off */
        kick() { M.play("kick"); M.play("creak", { late: 0.1, vol: 0.9 }); },
        /** the crate meets the wall at so many metres a second; the big glass on it hums */
        knock(v = 1) { const k = clamp(v / 3); M.play("knock", { vol: 0.35 + k * 0.7, rate: 1.06 - k * 0.1 }); M.play("glass", { vol: 0.35 + k * 0.7, late: 0.02 }); },
        glass(vol = 0.7) { M.play("glass", { vol }); },
        /** in · sits · call · off */
        gull(w) { if (w === "in") M.play("gull-wings", { take: 1, pan: 0.6, vol: 0.9 }); else if (w === "sits") M.play("gull-sits", { pan: 0.25 }); else if (w === "call") M.play("gull-call", { pan: 0.25, vol: 0.85, take: 1 }); else { M.play("gull-call", { pan: 0.35, vol: 0.9, take: 2 }); M.play("gull-wings", { take: 2, pan: 0.5, late: 0.1 }); } },
        /** the big one: call it when T.wave starts. 3.1 s until it's at the car, until 8.3 s it drags back */
        wave() { M.play("wave-road", { vol: 1.05 }); },
        /** three from below: long, short, short */
        horn() { M.play("horn-far", { vol: 0.9, pan: 0.3 }); },
        /** the lightning goes into the bulb */
        lit() { M.play("in-bulb"); },
        /** Every frame: vx how fast she swings · win 0…1 how close Mirel's lit window is · ember 0…1 what's still glowing in the wire · dark 0…1 */
        update(dt, { vx = 0, win = 0, ember = 0, dark = 0 } = {}) {
            cr -= dt; const turned = vx * v0 < 0 && on > 0.35; on = Math.max(Math.abs(vx), on * Math.exp(-dt * 1.5)); if ((turned || on > 0.9) && cr < 0) { cr = rnd(1.0, 2.2); M.play("creak", { vol: clamp(0.4 + on * 0.35, 0, 1), pan: clamp(vx, -0.4, 0.4), rate: rnd(0.9, 1.06) }); } if (vx) v0 = vx;
            M.to("her-room", win * 0.9, { tc: 0.5, pan: -0.45 }); M.to("ember", dark * (0.25 + ember * 0.9), { tc: 0.25, rate: 0.96 + ember * 0.08, hz: 900 + ember * 3500 });
        },
        end() { M.to("her-room", 0); M.to("ember", 0); },
    };
}

// ───────────────────────── 1.6 · bulb and light ─────────────────────────
/** W: the storm (its mouth, and hush) */
export function lamp(W) {
    const M = W.M; let sq = 0, arc = 0, j = 0, hum = 0, ran = false, soft = 1;
    return {
        old() { M.play("bulb-unscrew"); }, down() { M.play("bulb-old-down", { pan: 0.4 }); }, seat() { M.play("bulb-seat"); },
        /** pushed in as far as it goes */
        pushed() { M.play("bulb-push"); },
        /** turned without pushing, or the wrong way */
        wrong() { M.play("bulb-wrong"); },
        /** every frame while it turns: k 0…1 how far; it gets tighter, so it squeals higher and oftener */
        turning(dt, k) { if ((sq -= dt) < 0) { sq = mix(0.30, 0.17, k); M.play("bulb-turn", { vol: 0.65 + k * 0.4, rate: 0.9 + k * 0.42 }); } },
        /** THE click. Nothing else may sound for half a second after it: the storm holds its breath */
        click() { M.play("bulb-click", { vol: 1.1 }); W.hush(0.7, 0.28); },
        /** the bulb comes on (half a second after the click) */
        lit() { M.play("lamp-on"); hum = 1; }, /** every frame, where the light comes and goes: how bright it is; and how loud it may be when it turns */ dim(k, turns = 1) { hum = clamp(k); soft = turns; },
        /** The beam stands over the sea, for the first time: all but silence, a hum, the glass. Then the storm comes back behind the pane */
        first() { W.at("round"); W.hush(3.4, 0.09); hum = 1; },
        /** every frame: om = how fast it's being turned (rad/s, .46 = as fast as she can). Slow = deep and quiet; the rail has joints: long, short, short */
        round(dt, om = 0) { const w = Math.abs(om), k = clamp(w / 0.46); M.to("lamp-hum", +hum, { tc: 0.3 }); M.to("lamp-turn", ran ? 0 : Math.pow(k, 0.7) * 0.85 * soft, { rate: 0.55 + k * 0.5, hz: 500 + k * 3800, tc: 0.12 }); if (ran || w < 0.04) return; if ((arc -= w * dt) < 0) { const L = [0.30, 0.15, 0.15]; arc += L[j % 3]; M.play("lamp-joint", { take: 1 + j % 3, vol: soft * (j % 3 ? 0.45 : 0.7) * (0.5 + k * 0.5), rate: 0.9 + k * 0.15 }); j++; } },
        /** a minivan far below starts */
        van(pan = -0.3) { M.play("van-start", { vol: 0.9, pan }); },
        /** The motor: tries, tries again, catches, and runs from then on (3.4 s until it's running evenly) */
        motor() { ran = true; M.to("lamp-turn", 0, { tc: 0.2 }); M.play("motor-catch"); M.to("motor", 0.55, { late: 2.7, tc: 0.7 }); },
        /** from below, by the car: the motor's up there, one hears it go round */
        below(vol = 0.32) { hum = 0; M.to("lamp-hum", 0); M.to("motor", vol, { tc: 1, hz: 900 }); },
    };
}

// ───────────────────────── chapter 5 ─────────────────────────
// Its part of the tables above (made by docs/next/five/sound/trail.py). "write": 5.5, "hold": 5.7, on top of "lamp".
Object.assign(LOOPS, { "sea-below": 22, "cart-roll": 6, "cart-tin": 7, "cart-push": 8, "car-inside": 14, sweeper: 10, "sweep-brush": 6, "road-far": 12, nobody: 17, "night-out": 19, "morning-water": 15 }); Object.assign(TAKES, { "cart-land": 6, "cart-squeak": 3, "cart-kick": 3, "far-horn": 30, "wind-comes": 3, "beam-back": 3, "his-laugh": 3 });
NEEDS.write.push("sea-below", "cart-roll", "cart-tin", "cart-land", "cart-squeak", "cart-jam", "cart-kick", "cart-sigh", "beam-over"); NEEDS.ride = ["leaves", "up-laugh-mirel", "up-laugh-lulu", "sea-below", "ride-wind", "light-clunk"]; LOOPS["ride-wind"] = 8; TAKES["light-clunk"] = 2; NEEDS.sweeper = ["sweeper", "sweep-brush", "sweep-up", "sweep-down"]; NEEDS.minivan = ["his-laugh", "car-inside"]; NEEDS.push = ["night-out", "cart-push", "cart-land", "cart-squeak", "cart-jam", "cart-kick", "cart-sigh"]; NEEDS.hold = ["far-horn", "far-horn-his", "wind-comes", "beam-back", "on-brass", "steps-down", "road-far", "door-below", "his-leaves", "water-closes", "nobody", "morning-water", "cup", "gull-call"];
for (const n of [...files(["far-horn"]), "far-horn-his", "road-far", "nobody", "water-closes", "his-leaves"]) FAR.add(n);      // (all of it far off: unpacked small)
AT.hold = { roof: 0, ground: 0, her: 0, glass: 0.42, low: 0.20, howl: 0.10, sea: 0.26, far: 3, hz: 2000 };      // (behind the lamp's glass; they have to hear thirty small horns through it)

// ───────────────────────── 5.1 · the sweeper ─────────────────────────
/** He comes toward them, lifts his brush in front of every coin and puts it down behind it. update every frame: m, how far away he is (metres) · v, how fast he drives (m/s) · pan. The brush is heard while it's down. */
export function sweeper(M) {
    let down = true, g = 0, side = 0;
    return {
        update(dt, { m = 30, v = 2, pan = 0 } = {}) { g = clamp(9 / Math.max(4, m)) ** 0.9; side = pan; const far = clamp((m - 6) / 50), hz = mix(7000, 1400, far); M.to("sweeper", g * 1.3, { tc: 0.15, pan, rate: mix(0.9, 1.08, clamp(v / 4)), hz }); M.to("sweep-brush", down ? g * 1.3 : 0, { tc: down ? 0.10 : 0.18, pan, rate: mix(0.92, 1.05, clamp(v / 4)), hz }); },
        up() { if (down) M.play("sweep-up", { vol: g, pan: side }); down = false; }, down() { if (!down) M.play("sweep-down", { vol: g, pan: side }); down = true; },
    };
}

// ───────────────────────── 5.5 · what you wrote ─────────────────────────
/** The sea, the cart and the lamp going over; the coins and their notes are write.js's own. M: its mouth, so that all of it stops together. Everything here stays under the coins: they're the tune. */
export function cart(M) {
    let left = 1, over = 9, hops = 0;
    return {
        /** once a turn of the wheel (k: how fast 0…1) · Lulu puts her weight on it · a wheel stands crooked */
        squeak(k = 0.5) { M.play("cart-squeak", { vol: 0.45 + 0.35 * k, rate: 0.94 + 0.16 * k }); }, creak() { M.play("cart-squeak", { vol: 0.9, rate: 0.74 }); }, jam() { M.play("cart-jam"); },
        kick(k = 1) { M.play("cart-kick", { vol: 0.55 + 0.45 * k, rate: rnd(0.97, 1.04) }); }, /** it gives a little sigh */ sigh() { M.play("cart-sigh"); },
        /** 5.2 to 5.4, every frame she pushes it (v: m/s, a walk is 1.25, a run 3.3): the wheels under a full load, and nothing else. Standing still it's silent */
        push(v = 0) { const r = clamp(Math.abs(v) / 3.3); M.to("cart-push", clamp(r / 0.07) * mix(0.35, 1.25, r ** 0.7), { tc: 0.06, rate: mix(0.80, 1.22, r), hz: mix(1900, 5200, r) }); },
        /** after a hop. With a load in it it's heavy; nearly empty it's a tin */
        land(k = 1) { M.play("cart-land", { take: (Math.random() < 1 - clamp((left - 0.12) / 0.4) ? 4 : 1) + (hops += 1 + Math.floor(Math.random() * 2)) % 3, vol: k * mix(1.5, 0.9, left) }); },
        /** Every frame. v: how fast it rolls (m/s) · left 0…1: what's still in it · high: 1 from above, 0 beside it · beam: from the light to where the cart is (rad, going down through 0 when it gets there; 0.63 a second) */
        update(dt, { v = 0, left: l = left, high = 0, beam = null } = {}) {
            left = clamp(l); const r = clamp(v / 9) ** 0.6, e = clamp((0.45 - left) / 0.45) ** 1.15; M.to("sea-below", mix(0.75, 1, high), { tc: 0.8 });
            M.to("cart-roll", r * mix(1, 0.75, high), { tc: 0.07, rate: mix(0.72, 1.12, r), hz: mix(6500, 3600, high) }); M.to("cart-tin", r * e * 2.6, { tc: 0.06, rate: mix(0.9, 1.06, r) });
            over += dt; if (beam != null && over > 5 && beam > 0 && beam < 0.72) { over = 0; M.play("beam-over", { vol: mix(0.8, 1, high) }); }
        },
    };
}

// ───────────────────────── 5.7 · hold it still ─────────────────────────
/** W: the storm (at "hold"), L: lamp(W). Rain on the glass and a road full of cars, and from out there thirty small horns, each another one: long, short, short. Then the last one, then the water. And then nobody: that quiet is the scene. No music until it's morning. */
export function hold(W, L = null) {
    const M = W.M; let still = 0, quiet = 0, day = 0, dayTo = 0;
    return {
        /** a hand comes to lie on the brass · the light finds its place again */
        hand() { M.play("on-brass"); }, back() { M.play("beam-back"); },
        /** nine steps go down the stairs (Mirel's; 4.9 s) */
        steps() { return M.play("steps-down", { vol: 0.9 }); },
        /** Call it when the gust starts: two seconds one hears it come, then it leans on the panes. dir: where it blows to. Where nobody drives any more it needn't be so loud. */
        gust(dir = 1) { return M.play("wind-comes", { pan: -0.45 * dir, vol: mix(0.9, 0.5, quiet), rate: rnd(0.985, 1.015) }); },
        /** One car is through, and says so: which one (0…), or "his" */
        horn(i, pan = 0.3) { return i === "his" ? M.play("far-horn-his", { pan }) : M.play("far-horn", { take: 1 + i % TAKES["far-horn"], pan: pan + ((i * 7) % 5 - 2) * 0.05, vol: rnd(0.9, 1.05) }); },
        /** the last car, from right below: its door; and it drives off */
        door() { return M.play("door-below", { pan: 0.1 }); }, leaves() { return M.play("his-leaves", { pan: 0.15 }); },
        /** the water starts to come over the road (it takes nine seconds, and next to nothing is heard of it) */
        closes() { still = 1; return M.play("water-closes"); },
        /** it's another day. One gull, far out */
        morning() { still = 0; dayTo = 1; M.play("gull-call", { take: 2, vol: 0.28, pan: -0.5, hz: 1900, late: 1.1 }); }, cup() { return M.play("cup"); },
        /** Every frame. cars: those on the road ({ v } in m/s): when they stand, the road is silent · beam 0…1: how bright the lamp is (it hums, and in the quiet hardly) */
        update(dt, { cars = [], beam = 1 } = {}) {
            quiet += (still - quiet) * (1 - Math.exp(-dt / 3.2)); day += (dayTo - day) * (1 - Math.exp(-dt / 1.5)); let k = 0; for (const c of cars) k += clamp((c.v || 0) / 6); if (quiet > 0.02) W.hush(0.3, mix(1, 0.16, quiet)); if (L) L.dim(clamp(beam) * mix(0.38, 0.07, quiet), mix(1, 0.22, quiet));
            M.to("road-far", Math.min(1, k / 16) ** 0.6, { tc: 0.7, pan: 0.12 }); M.to("nobody", quiet * (1 - day), { tc: 0.6 }); M.to("morning-water", day, { tc: 0.8 });
        },
    };
}

// ───────────────────────── chapter 6 · 6.3, the ring of cars ─────────────────────────
// (made by docs/next/five/sound/water.py; a list of its own, on top of the scene's NEEDS.water)
Object.assign(LOOPS, { engines: 9, "engines-far": 11, "lens-turns": 5 }); Object.assign(TAKES, { "near-horn": 10, pip: 5, "cart-wet": 3 });
NEEDS.ringcars = ["near-horn", "pip", "engines", "engines-far", "lens-turns", "tray-slides", "tray-lands", "cart-wet"]; FAR.add("engines-far"); for (const n of files(["pip"])) FAR.add(n);
/** The big light over there, turning. v: 1 as fast as ever, 0 it stands · off: how far it points past her (rad). It goes by, and by again; and then it doesn't any more: that's all there is to hear of its stopping. */
export const lens = (M, v, { vol = 1, off = 3.14 } = {}) => { v = clamp(v); const by = Math.exp(-((off / 0.55) ** 2)); M.to("lens-turns", vol * v ** 1.2 * (0.14 + 0.86 * by), { rate: 0.55 + 0.45 * v, hz: 300 + (500 + 1700 * by) * v, tc: 0.12 }); };

// ───────────────────────── chapter 6 · 6.6, the way across ─────────────────────────
Object.assign(LOOPS, { kettle: 4, "six-drink": 13 }); Object.assign(TAKES, { wade: 15, "wade-out": 3, "rope-creak": 3, "car-lifts": 3 });
NEEDS.who = ["string-tug", "string-hum", "string-letgo", "rope-creak", "crate-slide", "dish-falls", "door-fall", "door-shut", "bus-goes", "bus-answers", "wade-out", "rain-ground"];      // (6.7, with "lobby")
NEEDS.across = ["wade", "wade-out", "rope-tied", "rope-creak", "car-lifts", "kettle", "kettle-off", "lens-cracks", "window-bangs", "six-drink"];
const WADES = ["zaidy", "leibish", "bubbe", "bathrobe", "fraidy"];
/** Feet in water up to the ankles. One knows by ear who it is; Mirel walks like Bubbe, only lighter. */
export function wading(M) {
    const n = {};
    return { /** a foot goes in (out: it comes out again, a few drops) */ step(who, { pan = 0, vol = 1, hz = 6000, out = false } = {}) { const w = WADES.indexOf(who), k = n[who] = ((n[who] || 0) + 1) % 3, i = w < 0 ? 2 : w; if (out) M.play("wade-out", { take: 1 + k, vol, pan, hz, rate: rnd(0.95, 1.1) * [0.85, 1, 1.05, 0.9, 1.2][i] }); else M.play("wade", { take: 1 + i * 3 + k, vol: vol * (w < 0 ? 0.75 : 1), pan, hz, rate: rnd(0.96, 1.04) * (w < 0 ? 1.12 : 1) }); } };
}

// ───────────────────────── Mirel's ─────────────────────────
// Long, short, short: six times, and a long one to end on. A flat, the horn's own two notes in it. The windows of Midwood play it, each one its bit, as fast as the light gets there (never faster than one can hear); the last note waits for her.
export const TUNE = [[68, 2], [70, 1], [72, 1], [72, 2], [70, 1], [68, 1], [75, 2], [73, 1], [72, 1], [70, 2], [72, 1], [73, 1], [72, 2], [68, 1], [65, 1], [63, 2], [67, 1], [70, 1], [68, 4]];
export function tune(M, { unit = 0.215, vol = 0.44 } = {}) {
    let i = 0, seen = 0, free_ = 0, done = false; const at = TUNE.map((_, k) => TUNE.slice(0, k).reduce((s, n) => s + n[1], 0)), end = TUNE.length - 1;
    const note = (m, late, v) => { const take = m < 69 ? 1 : 2; M.play("window", { take, rate: Math.pow(2, (m - (take === 1 ? 65 : 72)) / 12), late, vol: v }); };
    return {
        /** one more window is lit */
        window() { const now = M.now(); if (now < 0) return; seen++; while (i < end && at[i] < seen) { const t = Math.max(now, free_); note(TUNE[i][0], t - now, vol * (TUNE[i][1] > 1 ? 1 : 0.78)); free_ = t + TUNE[i][1] * unit; i++; } },
        /** the light is on her: the last note (with the low one under it) */
        her() { const now = M.now(); if (now < 0 || done) return; done = true; const t = Math.max(now + 0.25, free_) - now; note(68, t, vol * 1.1); note(56, t + 0.02, vol * 0.7); },
        get at() { return i; },
    };
}

// ───────────────────────── 1.1 · the afternoon ─────────────────────────
const STEPS = [0, 2, 4, 7, 9];
/** the note of the n-th coin: five notes and round again, up from A flat, so it sits with the radio */
export const coinNote = n => 68 + STEPS[n % 5] + 12 * Math.floor(n / 5);
export function day() {
    const M = mouth(); let duck = 1, rad = 1;
    return {
        M,
        /** every frame: how fast she goes (m/s); `lau`: 0…1 how near the washing is, and on which side */
        update(v = 0, lau = 0, pan = 0) { M.tick(); const k = clamp(v / 32); M.to("tires-dry", 0.25 + k * 0.75, { rate: 0.72 + k * 0.36, tc: 0.15 }); M.to("radio", rad * duck * 0.8, { tc: 0.25, hz: duck < 0.5 ? 900 : 9000 }); M.to("laundry", lau, { pan, tc: 0.2 }); },
        /** 0 = off */
        radio(v = 1) { rad = v; },
        /** The i-th coin of a row (0…): each a step higher, the next eight start one step up; `v` 2 = a double one */
        coin(i, v = 1) { const m = coinNote(i % 8 + Math.floor(i / 8)), take = m < 74 ? 1 : m < 86 ? 2 : 3; M.play("coin", { take, rate: Math.pow(2, (m - 56 - take * 12) / 12), vol: v > 1 ? 0.9 : 0.72 }); if (v > 1) M.play("coin", { take, rate: Math.pow(2, (m + 7 - 56 - take * 12) / 12), vol: 0.45, late: 0.05 }); },
        /** a whole row, none left lying */
        row() { M.play("coin-row", { vol: 0.8, late: 0.1 }); },
        /** the phone: the radio goes down under it, and stays down while somebody's on it */
        ring() { duck = 0.22; return M.play("ring-car"); }, talk() { duck = 0.16; }, hangup() { M.play("hang-up"); duck = 1; },
        /** the minivan behind her: two notes, fed up */
        van() { M.play("horn-van", { vol: 0.9, pan: -0.15 }); },
        stop() { M.stop(0.8); },
    };
}

// ───────────────────────── 2.1 · East 8th Street ─────────────────────────
/** single small things on the parking lot; the bed is townout.js' own */
export function lot() {
    const M = mouth();
    return {
        M, /** the booth's window, 0.6 s, eight metres to the left */ window(pan = -0.6) { M.tick(); M.play("booth-window", { pan }); }, /** on: the one click, off: the other */ torch(on = true, pan = -0.5) { M.tick(); M.play("torch", { pan, take: on ? 1 : 2 }); },
        /** no knob: a sleeve, just about */ sleeve(pan = 0) { M.tick(); M.play("sleeve", { pan }); }, /** one step in the wet: "mirel" small and light, "lulu"; how near 0…1 */ step(who = "mirel", pan = 0, k = 1) { M.tick(); M.play(who === "lulu" ? "step-lulu" : "step-her", { pan, vol: mix(0.4, 1, k), rate: rnd(0.95, 1.05) }); },
        stop() { M.stop(0.2); },
    };
}

// ───────────────────────── 2.3 · the street in the puddle ─────────────────────────
const STREET = {
    /*        Avenue J, wet   1962   a radio in a window   dry, with birds */
    puddle: { wet: 1,         old: 0, radio: 0,            dry: 0, by: ["pigeon", "pigeon", "bus-far"], wait: [6, 13] },
    old:    { wet: 0,         old: 1, radio: 0.16,         dry: 0, by: ["ball-wall", "bike-bell", "ball-wall"], wait: [3, 7.5] },
    dry:    { wet: 0.25,      old: 0, radio: 0,            dry: 1, by: ["pigeon", "bus-far"], wait: [9, 18] },
};
export function puddle() {
    const M = mouth(); let at = "puddle", to = "", tip = -1, was = -9, t = 0, by = 3, n = 0, van = null, rp = 0.5;
    const over = p => { to = p; tip = 0; M.play("under"); };
    return {
        M, at(p) { if (STREET[p]) { at = p; by = 2; } },
        /** Every frame: k 0…1 how fast she drives · wet 0…1 how much water is under the wheels */
        update(dt, S = {}) {
            M.tick(); t += dt; if (tip >= 0) { tip += dt; if (tip >= 1.4 && to) { at = to; to = ""; by = 1.2; } if (tip > 2.8) tip = -1; }
            const G = STREET[at], k = clamp(S.k || 0), w = clamp(S.wet || 0), u = tip < 0 ? 1 : Math.abs(tip - 1.4) / 1.4, hz = 240 * Math.pow(16000 / 240, u * u), q = mix(0.45, 1, u), tc = tip < 0 ? 0.5 : 0.1;
            rp = 0.5 * Math.sin(t * 0.11 + 1); M.to("wet-street", G.wet * q, { tc, hz, wide: 1 }); M.to("old-street", G.old * q, { tc, hz, wide: 1 }); M.to("radio", G.radio * q, { tc, hz: Math.min(hz, 1900), pan: rp }); M.to("street-noon", G.dry * q, { tc, hz, wide: 1 });
            const r = mix(0.75, 1.05, k), damp = at === "puddle"; M.to("tires-wet", (damp ? 0.6 : 0) * k * q, { tc: 0.12, rate: r, hz }); M.to("tires-dry", (damp ? 0 : 0.5) * k * q, { tc: 0.12, rate: r, hz }); M.to("water-run", w * mix(0.15, 1, k) * (k > 0.02 ? 1 : 0) * q, { tc: 0.09, rate: mix(0.8, 1.1, k), hz });
            if (van) M.to("van-waits", van.v, { tc: 0.3, pan: van.pan, hz: van.hz }); else M.to("van-waits", 0, { tc: 0.25 });
            if (tip < 0 && (by -= dt) < 0) { by = rnd(...G.wait); M.play(at === "puddle" && n++ === 1 ? "shutter-up" : G.by[Math.floor(Math.random() * G.by.length)], { pan: rnd(-0.8, 0.8), vol: rnd(0.55, 1), rate: rnd(0.96, 1.04) }); }      // (who comes by: never on a beat)
        },
        /** a wheel goes into the water: how fast 0…1, which side */ splash(k = 0.5, pan = 0) { const now = M.now(); if (now - was < 0.28) return; was = now; M.play("splash", { vol: mix(0.3, 1, k), pan, rate: rnd(0.92, 1.1) * mix(1.12, 0.96, k), hz: mix(4200, 16000, k) }); },
        /** the one high, slow one, 3.6 s to the last drop */ high(pan = 0) { was = M.now() + 1; M.play("splash-high", { pan }); },
        /** the bakery: gets up · eight wobbles, 0.349 s apart, from when it sets off · sits down */ lift(pan = 0) { M.play("house-lift", { pan }); }, steps(pan = 0) { M.play("house-steps", { pan }); }, down(k = 1, pan = 0) { M.play("house-down", { vol: k, pan, rate: mix(1.18, 1, k) }); },
        /** the trolley, down there: ding, ding · and it passes under the seat, loudest after 2.6 s */ bell() { M.play("tram-bell"); }, trolley() { M.play("tram-under"); },
        /** over the edge: 2.8 s, the streets change at 1.4 */ tip() { over("old"); }, back() { over("dry"); },
        /** the trolley up here, across the street: 4.4 s, passes after 2 */ tram(pan = 0.6) { M.play("tram-by", { pan }); }, skates(pan = -0.5) { M.play("skates", { pan }); },
        /** Mirel on Lulu's horn: long, short, short */ horn() { M.play("horn-here"); },
        /** who answers: 0 small, 1 truck, 2 hoarse, 3 brand-new, 4 lonely (late, and not loud), 5 bus; pan, metres */
        answer(i = 0, pan = 0, m = 30) { const lone = i === 4; return M.play("answer", { take: 1 + ((i % 6) + 6) % 6, pan, vol: clamp(34 / (m + 18), 0.16, 1) * (lone ? 0.6 : 1), hz: mix(9000, 1500, m / 170), late: m / 340 + (lone ? 1.1 : 0) }); },
        /** a van stands there with its motor on (pan, metres) · it turns and leaves, 6 s */ van(pan = 0, m = 40) { van = { pan, v: clamp(30 / (m + 14), 0.15, 1), hz: mix(7000, 1100, m / 120) }; }, vanoff() { const v = van || { pan: 0, v: 0.6, hz: 4000 }; van = null; M.play("van-leaves", { pan: v.pan, vol: v.v, hz: v.hz }); },
        stop() { M.stop(0.8); },
    };
}

// ───────────────────────── 3.6 · an accordion on the back seat ─────────────────────────
export const chordAt = (part, b) => CHORDS[part][Math.floor(b / 2) % 16];      // (b: how many beats into the part)
const CHORDS = { A: "D D Gm D Cm Cm D7 D D D Gm Gm Gm D7 D D".split(" "), B: "Gm Gm Gm Gm Cm Cm D7 D7 Gm Gm Cm Cm D7 D7 D7 D".split(" ") };      // (every two beats: band/tune.py)
/** note(midi, seconds), one after the other as the tune has them (A, then B, and round). It hears where in the tune that is, and from that and the length how fast one goes: the left hand plays in between, bass on one and three, chord on two and four. */
function reeds(M) {
    const L = [...notes(TA).map(n => [...n, "A"]), ...notes(TB).map(n => [n[0], n[1], n[2], "B"])]; let at = -1, was = 0, sure = false;
    return { note(m, secs = 0.2) {
        const nx = (at + 1) % L.length; if (L[nx][1] === m) { sure = at < 0 || sure || L[at][1] === was; at = nx; } else { sure = false; let k = -1; for (let i = 1; i <= L.length; i++) { const j = (at + i + L.length) % L.length, b = (j + L.length - 1) % L.length; if (L[j][1] === m && L[b][1] === was) { k = j; sure = true; break; } } at = k; if (k < 0) at = L.findIndex(n => n[1] === m); }
        was = m; const n = L[at]; if (!n) return; const [t, , len, part] = n, beat = secs / len, lean_ = [1, 0.84, 0.92, 0.84][t % 4] ?? 0.76; M.play(`reed-${m}`, { vol: 0.78 * lean_ * rnd(0.93, 1.05), secs: secs * (len <= 0.5 ? 0.88 : len === 1 ? 0.8 : 0.93), pan: 0.22, late: len >= 2 ? 0.012 : rnd(0, 0.008) });
        if (sure) for (let b = Math.ceil(t); b < t + len; b++) { const h = CHORDS[part][Math.floor(b / 2) % 16], late = (b - t) * beat + rnd(0.002, 0.012); M.play(b % 2 ? `reed-pump-${h}` : `reed-bass-${h}`, { vol: b % 4 ? 0.62 : 0.74, late, pan: 0.3 }); }
    } };
}

// ───────────────────────── 2.6 · here you can always park ─────────────────────────
export function parkway() {
    const M = mouth(), R = reeds(M); let turn = 0, wait = 0, off = false, who = "under", far = 0, rub = 0, held = 0, truck = 0, gone = 0, tick = 0, dishes = 0, lean = 0;
    /** Chapter 3, the night. Nothing has to say which rain it is: under the canopy until she drives, on the bench while `still`, in the open car all the rest. The canopy stays behind by the metres she has driven. */
    const wet = (dt, S) => {
        const v = clamp((S.v || 0) / 13), row = clamp(S.row || 0); if (S.still > 0.5) who = "bench"; else if (who === "bench" || (S.v || 0) > 0.6) who = "car"; if (who === "car") far += (S.v || 0) * dt; if (rub > 0) rub -= dt;
        const car = who === "car" ? 1 : 0, bench = who === "bench" ? 1 : 0, roof = bench ? 0 : 1 - clamp((far - 1) / 3), out = car * (1 - roof), tc = 0.35;
        M.to("rain-canopy", roof, { tc, wide: 1 }); M.to("rain-ground", 0.35 * roof + 0.42 * out * mix(1, 0.7, row), { tc, wide: 1, hz: mix(9000, 14000, out) }); M.to("rain-her", 0.75 * out, { tc }); M.to("rain-bench", bench + 0.4 * out * row, { tc, wide: 1 });
        M.to("tires-wet", car * v * (0.25 + 0.45 * v), { tc: 0.15, rate: mix(0.72, 1.12, v) }); M.to("wipers", 0.26 * out, { tc: 0.3 }); M.to("lamp-hum", 0.4 * bench, { tc: 1.2, pan: 0.15 }); M.to("polish", rub > 0 && rub < 17 ? clamp(rub / 4) : 0, { tc: 0.3 });
    };
    return {
        M, at() { /* only one place */ },
        /** Every frame: v metres a second · row 0…1 between the parked cars · still 0…1 the motor is off (at night: she sits on the bench) · rain: it's the night of chapter 3 */
        update(dt, S = {}) {
            M.tick(); if (S.rain) return wet(dt, S); if (held > 0) { held -= dt; if (held <= 0 && (S.v || 0) < 0.6) held = 0.01; else if (held <= 0) off = false; } if (lean > 0) lean -= dt; if (truck > 0) gone += dt; if (wait > 0 && (wait -= dt) <= 0) M.play("park-back"); if (turn > 0) turn -= dt; const k = clamp((S.v || 0) / 13), row = clamp(S.row || 0), still = off ? 1 : clamp(S.still || 0);
            // (Getz's truck: as near as S.truck says, in metres; if nobody says, it drives off by itself. S.truckPan: which side)
            M.to("truck-old", truck * (S.truck != null ? clamp(9 / (S.truck + 5)) : clamp(1 - gone / 9) * 0.7), { tc: 0.3, pan: S.truckPan || 0, hz: mix(9000, 1400, clamp((S.truck ?? gone * 8) / 70)), rate: S.truckV != null ? mix(0.8, 1.35, S.truckV / 15) : 1.08 }); M.to("timer-tick", tick, { tc: 0.25, pan: 0.05 }); M.to("kitchen-day", dishes, { tc: 0.5, wide: 1 });
            M.to("leaves", mix(mix(1, 0.8, row), 0.5, still) * (held > 0.6 ? 0.12 : 1) * (1 - 0.8 * dishes), { tc: held > 0.6 ? 0.08 : 0.6, wide: 1, hz: mix(14000, 6500, row) }); M.to("tires-dry", off || turn > 0 ? 0 : 0.55 * k, { tc: 0.2, rate: mix(0.72, 1.05, k), hz: mix(5000, 9000, row) });
        },
        /** the small dented car: long, short, short, where its picture has them */ toot(pan = 0.35) { M.play("horn-dent", { pan, vol: 0.75 }); }, /** Mirel, on Lulu's horn */ answer() { M.play("horn-park"); },
        /** in she goes: so many seconds forward first, then 2.7 s back in one sweep */ turn(forward = 1) { wait = Math.max(0.01, forward + 0.12); turn = wait + 2.8; }, kerb() { M.play("kerb", { pan: 0.3 }); },
        /** the motor stops (0.4 s), the trees go down by half */ still() { off = true; M.play("engine-off"); }, /** one bird. Nothing else */ bird() { M.play("one-bird", { pan: -0.25 }); },
        // chapter 3, by day: Malka comes up · a belt across a coat, in at 1.08 s · a handbag makes room · somebody small sits down · a car door · Lulu drives off, 6 s
        walks() { M.play("flat-steps", { pan: 0.3 }); }, belt(late = 0) { M.play("belt", { late }); }, bag() { M.play("handbag", { pan: -0.2 }); }, sits() { M.play("bench-sit"); }, shuts(vol = 0.9) { M.play("door-shut", { vol, pan: 0.2 }); }, drives() { M.play("car-pulls", { pan: 0.2 }); },
        // and at night, in the rain. The bed knows by itself where she is (rains() is only there to be asked for)
        opens(back) { M.play("door-open", { vol: 0.8, pan: back ? 0.05 : 0.25, rate: back ? 0.94 : 1 }); }, rains() { /* see wet() */ }, pat() { M.play("pat"); }, coat() { M.play("wet-coat"); }, foil() { M.play("choc-foil"); }, brush() { M.play("wool-brush"); },
        // chapter 3, the road (3.2 to 3.6)
        /** a parked car's lamps come on; at 3.0 s it moves */ lights(pan = 0.3) { M.play("starts-up", { pan }); },
        /** hers stands in the gap. The motor's off, and for half a second there's nothing at all; the street stays quieter until she drives again */ fits() { off = true; held = 1.6; M.play("fits"); },
        /** one gold coin, on its note (midi, as in tune.js; it sounds an octave higher) */ gold(i = 0, m = 62) { const n = m + 12, k = n > 81 ? 2 : 1; M.play("foil-coin", { take: k, rate: 2 ** ((n - (k === 2 ? 84 : 78)) / 12), vol: 0.9, pan: ((i % 5) - 2) * 0.08 }); },
        linen(pan = 0) { M.play("sheet", { vol: 0.8, pan, rate: rnd(0.93, 1.07) }); }, bite() { M.play("bite"); }, sets() { truck = 1; gone = 0; }, hole(pan = 0) { M.play("pothole", { pan }); }, dies(pan = 0) { truck = 0; M.play("truck-dies", { pan }); }, beeps(pan = 0) { M.play("truck-beep", { pan }); },
        /** wound up, and it goes. Until it has rung, or timer(false) */ timer(on = true) { tick = on ? 1 : 0; if (on) M.play("timer-wind"); }, rings() { tick = 0; M.play("timer-ring"); },
        box() { M.play("box-in"); }, tower() { M.play("tower-in"); }, gets() { M.play("gets-in", { pan: 0.25 }); }, flash() { M.play("flash"); },
        /** may be called every frame while it leans: it creaks now and then, sooner the further it leans */ leans(k = 0.6) { if (lean > 0) return; lean = mix(2.2, 0.8, clamp((k - 0.55) / 0.45)); M.play("tower-lean", { vol: mix(0.6, 1.3, clamp((k - 0.55) / 0.45)), rate: mix(1.04, 0.9, clamp(k)) }); },
        /** the accordion on the back seat: one note of the tune and how many seconds it lasts now. The left hand comes along by itself */ reed(m, secs) { R.note(m, secs); },
        busAnswers(pan = 0) { M.play("bus-answers", { pan }); }, busGoes(pan = -0.1) { M.play("bus-goes", { pan }); }, kitchen() { dishes = 1; tick = 0; M.play("steel-door"); },
        /** a sleeve on a clasp: 17 s, the last four going away. polish(false): that's enough */ polish(on = true) { rub = on ? 17.4 : Math.min(rub, 1); },
        stop() { M.stop(0.8); },
    };
}

// ───────────────────────── 1.2 to 1.4 · at home ─────────────────────────
const HOME = {
    /*            the house  clock  rain on the pane  outside  wind  Bubbe's street by day  the block at noon */
    dish:    { room: 0,    clock: 0,    glass: 0,    out: 0,    howl: 0,    day: 1 },
    room:    { room: 0.9,  clock: 0.9,  glass: 1,    out: 0,    howl: 0.10, day: 0 },
    stairs:  { room: 1,    clock: 0.45, glass: 0.45, out: 0,    howl: 0.05, day: 0 },
    street:  { room: 0,    clock: 0,    glass: 0,    out: 1,    howl: 0.16, day: 0 },
    garage:  { room: 0,    clock: 0,    glass: 0,    out: 0.42, howl: 0.12, day: 0 },
    kitchen: { room: 1.3,  clock: 0.7,  glass: 0.35, out: 0,    howl: 0.04, day: 0 },
    block:   { room: 0,    clock: 0,    glass: 0,    out: 0,    howl: 0,    day: 0, noon: 1 },
};
export function home() {
    const M = mouth(); let at = "room", th = 9, um = 0, on = 0, step = 0, pane = 0, fire = 0, miss = 0, pipe = null, hush = 0;
    return {
        M, at(p) { if (HOME[p]) at = p; },
        /** every frame */
        update(dt) { M.tick(); const G = HOME[at], less = (miss -= dt) > 0 ? 0.16 : 1; M.to("room-night", G.room * less, { tc: 0.5 }); M.to("clock", G.clock, { tc: 0.4 }); M.to("rain-glass", G.glass * (1 - pane) * less, { tc: 0.3, wide: 1 }); M.to("street-day", hush ? G.day * 0.09 : G.day, { tc: hush ? 0.35 : 0.6, wide: 1 }); M.to("engine-idle", hush, { tc: 0.5 }); M.to("street-noon", G.noon || 0, { tc: 0.6, wide: 1 }); M.to("stove", at === "kitchen" ? fire : 0, { tc: 0.6, pan: 0.3 }); M.to("rain-ground", Math.max(G.out, pane * 0.9), { tc: 0.3, wide: 1, hz: at === "garage" ? 3200 : 15000 }); M.to("rain-umbrella", um, { tc: 0.2 }); M.to("wind-howl", (G.howl + pane * 0.1) * less, { tc: 0.6 }); M.to("line", on, { tc: 0.08 }); if (at !== "dish" && (th -= dt) < 0) { th = rnd(14, 24); this.thunder(); } },
        thunder(late = 0, vol = 0.8) { M.play("thunder-far", { late, vol, pan: rnd(-0.5, 0.5), hz: at === "street" ? 15000 : 260 }); },
        foil() { M.play("foil"); },
        /** her phone in the dark; the ring gives back { end() } for when she picks it up */
        ring() { return M.play("ring-night"); },
        /** the window: 0 shut … 1 open */
        window(k) { pane = clamp(k); },
        /** Bubbe's end of the line: open while they talk (her clock, her kitchen); at the end the click */
        line(o) { if (!o && on) M.play("hang-up"); on = o ? 1 : 0; },
        /** One stair down, counted from 1. The third says something, unless she steps over it */
        stair(n = ++step, over = false) { step = n; if (n === 3 && !over) M.play("stair-third"); else if (n !== 3) M.play("stair", { vol: 0.8, rate: 1.04 - n * 0.012 }); },
        slippers() { M.play("slippers"); }, door() { M.play("front-door"); }, carDoor() { M.play("door-shut"); },
        /** the umbrella over the crate */
        umbrella(o) { um = o ? 0.9 : 0; },
        // Bubbe's street
        /** she has stopped at the kerb: a bit of gravel, the hand brake */ brake() { M.play("brake-soft"); }, /** the i-th coin (0…8): the same steps as in 1.1 */ coin(i) { const m = coinNote(i), take = m < 74 ? 1 : m < 86 ? 2 : 3; M.play("coin", { take, rate: Math.pow(2, (m - 56 - take * 12) / 12), vol: 0.72 }); },
        give() { M.play("dish-give"); }, /** Dina pulls at the dish, Bubbe pulls back */ tug() { M.play("dish-tug", { rate: rnd(0.95, 1.05) }); }, /** Bubbe's door, in a hurry */ hurry() { M.play("door-hurry", { pan: -0.4 }); }, earring() { M.play("earring"); },
        // the night
        /** the lighthouse goes over her ceiling (2.3 s): hardly a sound, more a breath */ beam() { M.play("light-pass"); },
        /** the third time it doesn't come: rain and house step back for so long, and there's the clock */ nobeam(sec = 2.2) { miss = sec; },
        /** the front door falls shut */ shut() { M.play("door-fall"); }, /** the key; the car says from over there where it is (d metres) */ key(d = 6, pan = 0) { M.play("key-fob"); M.play("car-unlock", { late: 0.12, pan, vol: clamp(7 / (d + 4), 0.25, 1), hz: mix(7000, 1800, d / 30) }); }, beams() { M.play("relay"); },
        // the garage
        lift() { M.play("box-lift"); }, down() { M.play("box-down"); }, shuffle() { M.play("box-shuffle", { rate: rnd(0.94, 1.05) }); }, /** the box lies on the trunk, the car goes down on its springs */ trunk() { M.play("box-trunk"); },
        // the kitchen
        shoulder() { M.play("shoulder"); }, /** knob, sparks, and it burns on, small, until stove(false) */ stove(o = true) { if (o && !fire) M.play("stove-light", { pan: 0.3 }); fire = o ? 1 : 0; }, chair() { M.play("chair-out"); }, bowl() { M.play("bowl"); }, spoon() { M.play("spoon", { rate: rnd(0.96, 1.04) }); },
        // the block (2.4)
        /** one curtain; d 0 beside her … 1 at the corner */ curtain(d = 0) { M.play("curtain", { vol: mix(0.9, 0.2, d), hz: mix(12000, 2400, d), pan: mix(-0.7, -0.1, d), rate: rnd(0.93, 1.08) }); }, cat() { M.play("cat-asks", { pan: 0.2 }); },
        /** one knuckle on wood (three of them are a knock) */ knuckle() { M.play("knuckle", { rate: rnd(0.98, 1.02) }); }, wedge() { M.play("chair-under"); }, opens() { M.play("door-opens"); }, shuts() { M.play("door-shuts"); }, steps() { M.play("steps-up", { late: 0.15 }); },
        /** the rain pipe goes on complaining until it's held */ pipe() { pipe = M.play("rain-pipe"); }, hold() { if (pipe) pipe.end(0.12); pipe = null; M.play("pipe-held"); }, lands() { M.play("he-lands"); }, glasses() { M.play("glasses"); }, /** one stroke of the sleeve */ rub() { M.play("rub", { rate: rnd(0.96, 1.04) }); },
        // the second dish (2.5)
        /** the kugel on the kerb and in the road */ drop() { M.play("dish-falls"); }, /** the window: called as it starts to slide (0.34 s) */ sash() { M.play("sash", { pan: -0.35 }); }, /** 0.75 s, down to the sill */ blind() { M.play("blind", { pan: -0.35 }); }, fingers() { M.play("slats-part", { pan: -0.35 }); }, letgo() { M.play("slats-back", { pan: -0.35 }); },
        /** the street holds its breath and there's only the car, ticking over */ hush() { hush = 1; },
        slide() { M.play("crate-slide"); }, strap() { M.play("strap"); }, stop() { M.stop(0.8); },
    };
}

// ───────────────────────── 3.7 to 3.9 · everybody who's at it ─────────────────────────
/** The people of the wedding. The band (band.js) makes one, tells it every frame where they are and how many hold on, and calls out the heys; what happens once comes from ears.js (ring.…). Nobody says a word one could make out, and nobody sings: they clap, stamp, laugh and shout. */
export function wedding() {
    const W = mouth(), M = mouth(); let next = 4, many = 0, place = "hall", loud = 1, quiet = false; const out = () => place !== "hall";
    return {
        /** gone: 0 here … 1 too far to hear · says: somebody is talking · over: the last chord is near or past */
        update(dt, S) {
            many = S.many; place = S.place; quiet = S.over; loud = (1 - (S.gone || 0)) ** 2; W.tick(loud * (S.says ? 0.55 : 1)); M.tick(loud);
            const full = clamp(many / 300), up = place === "roof";
            W.to("room-full", out() || S.over ? 0 : mix(1, 0.22, many / 16), { tc: S.over ? 0.9 : 0.8, wide: 1 }); W.to("street-full", !out() || S.over ? 0 : mix(0.5, 1.25, full) * (up ? 0.4 : 1), { tc: 0.7, wide: 1, hz: up ? 1300 : 9000 });
            // (somebody always has something to laugh about)
            if (S.over || S.says || many < 4 || (next -= dt) > 0) return; next = rnd(3.2, 7) * mix(1.5, 0.8, full); const k = Math.random(), pan = rnd(-0.8, 0.8), vol = rnd(0.45, 0.9) * (up ? 0.6 : 1), hz = up ? 3500 : 14000;
            M.play(k < 0.42 ? "laugh" : k < 0.62 ? "kids" : k < 0.82 || many < 50 ? "cheer" : "whistle", { vol, pan, hz, rate: rnd(0.95, 1.05) });
        },
        /** They all shout, on the beat in so many seconds: a few, or four hundred. men: how near the men's chain is. (The shout itself comes .13 s into the file) */
        hey(n, late, men = 0, pan = 0) {
            const l = Math.max(0, late - 0.13), up = place === "roof" ? 0.75 : 1; if (n >= 200) M.play("hey-all", { vol: 1.25 * up, late: l }); if (n < 400) M.play("hey", { vol: mix(0.6, 1.1, n / 60) * up, late: l, pan: -0.2 }); if (men > 0.3) M.play("hey-men", { vol: 1.2 * men, late: l, pan });
        },
        /** a hand, clapped in passing: the how-manieth in a row (it gets a little brighter), in so many seconds */
        hand(i = 0, late = 0) { M.play("ring-hand", { vol: 1, late, pan: -0.25, rate: 1 + 0.012 * Math.min(i, 14) }); if (i > 0 && i % 8 === 0) M.play("cheer", { vol: 0.8, late: late + 0.1, pan: -0.4 }); },
        /** ✋: her own two feet; on the beat it runs away from her to the very last one */
        hop(on) { M.play("stamp", { vol: on ? 1 : 0.55 }); if (on && many > 20) M.play("stamp-run", { vol: mix(0.5, 1, many / 200), late: 0.06 }); },
        /** all of them at once: v 1 is the answer */
        stamp(v = 1) { M.play("stamp-all", { vol: v }); if (v > 0.9) M.play(many >= 100 ? "cheer-all" : "cheer", { vol: 0.95, late: 0.12 }); },
        /** the line winds itself up */
        whirl() { M.play("cheer", { vol: 1, pan: -0.5 }); M.play("cheer", { vol: 0.9, pan: 0.5, late: 0.35 }); M.play("laugh", { vol: 0.9, late: 1.4 }); },
        /** near 0…1 */
        cheer(near = 1, pan = 0) { M.play(many >= 100 ? "cheer-all" : "cheer", { vol: 0.35 + 0.65 * near, pan, hz: mix(1800, 14000, near) }); },
        doors() { M.play("ring-doors"); M.play("cheer", { vol: 1, late: 0.25 }); }, flash() { M.play("flash"); }, sheet() { M.play("sheet"); M.play("cheer-all", { vol: 0.9, late: 0.55 }); },
        horns(pan = 0) { M.play("beep", { pan, vol: 0.9 }); }, bus(pan = 0) { M.play("bus-held", { pan }); }, train() { M.play("train"); },
        confetti(pan = 0) { M.play("popper", { pan, vol: 0.9 }); M.play("cheer", { vol: 0.7, late: 0.15 }); }, chair(i, pan = 0.4) { M.play("pushed", { pan, take: i ? 1 + (i - 1) % 4 : 0 }); },
        cake() { M.play("cake-down"); }, bag() { M.play("foil-bag"); },
        /** the last chord is over: a few pairs of hands, and then, from further and further off, good night, good night */
        night() { M.play("applause"); M.play("good-nights", { late: 3.4 }); },
        stop(s = 0.5) { W.stop(s); M.stop(Math.max(s, 0.5)); },
    };
}

// ───────────────────────── 4.4 and 4.5 · the hall of windows, and the string ─────────────────────────
/** What's inside the recordings, in seconds from their beginning (four.py says so when it has made them): they're of one piece, so that nothing in them can come apart. */
export const ALL = { voices: 7, fall: 9.25, shut: 9.7, dark: 12.8 }, LAST = { late: { secs: 2.44 }, back: { door: 3.56, back: 4.61, up: 5.82, secs: 5.97 }, with: { secs: 2.95 } };
/** What frightens in here is how quiet it is. So whatever hums or breathes stops when it has to, and it stops altogether. */
export function windows() {
    const M = mouth(); let T = 0, dumb = 0, open = 0, pan = 0, only = false, inside = 0, draft = 0, bed = 1, by = 0;
    const nothing = (s, from = 0) => { by = T + from; dumb = T + from + s; }, side = p => clamp((p || 0) * 0.8, -0.8, 0.8);
    return {
        M, at() { /* only one place */ },
        /** Every frame. near 0…1: how close the next window is · pan: which side · open 0…1: corridor, hall */
        update(dt, S = {}) {
            T += dt; M.tick(); open = clamp(S.open || 0); if (S.pan != null) pan = S.pan; const off = T >= by && T < dumb; bed = off ? 0 : Math.min(1, bed + dt / (only ? 0.4 : 1.6)); const tc = off ? 0.05 : 0.3, in_ = inside > 1 ? 1 : 0;
            M.to("hall-air", bed * mix(0.8, 1, open) * (only ? 0 : 1) * (in_ ? 0.25 : 1), { tc, wide: 1 }); M.to("hall-town", bed * open * (only || in_ ? 0 : 1), { tc: off ? 0.05 : 0.8, wide: 1 });
            const n = only ? Math.max(0.75, S.near || 0) : clamp(S.near || 0); M.to("window-hum", only === 2 || in_ ? 0 : bed * n * n, { tc: off ? 0.05 : 0.2, pan: side(pan), hz: mix(500, 4000, n) });
            draft += ((inside ? (in_ ? 1 : 0.38) : 0) - draft) * (1 - Math.exp(-dt * 1.4)); M.to("closet", draft, { tc: 0.4, hz: mix(650, 9000, clamp((draft - 0.38) / 0.62)) });
        },
        /** the little door behind the counter */
        door() { M.play("little-door"); },
        /** one hand */
        string() { M.play("string", { vol: rnd(0.8, 1), rate: rnd(0.95, 1.06) }); }, letgo() { M.play("string-letgo"); }, find() { M.play("string-find"); }, tug() { M.play("string-tug"); },
        /** One foot on marble. When there's no wall any more it takes its time coming back. */
        step(hard) { const v = (hard ? 1.5 : 1) * rnd(0.8, 1), k = rnd(0.96, 1.04); M.play("hall-step", { vol: v * mix(1, 0.7, open), rate: k }); if (open > 0.05) M.play("hall-step-far", { vol: v * open, rate: k }); },
        lamp(p) { M.play("window-on", { pan: side(p) }); }, lampoff(p) { M.play("window-off", { pan: side(p) }); if (only) only = 2; },
        /** It says it. In the open hall one hears another one say it too, a good way off. */
        voice(p = 0, metres = 1.2) { const v = clamp(1.9 / (metres + 0.7), 0.05, 1); M.play("window-voice", { vol: v, pan: side(p), hz: mix(7000, 1300, metres / 25), rate: rnd(0.985, 1.015), late: rnd(0, 0.35) }); if (open > 0.3) M.play("window-voice", { vol: 0.13 * open, pan: rnd(-0.8, 0.8), hz: 1300, late: rnd(0.7, 1.2), rate: rnd(0.96, 1.03) }); },
        /** one knuckle; and for a moment there's nothing at all */
        knock(p) { M.play("window-knock", { pan: side(p) }); nothing(1.2, 0.25); },
        opens() { M.play("hall-opens"); },
        /** all of them. → what happens when, in seconds from now */
        all() { nothing(ALL.dark); only = 1; M.play("hall-all"); M.play("hall-bang", { late: ALL.fall }); return { fall: ALL.fall, shut: ALL.shut, dark: ALL.dark }; },
        /** the last one, by what she did: "late" "back" "with" */
        last(kind = "late", p = pan) { const q = LAST[kind] || LAST.late; only = 1; M.play(`last-${LAST[kind] ? kind : "late"}`, { pan: side(p) * 0.6 }); if (q.up) M.play("last-up", { pan: side(p) * 0.6, late: q.up }); return { ...q }; },
        /** and that one comes down too. Its lamp goes with it */
        lastshut(p = pan) { only = 2; M.play("last-down", { pan: side(p) * 0.6 }); },
        /** light in the crack of a door: behind it something turns, and there's a draft */
        crack() { inside = Math.max(inside, 1); only = only ? 2 : only; }, in() { inside = 2; only = false; bed = 0; },
        /** Every frame while it's on its way: 0 it lies still, 1 it's at her finger. */
        hum(k = 0) { k = clamp(k); M.to("string-hum", k * k * 0.9, { tc: 0.08, rate: mix(0.9, 1.1, k), hz: mix(900, 6000, k) }); },
        jerk() { M.play("string-jerk"); }, ding() { M.play("ding", { vol: 0.3, hz: 1700 }); },
        stop(s = 0.8) { M.stop(s); },
    };
}

// ───────────────────────── 4.3 · the lobby, and five strings ─────────────────────────
/** All of it sits in D and begins with its beat, at 0.000: whatever is pulled with whatever, it's right. Each string has four notes of its own and goes on through them. */
export function lobby() {
    const M = mouth(); let dark = 0, paper = false, snips = 0, stiff = 0;
    return {
        M, at() { /* only one place */ },
        /** Every frame. dark 0…1: with the lamps out the room is only air */
        update(dt, S = {}) { M.tick(); M.to("lobby-air", mix(1, 0.6, S.dark ?? dark), { tc: 0.8, wide: 1 }); },
        step(k = 1) { M.play("lobby-step", { vol: mix(0.5, 1, k) * rnd(0.85, 1), rate: rnd(0.97, 1.04) }); }, glass(open = true) { M.play("glass-door", { take: open ? 1 : 2 }); },
        ticket() { M.play("ticket"); }, ding(big) { M.play(big ? "big-ding" : "ding"); },
        /** The white one. It goes D, F sharp, A, F sharp. */
        snip(pan = -0.3) { M.play("snip", { take: 1 + snips++ % 4, pan, vol: 0.62 }); /* (a dozen in a row, and still the bang is the loudest thing) */ },
        clock(there, pan = 0) { M.play("clock-hands", { take: there ? 1 : 2, pan }); }, shutter(up, pan = 0.35) { M.play("shutter-pull", { take: up ? 1 : 2, pan }); },
        /** The red one: twelve teeth in two seconds, until somebody says stop. */
        paper(on = true) { if (on === paper) return; paper = on; if (on) { M.play("paper-on"); M.to("paper", 1, { tc: 0.02, late: 0.16 }); } else { M.to("paper", 0, { tc: 0.02 }); M.play("paper-off"); } },
        stiff() { M.play("thick", { take: 1 + stiff++ % 3 }); }, pull(n = 0) { M.play("eye", { take: 1 + clamp(Math.round(n), 0, 4), pan: (n - 2) * 0.12 }); },
        /** everything at once → in how many seconds the bell comes: that's ding(1) */
        rattle() { M.play("rattle"); return { ding: 1.2 }; }, across(pan = 0.5) { M.play("far-window", { pan }); }, jerk() { M.play("thick-jerk"); },
        /** 4.6, his shoe: left, right, a loop, round, through */
        lace(n = 0) { M.play("lace", { take: 1 + clamp(Math.round(n), 0, 4) }); }, bench() { M.play("bench-sit"); }, letter() { M.play("letter"); }, cushion() { M.play("cushion"); },
        /** all the lamps, one after the other → when the last one is out */
        out() { M.play("lamps-out"); M.to("paper", 0, { tc: 0.05 }); paper = false; dark = 1; return { dark: 1.25 }; }, on() { M.play("lamps-on"); dark = 0; },
        stop(s = 0.8) { M.stop(s); },
    };
}

// ───────────────────────── 4.1, 4.2, 4.7 · the car, uptown ─────────────────────────
/** An open car in what's left of the rain. */
export function uptown() {
    const M = mouth(); let rain = 0.42, ticks = false, near = 1;
    return {
        M, at() { /* only one place */ },
        /** Every frame. v: metres a second · near 1…0: how far she has walked from the car (the timer stays in it) */
        update(dt, S = {}) { M.tick(); const v = clamp((S.v || 0) / 13), k = clamp(rain); near = S.near ?? 1; M.to("rain-ground", 0.9 * k, { tc: 1.2, wide: 1, hz: mix(6000, 14000, k) }); M.to("rain-her", 0.8 * k * k, { tc: 1.2 }); M.to("tires-wet", v * (0.25 + 0.45 * v), { tc: 0.15, rate: mix(0.72, 1.12, v) }); M.to("timer-tick", ticks ? near * near : 0, { tc: 0.3, hz: mix(1500, 12000, near) }); },
        rain(k = 0.4) { rain = clamp(k); }, wipers() { M.play("wipe"); M.play("wipe", { late: 0.9, vol: 0.8 }); }, key() { M.play("key-hand"); },
        /** One tooth; i: the how-manieth. The spring gets tighter. */
        wind(i = 0) { M.play("wind-tooth", { rate: 0.92 + 0.012 * clamp(i, 0, 24), vol: 0.75 + 0.012 * clamp(i, 0, 24) }); }, ticking(on = true) { ticks = on !== false; }, shake() { M.play("timer-shake"); },
        knock(pan = 0.3) { M.play("pane-knock", { pan }); }, towel() { M.play("towel"); },
        /** 4.7: "mirel" has to laugh, and then "lulu" does. (The car is in the recordings: nothing on top) */
        laugh(who) { M.play(who === "lulu" ? "up-laugh-lulu" : "up-laugh-mirel", { pan: who === "lulu" ? -0.15 : 0.15 }); }, carDoor() { M.play("door-shut", { vol: 0.8 }); }, door(open = true, pan = 0) { M.play(open ? "door-opens" : "door-shuts", { pan }); }, bubbe() { M.play("knuckle", { hz: 3800 }); },
        stop(s = 0.8) { M.stop(s); },
    };
}

// ───────────────────────── 4.8 · Bubbe's kitchen, by night ─────────────────────────
/** No music. When nobody speaks one hears the clock, the tap, the refrigerator and the last of the rain on the pane; and while the screw gives, less of that: one holds one's breath. */
export function nightkitchen() {
    const M = mouth(); let T = 0, hold = 0, still = false, dry = false, tDry = 0, drip = 2.5, run = 1, next = 34, on2 = 0;
    const near = (n, o, s = 0.9) => { hold = Math.max(hold, s); return M.play(n, { pan: 0.06, ...o }); }, cool = go => { if (run === go) return; run = go; M.play(go ? "fridge-on" : "fridge-off", { pan: -0.4 }); };
    return {
        M, at() { /* only one place */ },
        /** Every frame. hall 0…1: she's in the hall, the kitchen behind her */
        update(dt, S = {}) {
            T += dt; M.tick(); hold = Math.max(0, hold - dt); const h = clamp(S.hall || 0), b = hold > 0 ? 0.4 : 1, tc = hold > 0 ? 0.09 : 0.7, hz = mix(14000, 2600, h);
            if (still) { if (T - tDry > 4) dry = true; } else if (on2 && T > on2) { on2 = 0; cool(1); next = 1e9; } else if (!on2 && T > next) { if (run) { cool(0); on2 = T + 17; } }
            M.to("clock", 0.5 * b * mix(1, 0.5, h), { tc, hz, pan: 0.35 }); M.to("fridge", run * b * mix(1, 0.55, h), { tc: hold > 0 ? 0.09 : run ? 0.9 : 0.25, hz, pan: -0.4 }); M.to("rain-glass", 0.09 * b, { tc, hz: 2600, wide: 1 });
            if ((drip -= dt) < 0) { drip = rnd(2.6, 5.2); if (!dry && !hold) M.play("drip", { vol: rnd(0.45, 0.8) * mix(1, 0.45, h), pan: -0.25, hz }); }
        },
        touch() { near("screw-touch", { vol: 1.5 }, 0.5); }, give(i = 0) { near("screw-give", { take: 1 + clamp(Math.round(i), 0, 5), vol: 2 }, 1.1); }, slip() { near("screw-slip", { vol: 1.6 }, 0.4); }, wait() { near("screw-wait", {}, 0.4); },
        /** push, and a quarter of a second later left: it's out */
        click() { near("screw-click", { vol: 1.6 }, 1.6); }, hand() { near("earring-hand"); },
        /** The refrigerator stops, as if by chance; four seconds later the tap does too. false: they come back, one after the other. */
        quiet(on = true) { if (on) { still = true; tDry = T; on2 = 0; cool(0); } else if (still) { still = dry = false; drip = 1.4; on2 = T + 2.6; next = 1e9; } },
        /** the list out of a wet pocket · Lulu draws the other chair up */
        paper() { M.play("letter", { secs: 0.75, vol: 0.9, hz: 7000 }); }, guest() { M.play("chair-out", { pan: -0.12, vol: 0.7 }); },
        sit() { M.play("chair-sits"); }, coat(i = 0) { M.play("coat-sleeve", { take: i ? 2 : 1 }); }, lock() { near("lock-hand", { pan: 0 }, 0.6); }, drawer(open = true) { M.play("gold-drawer", { take: open ? 1 : 2 }); }, roll() { M.play("coin-rolls", { pan: 0.15 }); }, pick(back) { M.play("coin-picked", { take: back ? 2 : 1 }); }, chair() { M.play("chair-next-door", { pan: -0.55 }); },
        stop(s = 0.8) { M.stop(s); },
    };
}

// ───────────────────────── 4.9 · the couch ─────────────────────────
export function couch() {
    const M = mouth(); let who = 0, dawn = 0, open = 0;
    return {
        M, at() { /* only one place */ },
        update() { M.tick(); M.to("clock", dawn ? 0.5 : who ? 0.16 : 0.3, { tc: 1, pan: -0.5, hz: 2600 }); M.to("rain-glass", dawn ? 0 : 0.08, { tc: 1.5, hz: 2400, wide: 1 }); M.to("breath-a", who > 1 ? 2.2 : 0, { tc: 1.6, pan: 0.35 }); M.to("breath-b", who > 0 ? 2 : 0, { tc: 1.6, pan: -0.1 }); M.to("gray-dawn", dawn * mix(0.35, 1, open), { tc: 0.8, wide: 1, hz: mix(1100, 12000, open) }); },
        blanket() { M.play("blanket"); }, lamp() { M.play("lamp-off"); }, sit() { M.play("floor-sits"); },
        /** how many are asleep: 2, then 1, then 0 */
        breath(n = 2) { who = n; },
        /** four o'clock: the clock is the first thing one hears */
        four() { who = 0; dawn = 1; M.play("four-ticks", { pan: -0.4 }); }, window() { dawn = open = 1; M.play("window-up"); },
        /** From round the corner, nearer, slower. → when it stands still, and when it's over */
        squeak(pan = 0.5) { M.play("cart-comes", { pan }); return { still: 8.2, secs: 9 }; },
        stop(s = 0.8) { M.stop(s); },
    };
}

// ───────────────────────── chapter 6 · 6.3, the bagel and the ramp ─────────────────────────
Object.assign(LOOPS, { "bagel-drifts": 8 }); Object.assign(TAKES, { brakes: 5, "chain-hook": 2, crumb: 3 });
NEEDS.bagelsound = ["brakes", "bagel-drifts", "chain-up", "chain-hook", "chain-tight", "crumb"]; NEEDS.rampsound = ["tires-out"];
// 6.4, a bowl of soup. soup-street goes round: forty people in slippers in a dark street, with bowls. soup-hug 1: a child on her neck, 2 and 3: neighbors · soup-wall: the bowl on the wall · soup-grip: up there, a hand closes round the brass
LOOPS["soup-street"] = 14; Object.assign(TAKES, { "soup-hug": 3, "soup-sip": 5, "soup-step": 5 });
NEEDS.soupsound = ["soup-street", "soup-hug", "soup-wool", "soup-given", "soup-sip", "soup-wall", "soup-crate", "soup-step", "soup-grip"];
/** A hundred cars stop, one after the other, all the way back. When car i (1 …) brakes, s after Lulu: at first one waits for each of them, then they run together. The last one of all hadn't noticed. */
export const brakesAt = (i, n = 99) => (i >= n ? brakesAt(n - 1, n) + 1.15 : 0.55 + 0.34 * i ** 0.72 + 0.012 * ((i * 7) % 5));
/** …and what one hears of it (all of it at once, from now on). Whoever is a truck: 4 for that i. → s till it's quiet again */
export function brakesback(M, { n = 99, pan = i => (i % 2 ? 0.2 : -0.2), truck = () => false } = {}) {
    for (let i = 1; i <= n; i++) {
        const end = i === n, k = 1 / (1 + i / 7); if (!end && i > 40 && i % 2 || !end && i > 70 && i % 4) continue;
        M.play("brakes", { take: end ? 5 : truck(i) ? 4 : [1, 3, 2, 1, 5, 2, 3][i % 7], late: brakesAt(i, n), vol: end ? 0.42 : 0.95 * k ** 0.8, hz: end ? 2600 : 900 + 6000 * k, pan: pan(i), rate: 0.93 + ((i * 5) % 9) * 0.018 });
    }
    return brakesAt(n, n) + 1.2;
}

