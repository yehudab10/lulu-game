// features/fivemin/ahead.js — WHILE THE FIRST PAGE STANDS THERE, WHAT SHE'LL GET IS GOT READY (ci/story-first): the one beat her button leads to, no other. Its files come, quietly; then
// one of each kind of thing it's drawn with has its shader built and is drawn once where nobody sees it, a little a frame (core/ahead.js). Whoever presses sooner waits for nothing: what isn't
// there is made behind the curtain, as for every other scene (core/curtain.js).
//   soon(who)     who() → that beat's `from` (index.js › hers)
//   A place with lamps of its own says how many: PLACES[…].lamps (uptown.js, trail.js) · -1: others than points of light, nobody can know its shaders sooner (ch13.js)
//   A day can hand over more than the people: `export function* ahead() { yield [mesh | person, its pictures, shared] }` (day.js). shared: its shape belongs to somebody else
import * as THREE from "three";
import { ctx, on } from "../../core/ctx.js";
import { rehearse, stopAhead, worldView, shadowsOf, shadowDraws, drawAll } from "../../core/ahead.js";
import { things } from "../../core/rehearse.js";
import { keep } from "../../core/kept.js";
import { CURTAIN } from "../../core/curtain.js";
import * as stage from "./stage.js";
import * as day from "./day.js";
import * as PP from "./people.js";
import { skyAndWeather } from "../atmos/index.js";

export const AHEAD = { from: null, loaded: 0, drawn: 0, over: false, WAIT: 900 };
let turn = 0, had = null, left = false; const STAY = new Set();          // (a shader of one's own is found again only as long as somebody has a material with it)
document.addEventListener("webglcontextrestored", () => { had = null; });
const here = mine => mine === turn && ctx.state === "title";
export function soon(who) {
    if (!CURTAIN.on) return; const mine = ++turn; stopAhead("story"); AHEAD.over = false;
    // (she has been away: what was kept for that beat has done its work, and what's over has let its shaders go: core/kept.js › lighten. If it's the same beat again, it's made again)
    if (left) { left = false; had = null; for (const m of STAY) { keep(m, null); m.dispose(); } STAY.clear(); }
    setTimeout(async () => {
        try {
            if (!here(mine) || navigator.onLine === false) return; const f = await who(); if (!here(mine)) return; if (f === had) { AHEAD.over = true; return; } await stage.needs(f, true); AHEAD.from = f; AHEAD.loaded++; if (!here(mine)) return;
            if (!f.set && stage.lampsOf(f) >= 0) rehearse("story", q => act(q, f), "now"); else AHEAD.over = true;          // (a room has lamps of its own, and a shader is made for a number of lamps: that one's are made behind the curtain)
        } catch (e) { /* (then it comes when she presses, and whoever waits for it then hears about it) */ }
    }, AHEAD.WAIT);
}
/** Lulu's clothes come by themselves, a moment after her. */
const dressed = o => { let ok = true; o.traverse(x => { if (x.isMesh && !(x.geometry.attributes.position && x.geometry.attributes.position.count)) ok = false; }); return ok; };
function* both(more) { for (const o of skyAndWeather()) yield [o]; yield* more(); }
function* people() { for (const p of [PP.mirel(), PP.lulu()]) yield [p]; }
function* act(q, f) {
    const n = stage.lampsOf(f), lamps = n ? Array.from({ length: n }, () => new THREE.PointLight("#ffffff", 0)) : undefined, V = worldView(lamps);
    for (const [x, pictures, shared] of both(f.day ? day.ahead : people)) {
        const o = x.obj || x; for (let i = 0; x.obj && !dressed(o) && i < 90; i++) yield "frame"; const L = things([o]);
        yield* q.shaders(L, V); yield* drawAll(q, L, V); AHEAD.drawn += L.length;
        if (x.obj) { yield* shadowsOf(q, L, undefined, undefined, lamps); if (x.free) x.free(); for (const m of L) { if (m.skeleton) m.skeleton.dispose(); if (!m.geometry.userData.kept) m.geometry.dispose(); } continue; } if (o.parent) continue;          // (the sky, the weather: the ones it will use)
        for (const m of L) { if (!shared) m.geometry.dispose(); if (m.isInstancedMesh) m.dispose(); for (const t of [].concat(m.material)) { if (t.isShaderMaterial) STAY.add(keep(t, "ahead")); else if (!t.userData.kept && !/^Merged/.test(t.name)) t.dispose(); } } if (pictures) pictures.dispose();
    }
    // (a lamp of its own over that place: then every shader out there is another one, the street's as well)
    // (on a slow device half of the street hasn't been drawn yet when this begins: so once more, as long as something has come, four times at most)
    if (n) {
        const P = ctx.renderer.properties, seen = new Set(); for (let i = 0; i < 4; i++) { const L = things([ctx.scene]).filter(o => !seen.has(o) && [].concat(o.material).some(m => m && P.get(m).currentProgram)); if (!L.length) break; for (const o of L) seen.add(o); yield* q.shaders(L, V); yield* drawAll(q, L, V); AHEAD.drawn += L.length; yield 30; }
        yield* shadowDraws(q, undefined, undefined, lamps);
    }
    AHEAD.over = true; had = f;
}
on("state", ({ to }) => { if (to !== "title") { left = true; turn++; stopAhead("story"); } });
