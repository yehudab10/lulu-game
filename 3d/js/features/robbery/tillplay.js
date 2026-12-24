// features/robbery/tillplay.js — 🫳 THE TILL, PLAYED (ci/seenplay; the owner 2026-12-24: "what if it was more interactive with
// more choices about what to do?"). till.js asks what she's after and writes down what came of it; THIS is what happens between:
//   grab()   he goes to his oven. ✋ = a fistful out of the drawer, as many as she dares (data.js › HANDS). "Hm?" = he's about to
//            look: hands off, and she admires the ceiling. She walks off when SHE has had enough. Caught → put it back · run ·
//            knock something over (she's out while he picks it up, and drops some of it)
//   ask()    the health inspector is asked one question; the answer is on his wall
//   note()   the paper goes across the counter, he reads it; he pays, or it's the ladle: DUCK
// The camera stands on HIS side of the counter (interiors/film.js): him in front, busy, and her face and her hand behind him.
// Every sum and chance is rules.js' (handRisk, handTake, askRisk): nothing here decides money.
import * as THREE from "three";
import { rumble } from "../../input.js";
import { film } from "../interiors/film.js";
import { tone, noise, sfx } from "../interiors/fx.js";
import { HANDS, LINES, BREAKIN } from "./data.js";
import * as R from "./rules.js";
import { RB, pick, rollWrong, log } from "./index.js";

const HL = LINES.hands, NOTE_Y = 1.1;
// where he works with his back to her (she can't be seen from there) · the lens for each beat (sideways, and `up` = upright)
const SET = {
    pizza: { work: { x: -2.0, z: -3.0, ry: -Math.PI / 2 }, she: "he" },
    // (her register stands past the glass case: she works at the coffee urn beside it, two steps from it)
    bakery: { work: { x: 1.75, z: -3.05, ry: Math.PI / 2 }, she: "she", shots: {
        grab: { pos: [0.0, 2.2, -3.3], look: [1.95, 1.05, -2.1], fov: 48, up: { pos: [-1.0, 2.0, -3.25], look: [1.55, 0.98, -2.15], fov: 58 } },
        wrist: { pos: [0.1, 2.2, -3.3], look: [1.95, 1.0, -2.1], fov: 48, up: { pos: [-0.7, 1.9, -3.25], look: [1.65, 0.92, -2.15], fov: 58 } },
        note: { pos: [0.1, 2.2, -3.3], look: [1.95, 1.0, -2.1], fov: 48, up: { pos: [-0.7, 1.9, -3.25], look: [1.65, 0.92, -2.15], fov: 58 } },
    } },
};
const shotOf = (place, k) => ((SET[place] && SET[place].shots) || {})[k] || SHOT[k];
const SHOT = {
    // (over his shoulder at the oven: him, busy, in front; her with her hand in his drawer behind him)
    grab: { pos: [-3.75, 2.0, -3.0], look: [0.5, 1.18, -1.95], fov: 33, up: { pos: [-3.8, 2.05, -3.05], look: [0.55, 1.0, -2.0], fov: 44 } },
    wrist: { pos: [-1.75, 1.75, -3.05], look: [0.95, 1.12, -2.0], fov: 40, up: { pos: [-2.2, 1.85, -3.1], look: [0.72, 0.95, -2.15], fov: 52 } },
    // (she stands at the far end of the counter, the mural with the answer on the wall behind her)
    ask: { pos: [0.75, 1.8, -3.2], look: [-2.5, 1.0, -1.75], fov: 44, up: { pos: [1.5, 1.9, -3.25], look: [-2.6, 0.85, -1.8], fov: 54 } },
    note: { pos: [-1.6, 1.75, -3.1], look: [0.85, 1.1, -2.0], fov: 40, up: { pos: [-2.1, 1.85, -3.15], look: [0.65, 0.95, -2.15], fov: 52 } },
};
const spotOf = at => ({ x: at.hx, z: at.hz });
const cut = () => { sfx.womp(); rumble(0.5, 0.7, 260, true); };

