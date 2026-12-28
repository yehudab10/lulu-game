// features/story/play/heard.js — WHAT ONE HEARS WHILE ONE PLAYS (docs/story/sound/PLAY.md: every file, how loud, when). The games know nothing of it and nothing in them changes: hear(id, load) goes around a game, listens to its sums (G.toy and
// the events its step() gives back), and what the game itself asks for by a stand-in's name (`cloth`, `tk`, `door` …) comes out as the right thing. What isn't mine (songs, claps, a sleeve) goes through as it was.
//   chapter.toys = { ladder: hear("ladder", () => import("../play/ladder.js").then(m => m.playLadder)), … }   ·   scenes: withSounds(scenes) = each scene also fetches what its games need
// The ear should be able to play: the creak says the side, and how far; the crust ticks faster the nearer the wrong note is; the stone in the air is in the middle when her hand is under it; where nobody snores is the gap; boots that have stopped look down.
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, k) => a + (b - a) * k, rnd = (a = 0, b = 1) => a + Math.random() * (b - a), takes = (n, k) => Array.from({ length: k }, (_, i) => `${n}-${i + 1}`);
/** what goes round, and after how many seconds (each file has .35 s of itself before and behind the round) */
export const LOOPS = { "crust-burns": 4, "stone-whirr": 1.6, "guard-torch": 5, blaze: 6, stream: 6 }; const IN = 0.17;
/** a name → its takes (single files: themselves) */
export const TAKES = Object.fromEntries([["creak-left", 3], ["creak-right", 3], ["creak-deep", 2], ["rung", 4], ["jug-slosh", 4], ["jug-drip", 3], ["jug-spill", 3], ["wetted", 2], ["crust-tick", 6], ["crust-done", 2], ["smoke-puff", 2], ["loaf-good", 2], ["loaf-black", 2], ["loaf-raw", 2], ["bread-down", 3], ["stone-throw", 2], ["stone-palm", 3], ["stone-got", 3], ["stones-hand", 3], ["stone-away", 2], ["stone-drop", 2], ["stone-plop", 1],
    ["snore", 6], ["row-turns", 2], ["straw-in", 2], ["straw-step", 3], ["roof-land", 2], ["step-plaster-bare", 5], ["step-stone-bare", 5], ["gravel", 6], ["gravel-down", 2], ["beam-cracks", 2], ["breath-scared", 2], ["grit", 2], ["step-boot", 5], ["hop", 3], ["hop-sits", 2]].map(([n, k]) => [n, takes(n, k)]));
const files = L => [...new Set(L.flatMap(n => TAKES[n] || [n]))];
/** what each game fetches (files of the chapter's sound folder) */
export const NEEDS = {
    ladder: files(["creak-left", "creak-right", "creak-deep", "rung", "ladder-slips", "jug-slosh", "jug-drip", "jug-spill", "jug-gush", "wetted", "row-turns"]),
    oven: files(["crust-tick", "crust-done", "crust-burns", "smoke-puff", "loaf-good", "loaf-dry", "loaf-black", "loaf-raw", "bread-down"]),
    stones: files(["stone-throw", "stone-whirr", "stone-palm", "stone-got", "stones-hand", "stone-away", "stone-drop", "stone-plop", "stone-tock"]),
    race: files(["snore", "row-turns", "blanket", "straw-in", "straw-step", "lunch", "roof-land", "well-slap", "step-plaster-bare", "step-stone-bare"]),
    bed: files(["step-boot", "smoke-puff", "guard-torch", "beam-cracks", "caves-in", "blaze", "stream", "gravel", "gravel-down", "gravel-up", "breath-scared", "grit", "knee"]),
    wave: files(["cloth-move"]), hopper: files(["hop", "hop-sits", "hop-sings", "stone-palm", "cloth-move"]), /* not in a game yet: the uncle under the branches, the drain that runs over */ grasshopper: files(["hop", "hop-sits", "hop-sings"]), sleepers: files(["snore", "row-turns"]), drain: ["drain-surge"],
};
/* (the afternoon has every game in it: each one's sounds come when she walks up to it, pantry()) */ NEEDS.roofs = NEEDS.race;
const inside = b => (Array.isArray(b) ? b.flatMap(inside) : b && typeof b === "object" ? [...(typeof b.play === "string" ? [b.play] : []), ...Object.values(b).flatMap(inside)] : []);
/** the scenes, each with what its games sound like (a scene without a game: as it was) */
export const withSounds = S => Object.fromEntries(Object.entries(S).map(([k, s]) => { const g = [...new Set(inside(s.beats || s))].filter(p => NEEDS[p]); return [k, g.length ? { ...s, sounds: [...new Set([...(s.sounds || []), ...g.flatMap(p => NEEDS[p])])] } : s]; }));

