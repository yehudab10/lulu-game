// features/careers/session.js — 🧩 A SESSION in the Learning Lab (roadmap 69; the row, the children, every line:
// roles/bt.js — read its header first: THE TONE RULE). The Kollege's hall is kollege/room.js: the Lab is its corner by
// the door (the rug, the trampoline, the toy shelf, Mrs. Adler on her very small chair, the waiting bench).
//
// What a player SEES: the child comes in with a parent (who takes the bench and hovers) and a brother or sister (who
// wants a turn), goes straight to the rug and their own game. Lulu sits down on the rug. SIX moments are hers:
//   join   their game first        offer  hold up two things, they choose (bubbles really float)
//   teach  show once, then WAIT (a gold star pops each time the child asks by themselves — count them)
//   no     the child says no and heads for the trampoline → okay: every branch ends with bouncing, her counting
//   tally  the clipboard: how many stars did she see?      note   the session note Mrs. Adler reads
// Then the family goes home and Mrs. Adler says how it went: paid by rank inside the career cap (engine.js), one more
// session on her fieldwork chart (rules.js › n.btSessions — the BCBA path counts them).
// A shift = one session (`indoor`): engine.js › INDOOR.bt. The game's own people only: nothing here touches another player.
import * as THREE from "three";
import { ctx, on } from "../../core/ctx.js";
import { ui } from "../../core/uisfx.js";
import BT from "./roles/bt.js";
import * as R from "./rules.js";
import { S, K, endShift, pushResult, INDOOR } from "./engine.js";
import { AT, HOOKS, CAST_LOOKS } from "./kollege/room.js";
// 🌍 what a friend in the hall draws for "bt:<child>:<kid | mom | dad | sib>" (together/rooms.js)
CAST_LOOKS.bt = who => {
    const [, id, part] = who.split(":"), c = BT.calls.find(x => x.id === id), st = (c && c.stage) || {};
    if (!c) return null;
    if (part === "kid") return { key: "npcKid", colors: st.colors || null, scale: 0.82 };
    if (part === "sib") return { key: "npcKid", colors: { Top: "#F6BD60", Bottom: "#3A3550", Hair: (st.colors && st.colors.Hair) || "#5D4037" }, scale: 0.94 };
    return part === "mom" ? { key: "npcWoman", colors: { Top: "#7B6FA6", Bottom: "#3A3550", Hair: "#5D4037" } } : { key: "npcMan", colors: { Top: "#5B7C99", Bottom: "#2F2F36", Hair: "#3E2723" } };
};
import { KL, SHOTS, shot, bubbles } from "./kollege/klass.js";

const ID = "bt";
export const SE = { on: false, beat: "", last: null, force: {}, stats: { sessions: 0, stars: 0, bounces: 0 }, cur: null };
const MODEL = { woman: "npcWoman", man: "npcMan", kid: "npcKid" };
const PTS = { well: 2, okay: 1, bad: 0 };
/** The session's quality from her six moments: 10+ of 12 = well · 6+ = okay · less = bad. */
export const sessionQ = qs => { const n = qs.reduce((s, q) => s + (PTS[q] || 0), 0); return n >= 10 ? "well" : n >= 6 ? "okay" : "bad"; };
const up = () => innerHeight > innerWidth;
const wait = (rt, s) => rt.wait(s * (SE.force.slow || 1));
const pickOf = (list, dice) => list[Math.floor(dice() * list.length)];

// ── the Lab's shots (the class's camera hook draws them: kollege/klass.js › SHOTS) ──
Object.assign(SHOTS, {
    // the whole corner from the hall: the rug, the two of them, the bench with the parent, Mrs. Adler on her chair
    lab: () => (up() ? [[1.5, 2.7, -0.4], [3.5, 0.55, -4.3], 62] : [[0.9, 2.2, -1.1], [3.7, 0.6, -4.2], 50]),
    // the two of them on the rug, through the gap in the fence: both faces, the toy shelf behind
    // (from the gap in the fence, inside the Lab: the two of them side by side facing the lens, the game in front of them)
    rug: () => (up() ? [[3.1, 2.2, -1.1], [3.1, 0.45, -3.95], 66] : [[3.2, 0.95, -2.55], [3.2, 0.42, -3.95], 56]),
    // the trampoline
    // the trampoline: the child bouncing on the left, her beside it by the shelf — both three-quarters to the lens
    tramp: () => (up() ? [[2.3, 1.5, -2.55], [2.4, 0.95, -4.75], 62] : [[2.15, 1.2, -2.85], [2.4, 0.85, -4.75], 54]),
    // the bench: the parent, the brother or sister beside it
    bench: () => (up() ? [[3.5, 1.45, -2.75], [5.25, 0.85, -3.0], 54] : [[3.6, 1.15, -2.9], [5.3, 0.82, -3.02], 46]),
    // the debrief: she stands beside Mrs. Adler's small chair, both three-quarters to the lens
    // (ci/polish4: upright a little wider and aimed higher — her head sat under the coin chip)
    debrief: () => (up() ? [[3.95, 1.55, -2.0], [4.08, 1.1, -4.9], 74] : [[3.9, 1.35, -2.4], [4.1, 1.05, -4.9], 50]),
    // the "no": her on the rug and the child on the trampoline in one picture
    noShot: () => (up() ? [[2.8, 2.6, -0.5], [2.8, 0.5, -4.4], 76] : [[3.1, 1.6, -2.15], [2.8, 0.1, -4.5], 62]),
    // the goodbye at the Lab's gate, from the side: the child waving, the parent's hand, her face
    bye: () => (up() ? [[0.45, 1.5, -2.85], [3.1, 0.85, -2.8], 56] : [[1.4, 1.25, -2.85], [3.1, 0.85, -2.8], 52]),
    // Mrs. Adler on the very small chair
    // Mrs. Adler on the very small chair — off to the right of the picture: the clipboard is drawn on the left / above
    adler: () => (up() ? [[4.1, 1.45, -2.55], [4.65, 1.12, -4.85], 56] : [[4.2, 0.95, -3.3], [5.15, 0.55, -4.85], 46]),
});