/** A gesture HELD for `secs` (one played that slowly would take half of it to arrive). */
const pose = (p, name, secs) => { if (p.act(name, secs * 1.6)) p.action.t = secs * 0.6; };
/** She stands at the register, turned to it. */
async function stand(rt, at) {
    const s = spotOf(at);
    await rt.walkTo(s.x, s.z, 2);
    if (!rt.disposed) rt.faceTo = { x: at.x, z: at.z };
}
/** Everybody else in the room looks (and one of them has something to say). */
export function onlookers(rt, lines = HL.line, act = "look") {
    const L = rt.lulu.obj.position, them = rt.people.filter(q => /^line|eater/.test(q.id) && !q.gone && q.p.obj.visible);
    for (const q of them) { if (q.p.lookAt) q.p.lookAt(L.x, L.z, 3.5); if (!q.pose.sit && q.p.act) q.p.act(act); }
    const q = them[Math.floor(Math.random() * them.length)];
    if (q) rt.wait(1.1).then(() => { if (!rt.disposed) rt.bubble(pick(lines), q.p.obj, 2.6); });
}
/** Walk him a step toward `to` (→ there). */
function stepTo(k, to, dt, sp = 1.5) {
    const o = k.p.obj, dx = to.x - o.position.x, dz = to.z - o.position.z, d = Math.hypot(dx, dz);
    if (d < 0.06) { k.pose = Object.assign({}, k.pose, { walk: 0 }); return true; }
    const s = Math.min(d, sp * dt); o.position.x += dx / d * s; o.position.z += dz / d * s;
    k.pose = Object.assign({}, k.pose, { walk: sp });
    turn(k, Math.atan2(dx, dz), dt, 9);
    return false;
}
function turn(k, ry, dt, r = 7) { const o = k.p.obj; let d = ry - o.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); o.rotation.y += d * Math.min(1, dt * r); }
const faceHer = (rt, k, dt, r) => { const L = rt.lulu.obj.position, o = k.p.obj.position; turn(k, Math.atan2(L.x - o.x, L.z - o.z), dt, r); };
/** He goes back to where he always stands (on his own time). */
function sendHome(k, was) {
    k.pose = was.pose; let t = 0;
    k.post = (p, dt, T, rt) => {
        if ((t += dt) > 6 || stepTo(k, k.home, dt)) { k.pose = was.pose; k.post = was.post; k.faceLulu = was.face; p.obj.rotation.y = k.home.ry; return; }
        if (was.post) was.post(p, dt, T, rt);
    };
}
const hold = k => { const was = { pose: k.pose, post: k.post, face: k.faceLulu }; k.faceLulu = false; k.pose = {}; return was; };

