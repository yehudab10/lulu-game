// features/coneypark/booths.js — 🐟 THE GREAT HERRING DASH (a ball up the lane feeds her herring; first over the line wins —
// everybody at the counter is in the same race, by the clock) · 🥯 BAGEL TOSS · 🎁 FINK'S FINEST JUNK (tickets → prizes).
// Aim + hold + let go is the arcade's own hand (arcade/controls.js › Thrower), its scoreboard and its ticket card too.
import * as THREE from "three";
import { ctx, pick, emit } from "../../core/ctx.js";
import { input } from "../../input.js";
import { spawnPerson } from "../../core/people.js";
import { Kit } from "../decor/props.js";
import { Thrower, Nav, bindPointer } from "../arcade/controls.js";
import { atMachine, cells, pop, endCard, power } from "../arcade/play.js";
import { grantPrize, prizeOwned, prizeOff } from "../arcade/prizes.js";
import { SKEE, RINGS, STAND, PRIZES, TICKETS, L } from "./data.js";
import * as R from "./rules.js";
import * as K from "./kit.js";

const _m = new THREE.Matrix4(), _p = new THREE.Vector3(), _v = new THREE.Vector3(), _l = new THREE.Vector3(), _e = new THREE.Euler(), _q = new THREE.Quaternion(), _s = new THREE.Vector3(1, 1, 1), ZERO = new THREE.Matrix4().makeScale(0, 0, 0), C = new THREE.Color();
const put = (mesh, i, x, y, z, rx = 0, ry = 0, rz = 0, s = 1) => mesh.setMatrixAt(i, _m.compose(_p.set(x, y, z), _q.setFromEuler(_e.set(rx, ry, rz)), _s.setScalar(s)));
const one = (k, name, n) => { const c = k.build(name).children[0], m = new THREE.InstancedMesh(c.geometry, c.material, n); m.frustumCulled = false; m.name = name; for (let i = 0; i < n; i++) m.setMatrixAt(i, ZERO); return m; };

