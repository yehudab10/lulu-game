// features/robbery/till.js — 🍕 A TILL IN A ROOM (L1: the pizza shop in each town; more rooms are rows of data.js › TILL).
// Nothing is added to the shop's own file: on `interior:enter` the room's runtime gets a cash register on its counter and
// ONE ✋ "🧾 The till" — which ASKS what she's after (golden rule 13), every way open (golden rule 14), the world answering:
//   👀 case it    what's in the drawer at this hour of the world's clock + how alert he is (a line in her head; free)
//   🤫 sneak      he goes to the oven; she takes fistfuls out of the drawer and stops when she's had enough. Seen → ↩️ put it back
//                 (nothing on file, he remembers her), 🏃 run for it, or knock his boxes over (the cop on the beat is outside)
//   🗣️ talk       "health inspector": he asks one question (the answer's on the wall), then pays the "fine" — or calls it in
//   📝 note       slid across the counter; he hands the till over (all of it — and everyone in line saw her face: a
//                 warrant, always) or reads it, laughs and swings the ladle (duck, or BONK — cartoon)
//                 (all three are PLAYED, with her in the picture: tillplay.js)
// The take is HOT (index.js). The till holds what the shop really took by this hour, minus what she took today.
import * as THREE from "three";
import { ctx, on, hook } from "../../core/ctx.js";
import * as H from "../../hud.js";
import { rumble } from "../../input.js";
import { current } from "../interiors/engine.js";
import { TILL, WAYS, HOT, LINES, SWITCH } from "./data.js";
import * as R from "./rules.js";
import { S, RB, live, free, pick, fill, townId, record, riskNow, rollWrong, copOutside, tillHere, log } from "./index.js";
import * as PLAY from "./tillplay.js";
import { alertOf, caseDone, oddsLine, lookNow } from "./careful.js";

const ROOMS = Object.fromEntries(Object.entries(TILL).map(([place, T]) => [T.room, place]));
const keyOf = place => `${place}@${townId() || "lakewood"}`;
// (the pizza shop's counter: rooms.js — cx −1.2, cz −2.1, top at 1.08; the register stands at its right end, his left)
const SPOT = { pizza: { x: 0.5, z: -2.1, y: 1.08, ry: 0.45, hx: 1.25, hz: -1.38, oven: { x: -4.0, z: -2.6 } } };
// (🥖 the bakery is the same room, but its glass case fills that end of the counter: the register has a stand of its own past it)
SPOT.bakery = { x: 2.0, z: -2.05, y: 1.08, ry: 0.45, hx: 2.15, hz: -1.25, stand: true };
/** A place's own line (data.js › TILL[place].lines) or the shared one. */
const lineOf = (place, k, def) => (TILL[place] && TILL[place].lines && TILL[place].lines[k]) || def;

on("interior:enter", ({ id } = {}) => {
    const place = ROOMS[id];
    if (!place || !live() || (place !== "pizza" && SWITCH[place] === false)) return;
    const rt = current();
    if (!rt) return;
    const go = () => { if (!rt.disposed && rt.def.id === id) dress(rt, place); };
    if (rt.ready) go(); else { let n = 0; const iv = setInterval(() => { if (rt.disposed || ++n > 400) return clearInterval(iv); if (rt.ready) { clearInterval(iv); go(); } }, 50); }
});

