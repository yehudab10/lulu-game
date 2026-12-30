// features/fivemin/neighbors.js — MIDWOOD'S PEOPLE IN STORY MODE, one function per person: the figures are people.js's (and street.js's); here is what only these scenes ask of them.
import * as THREE from "three";
import * as PP from "./people.js";

/** Lulu (people.js, lulu.js), in what the player wears. `.reachOut()` puts a palm where `.hand` says from the next picture on (both hands, also in a car that moves);
 *  `.telephone(on)`: at her ear, standing or sitting; `.barefoot(on)`: no shoes, her feet are what her tights are; `.glasses(on)`: the sunglasses in her hair. */
export const luluReady = () => PP.ready("lulu", "ima", "dina");
const HERE = new THREE.Vector3();
/** `.hand = { x, y, z, w, left }; .reachOut()`: from the next picture on the palm is there (kept in her own metres, so it also holds in a car that moves). Both hands. */
function palms(p) {
    const up = p.update.bind(p), held = {}; p.reachOut = () => { const h = p.hand; if (!h) return; p.obj.updateWorldMatrix(true, false); held[h.left ? "L" : "R"] = { at: p.obj.worldToLocal(new THREE.Vector3(h.x, h.y, h.z)), w: h.w }; };
    p.update = (dt, o) => { p.obj.updateWorldMatrix(true, false); p.hand = p.hand2 = null; for (const k of ["L", "R"]) if (held[k]) { const q = p.obj.localToWorld(HERE.copy(held[k].at)), h = { x: q.x, y: q.y, z: q.z, w: held[k].w, left: k === "L" }; if (p.hand) p.hand2 = h; else p.hand = h; delete held[k]; } up(dt, o); p.hand = p.hand2 = null; }; return p;
}
export function lulu() {
    const L = palms(PP.lulu()), up = L.update.bind(L); let mood = "calm", socks = false, tel = false; L.obj.rotation.order = "YXZ"; if (!L.def.acts.shoe) L.def.acts = { ...L.def.acts, shoe: { pose: "breath", secs: 1.7, in: 0.3 } };
    L.update = (dt, o = {}) => {
        const m = o.mood || "calm"; if (m !== mood) L.feel(mood = m); if (tel && !L.act_ && L.cur.name !== (o.sit ? "phoneSit" : "phone")) L.pose(o.sit ? "phoneSit" : "phone", 0.4);
        const q = { walk: o.walk || 0, talk: !!o.talk, sit: !!o.sit }; if (o.wind !== undefined) q.wind = o.wind; up(dt, q); const pal = L.doll && L.doll.look && L.doll.look.pal, U = L.doll && L.doll.U && L.doll.U.luPal; if (pal && U && (socks || L.sock)) { U.value[6].set(socks ? pal[4] : pal[5]); L.sock = socks; }
    };
    const wear = L.wear.bind(L); let bare = false, had = !!(L.on && L.on.shades); L.wear = w => { if ("shades" in w) { had = w.shades; if (bare) w = { ...w, shades: false }; } return wear(w); };
    /** The sunglasses in her hair: off, on. `.shades`: whether she has any there at all (not with every hair, not under a hat). */
    L.glasses = on => { bare = !on; wear({ shades: on && had }); return L; }; Object.defineProperty(L, "shades", { get: () => had });
    L.def.moods.late = { heavy: 0.42, sad: 0.95, browL: 0.3, browR: 0.3, head: [0.03, 0, 0.05] }; L.def.moods.fed = { smile: 0.42, sad: 0.8, browL: 0.45, browR: 0.45, head: [0.02, 0, 0.07] };          // (dead tired, and it's hot soup)
    L.telephone = on => { if (tel && !on && !L.sitting) L.pose("stand", 0.5); tel = on; }; L.barefoot = on => { socks = on; }; L.shoeColor = () => (L.doll && L.doll.look ? L.doll.look.pal[5] : "#E91E63"); return L;
}
/** Behind the wheel of a car that's only standing there for the picture (a copy of the game's: its little driver isn't drawn). */
export function atWheel(L, car) {
    let d = null; car.traverse(o => { if (!d && o.name === "Driver") d = o; }); L.telephone(false); L.obj.scale.setScalar(1); d.visible = true; L.drive({ driver: d });
}
/** Ima, asleep on her arm at the kitchen table. */
export function ima() { return PP.ima().pose("asleep", 0).feel("asleep"); }
/** The street at night: they stand and look up at the light; turned to by Lulu, they look at her (update's look and turn: street.js). */
export const streetReady = () => PP.ready("fraidy", "leibish", "bathrobe", "neighbor");
const wet = (set, p) => { set.own(p.own); return p; };
export const fraidy = set => wet(set, PP.fraidy()), bathrobe = set => wet(set, PP.bathrobe()), leibish = set => wet(set, PP.leibish()), neighbour = (set, i) => wet(set, PP.neighbor(i));
/** What a line does to whoever says it. */
export const GESTURE = { frgo: ["fraidy", "low"], frweather: ["fraidy", "away"], cat: ["bathrobe", "listen"], lookwell: ["leibish", "well"] };
/** Dina, 5: { obj, update }. Whoever builds her a figure of her own changes this. */
export function dina() { return palms(PP.dina()); }
/** Bubbe, at any hour (people.js made her; here are the three things only these scenes ask of her). Needs await bubbeReady(). */
export const bubbeReady = () => PP.ready("bubbe");
export function bubbe(set, o = {}) {
    const b = PP.bubbe(), P0 = b.def.poses; set.own(b.own);
    // The umbrella is in her LEFT hand, on the side where the crate is: the arm out in front of her, the fist round the handle, the pole leaning away from her face. The right one is for the crate and the strap.
    if (!P0.high) {
        const { live, ...U0 } = P0.umbrella, L = { h: [0.330, 1.040, 0.270], e: [1, -0.75, -0.2], f: [0.43, -0.17, 0.88], p: [-0.69, 0.54, 0.45], g: 0.9, th: 0.85 }, R = { h: [-0.040, 0.850, 0.215], e: [-1, -0.7, -0.3], f: [0.60, 0.65, 0.25], p: [0.35, -0.1, -0.95], g: 0.7 }, sway = (S, t) => { S.L.h[0] += 0.010 * Math.sin(t * 2.1); S.L.h[1] += 0.008 * Math.sin(t * 3.7); };
        P0.high = { ...U0, spine: [0.04, 0.10, 0.04], chest: [0.02, 0.08, 0.05], L, R, live: sway }; P0.over = { ...P0.high, L: { ...L, h: [0.300, 1.240, 0.260] }, spine: [-0.03, 0.10, 0.04] }; P0.haul = { ...P0.high, spine: [0.16, 0, 0.02], chest: [0.10, 0, 0.02], L: { ...L, h: [0.330, 1.000, 0.300] }, R: { h: [-0.10, 0.655, 0.38], e: [-1, -0.5, -0.4], f: [-0.20, -0.1, 0.95], p: [0, -0.95, 0], g: 0.35 } };
        P0.tug = { ...P0.over, spine: [0.08, 0.2, 0.02], R: { h: [0.10, 1.02, 0.36], e: [-0.8, -0.9, -0.2], f: [0.1, 0.2, 0.95], p: [-0.95, 0, -0.2], g: 0.95 }, live(S, t) { sway(S, t); const k = Math.max(0, Math.sin(t * 16)); S.R.h[2] -= 0.05 * k; S.hips[2] -= 0.02 * k; } };
        P0.earDish = { ...P0.ear, R: { h: [-0.095, 0.680, 0.330], e: [-1, -0.6, -0.4], f: [0.75, 0.05, 0.65], p: [0.1, 0.98, 0], g: 0.12 }, bag: [0.01, 0.725, 0.355] };
    }
    if (o.night) b.outside(true); return b;
}
/** Mirel, straight out of the rain: { obj, update }. "spoon": at a table, one hand for the soup, the other one stays on the bag. */
export const mirelReady = () => PP.ready("mirel");
export function mirel(set) { const m = wet(set, PP.mirel()).soaked(true), P0 = m.def.poses; if (!P0.spoon) P0.spoon = { ...P0.sit, chest: [0.13, 0, 0], head: [-0.06, 0, 0], R: { h: [-0.13, 0.86, 0.30], e: [-1, -0.5, -0.3], f: [0.45, -0.1, 0.8], p: [0.5, -0.6, -0.3], g: 0.8, th: 0.6 } }; return m; }
/** The sweater Bubbe knitted, on Mirel, under her coat: what one sees of it is the collar and the ends of the sleeves. (Every ninth stitch…) */
export function knit(m, color = "#5f8f7a") {
    if (m.knitted) return m; const rib = (r0, r1, h, n) => { const g = new THREE.CylinderGeometry(r0, r1, h, n * 2, 3, true), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const k = i % (n * 2 + 1) % 2 ? 1 : 0.93; p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); } g.computeVertexNormals(); return new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color, roughness: 1, side: THREE.DoubleSide, flatShading: true })); };
    const c = rib(0.082, 0.098, 0.075, 22); c.position.set(0, 0.012, 0.004); m.B.neck.add(c); for (const s of ["L", "R"]) { const g = s === "L" ? 1 : -1, q = rib(0.034, 0.038, 0.05, 11), a = 40 * Math.PI / 180; q.position.set(g * Math.sin(a) * -0.004, Math.cos(a) * 0.004, 0); q.rotation.z = g * a; m.B["hand" + s].add(q); } m.knitted = true; const all = [c]; for (const s of ["L", "R"]) all.push(m.B["hand" + s].children[m.B["hand" + s].children.length - 1]); const wear = m.wear; m.wear = o => { const r = wear(o); for (const q of all) q.visible = !!(m.on && m.on.coat) || !(m.info.parts.sweater); return r; };          /* (without her coat she has all of it on, and these two stay out of the way) */ m.obj.traverse(o => { if (o.isMesh) o.castShadow = true; }); return m;
}