/** The hut they all share: striped awning, back wall, counter, a painted name. w across, the counter's front at z = 3. */
function hut(group, w, back, stripe, name, tag, bg) {
    const k = new Kit(), h = 4.4;
    k.box(w, h, 0.2, back, 0, h / 2, -5.4); for (const s of [-1, 1]) { k.box(0.2, h, 8.4, back, s * (w / 2 - 0.1), h / 2, -1.2); k.box(0.26, h + 0.3, 0.26, "#FFF3DC", s * (w / 2 - 0.13), h / 2, 3.1); }
    k.box(w, 0.1, 8.8, "#8A6238", 0, 0.05, -1.1); k.box(w - 0.4, 0.95, 0.5, stripe, 0, 0.48, 3.0); k.box(w - 0.2, 0.08, 0.72, "#FFF3DC", 0, 0.97, 3.0);
    const n = Math.round(w / 0.9); for (let i = 0; i < n; i++) { const x = -w / 2 + (i + 0.5) * w / n; k.box(w / n, 0.08, 2.3, i % 2 ? "#FFF8EC" : stripe, x, h - 0.25, 4.0, { rx: 0.32 }); k.cyl(w / n / 2, w / n / 2, 0.06, i % 2 ? "#FFF8EC" : stripe, x, h - 0.66, 5.08, { rx: Math.PI / 2 }, 10); }
    k.box(w, 0.16, 8.8, "#C9A27A", 0, h + 0.05, -1.2);
    // flags on strings under the roof (an upright phone looks up at a lot of it)
    for (const [z, y] of [[1.2, 4.1], [-1.4, 4.0], [-4.2, 3.95]]) { k.box(w - 0.4, 0.03, 0.03, "#FFF3DC", 0, y + 0.2, z); const m = Math.round(w / 0.62); for (let i = 0; i < m; i++) k.box(0.3, 0.3, 0.02, ["#FFD54F", "#FFF8EC", stripe, "#F06292"][i % 4], -w / 2 + 0.5 + i * (w - 1) / (m - 1), y + 0.02, z, { rz: Math.PI / 4 }); }
    group.add(k.build("booth"));
    const sg = K.sign(w - 0.8, 1.35, 768, (g, W, H) => { g.fillStyle = bg; g.fillRect(0, 0, W, H); g.strokeStyle = "#FFD54F"; g.lineWidth = 8; g.strokeRect(8, 8, W - 16, H - 16); K.words(g, name, W / 2, H * (tag ? 0.42 : 0.52), H * 0.44, "#FFF8E1", { stroke: "rgba(0,0,0,.45)", lw: 8, w: W - 60 }); if (tag) K.words(g, tag, W / 2, H * 0.8, H * 0.2, "#FFD54F", { w: W - 80 }); });
    sg.position.set(0, h + 0.85, 3.3); group.add(sg);
    const b = new Kit(); b.box(w - 0.7, 1.4, 0.12, "#5D4037", 0, h + 0.85, 3.2); group.add(b.build("signback"));
    const B = []; for (let i = 0; i <= w * 1.6; i++) B.push([-w / 2 + 0.4 + i * (w - 0.8) / (w * 1.6), h + 1.6, 3.36], [-w / 2 + 0.4 + i * (w - 0.8) / (w * 1.6), h + 0.12, 3.36]);
    const bl = K.bulbs(B, 0.07, "booth_bulbs"); group.add(bl);
    // after dark the inside is lit from its own lamp (no light added to the scene: the back wall glows warm)
    const glow = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.5, h - 0.4), new THREE.MeshBasicMaterial({ color: "#FFB060", transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false })); glow.position.set(0, h / 2, -5.2); group.add(glow);
    return t => { const nt = K.isNight(); bl.userData.tick(t, nt); sg.material.emissiveIntensity = nt ? 0.75 : 0.12; glow.material.opacity = nt ? 0.24 : 0.07; };
}
/** What of a hut she can't walk through: the back, the sides, the counter ([x, z, r, kind, tall]). It had nothing: she walked in through the walls, and out through Mr. Fink. */
const hutSolids = w => {
    const L = [], put = (x0, z0, x1, z1, kind, tall) => { const n = Math.ceil(Math.hypot(x1 - x0, z1 - z0) / 0.6); for (let i = 0; i <= n; i++) L.push([x0 + (x1 - x0) * i / n, z0 + (z1 - z0) * i / n, 0.34, kind, tall]); };
    const x = w / 2 - 0.25; put(-x, -5.2, x, -5.2, "wall", true); for (const s of [-1, 1]) put(s * x, -4.7, s * x, 2.6, "wall", true); put(-x, 3.0, x, 3.0, "counter"); return L;
};
const person = (group, d, x, z, ry, y = 0) => { const p = spawnPerson(d.key, { colors: d.colors, scale: d.key === "npcKid" ? 0.8 : 1 }); p.obj.position.set(x, y, z); p.obj.rotation.y = ry; p.obj.name = "cp_" + d.name; group.add(p.obj); return p; };
const local = (S, x, y, z, v) => v.set(x, y, z).applyMatrix4(S.group.matrixWorld);
const tickets = (n, title, score, line) => { if (ctx.arcade && ctx.arcade.addTickets) ctx.arcade.addTickets(n); endCard(title, score, n, (ctx.arcade && ctx.arcade.tickets) || 0, line); K.sfxWin(n > 9); };
/** She stands at the counter and plays: walk to (x, z), then tick(dt, P) until it says true; the camera at from → look. */
function play(S, id, x0, z, shot, tick, end) {
    const me = ctx.foot.person, F = ctx.foot.debug && ctx.foot.debug.F; if (!me || S.game) return false;
    const G = S.game = { t: 0, at: false, T: new Thrower({ period: 1.5, held: () => input.jumpHeld }), done: false, x: x0 };
    const stop = () => { if (G.done) return; G.done = true; G.T.unbind(); if (G.off) G.off(); K.roof(false); K.show(-1); power(null); atMachine(false); K.busy(""); S.game = null; if (end) end(G); };
    const ok = ctx.foot.script({
        noPickups: true,
        update(dt, P) {
            P = P || {}; const o = me.obj.position, x = G.x; local(S, x, 0, z, _v); const d = Math.hypot(_v.x - o.x, _v.z - o.z);
            if (!G.at) { const k = Math.min(1, 2.8 * dt / Math.max(0.001, d)); o.x += (_v.x - o.x) * k; o.z += (_v.z - o.z) * k; if (d > 0.1) me.face(_v.x, _v.z, dt, 10); me.update(dt, { walk: d > 0.08 ? 2.8 : 0 }); if (d < 0.08) { G.at = true; K.roof(true); atMachine(true); K.busy(id); G.T.bind(() => !ctx.paused && !ctx.dialogOpen); } }
            else { const st = d > 0.06, k = Math.min(1, 2.2 * dt / Math.max(0.001, d)); if (st) { o.x += (_v.x - o.x) * k; o.z += (_v.z - o.z) * k; me.face(_v.x, _v.z, dt, 10); } else { local(S, x, 0, z - 4, _l); me.face(_l.x, _l.z, dt, 9); } me.update(dt, { walk: st ? 2.2 : 0 }); G.t += dt; if (P.back && G.t > 0.3) { stop(); return false; } let fin = false; try { fin = tick(G, dt, P, me); } catch (e) { console.error("[coneypark]", id, e); fin = true; } if (fin) { stop(); F.pos.set(o.x, 0, o.z); return false; } }
            F.pos.set(o.x, 0, o.z); return true;
        },
        camera(dt) { const tall = ctx.camera.aspect < 1, c = shot(tall, G); local(S, c[0], c[1], c[2], _v); local(S, c[3], c[4], c[5], _l); ctx.cam.cinematic(_v, _l, dt, 3.5, c[6]); return true; },
        abort: stop,
    });
    if (!ok) { S.game = null; return false; }
    return true;
}
const HOWTO = { touch: "Hold anywhere, slide to aim, let go", pad: "Stick: aim · hold {interact}, let go", keys: "← → aim · hold Space, let go" };

