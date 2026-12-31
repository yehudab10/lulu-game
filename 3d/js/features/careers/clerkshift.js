// features/careers/clerkshift.js — 🗂️ THE CLERK AT HER WINDOW (plan §6.5; the row + the lines: roles/clerk.js).
// City Hall is features/cityhall's: this file only uses its hooks — `addWindowHook` (golden rule 13: the job is one
// labelled row at every open window, asked for, never in front of what she came for) — and the interiors engine's own
// room (rt.person / rt.choose / rt.lock). Nothing in cityhall is edited.
//
// The shift is INDOORS and is one sequence in the room (engine.js › INDOOR): she goes behind the glass of the window
// with the BACK IN 5 MINUTES sign; the line comes to her one at a time — a person walks up from the lobby (a seeded
// look), puts a FORM on the counter, acts his trouble out; her pick is a gesture, then the STAMP comes down on the form
// (green APPROVED · red DENIED · purple "something else", with a thump), he answers with a gesture of his own, takes
// his form and walks off; "Next!". 3–4 people, then she's back out front: paid by rank inside the career cap, SP,
// her own clothes back. Leaving early (Not now) pays for what was done. Other players in the room (golden rule 11):
// her figure behind the glass in the lanyard (her own update); the line is hers alone — not sent.
import * as THREE from "three";
import { ctx, on, hook } from "../../core/ctx.js";
import { ui } from "../../core/uisfx.js";
import { ensureModels } from "../../models.js";
import { addWindowHook } from "../cityhall/lobby.js";
import CLERK from "./roles/clerk.js";
import { take as takeBent } from "./bent.js";
import * as R from "./rules.js";
import { S, K, live, endShift, pushResult, INDOOR } from "./engine.js";
import { business } from "./desks.js";

const ID = "clerk";
const on_ = () => live(ID);
export const CK = { stats: { served: 0, stamps: 0 }, cur: null, force: {} };
const TOPS = ["#AD1457", "#3949AB", "#00838F", "#EF6C00", "#2E7D32", "#6A1B9A", "#5D4037", "#C62828"];
const BOTTOMS = ["#37474F", "#4E342E", "#283593", "#3F7A55", "#6A4C93"];
const HAIRS = ["#3E2723", "#5D4037", "#212121", "#8D6E63", "#BF8F54", "#9E9E9E"];
const MODEL = { woman: "npcWoman", man: "npcMan", kid: "npcKid" };
const STAMP = { ok: ["#2E7D32", "APPROVED"], no: ["#C62828", "DENIED"], odd: ["#6A1B9A", "??"] };
const wait = (rt, s) => new Promise(res => { let t = 0; const id = setInterval(() => { t += 0.05; if (t >= s || rt.disposed) { clearInterval(id); res(); } }, 50); });

// ── the row at every open window (cityhall's own menu) ──
const label = () => {
    if (!on_()) return null;
    const rec = S().roles[ID];
    return rec ? CLERK.L.rowHeld(CLERK.ranks[rec.rank - 1].name) : CLERK.L.row;
};
for (const w of ["permits", "taxes", "complaints"]) {
    addWindowHook(w, async (rt, who, name, { picked } = {}) => {
        if (!on_()) return false;
        const o = { person: who || null, emoji: CLERK.icon, color: CLERK.color, name };
        if (!picked) {
            // (the only business at this window right now: the clerk still ASKS — and "something else" is his own talk)
            const i = await rt.choose(name, S().roles[ID] ? CLERK.L.welcome(CLERK.ranks[S().roles[ID].rank - 1].title) : "Yes? What do you need?", [label(), "💬 Something else", "Not now"], o);
            if (i === 1) return false;
            if (i !== 0) return true;
        }
        for (let n = 0; n < 6; n++) if (!(await business(rt, CLERK, o)) || rt.disposed) break;
        return true;
    }, 4, label);
}

