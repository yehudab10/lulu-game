// features/careers/kollege/klass.js — 🎓 ONE CLASS, played (roadmap 69): she takes her seat, the screen rolls down, the
// professor reads three slides off it (the room fidgets, whispers, one of them is asleep), then the ONE thing she does —
//   hand      hands go up round the room, he picks hers, she answers
//   board     he calls her up: she walks to the chalkboard and plots the points, the line goes up
//   practice  she and a classmate at the front table with the toy bin: offer what he likes, take his "no", bubbles AFTER
//   paddle    DO / DON'T paddles: the whole room holds one up (Ari holds up the wrong one)
// — and the grade. About a minute and a half. The room's own camera is replaced by this file's shots for as long as the
// class runs (a hud hook, like the clerk's window). Classes never pay: nothing here touches the wallet.
import * as THREE from "three";
import { ctx, hook, on } from "../../../core/ctx.js";
import { ui } from "../../../core/uisfx.js";
import { CLASSES, PROFS, WHISPERS, L } from "./data.js";
import { AT, SEAT_Y, GRAPH, CAST_LOOKS } from "./room.js";
CAST_LOOKS.prof = who => { const P = PROFS[who.split(":")[1]]; return P ? { key: MODEL[P.cast] || MODEL.man, colors: P.colors } : null; };

export const KL = { on: false, shot: null, cls: null, beat: "", force: {}, stats: { classes: 0, whispers: 0, slides: 0, bubbles: 0, paddles: 0 }, last: null };
const MODEL = { woman: "npcWoman", man: "npcMan", kid: "npcKid" };
const wait = (rt, s) => (KL.force.fast ? rt.wait(Math.min(s, 0.04)) : rt.wait(s * (KL.force.slow || 1)));
const pick = a => a[Math.floor(Math.random() * a.length)];
const mates = rt => rt.people.filter(r => /^mate\d/.test(r.id));
const act = (rec, g) => { try { rec && rec.p && rec.p.act && rec.p.act(g); } catch (e) { /* */ } };
const luluAct = (rt, g) => { try { rt.lulu.act(g); } catch (e) { /* */ } };