// ── 🐟 THE GREAT HERRING DASH ──
const H = { group: null, game: null }, LX = i => (i - 2) * 2.3;
export const skee = {
    debug: H, plot: "skee", models: ["npcMan", "npcKid", "npcWoman"],
    *build(group) {          // (a yield every few ms of work: coney/index.js › pieces)
        H.group = group; H.lit = hut(group, 13, "#2C7DB8", "#1E88E5", SKEE.name, "FIRST FISH HOME WINS", "#0B2E50"); yield;
        const k = new Kit(), wall = new Kit(), col = SKEE.cols;
        for (let i = 0; i < 5; i++) {
            const x = LX(i); k.box(1.7, 0.1, 3.6, "#D7B27A", x, 1.12, 1.0, { rx: 0.09 }); for (const s of [-1, 1]) k.box(0.1, 0.24, 3.7, col[i], x + s * 0.88, 1.2, 1.0, { rx: 0.09 }); k.box(1.86, 0.42, 0.12, col[i], x, 1.42, -0.86); k.box(1.7, 0.9, 3.4, "#0B2E50", x, 0.5, 0.95);
            const hole = (v, dx, r, c) => { const z = 2.55 - v * 3.3, y = 1.03 + v * 0.3; k.cyl(r + 0.05, r + 0.05, 0.03, c, x + dx, y + 0.115, z, { rx: 0.09 }, 18); k.cyl(r, r, 0.035, "#1A1110", x + dx, y + 0.12, z, { rx: 0.09 }, 18); };
            hole(0.46, 0, 0.24, "#FFFFFF"); hole(0.655, 0, 0.18, "#FFD54F"); hole(0.83, 0, 0.12, "#FF5252"); hole(0.7, 0.42, 0.12, "#FFFFFF"); hole(0.7, -0.42, 0.12, "#FFFFFF");
            // her herring's own swim lane up on the wall
            wall.box(11.6, 0.42, 0.1, i % 2 ? "#2A7FB8" : "#3391CC", 0, 3.72 - i * 0.46, -3.0); wall.box(0.12, 0.42, 0.12, "#FFFFFF", 5.3, 3.72 - i * 0.46, -2.98); wall.box(0.24, 0.42, 0.12, col[i], -5.75, 3.72 - i * 0.46, -2.97); yield;
        }
        k.box(12, 2.6, 0.1, "#0B2E50", 0, 2.8, -3.1); group.add(k.build("dash")); yield; H.wall = wall.build("dash_lanes"); group.add(H.wall); yield;
        const f = new Kit(); f.ball(0.2, "#FFFFFF", 0, 0, 0, { sx: 1.9, sz: 0.5 }, 12); f.cone(0.18, 0.26, "#FFFFFF", -0.42, 0, 0, { rz: -Math.PI / 2, sz: 0.4 }, 4); f.ball(0.045, "#111111", 0.24, 0.05, 0.08, {}, 6); f.box(0.14, 0.13, 0.05, "#263238", 0.12, 0.22, 0); f.box(0.24, 0.03, 0.08, "#263238", 0.12, 0.16, 0);
        H.fish = one(f, "herrings", 5); for (let i = 0; i < 5; i++) H.fish.setColorAt(i, C.set(col[i])); group.add(H.fish);
        const b = new Kit(); b.ball(0.085, "#FFFFFF", 0, 0, 0, {}, 12); H.balls = one(b, "dashballs", 10); group.add(H.balls); yield;
        H.riv = []; H.host = person(group, SKEE.host, 5.4, 4.0, -0.4); for (const [i, d] of SKEE.rivals.entries()) { yield; H.riv.push(person(group, d, LX(i ? 3 : 1), 4.0, Math.PI)); }
        H.x = [0, 0, 0, 0, 0]; H.fly = []; H.with = []; H.was = {}; K.clock("dash", R.ROUND, () => !!H.game, group, 16);
    },
    update(dt, t) {
        H.lit(t); const now = K.now("dash"), r = R.round(now), n = r.n, S = [0, 0, 0, 0, 0], G = H.game;
        // the other players at the counter: their lane, their points (the foot code), a ball up the lane for every one they score with
        H.with.length = 0;
        for (const o of K.othersAt(H.group, 0, 3, 9)) { const c = K.boothCode(o); if (c < 0 || c >= 2000) continue; const q = { id: o.id, me: o.me, n: Math.floor(c / 125), lane: Math.floor(c / 25) % 5, score: c % 25 }; if (H.with.some(w => w.lane === q.lane && w.n === q.n && w.score === q.score)) continue; H.with.push(q); }
        for (const q of H.with) if (q.n === (n & 15) && !(G && q.lane === G.lane)) { const w = H.was[q.lane], up = q.score - (w && w.n === n ? w.s : 0); if (up > 0 && r.phase === "race" && H.fly.length < 8) H.fly.push({ lane: q.lane, t: 0, dur: 0.95, x: 0, u: [0, 0.46, 0.655, 0.83][Math.min(3, up)], pts: up }); H.was[q.lane] = { n, s: q.score }; S[q.lane] = q.score; }
        const human = i => H.with.some(q => q.lane === i) || !!(G && G.lane === i);          // (all three free lanes gone: a regular gives hers up)
        for (const k of [0, 1]) { const i = k ? 3 : 1, h = human(i); H.riv[k].obj.visible = !h; if (!h && r.phase !== "lobby") S[i] = R.rival(n, k, r.t); }
        if (G && G.lane != null && G.n === n) S[G.lane] = Math.min(SKEE.goal, G.score);
        // (an upright phone is too narrow for the whole wall: while she plays, the five lanes are drawn in to where she looks)
        const nar = G && G.at && ctx.camera.aspect < 1 ? 1 : 0; H.nar = (H.nar || 0) + (nar - (H.nar || 0)) * Math.min(1, dt * 4); const ws = 1 - 0.42 * H.nar, wx = G && G.x != null ? (H.wx = G.x * 0.6) * H.nar : (H.wx || 0) * H.nar; H.wall.scale.x = ws; H.wall.position.x = wx;
        for (let i = 0; i < 5; i++) { H.x[i] += (S[i] / SKEE.goal - H.x[i]) * Math.min(1, dt * 4); const x = -5.2 + H.x[i] * 10.5; put(H.fish, i, wx + x * ws, 3.72 - i * 0.46 + Math.sin(now * 3 + i) * 0.03, -2.86, 0, 0, Math.sin(now * 7 + i) * 0.08 * (r.phase === "race" ? 1 : 0.3)); }
        H.S = S; H.fish.instanceMatrix.needsUpdate = true;
        // the balls on the lanes: hers + what the regulars roll (a ball every ~2 s, only a look)
        let bi = 0;
        for (const f of H.fly) { f.t += dt; const u = Math.min(1, f.t / f.dur), up = f.back ? Math.sin(u * Math.PI) * f.u : f.u * Math.min(1, u * 1.15); const sink = f.pts && u > 0.87 ? (u - 0.87) * 1.6 : 0; if (bi < 10) put(H.balls, bi++, LX(f.lane) + f.x * up / Math.max(0.2, f.u), 1.2 + up * 0.3 - sink, 2.55 - up * 3.3, f.t * 9); }
        H.fly = H.fly.filter(f => { if (f.t < f.dur) return true; if (f.cb) f.cb(); return false; });
        if (r.phase === "race") for (const k of [0, 1]) { if (!H.riv[k].obj.visible) continue; const m = Math.floor((r.t + k) / 1.9); if (H["b" + k] !== m) { H["b" + k] = m; if (H.fly.length < 8) H.fly.push({ lane: k ? 3 : 1, t: 0, dur: 1.1, x: Math.sin(m * 7.3 + k) * 0.25, u: 0.45 + 0.4 * Math.abs(Math.sin(m * 3.1 + k)), pts: 1 }); H.riv[k].act && H.riv[k].act("toss"); } }
        if (H.hold && bi < 10 && G && !G.end) put(H.balls, bi++, H.hold[0], 1.2, 2.5 + H.hold[1]); H.hold = null;          // (the next ball, pulled back as she holds)
        H.balls.count = bi; H.balls.instanceMatrix.needsUpdate = true;
        if (!K.crowd(H.kit, [H.host])) { for (const p of H.riv) p.obj.visible = false; return; }
        H.host.update(dt, { talk: r.phase === "race", wave: r.phase === "lobby" && r.t < 2 }); H.riv.forEach((p, k) => p.update(dt, { cheer: r.phase === "rest" && S[k ? 3 : 1] >= SKEE.goal }));
        if (H.n !== n) { H.n = n; if (ctx.foot && ctx.foot.pos && H.kit && H.kit.dist < 8 && !G) K.say(H.host.obj, pick(L.feivel), 3); }
        if (r.phase === "race" && H.bell !== n) { H.bell = n; if (H.kit && H.kit.dist < 14) { K.tone(1320, 0.13, "square", 0.06); K.tone(1320, 0.3, "square", 0.05, 0, 0.18); } }
    },
    start() {
        if (H.game) return;
        const free = () => [2, 0, 4, 1, 3].find(i => !H.with.some(q => q.lane === i)); let lane = free();
        if (lane == null) { K.say(H.host.obj, L.feivelFull); return; }
        if (!K.pay(SKEE.cost)) { K.say(H.host.obj, pick(L.broke)); return; }
        const code = (n, s) => (n & 15) * 125 + lane * 25 + Math.min(SKEE.goal, s);
        play(H, "skee", LX(lane), 4.15, tall => [LX(lane) * 0.9, tall ? 3.0 : 2.75, 5.9, LX(lane) * (tall ? 0.6 : 0.55), tall ? 1.75 : 2.15, -2, tall ? 82 : 52], (G, dt, P, me) => {
            // (two friends at the counter wait for the same bell: each had her own clock from walking up alone, it stood still while she waited, and they raced two different races side by side)
            const moved = !G.raced && K.join("dash"), r = R.round(K.now("dash"));
            if (G.lane == null) { G.lane = lane; G.score = 0; } if (G.n == null || moved) { G.n = r.phase === "lobby" && r.t > 1 ? r.n : r.n + 1; G.hur = false; }
            if (r.n === G.n && r.phase === "race") G.raced = true;
            // two at one lane (they walked up in the same second): one of them takes the next one along
            if ((r.n < G.n || r.phase === "lobby") && K.yields(H.with.find(q => q.lane === lane))) { const i = free(); if (i != null) { G.lane = lane = i; G.x = LX(i); } }
            if (r.n < G.n) { const w = R.ROUND - (K.now("dash") % R.ROUND); K.hurry("dash", dt * 9); cells([["next race in", Math.ceil(w)]], SKEE.cols[lane]); K.show(code(G.n, 0)); return false; }          // (alone she never waits a race out)
            const place = () => 1 + H.S.filter((s, i) => i !== lane && s >= SKEE.goal).length;
            if (r.phase === "lobby") { if (!G.hur) { G.hur = true; K.hurry("dash", r.t - 4); } cells([["starts in", Math.ceil(r.t)]], SKEE.cols[lane]); K.how(HOWTO); K.show(code(G.n, 0)); return false; }
            K.show(code(G.n, G.score));
            const over = G.score >= SKEE.goal || r.n > G.n || r.phase === "rest";
            if (over && !G.end) {
                G.end = G.t; G.place = G.score >= SKEE.goal ? place() : 1 + H.S.filter((s, i) => i !== lane && s > G.score).length; const T = TICKETS.skee(Math.min(SKEE.goal, G.score), G.place);
                power(null); tickets(T, SKEE.name, `${["", "1st", "2nd", "3rd", "4th", "5th"][G.place]} · ${Math.min(SKEE.goal, G.score)}`, G.place === 1 ? "Your herring!" : ""); K.say(H.host.obj, pick(G.place === 1 ? L.feivelWin : L.feivelLose), 3); if (me.act && G.place === 1) me.act("cheer"); emit("coneypark:game", { id: "skee", score: G.score, place: G.place, tickets: T });
            }
            if (G.end) return G.t - G.end > 2.6;
            cells([["points", `${G.score}/${SKEE.goal}`], ["place", ["", "1st", "2nd", "3rd", "4th", "5th"][1 + H.S.filter((s, i) => i !== lane && s > G.score).length]], ["time", Math.ceil(r.left)]], SKEE.cols[lane]);
            const th = G.T.update(dt); power(G.T.holding ? G.T.power : 0, [0.76, 0.87]);
            // where it's aimed: the ball waits at the foot of the lane, turned her way
            H.hold = [LX(lane) + G.T.aim * 0.5, G.T.holding ? G.T.power * 0.22 : 0];
            if (th) { const q = R.roll(th.aim, th.p); me.act && me.act("toss"); K.showToss(code(G.n, G.score)); K.noise(0.35, 0.05, 420); H.fly.push({ lane, t: 0, dur: 0.95, x: q.x, u: q.u, pts: q.pts, back: q.back, cb: () => { if (!H.game || G.end) return; G.score += q.pts; if (q.pts) { pop("+" + q.pts, q.pts === 3 ? "#FF5252" : "#FFE14F"); K.tone(500 + q.pts * 160, 0.12, "square", 0.05); } else { K.tone(170, 0.16, "triangle", 0.08, 120); if (Math.random() < 0.3) K.say(H.host.obj, pick(L.feivelTease), 2.4); } } }); }
            return false;
        });
    },
    dispose() { Object.assign(H, { group: null, wall: null, fish: null, balls: null, host: null, riv: null, fly: [], with: [] }); },
};
skee.solids = hutSolids(13); skee.actions = [{ id: "skee", x: 0, z: 5.4, r: 4.2, label: () => `RACE A HERRING · ${SKEE.cost} coins`, act: () => skee.start() }];

