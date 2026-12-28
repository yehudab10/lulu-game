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
export function makeFlour(G, { hold, sound, talk, facts, name, line, input }) {
    const obj = id => { const t = G.things.get(id); return t && t.obj; };
    /** Words that come under her work: [[after how many, who, line]] (bread: every loaf counts twice, once on, once off) */
    const says = (b, said, n) => { for (const [q, w, t] of b.words || []) if (n >= q && !said.has(t) && !talk.asideText) { said.add(t); talk.aside(name(w), t, line(w, t)); return; } };
    return {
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
