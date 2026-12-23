// features/hotel/dates.js — 💑 PEOPLE-WATCHING IN THE SUNKEN LOUNGE: the dates are ACTED, not captioned (golden rule 12).
//
// Four couples at the tulip tables (CAST in data.js), each at a different stage of an arc that moves on a step each REAL day
// (the same day for everyone). Each stage is a little script of beats; a couple plays its next beat every CAST.beat s on the
// shared clock (rt.moment: online every player in the lounge watches the same moment). A beat is body language on the
// instanced crowd agents — leaning in, sipping, checking a watch, texting under the table, looking away, laughing, freezing
// (the long silence), a dropped fork, a napkin sketch, standing up — and now and then ONE short line as a bubble over the
// one who says it. Mrs. Gutfreund peers over her menu two sofas from couple A; Mendy the waiter walks his loop of the
// tables with a tray; a bellhop wheels a luggage cart from the desk to the tubes and back. Nothing pops over Lulu.
import * as THREE from "three";
import { CAST } from "./data.js";
import { tone } from "../interiors/fx.js";

const DAY = () => Math.floor(Date.now() / 86400000);
const wrap = a => { while (a > Math.PI) a -= Math.PI * 2; while (a < -Math.PI) a += Math.PI * 2; return a; };

/** The cast: tables already drawn by the lobby; this seats the couples + the mother + the waiter + the bellhop. */
export function buildDates(rt, npc, PIT) {
    const D = rt.data, day = DAY();
    D.couples = CAST.couples.map((c, k) => {
        const t = CAST.tables[k], y = PIT.y + 0.42;
        const him = npc(rt, { id: "c" + k + "him", look: "man", x: t.x - 0.75, z: t.z, ry: Math.PI / 2, y, pose: { sit: true }, top: c.top[0], bot: "#212121", hair: c.hair[0], hat: true });
        const her = npc(rt, { id: "c" + k + "her", look: "woman", x: t.x + 0.75, z: t.z, ry: -Math.PI / 2, y, pose: { sit: true }, top: c.top[1], bot: "#263238", hair: c.hair[1] });
        him.a.homeRy = Math.PI / 2; her.a.homeRy = -Math.PI / 2;
        const stage = (day + k * 2) % c.stages.length;
        return { c, k, t, him, her, stage, i: 0, home: { him: { x: him.a.x, z: him.a.z }, her: { x: her.a.x, z: her.a.z } }, fx: {} };
    });
    // Mrs. Gutfreund: "coincidentally" two sofas from couple A, a menu in both hands
    const A = CAST.tables[0];
    D.mom = npc(rt, { id: "mom", look: "woman", x: PIT.x0 + 0.42, z: A.z - 2.6, ry: Math.PI / 2, y: PIT.y + 0.42, pose: { sit: true, hold: true }, top: CAST.mom.top, bot: "#3E2723", hair: "#212121" });
    D.mom.a.homeRy = Math.PI / 2;
    D.menu = new THREE.Mesh(rt.own(new THREE.BoxGeometry(0.34, 0.44, 0.02)), rt.own(new THREE.MeshStandardMaterial({ color: "#C62828", roughness: 0.7 })));
    D.menu.name = "hotel_momMenu"; rt.add(D.menu);
    // Mendy the waiter: a loop round the tables (on the pit floor), a tray up
    const loop = [[-4.6, -4.2], [4.6, -4.2], [4.4, -7.0], [0.2, -7.0], [-4.4, -7.0]];
    D.waiter = npc(rt, { id: "waiter", look: "man", x: loop[0][0], z: loop[0][1], y: PIT.y, top: CAST.waiter.top, bot: CAST.waiter.bot, hair: "#212121", pose: {} });
    D.wLoop = loop; D.wI = 0;
    D.tray = new THREE.Mesh(rt.own(new THREE.CylinderGeometry(0.22, 0.22, 0.03, 16)), rt.own(new THREE.MeshStandardMaterial({ color: "#B0BEC5", metalness: 0.7, roughness: 0.3 })));
    D.tray.name = "hotel_tray"; rt.add(D.tray);
    // a bellhop + his brass luggage cart: the desk ⇄ the right-hand tube
    D.bell = npc(rt, { id: "bellhop", look: "man", x: 7.2, z: 2.2, top: CAST.bellhop.top, bot: CAST.bellhop.bot, hair: "#3E2723", pose: { hold: false } });
    const cart = new THREE.Group();
    const brass = rt.own(new THREE.MeshStandardMaterial({ color: "#FFB300", metalness: 0.8, roughness: 0.3 }));
    const base = new THREE.Mesh(rt.own(new THREE.BoxGeometry(0.6, 0.06, 1.0)), brass); base.position.y = 0.2;
    const arch = new THREE.Mesh(rt.own(new THREE.TorusGeometry(0.5, 0.03, 6, 14, Math.PI)), brass); arch.position.y = 0.2; arch.rotation.y = Math.PI / 2;
    const cases = new THREE.Mesh(rt.own(new THREE.BoxGeometry(0.45, 0.5, 0.7)), rt.own(new THREE.MeshStandardMaterial({ color: "#6D4C41", roughness: 0.8 }))); cases.position.y = 0.5;
    cart.add(base, arch, cases); cart.name = "hotel_cart"; cart.userData.moves = true; rt.add(cart);
    D.cart = cart; D.bellLeg = 0;
}