// ── 🥯 BAGEL TOSS ──
const B = { group: null, game: null }, neck = i => { const c = i % RINGS.cols, r = Math.floor(i / RINGS.cols); return [(c - 2) * 0.95, 1.5 + r * 0.42, 0.6 - r * 1.15]; };
export const rings = {
    debug: B, plot: "rings", models: ["npcWoman"],
    *build(group) {
        B.group = group; B.lit = hut(group, 9, "#D9764F", "#F4511E", RINGS.name, "IT'S HARDER THAN BREAKFAST", "#5D1F12"); yield;
        const k = new Kit(); for (let r = 0; r < RINGS.rows; r++) { const [, y, z] = neck(r * 5); k.box(5.4, y - 0.72, 0.95, r % 2 ? "#FFF3DC" : "#F4B183", 0, (y - 0.72) / 2, z); }
        const b = new Kit(); b.cyl(0.14, 0.14, 0.38, "#FFFFFF", 0, -0.52, 0, {}, 12); b.cyl(0.05, 0.14, 0.18, "#FFFFFF", 0, -0.24, 0, {}, 12); b.cyl(0.05, 0.05, 0.24, "#CFD8DC", 0, -0.04, 0, {}, 8); b.box(0.09, 0.05, 0.18, "#90A4AE", 0, 0.08, 0.03);
        const n = RINGS.cols * RINGS.rows; B.bottles = one(b, "bottles", n); for (let i = 0; i < n; i++) { const p = neck(i); put(B.bottles, i, ...p); B.bottles.setColorAt(i, C.set("#7FC8E8")); } group.add(B.bottles); yield;
        const g = new Kit(); g.torus(0.15, 0.062, "#C98B3A", 0, 0, 0, { rx: Math.PI / 2 }, Math.PI * 2, 18); for (let i = 0; i < 14; i++) { const a = i * 2.4; g.ball(0.014, "#FFF3DC", Math.cos(a) * 0.15, 0.058, Math.sin(a) * 0.15, {}, 4); } B.bagels = one(g, "bagels", 12); group.add(B.bagels);
        // a basket of bagels + the ribbon that shows the breeze
        k.cyl(0.42, 0.32, 0.3, "#8D6E63", -2.9, 1.16, 3.0, {}, 14); k.cyl(0.03, 0.03, 1.5, "#FFF3DC", 3.4, 1.75, 2.9, {}, 6); group.add(k.build("tiers"));
        const rb = new Kit(); rb.box(0.9, 0.16, 0.02, "#FFD54F", 0.45, 0, 0); rb.cone(0.1, 0.2, "#FFD54F", 0.98, 0, 0, { rz: -Math.PI / 2 }, 4); B.ribbon = rb.build("ribbon"); B.ribbon.position.set(3.4, 2.4, 2.9); group.add(B.ribbon); yield;
        B.host = person(group, RINGS.host, -3.5, 1.4, 0.7, 0.1); B.on = []; B.was = {}; B.w = 0.1; B.seed = 1;
    },
    update(dt, t) {
        B.lit(t); const now = K.now("rings"), w = B.game ? B.w : 0.12 * Math.sin(now * 0.4); B.rw = (B.rw || 0) + (w - (B.rw || 0)) * Math.min(1, dt * 3); const s = Math.abs(B.rw) / 0.22; B.ribbon.rotation.set(0, B.rw < 0 ? Math.PI : 0, (-1.35 * (1 - Math.min(1, s)) + Math.sin(now * 9) * 0.07)); 
        let i = 0; for (const b of B.on) { b.t += dt; const u = Math.min(1, b.t / 0.8); if (u < 1) put(B.bagels, i++, b.a[0] + (b.b[0] - b.a[0]) * u, b.a[1] + (b.b[1] - b.a[1]) * u + Math.sin(u * Math.PI) * 1.1, b.a[2] + (b.b[2] - b.a[2]) * u, 0.3 * (1 - u), b.t * 9); else { if (!b.landed) { b.landed = true; b.cb && b.cb(); } if (b.hit) put(B.bagels, i++, b.b[0], b.b[1] - 0.12 - 0.05 * Math.min(1, (b.t - 0.8) * 5), b.b[2], Math.sin(b.t * 14) * 0.3 * Math.max(0, 1.5 - b.t), 0); else if (b.t < 1.5) put(B.bagels, i++, b.b[0] + (b.t - 0.8) * b.vx, Math.max(0.2, b.b[1] - 5 * (b.t - 0.8) ** 2), b.b[2] - (b.t - 0.8) * 0.8, b.t * 8, b.t * 5); } if (i > 11) break; }
        if (B.hold && i < 12) put(B.bagels, i++, B.hold[0], B.hold[1], 2.75, 0.45); B.hold = null;
        B.bagels.count = i; B.bagels.instanceMatrix.needsUpdate = true;
        // somebody else's bagels: the same throw to the same bottle (the foot code says which)
        for (const o of K.othersAt(B.group, 0, 3, 9)) { const c = K.boothCode(o) - 2000; if (c < 0 || c >= 189) continue; const n = Math.floor(c / 21), hit = c % 21 - 1, w = B.was[o.id]; if (n && w != null && n > w && B.on.length < 10) { _v.set(o.x, 0, o.z); B.group.worldToLocal(_v); const at = hit >= 0 ? neck(hit) : [_v.x * 0.5 + Math.sin(n * 9) * 1.4, 1.7 + (n % 3) * 0.4, -0.6]; B.on.push({ t: 0, a: [_v.x, 1.5, 2.6], b: at, hit: hit >= 0, vx: Math.sin(n * 5) * 2, other: true }); } B.was[o.id] = n; }
        if (K.crowd(B.kit, [B.host])) B.host.update(dt, { talk: !!B.game && Math.sin(now) > 0.6 });
    },
    start() {
        if (B.game) return; if (!K.pay(RINGS.cost)) { K.say(B.host.obj, pick(L.broke)); return; }
        const sx = [0, 1.7, -1.7].find(x => !K.othersAt(B.group, x, 4.1, 0.9).length) ?? 0;
        B.on = []; B.seed = (Math.floor(ctx.time) * 31 + 7) | 0; K.say(B.host.obj, pick(L.faigy), 3);
        const paint = g => { if (B.gold === g) return; B.gold = g; for (let i = 0; i < 20; i++) B.bottles.setColorAt(i, C.set(i === g ? "#FFC107" : i >= 15 ? "#F48FB1" : i >= 10 ? "#A5D6A7" : "#7FC8E8")); B.bottles.instanceColor.needsUpdate = true; };
        play(B, "rings", sx, 4.1, tall => [tall ? 0.4 : 0.9, 3.0, 5.9, 0, tall ? 1.45 : 1.75, -1.4, tall ? 76 : 46], (G, dt, P, me) => {
            if (G.n == null) { G.n = 0; G.score = 0; K.how(HOWTO); }
            B.w = R.wind(B.seed, G.n); if (!G.end) paint(R.goldAt(B.seed, G.n));
            cells([["points", G.score], ["bagels", Math.max(0, RINGS.bagels - G.n)]], "#FF8A50"); K.show(2000 + G.n * 21 + (G.lastHit ?? -1) + 1);
            const flying = B.on.some(b => !b.landed && !b.other);
            if (G.n >= RINGS.bagels && !flying && !G.end) { G.end = G.t; power(null); paint(-1); const T = TICKETS.rings(G.score); tickets(T, RINGS.name, `${G.score} ${+G.score === 1 ? "point" : "points"}`); emit("coneypark:game", { id: "rings", score: G.score, tickets: T }); }
            if (G.end) return G.t - G.end > 2.6;
            const th = G.T.update(dt); power(G.T.holding ? G.T.power : 0, null);
            // the next bagel in hand, held where she's aiming
            if (G.n < RINGS.bagels) { B.hold = [sx * 0.4 + G.T.aim * 1.9, 1.35 + (G.T.holding ? G.T.power * 0.3 : 0)]; }
            if (th && G.n < RINGS.bagels) {
                const w = B.w, q = R.toss(th.aim, th.p, w, B.gold), row = K.clamp(q.row, -1, 4.2), at = q.hit >= 0 ? neck(q.hit) : [(q.col - 2) * 0.95, 1.5 + row * 0.42 - 0.1, 0.6 - row * 1.15]; G.n++; G.lastHit = q.hit; me.act && me.act("toss"); K.showToss(2000 + G.n * 21 + q.hit + 1); K.noise(0.2, 0.05, 900);
                B.on.push({ t: 0, a: [sx * 0.4 + th.aim * 1.9, 1.5, 2.75], b: at, hit: q.hit >= 0, vx: Math.sin(G.n * 5) * 2, cb: () => { G.score += q.pts; if (q.pts) { pop("+" + q.pts, q.pts === 5 ? "#FFC107" : "#FFE14F"); K.tone(900, 0.1, "triangle", 0.12); K.tone(1320, 0.2, "sine", 0.08, 0, 0.06); if (q.pts === 5 || Math.random() < 0.4) K.say(B.host.obj, pick(q.pts === 5 ? L.faigyGold : L.faigyHit), 2.2); } else { K.tone(1500 + Math.random() * 300, 0.06, "triangle", 0.09); K.tone(260, 0.1, "square", 0.04, 180, 0.08); if (Math.random() < 0.4) K.say(B.host.obj, pick(L.faigyMiss), 2.4); } } });
            }
            return false;
        });
    },
    dispose() { Object.assign(B, { group: null, hold: null, bottles: null, bagels: null, host: null, ribbon: null, on: [], gold: null }); },
};
rings.solids = hutSolids(9); rings.actions = [{ id: "rings", x: 0, z: 5.4, r: 3.4, label: () => `TOSS BAGELS · ${RINGS.cost} coins`, act: () => rings.start() }];

