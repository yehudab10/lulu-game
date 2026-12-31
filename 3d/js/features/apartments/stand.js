// features/apartments/stand.js — WHAT STANDS IN HER APARTMENT, BUILT: what she chose (features/decor), what she brought home from the sidewalk (pieces.js), what came with the keys; each of them once,
// on its own feet at 0, 0, 0, and where it goes (stuff.js). The regular game puts them into the room (house.js); Story Mode's still picture takes the same things and lets one push them about.
//     const T = new Stuff({ own, add, plan, wear(slot) });      T.choose("bed", "canopy")   T.bare(true)   await T.bring(["velvet", …])   T.settle(at)      T.items: Map key → { key, how, kind, hx, hz, h, y, obj, piece, at }
//     every frame: T.tick(t, dt)        when the room goes: T.free()
import * as THREE from "three";
import { kit, movingBoxes } from "../realestate/rooms.js";
import { slotById, optOf } from "../decor/data.js";
import { buildOption, couchCover, disposeObj, animate, Kit } from "../decor/props.js";
import { STUFF, MORE, ORDER, BARE, CHOSEN, arrange, lettingBy, sides } from "./stuff.js";
const RAD = Math.PI / 180, V = THREE.Vector3, PIECE = { ...STUFF, ...MORE };
/** On its own feet at 0, 0, 0 (on a wall: its back there, its middle at 0; hanging: its middle at 0). → a group with its box */
function stand(o, how) { const g = new THREE.Group(); g.add(o); o.updateMatrixWorld(true); const b = new THREE.Box3().setFromObject(o), c = b.getCenter(new V()), at = how === "wall" ? new V(c.x, c.y, b.min.z) : how === "hang" ? c.clone() : new V(c.x, Math.min(b.min.y, 0.02), c.z); o.position.sub(at); b.translate(at.clone().negate()); g.userData.box = b; g.userData.was = at; return g; }
const boxes = (n, seed) => { const g = new THREE.Group(), put = (w, h, d, c, x, y, z) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshStandardMaterial({ color: c, roughness: 0.9 })); m.userData.ownGeometry = m.userData.ownMaterial = true; m.position.set(x, y, z); g.add(m); return m; }; movingBoxes({ box: put, col() { } }, 0, 0, n, seed); return g; };
/** What some of decor's small things stand on, in a place of her own. */
const table = () => { const k = new Kit(); k.box(0.46, 0.03, 0.40, "#B98A5E", 0, 0.515, 0); k.box(0.40, 0.16, 0.34, "#C99B6E", 0, 0.42, 0); k.ball(0.014, "#E8C15A", 0, 0.42, 0.18, { m: "shiny" }); for (const x of [-1, 1]) for (const z of [-1, 1]) k.cyl(0.016, 0.012, 0.36, "#B98A5E", x * 0.18, 0.18, z * 0.15); return k.build("Table", { shadow: true }); };
const rack = () => { const k = new Kit(); for (const x of [-1, 1]) k.box(0.03, 1.46, 0.30, "#B98A5E", x * 0.45, 0.73, 0); for (const y of [0.05, 0.55, 1.02, 1.45]) k.box(0.90, 0.03, 0.30, "#C99B6E", 0, y, 0); k.box(0.90, 1.42, 0.012, "#A97C52", 0, 0.73, -0.144); return k.build("Rack", { shadow: true }); };

