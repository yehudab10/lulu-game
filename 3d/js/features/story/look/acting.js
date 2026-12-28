// WHAT A FACE DOES WITH A LINE. Per line: with what feeling it's said, to whom, and what the others' faces do meanwhile. The words stay the script's; here is only how they're acted (docs/story/look/KIT.md › Acting).
//   const A = acting(G, table);   A.line(scene, who, text)   when somebody begins to speak (say, tell, chat, words: all of them)   ·   A.scene(scene) when a scene begins
// table: { scene: { base: { who: "mood:.4" }, lines: [[ "how the line begins", "asking:.6 tender:.3", to, { miriam: "happy:.5 >elazar" } ], …] } }
//   to: somebody's id · a thing's id · "down" (the eyes go to the floor) · "away" (past the other's shoulder) · "out" (far away over their head) · [x, y, z], or a function of G that says it · nothing = whoever spoke before, or she who is played
// Without a row the look still goes to the right place: into the other's EYES, wherever they are now (a child's, or of somebody on the floor), and not to a spot 1.50 m over the ground.
import * as THREE from "three";
const V = (x, y, z) => new THREE.Vector3(x, y, z), wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
/** "asking:.6 tender" → { asking: .6, tender: 1 } */
export const mix = s => Object.fromEntries((s || "").trim().split(/\s+/).filter(Boolean).map(q => { const [k, w] = q.split(":"); return [k, w === undefined ? 1 : +w]; }));
const add = (a, b, k = 1) => { const o = { ...a }; for (const q in b) o[q] = Math.max(o[q] || 0, b[q] * k); return o; }, STILL = new Set(["stand", "floor", "kneel", "reach", "palm", "hold_up", "sit", null, undefined]);
export function acting(G, table = {}) {
    let at = null, prev = null, other = null; const fig = id => id === "her" ? G.her : G.folk.get(id), all = () => [["her", G.her], ...G.folk], row = (s, text) => { const S = table[s]; return S && (S.lines || []).reduce((b, r) => text.startsWith(r[0]) && (!b || r[0].length > b[0].length) ? r : b, null); };
    /** the place of somebody's eyes, now */
    const eyes = f => { const a = f.p.actor; if (a && a.rig && a.rig.B) return () => a.rig.B.head.getWorldPosition(V()).add(V(0, .06 * a.k, 0)); return () => V(f.x, (f.y || 0) + 1.5, f.z); };
    function aim(f, to) {
        if (typeof to === "function") to = to(G); if (Array.isArray(to)) return () => V(...to); const o = f.p.obj; /* (by the way they face; whoever lies down has no upright of their own) */ if (to === "down" || to === "away" || to === "out") { const [x, y, z] = to === "down" ? [.12, .35, .95] : to === "away" ? [1.0, 1.05, 1.5] : [.5, 2.4, 9]; return () => { const r = o.rotation.y, c = Math.cos(r), n = Math.sin(r); return V(o.position.x + x * c + z * n, o.position.y + y * (f.p.flat ? .3 : 1), o.position.z - x * n + z * c); }; }
        const g = fig(to); if (g && g !== f) return eyes(g); const t = G.things && G.things.get(to); if (t && t.obj && t.obj.parent) { const p = V(); return () => t.obj.getWorldPosition(p); } return null;
    }
    const look = (f, to) => { const q = to && aim(f, to); if (!q) return; if (f.p.actor && "lookAt" in f.p.actor) f.p.actor.lookAt = q; else { const p = q(); f.p.look && f.p.look(p.x, p.y, p.z); } come(f, q); };
    /** further round than a neck goes: the body follows, slowly, and no more than it must */
    function come(f, q) {
        const her = f === G.her; if (f.to || f.walks || f.p.flat || !STILL.has(f.posed) || her && (G.walking || f.speed > .05)) return; const p = q(), k = her ? "face" : "h", want = Math.atan2(p.x - f.x, p.z - f.z), d = wrap(want - f[k]); if (Math.hypot(p.x - f.x, p.z - f.z) < .3 || Math.abs(d) < 1.35) return;
        const end = want - Math.sign(d), c = G.camera && G.camera.cam && G.camera.cam.position, off = h => c ? Math.abs(wrap(Math.atan2(c.x - f.x, c.z - f.z) - h)) : 0; if (off(end) > 1.75 && off(end) > off(f[k])) return;      /* (nobody turns their back on us for it) */ if (!her) { f.h = end; return; } const turn = f.turning = {}; G.until(dt => { if (f.turning !== turn || G.walking || f.to) return true; const r = wrap(end - f.face); f.face += r * Math.min(1, dt * 4); return Math.abs(r) < .01; }).catch(() => { });
    }
    const feel = (f, m) => { const a = f && f.p.actor; if (!a || !a.feel) return; a.feel(m); const q = a.face && a.face.mood; if (q && q.squint > .55 && !(m.laughing > .5)) q.squint = .55; /* (glad, but one still sees out of the eyes) */ }, base = id => mix(((table[at] || {}).base || {})[id] || "");
    return {
        /** how a line is said, for whoever moves the faces themselves (play/kit.js) */ mood(s, text) { const r = row(s, text); return r && r[1] || null; },
        scene(s) { at = s; prev = other = null; for (const [id, f] of all()) if (id in ((table[s] || {}).base || {})) feel(f, base(id)); },
        line(s, who, text) {
            if (s !== at) this.scene(s); const f = fig(who), r = row(s, text), do_ = (r && r[3]) || {}, here = (table[s] || {}).base || {}; if (prev !== who) { other = prev; prev = who; }
            const to = r && r[2] || (other && fig(other) ? other : who !== "her" ? "her" : Object.keys(here).find(k => k !== "her" && fig(k)));
            for (const [id, g] of all()) { if (g === f) continue; const o = do_[id]; if (o !== undefined) { const [m, l] = o.split(">"); feel(g, m.trim() ? mix(m) : base(id)); look(g, l ? l.trim() : f && who); } else if (base(id).asleep) feel(g, base(id)); /* (who sleeps doesn't hear it) */ else if (f && (id in here || id === to)) { feel(g, id === to ? add(base(id), { listening: 1 }, .6) : base(id)); look(g, who); } }
            if (f) { feel(f, r && r[1] ? mix(r[1]) : base(who)); look(f, to); }
        },
    };
}