// ── small props ──
/** A gold star that pops over the child's head and floats up: one independent ask (she counts them for the tally). */
export function star(rt, at) {
    const sh = new THREE.Shape();
    for (let i = 0; i < 10; i++) { const r = i % 2 ? 0.045 : 0.11, a = -Math.PI / 2 + i * Math.PI / 5; sh[i ? "lineTo" : "moveTo"](Math.cos(a) * r, -Math.sin(a) * r); }
    const m = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.03, bevelEnabled: false }), new THREE.MeshStandardMaterial({ color: "#FFC93C", emissive: "#FFB300", emissiveIntensity: 0.7, roughness: 0.4, transparent: true }));
    m.position.set(at.x, at.y + 0.95, at.z + 0.1); m.userData = { t: 0, y0: at.y + 0.95 };
    rt.add(m); (rt.data.stars || (rt.data.stars = [])).push(m);
    SE.stats.stars++;
    try { ui("reward"); } catch (e) { /* */ }
}
/** What the child is playing with when she walks in (a few bright boxes: a line of trains, an easel, dinosaurs, a
 *  xylophone, a tower) — on the rug beside them. */
export function gameProps(rt, game, x, z) {
    const g = new THREE.Group(); g.name = "Game_" + game;
    const box = (c, w, h, d, px, py, pz, ry = 0) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshStandardMaterial({ color: c, roughness: 0.6 })); m.position.set(px, py, pz); m.rotation.y = ry; g.add(m); return m; };
    const cyl = (c, r, h, px, py, pz, rx = 0) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 12), new THREE.MeshStandardMaterial({ color: c, roughness: 0.6 })); m.position.set(px, py, pz); m.rotation.x = rx; g.add(m); return m; };
    if (game === "trains") { ["#E63946", "#457B9D", "#E9C46A", "#2A9D8F", "#F4A261"].forEach((c, k) => { box(c, 0.16, 0.11, 0.09, -0.36 + k * 0.19, 0.075, 0, 0); cyl("#22303C", 0.03, 0.1, -0.41 + k * 0.19, 0.03, 0, Math.PI / 2); cyl("#22303C", 0.03, 0.1, -0.31 + k * 0.19, 0.03, 0, Math.PI / 2); }); cyl("#22303C", 0.025, 0.07, -0.36, 0.16, 0); }
    else if (game === "paint") { box("#C9A86A", 0.04, 0.7, 0.04, -0.2, 0.35, 0.05); box("#C9A86A", 0.04, 0.7, 0.04, 0.2, 0.35, 0.05); box("#FFFDF5", 0.5, 0.4, 0.02, 0, 0.5, 0); box("#8E44AD", 0.3, 0.2, 0.025, -0.04, 0.52, 0.004); box("#C39BD3", 0.14, 0.1, 0.027, 0.1, 0.42, 0.005); ["#8E44AD", "#E63946", "#F1C40F"].forEach((c, k) => cyl(c, 0.04, 0.07, -0.12 + k * 0.12, 0.035, 0.3)); }
    else if (game === "dinos") { [["#2E7D32", 0], ["#F4A261", 0.34], ["#457B9D", -0.3]].forEach(([c, dx], k) => { box(c, 0.2, 0.12, 0.09, dx, 0.13, k * 0.12 - 0.1, k); box(c, 0.07, 0.08, 0.07, dx + 0.12, 0.22, k * 0.12 - 0.1, k); box(c, 0.03, 0.08, 0.03, dx - 0.05, 0.04, k * 0.12 - 0.07); box(c, 0.03, 0.08, 0.03, dx + 0.05, 0.04, k * 0.12 - 0.13); }); }
    else if (game === "music") { box("#8D6E4B", 0.56, 0.04, 0.2, 0, 0.06, 0, 0); ["#E63946", "#F4A261", "#E9C46A", "#2A9D8F", "#457B9D", "#8E44AD"].forEach((c, k) => box(c, 0.07, 0.025, 0.24 - k * 0.022, -0.22 + k * 0.09, 0.095, 0)); cyl("#C9A86A", 0.012, 0.2, 0.2, 0.14, 0.16, 1.2); }
    else { ["#E63946", "#457B9D", "#E9C46A", "#2A9D8F", "#F4A261", "#8E44AD"].forEach((c, k) => box(c, 0.16, 0.16, 0.16, (k % 2) * 0.03, 0.08 + k * 0.16, 0, k * 0.4)); }
    g.position.set(x, 0.02, z); rt.add(g);
    return g;
}
/** The room's tick: stars rise and fade; a child on the trampoline bounces. (kollege/index.js calls it.) */
/** ci/polish4: the five-year-old's build (broader than the kid figure scaled down evenly, a bigger head) — applied to
 *  whatever figure he is right now (a figure can be swapped for its finished model after it spawned). */
