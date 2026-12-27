// features/useit — 🐴 H-O-R-S-E FOR TWO at Lakewood's depot half-court (play.js builds the court). Online only: a friend OR a
// stranger standing on the same court. Everything rides on the room's reliable events (ctx.mp.event "horse" → mp:event),
// so both screens apply the same ordered list and agree on every letter; nothing is paid.
//   ✋ 🐴 PLAY H-O-R-S-E   at the court's scoreboard, nobody's game running → {op:"open"} (waits 30 s for someone)
//   ✋ 🐴 JOIN H-O-R-S-E   on the court while somebody's open game waits → {op:"join"} → the game starts, the opener sets first
//   ✋ 🏀 YOUR SHOT         only the player whose turn it is, from that turn's spot → {op:"shot", n, made}
// The rules (both screens): the setter shoots from a spot; a make → the other must match it from there (a miss = a letter),
// then the setter sets again from the next spot; a setter's miss → the other becomes the setter. Five letters (H-O-R-S-E) =
// out. Walking off the court (or 90 s with no shot) ends it quietly ({op:"leave"}). A scoreboard on the court shows it.
import * as THREE from "three";
import { ctx, on, hook, emit, pick } from "../../core/ctx.js";
import { addUse, facing, U, footF, pose, cue, useAt } from "./index.js";
import { playDebug } from "./play.js";

const WORD = "HORSE", SPOTS = [[0, -0.2], [-4.5, -2.5], [4.5, -2.5], [-5.6, -5.2], [5.6, -5.2]];    // (court-frame spots; [0] = the free-throw line)
const ME = Math.random().toString(36).slice(2, 10);                                                // (this page's token in the game)
const HZ = { open: null, g: null, force: [], seen: new Set(), lastT: 0, shown: "" };
const myName = () => { try { return (ctx.player && ctx.player.name && ctx.player.name()) || "Lulu"; } catch (e) { return "Lulu"; } };
const online = () => !!(ctx.mp && ctx.mp.event && ctx.mp.connected);
const court = () => playDebug.P.court;
const at = (lx, lz) => playDebug.at(court().F, lx, lz);
const onCourt = () => { const C = court(), P = ctx.foot && ctx.foot.active && ctx.foot.pos; if (!C || !P) return false; const c = at(0, -2); return Math.hypot(P.x - c.x, P.z - c.z) < 9.5; };
const say = (text, dur = 2.4) => { const F = footF(); if (F && F.lulu && ctx.foot.say) ctx.foot.say(F.lulu.obj, text, dur); };
const send = d => { try { ctx.mp.event("horse", Object.assign({ u: ME, t: ctx.town.id }, d)); } catch (e) { console.error("[horse] send", e); } };

// ── the game: one ordered state on both screens ──
function startGame(a, an, b, bn, gid) {
    HZ.g = { id: gid, p: [a, b], names: [an, bn], letters: [0, 0], setter: 0, phase: "set", spot: 0, n: 0, over: false, t: ctx.time };
    HZ.open = null;
    board();
    emit("useit:horse", { op: "start", g: gid });
}
/** Whose shot it is: the setter in "set", the other in "match" → 0 | 1. */
const shooter = g => (g.phase === "set" ? g.setter : 1 - g.setter);
const mine = g => g.p.indexOf(ME);
function applyShot(g, by, made) {
    const s = shooter(g);
    if (g.p[s] !== by) return false;
    if (g.phase === "set") {
        if (made) g.phase = "match";
        else { g.setter = 1 - g.setter; g.spot = (g.spot + 1) % SPOTS.length; }
    } else {
        if (!made) g.letters[s]++;
        g.phase = "set"; g.spot = (g.spot + 1) % SPOTS.length;
    }
    g.n++; g.t = ctx.time;
    if (g.letters[0] >= WORD.length || g.letters[1] >= WORD.length) {
        g.over = true;
        const w = g.letters[0] >= WORD.length ? 1 : 0;
        say(g.p[w] === ME ? "H-O-R-S-E! I win! Rematch?" : `${g.names[w]} wins. …Rematch. NOW.`, 2.8);
        emit("useit:horse", { op: "over", winner: g.p[w] === ME });
        if (g.p[w] === ME && ctx.earn && ctx.earn.first) ctx.earn.first("horseWin", "Your first H-O-R-S-E win");
    }
    board();
    return true;
}
function endGame(why) {
    if (!HZ.g) return;
    emit("useit:horse", { op: "end", why });
    HZ.g = null;
    board();
}
on("mp:event", e => {
    if (!e || e.k !== "horse" || e.late || !e.d || !ctx.town || e.d.t !== ctx.town.id) return;
    const d = e.d, g = HZ.g;
    if (d.u === ME) return;
    if (d.op === "open") { if (!g) HZ.open = { u: d.u, name: String(d.name || "Someone").slice(0, 14), gid: d.gid, until: ctx.time + 30 }; }
    else if (d.op === "join") { if (HZ.open && HZ.open.mine && d.gid === HZ.open.gid) { startGame(ME, myName(), d.u, String(d.name || "Someone").slice(0, 14), d.gid); say(`${HZ.g.names[1]} is in. You shoot first!`); } }
    else if (d.op === "shot") { if (g && d.gid === g.id && d.n === g.n) { const sp = SPOTS[g.spot]; otherBall(sp, !!d.made); applyShot(g, d.u, !!d.made); } }
    else if (d.op === "leave") { if (g && d.gid === g.id) { say(`${g.names[g.p.indexOf(d.u)] || "They"} left the court.`); endGame("left"); } else if (HZ.open && HZ.open.u === d.u) HZ.open = null; }
});

