// features/evil/couch.js — 🛋️ THE COUCH (Quick Shmear Loans): it goes to the van, and the man on it isn't getting up. Lulu has one end, Big Mottel has the other, and it
// wants to tip: she keeps it level with the stick (← →). It always arrives. How much tea is still in the glass is another matter.
import * as THREE from "three";
import { ctx, on, hook } from "../../core/ctx.js";
import { models, ensureModels, cloneWithColors } from "../../models.js";
import { spawnPerson } from "../../core/people.js";
import * as H from "../../hud.js";
import { input } from "../../input.js";
import { Kit, disposeObj } from "../decor/props.js";
import { tone } from "../interiors/fx.js";
import { toLocal } from "../town/plan.js";
import { SITTERS } from "./loans.js";
import { pin, unpin } from "./dig.js";
import { S, inTown, onFoot, herPos, herSay, holy, save, pick, log } from "./state.js";

export const C = { set: null, key: "", sc: null, van: null, loading: false, force: {} };
export const TILT = { max: 0.5, fall: 2.1, wind: 1.05, push: 3.6, damp: 1.5, speed: 1.15 };
const FR = () => ctx.evil.debug.front, RE = () => ctx.realestate;
const shade = (hex, f) => { const c = new THREE.Color(hex); c.offsetHSL(0, 0, f); return "#" + c.getHexString(); };
/** From a house's front walk along the sidewalk to a free piece of curb on the same side: { x0, z0, ux, uz, nx, nz, len, van } | null */
function route(id) {
    const r = RE() && RE().home(id); if (!r || !r.ap) return null; const x0 = r.ap.x + r.nx * 2.4, z0 = r.ap.z + r.nz * 2.4, w = S.task && S.task.home === id ? S.task : null;
    if (w && w.a) { const s = Math.sign(w.a); return { x0, z0, ux: r.ux * s, uz: r.uz * s, nx: r.nx, nz: r.nz, len: Math.abs(w.a) - 3.2, van: { x: r.ap.x + r.ux * w.a + r.nx * w.b, z: r.ap.z + r.uz * w.a + r.nz * w.b } }; }
    return null;
}
export function ready() {
    const f = FR().frontOf("loans"), at = f && f.door ? f.door : herPos(); if (!at || !RE()) return;
    const L = RE().homes().filter(r => r.ap && !r.family && !RE().owns(r.id)).map(r => [Math.hypot(r.ap.x - at.x, r.ap.z - at.z), r]).filter(q => q[0] > 25).sort((a, b) => a[0] - b[0]).slice(0, 40), from = Math.floor(Math.random() * 12);
    let got = null;
    for (let i = 0; i < L.length && !got; i++) {
        const r = L[(i + from) % L.length][1], k = ctx.town.curbSpot({ len: 9, near: r.ap, minD: 10, maxD: 24, still: true }); if (!k) continue;
        const a = (k.x - r.ap.x) * r.ux + (k.z - r.ap.z) * r.uz, b = (k.x - r.ap.x) * r.nx + (k.z - r.ap.z) * r.nz;
        if (b > 4.2 && b < 9 && Math.abs(a) > 9 && Math.abs(a) < 22) got = { r, a, b };
    }
    if (!got) { const r = L.length ? L[0][1] : null; if (!r) return; got = { r, a: 13, b: 6.4 }; }
    const l = toLocal(got.r.ap.x, got.r.ap.z, {}); S.task = { id: "loans", home: got.r.id, a: +got.a.toFixed(2), b: +got.b.toFixed(2), who: (S.couches | 0) % SITTERS.length }; S.couches = (S.couches | 0) + 1;
    pin(l.x, l.z, "🛋️", "A couch, three days late", "Big Mottel's there already"); save(); log("ready", { id: "loans", home: got.r.id });
}
/** The couch (its long side along +z, whoever sits on it looks to +x), a man, his paper, his tea. */
function build(p, W, mottel) {
    const g = new THREE.Group(), roll = new THREE.Group(), body = new THREE.Group(), k = new Kit(), c = W.couch; g.name = "EvilCouch";
    k.box(0.78, 0.26, 1.95, c, 0, 0.3, 0); k.box(0.2, 0.62, 1.95, shade(c, -0.04), -0.36, 0.62, 0); for (const s of [-1, 1]) { k.box(0.8, 0.46, 0.2, shade(c, -0.02), 0, 0.42, s * 0.96); k.box(0.58, 0.13, 0.84, shade(c, 0.05), 0.08, 0.48, s * 0.43); k.box(0.07, 0.17, 0.07, "#3E2723", 0.28, 0.09, s * 0.86); k.box(0.07, 0.17, 0.07, "#3E2723", -0.3, 0.09, s * 0.86); }
    k.box(0.02, 0.36, 0.3, shade(c, 0.16), -0.24, 0.72, -0.62, { rz: 0.2 }); body.add(k.build("Couch", { shadow: true }));
    const m = spawnPerson(W.key, { colors: W.colors }); m.obj.position.set(0.02, 0.14, 0.1); m.obj.rotation.y = Math.PI / 2; body.add(m.obj); m.idleOn = false;
    const n = new Kit(); n.box(0.015, 0.36, 0.27, "#ECEFF1", 0, 0, -0.14, { ry: 0.22 }); n.box(0.015, 0.36, 0.27, "#ECEFF1", 0, 0, 0.14, { ry: -0.22 }); for (let i = 0; i < 5; i++) for (const s of [-1, 1]) n.box(0.012, 0.016, 0.19, "#78909C", 0.014, 0.1 - i * 0.055, s * 0.14, { ry: -s * 0.22 }); const paper = n.build("Paper"); paper.position.set(0.56, 0.98, 0.1); body.add(paper);
    const q = new Kit(); q.cyl(0.04, 0.034, 0.1, "#FFFFFF", 0, 0, 0, { m: "glass" }); q.cyl(0.036, 0.03, 0.07, "#B5651D", 0, -0.01, 0); q.cyl(0.075, 0.075, 0.012, "#ECEFF1", 0, -0.055, 0); const tea = q.build("Tea"); tea.position.set(0.12, 0.72, 0.96); body.add(tea);
    // (whoever sits on it looks at the street, not at the hedge)
    if (p.uz * p.nx - p.ux * p.nz < 0) body.rotation.y = Math.PI;
    roll.add(body); g.add(roll); g.position.set(p.x0, 0, p.z0); g.rotation.y = Math.atan2(p.ux, p.uz); ctx.scene.add(g);
    const b = mottel ? spawnPerson("npcMan", { colors: { Top: "#5D4037", Bottom: "#263238", Hair: "#212121" }, scale: 1.12 }) : null; if (b) { b.obj.position.set(p.x0 + p.ux * 1.75, 0.02, p.z0 + p.uz * 1.75); b.obj.rotation.y = Math.atan2(-p.ux, -p.uz); b.obj.name = "BigMottel"; ctx.scene.add(b.obj); }
    const van = cloneWithColors(models.van, { Paint: "#5B1A1A" }); van.position.set(p.van.x, 0, p.van.z); van.rotation.y = Math.atan2(p.ux, p.uz); van.name = "ShmearVan"; ctx.scene.add(van);
    const s = document.createElement("canvas"); s.width = 512; s.height = 150; const x = s.getContext("2d"); x.fillStyle = "#5B1A1A"; x.fillRect(0, 0, 512, 150); x.fillStyle = "#FFE9A8"; x.textAlign = "center"; x.font = "700 58px Fredoka, Arial"; x.fillText("QUICK SHMEAR", 256, 66, 480); x.font = "600 30px Fredoka, Arial"; x.fillText("we know where you sit", 256, 116, 480); const tex = new THREE.CanvasTexture(s); tex.colorSpace = THREE.SRGBColorSpace; const bb = new THREE.Box3().setFromObject(models.van), mat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.6 });
    for (const sd of [-1, 1]) { const w = (bb.max.z - bb.min.z) * 0.5, pl = new THREE.Mesh(new THREE.PlaneGeometry(w, w * 0.293), mat); pl.position.set(sd * ((bb.max.x - bb.min.x) / 2 + 0.03), bb.min.y + (bb.max.y - bb.min.y) * 0.56, (bb.max.z + bb.min.z) / 2 - 0.2); pl.rotation.y = sd * Math.PI / 2; van.add(pl); }
    return { p, g, body: roll, man: m, paper, tea, mottel: b, van, W, spill: 0, len: bb.max.z - bb.min.z, own: [tex, mat] };
}
function drop(B, keepVan) { if (!B) return; for (const o of [B.g, B.mottel && B.mottel.obj]) if (o) { o.removeFromParent(); o.traverse(m => { if (m.isMesh && m.userData.ownGeometry) m.geometry.dispose(); }); } if (!keepVan) { B.van.removeFromParent(); for (const x of B.own) x.dispose(); } }
/** Everything stands ready in front of the house as she comes near. */
async function stage() {
    const T = S.task, on_ = T && T.id === "loans" && inTown() && onFoot() && !holy(), p = on_ ? route(T.home) : null, me = herPos(), d = p && me ? Math.hypot(me.x - p.x0, me.z - p.z0) : 1e9;
    if (C.sc) return;
    if (d > 85) { if (C.set) { drop(C.set); C.set = null; } return; }
    if (C.set || d > 65 || C.loading) return;
    C.loading = true; try { await ensureModels(["van", "npcMan", "npcWoman"]); } catch (e) { C.loading = false; return; } C.loading = false;
    if (!S.task || S.task.id !== "loans" || C.set || C.sc) return; const q = route(S.task.home); if (q) C.set = build(q, SITTERS[(S.task.who | 0) % SITTERS.length], true);
}
hook("prerender", dt => {
    dt = dt || 0.016; const B = C.set; if (B && !C.sc) { B.man.update(dt, { sit: true }); const me = herPos(), d = me ? Math.hypot(me.x - B.p.x0, me.z - B.p.z0) : 99; if (d < 11) B.mottel.face(me.x, me.z, dt, 4); B.mottel.update(dt, { walk: 0, wave: d < 12 && d > 3.5 }); if (d < 6 && !B.hi && !ctx.dialogOpen) { B.hi = 1; ctx.foot.say(B.man.obj, B.W.say[0], 3.6, { own: true }); } }
    const V = C.van; if (V) { V.t += dt; const sp = Math.min(9, V.t * 3.2); V.o.position.x += V.ux * sp * dt; V.o.position.z += V.uz * sp * dt; if (V.t > 7) { drop({ g: null, van: V.o, own: V.own }); C.van = null; } }
});
export function start() {
    const B = C.set; if (!B || C.sc || !onFoot()) return false;
    const p = B.p, sc = C.sc = { s: 0, a: 0.05, v: 0, t: 0, stun: 0, say: 2.2, line: 1, over: 0, ph: "carry", lift: 0 }, yaw = Math.atan2(p.ux, p.uz), up = new THREE.Vector3(), aim = new THREE.Vector3(), seed = Math.random() * 9;
    if (ctx.cam.blend) ctx.cam.blend(0.6); try { ctx.foot.clearSay(B.man.obj); } catch (e) { /* */ }
    const lulu = ctx.foot.person; B.mottel.act("thanks", 60); if (lulu && lulu.act) lulu.act("thanks", 60);
    ctx.foot.say(B.mottel.obj, "On three. One. Three.", 2.2, { own: true });
    const close = why => { C.sc = null; C.set = null; H.prompt(""); if (lulu) lulu.action = null; log("couch", { why, spill: B.spill }); };
    const ok = ctx.foot.script({
        update(dt, P, F) {
            sc.t += dt; sc.lift = Math.min(1, sc.lift + dt / 0.6);
            const go = sc.ph === "carry" && sc.stun <= 0 && sc.lift >= 1, mx = C.force.stick != null ? C.force.stick(sc) : (input.moveX || 0);
            if (sc.ph === "carry" && sc.lift >= 1) {
                sc.stun -= dt;
                if (sc.stun <= 0) {
                    sc.v += (sc.a * TILT.fall + (Math.sin(sc.t * 1.7 + seed) + Math.sin(sc.t * 2.9 + seed * 2) * 0.6) * TILT.wind * 0.6 + mx * TILT.push) * dt; sc.v *= Math.exp(-TILT.damp * dt); sc.a += sc.v * dt;
                    if (Math.abs(sc.a) > TILT.max) { B.spill++; sc.stun = 1.25; sc.v = 0; sc.spun = Math.sign(sc.a); sc.a = sc.spun * TILT.max; tone(300, 0.4, "triangle", 0.14, 110); tone(1500, 0.12, "square", 0.05, 700, 0.1); B.man.act("flinch"); ctx.foot.say(B.man.obj, pick(B.W.spill), 2.2, { own: true }); if (B.spill === 1) B.tea.visible = false; }
                } else sc.a += (0 - sc.a) * Math.min(1, dt * 4);
            }
            if (go) sc.s = Math.min(p.len, sc.s + TILT.speed * (1 - 0.55 * Math.min(1, Math.abs(sc.a) / TILT.max)) * dt);
            if ((sc.say -= dt) <= 0 && sc.ph === "carry") { sc.say = 4.6; ctx.foot.say(B.man.obj, B.W.say[1 + (sc.line++ - 1) % (B.W.say.length - 1)], 3.7, { own: true }); }
            const x = p.x0 + p.ux * sc.s, z = p.z0 + p.uz * sc.s, bob = go ? Math.abs(Math.sin(sc.t * 5.4)) * 0.035 : 0;
            if (sc.ph === "carry") { B.g.position.set(x, 0.42 * sc.lift + bob, z); if (sc.s >= p.len) { sc.ph = "load"; sc.over = 0; ctx.foot.say(B.man.obj, B.W.end, 3.4, { own: true }); } }
            else { sc.over += dt; sc.a *= 0.9; const e = Math.min(1, sc.over / 1.5), k = e * e * (3 - 2 * e), bx = p.van.x - p.ux * 0.2, bz = p.van.z - p.uz * 0.2; B.g.position.set(x + (bx - x) * k, 0.42 + Math.sin(k * Math.PI) * 0.55 + k * 0.1, z + (bz - z) * k); if (e >= 1) B.g.visible = false; }
            // (+a tips it toward the right of the picture: the lens looks back at them)
            B.body.rotation.z = -sc.a; B.man.update(dt, { sit: true, talk: sc.say > 1.5 });
            const step = go ? TILT.speed : 0, fx = B.g.position.x, fz = B.g.position.z;
            const hold = sc.ph === "carry" || sc.over < 0.7; if (hold) { B.mottel.obj.position.set((sc.ph === "carry" ? fx : x) + p.ux * 1.62, 0.02, (sc.ph === "carry" ? fz : z) + p.uz * 1.62); B.mottel.obj.rotation.y = yaw + Math.PI; }
            B.mottel.update(dt, { walk: step }); F.pos.x = x - p.ux * 1.5; F.pos.z = z - p.uz * 1.5; F.vel.set(0, 0, 0);
            if (F.lulu) { F.lulu.obj.position.set(F.pos.x, 0.02, F.pos.z); F.lulu.obj.rotation.y = yaw; F.lulu.update(dt, { walk: step }); }
            H.prompt(sc.ph === "carry" ? "Keep it level: lean left, lean right" : "");
            if (sc.ph === "load" && sc.over > 3.6) { done(); return false; }
            return true;
        },
        // (from ahead of them on the sidewalk, a little toward the street, going backwards as they come: deep, so it fits an upright phone too)
        camera(dt) { const tall = ctx.camera.aspect < 1, b = tall ? 4.7 : 3.0, s = Math.min(sc.s, p.len), x = p.x0 + p.ux * s, z = p.z0 + p.uz * s, side = tall ? 2.5 : 2.85, load = sc.ph === "load";
            // (…never as far as the van: it would be looking at a tail light from the inside. Then from behind her, both of them and the open back)
            const c = load ? p.len - (tall ? 5.6 : 4.6) : Math.min(s + b, p.len - 1.4), o = load ? 3.1 : side; up.set(p.x0 + p.ux * c + p.nx * o, (tall ? 2.5 : 2.0) + (load ? 0.5 : 0), p.z0 + p.uz * c + p.nz * o); aim.set(x + (load ? p.ux * 1.2 + p.nx * 1.2 : 0), 0.95, z + (load ? p.uz * 1.2 + p.nz * 1.2 : 0)); ctx.cam.cinematic(up, aim, dt, load ? 2 : 3.6, tall ? 56 : 54, { see: aim }); return true; },
        abort() { drop(B); close("abort"); },
    });
    function done() {
        const r = S.runs.loans; S.task = null; unpin(); if (r) r.anger = Math.min(100, r.anger + B.spill * 3);
        ctx.evil.debug.worked("loans", Math.max(-5, 2 - B.spill)); try { ctx.react.did("evil:couch", { wild: 2, crooked: 1 }, ["feldman", "gold"], "street"); } catch (e) { /* */ }
        C.van = { o: B.van, ux: p.ux, uz: p.uz, t: 0, own: B.own }; drop(B, true); close("done");
        herSay(B.spill > 2 ? "He got wet, he got dizzy, and he said thank you. What's WRONG with people?" : pick(["He waved. He WAVED at me. I'm going to think about that at night.", "It was a very comfortable crime. For him."]), 3.6);
    }
    if (!ok) { C.sc = null; } return ok;
}
const spot = { r: 2.4, first: true, short: "LIFT", pos() { const B = C.set; return B && !C.sc && onFoot() ? { x: B.p.x0 - B.p.ux * 1.4, z: B.p.z0 - B.p.uz * 1.4 } : null; }, label: () => "🛋️ TAKE THE OTHER END", act: () => start() };
on("boot", () => { if (ctx.foot && ctx.foot.addSpot) ctx.foot.addSpot(spot); });
let t = 0; hook("hud", dt => { if ((t -= dt) > 0) return; t = 0.7; stage().catch(e => console.error("[evil] couch", e)); });
on("town:leave", () => { if (C.set && !C.sc) { drop(C.set); C.set = null; } if (C.van) { drop({ g: null, van: C.van.o, own: C.van.own }); C.van = null; } });
ctx.evil.debug.scenes.loans = { ready, start, C, TILT, spot, stage, route };