const KEPT = new Map(), same = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, { ...v }]));
export class Stuff {
    constructor({ own = x => x, add, plan, shadow = true, onFoot = false }) { Object.assign(this, { own, add, plan, shadow, onFoot }); this.thin = new Set(); this.items = new Map(); this.kept = {}; this.places = {}; this.got = []; }
    put(it) { const was = this.items.get(it.key); if (was && was !== it) was.obj.visible = false; this.items.set(it.key, it); if (!it.obj.parent) this.add(it.obj); it.obj.visible = true; if (this.shadow && !it.dressed) { it.dressed = true; it.obj.traverse(m => { if (m.isMesh) { if (it.how !== "flat" && !(m.material.transparent && m.material.opacity < 0.9)) m.castShadow = true; m.receiveShadow = true; } }); } return it; }
    drop(key) { const it = this.items.get(key); if (it) { it.obj.visible = false; this.items.delete(key); } }
    /** decor's choice for a spot; null: nothing (a bed: the mattress on the floor, as long as she has no other) */
    choose(slot, opt) {
        const k = slot + ":" + (opt || ""); this.chosen = Object.assign({}, this.chosen, { [slot]: opt || null }); if (slot === "bed" && !opt && !this.first && this.got.includes("brass")) { this.drop("bed"); return null; } let it = this.kept[k]; if (it === undefined) it = this.kept[k] = this.make(slot, opt); if (it) this.put(it); else this.drop(slot); return it;
    }
    make(slot, opt) {
        const C = CHOSEN[slot], sl = slotById(slot), o = opt && optOf(sl, opt), P = this.plan; if (!C) return null; let m = null, at = null, how = slot === "art" ? "wall" : slot === "rug" ? "flat" : "floor";
        if (slot === "couch") { const c = (o && o.couch) || null; if (!c) return null; m = new THREE.Group(); const q = kit("Couch"), M = {}; q.traverse(x => { const n = x.isMesh && x.material && x.material.name, to = n === "Fabric" ? c.fab : n === "Cushion" ? c.cush : null; if (to) { x.material = M[n] || (M[n] = this.own(x.material.clone())); x.material.color.set(to); } }); m.add(q); if (c.cover) { const z = new Kit(); couchCover(z, 0, 0); m.add(z.build("CouchCover")); } at = [1, P.n === 3 ? -0.6 : 1.0, -2.05, 0]; }
        else if (!o) { if (slot !== "bed") return null; m = new THREE.Group(); const b = (w, h, d, c, x, y, z) => { const q = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshStandardMaterial({ color: c, roughness: 0.9 })); q.userData.ownGeometry = q.userData.ownMaterial = true; q.position.set(x, y, z); m.add(q); }; b(1.1, 0.22, 2.0, "#ECEFF1", -1.7, 0.11, -1.75); b(0.6, 0.12, 0.34, "#F8BBD0", -1.7, 0.28, -2.45); }
        else {
            m = buildOption("inside", slot, opt); if (!m) return null; const b = new THREE.Box3().setFromObject(m), g = new THREE.Group(); if (slot === "lamp") { if (b.min.y > 1.9) how = "hang"; else if (b.min.y > 1.2) how = "wall"; else if (b.min.y > 0.4) { const t = table(); t.position.set((b.min.x + b.max.x) / 2, 0, (b.min.z + b.max.z) / 2); g.add(m, t); } }
            if (slot === "shelf") { const t = rack(); t.position.set(2.35, 0, -2.56); g.add(m, t); } if (g.children.length) { g.userData.lit = m; m = g; }
        }
        const g = stand(m, how), b = g.userData.box, w = g.userData.was; if (!at) at = how === "wall" ? [2, 3.03, slot === "art" ? -0.7 : -1.6, -90] : [2, w.x, w.z, 0]; if (how === "floor" && slot !== "couch") at[2] = Math.max(at[2], -2.8 + (b.max.z - b.min.z) / 2 + 0.02);
        return { key: slot, how, kind: C.kind === "lamp" && how === "wall" ? "art" : C.kind, m: C.m, mu: C.mu, hx: Math.max(0.12, (b.max.x - b.min.x) / 2), hz: Math.max(0.12, (b.max.z - b.min.z) / 2), hy: (b.max.y - b.min.y) / 2, h: b.max.y, y: how === "floor" || how === "flat" ? 0 : w.y, obj: g, at, slot, opt, lit: slot === "lamp" };
    }
    /** what came with the keys. on: she hasn't moved in yet */
    bare(on) {
        this.first = !!on; const make = { boxes: () => boxes(3, 2), boxes2: () => boxes(2, 5), bean: () => kit("BeanBag"), floor: () => kit("FloorLamp"), mat: () => kit("Rug") };
        for (const [k, B] of Object.entries(BARE)) if (on || !B.once) { if (!this.kept[k]) this.kept[k] = Object.assign({ key: k, y: 0 }, B, { obj: stand(make[k](), B.how) }); this.put(this.kept[k]); } else this.drop(k); if (!(this.chosen && this.chosen.bed)) this.choose("bed", null);
    }
    /** what she brought home. Its places are held for it at once; what it looks like comes when it's loaded */
    async bring(keys, ok = () => true) {
        this.got = [...ORDER, ...Object.keys(MORE)].filter(k => keys.includes(k)); if (!this.got.length) return; if (!(this.chosen && this.chosen.bed)) this.choose("bed", null); const P = await import("./pieces.js"); await P.readyPieces(this.got); if (!ok()) return;
        for (const k of this.got) if (!this.items.has(k)) { const p = P.makePiece(k), S = PIECE[k], g = new THREE.Group(); g.add(p.obj); const h = S.how; g.userData.box = h === "wall" ? new THREE.Box3(new V(-S.hx, -S.hy, 0), new V(S.hx, S.hy, 0.16)) : h === "hang" ? new THREE.Box3(new V(-S.hx, -S.hx, -S.hz), new V(S.hx, S.hx, S.hz)) : new THREE.Box3(new V(-S.hx, 0, -S.hz), new V(S.hx, S.h, S.hz)); this.put(Object.assign({ key: k, y: 0 }, S, { obj: g, piece: p })); }
    }
    /** Everything where it belongs: at: what's saved. → { key: { x, z, ry, y } }      slowly: nobody is to stand still over it (a very full home on a weak phone): then it all stands for a moment as it does in the story, and this.soon is a promise: settle(at) once more, and it's there at once */
    settle(at = this.saved || {}, slowly = false) {
        this.saved = at; this.soon = null; const L = [...this.items.values()]; for (const k of this.got) if (!this.items.has(k)) L.push(Object.assign({ key: k }, PIECE[k])); const l = L.map(({ key, how, hx, hz, hy, h, y, at }) => ({ key, how, hx, hz, hy, h, y: y || 0, at })).sort((a, b) => (a.key < b.key ? -1 : 1)), key = JSON.stringify([this.plan.id, this.plan.fixed.map(q => q.k), this.onFoot, l, at]);
        // (as long as nothing has moved, it's only worked out once)
        let was = KEPT.get(key); if (!was) {
            const left = arrange(this.plan, l, at), keep = q => { KEPT.set(key, was = { left, places: same(q.places), thin: q.thin, way: q.way }); if (KEPT.size > 3) KEPT.delete(KEPT.keys().next().value); }, none = new Set(); was = { left, places: left, thin: none, way: null };
            if (!this.onFoot) keep(was); else { const G = lettingBy(this.plan, l, left, (places, thin) => this.cols(l, places, thin)), go = ms => { for (const t = performance.now(); ;) { const q = G.next(); if (q.done) { keep(q.value); return true; } if (performance.now() - t > ms) return false; } }; if (!go(slowly ? 8 : 1e9)) this.soon = (async () => { do await new Promise(r => setTimeout(r)); while (!go(8)); })(); }
        }
        // (on foot, in the regular game: what she has pushed into a doorway in the story, or across the way to her bed, lets her by. Only there: in the story it stays where it is. left: where everything stands in the story · thin: what found no spot, she walks through it)
        this.left = was.left; this.places = same(was.places); this.thin = new Set(was.thin); this.way = was.way;
        const P = this.places;
        for (const it of this.items.values()) { const p = P[it.key], o = it.obj; o.position.set(p.x, it.how === "wall" || it.how === "hang" ? p.y : 0, p.z); o.rotation.set(0, p.ry * RAD, 0); if (it.how === "wall") o.rotateZ((p.tilt || 0) * RAD); if (it.how === "flat") o.position.y = 0.004 + 0.003 * (it.key === "carpet"); } return P;
    }
    /** For whoever walks about in there: boxes that lie along the walls (a thing that stands askew: a few small ones). */
    cols(list = this.items.values(), places = this.places, thin = this.thin) {
        const out = []; for (const it of list) { if (it.how !== "floor" || it.h < 0.2 || thin.has(it.key)) continue; const p = places[it.key]; if (!p) continue; const a = p.ry * RAD, c = Math.cos(a), s = Math.sin(a), sq = Math.abs(Math.sin(2 * a)) < 0.12, n = sq ? 1 : Math.max(1, Math.round(Math.max(it.hx, it.hz) / Math.min(it.hx, it.hz))), wide = it.hx >= it.hz;
            for (let i = 0; i < n; i++) { const k = ((i + 0.5) / n * 2 - 1), u = wide ? k * it.hx : 0, v = wide ? 0 : k * it.hz, hx = (wide ? it.hx / n : it.hx), hz = (wide ? it.hz : it.hz / n), f = sq ? 1 : 0.86, x = p.x + u * c + v * s, z = p.z - u * s + v * c, w = (Math.abs(c) * hx + Math.abs(s) * hz) * f, d = (Math.abs(s) * hx + Math.abs(c) * hz) * f; out.push({ id: "stuff:" + it.key + (n > 1 ? i : ""), key: it.key, stuff: true, x0: x - w, x1: x + w, z0: z - d, z1: z + d, on: true }); } } return out;
    }
    /** What she sleeps in, where its foot end is and which way it's turned (its head: away from there). null: nowhere */
    bed() { const k = ["brass", "bed"].find(k => this.items.has(k)), p = k && this.places[k]; if (!p) return null; const it = this.items.get(k), a = p.ry * RAD, d = it.hz - 0.1; return { key: k, x: p.x + d * Math.sin(a), foot: p.z + d * Math.cos(a), ry: a, top: 0.62 }; }
    /** Where one stands in front of a thing (beside: next to it, if there's room), and in the regular game: where she gets to. */
    front(key, far = 0.55, beside = false) {
        const it = this.items.get(key), p = this.places[key]; if (!it || !p) return null; const L = sides(this.plan, it, p, far, beside); let q = null; if (this.way) for (const r of [0.35, 0.55, 0.85]) q = q || L.find(([x, z]) => this.way.at(x, z, r)); q = q || L[0];
        return q ? { x: q[0], z: q[1], look: [p.x, it.how === "floor" ? Math.min(1, it.h / 2) : p.y || 0.1, p.z] } : { x: p.x, z: 0.6, look: [p.x, 0.6, p.z] };
    }
    tick(t, dt, o = {}) { for (const it of this.items.values()) { if (it.piece) it.piece.tick(t, dt, o[it.key] || {}); else if (it.lit) animate(it.obj.children[0], t, dt); } }
    free() { for (const it of new Set([...this.items.values(), ...Object.values(this.kept)])) if (it) { if (it.piece) it.piece.free(); disposeObj(it.obj); } this.items.clear(); this.kept = {}; }
}