/** 🤫 → { how: "ok" | "none" | "back" | "run" | "mess", n (fistfuls), take } */
export async function grab(rt, place, { k, T, at, p, take, till, who }) {
    const S = SET[place] || SET.pizza, F = film(rt), was = hold(k), L = rt.lulu;
    let n = 0, t = 0, cool = 0, bust = false, state = "go", st = 0, next = 1.4 + Math.random() * 0.6, hum = 0.4;
    try {
        F.to(shotOf(place, "grab"), { k: 6 });
        await stand(rt, at);
        if (rt.disposed) return { how: "none", n: 0, take: 0 };
        T.want = 1;
        const got = () => R.handTake(take, n, till);
        await rt.runMode({
            tap: true, up: HL.stop,
            prompt: () => (state === "peek" ? (S.she === "she" ? HL.waitF : HL.wait) : n ? `${HL.grab} · ${got()} so far` : HL.grab),
            start() { pose(L, "lurk", 30); },
            update(r, dt, I) {
                t += dt; st += dt; cool = Math.max(0, cool - dt);
                // him: to his work; now and then he looks round, and he says so first
                if (state === "go") { if (stepTo(k, S.work, dt, 1.9)) { state = "work"; st = 0; } }
                else if (state === "work") {
                    turn(k, S.work.ry, dt); if (k.p.acting !== "stir") k.p.act("stir");
                    if ((hum -= dt) <= 0) { hum = 2.6; r.bubble(pick(n >= HANDS.n ? HL.quiet : HL.hum), k.p.obj, 1.4); }
                    if (st > next) { state = "tell"; st = 0; r.bubble(pick(HL.tell), k.p.obj, HANDS.tell + 0.3, { hold: true }); k.p.act("sniff"); tone(620, 0.08, "sine", 0.06); }
                } else if (state === "tell") { if (st > HANDS.tell) { state = "peek"; st = 0; L.act("innocent", HANDS.peek + 0.1); T.want = 0.12; r.bubble(pick(Math.random() < 0.5 ? HL.innocent : HL.peek), Math.random() < 0.5 ? L.obj : k.p.obj, 1.2); } }
                else if (state === "peek") { faceHer(r, k, dt, 12); if (st > HANDS.peek) { state = "work"; st = 0; next = HANDS.every[0] + Math.random() * (HANDS.every[1] - HANDS.every[0]); hum = 1.2; pose(L, "lurk", 30); T.want = 1; } }
                if (!L.acting) pose(L, "lurk", 30);
                if (I.back) return true;
                // her: a fistful
                if ((I.interact || I.confirm) && cool <= 0 && state !== "go") {
                    cool = HANDS.cool;
                    if (state === "peek" || rollWrong(R.handRisk(p, n))) { bust = true; n++; return true; }
                    n++; L.act("rummage"); rumble(0.15, 0.25, 70, true); noise(0.09, 0.06, 2600); tone(900 + n * 90, 0.06, "triangle", 0.07);
                    const c = T.g.position; r.burst({ x: c.x, y: c.y + 0.22, z: c.z - 0.1 }, ["#FFD54F", "#FF7043", "#A5D6A7"], 7, 1.1, 0.045);
                    if (n === HANDS.n) onlookers(r);
                    if (n >= HANDS.most) return true;
                }
                return false;
            },
        });
        if (rt.disposed) return { how: "none", n, take: 0 };
        log("grab", { place, n, bust, secs: Math.round(t * 10) / 10 });
        if (!bust) {
            T.want = 0; tone(300, 0.05, "square", 0.05);
            L.act(n ? "pocket" : "innocent"); if (n) await rt.wait(0.45);
            if (!rt.disposed) rt.bubble(pick(n ? HL.walk : HL.none), L.obj, 2.2);
            await rt.wait(n ? 1.2 : 0.8);
            return { how: n ? "ok" : "none", n, take: got() };
        }
        // he's THERE: a hand over the counter, on her wrist
        cut(); F.to(shotOf(place, "wrist"), { k: 7 }); L.act("flinch", 1.1);
        k.p.act("point"); rt.bubble(pick(LINES.sneak.seen), k.p.obj, 2.4, { hold: true, own: true }); onlookers(rt, HL.lineNote);
        const by = { x: at.x + 0.05, z: at.z - 0.8 };
        await rt.runMode({ update: (r, dt) => stepTo(k, by, dt, 5.5) || (st += dt) > 6 });
        if (rt.disposed) return { how: "none", n, take: 0 };
        k.pose = {}; k.post = (q, dt) => faceHer(rt, k, dt, 9);
        pose(k.p, "reach", 30); pose(L, "lurk", 30);
        await rt.wait(0.35);
        const c = rt.disposed ? 0 : await rt.choose(who, "My drawer. Now. Or I call Knish.", HL.caught, { person: k.p });
        if (rt.disposed) return { how: "none", n, take: 0 };
        const how = c === 1 ? "run" : c === 2 ? "mess" : "back";
        log("wrist", { how });
        k.p.action = null; k.post = was.post;
        if (how === "back") { L.act("give"); T.want = 0; await rt.wait(0.7); return { how, n, take: 0 }; }
        if (how === "mess") {
            L.act("swat"); await rt.wait(0.2); if (rt.disposed) return { how, n, take: 0 };
            topple(rt, T); noise(0.5, 0.2, 900); rumble(0.7, 0.6, 260, true);
            rt.bubble(HL.mess[place] || HL.mess.pizza, k.p.obj, 2.6, { hold: true }); k.p.act("panic", 0.7);
            await rt.wait(0.55); if (rt.disposed) return { how, n, take: 0 };
            k.p.act("dig", 6); rt.bubble(HL.messHer, L.obj, 1.8);
        } else L.act("pocket");
        // out of the door on her own feet, with him after her
        const d = rt.spots.door || { x: 3.2, z: 3 }, chase = how === "run" ? rt.runMode({ update: (r, dt) => stepTo(k, { x: 2.0, z: at.z - 0.6 }, dt, 3.4) || !r.auto }) : null;
        rt.faceTo = null; F.to({ pos: [0.2, 2.0, -1.2], look: () => [L.obj.position.x, 1.0, L.obj.position.z], fov: 48, up: { pos: [-0.6, 2.2, -1.4], fov: 60 } }, { k: 4 });
        if (!chase) await rt.walkTo(d.x, d.z - 0.6, 1.5); else { rt.auto = { x: d.x, z: d.z - 0.6, t: 1.5, res() {} }; await chase; if (rt.auto) await rt.wait(0.5); }
        const n2 = got();
        return { how, n, take: how === "mess" ? Math.round(n2 * HANDS.mess) : n2 };
    } finally {
        F.off(); T.want = 0;
        if (!rt.disposed) { rt.faceTo = null; if (L.acting === "lurk") L.action = null; if (k.p.acting === "reach") k.p.action = null; sendHome(k, was); }
    }
}