/** a mouth for all of it: say(name, vol, { pan −1…1, rate, hz: nothing above that, in: seconds from now }) and loop(name) → { to(vol, { pan, rate, hz }), end() }. For what isn't one of the games too (the grasshopper: say("hop", .8, { pan })) */
export function mouth(sound) {
    const last = {}, due = [], open = new Set(), put = (h, pan, hz) => { try { let n = h.s; const p = h.ac.createStereoPanner ? h.ac.createStereoPanner() : null, f = h.ac.createBiquadFilter(); h.s.disconnect(); f.type = "lowpass"; f.frequency.value = hz || 15000; n.connect(f); n = f; if (p) { p.pan.value = clamp(pan || 0, -1, 1); n.connect(p); n = p; } n.connect(h.g); h.pan = p && p.pan; h.hz = f.frequency; } catch (e) { /* as it was */ } return h; };
    const M = {
        log: [], say(name, vol = 0.6, o = {}) { if (o.in > 0) { due.push({ t: o.in, name, vol, o: { ...o, in: 0 } }); return; } const L = TAKES[name] || [name]; let k = o.take ?? Math.floor(Math.random() * L.length); if (o.take === undefined && L.length > 1 && last[name] === k) k = (k + 1) % L.length; last[name] = k; k = Math.min(k, L.length - 1); M.log.push([name, +vol.toFixed(2), +(o.pan || 0).toFixed(2)]); if (M.log.length > 60) M.log.shift(); if (!(vol > 0.004)) return; const h = sound.one(L[k], vol * rnd(0.9, 1.1), 0, (o.rate || 1) * rnd(0.97, 1.03)); return h && h.s ? put(h, o.pan, o.hz) : h; },
        loop(name) { let h = null, now = 0; const L = { get vol() { return now; }, to(vol, { pan = 0, rate = 1, hz = 15000, tc = 0.06 } = {}) { now = vol; if (!h) { if (vol < 0.01) return; h = sound.one(name, 0.0001, 0, rate); if (!h || !h.s) { h = null; return; } h.s.loop = true; h.s.loopStart = IN; h.s.loopEnd = IN + LOOPS[name]; put(h, pan, hz); } const t = h.ac.currentTime; h.g.gain.setTargetAtTime(vol, t, tc); h.s.playbackRate.setTargetAtTime(rate, t, tc); if (h.pan) h.pan.setTargetAtTime(clamp(pan, -1, 1), t, tc); if (h.hz) h.hz.setTargetAtTime(hz, t, tc); }, end(tc = 0.12) { open.delete(L); if (!h) return; const o = h; h = null; try { o.g.gain.setTargetAtTime(0, o.ac.currentTime, tc); o.s.stop(o.ac.currentTime + tc * 6); } catch (e) { /* over */ } } }; open.add(L); return L; },
        step(dt) { for (let i = due.length; i--;) if ((due[i].t -= dt) <= 0) { const [d] = due.splice(i, 1); M.say(d.name, d.vol, d.o); } }, end() { due.length = 0; for (const l of [...open]) l.end(); },
    }; return M;
}
const THROUGH = Symbol("through");
/** Each: (M the mouth, G) → { begin(S) a new round · step(dt, S, E) after the game's own frame, E = what happened · on(name, vol, E, S) the game asks for a sound by name: play something else, or say THROUGH · foot(takes, vol) the page has heard a foot come down (steps.js) } */
export const EARS = {
    // ── the ladder: every creak lies on the side it leans to: low and long = left, high and twice = right (one can hear it with one ear); oftener, louder and higher the farther it is. The deep one: now, or it goes
    ladder(M) {
        let wait = 0, deep = 0, sv = 0, foot = 0, hush = 0; const LIM = 0.40, at = S => clamp(S.a / LIM, -1, 1);
        return {
            begin() { wait = 0.4; deep = sv = foot = 0; },
            step(dt, S) {
                hush -= dt; deep -= dt; wait -= dt; const k = Math.abs(at(S)), side = Math.sign(S.a) || 1, out = S.w * side; if (S.phase !== "climb" || S.up < 0.01 && !S.going) return;
                if (k > 0.74 && out > 0 && deep <= 0) { deep = 1.3; wait = 0.3; M.say("creak-deep", 1, { pan: side * 0.85, rate: side > 0 ? 1.25 : 0.85 }); }
                else if (k > 0.05 && wait <= 0 && (out > -0.05 || k > 0.4)) { const q = clamp((k - 0.05) / 0.65); wait = mix(0.46, 0.15, q ** 0.7); M.say(side > 0 ? "creak-right" : "creak-left", mix(0.14, 1, q ** 0.8), { pan: side * mix(0.6, 1, q), rate: 1 + 0.22 * q }); }
                const f = Math.floor(S.foot); if (f !== foot && S.going) { foot = f; M.say("rung", 0.38, { pan: at(S) * 0.4, take: f % 4 }); }        // (his feet, one rung after the other)
                if (Math.sign(S.sv) !== Math.sign(sv) && S.rim > 0.3 && S.water > 0.05 && hush <= 0) { hush = 0.22; M.say("jug-slosh", clamp(S.rim) ** 1.5 * 0.9, { pan: Math.sign(S.tip) * 0.5, rate: mix(1.15, 0.9, S.water) }); } sv = S.sv;
            },
            on(name, vol, E, S) {
                const side = (S && S.side || 1) * 0.6; if (name === "cloth") { if (E.includes("swing")) return THROUGH; if (E.includes("bow")) { M.say("jug-gush", 0.75, { pan: 0.2, in: 0.25 }); M.say("row-turns", 0.6, { pan: 0.3, in: 0.7 }); return THROUGH; } return M.say("wetted", 0.8, { pan: side * 0.7 }); }
                if (name === "tk") return E.includes("stop") ? (M.say("rung", 0.7), wait = Math.min(wait, 0.12), undefined) : M.say("rung", 0.45); if (name === "door") { M.say("ladder-slips", 1, { pan: side * 0.6 }); M.say("jug-gush", 0.95 * clamp(0.35 + (S.last || 0)), { pan: side, in: 0.28 }); return; }
                if (name === "water") { if (E.includes("end")) return THROUGH; if (S.phase === "left") return M.say("jug-gush", 0.8, { pan: -0.2, hz: 2600 }); /* (behind her back, when she has gone) */ if (S.phase !== "climb") return; /* (the whole jug: that has been heard) */ const g = Math.max(0, vol - 0.25) / 3; return M.say("jug-spill", clamp(0.45 + g * 5), { pan: side, take: g > 0.11 ? 2 : g > 0.05 ? 1 : 0 }); } return THROUGH;
            },
            more(E, S) { if (E.includes("drip")) M.say("jug-drip", 0.8, { pan: (S.side || 1) * 0.6 }); },
        };
    },
    // ── the oven: a crust ticks while it bakes, more and more, and all at once when it is done: that is the moment of the wrong note. After that it hisses, louder the blacker it is
    oven(M) {
        const burn = M.loop("crust-burns"); let puffed = null; const at = i => (i === undefined || i < 0 ? 0 : (i - 1) * 0.4);
        return {
            begin() { puffed = null; },
            step(dt, S) { const l = S.mine, c = S.called, n = S.next; if (l && !(S.stopped > 0) && S.phase !== "over") { const r = 0.7 + 15 * Math.exp(-n / 0.5); if (Math.random() < r * dt) M.say("crust-tick", mix(0.3, 1.15, Math.exp(-n / 0.6)) * rnd(0.6, 1), { pan: at(l.slot), rate: rnd(0.9, 1.15) }); } const d = c ? S.dark(c) : 0; burn.to(c ? 0.2 + 1.2 * d ** 0.8 : 0, { pan: c ? at(c.slot) : 0, rate: mix(1, 0.86, d), tc: 0.04 }); if (c && d > 0.45 && puffed !== c) { puffed = c; M.say("smoke-puff", 0.8, { pan: at(c.slot) }); } },
            more(E, S) { for (const [k, a, s] of E) if (k === "sour" && s >= 0) M.say("crust-done", 0.62, { pan: at(s) }); else if (k === "take" && a !== "early") M.say(a === "good" ? "loaf-good" : a === "brown" ? "loaf-dry" : "loaf-black", a === "black" ? 0.9 : 0.75, { in: a === "black" ? 0.12 : 0.34 }); },
            on(name, vol, E) { if (name === "slap" && E.some(e => e[0] === "take" && e[1] === "early")) return M.say("loaf-raw", 1); if (name === "tk") return M.say("bread-down", vol * 1.6); return THROUGH; },
        };
    },
    // ── the stones: the one in the air whirrs, higher the higher it is; to the left or right of her hand one hears it left or right, too far off duller. In the middle and clear: there it falls. How many she holds, they say themselves
    stones(M) {
        const air = M.loop("stone-whirr"); let caught = 0; const R = 0.36;
        return {
            step(dt, S) { const f = S.fly; caught = 0; if (!f || S.phase !== "air") return air.to(0, { tc: 0.02 }); const q = clamp(f.t / f.T), h = (f.h || 0), dx = ((f.x - S.hand.x) / R), dy = Math.abs(f.y - S.hand.y) / R, look = S.rule === "shut" ? 1 : S.rule === "look" ? 0.8 : 0.5, down = q > 0.5 ? (q - 0.5) * 2 : 0; air.to((S.soft ? 0.55 : 1) * look * mix(0.22, 1, down ** 1.5) * (f.fumbled ? 0.5 : 1), { pan: clamp(dx * 2.4 * mix(0.25, 1, q), -1, 1), rate: 0.72 + 0.33 * Math.min(2.6, h), hz: mix(9000, 1300, clamp(dy * 2.2)) }); },
            more(E, S) { for (const [k, a] of E) if (k === "up") M.say("stone-throw", (S.soft ? 0.4 : 0.6) + 0.4 * a, {}); else if (k === "fumble") M.say("stone-palm", 0.5, { rate: 1.2 }); },
            on(name, vol, E, S) {
                const did = k => E.find(e => e[0] === k), soft = S && S.soft ? 0.55 : 1, hz = S && S.soft ? 3200 : undefined; if (name === "cloth") return did("up") ? undefined : THROUGH;
                if (name === "pick") return M.say("stone-got", vol * 1.3, { rate: 1 + 0.07 * ((S.now || 1) - 1), hz }); if (name === "pebble") return did("knock") ? M.say("stone-away", vol * 1.3, { hz, pan: clamp((S.hand ? S.hand.x : 0) / R) * 0.5 }) : M.say("stone-drop", vol * 1.1 * soft, { hz });
                if (name === "tk") { const c = did("caught"); if (c && !caught) { caught = 1; const n = (S.now || c[1] || 0) + 1; M.say("stone-palm", 0.9 * soft, { hz }); if (n > 1) M.say("stones-hand", 0.8 * soft, { take: Math.min(2, n - 2), in: 0.05, hz }); return; } if (c || !E.length) return M.say("stone-tock", vol); if (did("miss")) return M.say("stone-got", 0.9, { rate: 0.8 }); if (did("clack") || did("fumble")) return M.say("stone-got", vol, { rate: rnd(0.8, 0.95), hz }); return M.say("stone-tock", vol); }
                if (name === "water") { M.say("stone-plop", 1); return THROUGH; } return THROUGH;
            },
        };
    },
    // ── over the roof: in each row three breathe, each with a sound of his own and at his place; where one hears nobody, there one gets through. Tread on one, and it grunts and rolls from row to row
    race(M) {
        let S = null, men = new Map(), feet = false; const near = d => clamp(1 - Math.abs(d) / 6.5) ** 1.2, ground = r => (Math.abs(r.up) > 0.2 || r.s < 4 || r.s > r.way.L - 2.5 ? "step-stone-bare" : "step-plaster-bare");
        return {
            begin(s) { S = s; men = new Map(); for (const r of s.rows) for (const m of r.men) { men.set(m, { t: m.k * 0.48 + rnd(0, 0.1), v: (m.k * 2 + r.i) % 6, k: rnd(0.92, 1.1) }); } },
            step(dt, s) { if (s.phase === "over") return; const me = s.me, next = s.rows.find(r => r.s > me.s - 0.4); for (const r of s.rows) { const d = r.s - me.s; for (const m of r.men) { const o = men.get(m); if (!o) continue; if (m.said > 0 || m.u !== m.to) { o.t = rnd(0.7, 1.5); continue; } if ((o.t -= dt) > 0) continue; o.t = rnd(1.35, 1.6); if (d < -0.8 || d > 6.5 || me.over) continue; /* (the row she comes to is the one she hears; the ones behind it only as a rumble) */ M.say("snore", near(Math.max(0, d)) * (r === next ? 1 : 0.22), { take: o.v, rate: o.k, pan: clamp((m.u - me.u) * 0.62, -1, 1), hz: mix(5200, 1200, clamp(d / 6)) }); } } },
            /* (the page hears their feet by itself, just when they come down: steps.js; only it takes the roof for the shop under it) */ foot(L, vol) { feet = true; if (S && !S.me.air && !S.me.leap) M.say(ground(S.me), vol * 1.7); },
            more(E, s) { for (const e of E) if (e[0] === "trod") { const r0 = s.rows[e[2]]; for (const r of s.rows) if (r !== r0 && Math.abs(r.s - s.me.s) < 9) M.say("row-turns", 0.5 * near(r.s - s.me.s) + 0.08, { in: 0.3 + Math.abs(r.s - r0.s) * 0.06, hz: 1800, pan: rnd(-0.5, 0.5) }); } },
            on(name, vol, E, s) {
                const did = k => E.find(e => e[0] === k), R = w => (w ? s.she : s.me), pan = w => (w ? clamp((s.she.u - s.me.u) * 0.5, -0.7, 0.7) : 0), far = w => (w ? near(s.she.s - s.me.s) : 1); let e;
                if (name === "stone" && vol < 0.35) { if (feet) return; const w = vol < 0.2 ? 1 : 0, r = R(w); return M.say(ground(r), w ? 0.4 * far(1) : 0.42, { pan: pan(w) }); }
                if (name === "stone") { e = did("land"); return M.say("roof-land", vol * (e && e[1] ? 0.7 * far(1) : 1.1), { pan: pan(e && e[1]) }); }
                if (name === "slap") return did("home") ? M.say("well-slap", (e = did("home")) && e[1] ? 0.6 : 1) : undefined; if (name === "dust") return; if (name === "pebble") { e = did("lunch"); return M.say("lunch", e && e[1] ? 0.55 : 1, { pan: pan(e && e[1]) }); }
                if (name === "cloth") { if ((e = did("trod")) && vol > 0.4) { E.splice(E.indexOf(e), 1, ["trod.", ...e.slice(1)]); return M.say("row-turns", e[1] ? 0.6 * far(1) : 1, { pan: e[1] ? pan(1) : 0 }); } if ((e = did("leaf"))) { E.splice(E.indexOf(e), 1, ["leaf.", e[1]]); return M.say("blanket", e[1] ? 0.6 * far(1) : 1, { pan: pan(e[1]) }); } if ((e = did("straw"))) { E.splice(E.indexOf(e), 1, ["straw.", e[1]]); M.say("straw-step", 0.8, { in: 0.55, pan: pan(e[1]) }); return M.say("straw-in", e[1] ? 0.7 : 1, { pan: pan(e[1]) }); } }
                return THROUGH;
            },
        };
    },
    // ── the stream bed. Boots that walk up there = go. Boots that stop = down, now. While his torch flaps over the edge, they are two stones; when it's gone and the boots go on, on. A beam that cracks = down; the fire that stands up behind it is as loud as it is bright
    bed(M) {
        const torch = M.loop("guard-torch"), blaze = M.loop("blaze"), stream = M.loop("stream"); let feet = false, boot = 0.3, foot = 0, his = 0, breath = 0, was = 0, n = 0;
        return {
            step(dt, S) {
                const up = p => clamp((S.gx - S.x) / 2.2, -1, 1) * p, inn = S.phase === "in"; stream.to(inn ? 0.1 : 0.55, { hz: 5000 }); torch.to(inn ? 0 : Math.max(S.look, S.phase === "seen" ? 1 : 0) * (S.phase === "seen" ? 1.8 : 1.5), { pan: up(0.9), tc: 0.08 }); blaze.to(inn ? 0.12 : 0.06 + 1.24 * S.glow, { hz: mix(900, 7000, S.glow), tc: 0.07 });
                if (!S.look && !S.tell && S.phase === "bed") { if ((boot -= dt) <= 0) { boot = 0.60; M.say("step-boot", 1.15, { pan: up(1), take: n++ % 5 }); } } else boot = 0.35;
                const v = Math.hypot(S.v, S.vx || 0); if (S.flat < 0.15 && v > 0.1 && !inn) { foot += v * dt; his += v * dt * 1.45; if (foot > (S.knee && n % 2 ? 0.30 : 0.42)) { foot = 0; if (!feet) M.say("gravel", 0.42, { rate: 0.95 }); } if (his > 0.42) { his = 0; if (!feet) M.say("gravel", S.knee ? 0.30 : 0.20, { rate: 1.25, pan: 0.25 }); } }
                /* her breath: when somebody might see her it comes fast; flat on the ground she holds it, and lets it go when it's over */ const bad = S.look > 0.3 || S.glow > 0.35 || S.tell; breath -= dt; if (S.phase === "bed" && !bad && breath <= 0 && (was || S.heat > 0.15 || S.seen)) { breath = rnd(2.2, 3.2) + S.d * 0.05; M.say("breath-scared", was ? 0.75 : 0.45); was = 0; } if (S.heat > 0.3 && breath <= 0 && S.phase === "bed") { breath = 1.4; M.say("breath-scared", 0.4 + 0.6 * S.heat, { rate: 1.08 }); } if (bad && S.flat > 0.6) was = 1;
            },
            /* (the page hears feet too: steps.js. His boots I make myself, and hers come down on pebbles) */ foot(L, vol) { if (/boot/.test(L[0])) return; feet = true; M.say("gravel", vol * 1.8, { rate: rnd(0.95, 1.15) }); },
            more(E, S) { const p = clamp((S.gx - S.x) / 2.2, -1, 1); for (const e of E) if (e === "stops") { M.say("step-boot", 2.0, { pan: p, rate: 0.86 }); M.say("step-boot", 1.4, { pan: p, rate: 0.8, in: 0.16 }); } else if (e === "looks") M.say("smoke-puff", 0.7, { pan: p }); else if (e === "turns") M.say("grit", 0.5, { pan: p }); else if (e === "up") M.say("gravel-up", 0.7); else if (e === "seen") for (const t of [0.5, 1.4, 2.7]) M.say("grit", 0.9, { pan: p, in: t }); },
            on(name, vol, E) { if (name === "fall-far") return M.say("beam-cracks", 1, { pan: rnd(-0.3, 0.3) }); if (name === "fire-near") return M.say("caves-in", 0.9); if (name === "steps-stop" || name === "steps-away") return; if (name === "stone-falls") return M.say("knee", 0.95); if (name === "cloth") return E.includes("down") ? M.say("gravel-down", 0.9) : E.includes("in") ? M.say("gravel-up", 0.8) : THROUGH; return THROUGH; },
        };
    },
};
EARS.roofs = EARS.race;

