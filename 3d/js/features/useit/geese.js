// features/useit — 🍞 FEED THE GEESE (Lakewood's lake: the geese that charge her on sight). Near a goose on foot: ✋ → she
// tosses a handful of crumbs a couple of metres ahead, and every goose nearby forgets the charge to waddle over and peck
// (town/life.js › feedGeese: an "eat" mode, then home, then a few seconds' truce). Free; the first time is an earn "first".
// Midwood's pigeons are timid (they fly off): no feeding there. Local to her screen (the flock's grazing stays shared).
import * as THREE from "three";
import { ctx, emit, pick } from "../../core/ctx.js";
import { LIFE, feedGeese } from "../town/life.js";
import { addUse, useAt } from "./index.js";

const LFEED = ["Bread: the universal peace treaty.", "Truce! Truce! Here — bread!", "Eat. Don't bite. We're friends now. Right?", "Who's a good goose. Nobody. But here."];
function gooseNear() {
    if (!ctx.town || !ctx.town.active || !LIFE.on || LIFE.timid || !LIFE.geese.length) return null;
    const P = ctx.foot.pos;
    let best = null, bd = 12;
    for (const g of LIFE.geese) {
        const o = g.obj.position, d = Math.hypot(o.x - P.x, o.z - P.z);
        if (d < bd && g.mode !== "eat") { bd = d; best = g; }
    }
    if (!best) return null;
    const o = best.obj.position;
    // (the ✋ sits on the goose — the nearest one wins against other things by its distance; she throws from where she stands)
    return { x: o.x, z: o.z, sx: P.x, sz: P.z, px: o.x, pz: o.z, g: best };
}
let crumbGeo = null, crumbMat = null;
function feed(c) {
    crumbGeo = crumbGeo || new THREE.BoxGeometry(0.05, 0.03, 0.05);
    crumbMat = crumbMat || new THREE.MeshStandardMaterial({ color: "#F5DEB3", roughness: 0.9 });
    const st = { x: c.sx, z: c.sz, px: c.px, pz: c.pz };
    const dx = c.px - st.x, dz = c.pz - st.z, d = Math.hypot(dx, dz) || 1;
    const fx = st.x + dx / d * Math.min(2.5, d * 0.6), fz = st.z + dz / d * Math.min(2.5, d * 0.6);
    const bits = [];
    let n = 0, thrown = false;
    useAt(st, { g: "toss", at: 0.2, dur: 1.6, kind: "toss",
        beat(t) {
            if (!thrown && t > 0.45) {
                thrown = true;
                for (let i = 0; i < 9; i++) {
                    const m = new THREE.Mesh(crumbGeo, crumbMat);
                    m.position.set(st.x + dx / d * 0.5, 1.4, st.z + dz / d * 0.5);
                    ctx.scene.add(m);
                    bits.push({ m, tx: fx + (Math.random() - 0.5) * 1.2, tz: fz + (Math.random() - 0.5) * 1.2, t: 0 });
                }
                n = feedGeese(fx, fz);
            }
            for (const b of bits) { b.t = Math.min(1, b.t + 0.03); const k = b.t; b.m.position.set(b.m.position.x + (b.tx - b.m.position.x) * 0.1, 1.4 * (1 - k) + 4 * 0.4 * k * (1 - k) + 0.02, b.m.position.z + (b.tz - b.m.position.z) * 0.1); }
        },
        end(o) {
            // (the crumbs stay a while for the geese to peck at, then go)
            setTimeout(() => { for (const b of bits) b.m.removeFromParent(); }, 8000);
            if (!o) return;
            if (ctx.foot.say) ctx.foot.say(o, n ? pick(LFEED) : "…nobody's hungry. Rude.", 2.4);
            emit("useit:geese", { n });
            if (n && ctx.earn && ctx.earn.first) ctx.earn.first("geese", "Your first truce with the geese");
        } });
}
addUse({ id: "geese", short: "FEED", label: "🍞 FEED THE GEESE", r: 12, find: gooseNear, act: feed });

export const geeseDebug = { gooseNear };
if (ctx.useit && ctx.useit.debug) ctx.useit.debug.geese = geeseDebug;