/** 🌙 A dark shop: the drawer, a few bills at a time (rules' same handRisk: which one trips the wire), or three blows at the cash box.
 *  Headlights cross the shop now and then: she's down and still, or somebody saw her. trip() rings (once).
 *  → { n (of HANDS.n; all of it when the box is forced), trip } */
export async function dark(rt, { T, at, p, loud, trip }) {
    const F = film(rt), L = rt.lulu, need = loud ? BREAKIN.hits : HANDS.n, M = beam(rt);
    let n = 0, t = 0, cool = 0, rang = false, state = "dark", st = 0, next = 1.5 + Math.random();
    const ring = () => { if (!rang) { rang = true; trip(); } };
    try {
        F.to({ pos: [0.3, 1.95, 2.42], look: [-0.5, 1.02, 0.75], fov: 52, up: { pos: [0.15, 2.0, 2.45], look: [-0.45, 0.95, 0.75], fov: 62 } }, { k: 6 });
        await stand(rt, Object.assign({}, at, { hx: at.x })); if (rt.disposed) return { n: 0, trip: false };
        T.want = loud ? 0.1 : 1;
        await rt.runMode({
            tap: true, up: BREAKIN.stop,
            prompt: () => (state === "light" ? BREAKIN.still : loud ? BREAKIN.pry : BREAKIN.grab),
            start() { pose(L, "lurk", 30); },
            update(r, dt, I) {
                t += dt; st += dt; cool = Math.max(0, cool - dt);
                if (state === "dark" && st > next) { state = "tell"; st = 0; r.bubble(pick(BREAKIN.car), L.obj, 1.3); tone(90, 0.9, "sawtooth", 0.05, 130); }
                else if (state === "tell") { M.at(-4.6 + st / HANDS.tell * 1.6, 0.5); if (st > HANDS.tell) { state = "light"; st = 0; L.act("hide", HANDS.peek + 0.15); } }
                else if (state === "light") { M.at(-3 + st / HANDS.peek * 6, 1); L.obj.scale.y += (0.7 - L.obj.scale.y) * Math.min(1, dt * 14); if (st > HANDS.peek) { state = "dark"; st = 0; M.at(9, 0); next = BREAKIN.every[0] + Math.random() * (BREAKIN.every[1] - BREAKIN.every[0]); pose(L, "lurk", 30); } }
                if (state !== "light") L.obj.scale.y += (1 - L.obj.scale.y) * Math.min(1, dt * 14);
                if (!L.acting) pose(L, "lurk", 30);
                if (I.back) return true;
                if ((I.interact || I.confirm) && cool <= 0) {
                    cool = loud ? 0.5 : HANDS.cool;
                    if (state === "light") { L.obj.scale.y = 1; r.bubble(pick(BREAKIN.seenHer), L.obj, 2, { hold: true }); ring(); }
                    if (loud) ring(); else if (rollWrong(R.handRisk(p, n))) ring();
                    n++; const c = T.g.position;
                    L.act(loud ? "swing" : "rummage"); rumble(loud ? 0.7 : 0.15, loud ? 0.6 : 0.25, loud ? 200 : 70, true); noise(loud ? 0.18 : 0.09, loud ? 0.2 : 0.06, loud ? 900 : 2600);
                    r.burst({ x: c.x, y: c.y + 0.2, z: c.z }, loud ? ["#ECEFF1", "#FFF59D"] : ["#FFD54F", "#FF7043", "#A5D6A7"], 7, loud ? 1.8 : 1.1, 0.045);
                    if (loud && n >= need) T.want = 1;
                    if (n >= need) return true;
                }
                return false;
            },
        });
        log("dark", { n, loud, rang, secs: Math.round(t * 10) / 10 });
        if (!rt.disposed) { if (loud && n >= need) await scoop(rt, T); L.act(n ? "pocket" : "innocent"); await rt.wait(0.7); }
        return { n: loud ? (n >= need ? HANDS.n : 0) : n, trip: rang };
    } finally { M.off(); F.off(); T.want = 0; L.obj.scale.y = 1; if (!rt.disposed) { rt.faceTo = null; if (L.acting === "lurk") L.action = null; } }
}
/** A car's headlights through the shop window: a bright patch that crosses the room (a picture of light, no lamp). */
function beam(rt) {
    const c = document.createElement("canvas"); c.width = c.height = 128; const g = c.getContext("2d"), G = g.createRadialGradient(64, 64, 4, 64, 64, 62);
    G.addColorStop(0, "rgba(255,248,214,1)"); G.addColorStop(0.55, "rgba(255,240,180,.55)"); G.addColorStop(1, "rgba(255,240,180,0)"); g.fillStyle = G; g.fillRect(0, 0, 128, 128);
    const m = rt.own(new THREE.MeshBasicMaterial({ map: rt.own(new THREE.CanvasTexture(c)), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })), grp = new THREE.Group();
    const floor = new THREE.Mesh(rt.own(new THREE.PlaneGeometry(2.6, 5.4)), m); floor.rotation.x = -Math.PI / 2; floor.position.set(0, 0.02, -0.9);
    const win = new THREE.Mesh(rt.own(new THREE.PlaneGeometry(3.2, 2.6)), m); win.position.set(0, 1.5, -2.9); grp.add(floor, win); grp.visible = false; rt.add(grp);
    return { at(x, a) { grp.visible = a > 0; grp.position.x = x; m.opacity = a * 0.95; }, off() { grp.removeFromParent(); } };
}