// ── 🎁 FINK'S FINEST JUNK ──
const LOOK = {
    herring(k, x, y, z) { k.ball(0.2, "#90A4AE", x, y + 0.2, z, { sx: 1.9, sz: 0.5 }, 12); k.cone(0.16, 0.24, "#78909C", x - 0.42, y + 0.2, z, { rz: -Math.PI / 2, sz: 0.4 }, 4); k.ball(0.05, "#FFFFFF", x + 0.24, y + 0.26, z + 0.08, {}, 6); k.ball(0.025, "#111", x + 0.26, y + 0.26, z + 0.12, {}, 5); },
    headband(k, x, y, z) { k.torus(0.24, 0.035, "#D63A34", x, y + 0.12, z, {}, Math.PI, 16); for (let i = 0; i < 5; i++) k.ball(0.045, "#FFD54F", x + Math.cos(0.5 + i * 0.53) * 0.27, y + 0.12 + Math.sin(0.5 + i * 0.53) * 0.27, z, { m: "glow" }, 6); },
    poster(k, x, y, z) { k.box(0.56, 0.74, 0.03, "#F5E9CF", x, y + 0.4, z - 0.1); k.box(0.48, 0.2, 0.035, "#D63A34", x, y + 0.63, z - 0.095); for (let i = 0; i < 7; i++) k.box(0.035, 0.1 + 0.26 * Math.sin(i * 0.5), 0.04, "#8E1F1B", x - 0.2 + i * 0.066, y + 0.1 + 0.13 * Math.sin(i * 0.5), z - 0.09); },
    shades(k, x, y, z) { for (const s of [-1, 1]) { k.cyl(0.15, 0.15, 0.03, "#26C6DA", x + s * 0.18, y + 0.22, z, { rx: Math.PI / 2 }, 16); k.cyl(0.11, 0.11, 0.04, "#1A237E", x + s * 0.18, y + 0.22, z, { rx: Math.PI / 2, m: "shiny" }, 16); } k.box(0.1, 0.03, 0.03, "#26C6DA", x, y + 0.24, z); },
    plush(k, x, y, z) { k.ball(0.26, "#4FC3F7", x, y + 0.26, z, { sy: 0.95 }, 14); k.ball(0.17, "#E1F5FE", x, y + 0.2, z + 0.13, {}, 10); k.box(0.36, 0.05, 0.3, "#263238", x, y + 0.48, z); k.box(0.26, 0.12, 0.24, "#FFFFFF", x, y + 0.55, z); for (const s of [-1, 1]) { k.ball(0.03, "#111", x + s * 0.09, y + 0.34, z + 0.23, {}, 6); k.cone(0.09, 0.18, "#29B6F6", x + s * 0.3, y + 0.26, z, { rz: s * -1.2 }, 5); } },
    bag(k, x, y, z) { k.cone(0.13, 0.36, "#FFF3DC", x, y + 0.18, z, { rx: Math.PI }, 10); for (let i = 0; i < 7; i++) k.ball(0.14, i % 2 ? "#F8BBD0" : "#F48FB1", x + Math.cos(i) * 0.1, y + 0.44 + (i % 3) * 0.08, z + Math.sin(i * 2) * 0.08, {}, 8); },
    pretzel(k, x, y, z) { k.torus(0.14, 0.05, "#A1662F", x - 0.12, y + 0.3, z, {}, Math.PI * 2, 14); k.torus(0.14, 0.05, "#A1662F", x + 0.12, y + 0.3, z, {}, Math.PI * 2, 14); k.torus(0.17, 0.05, "#A1662F", x, y + 0.2, z, { rz: Math.PI }, Math.PI, 14); for (let i = 0; i < 8; i++) k.box(0.02, 0.02, 0.02, "#FFFFFF", x + Math.cos(i * 0.8) * 0.2, y + 0.3 + Math.sin(i * 1.7) * 0.12, z + 0.05); },
    oy(k, x, y, z) { k.box(0.6, 0.4, 0.06, "#1A1033", x, y + 0.26, z); k.torus(0.1, 0.022, "#FF7A4A", x - 0.13, y + 0.26, z + 0.05, { m: "glow" }, Math.PI * 2, 14); for (const s of [-1, 1]) k.box(0.025, 0.12, 0.03, "#FFD54F", x + 0.13 + s * 0.04, y + 0.32, z + 0.05, { rz: -s * 0.6, m: "glow" }); k.box(0.025, 0.12, 0.03, "#FFD54F", x + 0.13, y + 0.2, z + 0.05, { m: "glow" }); },
};
const F = { group: null, game: null }, spot = i => [(i % 4 - 1.5) * 1.75, i < 4 ? 2.35 : 1.25, -1.2];
const owned = p => p.kind !== "carry" && prizeOwned(p, null), off = p => (p.kind === "carry" ? !(ctx.houseitems && ctx.houseitems.add) : prizeOff(p));
export const fink = {
    debug: F, plot: "prizes", models: ["npcMan"],
    *build(group) {
        F.group = group; F.lit = hut(group, 9, "#8C63B8", "#8E24AA", STAND.name, "TICKETS ONLY", "#2A1640"); yield;
        const k = new Kit(); for (const y of [2.35, 1.25]) { k.box(7.4, 0.08, 0.7, "#B98B58", 0, y - 0.04, -1.2); k.box(7.4, 0.05, 0.05, "#FFD54F", 0, y - 0.02, -0.84); } k.box(7.4, 3, 0.1, "#2A1640", 0, 2.1, -1.6);
        PRIZES.forEach((p, i) => LOOK[p.look](k, ...spot(i))); yield; group.add(k.build("junk")); yield;
        F.tags = PRIZES.map((p, i) => { const s = spot(i), m = K.sign(1.0, 0.26, 256, () => { }); m.position.set(s[0], s[1] - 0.2, -0.8); group.add(m); return m; }); F.key = ""; yield;
        const f = new Kit(); for (const [w, h, x, y] of [[1.5, 0.05, 0, 0.98], [1.5, 0.05, 0, -0.02], [0.05, 1, -0.73, 0.48], [0.05, 1, 0.73, 0.48]]) f.box(w, h, 0.05, "#FFE14F", x, y, 0, { m: "glow" }); F.frame = f.build("pointer"); F.frame.visible = false; group.add(F.frame);
        F.host = person(group, STAND.host, 3.6, 1.6, -0.5, 0.1);
    },
    update(dt, t) {
        F.lit(t); if (K.crowd(F.kit, [F.host])) F.host.update(dt, { talk: !!F.game && F.game.t < 2 });
        const T = (ctx.arcade && ctx.arcade.tickets) || 0, key = PRIZES.map(p => (owned(p) ? 2 : T >= p.t ? 1 : 0)).join("");
        if (key !== F.key) { F.key = key; PRIZES.forEach((p, i) => F.tags[i].userData.redraw((g, w, h) => { g.fillStyle = key[i] === "2" ? "#2E7D32" : key[i] === "1" ? "#FFF8E1" : "#4A3560"; g.fillRect(0, 0, w, h); g.strokeStyle = "#FF9F1C"; g.lineWidth = 6; g.strokeRect(3, 3, w - 6, h - 6); if (key[i] === "2") return K.words(g, "YOURS", w / 2, h / 2 + 2, 40, "#FFF"); g.fillStyle = "#FF9F1C"; g.fillRect(36, 20, 52, 28); K.words(g, String(p.t), 164, h / 2 + 2, 44, key[i] === "1" ? "#BF360C" : "#FFB74D"); })); }
    },
    start() {
        K.say(F.host.obj, pick(L.fink), 3); let i = 0, nav = new Nav(), tap = null;
        play(F, "fink", [0, 1.7, -1.7].find(x => !K.othersAt(F.group, x, 4.2, 0.9).length) ?? 0, 4.2, tall => [0, tall ? 2.25 : 2.4, tall ? 6.3 : 4.9, 0, tall ? 1.45 : 1.95, -1.4, tall ? 88 : 50], (G, dt, P) => {
            if (!G.off) { G.T.unbind(); G.off = bindPointer({ active: () => !ctx.paused, up: e => { let b = -1, bd = 90; for (let j = 0; j < 8; j++) { const s = spot(j); local(F, s[0], s[1] + 0.3, s[2], _v).project(ctx.camera); const d = Math.hypot((_v.x + 1) / 2 * innerWidth - e.clientX, (1 - _v.y) / 2 * innerHeight - e.clientY); if (d < bd) { bd = d; b = j; } } if (b >= 0) tap = b; } }); K.how({ touch: "Tap a prize, tap it again to take it", pad: "Stick: point · {interact} take it · {back} leave", keys: "Arrows: point · Space: take it · Backspace: leave" }); }
            let go = P.interact || P.confirm; const n = nav.step(dt, P);
            if (n.edge) { i = (i + n.dx + (n.dy ? 4 : 0) + 8) % 8; K.tone(660, 0.03, "square", 0.03); }
            if (tap != null) { if (tap === i) go = true; else { i = tap; K.tone(660, 0.03, "square", 0.03); } tap = null; }
            const p = PRIZES[i], s = spot(i), T = ctx.arcade.tickets; F.frame.visible = true; F.frame.position.set(s[0], s[1] - 0.04, s[2] + 0.36);
            cells([["your tickets", T], [p.name, owned(p) ? "YOURS" : p.t]], "#FF9F1C");
            if (go && G.t > 0.5) { const r = fink.take(p.id); K.say(F.host.obj, r === "ok" ? pick(L.finkGot) : r === "owned" ? "You've got one. Two is a collection. Three is my house." : pick(L.finkShort), 2.6); if (r === "ok") { pop(p.name, "#FFE14F"); K.sfxWin(true); } else K.tone(200, 0.15, "square", 0.06); }
            return false;
        }, () => { if (F.frame) F.frame.visible = false; });
    },
    /** Tickets → the prize. → "ok" | "owned" | "short" | "off" */
    take(id) {
        const p = PRIZES.find(q => q.id === id); if (!p || off(p)) return "off"; if (owned(p)) return "owned";
        if (!ctx.arcade.spendTickets(p.t)) return "short";
        const ok = p.kind === "carry" ? ctx.houseitems.add(p.item, "coney") !== false : grantPrize(p);
        if (!ok) { ctx.arcade.addTickets(p.t, true); return "off"; }
        emit("stat", { id: "arcadePrizes", n: 1 }); return "ok";
    },
    dispose() { Object.assign(F, { group: null, tags: null, frame: null, host: null }); },
};
fink.solids = hutSolids(9); fink.actions = [{ id: "fink", x: 0, z: 5.6, r: 3.4, label: "LOOK AT THE PRIZES", act: () => fink.start() }];