// ── the shots (eye, look-at, lens) — sideways the dialogue box covers the bottom, so they look a little down ──
const up = () => innerHeight > innerWidth;
export const SHOTS = {
    // from the back corner over the class: heads, the screen, him at the lectern — her seat in the middle of it
    room: () => (up() ? [[-1.7, 3.0, -5.3], [0.2, 1.0, 4.6], 62] : [[-4.6, 2.7, -2.6], [0.6, 1.35, 5.6], 50]),
    // the screen, with him beside it reading it
    // (upright: straight down the aisle from the back, wide enough for the whole screen and him — the rows of heads below)
    screen: () => (up() ? [[0.25, 2.15, -3.0], [0.25, 0.75, 5.8], 74] : [[0.2, 1.9, 0.6], [0.9, 1.75, 5.8], 46]),
    // her, at her desk, from the front (the row behind her in the picture)
    her: () => (up() ? [[0.4, 1.75, 2.9], [-1.5, 1.2, 0.2], 46] : [[0.5, 1.5, 2.7], [-1.5, 0.85, 0.2], 40]),
    // the whole class from the front (hands / paddles up)
    // (from the SIDE wall, a little ahead of the rows: every raised hand in profile, clear of its owner's face, the faces
    //  three-quarters to the lens — the wall on their RIGHT: the hand that goes up is the near one)
    faces: () => (up() ? [[-5.3, 2.3, 3.7], [0.5, 0.35, 0.4], 70] : [[-5.4, 1.85, 3.4], [0.7, 0.8, 0.5], 50]),
    // her at the chalkboard, from the side: her arm, the graph, him watching
    board: () => (up() ? [[0.05, 1.95, 0.9], [-0.05, 1.85, 5.86], 66] : [[2.1, 1.7, 1.9], [-0.15, 1.5, 5.86], 46]),
    // the skills corner: the dummy on his stool on the left, her beside him, the dial + his chart between them
    dummy: () => (up() ? [[-4.1, 2.3, 1.5], [-4.15, 1.05, 4.95], 64] : [[-3.5, 3.0, 1.6], [-4.15, 0.6, 4.95], 58]),          // (sideways: from above the front row — his ankle and her hands are over the line box)
    // the front table from the side: the two of them, the toy bin between
    table: () => (up() ? [[1.3, 1.85, 4.1], [-1.9, 1.3, 4.15], 58] : [[1.0, 1.55, 4.1], [-1.9, 0.95, 4.15], 44]),
};
const _eye = new THREE.Vector3(), _at = new THREE.Vector3(), _look = new THREE.Vector3();
let _has = false;
hook("hud", dt => {
    const sh = KL.shot;
    if (!sh || sh.rt.disposed || ctx.state !== "interior") { _has = false; return; }
    const cam = (ctx.view && ctx.view.camera) || ctx.camera;
    if (!cam) return;
    const [e, a, f] = (SHOTS[sh.name] || SHOTS.room)();
    _eye.set(e[0], e[1], e[2]); _at.set(a[0], a[1], a[2]);
    if (!_has || sh.cut) { sh.pos.copy(_eye); _look.copy(_at); sh.cut = false; _has = true; }
    sh.pos.lerp(_eye, Math.min(1, dt * 3.2)); _look.lerp(_at, Math.min(1, dt * 4));
    cam.position.copy(sh.pos); cam.lookAt(_look);
    if (cam.isPerspectiveCamera && Math.abs(cam.fov - f) > 0.3) { cam.fov += (f - cam.fov) * Math.min(1, dt * 5); cam.updateProjectionMatrix(); }
});
export const shot = (rt, name, cut = true) => { if (!("staged" in rt)) Object.defineProperty(rt, "staged", { get: () => !!KL.shot && KL.shot.rt === rt, configurable: true }); if (!KL.shot) KL.shot = { rt, name, cut: true, pos: new THREE.Vector3() }; else { KL.shot.name = name; KL.shot.cut = cut; } };
on("interior:leave", () => { KL.shot = null; KL.on = false; });

// ── small props ──
function paddle(color) {
    const g = new THREE.Group(); g.name = "Paddle";
    const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.22, 6), new THREE.MeshStandardMaterial({ color: "#C9A86A", roughness: 0.7 }));
    stick.position.set(0, -0.55, 0.05);
    const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.014, 18), new THREE.MeshStandardMaterial({ color, roughness: 0.5 }));
    disc.rotation.x = Math.PI / 2; disc.position.set(0, -0.76, 0.05); disc.name = "disc";
    g.add(stick, disc);
    return g;
}
function wand() {
    const g = new THREE.Group(); g.name = "BubbleWand";
    const m = new THREE.MeshStandardMaterial({ color: "#F28482", roughness: 0.5 });
    const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.2, 6), m); stick.position.set(0, -0.54, 0.05);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.01, 6, 16), m); ring.position.set(0, -0.69, 0.05);
    g.add(stick, ring);
    return g;
}
/** A classmate's hand goes UP (the figure's own "wave" pose: these skinned figures are drawn from the pose their update
 *  was given — a limb turned afterwards, in a post step, never reaches the picture). */