// ── the scoreboard (a little canvas on a post beside the court) ──
let SB = null;
function board() {
    const C = court();
    if (!C) return;
    if (!SB || SB.parent !== C.g) {
        const can = document.createElement("canvas"); can.width = 256; can.height = 128;
        const tex = new THREE.CanvasTexture(can); if ("colorSpace" in tex) tex.colorSpace = THREE.SRGBColorSpace;
        SB = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 0.8), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }));
        SB.position.set(5.2 * C.F.s, 2.0, -6.4);
        SB.userData.can = can; SB.userData.tex = tex;
        C.g.add(SB);
    }
    const g = HZ.g, can = SB.userData.can, x = can.getContext("2d");
    const key = g ? `${g.letters}|${g.n}|${g.over}` : "idle";
    if (key === HZ.shown) return;
    HZ.shown = key;
    x.fillStyle = "#1B2631"; x.fillRect(0, 0, 256, 128);
    x.textAlign = "left"; x.font = "bold 18px monospace";
    if (!g) { x.fillStyle = "#F5B041"; x.textAlign = "center"; x.fillText("H-O-R-S-E", 128, 52); x.fillStyle = "#D5D8DC"; x.font = "14px monospace"; x.fillText("two players · ✋ to start", 128, 84); }
    else g.p.forEach((u, i) => {
        const y = 44 + i * 46;
        x.fillStyle = shooter(g) === i && !g.over ? "#58D68D" : "#D5D8DC";
        x.fillText((u === ME ? "YOU" : g.names[i]).slice(0, 9).toUpperCase(), 10, y);
        for (let k = 0; k < WORD.length; k++) { x.fillStyle = k < g.letters[i] ? "#E74C3C" : "#566573"; x.fillText(WORD[k], 140 + k * 22, y); }
    });
    SB.userData.tex.needsUpdate = true;
}

// ── the ✋s ──
function openSpot() {
    if (!online() || !court() || !onCourt() || HZ.g) return null;
    if (HZ.open && !HZ.open.mine && ctx.time < HZ.open.until) return null;        // (somebody's waiting: JOIN instead)
    if (HZ.open && HZ.open.mine && ctx.time < HZ.open.until) return null;
    return boardSpot();
}
/** The ✋ to start / join: at the scoreboard by the court's side (the free-throw line keeps its own ✋). */
function boardSpot() {
    const P = ctx.foot.pos, w = at(5.2, -4.6), b = at(5.2, -6.4);
    if (Math.hypot(w.x - P.x, w.z - P.z) > 2.2 || !facing(b.x, b.z, 0.2)) return null;
    return { x: w.x, z: w.z };
}
addUse({ id: "horseOpen", short: "H-O-R-S-E", label: "🐴 PLAY H-O-R-S-E", find: openSpot, act() {
    const gid = ME + "-" + Math.floor(ctx.time * 10).toString(36);
    HZ.open = { u: ME, mine: true, gid, until: ctx.time + 30, name: myName() };
    send({ op: "open", gid, name: myName() });
    say(pick(["H-O-R-S-E, anyone? I'll wait. Thirty seconds.", "Who's got game? H-O-R-S-E!"]));
    emit("useit:horse", { op: "open", g: gid });
    board();
} });
function joinSpot() {
    if (!online() || !court() || !onCourt() || HZ.g || !HZ.open || HZ.open.mine || ctx.time > HZ.open.until) return null;
    const w = boardSpot();
    return w ? Object.assign(w, { open: HZ.open }) : null;
}
addUse({ id: "horseJoin", short: "JOIN", label: c => `🐴 JOIN ${c.open.name.toUpperCase()}'S H-O-R-S-E`, find: joinSpot, act(c) {
    const o = c.open;
    send({ op: "join", gid: o.gid, name: myName() });
    startGame(o.u, o.name, ME, myName(), o.gid);
    say(`You're on, ${o.name}!`);
} });
function shotSpot() {
    const g = HZ.g;
    if (!g || g.over || !court() || !onCourt() || g.p[shooter(g)] !== ME) return null;
    const sp = SPOTS[g.spot], w = at(sp[0], sp[1]), r = at(0, -6.1), P = ctx.foot.pos;
    return { x: w.x, z: w.z, px: r.x, pz: r.z };
}
addUse({ id: "horseShot", short: "SHOOT", label: c => (HZ.g && HZ.g.phase === "match" ? "🏀 MATCH THE SHOT" : "🏀 YOUR SHOT"), r: 11, find: shotSpot, act(c) {      // (r 11: your turn reaches from anywhere on the court — she walks to the spot)
    const g = HZ.g, n = g.n, sp = SPOTS[g.spot], dist = Math.hypot(sp[0], sp[1] + 6.1);
    const done = made => {
        if (!HZ.g || HZ.g.id !== g.id || HZ.g.n !== n) return false;
        send({ op: "shot", gid: g.id, n, made });
        applyShot(HZ.g, ME, made);
        return true;
    }, word = made => { if (!HZ.g || !HZ.g.over) say(made ? pick(["Nothing but net!", "Match THAT."]) : pick(["Brick.", "The wind. It was the wind."]), 1.8); };
    // (features/ball: her own hands: she walks to the spot, holds ✋ and lets go in the green. null = she walked off it, still her turn)
    if (!HZ.force.length && ctx.ball && ctx.ball.on && ctx.ball.shootFrom({ x: c.x, z: c.z }, made => { if (made != null && done(made)) word(made); })) return;
    const made = HZ.force.length ? !!HZ.force.shift() : Math.random() < Math.max(0.3, 0.7 - dist * 0.05);
    const ball = flyBall(c.x, c.z, made);
    useAt(c, { g: "shoot", at: 0.15, dur: 2.2, code: 13,
        end(o) {
            ball.done = true;
            if (done(made) && o) word(made);
        } });
} });

