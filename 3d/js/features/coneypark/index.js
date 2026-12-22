// features/coneypark — 🎢 the rides and the games of Coney Island (roadmap 50, ci/coneypark): THE KRECHTZER, THE GANTZE WHEEL,
// the booths, the prizes. Each attraction is a group of its own at 0,0 (front = +z) that the place puts on its plot:
// ctx.coney.addAttraction (features/coney). `?coneypark=1` puts them on a test plot beside the highway instead.
import * as THREE from "three";
import { ctx, on, hook } from "../../core/ctx.js";
import { freeTree } from "../../core/kept.js";
import * as coaster from "./coaster.js";
import * as K from "./kit.js";
import { holyNow } from "../storefronts/hours.js";

export const ATTRACTIONS = [{ id: "coaster", size: coaster.SIZE, mod: coaster, dev: { along: 0, out: 30 } }];
const Q = new URLSearchParams(location.search), DEV = Q.get("coneypark") === "1";
const A = { live: new Map(), open: null };
export const isOpen = () => (A.open != null ? A.open : !holyNow());

/** Put attraction `a` into `group` (already placed): its ✋ spots, its update. → { update(dt), dispose() } */
export function mount(a, group) {
    if (A.live.has(a.id)) A.live.get(a.id).dispose();
    K.hookSeats();
    group.updateMatrixWorld(true);
    a.mod.build(group);
    const v = new THREE.Vector3();
    const rm = (a.mod.spots || []).map(s => { v.set(s.x, 0, s.z).applyMatrix4(group.matrixWorld); const x = v.x, z = v.z; return ctx.foot.addSpot({ x, z, r: s.r, short: s.short, label: s.label, act() { if (!isOpen() && s.shut) return s.shut(); s.act(); } }); });
    const live = {
        update(dt) { a.mod.update(dt, K.now()); },
        dispose() { A.live.delete(a.id); rm.forEach(f => f()); a.mod.dispose(); freeTree(group); },
    };
    A.live.set(a.id, live);
    return live;
}

// ── the test plot ──
const D = { s: 0, root: null };
if (DEV) on("boot", () => { ctx.world.reserve(-1e9, 1e9, 1, 8, 200); });
function devPlot() {
    if (!DEV || D.root || !ctx.foot || !ctx.foot.active || !ctx.foot.pos) return;
    const R = ctx.world.road, p = ctx.foot.pos, n = R.nearest(p.x, p.z, ctx.roadS || 0), at = R.point(n.s, 34);
    D.root = new THREE.Group(); D.root.name = "coneypark_dev"; D.root.position.set(at.x, 0, at.z); D.root.rotation.y = Math.atan2(-(R.point(n.s, 40).x - at.x), -(R.point(n.s, 40).z - at.z));
    ctx.scene.add(D.root);
    for (const a of ATTRACTIONS) { const g = new THREE.Group(); g.position.set(a.dev.along, 0, 14 - a.dev.out); D.root.add(g); D.root.updateMatrixWorld(true); mount(a, g); }
}
hook("prerender", dt => { devPlot(); if (DEV) for (const l of A.live.values()) l.update(Math.min(0.1, dt || 0)); K.tickHow(); });

ctx.coneypark = { ATTRACTIONS, mount, isOpen, debug: { A, D, K, coaster: coaster.debug, ride: s => coaster.ride(s), talk: coaster.talk, photo: coaster.lookPhoto } };