// (sat in the lounge she's WATCHING: the lines she overhears come up a little bigger)
function sayAt(rt, who, line) { if (line) rt.bubble(line, who.p.obj, 2.4, { size: rt.data.watching ? 1.0 : 0.85 }); }

/** 👀 PEOPLE-WATCHING: sat on a banquette / a bar stool, the camera turns — gently, and only while the player leaves the
 *  look alone (the engine's rt.focusAt) — to the table whose couple just did something, and stays on it until the next
 *  beat elsewhere. Standing up hands the camera straight back. */
function watchTick(rt, dt) {
    const D = rt.data, sit = D.sitting, on = !!(sit && /^(bq|stool)/.test(sit.id || "") && !D.inRoom && !D.atPool);
    if (!on) { if (D.watching) { D.watching = false; if (rt.focusAt === D.watchAt) rt.focusAt = null; } return; }
    const last = D.lastBeat, d = last && D.couples[last.k];
    const t = d ? d.t : CAST.tables[0];
    const W = D.watchAt || (D.watchAt = new THREE.Vector3(t.x, 0, t.z));
    W.x += (t.x - W.x) * Math.min(1, dt * 1.5); W.z += (t.z - W.z) * Math.min(1, dt * 1.5); W.y = (D.pitY || -0.6) + 1.0;
    if (!D.watching) { D.watching = true; W.set(t.x, W.y, t.z); }
    if (!rt.active && !rt.focusAt) rt.focusAt = W;
}

/** One beat of couple d's stage script. */
function beat(rt, d) {
    const D = rt.data, S = d.c.stages[d.stage], b = S[d.i % S.length];
    d.i++;
    if (d.i % S.length === 0) d.stage = (d.stage + (d.i >= S.length * 3 ? 1 : 0)) % d.c.stages.length;     // (a script plays 3× a visit, then the next stage — the same on every screen)
    const [who, act, line] = b;
    const actors = who === "both" ? [d.him, d.her] : who === "him" ? [d.him] : who === "her" ? [d.her] : who === "mom" ? [D.mom] : who === "waiter" ? [D.waiter] : [];
    for (const p of actors) act1(rt, d, p, act);
    if (line) sayAt(rt, actors[0] || d.him, line);
    rt.data.lastBeat = { k: d.k, act, who };
}
function act1(rt, d, p, act) {
    const a = p.a, D = rt.data, partner = p === d.him ? d.her : d.him, home = p === d.him ? d.home.him : p === d.her ? d.home.her : null;
    a.fx = a.fx || {};
    switch (act) {
        case "lean": a.fx.lean = 3.5; a.talkT = 1.4; break;
        case "sip": a.fx.sip = 1.6; break;
        case "watch": a.fx.watch = 1.8; break;
        case "phone": a.fx.phone = 4.5; break;
        case "away": a.fx.away = 3.2; break;
        case "laugh": a.cheerT = 0.7; a.talkT = 1.0; tone(520 + Math.random() * 120, 0.08, "sine", 0.02, 680); break;
        case "nod": a.talkT = 1.8; break;
        case "freeze": a.talkT = 0; a.fx.freeze = 3.0; break;
        case "fork": rt.burst({ x: d.t.x + (p === d.him ? -0.3 : 0.3), y: rt.data.pitY + 0.75, z: d.t.z }, ["#CFD8DC", "#ECEFF1"], 6, 1.2, 0.04); tone(1800, 0.06, "triangle", 0.03, 2400); a.fx.away = 1.2; break;
        case "napkin": a.fx.watch = 2.6; break;
        case "peek": a.fx.peek = 2.6; break;
        case "menu": if (a === D.mom.a) D.momPeek = 2.4; break;
        case "wave": a.waveT = 1.4; a.talkT = 1.0; break;
        case "stand": a.fx.stand = 3.0; a.cheerT = 1.2; if (partner) partner.a.cheerT = 1.2; rt.burst({ x: d.t.x, y: rt.data.pitY + 1.6, z: d.t.z }, ["#FF4081", "#FFD740", "#40C4FF", "#FFFFFF"], 18, 2.2, 0.05); break;
    }
}