/** The loose things by the register go over the edge. */
function topple(rt, T) {
    const M = T.loose || [];
    const v = M.map((m, i) => ({ m, vx: -0.3 - i * 0.35, vy: 1.4 + i * 0.35, vz: -1.5 - (i % 2) * 0.5, s: 3 + i * 2 }));
    rt.runMode({ update(r, dt) { let live = false; for (const q of v) { if (q.m.position.y <= 0.06) continue; live = true; q.vy -= 9 * dt; q.m.position.x += q.vx * dt; q.m.position.y = Math.max(0.05, q.m.position.y + q.vy * dt); q.m.position.z += q.vz * dt; q.m.rotation.x += q.s * dt; q.m.rotation.z += q.s * 0.4 * dt; if (q.m.position.y <= 0.06) q.m.rotation.set(0, q.s, 0); } return !live; } });
}

/** 🗣️ His one question. → the risk as it now stands. */
export async function ask(rt, place, { k, p, who }) {
    const F = film(rt), L = rt.lulu, card = paper(rt, 0.13, 0.085, "#1565C0", "BUS PASS");
    try {
        F.to(SHOT.ask, { k: 4 });
        // (an inspector coming through: the line takes a step back from the counter)
        const line = rt.people.filter(q => /^line/.test(q.id) && !q.gone);
        for (const q of line) { const was = { post: q.post, collide: q.collide, pose: q.pose }, to = { x: q.p.obj.position.x, z: q.home.z + 0.55 }; q.collide = false; let u = 0; q.post = (o, dt) => { if ((u += dt) < 9) { if (stepTo(q, to, dt, 1.2)) faceHer(rt, q, dt, 4); } else if (stepTo(q, q.home, dt, 1.2) || u > 14) { q.pose = was.pose; q.post = was.post; q.collide = was.collide; q.p.obj.rotation.y = q.home.ry; } }; }
        await stand(rt, { x: k.p.obj.position.x, z: k.p.obj.position.z, hx: -2.35, hz: -1.4 });
        if (rt.disposed) return { p, right: false, F };
        const i = RB.force.ask != null ? RB.force.ask : Math.floor(Math.random() * 2), Q = (HL.ask[place] || HL.ask.pizza)[i];
        if (L.limbs.Arm_R) { rt.hold(L, card, { y: -0.52, z: 0.03 }); pose(L, "give", 40); }
        rt.bubble(pick(LINES.talk.her), L.obj, 2.8);
        await rt.wait(1.7);
        if (rt.disposed) return { p, right: false, F };
        k.p.act("look", 1.6); await rt.wait(0.5);
        if (rt.disposed) return { p, right: false, F };
        const order = [0, 1, 2].sort(() => Math.random() - 0.5), c = await rt.choose(who, Q[0], order.map(j => Q[1][j]), { person: k.p });
        const right = order[c] === Q[2];
        log("ask", { place, i, right });
        if (rt.disposed) return { p, right, F };
        rt.bubble(pick(right ? HL.askRight : HL.askWrong), k.p.obj, 2, { hold: true }); k.p.act(right ? "nod" : "sniff");
        await rt.wait(1.3);
        return { p: R.askRisk(p, right), right, F };
    } finally { card.removeFromParent(); if (L.acting === "give") L.action = null; rt.faceTo = null; }
}