export function kidBuild(rec) {
    const o = rec && rec.p && rec.p.obj;
    if (!o || o.userData.p4kid === o.uuid) return;
    o.scale.set(0.98, 0.82, 0.98);
    const hd = rec.p.limbs && rec.p.limbs.Head; if (hd) hd.scale.multiplyScalar(1.18);
    o.userData.p4kid = o.uuid;
}
export function tickLab(rt, dt) {
    for (const id of ["btKid", "bcKid"]) if (rt.byId && rt.byId[id]) kidBuild(rt.byId[id]);
    const st = rt.data.stars;
    if (st) for (let i = st.length - 1; i >= 0; i--) {
        const m = st[i], u = m.userData; u.t += dt;
        const k = u.t / 4.6, s = (k < 0.1 ? k / 0.1 * 1.3 : 1 + Math.sin(u.t * 8) * 0.06) * 1.7;
        m.scale.setScalar(s); m.position.y = u.y0 + Math.min(u.t, 1.2) * 0.2; m.rotation.y = u.t * 2.2; m.material.opacity = k < 0.7 ? 1 : Math.max(0, 1 - (k - 0.7) / 0.3);
        if (k >= 1) { m.removeFromParent(); st.splice(i, 1); }
    }
    const c = SE.cur;
    if (c && c.bounce && c.kid && !rt.disposed) {
        c.bt = (c.bt || 0) + dt;
        const ph = (c.bt * 1.9) % 1, y = 4 * ph * (1 - ph);
        c.kid.p.obj.position.y = 0.27 + y * 0.34;
        const mat = rt.data.tramp && rt.data.tramp.getObjectByName("mat"); if (mat) mat.position.y = 0.25 - (ph < 0.12 || ph > 0.88 ? 0.05 : 0);
        if (ph < c.lastPh) { SE.stats.bounces++; c.count = (c.count || 0) + 1; }
        c.lastPh = ph;
    }
}
/** A person of the room walks along points (his `post` moves him). */
export function walk(rt, rec, pts, speed = 1.6, face = null) {
    return new Promise(res => {
        let t = 0, i = 0;
        rec.post = (p, dt) => {
            t += dt;
            const [x, z] = pts[i], q = p.obj.position, dx = x - q.x, dz = z - q.z, m = Math.hypot(dx, dz);
            if (m < 0.07 || t > 9 || rt.disposed) { if (++i >= pts.length || t > 9 || rt.disposed) { rec.pose = {}; rec.post = null; if (face) p.face(face.x, face.z, 1, 99); res(); } return; }
            const v = Math.min(m, speed * dt); q.x += dx / m * v; q.z += dz / m * v; q.y = 0;
            rec.pose = { walk: speed }; p.face(q.x + dx, q.z + dz, dt, 9);
        };
    });
}
export const gone = (rt, rec) => { try { rec.p.obj.removeFromParent(); const i = rt.people.indexOf(rec); if (i >= 0) rt.people.splice(i, 1); if (rt.byId[rec.id] === rec) delete rt.byId[rec.id]; } catch (e) { /* */ } };
const act = (rec, g) => { try { rec && rec.p && rec.p.act && rec.p.act(g); } catch (e) { /* */ } };

