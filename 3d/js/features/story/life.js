// features/story/life.js — WHAT ELSE ONE HEARS (docs/story/sound/EFFECTS.md): what happens by itself (a bird, a neighbor, a blow against the wall), and what a thing sounds like when it's taken, put down or handed on.
// In a scene: life: [["sparrow", 3, 7, 0.5], …] = one of that kind after 3 to 7 seconds, and again, at a random side; never two at once, and none while somebody speaks. ["settle", { after: "blow", in: 0.6 }, 0, 0.3] = it follows another one.
// In chapter.js: made: { basket: ["basket-up", "basket-down"], … } per thing: [taken or handed on, put down]; rustle: { sit, stand, move } = clothes, when somebody close by sits down, gets up, kneels.
// The names are kinds: sounds: { sparrow: ["sparrow-1", …] } in chapter.js holds their takes. No table, nothing of it.
const GAP = 1.1, NEAR = 7, LOW = new Set(["sit", "floor", "kneel", "crouch", "heels", "bench"]);
/** every kind a scene can want (its files are fetched with the scene) */
export function lifeOf(chapter, s) {
    const N = new Set([...(s.life || []).map(l => l[0]), ...(chapter.made ? ["tk", "cloth"] : [])]), made = chapter.made || {}, R = chapter.rustle; let moves = false;
    const walk = x => { if (Array.isArray(x)) return x.forEach(walk); if (!x || typeof x !== "object") return; for (const k of ["carry", "take", "give", "drop", "put"]) if (made[x[k]]) made[x[k]].forEach(n => n && N.add(n)); if (x.share && made[x.share]) made[x.share].forEach(n => n && N.add(n)); if (typeof x.sound === "string") N.add(x.sound); if (x.pose) moves = true; Object.values(x).forEach(walk); };
    walk(s.beats); if (R && moves) for (const k of Object.values(R)) N.add(k); return [...N].filter(k => (chapter.sounds || {})[k]);
}
export function makeLife({ chapter, G, sound, talk, dark, rnd = Math.random }) {
    const made = chapter.made || {}, R = chapter.rustle; let def = null, L = [], since = 9, then = [];
    const far = f => { const c = G.camera && G.camera.cam ? G.camera.cam.position : null; return c ? Math.hypot(f.x - c.x, (f.y || 0) + 0.8 - c.y, f.z - c.z) : 0; }, next = l => { l.t = l.a + rnd() * (l.b - l.a); };
    return {
        /** once a frame. s = the scene as the script has it */
        step(dt, s) {
            if (s !== def) { def = s; since = 9; then = []; L = ((s && s.life) || []).filter(l => typeof l[1] === "number").map(([k, a, b, vol = 0.5]) => ({ k, a, b, vol })); for (const l of L) { next(l); l.t *= 0.4 + 0.6 * rnd(); } }
            if (!L.length || !dt || dark()) return; since += dt; const wait = talk.open || talk.asking || talk.telling;
            for (let i = then.length - 1; i >= 0; i--) if ((then[i].t -= dt) <= 0) { const q = then.splice(i, 1)[0]; if (!wait) sound.one(q.k, q.vol, q.pan); }
            for (const l of L) l.t -= dt; if (wait || since < GAP) return; const l = L.find(l => l.t <= 0); if (!l) return; next(l); since = 0; const pan = (rnd() * 2 - 1) * 0.7; sound.one(l.k, l.vol, pan);
            for (const [k, w, , vol = 0.4] of def.life) if (w && w.after === l.k) then.push({ k, t: w.in || 0.6, vol, pan });
        },
        /** a beat of the script is about to happen → true: what is taken or put down has been heard */
        touch(b) {
            if (dark()) return false; if (R && b.pose) { const f = b.pose === "her" ? G.her : G.folk.get(b.pose), d = f ? far(f) : 99; if (d < NEAR) sound.one(b.as && LOW.has(b.as) ? R.sit : !b.as || b.as === "stand" ? R.stand : R.move, 0.4 * (1 - d / NEAR)); return false; }
            const up = b.carry || (b.give !== "nothing" && b.give), down = b.drop, m = made[up || down]; if (!m || !m[up ? 0 : 1] || !(chapter.sounds || {})[m[up ? 0 : 1]]) return false; const f = b.give ? (b.to === "her" ? G.her : G.folk.get(b.to)) : null; sound.one(m[up ? 0 : 1], 0.5 * (f ? Math.max(0.2, 1 - far(f) / 9) : 1)); return true;
        },
    };
}