/** The register on the counter + the ✋. */
function dress(rt, place) {
    if (rt.data.robTill) return;
    const at = SPOT[place];
    const T = rt.data.robTill = Object.assign(buildRegister(rt, at), { place });
    extras(rt, at, T, place);
    rt.hot({ id: "robTill", x: at.hx, z: at.hz, r: 0.62, who: TILL[place].keeper,
        label: () => (live() ? LINES.tillBtn : null),
        enabled: () => free() && !RB.job,
        action: () => { tillMenu(rt, place).catch(e => console.error("[robbery] till", e)); } });
    // he knows her (seen here before): one line when she comes in
    familyLeaves(rt);
    const rec = S.places[keyOf(place)];
    // (…unless she's changed since: then she only reminds him of somebody — careful.js)
    const other = rec && rec.look != null && rec.look !== lookNow();
    if (rec && rec.seenHere) rt.wait(2.4).then(() => { const k = rt.byId[TILL[place].keeper]; if (!rt.disposed && k) rt.bubble(pick(other ? LINES.keeperMaybe : lineOf(place, "keeperBack", LINES.keeperBack)), k.p.obj, 3); });
    return T;
}
/** What stands by it: the bakery's stand, and the few loose things that can go over the edge (tillplay.js › topple). */
function extras(rt, at, T, place) {
    const add = (w, h, d, c, x, y, z, ry = 0) => { const m = new THREE.Mesh(rt.own(new THREE.BoxGeometry(w, h, d)), rt.own(new THREE.MeshStandardMaterial({ color: c, roughness: 0.9 }))); m.position.set(x, y, z); m.rotation.y = ry; m.receiveShadow = true; rt.add(m); return m; };
    if (at.stand) { add(0.66, 1.0, 0.7, "#8D6E4F", at.x, 0.5, at.z); add(0.74, 0.06, 0.78, "#ECEFF1", at.x, 1.04, at.z); rt.cols.push({ id: "tillStand", x0: at.x - 0.37, x1: at.x + 0.37, z0: at.z - 0.39, z1: at.z + 0.39, on: true }); }
    T.loose = [0, 1, 2].map(i => (place === "pizza" ? add(0.42, 0.05, 0.42, i % 2 ? "#E8D4B0" : "#DCC39A", 1.32, 1.214 + i * 0.052, -2.12, i * 0.12) : add(0.2, 0.09, 0.12, "#C68B3E", at.x + 0.24, 1.115 + i * 0.09, at.z - 0.2 + (i % 2) * 0.03, 0.4 + i)));
}
/** The box-built register at { x, y, z, ry } in a room (its drawer opens toward −z local: the keeper's side). → { g, drawer, open, want } */
export function buildRegister(rt, at) {
    const M = (c, o = {}) => rt.own(new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.6 }, o)));
    const box = (w, h, d, m) => { const me = new THREE.Mesh(rt.own(new THREE.BoxGeometry(w, h, d)), m); me.castShadow = true; return me; };
    const g = new THREE.Group(); g.name = "RobTill";
    const body = box(0.46, 0.16, 0.36, M("#37474F")); body.position.set(0, 0.08, 0); g.add(body);
    const top = box(0.44, 0.1, 0.2, M("#455A64")); top.position.set(0, 0.2, -0.05); top.rotation.x = -0.35; g.add(top);
    const keys = box(0.36, 0.02, 0.12, M("#CFD8DC")); keys.position.set(0, 0.215, 0.08); keys.rotation.x = -0.35; g.add(keys);
    const screen = box(0.2, 0.09, 0.02, M("#1B5E20", { emissive: "#43A047", emissiveIntensity: 0.9 })); screen.position.set(0, 0.32, -0.12); g.add(screen);
    const drawer = new THREE.Group(); drawer.position.set(0, 0.035, -0.02); g.add(drawer);
    const tray = box(0.42, 0.06, 0.34, M("#263238")); drawer.add(tray);
    for (let i = 0; i < 4; i++) { const c = box(0.08, 0.025, 0.26, M(i % 2 ? "#FFD54F" : "#A5D6A7", { roughness: 0.4 })); c.position.set(-0.15 + i * 0.1, 0.03, 0); drawer.add(c); }
    g.position.set(at.x, at.y, at.z); g.rotation.y = at.ry || 0;
    rt.add(g);
    return { g, drawer, open: 0, want: 0 };
}
// the drawer eases out / in (every frame while a till is in the room)
hook("hud", dt => {
    const rt = current(), T = rt && !rt.disposed && rt.data && rt.data.robTill;
    if (!T) return;
    familyTick(rt, dt);
    T.open += (T.want - T.open) * Math.min(1, dt * 9);
    T.drawer.position.z = -0.02 - T.open * 0.3;
});