export function raise(rec, on2) {
    if (rec.post) return;                                    // (walking somewhere: leave him)
    rec.pose = on2 ? { sit: true, wave: true } : { sit: true };
}
const hold = (person, obj) => { const a = person.limbs && person.limbs.Arm_R; if (a) a.add(obj); return obj; };
/** Soap bubbles drifting up from a point (their own little meshes: they wobble and pop). */
export function bubbles(rt, x, y, z, n = 11) {
    const list = [], shine = new THREE.MeshBasicMaterial({ color: "#FFFFFF", transparent: true, opacity: 0.9 });
    for (let i = 0; i < n; i++) {
        // a thin clear skin in a soap colour, a bright rim (its back faces, a little bigger) and a glint
        const r = 0.04 + Math.random() * 0.05, hue = [0.52, 0.58, 0.83, 0.92, 0.45][i % 5];
        const skin = new THREE.MeshBasicMaterial({ color: new THREE.Color().setHSL(hue, 0.75, 0.82), transparent: true, opacity: 0.22, depthWrite: false });
        const rim = new THREE.MeshBasicMaterial({ color: new THREE.Color().setHSL(hue, 0.9, 0.9), transparent: true, opacity: 0.55, side: THREE.BackSide, depthWrite: false });
        const m = new THREE.Group();
        m.add(new THREE.Mesh(new THREE.SphereGeometry(r, 14, 10), skin), new THREE.Mesh(new THREE.SphereGeometry(r * 1.06, 14, 10), rim));
        const gl = new THREE.Mesh(new THREE.SphereGeometry(r * 0.16, 6, 5), shine); gl.position.set(-r * 0.45, r * 0.5, -r * 0.55); m.add(gl);
        m.position.set(x + (Math.random() - 0.5) * 0.12, y, z + (Math.random() - 0.5) * 0.12);
        m.userData = { t: -i * 0.1, vx: (Math.random() - 0.5) * 0.3, vz: 0.3 + Math.random() * 0.45, ph: Math.random() * 6 };
        m.visible = false; rt.add(m); list.push(m);
    }
    KL.stats.bubbles += n;
    (rt.data.bubbles || (rt.data.bubbles = [])).push(...list);
}
export function tickRoom(rt, dt) {
    // the big dial's needle eases to where it's been sent (the nursing class: kind "dummy")
    const d = rt.data;
    if (d.dial && (Math.abs((d.dialTo || 0) - (d.dialV || 0)) > 0.003 || d.dialDirty)) { d.dialV = (d.dialV || 0) + ((d.dialTo || 0) - (d.dialV || 0)) * Math.min(1, dt * 3.5); d.dialDirty = false; try { d.dial.redraw(); } catch (e) { /* */ } }
    const B = rt.data.bubbles;
    if (!B || !B.length) return;
    for (let i = B.length - 1; i >= 0; i--) {
        const m = B[i], u = m.userData; u.t += dt;
        if (u.t < 0) continue;
        m.visible = true;
        m.position.x += (u.vx + Math.sin(u.t * 3 + u.ph) * 0.12) * dt; m.position.z += u.vz * dt * 0.6; m.position.y += (0.45 - u.t * 0.08) * dt;
        const s = 1 + Math.sin(u.t * 9 + u.ph) * 0.06; m.scale.set(s, 2 - s, s);
        if (u.t > 3.2) { m.removeFromParent(); B.splice(i, 1); }
    }
}

/** A person of the room walks to a point (his `post` moves him). */
function walk(rt, rec, x, z, speed = 1.5, face = null) {
    return new Promise(res => {
        let t = 0; const was = rec.pose;
        rec.post = (p, dt) => {
            t += dt;
            const q = p.obj.position, dx = x - q.x, dz = z - q.z, m = Math.hypot(dx, dz);
            if (m < 0.06 || t > 8 || rt.disposed) { rec.pose = {}; rec.post = null; if (face) p.face(face.x, face.z, 1, 99); res(was); return; }
            const v = Math.min(m, speed * dt); q.x += dx / m * v; q.z += dz / m * v; q.y = 0;
            rec.pose = { walk: speed }; p.face(q.x + dx, q.z + dz, dt, 9);
        };
    });
}
/** Lulu walks somewhere in the class (the engine's own cutscene walk), then stands exactly there. */
async function goTo(rt, x, z, ry) {
    const me = rt.lulu.obj;
    if (!KL.force.fast) await rt.walkTo(x, z, 4);
    me.position.set(x, 0, z); if (ry != null) me.rotation.y = ry;
}
// (her row's bench + desk stop being walls to her while she sits in it: the room's collision would shove her off the seat)
const sit = (rt, on2) => { const me = rt.lulu.obj; if (on2) rt.faceTo = null; for (const c of rt.cols) if (c.id === "seat1-1" || c.id === "desk1-1") c.on = !on2; if (on2) { me.position.set(AT.seat.x, 0.07, AT.seat.z - 0.06); me.rotation.y = 0; rt.luluPose = { sit: true }; } else { me.position.y = 0; rt.luluPose = null; } };

