// features/apartments/flat.js — ONE FLAT from the inside, drawn from the saved choices alone: features/realestate/house.js builds hers (and a viewing) with it, and a page
// without the game's services (Story Mode) builds the same rooms from the same save:
//     const f = herFlat(save3d.f);                                        // { id, decor } — the one she was given, else the first she bought
//     const F = buildFlat(R, { ...f, hour: 21 });     // R = { own(x), add(o), cols: [], spots: {}, data: {} }
//     every frame: F.view.update(dt, camera)        by the clock: F.view.set(hour)
// (models needed first: "homesKit". Her pictures on the walls: features/gallery keeps them under "house:<id>".)
import * as THREE from "three";
import { rooms, W, D } from "../realestate/rooms.js";
import { furnish } from "../realestate/furnish.js";
import { parse, isApt } from "./data.js";
import { buildView, buildWindow } from "./view.js";
import { heightOf } from "./model.js";
import { planOf, placesOf, isStuff } from "./stuff.js";
import { Stuff } from "./stand.js";

export const ROOMS_OF = n => (n === 3 ? ["kitchen", "living", "bedroom"] : ["living", "bedroom"]);
/** The big window: a front flat's is nearly the living room's whole wall; in the back the kitchen stands in the same room, so it's the other half. */
export const windowOf = (n, lx) => (n === 3 ? { x: lx - 0.15, y: 1.55, w: 4.3, h: 1.7, panes: 4 } : { x: lx + 1.45, y: 1.58, w: 2.7, h: 1.62, panes: 3 });
const PAPER = "#F6F1E7";

/** The bare rooms of flat `id` (walls, floors, the window and what is in it, the radiator, the house phone) → V (furnish.js) + { view, win, kinds, B, li }. */
export function shell(R, { id, wallM = null, hour = 12, has = {} } = {}) {
    const a = parse(id) || { floor: 2, unit: 1, front: true, letter: "A" }, n = a.front ? 3 : 2, kinds = ROOMS_OF(n), li = kinds.indexOf("living"), bz = -D / 2, own = x => { R.own(x); return x; };
    const wm = wallM || own(new THREE.MeshStandardMaterial({ color: PAPER, roughness: 0.9 })); wm.color.set(PAPER);
    const lx = (li - (n - 1) / 2) * W, win = windowOf(n, lx), B = rooms(R, n, { floors: n === 3 ? ["#D9D6CE", "#A8764A", "#B58457"] : ["#A8764A", "#B58457"], walls: n === 3 ? [PAPER, PAPER, wm] : [PAPER, wm], door: li, doorDx: 1.3, hole: Object.assign({ room: li }, win) });
    const V = { B, kinds, li, cx: B.cx, lx, bx: B.cx[n - 1], bz, wallM: wm, wallC: PAPER, cache: {}, win, apt: a, kx: n === 3 ? B.cx[0] : lx - 1.4, couchX: n === 3 ? lx - 0.6 : lx + 1.0, plan: planOf(id, has) };
    R.add(V.pane = buildWindow(own, Object.assign({ z: bz }, win))); V.view = buildView(own, { x: win.x, y: win.y, z: bz - 0.07, w: win.w, h: win.h, floor: a.floor, front: a.front, unit: a.unit, ground: heightOf(a.floor) }); V.view.set(hour); R.add(V.view.g);
    // steam heat under the window; the house phone by the door
    const rx = win.x + win.w / 2 - 0.75; for (let k = 0; k < 9; k++) B.box(0.09, 0.5, 0.13, "#E9E5DA", rx - 0.5 + k * 0.125, 0.31, bz + 0.13); B.box(1.2, 0.05, 0.05, "#E9E5DA", rx, 0.1, bz + 0.13); B.box(0.05, 0.62, 0.05, "#C9C4B8", rx + 0.62, 0.31, bz + 0.13);
    for (const q of V.plan.kitchen) { const o = B.put(q.name, q.x, q.z, Math.PI / 2, q.w, q.d); if (q.name === "Stove") V.stove = { o, x: q.x, z: q.z }; } V.fridge = { x: V.plan.X0 + 1.45, z: -1.9 };
    return V;
}
export const INSIDE = ["bed", "lamp", "art", "shelf", "rug", "wallpaper", "couch"];
/** What stands in it (stand.js): what she chose, what she brought home (got), what came with the keys, if she hasn't moved in (in); everything where she put it (at). → Stuff; what she brought home comes when it's loaded: await T.came */
export function fill(R, V, { decor = {}, got = [], at = {}, moved = false, bare = true, ok = () => true } = {}) {
    const T = V.stuff = new Stuff({ own: x => { R.own(x); return x; }, add: o => R.add(o), plan: V.plan, shadow: false, onFoot: true }); if (bare) T.bare(!moved); for (const s of INSIDE) if (decor && decor[s]) { if (s === "wallpaper") furnish(R, V, s, decor[s]); else T.choose(s, decor[s]); }
    T.came = got.length ? T.bring(got, ok).then(async () => { if (ok()) { T.settle(at, true); await T.soon; if (!ok()) return; T.settle(at); if (V.onStuff) V.onStuff(); if (got.includes("myroom")) await potOn(R, V, ok); } }).catch(e => console.error("[apartments] her things", e)) : null; T.settle(at, true); if (!T.came) T.came = T.soon ? T.soon.then(() => { if (ok()) { T.settle(at); if (V.onStuff) V.onStuff(); } }) : Promise.resolve(); return T;
}
/** She has eaten her first supper here: the pot on the stove is Ima's, not the one that came with the kitchen */
async function potOn(R, V, ok) { const P = await import("./pieces.js"), S = V.stove; if (!ok() || !S || !S.o) return; const own = x => { R.own(x); return x; }, p = P.imaPot(own); P.noPot(S.o, own); p.position.set(S.x, 0.93, S.z); R.add(p); }
/** The whole flat with what she chose for it: decor = { slot: option } as the save has it; got, at, moved: herFlat() has them. */
export function buildFlat(R, { id, decor = {}, hour = 12, got, at, moved } = {}) { const V = shell(R, { id, hour }); fill(R, V, { decor, got, at, moved }); return V; }
/** Her flat in a save (`save3d.f`, every feature's part of it): the one she was given, else the first she bought → { id, apt, decor, gift } | null. */
export function herFlat(f) { const S = f && f.realestate, L = Object.entries((S && S.owned) || {}).filter(([id, h]) => h && isApt(id)).sort((a, b) => !!b[1].gift - !!a[1].gift || (a[1].since || 0) - (b[1].since || 0)); if (!L.length) return null; const id = L[0][0]; return { id, apt: parse(id), decor: (S.decor && S.decor[id]) || {}, gift: !!L[0][1].gift, ...stuffOf(S, id) }; }
/** The apartment her things stand in: one place only, where she put them last, else the first she has. */
export function stuffHome(S) { const X = (S && S.stuff) || {}, own = (S && S.owned) || {}; return X.home && own[X.home] ? X.home : Object.keys(own).filter(k => isApt(k) && own[k]).sort((a, b) => !!own[b].gift - !!own[a].gift || (own[a].since || 0) - (own[b].since || 0))[0]; }
/** Her things in this apartment: { got, at, moved }. */
export function stuffOf(S, id) { const X = (S && S.stuff) || {}, home = stuffHome(S); return { got: id === home && Array.isArray(X.got) ? X.got.filter(isStuff) : [], at: placesOf(X.at && X.at[id]), moved: !!(X.in && X.in[id]) }; }
const HI = ["There's Ocean Parkway. There's a bench. There's a man asleep on the bench. I know everything now.", "The cars look like candy. Honking candy.", "That line at the end is the ocean. I live somewhere with an ocean at the end of it."],
    MID = ["Roofs. Water tanks. Somebody's laundry. I could watch this for an hour. I think I did.", "I can see the tops of the trees. The squirrels look surprised."],
    LOW = ["I can see right into the trees. A squirrel can see right into me.", "The sidewalk's so close I can hear what people think of the bus."], YARD = ["The yard. Eleven clotheslines and one very big pair of pants.", "Somebody's grilling on a fire escape. I'm not going to say anything. I'm going to smell it."];