// ── the form on the counter + the stamp ──
let stampTex = null;
function stampTexture() {
    if (stampTex) return stampTex;
    const c = document.createElement("canvas"); c.width = 384; c.height = 128;
    const g = c.getContext("2d");
    Object.values(STAMP).forEach(([col, word], k) => {
        g.save(); g.translate(k * 128 + 64, 64); g.rotate(-0.22);
        g.strokeStyle = col; g.lineWidth = 9; g.strokeRect(-54, -30, 108, 60);
        g.fillStyle = col; g.font = `900 ${word.length > 6 ? 21 : word.length > 4 ? 27 : 40}px system-ui, sans-serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(word, 0, 2);
        g.restore();
    });
    stampTex = new THREE.CanvasTexture(c); stampTex.colorSpace = THREE.SRGBColorSpace;
    return stampTex;
}
function makeForm(rt, hex, x, z) {
    const g = new THREE.Group(); g.name = "ClerkForm";
    const paper = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.008, 0.46), rt.own(new THREE.MeshStandardMaterial({ color: hex, roughness: 0.9 })));
    g.add(paper);
    const ink = rt.own(new THREE.MeshBasicMaterial({ color: "#5D5D66" }));
    for (let k = 0; k < 5; k++) { const l = new THREE.Mesh(new THREE.BoxGeometry(k === 0 ? 0.16 : 0.22, 0.002, 0.012), ink); l.position.set(k === 0 ? -0.03 : 0, 0.006, -0.14 + k * 0.05); g.add(l); }
    const t = stampTexture().clone(); t.needsUpdate = true; t.repeat.set(1 / 3, 1);
    const mark = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.34), rt.own(new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false })));
    mark.rotation.x = -Math.PI / 2; mark.rotation.z = Math.PI; mark.position.set(0.0, 0.012, -0.03); mark.visible = false;
    g.add(mark); g.userData.mark = mark; g.userData.tex = t;
    g.position.set(x, 1.11, z); g.rotation.y = -0.1;
    rt.set.add(g);
    return g;
}
/** The stamp in her hand (a wooden handle, a rubber block). */
function stampTool() {
    const g = new THREE.Group(); g.name = "ClerkStamp";
    const wood = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.03, 0.09, 10), new THREE.MeshStandardMaterial({ color: "#8D6E4B", roughness: 0.7 }));
    wood.position.set(0, -0.44, 0.06);
    const block = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.035, 0.06), new THREE.MeshStandardMaterial({ color: "#37474F", roughness: 0.6 }));
    block.position.set(0, -0.5, 0.06);
    g.add(wood, block);
    return g;
}

// ── the shift ──
/** Walk a room person to a spot (his `post` callback moves him; resolves when he's there). */
function walk(rt, rec, x, z, speed = 1.5, faceTo = null) {
    return new Promise(res => {
        let t = 0;
        rec.post = (p, dt) => {
            t += dt;
            const q = p.obj.position, dx = x - q.x, dz = z - q.z, m = Math.hypot(dx, dz);
            if (m < 0.06 || t > 7 || rt.disposed) { rec.pose = {}; rec.post = null; if (faceTo) p.face(faceTo.x, faceTo.z, 1, 99); res(); return; }
            const v = Math.min(m, speed * dt); q.x += dx / m * v; q.z += dz / m * v;
            rec.pose = { walk: speed }; p.face(q.x + dx, q.z + dz, dt, 9);
        };
    });
}
/** The OPEN card she hangs over the BACK IN 5 MINUTES sign for as long as she serves (the sign itself is the hall's). */
function openCard(rt, x, z) {
    const c = document.createElement("canvas"); c.width = 256; c.height = 160;
    const g = c.getContext("2d");
    g.fillStyle = "#2E7D32"; g.fillRect(0, 0, 256, 160); g.strokeStyle = "#FFFFFF"; g.lineWidth = 10; g.strokeRect(9, 9, 238, 142);
    g.fillStyle = "#FFFFFF"; g.textAlign = "center"; g.font = "900 78px system-ui, sans-serif"; g.fillText("OPEN", 128, 92); g.font = "700 26px system-ui, sans-serif"; g.fillText("next, please", 128, 130);
    const tex = rt.own(new THREE.CanvasTexture(c)); tex.colorSpace = THREE.SRGBColorSpace;
    // (one-sided, facing the lobby: from her chair she looks THROUGH it at the line, as through the back of any sign on glass)
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 0.62), rt.own(new THREE.MeshStandardMaterial({ map: tex, roughness: 0.8, side: THREE.FrontSide })));
    m.name = "ClerkOpen"; m.position.set(x, 1.45, z); m.scale.setScalar(0.001);
    rt.set.add(m);
    return m;
}
const slot = (win, k) => ({ x: win.x + (k ? 0.16 * (k % 2 ? 1 : -1) : 0), z: win.z - 0.12 + k * 0.82 });
INDOOR[ID] = async function clerkShift(rt, r, o) {
    const sh = S().shift;
    if (!sh || sh.role !== ID) return;
    // her window: the one with the sign (nobody behind it); else the last one
    const wins = rt.hots.filter(h => /^win_/.test(h.id));
    const win = wins.find(h => !h.who) || wins[wins.length - 1];
    if (!win) { endShift("walked"); return; }
    const cz = win.z - 0.95, me = rt.lulu.obj, was = { x: me.position.x, z: me.position.z, ry: me.rotation.y };
    K.indoor = true; rt.lock = true;
    try { await ensureModels(Object.values(MODEL)); } catch (e) { /* a missing model = that caller isn't drawn */ }
    let card = null; const line = [];
    try {
        await rt.say(o.name || r.home.who, r.L.behind, o);
        if (rt.disposed) return;
        me.position.set(win.x + 0.2, 0, cz - 0.62); me.rotation.y = -0.16;
        CK.shot = { rt, x: win.x, z: win.z, cz, k: 0, shake: 0 };
        // she turns the sign: OPEN goes up over "back in 5 minutes"
        card = openCard(rt, win.x, cz + 0.11);
        try { rt.lulu.act("reach"); ui("shutter"); } catch (e) { /* */ }
        for (let k = 0; k <= 10; k++) { card.scale.setScalar(Math.max(0.001, (k / 10) * (1 + Math.sin(k / 10 * Math.PI) * 0.18))); await wait(rt, 0.03); }
        const dice = R.rng((sh.seed ^ 0x9e3779b9) >>> 0);
        const names = ["Katz", "Gross", "Weiss", "Stern", "Fried", "Adler", "Blum", "Roth"];
        // THE LINE: everyone she'll serve this shift is already standing there, one behind the other
        for (let k = sh.i; k < sh.calls.length; k++) {
            const def = r.calls.find(x => x.id === sh.calls[k].id), st = (def && def.stage) || {};
            const nm = names[Math.floor(dice() * names.length)], who = def ? def.who.replace(/\{name\}/g, nm) : "Next";
            const colors = { Top: TOPS[(k * 3 + Math.floor(dice() * 3)) % TOPS.length], Shirt: TOPS[(k * 5 + 1) % TOPS.length], Bottom: BOTTOMS[Math.floor(dice() * BOTTOMS.length)], Hair: HAIRS[(k * 2 + Math.floor(dice() * 2)) % HAIRS.length] };
            const p0 = slot(win, k - sh.i);
            let rec = null;
            try { rec = rt.person("careerLine" + k, MODEL[st.cast] || MODEL.man, { x: p0.x, z: p0.z + 1.6, ry: Math.PI }, { name: who, colors, scale: st.cast === "kid" ? 0.84 : 1, pose: {}, collide: false, faceLulu: false }); } catch (e) { rec = null; }
            line.push({ k, def, st, who, rec });
            if (rec) walk(rt, rec, p0.x, p0.z, 1.3 + (k - sh.i) * 0.1, { x: win.x, z: cz - 0.8 });
        }
        while (sh.i < sh.calls.length && !rt.disposed) {
            const L0 = line.find(x => x.k === sh.i);
            if (!L0 || !L0.def) { pushResult("okay"); continue; }
            const { def, st, who, rec } = L0;
            // the line shuffles forward: he steps up to the glass, the others close up behind him
            const moves = [];
            for (const x of line) if (x.rec && x.k >= sh.i) { const p = slot(win, x.k - sh.i); moves.push(walk(rt, x.rec, p.x, p.z, 1.4, { x: win.x, z: cz - 0.8 })); }
            await moves[0];
            if (rt.disposed) break;
            const form = makeForm(rt, st.form || "#FFF59D", win.x - 0.02, cz + 0.02);
            form.visible = false;
            CK.cur = { rec, form, def, line: line.filter(x => x.rec && x.k >= sh.i).length };
            if (rec) { try { rec.p.act("place"); } catch (e) { /* */ } }
            await wait(rt, 0.35);
            form.visible = true; try { ui("pickup"); } catch (e) { /* */ }
            // while she reads it he acts his trouble out
            let idleI = 0;
            const idler = setInterval(() => { if (rec && !rec.p.acting && ctx.dialogOpen && st.idle && st.idle.length) rec.p.act(st.idle[idleI++ % st.idle.length]); }, 2400);
            const order = def.opts.map((_, k) => k);
            for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(dice() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
            const D = { person: rec || null, emoji: def.emoji, color: r.color };
            const f = CK.force.pick;
            const pick = f ? order.findIndex(k => def.opts[k].q === f) : await rt.choose(who, def.ask, order.map(k => def.opts[k].t).concat(["Not now"]), D);
            clearInterval(idler);
            if (rt.disposed) break;
            if (pick == null || pick < 0 || pick >= order.length) {         // (she closes the window early: he shrugs and goes)
                if (rec) { try { rec.p.act("shrug"); } catch (e) { /* */ } }
                await rt.say(o.name || r.home.who, r.L.early, o);
                form.removeFromParent();
                break;
            }
            const opt = def.opts[order[pick]];
            // her gesture, then THE STAMP: her arm comes down, it lands with a thump, the counter jumps, the mark is on the form
            try { const g = st.lulu && st.lulu[opt.q]; if (g) rt.lulu.act(g); } catch (e) { /* */ }
            await wait(rt, f ? 0.05 : 0.75);
            const arm = me.getObjectByName("Arm_R"), tool = arm ? stampTool() : null;
            if (tool) arm.add(tool);
            try { rt.lulu.act("swing"); } catch (e) { /* */ }
            await wait(rt, f ? 0.05 : 0.3);
            const mk = form.userData.mark, kind = STAMP[opt.stamp] ? opt.stamp : "ok";
            form.userData.tex.offset.x = Object.keys(STAMP).indexOf(kind) / 3;
            mk.visible = true; CK.stats.stamps++;
            if (CK.shot) CK.shot.shake = 1;
            form.userData.jump = 1;
            try { if (ctx.usables && ctx.usables.sound) ctx.usables.sound("bounce"); ui(kind === "ok" ? "reward" : kind === "no" ? "nope" : "pick"); if (rt.particles) rt.particles.burst(form.position, [STAMP[kind][0], "#FFFFFF"], 10, 1.3, 0.035); } catch (e) { /* */ }
            await wait(rt, f ? 0.05 : 0.45);
            if (rec) { try { rec.p.act(opt.q === "well" ? "bow" : opt.q === "bad" ? "facepalm" : kind === "no" ? "no" : "nod"); } catch (e) { /* */ } }
            if (!f) await rt.say(who, opt.say, D);
            if (tool) tool.removeFromParent();
            // 💼 the expediting fee (bent.js): paid through the cap — or the city auditor, said in this room
            if (opt.bent) { try { await takeBent("clerk", CLERK, Math.random(), (w, t) => (f ? Promise.resolve() : rt.say(w, t, D))); } catch (e) { console.error("[careers] bent", e); } }
            if (opt.fact && ctx.react && ctx.react.did) { try { ctx.react.did("careers:" + def.id, { [opt.fact[1]]: 1 }, [], opt.fact[0]); } catch (e) { /* */ } }
            pushResult(opt.q); CK.stats.served++;
            leave(rt, rec, form, win);
            L0.rec = null;
            if (sh.i < sh.calls.length && !f) { try { const next = r.L.next.filter(l => !/thirty-eight/.test(l) || !(ctx.keepsakes && ctx.keepsakes.how())); rt.bubbles.say(next[sh.i % next.length], me, 1.6); } catch (e) { /* */ } await wait(rt, 0.5); }
        }
    } catch (e) { console.error("[careers] clerk shift", e); }
    finally {
        CK.cur = null; K.indoor = false; CK.shot = null;
        for (const x of line) if (x.rec) leave(rt, x.rec, null, win);          // (whoever is still in line goes back to the benches)
        if (card) card.removeFromParent();
        if (!rt.disposed) { me.position.set(was.x, 0, was.z); me.rotation.y = was.ry; rt.lock = false; }
        const s2 = S().shift;
        if (s2 && s2.role === ID) endShift(s2.back ? "done" : "walked");
    }
};
/** He takes his form and walks back into the lobby; gone at the benches. */
function leave(rt, rec, form, win) {
    if (form) { form.removeFromParent(); }
    if (!rec) return;
    const goal = { x: win.x + 1.4, z: win.z + 3.4 };
    let t = 0;
    rec.post = (p, dt) => {
        t += dt;
        const q = p.obj.position, dx = goal.x - q.x, dz = goal.z - q.z, m = Math.hypot(dx, dz);
        if (m < 0.1 || t > 7 || rt.disposed) { rec.post = null; gone(rt, rec); return; }
        const v = Math.min(m, 1.6 * dt); q.x += dx / m * v; q.z += dz / m * v;
        rec.pose = { walk: 1.6 }; p.face(q.x + dx, q.z + dz, dt, 9);
    };
}
function gone(rt, rec) {
    rec.p.obj.removeFromParent();
    const i = rt.people.indexOf(rec); if (i >= 0) rt.people.splice(i, 1);
    if (rt.byId[rec.id] === rec) delete rt.byId[rec.id];
}
on("interior:leave", () => { CK.cur = null; CK.shot = null; });
// 🎬 her window's own shot for the whole shift, from HER side of the glass (she is the hero of her shift): over her
// shoulder from behind the desk — her hands, the form on the counter, the stamp, and the line's FACES through the
// window coming up to it. (The room's follow + talk cameras have no room behind a counter.) Eased in; a small shake when
// the stamp lands; the room's camera is back the moment the shift ends (it is recomputed every frame anyway).
const _eye = new THREE.Vector3(), _at = new THREE.Vector3();
hook("hud", dt => {
    const sh = CK.shot;
    if (!sh || sh.rt.disposed || ctx.state !== "interior") return;
    const cam = (ctx.view && ctx.view.camera) || ctx.camera;
    if (!cam) return;
    const up = innerHeight > innerWidth;
    sh.k = Math.min(1, sh.k + dt * 1.6);
    sh.shake = Math.max(0, sh.shake - dt * 4);
    const e = sh.k * sh.k * (3 - 2 * sh.k), j = sh.shake * sh.shake * 0.035;
    // (looking toward the lobby, +x is screen-LEFT: she sits left of the lens, the window opens to her right)
    _eye.set(sh.x - (up ? 0.6 : 0.6), (up ? 2.08 : 1.8) + Math.sin(sh.rt.t * 60) * j, sh.cz - (up ? 1.24 : 1.2));
    _at.set(sh.x + (up ? 0.16 : -0.05), up ? 1.05 : 1.18, sh.cz + (up ? 0.4 : 0.5));
    cam.position.lerp(_eye, e);
    if (e >= 1) cam.position.copy(_eye);
    cam.lookAt(_at);
    if (cam.isPerspectiveCamera) { const f = up ? 68 : 50; if (Math.abs(cam.fov - f) > 0.5) { cam.fov += (f - cam.fov) * Math.min(1, dt * 4); cam.updateProjectionMatrix(); } }
    // (whoever the room's own camera faded out of ITS way is solid in this picture: the line at her window were ghosts)
    if (e >= 1) try { sh.rt.fadePeople(dt, true); } catch (err) { /* */ }
    // (the form hops when the stamp lands)
    const fm = CK.cur && CK.cur.form;
    if (fm && fm.userData.jump > 0) { fm.userData.jump = Math.max(0, fm.userData.jump - dt * 5); fm.position.y = 1.11 + Math.sin(fm.userData.jump * Math.PI) * 0.035; }
});
export const clerkDebug = { CK, label };
