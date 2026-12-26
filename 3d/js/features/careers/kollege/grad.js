// features/careers/kollege/grad.js — 🎓 GRADUATION ON THE QUAD (roadmap 69). She finished a programme's last class; the
// next time she steps out onto the quad there's a small ceremony: the Registrar with a rolled diploma, her classmates
// in caps in a row, her own cap on her head; her name is read ("…at 4:07"), the diploma is handed over, the caps go up
// and come down, and it's done — under half a minute, once per programme. Then the diploma is HERS: decor's earned wall
// art (ctx.decor.grant — it hangs in a home of her own; at Ima's it waits in the boxes with the rest of her things).
// Staged on foot with foot's own script hook (her figure is ours for those seconds) and its place camera.
// Other players see the Registrar and the classmates on the quad (golden rule 11 (b): puppets on her own update).
import * as THREE from "three";
import { ctx, on, emit, hook } from "../../../core/ctx.js";
import { saveSoon } from "../../../core/save.js";
import { say as dlgSay } from "../../../core/dialog.js";
import { spawnPerson } from "../../../core/people.js";
import { ensureModels } from "../../../models.js";
import { ui } from "../../../core/uisfx.js";
import { SHOPS } from "../../storefronts/data.js";
import { S, live } from "../engine.js";
import { PROGRAMMES, MATES } from "./data.js";

export const GR = { run: null, done: 0, force: {}, beat: "", quad: null };
const MODEL = { woman: "npcWoman", man: "npcMan", kid: "npcKid" };
const ROW = SHOPS["BROOKLYN KOLLEGE OF KNOWLEDGE"] || {};
const school = () => S().school;
const wait = s => new Promise(r => setTimeout(r, s * 1000 * (GR.force.slow || 1)));

/** A mortarboard (the cap): a skull cap, the flat board, a button, the tassel. */
function cap(color = "#1E1B2E", tassel = "#E9C46A") {
    const g = new THREE.Group(); g.name = "GradCap";
    const m = new THREE.MeshStandardMaterial({ color, roughness: 0.7 }), t = new THREE.MeshStandardMaterial({ color: tassel, roughness: 0.5 });
    const skull = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.19, 0.1, 14), m); skull.position.y = 0.05;
    const board = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.022, 0.46), m); board.position.y = 0.115; board.rotation.y = Math.PI / 4;
    const btn = new THREE.Mesh(new THREE.SphereGeometry(0.025, 8, 6), t); btn.position.y = 0.135;
    const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.22, 5), t); cord.position.set(0.19, 0.03, 0.02); cord.rotation.z = 0.25;
    const tuft = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.09, 8), t); tuft.position.set(0.215, -0.1, 0.02); tuft.rotation.z = Math.PI;
    g.add(skull, board, btn, cord, tuft);
    return g;
}
function scroll() {
    const g = new THREE.Group(); g.name = "Diploma";
    const roll = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.3, 10), new THREE.MeshStandardMaterial({ color: "#FBF5E2", roughness: 0.8 }));
    roll.rotation.z = Math.PI / 2;
    const rib = new THREE.Mesh(new THREE.CylinderGeometry(0.033, 0.033, 0.04, 10), new THREE.MeshStandardMaterial({ color: "#7A1F2B", roughness: 0.5 }));
    rib.rotation.z = Math.PI / 2;
    g.add(roll, rib);
    return g;
}
/** Put a cap on a person: placed in the WORLD on top of the figure (its drawn height, whatever the rig), then handed to
 *  the Head socket when there is one (it nods with her), else to the figure. */
const _bb = new THREE.Box3(), _wp = new THREE.Vector3();
function wear(p, c) {
    p.obj.updateMatrixWorld(true);
    _bb.setFromObject(p.obj); p.obj.getWorldPosition(_wp);
    ctx.scene.add(c);
    c.position.set(_wp.x, Math.min(_bb.max.y, _wp.y + 2.1) - 0.09, _wp.z); c.rotation.y = p.obj.rotation.y;
    c.updateMatrixWorld(true);
    const h = p.limbs && p.limbs.Head;
    (h || p.obj).attach(c);
    return c;
}