/** Run class `id` in the Kollege's room. → { right, cls } (the caller records it). */
export async function runClass(rt, id) {
    const C = CLASSES[id], P = PROFS[C.prof];
    if (!C || KL.on) return null;
    KL.on = true; KL.cls = id; KL.beat = "seat"; rt.lock = true;
    const d = rt.data, me = rt.lulu;
    let prof = null, right = 0;
    const ms = mates(rt);
    const PO = () => ({ person: prof, emoji: "🎓", color: "#7A1F2B" }), ME = { person: me, emoji: "💁‍♀️", color: "#E91E63" };
    const say = (who, text, o, auto) => rt.say(who, text, Object.assign({ auto: KL.force.fast ? 0.01 : auto || 0 }, o));
    let fidget = null;
    try {
        // her seat; the bell; he comes in from the side door and the screen rolls down on the cover slide
        await goTo(rt, AT.aisle.x, AT.aisle.z, -Math.PI / 2);
        sit(rt, true);
        shot(rt, "room");
        d.slide = { cover: true, code: C.code, title: C.name, by: P.full }; d.screen.redraw(); d.screenTo = 1;
        try { ui("bell"); } catch (e) { /* */ }
        prof = rt.person("prof", MODEL[P.cast] || MODEL.man, { x: 5.4, z: 4.9, ry: -Math.PI / 2 }, { name: P.name, colors: P.colors, faceLulu: false, collide: false });
        prof.castId = "prof:" + C.prof;
        await walk(rt, prof, AT.prof.x, AT.prof.z, 1.5, { x: AT.prof.x, z: 0 });
        KL.beat = "open";
        // (the room's life while he talks: someone whispers, someone yawns, the one at the back nods off)
        const sleeper = ms[ms.length - 1];
        if (sleeper) sleeper.pose = { sit: true };
        fidget = setInterval(() => {
            if (rt.disposed || !KL.on) return;
            const r = pick(ms.filter(x => x !== sleeper && !x.post && !x.busy));
            if (!r) return;
            const k = Math.random();
            if (k < 0.4) { act(r, pick(["yawn", "look", "sigh", "shrug"])); }
            else if (k < 0.75 && !ctx.dialogOpen) { try { rt.bubble(pick(WHISPERS), r.p.obj, 2.2); KL.stats.whispers++; } catch (e) { /* */ } act(r, "gab"); }
            else act(r, "nod");
        }, 2300);
        act(prof, "gab");
        await say(P.name, C.open, PO());
        if (rt.disposed) return null;
        // THE SLIDES: he turns to the screen and reads it. All of it.
        for (const [i, s] of C.slides.entries()) {
            KL.beat = "slide" + (i + 1);
            d.slide = Object.assign({ n: i + 2, of: C.slides.length }, s); d.screen.redraw(); KL.stats.slides++;
            try { ui("tick"); } catch (e) { /* */ }
            shot(rt, i === 1 ? "her" : "screen");
            try { prof.p.face(AT.board.x + 1.2, AT.board.z, 1, 99); } catch (e) { /* */ }
            act(prof, "point");
            if (i === 1) { luluAct(rt, "write"); }
            await say(P.name, s.say || `${s.title}.`, PO());
            if (rt.disposed) return null;
        }
        try { prof.p.face(AT.prof.x, 0, 1, 99); } catch (e) { /* */ }
        // HER PART
        KL.beat = "do";
        shot(rt, C.kind === "practice" ? "room" : "faces");
        act(prof, "point");
        await say(P.name, C.ask, PO());
        if (rt.disposed) return null;
        const answer = async (r, k) => {
            const f = KL.force.picks ? KL.force.picks[k] : null;
            const order = r.opts.map((_, i) => i);
            if (f == null) for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
            const i = f != null ? order.findIndex(x => !!r.opts[x][1] === (f === "right")) : await rt.choose(C.kind === "practice" ? "LULU" : P.name, r.ask, order.map(x => r.opts[x][0]), C.kind === "practice" ? ME : PO());
            return r.opts[order[Math.max(0, i)]] || r.opts[0];
        };
        if (C.kind === "hand") {
            for (const [k, r] of C.rounds.entries()) {
                KL.beat = "hand" + (k + 1);
                shot(rt, "faces");
                const upNow = ms.filter((_, i) => (i + k) % 2 === 0);          // (half the room knows; a different half each time)
                for (const x of upNow) raise(x, true);
                await wait(rt, 0.7);                           // (hands go UP before his question is: a figure's pose doesn't change under a line)
                const o = await answer(r, k);
                if (rt.disposed) return null;
                rt.luluPose = { sit: true, wave: true }; shot(rt, "her");
                await wait(rt, 0.7);
                act(prof, "point");
                for (const x of upNow) raise(x, false);
                await say("LULU", o[0].replace(/^\S+\s/, ""), ME);
                rt.luluPose = { sit: true };
                if (o[1]) { right++; act(pick(ms), "clap"); try { ui("reward"); } catch (e) { /* */ } } else { try { ui("nope"); } catch (e) { /* */ } }
                shot(rt, "screen"); act(prof, o[1] ? "nod" : "facepalm");
                await say(P.name, o[1] ? r.yes : r.no, PO());
                if (rt.disposed) return null;
            }
        } else if (C.kind === "board") {
            // up she goes: the screen rolls away, the chalkboard has the axes on it
            d.graph = { title: C.board.title, days: C.board.days, max: C.board.max, dots: [] }; d.board.redraw(); d.screenTo = 0;
            sit(rt, false); me.obj.position.set(AT.aisle.x, 0, AT.aisle.z);
            shot(rt, "board");
            // (she stands at the dot she's about to plot: a step along the board each time, her arm to it)
            const dotX = k => AT.board.x + (0.5 - (GRAPH.x0 + (GRAPH.x1 - GRAPH.x0) * (k + 0.5) / C.board.days.length)) * AT.board.w;
            await goTo(rt, dotX(0) - 0.5, AT.boardStand.z, 0.5);
            for (const [k, r] of C.rounds.entries()) {
                KL.beat = "plot" + (k + 1);
                if (k) { rt.faceTo = null; await goTo(rt, dotX(k) - 0.5, AT.boardStand.z, 0.5); }
                rt.faceTo = { x: dotX(k) + 0.2, z: AT.board.z + 0.5 };               // (three-quarters to the board, toward the dot)
                const o = await answer(r, k);
                if (rt.disposed) return null;
                luluAct(rt, "reach"); try { ui("pick"); } catch (e) { /* */ }
                await wait(rt, 0.35);
                if (o[1]) { d.graph.dots[k] = { v: C.board.data[k], ok: true }; right++; }
                else d.graph.dots[k] = { miss: o[2] };
                d.board.redraw();
                await wait(rt, 0.5);
                act(prof, o[1] ? "nod" : "facepalm"); if (o[1]) act(pick(ms), "clap");
                await say(P.name, o[1] ? r.yes : r.no, PO());
                if (rt.disposed) return null;
                if (!o[1]) { act(prof, "point"); d.graph.dots[k].v = C.board.data[k]; d.graph.dots[k].ok = false; d.board.redraw(); await wait(rt, 0.4); }
            }
            KL.beat = "plotted";
            await wait(rt, 0.6);
            rt.faceTo = null;
            await goTo(rt, AT.aisle.x, AT.aisle.z, -Math.PI / 2); sit(rt, true); shot(rt, "room");
        } else if (C.kind === "practice") {
            const mate = rt.byId.mate0, T = AT.table, home = mate ? { x: mate.p.obj.position.x, z: mate.p.obj.position.z, y: mate.p.obj.position.y } : null;
            sit(rt, false); me.obj.position.set(AT.aisle.x, 0, AT.aisle.z);
            d.screenTo = 0;
            if (mate) { mate.busy = true; mate.pose = {}; mate.p.obj.position.set(0.55, 0, AT.rows[0]); walk(rt, mate, AT.tableMate.x, AT.tableMate.z, 1.5, { x: T.x, z: 0 }); }
            await goTo(rt, AT.tableHer.x, AT.tableHer.z, 0);
            rt.faceTo = { x: AT.tableMate.x, z: AT.tableMate.z };
            shot(rt, "table");
            let tool = null;
            for (const [k, r] of C.rounds.entries()) {
                KL.beat = "practice" + (k + 1);
                if (k === 2 && mate) act(mate, "place");
                const o = await answer(r, k);
                if (rt.disposed) return null;
                if (tool) { tool.removeFromParent(); tool = null; }
                if (o[2] === "bubbles") { tool = hold(me, wand()); luluAct(rt, "give"); await wait(rt, 0.45); bubbles(rt, T.x + 0.1, 1.45, AT.tableHer.z + 0.45); try { ui("reward"); } catch (e) { /* */ } if (mate) mate.pose = { cheer: true }; }
                else if (o[2] === "ok") { luluAct(rt, "nod"); await wait(rt, 0.4); if (mate) { mate.pose = { cheer: true }; mate.bounce = 1.6; } }
                else { luluAct(rt, o[2] === "write" ? "write" : o[2] === "talk" ? "gab" : "give"); await wait(rt, 0.4); if (mate) act(mate, o[2] === "push" || o[2] === "write" ? "no" : "shrug"); try { ui("nope"); } catch (e) { /* */ } }
                if (o[1]) right++;
                await wait(rt, 0.9);
                await say(o[1] ? "MENDY" : "MENDY", o[1] ? r.yes : r.no, { person: mate || prof, emoji: "🙂", color: "#3F7CAC" });
                if (mate) mate.pose = {};
                if (rt.disposed) return null;
            }
            if (tool) tool.removeFromParent();
            KL.beat = "practiced"; rt.faceTo = null;
            if (mate && home) { walk(rt, mate, 0.55, AT.rows[0], 1.6).then(() => { mate.p.obj.position.set(home.x, home.y, home.z); mate.p.obj.rotation.y = 0; mate.pose = { sit: true }; mate.busy = false; }); }
            await goTo(rt, AT.aisle.x, AT.aisle.z, -Math.PI / 2); sit(rt, true); shot(rt, "room");
        } else if (C.kind === "dummy") {
            // 🩺 THE SKILLS CORNER: she goes up to the practice dummy — the cuff, the dial, his chart (her hands, three times)
            const DU = C.dummy, cuff = d.cuff;
            const putCuff = where => { const c = (d.cuffAt || {})[where] || (d.cuffAt || {}).arm; if (!c || !cuff) return; cuff.position.set(c.p[0], c.p[1], c.p[2]); cuff.quaternion.copy(c.q); cuff.scale.setScalar(c.s); cuff.visible = true; };
            sit(rt, false); me.obj.position.set(AT.aisle.x, 0, AT.aisle.z);
            d.screenTo = 0; d.chartRows = []; d.chart.redraw(); d.dialRead = ""; d.dialTo = 0; if (cuff) cuff.visible = false;
            await goTo(rt, AT.aisle.x, 3.4, null); await goTo(rt, AT.dummyHer.x, 3.5, null); await goTo(rt, AT.dummyHer.x, AT.dummyHer.z, null);
            rt.faceTo = { x: AT.dummy.x + 0.5, z: AT.dummy.z - 1.2 };                // (three-quarters to the lens, the dummy at her side)
            shot(rt, "dummy");
            // HER HANDS (each held while Mrs. Pollak answers, so it reads; friends see them too — room.js › shareBits):
            //   the cuff: both hands out to wrap it (crouched for his ankle, arms up for the "hat") · the dial: she squeezes the
            //   bulb while the needle climbs · the chart: she steps to the stand, pen out, and the line appears
            const rest = () => { rt.luluPose = null; me.obj.scale.y = 1; };
            const toHim = { x: AT.dummy.x + 0.15, z: AT.dummy.z - 0.35 };
            let bulb = null, pen = null;
            for (const [k, r] of C.rounds.entries()) {
                KL.beat = "dummy" + (k + 1);
                const o = await answer(r, k);
                if (rt.disposed) return null;
                try { ui("pick"); } catch (e) { /* */ }
                if (k === 0) {
                    rt.faceTo = toHim;
                    await wait(rt, 0.35);
                    rt.luluPose = o[2] === "head" ? { cheer: true } : { stop: true }; if (o[2] === "ankle") me.obj.scale.y = 0.74;
                    await wait(rt, 0.5);
                    putCuff(o[2]);
                }
                if (k === 1) {
                    rt.faceTo = o[1] ? { x: AT.dial.x, z: AT.dial.z } : { x: 0, z: 0 };          // (a wrong pick: she pumps, looking somewhere else)
                    bulb = hold(me, new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 8), new THREE.MeshStandardMaterial({ color: "#2B2440", roughness: 0.6 }))); bulb.position.set(0, -0.5, 0.06);
                    rt.luluPose = { clap: true };
                    d.dialTo = 0.62; await wait(rt, 1.1); d.dialTo = o[1] ? DU.v : 0; await wait(rt, 1.0);
                    if (o[1]) { d.dialRead = DU.read; d.dialDirty = true; }
                }
                if (k === 2) {
                    if (bulb) { bulb.removeFromParent(); bulb = null; }
                    rest(); rt.faceTo = null;
                    if (o[1]) {
                        await goTo(rt, AT.chartHer.x, AT.chartHer.z, null);
                        rt.faceTo = { x: AT.dial.x - 0.1, z: AT.dial.z + 0.05 };
                        pen = hold(me, new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.16, 6), new THREE.MeshStandardMaterial({ color: "#1F4E8C", roughness: 0.5 }))); pen.position.set(0, -0.56, 0.05);
                        await wait(rt, 0.35);
                        rt.luluPose = { point: true };
                        await wait(rt, 0.55);
                        d.chartRows = [DU.row]; d.chart.redraw();
                    } else { luluAct(rt, "shrug"); await wait(rt, 0.5); }
                }
                if (o[1]) { right++; act(pick(ms), "clap"); try { ui("reward"); } catch (e) { /* */ } } else { try { ui("nope"); } catch (e) { /* */ } }
                await wait(rt, 0.5);
                act(prof, o[1] ? "nod" : "facepalm");
                await say(P.name, o[1] ? r.yes : r.no, PO());
                if (rt.disposed) return null;
                // (a wrong cuff comes off and goes where it belongs: she's shown once)
                if (k === 0) { rest(); if (!o[1]) { putCuff("arm"); await wait(rt, 0.4); } rt.faceTo = { x: AT.dummy.x + 0.5, z: AT.dummy.z - 1.2 }; }
                if (k === 1) { rest(); if (bulb) { bulb.removeFromParent(); bulb = null; } rt.faceTo = { x: AT.dummy.x + 0.5, z: AT.dummy.z - 1.2 }; }
                if (k === 2) { rest(); if (pen) { pen.removeFromParent(); pen = null; } if (!o[1]) { d.chartRows = [DU.row]; d.chart.redraw(); await wait(rt, 0.4); } }
            }
            rest();
            KL.beat = "dummied";
            await wait(rt, 0.6);
            rt.faceTo = null;
            await goTo(rt, AT.dummyHer.x, 3.5, null); await goTo(rt, AT.aisle.x, 3.4, null);
            await goTo(rt, AT.aisle.x, AT.aisle.z, -Math.PI / 2); sit(rt, true); shot(rt, "room");
            if (cuff) cuff.visible = false; d.dialTo = 0; d.dialRead = ""; d.dialDirty = true;
        } else if (C.kind === "paddle") {
            const P2 = new Map();
            for (const x of ms) P2.set(x, hold(x.p, paddle("#9AA0AA")));
            const mine = hold(me, paddle("#9AA0AA"));
            for (const [k, r] of C.rounds.entries()) {
                KL.beat = "paddle" + (k + 1);
                shot(rt, "faces");
                const o = await answer(r, k);
                if (rt.disposed) return null;
                const rightIsDo = !/DON'T/.test(r.opts.find(x => x[1])[0]);
                const col = isDo => (isDo ? "#2E9E4F" : "#D62828");
                const herDo = !/DON'T/.test(o[0]);
                mine.getObjectByName("disc").material.color.set(col(herDo)); rt.luluPose = { sit: true, wave: true };
                ms.forEach((x, i) => { const wrong = i === 6; P2.get(x).getObjectByName("disc").material.color.set(col(wrong ? !rightIsDo : rightIsDo)); raise(x, true); });
                KL.stats.paddles++;
                try { ui(o[1] ? "reward" : "nope"); } catch (e) { /* */ }
                await wait(rt, 1.3);
                if (o[1]) right++;
                act(prof, o[1] ? "nod" : "no");
                await say(P.name, (o[1] ? r.yes : r.no) + (k === 0 ? " Ari. The OTHER paddle." : ""), PO());
                rt.luluPose = { sit: true }; for (const x of ms) raise(x, false);
                if (rt.disposed) return null;
            }
            mine.removeFromParent(); for (const p of P2.values()) p.removeFromParent();
        }
        // the grade; the bell
        KL.beat = "grade";
        const grade = right >= 3 ? "A" : right >= 2 ? "B" : "F";
        d.slide = { cover: true, code: grade === "F" ? "SEE ME" : `GRADE: ${grade}`, title: C.name, by: grade === "F" ? "tomorrow, same seat" : `${right} of 3 · ${P.name}` }; d.screen.redraw(); d.screenTo = 1;
        shot(rt, "screen");
        act(prof, grade === "F" ? "sigh" : "clap");
        await say(P.name, C.close[grade], PO());
        if (rt.disposed) return null;
        try { ui("bell"); } catch (e) { /* */ }
        shot(rt, "room");
        await say(P.name, L.dismissed, PO(), 1.6);
        KL.stats.classes++; KL.last = { cls: id, right, grade };
        return { cls: id, right };
    } catch (e) { console.error("[kollege] class", e); return null; }
    finally {
        if (fidget) clearInterval(fidget);
        KL.on = false; KL.beat = ""; KL.cls = null;
        if (!rt.disposed) {
            d.screenTo = 0; d.graph = null; try { d.board.redraw(); } catch (e) { /* */ }
            for (const x of ms) { x.pose = { sit: true }; x.busy = false; }
            rt.faceTo = null; rt.lulu.obj.scale.y = 1;
            sit(rt, false); rt.lulu.obj.position.set(AT.aisle.x, 0, AT.aisle.z); rt.lulu.obj.rotation.y = Math.PI;
            // he packs up and goes out the way he came
            if (prof) walk(rt, prof, 5.4, 4.9, 1.6).then(() => { try { prof.p.obj.removeFromParent(); const i = rt.people.indexOf(prof); if (i >= 0) rt.people.splice(i, 1); if (rt.byId.prof === prof) delete rt.byId.prof; } catch (e) { /* */ } });
            rt.lock = false;
        }
        KL.shot = null;
    }
}
/** Mendy miming a trampoline (practice, round 2): a bounce the room's tick applies. */
export function tickMates(rt, dt) {
    for (const r of rt.people) if (r.bounce > 0) { r.bounce = Math.max(0, r.bounce - dt); r.p.obj.position.y = Math.abs(Math.sin(r.bounce * 9)) * 0.16 * Math.min(1, r.bounce * 2); }
}