/** a game with its ears on. load: () → a promise of async (G, b, X). A game I know nothing of comes back as it was */
export const hear = (id, load) => (!EARS[id] ? load : () => load().then(play => async (G, b, X) => {
    const M = mouth(X.sound), H = EARS[id](M, G), was = Object.getOwnPropertyDescriptor(G, "until"), until = G.until; let S = null, E = [], main = null, now = null;
    const look = () => { if (!G.toy || G.toy === S) return; S = G.toy; const step = S.step; S.step = (...a) => { const r = step.apply(S, a); main = now; if (r) for (const e of Array.isArray(r) ? r : [r]) E.push(Array.isArray(e) ? [...e] : e); if (H.more && E.length) H.more(E, S); return r; }; if (H.begin) H.begin(S); };
    G.until = f => until.call(G, dt => { look(); if (main && f !== main) return f(dt); const outer = now; now = f; E = []; let r; try { r = f(dt); } finally { now = outer; } look(); if (f === main && S) { M.step(dt); H.step(dt, S, E); } return r; });
    const one = (name, vol = 0.6, pan, rate) => { const r = H.on(name, vol, E, S); return r === THROUGH ? X.sound.one(name, vol, pan, rate) : r; }, page = X.sound, own = Object.prototype.hasOwnProperty.call(page, "vary") ? page.vary : null, vary = page.vary; if (H.foot) page.vary = function (L, vol, pan) { return L && /^step-/.test(L[0]) ? H.foot(L, vol ?? 0.6) : vary.call(page, L, vol, pan); }; const sound = new Proxy(X.sound, { get: (t, k) => { if (k === "one") return one; const v = t[k]; return typeof v === "function" ? v.bind(t) : v; } }); G.ears = M;
    try { return await play(G, b, { ...X, sound }); } finally { M.end(); if (H.foot) { if (own) page.vary = own; else delete page.vary; } if (was) Object.defineProperty(G, "until", was); else delete G.until; if (G.ears === M) G.ears = null; }
}));

/** a scene with many games in it: what one of them sounds like is fetched when she comes near it, and what the last one had goes. near(id | null) as often as you like; ready(id) → a promise: it's all there, or it has taken long enough */
export function pantry(sound, folder) {
    let now = null, mine = new Set(), due = null; return { get has() { return now; }, near(id) { if (!id || id === now || !NEEDS[id]) return due; now = id; const L = NEEDS[id], gone = [...mine].filter(n => !L.includes(n)); sound.drop(gone); mine = new Set(L.filter(n => mine.has(n) || !sound.has(n))); due = import("../load.js").then(m => Promise.all(L.filter(n => !sound.has(n)).map(n => m.fetchSound(folder, n).then(ab => (ab && mine.has(n) ? sound.own(n, ab) : null))))).catch(() => null); return due; }, ready(id, most = 2500) { return Promise.race([Promise.resolve(this.near(id) || due), new Promise(r => setTimeout(r, most))]); } };
}