/** Is a ceremony owed, and can it run here and now (on foot on the quad, nothing else going on)? */
function due() {
    if (!live("kollege") || GR.run) return null;
    const sc = school(), prog = sc && sc.walk;
    if (!prog || !PROGRAMMES[prog]) return null;
    if (ctx.state !== "footRun" || !ctx.foot || !ctx.foot.active || ctx.dialogOpen) return null;
    if (ctx.law && ctx.law.hunted) return null;          // (an old warrant doesn't cost her the ceremony)
    const T = ctx.town, q = GR.quad;
    const dr = !q && T && T.active && T.spot ? T.spot("collegeDoor") : null;
    const sp = T && T.active && q && q.town === T.id ? q : dr ? Object.assign({ door: true }, dr) : T && T.active && T.spot ? T.spot("college") : null;
    const me = ctx.foot.obj;
    if (!sp || !me || Math.hypot(me.position.x - sp.x, me.position.z - sp.z) > 14) return null;
    return { prog, sp };
}
async function ceremony({ prog, sp }) {
    const P = PROGRAMMES[prog], me = ctx.foot.person, F = ctx.foot.debug && ctx.foot.debug.F;
    if (!me || !F) return;
    const R = { prog, sp, people: [], caps: [], fly: [], t: 0, phase: "walk", hold: true, cam: 0 };
    GR.run = R; GR.beat = "gather";
    try { await ensureModels([...new Set(Object.values(MODEL).concat((ROW.who && ROW.who.key) || "npcWoman"))]); } catch (e) { /* drawn without */ }
    if (ctx.state !== "footRun") { GR.run = null; return; }
    // the quad's own axes: n = out toward the street, u = along it. She stands a few steps in, facing the street (the
    // library behind her in the picture); the Registrar in front of her, the class in a row at her back.
    // (ci/polish4: at the library's doors — where she walks out now — the class stands at the foot of its steps, the
    //  portico + the clock tower behind them, east of the walk (its last lamp post is on the west side); `back` is
    //  measured from the gate's spot, so from the door's spot the same marks are 8.5 m nearer the street: the row of caps just off the steps)
    const B0 = sp.door ? -8.5 : 0;
    const at = (u, back) => ({ x: sp.x + sp.ux * u - sp.nx * (back + B0), z: sp.z + sp.uz * u - sp.nz * (back + B0) });
    const face = Math.atan2(sp.nx, sp.nz);
    // (clear of the walk's lamp post and the tree rows: a few steps in from the gate; the Registrar a step to her side so
    //  the lens — on the other side — has both their faces)
    // (west of the walk — its lamp post stays out of the picture — the two of them a step apart ALONG the street, each
    //  turned three-quarters to the lens: both faces, and the scroll changing hands between them)
    const U0 = sp.door ? 2.3 : -2.3, her = at(U0 - 0.62, 5.5), regAt = at(U0 + 0.72, 5.5);
    const lens = at(U0 + 0.05, 1.2);
    R.her = her; R.face = face;
    const add = (key, colors, pos, ry, name) => { const p = spawnPerson(key, { colors }); p.obj.position.set(pos.x, 0, pos.z); p.obj.rotation.y = ry; ctx.scene.add(p.obj); const rec = { p, name, key }; R.people.push(rec); return rec; };
    const cheat = (from, to) => { const a = Math.atan2(to.x - from.x, to.z - from.z), b = Math.atan2(lens.x - from.x, lens.z - from.z); let d = b - a; while (d > Math.PI) d -= Math.PI * 2; while (d < -Math.PI) d += Math.PI * 2; return a + d * 0.62; };
    const reg = add((ROW.who && ROW.who.key) || "npcWoman", (ROW.who && ROW.who.colors) || { Top: "#5d4037", Bottom: "#3e2723" }, regAt, cheat(regAt, her), "the Registrar");
    R.regYaw = reg.p.obj.rotation.y;
    R.regAt = regAt; R.lens = lens; R.herYaw = cheat(her, regAt); R.mid = at(U0 + 0.05, 5.5);
    R.reg = reg;
    const dip = scroll(); (reg.p.limbs && reg.p.limbs.Arm_R ? reg.p.limbs.Arm_R : reg.p.obj).add(dip); dip.position.set(0, -0.46, 0.06); R.dip = dip;
    [0, 1, 3, 5].forEach((mi, k) => {
        const m = MATES[mi], q = at(U0 + (k - 1.5) * 1.2, 7.4 + (k % 2) * 0.25);
        const rec = add(MODEL[m.cast] || MODEL.man, m.colors, q, face, m.who);
        rec.mate = true; R.caps.push({ rec, cap: wear(rec.p, cap()) });
    });
    R.mine = wear(me, cap("#1E1B2E", "#F2D680"));
    // she's ours for the ceremony: she walks to her mark, then stands there
    const ok = ctx.foot.script({
        update(dt) {
            R.t += dt;
            if (F.chatT != null && F.chatT < 8) F.chatT = 8;      // (her idle street chatter waits: "where do I get a car" over a graduation)
            const o = me.obj;
            if (R.phase === "walk") {
                const dx = her.x - o.position.x, dz = her.z - o.position.z, m = Math.hypot(dx, dz);
                if (m < 0.12 || R.t > 7) { o.position.x = her.x; o.position.z = her.z; R.phase = "stand"; }
                else { const v = Math.min(m, 2.4 * dt); o.position.x += dx / m * v; o.position.z += dz / m * v; me.face(o.position.x + dx, o.position.z + dz, dt, 10); me.update(dt, { walk: 2.4 }); }
            } else {
                // (turned to the Registrar — toward the street, so toward the lens — eased, then held)
                { const want = R.herYaw; let d = want - o.rotation.y; while (d > Math.PI) d -= Math.PI * 2; while (d < -Math.PI) d += Math.PI * 2; o.rotation.y += d * Math.min(1, dt * 8); if ("h" in F) F.h = o.rotation.y; }
                me.update(dt, { talk: false, cheer: !!R.cheer });
            }
            F.pos.set(o.position.x, 0, o.position.z);
            return R.hold;
        },
        abort() { R.hold = false; },
    });
    if (!ok) { cleanup(R); return; }
    for (let i = 0; i < 80 && R.phase === "walk" && GR.run === R; i++) await wait(0.1);
    const RO = { person: reg.p, emoji: "🎓", color: "#7A1F2B" };
    try {
        GR.beat = "read"; try { ui("bell"); } catch (e) { /* */ }
        try { reg.p.act("show"); } catch (e) { /* */ }
        await dlgSay("THE REGISTRAR", `By the power of this clock, which says 4:07: ${P.name}. Awarded to Lulu. She did the reading. Some of it.`, Object.assign({ auto: 0 }, RO));
        if (GR.run !== R) return;
        // the hand-over: the scroll goes from her hand to Lulu's
        GR.beat = "hand";
        try { reg.p.act("give"); me.act("take"); } catch (e) { /* */ }
        await wait(0.55);
        const arm = me.limbs && me.limbs.Arm_R;
        if (arm) { arm.add(dip); dip.position.set(0, -0.46, 0.06); } else dip.removeFromParent();
        try { ui("reward"); } catch (e) { /* */ }
        await wait(0.5);
        // HATS: every cap goes up, turns in the air, comes back down
        GR.beat = "caps";
        for (const c of [...R.caps.map(x => x.cap), R.mine]) {
            const w = new THREE.Vector3(); c.getWorldPosition(w);
            c.removeFromParent(); ctx.scene.add(c); c.position.copy(w);
            R.fly.push({ c, y0: w.y, t: -Math.random() * 0.25, vx: (Math.random() - 0.5) * 0.7, vz: (Math.random() - 0.5) * 0.7, spin: 4 + Math.random() * 5 });
        }
        for (const x of R.caps) x.rec.pose = { cheer: true };
        R.cheer = true;
        try { ui("reward"); const fx = ctx.car && ctx.car.fx; if (fx && fx.burst) for (const col of [[1, 0.25, 0.5], [1, 0.84, 0.25], [0.25, 0.77, 1], [1, 1, 1]]) fx.burst(F.pos.x, 2.4, F.pos.z, 10, 3, col, 1.4, 1.1); } catch (e) { /* */ }
        await wait(1.9);
        R.cheer = false; for (const x of R.caps) { x.rec.pose = {}; try { x.rec.p.act("clap"); } catch (e) { /* */ } }
        GR.beat = "done";
        await dlgSay("THE REGISTRAR", `It goes on your wall. Any wall you own. Congratulations. The next term starts at 4:07.`, Object.assign({ auto: 0 }, RO));
    } catch (e) { console.error("[kollege] graduation", e); }
    finally {
        // it's hers, whatever happened to the ceremony
        const sc = school();
        if (sc.walk === prog) { sc.walk = ""; saveSoon(); }
        try { if (ctx.decor && ctx.decor.grant) ctx.decor.grant("art", "diploma"); } catch (e) { /* */ }
        GR.done++;
        emit("careers:ceremony", { prog });
        emit("stat", { id: "kollegeCeremony", n: 1 });
        R.hold = false;
        setTimeout(() => cleanup(R), 1600);
    }
}
function cleanup(R) {
    for (const x of R.people) x.p.obj.removeFromParent();
    for (const f of R.fly) f.c.removeFromParent();
    for (const x of R.caps) x.cap.removeFromParent();
    if (R.mine) R.mine.removeFromParent();
    if (R.dip) R.dip.removeFromParent();
    if (GR.run === R) { GR.run = null; GR.beat = ""; }
}
// the people of the ceremony live on the world's frame; the caps fly
let _poll = 0;
on("boot", () => {
    if (!ctx.foot || !ctx.foot.addFrame) return;
    const _from = new THREE.Vector3(), _look = new THREE.Vector3();
    ctx.foot.addFrame(() => {
        const R = GR.run;
        if (!R || !R.her) return null;
        // from the street side, a little to her left: her and the Registrar in front, the row of caps behind, the library
        // from the street, square on to the pair: both faces three-quarters, the row of caps behind, the library; for
        // the caps the lens drops and looks up — the sky
        const up = innerHeight > innerWidth, sp = R.sp, caps = GR.beat === "caps";
        const out = up ? 5.3 : 4.2;
        _from.set(R.mid.x + sp.nx * out, caps ? 1.3 : up ? 1.75 : 1.55, R.mid.z + sp.nz * out);
        _look.set(R.mid.x, caps ? 2.35 : up ? 1.35 : 1.15, R.mid.z);
        return { from: _from, look: _look, fov: up ? 62 : 46, rate: 3 };
    });
});
function tick(dt) {
    const R = GR.run;
    if (!R) { if ((_poll -= dt) <= 0) { _poll = 0.5; const d = due(); if (d) ceremony(d).catch(e => { console.error("[kollege] ceremony", e); GR.err = String(e && e.stack || e); if (GR.run) cleanup(GR.run); _poll = 30; }); } return; }
    for (const x of R.people) {
        const o = Object.assign({ talk: x === R.reg && ctx.dialogOpen }, x.pose || {});
        try { x.p.update(dt, o); } catch (e) { /* */ }
    }
    // (the talk camera turns whoever is speaking square to her — this scene is staged three-quarters to OUR lens: held)
    // (…and she leans in a few degrees over the scroll: the talk camera leaves a leaning figure's heading alone)
    if (R.reg && R.regYaw != null) { R.reg.p.obj.rotation.y = R.regYaw; R.reg.p.obj.rotation.x = 0.07; }
    for (const f of R.fly) {
        f.t += dt; if (f.t < 0) continue;
        const T = 1.7, k = Math.min(1, f.t / T);
        f.c.position.y = f.y0 + 3.4 * 4 * k * (1 - k) - (k >= 1 ? 0 : 0);
        f.c.position.x += f.vx * dt * (k < 1 ? 1 : 0); f.c.position.z += f.vz * dt * (k < 1 ? 1 : 0);
        f.c.rotation.x = f.t * f.spin * (k < 1 ? 1 : 0); f.c.rotation.z = f.t * f.spin * 0.6 * (k < 1 ? 1 : 0);
        if (k >= 1) f.c.position.y = Math.max(0.02, f.y0 - 1.6);          // (it lands on the grass)
    }
}
hook("hud", dt => { try { tick(dt); } catch (e) { console.error("[kollege] grad tick", e); } });
on("town:leave", () => { if (GR.run) { GR.run.hold = false; cleanup(GR.run); } });
// golden rule 11 (b): friends on the quad see the Registrar and the row of classmates
on("boot", () => {
    if (!ctx.mp || !ctx.mp.showMine) return;
    for (const key of new Set(Object.values(MODEL))) ctx.mp.showMine("kollege_grad_" + key, { model: key, source: () => {
        const R = GR.run, out = [];
        if (R) for (const x of R.people) if (x.key === key && x.p.obj.parent) out.push({ x: x.p.obj.position.x, z: x.p.obj.position.z, h: x.p.obj.rotation.y });
        return out;
    } });
});
export const gradDebug = { GR, due, ceremony, cap };