INDOOR[ID] = async function session(rt, r, o) {
    const sh = S().shift;
    if (!sh || sh.role !== ID || SE.on || KL.on) return;
    const call = r.calls.find(x => x.id === (SE.force.child || sh.calls[0].id)) || r.calls[0];
    const dice = R.rng((sh.seed ^ 0x7f4a7c15) >>> 0), L = r.L, NAME = call.who, UP = NAME.toUpperCase();
    const me = rt.lulu, adler = rt.byId.super;
    const AD = { person: adler, emoji: "🧩", color: r.color }, ME = { person: me, emoji: "💁‍♀️", color: "#E91E63" };
    K.indoor = true; rt.lock = true; SE.on = true; SE.beat = "arrive";
    const cur = SE.cur = { kid: null, bounce: false }, qs = [], cast = [];
    let props = null, stars = 0;
    const KID = () => ({ person: cur.kid, emoji: call.emoji, color: "#F4A261" });
    const say = (who, text, opts, auto) => rt.say(who, text, Object.assign({ auto: auto || 0 }, opts));
    const pop = () => { stars++; star(rt, cur.kid.p.obj.position); act(cur.kid, "clap"); };
    const choose = async (who, text, list, opts, key) => {
        const f = SE.force.picks ? SE.force.picks[key] : null;
        const order = list.map((_, i) => i);
        if (f == null || f) for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(dice() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
        // (the best answer is not the one the cursor starts on, two times in three)
        if (list[order[0]].q === "well" && dice() < 0.67) { const j = 1 + Math.floor(dice() * (order.length - 1)); [order[0], order[j]] = [order[j], order[0]]; }
        const i = f != null ? order.findIndex(k => list[k].q === f) : await rt.choose(who, text, order.map(k => list[k].t), opts);
        return list[order[Math.max(0, i)]] || list[0];
    };
    try {
        // THE FAMILY ARRIVES: the child straight to the rug and the game, the parent to the bench, the brother / sister after
        shot(rt, "lab");
        const mom = dice() < 0.6, kidSt = call.stage || {};
        const kid = cur.kid = rt.person("btKid", MODEL.kid, { x: 0.3, z: -4.9, ry: Math.PI / 2 }, { name: NAME, colors: kidSt.colors || null, scale: 0.82, faceLulu: false, collide: false });
        // (ci/polish4: a five-year-old, not a stick — the kid figure scaled down evenly came out thin: broader at the same
        //  height, a bigger head)
        try { kidBuild(kid); } catch (e) { /* */ }
        const parent = rt.person("btParent", mom ? MODEL.woman : MODEL.man, { x: -0.2, z: -5.0, ry: Math.PI / 2 }, { name: mom ? `${NAME}'s mother` : `${NAME}'s father`, colors: mom ? { Top: "#7B6FA6", Bottom: "#3A3550", Hair: "#5D4037" } : { Top: "#5B7C99", Bottom: "#2F2F36", Hair: "#3E2723" }, faceLulu: false, collide: false });
        try { parent.p.obj.userData.portraitHide = [rt.data.catalogue]; } catch (e) { /* */ }      // (her small picture: the wall, not the catalogue's small print)
        const sib = rt.person("btSib", MODEL.kid, { x: -0.6, z: -4.7, ry: Math.PI / 2 }, { name: `${NAME}'s ${dice() < 0.5 ? "sister" : "brother"}`, colors: { Top: "#F6BD60", Bottom: "#3A3550", Hair: (kidSt.colors && kidSt.colors.Hair) || "#5D4037" }, scale: 0.94, faceLulu: false, collide: false });
        kid.castId = `bt:${call.id}:kid`; parent.castId = `bt:${call.id}:${mom ? "mom" : "dad"}`; sib.castId = `bt:${call.id}:sib`;
        cast.push(kid, parent, sib);
        props = gameProps(rt, call.game, GAME.x, GAME.z);
        const PA = { person: parent, emoji: "🙂", color: "#7B6FA6" };
        walk(rt, parent, [[2.9, -2.1], [4.9, -2.2], [5.0, AT.parentSeat.z]], 1.5).then(() => { parent.p.obj.position.set(AT.parentSeat.x, 0.02, AT.parentSeat.z); parent.p.obj.rotation.y = AT.parentSeat.ry; parent.pose = { sit: true }; });
        walk(rt, sib, [[2.9, -2.0], [4.6, -2.15], [AT.sibling.x, AT.sibling.z]], 1.45, { x: RUG_KID.x, z: RUG_KID.z });
        await walk(rt, kid, [[2.9, -2.1], [2.9, -3.0], [RUG_KID.x, RUG_KID.z]], 2.4, { x: RUG_KID.x, z: RUG_KID.z + 3 });
        if (rt.disposed) return;
        kid.p.obj.position.y = -0.36; kid.pose = { sit: true };                 // (down on the rug, at the game)
        SE.beat = "hello";
        await say(`${call.emoji} ${NAME}, ${call.age}`, call.hello, { emoji: call.emoji, color: r.color });
        if (rt.disposed) return;
        shot(rt, "adler"); act(adler, "point");
        await say("Mrs. Adler", `The plan: ${call.goal[0]}`, AD);
        await say("Mrs. Adler", call.goal[1], AD);
        if (rt.disposed) return;

        // 1 · JOIN: their game first
        SE.beat = "join"; shot(rt, "lab");
        const j = await choose("LULU", `${NAME} is busy. You:`, call.join, ME, "join"); qs.push(j.q);
        if (rt.disposed) return;
        if (!SE.force.fast) await rt.walkTo(HER.x, HER.z, 4);
        me.obj.position.set(HER.x, 0, HER.z); rt.data.luluY = -0.38; rt.faceTo = { x: 3.05, z: -2.3 }; rt.luluPose = { sit: true };
        cur.onRug = true;
        shot(rt, "rug");
        act(kid, j.q === "well" ? "clap" : "look"); try { me.act(j.q === "bad" ? "shrug" : "nod"); } catch (e) { /* */ }
        await wait(rt, 0.5);
        await say(UP, j.say, KID());
        if (rt.disposed) return;

        // 2 · OFFER: two things held up, the child chooses
        SE.beat = "offer";
        const of = await choose("LULU", `What would ${NAME} like to work for?`, call.offer, ME, "offer"); qs.push(of.q);
        if (rt.disposed) return;
        try { me.act("show"); } catch (e) { /* */ }
        await wait(rt, 0.45);
        if (of.pick === "bubbles") bubbles(rt, 3.2, 0.95, -3.7);
        kid.pose = { sit: true, cheer: true };
        if (of.q === "well") pop();
        await wait(rt, 0.8);
        await say(UP, of.say, KID());
        kid.pose = { sit: true };
        if (rt.disposed) return;
        SE.beat = "parent"; shot(rt, "bench"); act(parent, "gab");
        await say(parent.name.toUpperCase(), pickOf(L.parent, dice).replace(/\{name\}/g, NAME), PA);
        if (rt.disposed) return;
        shot(rt, "rug");

        // 3 · TEACH: show once, then WAIT
        SE.beat = "teach";
        const te = await choose("LULU", "The plan's one small thing. You:", call.teach, ME, "teach"); qs.push(te.q);
        if (rt.disposed) return;
        try { me.act(te.q === "well" ? "show" : te.q === "okay" ? "gab" : "point"); } catch (e) { /* */ }
        await wait(rt, 0.6);
        if (te.q === "well") { try { rt.bubble("…", me.obj, 1.3); } catch (e) { /* */ } await wait(rt, 1.2); }
        if (te.q !== "bad") pop(); else act(kid, "give");
        if (of.pick === "bubbles" && te.q !== "bad") bubbles(rt, 3.2, 0.95, -3.7, 7);
        await wait(rt, 0.6);
        await say(UP, te.say, KID());
        if (rt.disposed) return;
        SE.beat = "sibling"; shot(rt, "bench"); act(sib, "wave");
        await say(sib.name.toUpperCase(), pickOf(L.sibling, dice).replace(/\{name\}/g, NAME), { person: sib, emoji: "🙂", color: "#F6BD60" });
        if (rt.disposed) return;

        // 4 · THE NO: the child heads for the trampoline. Every branch ends with bouncing.
        SE.beat = "no"; shot(rt, "rug");
        kid.pose = {}; kid.p.obj.position.y = 0; act(kid, "no");
        try { rt.bubble("No.", kid.p.obj, 1.6); } catch (e) { /* */ }
        await wait(rt, 0.9);
        shot(rt, "noShot");
        await walk(rt, kid, [[AT.tramp.x + 0.75, AT.tramp.z + 0.5]], 2.0, { x: HER.x, z: HER.z });
        kid.p.obj.position.set(AT.tramp.x, 0.27, AT.tramp.z); kid.pose = { cheer: true }; cur.bounce = true; cur.bt = 0; cur.lastPh = 0; cur.count = 0;
        const no = await choose("LULU", `${NAME} said no, and went to the trampoline. You:`, call.no, ME, "no"); qs.push(no.q);
        if (rt.disposed) return;
        // she goes over and counts the bounces out loud
        rt.luluPose = null; rt.data.luluY = null; me.obj.position.y = 0; cur.onRug = false; rt.faceTo = null;
        shot(rt, "tramp");
        if (!SE.force.fast) await rt.walkTo(AT.tramp.x + 1.0, AT.tramp.z + 0.05, 4);
        rt.faceTo = { x: AT.tramp.x + 0.6, z: AT.tramp.z + 2.5 };          // (three-quarters to the lens, the child at her side)
        try { me.act("clap"); } catch (e) { /* */ }
        SE.beat = "bounce";
        for (let n = 1; n <= 3; n++) { try { rt.bubble(`${n}!`, me.obj, 0.7); } catch (e) { /* */ } await wait(rt, 0.55); }
        if (no.q !== "bad") pop();
        await say(UP, no.say, KID());
        if (rt.disposed) return;
        // back to the rug, by their own choice; the rest of the asks she'll have to count happen here
        cur.bounce = false; kid.pose = {}; kid.p.obj.position.set(AT.tramp.x + 0.75, 0, AT.tramp.z + 0.5);
        shot(rt, "lab");
        walk(rt, kid, [[RUG_KID.x, RUG_KID.z]], 1.9, { x: RUG_KID.x, z: RUG_KID.z + 3 }).then(() => { kid.p.obj.position.y = -0.36; kid.pose = { sit: true }; });
        rt.faceTo = null;
        if (!SE.force.fast) await rt.walkTo(HER.x, HER.z, 4);
        me.obj.position.set(HER.x, 0, HER.z); rt.data.luluY = -0.38; rt.faceTo = { x: 3.05, z: -2.3 }; rt.luluPose = { sit: true }; cur.onRug = true;
        shot(rt, "rug");
        SE.beat = "play";
        await wait(rt, 0.6);
        while (stars < call.asks && !rt.disposed) { pop(); if (of.pick === "bubbles") bubbles(rt, 3.2, 0.95, -3.7, 5); await wait(rt, 0.95); }
        if (rt.disposed) return;

        // 5 · THE TALLY: how many stars did she see? (the tablet has a view on this)
        SE.beat = "tally"; shot(rt, "adler");
        try { rt.bubble(pickOf(L.tablet, dice), adler.p.obj, 2.6); act(adler, "facepalm"); } catch (e) { /* */ }
        await wait(rt, 1.2);
        clip({ emoji: call.emoji, name: NAME, age: call.age, goal: call.goal[1].replace(/^Page one, in pencil: /, ""), tally: null, real: null, note: "", tick: null });
        const n = stars, counts = [O2(n, "well"), O2(Math.max(1, n - 1), "okay"), O2(n + 3, "bad")];
        try { me.act("write"); } catch (e) { /* */ }
        const ta = await choose("Mrs. Adler", `Paper, then. How many times did ${NAME} ask all on their own?`, counts, AD, "tally"); qs.push(ta.q);
        if (rt.disposed) return;
        clip({ tally: +ta.t.replace(/\D/g, ""), real: n }); try { ui("pick"); } catch (e) { /* */ }
        await say("Mrs. Adler", ta.q === "well" ? `${n}. I counted ${n} too. We agree. That's called IOA. Don't worry about it.` : ta.q === "okay" ? `Close. I had ${n}. One got past you. They do that.` : `I had ${n}. You were watching the bubbles. I understand. Watch ${NAME}.`, AD);
        if (rt.disposed) return;

        // 6 · THE NOTE (she writes it on the same sheet)
        SE.beat = "note";
        try { me.act("write"); } catch (e) { /* */ }
        const nt = await choose("LULU", "The session note:", call.note, ME, "note"); qs.push(nt.q);
        if (rt.disposed) return;
        clip({ note: nt.t.replace(/^\S+\s/, "").replace(/^"|"$/g, ""), tick: nt.q }); try { ui("pick"); } catch (e) { /* */ }
        shot(rt, "adler"); act(adler, nt.q === "well" ? "nod" : nt.q === "okay" ? "look" : "sigh");
        await say("Mrs. Adler", nt.say, AD);
        if (rt.disposed) return;

        // THE END: the family goes home; how it went
        clip(null);
        const q = sessionQ(qs);
        SE.beat = "bye";
        rt.luluPose = null; rt.data.luluY = null; me.obj.position.y = 0; cur.onRug = false; rt.faceTo = null;
        kid.pose = {}; kid.p.obj.position.y = 0; parent.pose = {}; parent.p.obj.position.set(5.0, 0, AT.parentSeat.z);
        // the family gathers at the Lab's gate; she walks them to it — the wave, the parent's hand
        walk(rt, parent, [[4.9, -2.2], [3.45, -2.1]], 1.7, { x: 3.1, z: -3.4 });
        walk(rt, sib, [[4.6, -2.15], [3.9, -1.75]], 1.7, { x: 3.1, z: -3.4 });
        walk(rt, kid, [[2.9, -3.0], [2.9, -2.3]], 2.0, { x: 3.1, z: -3.4 });
        if (!SE.force.fast) await rt.walkTo(3.35, -2.85, 4);          // (beside the toys on the rug: she stood on the train)
        rt.faceTo = { x: 2.95, z: -2.2 };
        shot(rt, "bye");
        await wait(rt, 0.5);
        kid.pose = { wave: true }; act(parent, "pat"); try { me.act("wave"); rt.bubble("Bye!", kid.p.obj, 1.8); } catch (e) { /* */ }
        await wait(rt, 1.6);
        kid.pose = {};
        const out = [[2.9, -2.0], [0.4, -4.6]];
        walk(rt, parent, out, 1.6).then(() => gone(rt, parent));
        walk(rt, sib, out, 1.7).then(() => gone(rt, sib));
        walk(rt, kid, out, 2.1).then(() => gone(rt, kid));
        const s = S(); s.n = s.n || {}; s.n.btSessions = (s.n.btSessions | 0) + 1;
        SE.last = { child: call.id, qs: qs.slice(), q, stars }; SE.stats.sessions++;
        pushResult(q);
        rt.faceTo = null;
        if (!SE.force.fast) await rt.walkTo(3.4, -4.75, 3);          // (beside the very small chair, not in it)
        rt.faceTo = { x: 4.2, z: -3.0 };
        shot(rt, "debrief"); act(adler, q === "bad" ? "shrug" : "clap");
        await say("Mrs. Adler", L.super[q].replace(/\{name\}/g, NAME), AD);
        await say("Mrs. Adler", L.fieldwork(s.n.btSessions), AD, 1.8);
    } catch (e) { console.error("[careers] session", e); }
    finally {
        SE.on = false; SE.beat = ""; SE.cur = null; K.indoor = false; clip(null);
        if (props) props.removeFromParent();
        for (const c of cast) if (rt.people.includes(c) && !c.post) gone(rt, c);
        if (!rt.disposed) { rt.luluPose = null; rt.data.luluY = null; rt.lulu.obj.position.y = 0; rt.faceTo = null; rt.lock = false; if (rt.data.tramp) { const m = rt.data.tramp.getObjectByName("mat"); if (m) m.position.y = 0.25; } }
        KL.shot = null;
        const s2 = S().shift;
        if (s2 && s2.role === ID) endShift(s2.back ? "done" : "walked");
    }
};
// ── THE CLIPBOARD (drawn, not a text box): the session's data sheet — the child's name, the plan's one line, her tally
// marks, the note in her handwriting, Mrs. Adler's tick. It sits in the clear part of the picture beside / above
// Mrs. Adler while the tally and the note are done (pointer-events: none — it is part of the scene, like a held prop).
const CLIP = { el: null, st: null };
function wrap(g, text, x, y, w, lh) { let line = ""; for (const word of String(text).split(" ")) { const t = line ? line + " " + word : word; if (g.measureText(t).width > w && line) { g.fillText(line, x, y); y += lh; line = word; } else line = t; } if (line) g.fillText(line, x, y); return y + lh; }
/** Her handwriting on the ruled lines: the hand gets smaller (and its lines closer) until it fits above `maxY` — never off the page. */
function penNote(g, text, x, y, w, PEN, maxY = 1e9) {
    g.fillStyle = PEN;
    let px = 25, lh = 34;
    for (px of [25, 23, 21, 19, 17, 15]) {
        g.font = `italic 600 ${px}px Georgia, 'Times New Roman', serif`; lh = Math.round(px * 1.36);
        let n = 1, line = ""; for (const word of String(text).split(" ")) { const t = line ? line + " " + word : word; if (g.measureText(t).width > w && line) { n++; line = word; } else line = t; }
        if ((n <= 3 && y + (n - 1) * lh <= maxY) || px === 15) break;
    }
    wrap(g, text, x, y, w, lh);
}
/** Mrs. Adler's tick + initials, up on the right of the "Note:" / "Goal:" heading — clear of the writing under it. */
function tickMark(g, tick, xr, y) {
    g.strokeStyle = tick === "well" ? "#2E7D32" : tick === "okay" ? "#EF6C00" : "#C62828"; g.lineWidth = 8; g.lineCap = "round";
    g.beginPath(); g.moveTo(xr - 64, y + 2); g.lineTo(xr - 44, y + 22); g.lineTo(xr - 6, y - 26); g.stroke();
    g.fillStyle = g.strokeStyle; g.font = "italic 800 18px Georgia, serif"; g.textAlign = "right"; g.fillText("M. Adler", xr - 74, y + 8); g.textAlign = "left";
}
function drawClip(st) {
    const cv = CLIP.el, g = cv.getContext("2d"), W = cv.width, H = cv.height;
    g.clearRect(0, 0, W, H);
    // the board, the paper, the clip
    g.fillStyle = "#8D6E4B"; g.beginPath(); g.roundRect(6, 14, W - 12, H - 20, 16); g.fill();
    g.fillStyle = "#6E5437"; g.beginPath(); g.roundRect(6, H - 22, W - 12, 16, 8); g.fill();
    g.fillStyle = "#FFFDF5"; g.fillRect(26, 44, W - 52, H - 76);
    g.fillStyle = "#B0B8C4"; g.beginPath(); g.roundRect(W / 2 - 62, 4, 124, 50, 10); g.fill();
    g.fillStyle = "#8A93A0"; g.beginPath(); g.roundRect(W / 2 - 40, 0, 80, 22, 8); g.fill();
    const INK = "#2B2440", PEN = "#1F4E8C", x0 = 44, w = W - 88;
    g.textBaseline = "middle"; g.textAlign = "left";
    if (st.saw) {
        // THE PLAN, page one: what was seen this week (jotted), then the goal in her hand, then the tick
        // (ci/polish4: fewer, bigger lines — the title, who, two things seen, the goal in her hand)
        g.fillStyle = "#5E35B1"; g.font = "900 30px Fredoka, Arial, sans-serif"; g.fillText("THE PLAN", x0, 86);
        g.fillStyle = INK; g.font = "700 27px Fredoka, Arial, sans-serif"; g.fillText(`${st.emoji} ${st.name}, ${st.age}`, x0, 124);
        g.strokeStyle = "#D9D4C7"; g.lineWidth = 2; g.beginPath(); g.moveTo(x0, 146); g.lineTo(x0 + w, 146); g.stroke();
        let y = 178; g.font = "600 22px Fredoka, Arial, sans-serif";
        for (const t of st.saw.slice(0, 2)) { g.fillStyle = "#5E35B1"; g.beginPath(); g.arc(x0 + 6, y, 5, 0, Math.PI * 2); g.fill(); g.fillStyle = "#4E463D"; y = wrap(g, t, x0 + 20, y, w - 20, 27) + 10; }
        y += 10; g.fillStyle = INK; g.font = "800 24px Fredoka, Arial, sans-serif"; g.fillText("Goal:", x0, y); y += 14;
        const bottom = H - 50;                     // (the paper ends at H − 32: the last line of her hand sits above it)
        g.strokeStyle = "#D9D4C7"; for (let k = 0; k < 3 && y + 30 + k * 34 < bottom + 12; k++) { g.beginPath(); g.moveTo(x0, y + 30 + k * 34); g.lineTo(x0 + w, y + 30 + k * 34); g.stroke(); }
        if (st.note) penNote(g, st.note, x0 + 2, y + 18, w - 4, PEN, bottom);
        if (st.tick) tickMark(g, st.tick, x0 + w, y - 25);
        return;
    }
    // (ci/polish4: no paragraph of the plan here — who, the tally in a big box, her note; bigger type)
    g.fillStyle = "#00897B"; g.font = "900 30px Fredoka, Arial, sans-serif"; g.fillText("SESSION DATA", x0, 86);
    g.fillStyle = INK; g.font = "700 27px Fredoka, Arial, sans-serif"; g.fillText(`${st.emoji} ${st.name}, ${st.age}`, x0, 124);
    g.strokeStyle = "#D9D4C7"; g.lineWidth = 2; g.beginPath(); g.moveTo(x0, 146); g.lineTo(x0 + w, 146); g.stroke();
    let y = 180;
    // the tally: ruled box, her strokes (the fifth crosses the four)
    g.fillStyle = INK; g.font = "800 24px Fredoka, Arial, sans-serif"; g.fillText("Asked on his own:", x0, y); y += 18;
    g.strokeStyle = "#B8B2A2"; g.lineWidth = 2; g.strokeRect(x0, y, w, 62);
    if (st.tally != null) {
        g.strokeStyle = PEN; g.lineWidth = 5; g.lineCap = "round";
        for (let i = 0; i < st.tally; i++) {
            const grp = Math.floor(i / 5), k = i % 5, bx = x0 + 18 + grp * 78;
            if (k < 4) { g.beginPath(); g.moveTo(bx + k * 13, y + 12); g.lineTo(bx + k * 13 - 2, y + 50); g.stroke(); }
            else { g.beginPath(); g.moveTo(bx - 8, y + 44); g.lineTo(bx + 47, y + 18); g.stroke(); }
        }
        g.fillStyle = PEN; g.font = "900 30px Fredoka, Arial, sans-serif"; g.textAlign = "right"; g.fillText(String(st.tally), x0 + w - 12, y + 32); g.textAlign = "left";
        if (st.real != null && st.real !== st.tally) { g.fillStyle = "#C62828"; g.font = "italic 800 20px Fredoka, Arial, sans-serif"; g.fillText(`${st.real}, M.A.`, x0 + w - 100, y + 78); }
    } else { g.fillStyle = "#C9C3B4"; g.font = "900 34px Fredoka, Arial, sans-serif"; g.textAlign = "center"; g.fillText("?", x0 + w / 2, y + 33); g.textAlign = "left"; }
    y += 96;
    // the note: ruled lines, her handwriting
    g.fillStyle = INK; g.font = "800 24px Fredoka, Arial, sans-serif"; g.fillText("Note:", x0, y); y += 14;
    g.strokeStyle = "#D9D4C7"; g.lineWidth = 2; for (let k = 0; k < 3; k++) { g.beginPath(); g.moveTo(x0, y + 30 + k * 34); g.lineTo(x0 + w, y + 30 + k * 34); g.stroke(); }
    if (st.note) penNote(g, st.note, x0 + 2, y + 18, w - 4, PEN, H - 50);
    if (st.tick) tickMark(g, st.tick, x0 + w, y - 25);
}
/** Where the sheet sits (ci/polish4): a card in the MIDDLE of the picture, above the dialogue box, the room dimmed behind
 *  it — beside Mrs. Adler it came up over her head and shoulder. */
function placeClip() {
    const e = CLIP.el; if (!e) return;
    const upR = innerHeight > innerWidth;
    Object.assign(e.style, upR ? { left: "50%", right: "auto", top: "9%", height: "50vh", transform: "translateX(-50%) rotate(-1.5deg)" } : { left: "50%", right: "auto", top: "1.5%", height: "72vh", transform: "translateX(-50%) rotate(1deg)" });
}
if (typeof addEventListener === "function") addEventListener("resize", placeClip);
export function clip(patch) {
    try {
        if (patch === null) { if (CLIP.el) { const e = CLIP.el, d = CLIP.dim; CLIP.el = null; CLIP.dim = null; CLIP.st = null; e.style.opacity = "0"; if (d) d.style.opacity = "0"; setTimeout(() => { e.remove(); if (d) d.remove(); }, 250); } return; }
        if (!CLIP.el) {
            // (the room dims a little behind the card: it is what to read now)
            const dim = document.createElement("div"); dim.className = "careers-clip-dim";
            dim.style.cssText = "position:fixed;inset:0;z-index:38;pointer-events:none;background:radial-gradient(ellipse at 50% 38%, rgba(30,20,40,.12) 0%, rgba(30,20,40,.42) 70%);opacity:0;transition:opacity .25s";
            document.body.appendChild(dim); CLIP.dim = dim; requestAnimationFrame(() => { if (CLIP.dim === dim) dim.style.opacity = "1"; });
            const cv = document.createElement("canvas"); cv.width = 400; cv.height = 480; cv.className = "careers-clip";
            cv.style.cssText = "position:fixed;z-index:39;pointer-events:none;filter:drop-shadow(0 6px 10px rgba(43,27,46,.35));opacity:0;transition:opacity .2s";
            document.body.appendChild(cv); CLIP.el = cv; CLIP.st = {};
            requestAnimationFrame(() => { if (CLIP.el === cv) cv.style.opacity = "1"; });
        }
        Object.assign(CLIP.st, patch); drawClip(CLIP.st); placeClip();
    } catch (e) { /* no document */ }
}
/** Where the two of them sit on the rug (side by side, facing the hall: the lens), and the game in front of them. */
export const RUG_KID = { x: 2.75, z: -3.95 }, HER = { x: 3.65, z: -3.95 }, GAME = { x: 3.2, z: -3.3 };
const O2 = (n, q) => ({ t: `✏️ ${n}`, q });

HOOKS.tick.push((rt, dt) => tickLab(rt, dt));

export const sessionDebug = { SE, sessionQ, tickLab, CLIP };
// (she was taken out in the middle of it: the clipboard comes off the screen, and the next session can begin)
on("interior:leave", () => { if (!SE.on) return; SE.on = false; SE.beat = ""; SE.cur = null; clip(null); });