export const gazeLine = a => { const L = !a.front && a.floor < 11 ? YARD : a.floor >= 10 ? HI : a.floor >= 5 ? MID : LOW; return L[Math.floor(Math.random() * L.length)]; };
/** ✋ the window: the lens goes to the glass and stays there while she says something: out over the roofs, down at the street as far below as it is, and up again. */
export async function gaze(rt, V) {
    const w = V.win, c = rt.set.camera, fov = c.fov, down = Math.min(0.85, Math.atan2(heightOf(V.apt.floor), V.apt.front ? 30 : 16)); let t = 0; const L = rt.lulu.obj; L.visible = false;
    const S = x => { const k = Math.max(0, Math.min(1, x)); return k * k * (3 - 2 * k); };
    rt.camFn = (r, dt) => {
        t += dt; const up = innerWidth < innerHeight, f = up ? 72 : 56, dip = S((t - 1.3) / 2.2) - S((t - 5.2) / 2.6), a = 0.1 + (down - 0.1) * dip, x = w.x + Math.sin(t * 0.16) * 0.3, q = Math.sin(t * 0.16) * 0.12; if (c.fov !== f) { c.fov = f; c.updateProjectionMatrix(); }
        c.position.set(x, w.y + 0.2, V.bz + 0.5); c.lookAt(x + Math.sin(q) * 5, c.position.y - Math.sin(a) * 5, c.position.z - Math.cos(a) * 5); return true;
    };
    try { await rt.say("Lulu", gazeLine(V.apt), { emoji: "🪟" }); } finally { rt.camFn = null; c.fov = fov; c.updateProjectionMatrix(); L.visible = true; }
}