// ── the ball: hers (thrown now) and the other player's (from that turn's spot) ──
let bGeo = null, bMat = null;
const balls = [];
function flyBall(x0, z0, made, delay = 0.6) {
    bGeo = bGeo || new THREE.SphereGeometry(0.12, 12, 8); bMat = bMat || new THREE.MeshStandardMaterial({ color: "#E65100", roughness: 0.8 });
    const b = new THREE.Mesh(bGeo, bMat); b.visible = false; ctx.scene.add(b);
    const r = at(0, -6.1), B = { b, x0, z0, rx: r.x, rz: r.z, made, t: -delay, vy: 0, ph: 0 };
    balls.push(B);
    return B;
}
function otherBall(sp, made) { const w = at(sp[0], sp[1]); flyBall(w.x, w.z, made, 0); }
hook("prerender", dt => {
    dt = Math.min(0.05, dt || 0.016);
    for (let i = balls.length - 1; i >= 0; i--) {
        const B = balls[i]; B.t += dt;
        if (B.t < 0) continue;
        B.b.visible = true;
        const k = B.t / 0.9;
        if (k <= 1) {
            const ex = B.made ? B.rx : B.rx + 0.2, ez = B.made ? B.rz : B.rz + 0.15;
            B.b.position.set(B.x0 + (ex - B.x0) * k, 1.95 + (3.2 - 1.95) * k + 4 * 1.3 * k * (1 - k), B.z0 + (ez - B.z0) * k);
        } else {
            if (!B.ph) { B.ph = 1; B.vy = B.made ? -1 : 2; if (B.made) cue("click"); }
            B.vy -= 9.8 * dt; B.b.position.y += B.vy * dt;
            if (B.b.position.y < 0.12) { B.b.position.y = 0.12; if (B.vy < -1.5) cue("bounce"); B.vy = Math.abs(B.vy) * 0.5; }
        }
        if (B.t > 3) { B.b.removeFromParent(); balls.splice(i, 1); }
    }
    // walked off the court / the game went quiet → over, quietly
    const g = HZ.g;
    if (g && (!court() || (!onCourt() && !(U.busy)) || ctx.time - g.t > 90 || (g.over && ctx.time - g.t > 8))) {
        if (!g.over && court()) send({ op: "leave", gid: g.id });
        endGame(g.over ? "over" : "left");
    }
    if (HZ.open && HZ.open.mine && (ctx.time > HZ.open.until || !onCourt())) { if (!onCourt()) send({ op: "leave", gid: HZ.open.gid }); HZ.open = null; }
    if (court()) board();
});
on("town:leave", () => { if (HZ.g) endGame("left"); HZ.open = null; SB = null; HZ.shown = ""; });

export const horseDebug = { HZ, ME, SPOTS, shooter, onCourt };
if (ctx.useit && ctx.useit.debug) ctx.useit.debug.horse = horseDebug;
