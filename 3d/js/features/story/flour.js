// features/story/flour.js — WHAT CHAPTER 2 DOES WITH ONE THUMB (3d/docs/story/script/2-jerusalem.md): bread on the wall of a clay oven, one throw of five pebbles, a long look. The sums know nothing of the page
// (test storyflour); makeFlour(G, …) puts them on the stage as the beats { bake }, { toss }, { gaze }. Nothing here can be lost: whoever does nothing sees it done.
/** n loaves. Lean in (hold), it touches the hot wall, let go: it stays. After a while it puffs up and wants to come off, and is patient for a moment; then it falls in, and that is a loaf, too. */
export function makeBake({ n = 6, ripe = 5.5, patient = 7, most = 3, easy = () => false, own = 7 } = {}) {
    const S = { n, left: n, lean: 0, wall: [], off: 0, fell: 0, idle: 0, busy: false, long: 0, rest: 0, get ready() { return S.wall.find(w => w.t >= ripe) || null; }, get all() { return S.off + S.fell; }, /** the free place on the wall */ get slot() { let k = 0; while (S.wall.some(w => w.slot === k)) k++; return k; } };
    return Object.assign(S, {
        /** → "on" | "off" | "fell" | "end" | null */
        step(dt, down, edge) {
            let r = null; S.idle = down ? 0 : S.idle + dt; for (const w of S.wall) w.t += dt; const late = S.wall.findIndex(w => w.t > ripe + patient * (easy() ? 1.8 : 1)); if (late >= 0) { S.wall.splice(late, 1); S.fell++; r = "fell"; }
            const alone = S.idle > own; S.rest = S.busy && down ? S.rest + dt : 0; if (!down || S.rest > 1.2) S.busy = false;          // (whoever just goes on holding: after a moment that is the next loaf)
            if (S.ready && (edge || alone && S.ready.t > ripe + 1)) { S.wall.splice(S.wall.indexOf(S.ready), 1); S.off++; S.busy = true; S.lean = 0; r = "off"; }
            else if (!S.busy && S.left > 0 && S.wall.length < most) {
                if (down || alone) { S.lean = Math.min(1, S.lean + dt / 0.9 + (edge ? 0.2 : 0)); S.long = S.lean >= 1 ? S.long + dt : 0; } else if (S.lean < 0.85) S.lean = Math.max(0, S.lean - dt * 0.55);          // (slowly: whoever only taps gets there, too)
                // (let go at the wall and it stays; held on and on, the heat takes her hand away by itself)
                if (S.lean >= 0.85 && (!down && !alone || S.long > (alone ? 0.5 : 2.2))) { S.wall.push({ t: 0, i: S.n - S.left, slot: S.slot }); S.left--; S.lean = S.long = 0; S.busy = down; r = "on"; }
            }
            return S.all >= S.n ? "end" : r;
        },
    });
}
/** One throw: hold = the hand closes, let go = up it goes, the higher the longer; while it is in the air every press picks one up. She gets two. */
export function makeToss({ most = 2 } = {}) {
    const S = { phase: "lies", k: 0, long: 0, t: 0, air: 0, y: 0, got: 0, idle: 0 };
    return Object.assign(S, { step(dt, down, edge) {
        S.t += dt; if (S.phase === "lies") { S.idle += dt; if (down || S.idle > 9) S.phase = "hand"; return null; }
        if (S.phase === "hand") { S.k = Math.min(1, S.k + dt / 0.8); S.long += dt; if (S.long > 2.5 || !down && (S.idle <= 9 || S.k >= 1) || S.k >= 1 && S.idle > 9) { S.phase = "air"; S.air = 0.95 + 0.5 * S.k; S.t = 0; return "up"; } return null; }
        if (S.phase === "air") { const q = S.t / S.air; S.y = 4 * q * (1 - q) * (0.35 + 0.35 * S.k); if (edge && S.got < most) { S.got++; if (q < 1) return "pick"; } if (q >= 1) { S.y = 0; S.got = most; S.phase = "done"; return "end"; } } return null;
    } });
}
/** Wheat through her fingers: it runs, hold and it stops, let go and it runs on. Now and then something that isn't wheat: hold while it is under the thumb and it's out. What gets past comes round again. n = how many until it's enough. */
export function makeSort({ n = 4, own = 9, seed = 5, easy = () => false } = {}) {
    let r = seed; const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647, S = { n, got: 0, past: 0, flow: 1, run: 0, p: -0.35, kind: 0, on: 0, idle: 0, stop: 0, out: 9, /** something's under the thumb */ get under() { return S.p > 0.36 && S.p < 0.68; } };
    return Object.assign(S, {
        /** → "under" (it has just come under the thumb) | "out" | "past" | "end" | null */
        step(dt, down, edge) {
            let e = null; S.idle = down ? 0 : S.idle + dt; S.out += dt; const alone = S.idle > own, stop = down || alone && S.under && S.p > 0.5; S.flow += ((stop ? 0 : 1) - S.flow) * Math.min(1, dt * 14); S.run += S.flow * dt; S.stop = stop ? S.stop + dt : 0;
            const was = S.under; S.p += S.flow * dt * (easy() ? 0.24 : 0.34); if (S.under && !was) e = "under";
            if (S.under && (S.stop > 0.28 || edge)) { /* (a tap is as good as a hold) */ S.got++; S.out = 0; S.p = -0.25 - rnd() * 0.5; S.kind = Math.floor(rnd() * 3); return S.got >= S.n ? "end" : "out"; }
            if (S.p > 1) { S.past++; S.p = -0.2 - rnd() * 0.3; e = "past"; } return e;
        },
    });
}
/** Her eyes want to shut. Hold, and they open once more; each time a little less. Whoever does nothing falls asleep. */
export function makeDrowse({ times = 7, own = 5 } = {}) {
    const S = { open: 1, most: 1, up: 0, shut: 0, was: false, held: 0, t: 0 };
    return Object.assign(S, { /** → "up" (once more) | "end" | null */ step(dt, down) {
        let e = null; S.t += dt; if (down && !S.was && (S.open < S.most - 0.08 || S.t > 2)) { S.t = 0; S.up++; S.most = Math.max(0, 1 - S.up / times); e = "up"; } S.was = down; S.held = down ? S.held + dt : 0; const lift = down && S.held < 2.2;          // (held on and on: they shut all the same)
        S.open = lift ? Math.min(S.most, S.open + dt * 1.6) : Math.max(0, S.open - dt * (0.16 + 0.05 * S.up)); S.shut = S.open <= 0.02 ? S.shut + dt : 0; return S.shut > 1.6 ? "end" : e;
    } });
}
export function makeFlour(G, { hold, sound, talk, facts, name, line, input }) {
    const obj = id => { const t = G.things.get(id); return t && t.obj; };
    /** Words that come under her work: [[after how many, who, line]] (bread: every loaf counts twice, once on, once off) */
    const says = (b, said, n) => { for (const [q, w, t] of b.words || []) if (n >= q && !said.has(t) && !talk.asideText) { said.add(t); talk.aside(name(w), t, line(w, t)); return; } };
    let lids = null; const lid = v => { if (!lids) { lids = document.createElement("div"); lids.id = "lids"; lids.style.cssText = "position:fixed;inset:0;pointer-events:none;z-index:1"; lids.innerHTML = "<i></i><i></i>"; [...lids.children].forEach((o, i) => { o.style.cssText = `position:absolute;left:-10%;width:120%;height:62%;background:#000;filter:blur(14px);${i ? "bottom" : "top"}:-6%`; }); document.body.append(lids); } lids.hidden = v >= 1; [...lids.children].forEach((o, i) => { o.style.transform = `translateY(${(i ? 1 : -1) * v * 100}%)`; }); };
    return {
        /** (a beat broke off: nothing of it stays on the glass) */ clear() { if (lids) lid(1); G.sorting = null; },
        /** { sort: "sieve", by: "sight" | "touch", n, words }: by touch a small tick says that something's under the thumb, and with the sound off a dot flickers there (G.sorting is drawn by the sieve). */
        async sort(b) { const S = makeSort({ n: b.n || 4, seed: b.seed || 5, easy: () => G.set.gentle }), said = new Set(), touch = b.by === "touch"; S.touch = touch; G.sorting = S; let t = 0; sound.one("wheat", 0.4); await G.until(dt => { t += dt; const r = S.step(dt, hold.down, hold.edge), o = obj(b.sort); if (o && o.userData.sort) o.userData.sort(S, dt); if (t > 1.5 && S.got < 1) G.offer("use", b.t || (touch ? "Hold when it's rough" : "Hold when it isn't wheat"), null); else G.unoffer("use"); if (r === "under" && touch) { G.shake(0.12); sound.one("wheat-stone", 0.35); } if (r === "out" || r === "end") { sound.one("tk", 0.35); if (!touch) G.shake(0.08); } if (Math.floor(t / 2.4) !== Math.floor((t - dt) / 2.4) && S.flow > 0.5) sound.one("wheat", 0.3); says(b, said, S.got); return r === "end"; }); G.unoffer("use"); await G.until(() => { says(b, said, 99); return !talk.asideText && said.size >= (b.words || []).length; }); G.sorting = null; },
        /** { clap: 10, t }: along with the others. No right and wrong, only sooner and later; from roof to roof they take it up. */
        async clap(b) { let n = 0, t = 0, own = 0; const N = b.clap || 10; await G.until(dt => { t += dt; own += dt; if (hold.edge || own > 2.1) { n++; own = hold.edge ? -0.6 : 0; sound.one("clap", 0.6); G.clapped = n; if (n > 2) sound.one("claps-roofs", Math.min(0.7, 0.12 * (n - 2))); } G.offer("use", b.t || "Clap along", null); return n >= N || t > (b.most || 30); }); G.unoffer("use"); facts.claps = n; },
        /** { drowse: [cameras], lights: [light ids] }: each time she gets them open once more she sees the next of these, and there's a little less light. */
        async drowse(b) { const S = makeDrowse(), C = b.drowse, L = b.lights || []; let t = 0; await G.until(dt => { t += dt; const r = S.step(dt, hold.down); lid(S.open); if (t > 2.5 && !S.up) G.offer("use", b.t || "Stay awake (hold)", null); else G.unoffer("use"); if (r === "up") { G.shot(C[S.up % C.length], 0); if (L[S.up - 1]) G.light(L[S.up - 1], 1.5); } return r === "end"; }); G.unoffer("use"); facts.awake = S.up; await G.fade(1, 0.3); lid(1); },
        async bake(b) {
            const S = makeBake({ n: b.n || 6, easy: () => G.set.gentle }), said = new Set(); let t = 0; await G.until(dt => {
                t += dt; const r = S.step(dt, hold.down, hold.edge), o = obj(b.bake); if (o && o.userData.bake) o.userData.bake(S, dt);
                if (S.ready) G.offer("use", b.take || "Take it off", null); else if (S.left && S.wall.length < 3 && (S.lean < 0.85 || !hold.down)) G.offer("use", b.t || "Press it on (hold)", null); else G.unoffer("use");
                if (r === "on") sound.one("loaf-on", 0.6); else if (r === "off") sound.one("loaf-off", 0.6); else if (r === "fell") sound.one("loaf-falls", 0.6); says(b, said, S.all + S.n - S.left); return r === "end";
            }); G.unoffer("use"); await G.until(() => { says(b, said, 99); return !talk.asideText && said.size >= (b.words || []).length; }); facts["baked"] = (facts["baked"] || 0) + S.off; facts["fell"] = (facts["fell"] || 0) + S.fell; await G.until(() => !talk.asideText);
        },
        async toss(b) { const S = makeToss(); let after = 0; await G.until(dt => { const r = S.step(dt, hold.down, hold.edge), o = obj(b.toss); if (o && o.userData.toss) o.userData.toss(S); if (S.phase === "lies") G.offer("use", b.t || "One throw", null); else if (S.phase === "air") G.offer("use", b.pick || "Quick!", null); else G.unoffer("use"); if (r === "up") sound.one("pebble-up", 0.5); else if (r === "pick" || r === "end") sound.one("tk", 0.5); if (S.phase === "done") after += dt; return after > 0.6; }); G.unoffer("use"); },
        /** { gaze: "Turn around", after: 8 }: there is nothing to press. The picture gives a little with the stick or a finger; only after a while a word says how one leaves, and it stays until she does. */
        async gaze(b) { let t = 0, x = 0, y = 0, gone = false; await G.until(dt => { t += dt; const wx = Math.max(-1, Math.min(1, x + input.moveX * dt * 0.7 + (input.lookDX || 0) * 0.8 + input.lookX * dt * 0.7)), wy = Math.max(-1, Math.min(1, y - input.moveY * dt * 0.7)); x = wx; y = wy; G.camera.lean(x * (b.wide || 0.12), y * (b.wide || 0.12) * 0.5); if (t > (b.after ?? 8)) G.offer("use", b.gaze, () => { gone = true; }); return gone; }); G.unoffer("use"); let k = 1; await G.until(dt => { k = Math.max(0, k - dt * 1.4); G.camera.lean(x * k * (b.wide || 0.12), y * k * (b.wide || 0.12) * 0.5); return k <= 0; }); },
    };
}
