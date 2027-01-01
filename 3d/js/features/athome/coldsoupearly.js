// features/athome/coldsoupearly.js — 7.6 STANDS IN THE REAL TOWN, and that's a lot to fetch at a cut: six seconds in the dark on the test machine. So while the last of 7.5 is still playing (left.js: ends), Midwood is built behind it, a few
// milliseconds a frame, and what stands round the curb is sent to the graphics card, a little a frame (core/rehearse.js). early(): begins · done(): the scene's there, or she has gone away (then the town that was built stays, as it does when one's at home)
import * as THREE from "three";
import { ctx, hook, on } from "../../core/ctx.js";
import { Rehearsal, things } from "../../core/rehearse.js";
import { nearCarObject, dropCarObject } from "../town/carshape.js";
import * as C from "./chapter.js";
import { CS } from "./coldsoup.js";
/** ms: a frame, for building · round: so far round the curb each thing is sent, meters */
const E = { ms: 3, round: 90 };
let J = null;
export const now = () => J;
export function early() {
    const h = ctx.town && ctx.town.home; if (J || !h) return; const lamps = [new THREE.SpotLight("#FFCF96", 30, 11, 0.62, 0.8, 1.5), new THREE.PointLight("#7FA0FF", 3, 5, 1.4)]; for (const l of lamps) { l.visible = false; ctx.scene.add(l); }          // (as many lamps as there'll be: a shader's made for a number of them)
    const cam = new THREE.PerspectiveCamera(50, 1, 0.1, 900), V = { scene: ctx.scene, cam: () => cam, target: () => ctx.drawTarget(), under: f => { for (const l of lamps) l.visible = true; try { return f(); } finally { for (const l of lamps) l.visible = false; } } };
    J = { h, lamps, built: false, q: new Rehearsal(function* (q) {
        while (!ctx.town.prebuild(h.town, h.exitS, E.ms)) yield "frame"; J.built = true; yield "frame";
        let root = null; ctx.town.eachTown((d, T) => { if (d.id === h.town || d.base && d.base.id === h.town) root = T.root; }); if (!root) return; root.updateWorldMatrix(true, false); const at = root.localToWorld(new THREE.Vector3(CS.at[0], 0, CS.at[1])), s = new THREE.Sphere(); cam.position.copy(at).y += 1; cam.updateMatrixWorld(); yield "frame";
        const all = things([ctx.scene]); yield "frame"; const near = []; let n = 0; for (const o of all) { if (++n % 200 === 0) yield; const g = o.geometry; if (!g || !g.attributes.position) continue; o.updateWorldMatrix(true, false); if (!g.boundingSphere) g.computeBoundingSphere(); s.copy(g.boundingSphere).applyMatrix4(o.matrixWorld); if (o.isInstancedMesh || o.isBatchedMesh || s.center.distanceTo(at) < s.radius + E.round) near.push(o); } yield "frame";
        yield* q.shaders(near, V); yield* q.draws(near, V, true);
        // (the people and the cars of that scene: made there; here the ones of this one, and one car, stand in for what they're painted with)
        const V2 = { ...V, loose: true }, N = C.now(), l = N && N.set ? things([N.set.scene]).filter(o => o.isSkinnedMesh || /folk|lulu|top|crowd/i.test((o.material && (o.material.name || o.material.type) || "") + o.name)) : []; yield* q.shaders(l, V2); yield* q.draws(l, V2); if (!J) return; const car = J.car = nearCarObject("sedan", "#8d3b34", true); yield "hard"; const lc = things([car]); yield* q.shaders(lc, V2); yield* q.draws(lc, V2, true);
    }) };
}
export function done() { if (!J) return null; const j = J; J = null; j.q.end(); if (j.car) dropCarObject(j.car); for (const l of j.lamps) { l.removeFromParent(); l.dispose(); } return j; }
hook("prerenderView", () => { if (!J) return; if (J.built) ctx.town.prebuild(J.h.town, J.h.exitS, 0); /* (it's still wanted) */ J.q.tick(); }, 9001);
on("title", done);