const keeperOf = (rt, place) => rt.byId[TILL[place].keeper] || null;
// ── 🍼 THE HARD LINE: a child in the room → she won't (her own line). The kid's family gets served and walks out. ──
const isKid = q => /kid|child|baby/i.test((q && q.p && q.p.obj && q.p.obj.userData.personKey) || "");
export const kidsHere = rt => rt.people.some(q => !q.gone && q.p.obj.visible && isKid(q));
/** The kid + the grown-up nearest them in the room leave by the door after a while (a family with their pies). */
function familyLeaves(rt) {
    const kids = rt.people.filter(q => isKid(q) && !q.gone);
    if (!kids.length) return;
    const fam = new Set(kids);
    for (const k of kids) {
        let b = null, bd = 1.6;
        for (const q of rt.people) { if (fam.has(q) || isKid(q) || q.id === "server" || (q.pose && q.pose.sit)) continue; const d = Math.hypot(q.p.obj.position.x - k.p.obj.position.x, q.p.obj.position.z - k.p.obj.position.z); if (d < bd) { bd = d; b = q; } }
        if (b) fam.add(b);
    }
    const L = LINES.kidLeaves, secs = RB.force.kidsLeave != null ? RB.force.kidsLeave : L[0] + Math.random() * (L[1] - L[0]);
    rt.data.robFamily = { t: secs, who: [...fam], going: false };
}
function familyTick(rt, dt) {
    const F = rt.data.robFamily;
    if (!F || F.done) return;
    if (!F.going) { if ((F.t -= dt) > 0) return; F.going = true; for (const q of F.who) { q.faceLulu = false; q.collide = false; q.pose = Object.assign({}, q.pose, { walk: 1.1 }); } }
    const d = rt.spots.door || { x: 3.2, z: 3.0 };
    let left = 0;
    for (const q of F.who) {
        if (q.gone) continue;
        const o = q.p.obj.position, dx = d.x - o.x, dz = d.z - o.z, l = Math.hypot(dx, dz);
        if (l < 0.35) { q.p.obj.visible = false; q.gone = true; continue; }
        left++;
        const st = Math.min(l, 1.1 * dt);
        o.x += dx / l * st; o.z += dz / l * st;
        q.p.obj.rotation.y = Math.atan2(dx, dz);
    }
    if (!left) { F.done = true; log("familyLeft", {}); }
}
const witnessesIn = (rt, place) => rt.people.filter(q => q.id !== TILL[place].keeper && !(q.pose && q.pose.lie)).length;

/** The ✋ at the till: what is she after? (rule 13: a menu of what's on offer, "Not now" goes back to the room) */
/** The shot: over her shoulder onto the register (the room's own framing — interiors engine › useFrame). */
const frame = (rt, secs = 8) => { const T = rt.data.robTill; if (T) rt.useShot = { t: secs, u: { obj: T.g } }; };
async function tillMenu(rt, place) {
    const T = TILL[place], k = keeperOf(rt, place), who = (k && k.name) || "The man behind the counter";
    frame(rt, 3);
    { const at = SPOT[place], L = rt.lulu.obj.position; rt.lulu.obj.rotation.y = Math.atan2(at.x - L.x, at.z - L.z); }
    const opts = [LINES.caseBtn, WAYS.sneak.label, WAYS.talk.label, WAYS.stickup.label, "↩️ Not now"];
    const i = await rt.choose("🧾 " + T.name[0].toUpperCase() + T.name.slice(1), "", opts, { person: k ? k.p : null });
    if (rt.disposed || i < 0 || i === 4) return;
    if (i === 0) return caseIt(rt, place, who);
    if (kidsHere(rt)) { rt.bubble(pick(LINES.notKid), rt.lulu.obj, 2.6); log("notKid", { place }); return; }
    RB.job = { place, way: ["sneak", "talk", "stickup"][i - 1], t: Date.now() }; rt.onGone(() => { RB.job = null; });      // (cut off in the middle — the title, an arrest: the wait never ends, and no job anywhere would start again)
    frame(rt, 9);
    try { await job(rt, place, RB.job.way, k, who); } finally { RB.job = null; }
}

