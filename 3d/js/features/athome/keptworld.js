// features/athome/keptworld.js — WHAT HER ROOM STANDS IN (7.9 B, lastkept.js; docs/next/home/cold.md): the small house round it, at the edge of the big table, the big room round that, with the evening in its window; and Lulu in front of it, in slippers, her cheek in her hand.
// As in 5.7 (smallstreet.js) nothing's ever swapped: her room is as large as always, and all the rest is K times as large and stands there from the beginning.
//     const W = keptworld(S)     W.v(x, y, z): a place in the big room, in her room's meters · W.L: Lulu (pose cheek | reach | eats), W.sees(point | null) · W.H: the small house (H.enter(k): the lobby's door, its foot stays shut) · W.tip(x, y, z, …): her hand alone, close up · W.glows(k): the light out of the last room of her hall, on her face · W.show(on) · W.update(dt) · W.free()
import * as THREE from "three";
import { gfx } from "../../core/quality.js";
import * as PP from "../fivemin/people.js";
import { Bag } from "../fivemin/guests.js";
import { thing } from "../fivemin/platz.js";
import { hand, REST } from "../fivemin/upstairs.js";
import { smallhouse, K } from "./smallhouse.js";
import { fullroom, TOP, sat } from "./fullroom.js";
import { bigBoard } from "./board.js";
import { nightTown, SPOTS } from "./nighttown.js";
import { covered } from "./doorstep.js";
import { Hand } from "./hand.js";
import { V3, PI, lerp, soft } from "./stays.js";
const { sin, cos } = Math, V = (...q) => new V3(...q).normalize(), SEAT = 0.46;
/** in the big room's meters, from the middle of the table: where the house stands (its middle), where she sits and how she's turned, her cup, her half a sandwich */
export const AT = { house: [1.10, 0.64], her: [1.62, 0.93], ry: -PI / 2 - 0.42, cup: [1.19, 0.82], bread: [0.99, 0.99] };
export function keptworld(S) {
    const own = S.R.own, set = S.set, low = gfx.tier === "low", n = S.flat.plan.n, H = smallhouse(own, { n, foot: true }), big = new THREE.Group(), B = big.position, [hx, hz] = AT.house; set.add(H.g, big); H.open(1.3);
    big.scale.setScalar(K); B.set(H.mid[0] - hx * K, H.foot - TOP * K, H.mid[1] - hz * K); const v = (x, y, z) => new V3(B.x + x * K, B.y + y * K, B.z + z * K), put = (b, name, to = big) => { const m = b.done(name); own(m.geometry); m.castShadow = m.receiveShadow = false; to.add(m); return m; };
    // the room, the board on the table with its lights on, the evening in the window
    const U = fullroom({ wide: S.wide, people: false, coats: false, door: false, measures: { win: 3.15, half: [-2.9, 5.4] } }); U.dummies(false); for (const q of U.obj.children) if (/^(Chairs|Laid|Slippers|Plates|Forks)$/.test(q.name)) q.visible = false; U.obj.traverse(o => { o.castShadow = o.receiveShadow = false; }); big.add(U.obj); const D = bigBoard({ wide: S.wide, low, house: false }); D.lit(1); U.board.add(D.obj); const T = nightTown({ low, world: K, evening: true }); U.view.add(T.obj); for (const id in SPOTS) T.lit(id, 1); T.key(1, 1); T.quiet(1); /* (from in here nobody out there can be made out) */ T.obj.traverse(o => { if (/^(Looks|Leaf|KeyPost|KeyBulb|DoorOpen|DarkDoor|Car|Folk|Heads|Stars|Ribbon)$/.test(o.name)) o.scale.setScalar(0), o.visible = false; });
    // the step before the small house: a piece of sidewalk, and on it the small pot, covered
    { const [x, z] = AT.house, f = z + 0.062; put(new Bag().box(0.36, 0.004, 0.075, "#b9ae9c", x, TOP + 0.002, f + 0.0375).box(0.030, 0.005, 0.044, "#7C2430", x, TOP + 0.0025, f + 0.022).cyl(0.0012, 0.0016, 0.050, "#2E3236", x - 0.075, TOP + 0.029, f + 0.055).ball(0.0042, 0.0042, 0.0042, "#ffe6a8", x - 0.075, TOP + 0.056, f + 0.055, 10), "Step"); const p = covered(); own(p.geometry); p.castShadow = false; p.scale.setScalar(1.9 / K); p.position.set(x + 0.021, TOP + 0.004, f + 0.036); big.add(p); }
    // her cup, one; and half a sandwich in its paper
    const [cx, cz] = AT.cup; put(new Bag().cyl(0.036, 0.028, 0.086, "#4f8f7a", cx, TOP + 0.043, cz, 0, 0, 0, 18).cyl(0.031, 0.031, 0.002, "#7a4a2c", cx, TOP + 0.0868, cz, 0, 0, 0, 16).add(new THREE.TorusGeometry(0.021, 0.005, 6, 14), "#4f8f7a", cx + 0.043, TOP + 0.044, cz), "Cup");
    const bread = new THREE.Group(), half = thing("lunch"), paper = put(new Bag().box(0.17, 0.003, 0.15, "#f2ead8", 0, 0.002, 0, 0.04, 0.3, 0).box(0.15, 0.003, 0.05, "#e9dfc8", 0.01, 0.006, -0.075, 0.5, 0.3, 0), "Paper", bread); bread.add(half); half.position.y = 0.012; /* and folded over it, until she opens it */ const flaps = [-1, 1].map(s => { const e = new THREE.Group(); e.position.set(s * 0.075, 0.006, 0); bread.add(e); put(new Bag().box(0.118, 0.003, 0.135, s > 0 ? "#f7f0e0" : "#ece2cc", -s * 0.059, 0, 0), "Flap", e); e.userData.s = s; return e; }), opens = k_ => { for (const e of flaps) e.rotation.z = -e.userData.s * lerp(0.86, PI - 0.06, soft(k_)); }; opens(0); bread.position.set(AT.bread[0], TOP, AT.bread[1]); big.add(bread); void paper;
    // ── she, on a chair
    const L = PP.lulu({}), k = L.obj.scale.y, h = L.at0.head, base = { neck: [0.02, 0, 0], ...sat(k, L, SEAT), L: REST(k, 1) }, G = new THREE.Group(), P = L.def.poses, both = f => ({ L: f(1), R: f(-1) }); L.wear({ bag: false, shades: false });
    L.def = { ...L.def, poses: { ...P, back: { ...base, turn: [0, 0.10, 0], spine: [-0.20, 0.04, 0], chest: [-0.10, 0.06, 0], head: [0.16, 0.16, 0], R: REST(k, -1) }, cheek: { ...base, turn: [0, 0.10, 0], spine: [0.16, 0.06, 0], chest: [0.16, 0.10, 0], head: [-0.02, 0.22, 0.14], R: REST(k, -1), L: { in: "head", h: [0.215, h.y + 0.07, h.z + 0.245], e: [0.5, -1, 0.3], f: [0.05, 0.96, -0.20], p: [-0.80, 0.10, -0.50], g: 0.50 } }, listens: { ...base, spine: [0.04, 0, 0], chest: [0.04, 0.06, 0], head: [-0.06, 0.20, 0], R: REST(k, -1) },
        /* (something's different: she looks up, where the lens is) */ up: { ...base, spine: [-0.02, 0, 0], chest: [-0.02, 0.10, 0], head: [-0.34, 0.46, 0], ...both(g => hand(k, g, [0.065, 0.98, 0.27], [1, -0.8, -0.2], [-0.45, 0.62, 0.10], [-0.75, 0.1, -0.5], { g: 0.42, th: 0.55 })) },
        eats: { ...base, spine: [0.10, 0, 0], chest: [0.10, 0.10, 0], head: [0, 0.20, 0], ...both(g => hand(k, g, [0.065, 0.98, 0.27], [1, -0.8, -0.2], [-0.45, 0.62, 0.10], [-0.75, 0.1, -0.5], { g: 0.42, th: 0.55 })), live(Q) { const e = bite; for (const g of "LR") { Q[g].h = [Q[g].h[0], Q[g].h[1] + 0.075 * e, Q[g].h[2] + 0.01 * e]; } Q.head[0] += 0.10 * e; } } } }; let bite = 0;
    L.pose("cheek", 0); G.add(L.obj); G.position.set(AT.her[0], 0, AT.her[1]); G.rotation.y = AT.ry; big.add(G); { const b = new Bag(), bit = (a, d, y, w, h_, t, c) => b.box(w, h_, t, c, a, y, d); bit(0, 0, SEAT - 0.02, 0.44, 0.04, 0.42, "#a8743f"); for (const y of [0.70, 0.90]) bit(0, -0.20, y, 0.44, 0.07, 0.03, "#a8743f"); for (const a of [-0.19, 0.19]) { bit(a, 0.18, SEAT / 2, 0.036, SEAT, 0.036, "#8a5a30"); bit(a, -0.20, 0.47, 0.036, 0.94, 0.036, "#8a5a30"); } put(b, "HerChair", G); }
    // ── light: one lamp over the table, and what comes out of the small house. (They're there from the beginning, at nothing: one lamp more or less, and the graphics card has to build everything anew)
    const lamp = new THREE.PointLight("#FFCB8A", 0, 4.2 * K, 1.2), gold = new THREE.PointLight("#FFC060", 0, 1.3 * K, 1.2); lamp.position.copy(v(0.75, 1.62, 1.55)); gold.position.copy(v(hx + 0.10, TOP + 0.34, hz + 0.20)); const hers = new THREE.PointLight("#FFB765", 0, 5.2 * K, 1.2); set.add(lamp, gold, hers);
    const N = new Hand({ size: K, sleeve: 1.2 * K, thin: 0.9 }); set.add(N.g); N.g.visible = false; let on = false, near = false, g = 0, skin = null;
    const W = {
        v, H, U, T, L, G, big, bread, half, N, lamp,
        /** near: only a hand is to be seen of her, the other picture's close to the house */
        show(a, close = false) { on = a; near = close; big.visible = a; G.visible = !close; lamp.intensity = a ? 900 : 0; W.glows(g); return W; },
        glows(k_) { g = k_; gold.intensity = on ? 30 + 330 * k_ : 0; return W; },
        /** the light in HER room: k 0 as it is … 1 somebody's pushed a lamp up to her. From behind the lens, and from above: one never sees what */
        nearer(k_) { const e = soft(k_); hers.position.copy(v(lerp(-0.9, 0.95, e), lerp(3.0, 2.10, e), lerp(3.9, 1.72, e))); hers.intensity = on ? 4800 * e : 0; return W; },
        /** her chair, so far from the table (sideways: then there's nobody in the picture while the lens goes past) */
        away(k_) { G.position.set(AT.her[0] + 0.85 * k_, 0, AT.her[1] + 0.22 * k_); return W; },
        sees(p) { L.look(p ? G.worldToLocal(p.clone()) : null); return W; }, bites(k_) { bite = soft(k_); }, unwraps(k_) { opens(k_); return W; },
        /** (right beside a lamp her skin would be nothing but white) */
        shades(k_) { if (!skin) { skin = new Map(); N.g.traverse(o => { for (const m of [o.material].flat()) if (m && m.color) skin.set(m, m.color.clone()); }); } for (const [m, c] of skin) m.color.copy(c).multiplyScalar(k_); },
        tip(p, f = V(-0.55, -0.55, -0.62), palm = V(-0.30, -0.80, 0.45), fore = V(0.62, 0.42, 0.66), up = V(0.70, 0.30, 0.64), dt = 1 / 30) { N.g.visible = !!p; if (p) N.put(p, f, palm, fore, up, dt); return W; },
        /** in from the right, lying level: into the room at the end of the hall, over their heads */
        pokes(p) { W.shades(0.42); N.size = 0.52 * K; W.tip(p, V(-0.74, -0.46, -0.49), V(-0.38, -0.74, 0.55), V(0.72, 0.40, 0.57), V(0.74, 0.34, 0.58)); N.size = K; return W; },
        /** at the small door: low, from the right and the front */
        touches(p) { W.shades(1); return W.tip(p, V(-0.66, -0.38, -0.64), V(-0.45, -0.60, 0.66), V(0.72, 0.36, 0.60), V(0.74, 0.30, 0.60)); },
        update(dt) { if (!on) return; if (!near) { L.update(dt, { sit: true }); T.size(innerHeight * Math.min(2, globalThis.devicePixelRatio || 1)); } T.update(dt); D.update(dt); U.update(dt); },
        free() { W.shades(1); N.free(); T.dispose(); D.dispose(); U.dispose(); if (L.free) L.free(); },
    };
    void cos; void sin; W.show(false); return W;
}