/** 📝 The paper crosses the counter and he reads it. */
export async function note(rt, place, { k, T, at }) {
    const F = film(rt), L = rt.lulu, kx = k.p.obj.position.x, was = hold(k);
    F.to(shotOf(place, "note"));
    await stand(rt, at);
    if (rt.disposed) return F;
    // (he comes to the register's side of the counter: a customer has something for him)
    const by = { x: at.x - 0.15, z: at.z - 0.8 };
    let t = 0; await rt.runMode({ update: (r, dt) => stepTo(k, by, dt, 2.4) || (t += dt) > 4 });
    if (rt.disposed) return F;
    k.pose = {}; k.post = (q, dt) => faceHer(rt, k, dt, 9); void kx;
    T.unhold = () => { if (!rt.disposed) sendHome(k, was); };
    const S = paper(rt, 0.2, 0.26, "#FFFDE7", HL.paper), a = { x: at.x + 0.42, z: at.z + 0.3 }, b = { x: at.x + 0.12, z: at.z - 0.3 };
    S.position.set(a.x, NOTE_Y, a.z); S.rotation.set(-Math.PI / 2, 0, 2.7); rt.add(S);
    L.act("reach", 1.3); rt.bubble(pick(LINES.stickup.her), L.obj, 2.2); noise(0.35, 0.05, 3200);
    let u = 0; await rt.runMode({ update(r, dt) { u = Math.min(1, u + dt / 0.7); const e = u * u * (3 - 2 * u); S.position.x = a.x + (b.x - a.x) * e; S.position.z = a.z + (b.z - a.z) * e; return u >= 1; } });
    if (rt.disposed) return F;
    onlookers(rt, HL.lineNote);
    // he picks it up and reads: long enough to wonder
    S.removeFromParent(); S.rotation.set(0.5, 0, 0); if (k.p.limbs.Arm_R) rt.hold(k.p, S, { y: -0.55, z: 0.06, rx: Math.PI * 0.55 }); pose(k.p, "give", 1.7);
    L.act("innocent", 1.7); await rt.wait(1.55);
    S.removeFromParent();
    return F;
}
/** The till comes out and she takes it all, two hands. */
export async function scoop(rt, T) {
    T.want = 1;
    for (let i = 0; i < 3 && !rt.disposed; i++) { rt.lulu.act("rummage"); noise(0.09, 0.06, 2600); tone(900 + i * 120, 0.06, "triangle", 0.07); const c = T.g.position; rt.burst({ x: c.x, y: c.y + 0.22, z: c.z - 0.1 }, ["#FFD54F", "#FF7043", "#A5D6A7"], 8, 1.2, 0.045); await rt.wait(0.36); }
    T.want = 0;
}
/** The ladle. One warning; ✋ in time = under it. → ducked? */
export async function ladle(rt, k, T) {
    const M = c => rt.own(new THREE.MeshStandardMaterial({ color: c, roughness: 0.4, metalness: 0.3 })), g = new THREE.Group();
    const stick = new THREE.Mesh(rt.own(new THREE.CylinderGeometry(0.022, 0.022, 0.5, 8)), M("#B0BEC5")), cup = new THREE.Mesh(rt.own(new THREE.SphereGeometry(0.12, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.55)), M("#CFD8DC"));
    stick.position.y = -0.22; cup.position.y = -0.5; cup.rotation.x = Math.PI; g.add(stick, cup);
    if (k.p.limbs.Arm_R) rt.hold(k.p, g, { y: -0.46, z: 0.04, rx: -1.2 });
    let ducked = false, t = 0, hit = false; const L = rt.lulu, land = HANDS.warn + 0.12;
    k.p.act("swing", land / 0.5); tone(500, 0.3, "sawtooth", 0.05, 900);
    await rt.runMode({ tap: true, prompt: () => (ducked ? "" : HL.duck), update(r, dt, I) {
        t += dt;
        if (!ducked && !hit && t < land && (I.interact || I.confirm)) { ducked = true; L.act("duck", 1.1); }
        L.obj.scale.y += ((ducked && t < land + 0.45 ? 0.72 : 1) - L.obj.scale.y) * Math.min(1, dt * 18);
        if (!hit && t >= land) { hit = true; if (ducked) { noise(0.25, 0.2, 2400); tone(1400, 0.25, "square", 0.06, 700); rumble(0.3, 0.5, 120, true); r.burst({ x: T.g.position.x + 0.2, y: 1.3, z: T.g.position.z }, ["#ECEFF1", "#FFF59D"], 8, 1.6, 0.05); r.bubble(pick(HL.clang), k.p.obj, 2.2, { hold: true }); } }
        if (t < land + (ducked ? 0.7 : 0.05)) return false;
        L.obj.scale.y = 1; return true;
    } });
    log("ladle", { ducked });
    if (ducked && !rt.disposed) rt.bubble(pick(HL.ducked), L.obj, 1.6);
    rt.wait(1.2).then(() => g.removeFromParent());
    return ducked;
}

/** A card / a sheet with something written on it (drawn both sides). */
function paper(rt, w, h, color, text) {
    const c = document.createElement("canvas"), px = 256; c.width = px; c.height = Math.round(px * h / w);
    const g = c.getContext("2d"), L = Array.isArray(text) ? text : [text];
    g.fillStyle = color; g.fillRect(0, 0, c.width, c.height); g.fillStyle = Array.isArray(text) ? "#263238" : "#FFFFFF"; g.textAlign = "center"; g.textBaseline = "middle"; g.font = "bold 44px Fredoka, Arial, sans-serif";
    L.forEach((s, i) => g.fillText(s, c.width / 2, c.height * (i + 1) / (L.length + 1), c.width * 0.9));
    const tx = rt.own(new THREE.CanvasTexture(c)); tx.colorSpace = THREE.SRGBColorSpace;
    return new THREE.Mesh(rt.own(new THREE.PlaneGeometry(w, h)), rt.own(new THREE.MeshStandardMaterial({ map: tx, side: THREE.DoubleSide, roughness: 0.9 })));
}
export const tillPlayDebug = { shotOf, grab, ask, note, ladle, scoop, SHOT, SET };