/** 👀 What's in the drawer, how alert he is — her own thought, nothing else. */
async function caseIt(rt, place, who) {
    const key = keyOf(place), n = tillHere(place, key), alert = alertOf(key);
    frame(rt, 6);
    caseDone(key);
    const lines = n >= 180 ? LINES.case.full : n >= 90 ? LINES.case.mid : LINES.case.thin;
    log("case", { place: key, till: n, alert: Math.round(alert * 100) / 100 });
    rt.bubble(fill(pick(lines), { till: Math.round(n / 5) * 5, who }), rt.lulu.obj, 3.2);
    if (rt.lulu.act) rt.lulu.act("reach", 0.2);
    await rt.wait(3.3);
    if (rt.disposed) return;
    rt.bubble(fill(pick(alert > 0.15 ? lineOf(place, "alert", LINES.case.alert) : lineOf(place, "calm", LINES.case.calm)), { who }), rt.lulu.obj, 3);
    await rt.wait(3.1);
    if (!rt.disposed) rt.bubble(oddsLine(riskNow(WAYS.sneak.risk, key, witnessesIn(rt, place))), rt.lulu.obj, 3);      // (how it looks to her: the odds, said)
}

async function job(rt, place, way, k, who) {
    const W = WAYS[way], key = keyOf(place), T = rt.data.robTill;
    const till = tillHere(place, key), p = riskNow(W.risk, key, witnessesIn(rt, place));
    const wrong = way === "stickup" && rollWrong(p);      // (the other two roll as they are played)
    const kp = k ? k.p : null, ko = kp ? kp.obj : rt.lulu.obj;
    const say = (t, sec = 2.6, o = {}) => { if (!rt.disposed) rt.bubble(t, ko, sec, o); };
    log("try", { place: key, way, till, p: Math.round(p * 100) / 100, wrong });
    const lineIds = rt.people.filter(q => /^line/.test(q.id)).map(q => q.name);
    const gasp = () => { for (const q of rt.people) if (/^line|eater/.test(q.id) && q.p.lookAt) q.p.lookAt(rt.lulu.obj.position.x, rt.lulu.obj.position.z, 3); };

    if (way === "sneak") {
        // 🫳 fistful by fistful, while he's at his oven (tillplay.js)
        say(fill(pick(lineOf(place, "turned", LINES.sneak.turned)), { who }), 1.6);
        const G = await PLAY.grab(rt, place, { k, T, at: SPOT[place], p, take: R.takeOf("sneak", till), till, who });
        if (rt.disposed) return;
        if (G.how === "none") return;
        if (G.how === "ok") return after(rt, record({ place: key, way, take: G.take, till: true, seen: false, charge: W.charge }), G.take, till);
        markSeen(key);
        if (G.how === "back") {
            record({ place: key, way, take: 0, till: true, seen: true, witnesses: lineIds });
            await rt.say(who, "…Good. Now get out. And I know your face.", { person: kp });
            return;
        }
        // (she's out while he's under the counter after his boxes: the cop comes later)
        record({ place: key, way, take: G.take, till: true, seen: true, charge: W.charge, witnesses: lineIds });
        copOutside([W.charge], { late: G.how === "mess" });
        rt.leave();
        return;
    }

    if (way === "talk") {
        const A = await PLAY.ask(rt, place, { k, p, who });
        try {
            if (rt.disposed) return;
            if (!rollWrong(A.p)) {
                say(pick(LINES.talk.ok), 2.8);
                T.want = 1;
                if (kp && kp.act) kp.act("give");
                rt.lulu.act("give");
                await rt.wait(1.2);
                T.want = 0;
                const take = R.takeOf("talk", till);
                const got = record({ place: key, way, take, till: true, seen: false, charge: W.charge });
                rt.lulu.act("pocket");
                return after(rt, got, take, till);
            }
            say(pick(LINES.talk.seen), 3, { own: true }); gasp(); kp && kp.act && kp.act("point"); rt.lulu.act("shrug");
            await rt.wait(1.6);
            if (rt.disposed) return;
            markSeen(key);
            await rt.say(who, "I'm calling it in. You've got till the door.", { person: kp });
            record({ place: key, way, take: 0, till: true, seen: true, charge: W.charge, witnesses: lineIds });
            copOutside([W.charge]);
            rt.leave();
            return;
        } finally { A.F.off(); }
    }

    // 📝 the note
    const F = await PLAY.note(rt, place, { k, T, at: SPOT[place] });
    try {
        if (rt.disposed) return;
        markSeen(key);
        if (!wrong) {
            say(pick(LINES.stickup.ok), 3);
            if (kp && kp.act) kp.act("give");
            await rt.wait(0.8);
            await PLAY.scoop(rt, T);
            if (rt.disposed) return;
            const take = R.takeOf("stickup", till);
            const got = record({ place: key, way, take, till: true, seen: true, charge: W.charge, witnesses: lineIds });
            rt.bubble(pick(LINES.stickup.always), rt.lulu.obj, 2.4);
            await after(rt, got, take, till);
            await rt.wait(1.6);
            copOutside([W.charge], { late: true });       // (he's on the phone before the door shuts — she has a head start)
            return;
        }
        // he laughs — and swings the ladle: duck, or BONK (cartoon: stars, a stagger; nobody hurt beyond the game's knock-down)
        say(pick(LINES.stickup.seen), 2.6, { own: true });
        await rt.wait(0.7);
        if (rt.disposed) return;
        const ducked = await PLAY.ladle(rt, k, T);
        if (rt.disposed) return;
        if (!ducked) {
            rt.bubble(pick(LINES.stickup.bonk), rt.lulu.obj, 1.6);
            rumble(0.9, 0.9, 320, true); rt.lulu.act("dizzy");
            rt.burst({ x: rt.lulu.obj.position.x, y: 1.9, z: rt.lulu.obj.position.z }, ["#FFF59D", "#FFFFFF", "#FFD54F"], 10, 1.4, 0.05);
        }
        record({ place: key, way, take: 0, till: true, seen: true, charge: W.charge, witnesses: lineIds });
        copOutside([W.charge], { late: ducked });
        await rt.wait(1.2);
        if (!rt.disposed) rt.leave();
    } finally { F.off(); if (T.unhold) { T.unhold(); T.unhold = null; } }
}

function markSeen(key) { const r = S.places[key] || (S.places[key] = { alert: 0, at: Date.now(), n: 0 }); r.seenHere = true; }

/** The take is in her pocket — HOT. */
async function after(rt, got, take, till) {
    if (rt.disposed) return;
    if (take <= 0) { rt.bubble(pick(LINES.after.empty), rt.lulu.obj, 2.6); return; }
    // (her own line was just said: the take is the toast + the sparks — one bubble at a time, never a stack)
    if (got < take) rt.bubble(pick(LINES.after.full), rt.lulu.obj, 2.8);
    H.toast(`🔥 +${got} hot`, "gold", { prio: 3, key: "robHot" });
    rt.burst({ x: rt.lulu.obj.position.x, y: 1.3, z: rt.lulu.obj.position.z }, ["#FF7043", "#FFD54F", "#FFAB91"], 10, 1.4, 0.05);
}

export const tillDebug = { SPOT, ROOMS, keyOf, tillMenu, caseIt, job, lineOf };