/** The lounge's frame: beats on the shared clock, the acting eased onto the crowd agents, the waiter's loop, the cart. */
export function datesTick(rt, dt) {
    const D = rt.data;
    if (!D.couples) return;
    D.pitY = D.pitY != null ? D.pitY : -0.6;
    watchTick(rt, dt);
    for (const d of D.couples) {
        rt.moment("date" + d.k, CAST.beat[0] + d.k * 0.3, CAST.beat[1] + d.k * 0.3, dt, () => beat(rt, d));
        for (const p of [d.him, d.her]) {
            const a = p.a, fx = a.fx || (a.fx = {}), home = p === d.him ? d.home.him : d.home.her, toward = p === d.him ? 1 : -1;
            for (const k of Object.keys(fx)) fx[k] = Math.max(0, fx[k] - dt);
            // the pose: texting under the table / a cup to the mouth / a look at the watch (the arm, by the crowd's own poses)
            a.pose.phone = fx.phone > 0 || fx.sip > 0;
            a.pose.point = fx.watch > 0;
            // leaning in: a little closer over the table; standing: up off the banquette
            const lean = fx.lean > 0 ? 0.16 : 0, stand = fx.stand > 0;
            a.x += ((home.x + toward * lean) - a.x) * Math.min(1, dt * 4);
            a.pose.sit = !stand;
            a.y += ((stand ? D.pitY : D.pitY + 0.42) - a.y) * Math.min(1, dt * 6);
            // looking away / peeking at the other couple / frozen stiff
            const base = p === d.him ? Math.PI / 2 : -Math.PI / 2;
            a.homeRy = base + (fx.away > 0 ? toward * 1.0 : 0) + (fx.peek > 0 ? toward * -1.6 * Math.sign(d.t.x || 1) : 0);
        }
    }
    // Mrs. Gutfreund's menu: in front of her face, lowered for a peek now and then
    const m = D.mom.a;
    if (D.momPeek > 0) D.momPeek -= dt;
    rt.moment("momPeek", 9, 14, dt, () => { D.momPeek = 2.2; });
    const peek = D.momPeek > 0 ? 0.22 : 0;
    D.menu.position.set(m.x + Math.sin(m.ry) * 0.32, m.y + 0.86 - peek, m.z + Math.cos(m.ry) * 0.32);
    D.menu.rotation.set(0, m.ry, 0);
    m.pose.hold = !(D.momPeek > 0);
    // Mendy the waiter: his loop, a pause at each table, the tray carried up
    const w = D.waiter.a;
    if (!w.target && !(D.wWait > 0)) { D.wI = (D.wI + 1) % D.wLoop.length; const [x, z] = D.wLoop[D.wI]; rt.data.crowd.walkTo(w, x, z, 1.1).then(() => { D.wWait = 2.5; }); }
    if (D.wWait > 0) D.wWait -= dt;
    D.tray.position.set(w.x + Math.sin(w.ry + 0.5) * 0.35, w.y + 1.32, w.z + Math.cos(w.ry + 0.5) * 0.35);
    w.pose.phone = true;            // (the arm up: the tray)
    // the bellhop's cart: desk → tube → desk, the cart in front of him
    const b = D.bell.a;
    if (!b.target && !(D.bWait > 0)) { D.bellLeg ^= 1; const to = D.bellLeg ? { x: 9.6, z: -6.6 } : { x: 7.2, z: 2.2 }; rt.data.crowd.walkTo(b, to.x, to.z, 0.9).then(() => { D.bWait = 6; }); }
    if (D.bWait > 0) D.bWait -= dt;
    D.cart.position.set(b.x + Math.sin(b.ry) * 0.75, 0, b.z + Math.cos(b.ry) * 0.75);
    D.cart.rotation.y = b.ry;
    b.pose.point = true;            // (both hands forward on the cart's bar)
}
