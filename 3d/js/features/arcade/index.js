// features/arcade — 🕹️ DOVID & BUBBE'S, THE ARCADE (roadmap 70; the owner 2026-12-17: "an arcade. Maybe like a Dave and
// busters parody — but actually have some interesting games that are parodies of the originals and have actual interesting
// prizes to win with tickets — make it super immersive"). A walk-in arcade on Avenue M, Midwood, across from the lanes.
//
// STAGE 1 (this): the room, the FUN CARD (coins load it — a sink), paper tickets that really come out of the machines,
// Bubbe's counting machine, Dovid's prize counter with a real 3D prize wall (20 prizes), and four games played ON their
// cabinets (the camera goes to the machine; never a full-screen card), alone, with keys / a pad / touch:
//   🥔 ROLL-A-LATKE (roller.js) · 🏀 NOTHING BUT NOSH (hoops.js) · 🦾 KVETCH-A-CLAW (claw.js) · 🍞 BOP-A-BOBKA (bop.js)
// Stage 2: friends at their machines, head-to-head, daily boards (+ air hockey, racing seats, a dance pad).
// Stage 3: the rest (water race, stacker, pinball), the top-shelf mini cabinet, jackpots, parties, the attendant job.
//
//   data.js     every name, price, prize + line        rules.js   the four games' rules, pure (node runs them)
//   room.js     the room (interiors engine)            kit.js     merged-by-colour building + the screen atlas
//   prizes.js   the prize wall + who owns what         tickets.js the paper tickets + the counting machine's show
//   controls.js her hands (swipe · hold-and-let-go · stick · tap)   machine.js  the cabinet camera, the meter, sounds
//
// THE MONEY (golden rule 5): coins → the card (wallet.spend, never below 0) → credits play games → games pay TICKETS (a pure
// function of her score: data.js › TICKETS) → tickets buy PRIZES. Nothing here ever adds a coin; tickets never become coins;
// prizes never sell. ALL SKILL — no chance, no bets → not behind ctx.adult; the web and the iPhone app alike.
// Shut on Shabbos / Yom Tov (storefronts/hours.js); Dina's mode never comes here. No pop-ups: the card + tickets are a row
// in 📱 Messages; news is a line someone says.
//
// Service: ctx.arcade { on, enter(), card, tickets, loose, play(cabId), debug }
// Events: arcade:card {coins, credits} · arcade:game {game, score, tickets} · arcade:count {n} · arcade:prize {id}
//         · arcade:claw {got, kind} · shops:open {place: "arcade"}
// Save: store("arcade") { credits, tickets, loose, prizes, plush, best, plays, spent, ticketsWon, seen }
import { ctx, on, emit, setState } from "../../core/ctx.js";
import { store, saveSoon, wallet } from "../../core/save.js";
import { pick } from "../interiors/engine.js";
import { tone, sfx } from "../interiors/fx.js";
import { walkPath } from "../clothes/stage.js";
import { toW } from "../together/where.js";
import { holyNow, openAt } from "../storefronts/hours.js";
import { V, ARCADE_DEF, COUNTER, MUNCHER, CARD as CARDSPOT, dayKey } from "./room.js";
import { prizeSpot, prizeOwned, prizeOff, grantPrize, WALL } from "./prizes.js";
import { ticketsFor } from "./rules.js";
import { Nav } from "./controls.js";
import { cabCamera, hint, backHint } from "./machine.js";
import { ID, NAME, TAG, FRONT, CARD, GAMES, TUNE, PRIZES, PLUSH, LINES, BADGES, prizeById } from "./data.js";
import { input, glyph } from "../../input.js";
import * as THREE from "three";

export const S = store("arcade", { credits: 0, tickets: 0, loose: 0, prizes: [], plush: {}, best: {}, plays: {}, spent: 0, ticketsWon: 0, seen: false });
const HOURS = "0-4 10-23; 5 10-14; 6 20-25";          // (Fri closes early; Saturday night after Shabbos)
const A = { cam: null, busy: false, force: { open: null } };
const dina = () => !!(ctx.G && ctx.G.mode === "dina");
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const fmt = n => Math.max(0, Math.floor(n)).toLocaleString("en-US");

// ── 💳 the card ──
/** Load the card: coins out of her wallet (a sink) → credits. → true if loaded */
export function loadCard(i) {
    const L = CARD.loads[i];
    if (!L) return false;
    if (S.credits + L.credits > CARD.max) return false;
    if (!wallet.spend(L.coins)) return false;
    S.credits += L.credits; S.spent += L.coins; S.seen = true;
    saveSoon();
    emit("arcade:card", { coins: L.coins, credits: L.credits });
    return true;
}
/** A game's credits off the card. → true if paid */
export function payGame(game) {
    const G = GAMES[game];
    if (!G || S.credits < G.cost) return false;
    S.credits -= G.cost; S.plays[game] = (S.plays[game] | 0) + 1; saveSoon();
    return true;
}
/** Tickets she's torn off a machine (loose, in her hand, until Bubbe's machine counts them). */
function addLoose(n) { if (n > 0) { S.loose += n; S.ticketsWon += n; saveSoon(); emit("stat", { id: "arcadeTickets", n }); } }
/** Bubbe's machine: loose → on the card. → how many */
export function countLoose() { const n = S.loose; if (n <= 0) return 0; S.tickets += n; S.loose = 0; saveSoon(); emit("arcade:count", { n }); return n; }
/** A prize for tickets (tickets only — never coins). → "ok" | "owned" | "short" | "off" | "nopet" | "fail" */
export function redeem(id) {
    const p = prizeById(id);
    if (!p) return "fail";
    if (prizeOff(p)) return "off";
    if (prizeOwned(p, S)) return "owned";
    if (p.kind === "pet" && !(ctx.pets && ctx.pets.mine && ctx.pets.mine().length)) return "nopet";
    if (S.tickets < p.t) return "short";
    S.tickets -= p.t;
    if (!grantPrize(p)) { S.tickets += p.t; saveSoon(); return "fail"; }
    if (!S.prizes.includes(p.id)) S.prizes.push(p.id);
    saveSoon();
    emit("stat", { id: "arcadePrizes", n: 1 });
    emit("arcade:prize", { id: p.id });
    return "ok";
}

// ── the machines ──
const busy = () => A.busy || !!(V.rt && V.rt.mode);
const npcAt = id => !!(V.people && V.people[id]);
function cabLabel(m) {
    const G = GAMES[m.cab.game];
    if (!G) return "";
    if (npcAt(m.cab.id)) return `${G.short} · ${V.people[m.cab.id].name.split(" ")[0]}'s playing`;
    return `${G.short} · ${G.cost} credits`;
}
async function playCab(rt, m) {
    const G = GAMES[m.cab.game];
    if (!G || busy()) return;
    if (npcAt(m.cab.id)) { const q = V.people[m.cab.id]; rt.bubble(pick(LINES.videoWatch), q.p.obj, 2.6); return; }
    if (S.credits < G.cost) { const d = rt.byId.dovid; rt.bubble(LINES.noCard, d ? d.p.obj : rt.lulu.obj, 3.4); return; }
    A.busy = true;
    try {
        payGame(G.id);
        tone(880, 0.06, "square", 0.05); tone(1320, 0.08, "square", 0.05, 0, 0.06);
        const s = m.cab.stand(0.6);
        await walkPath(rt, s.x, s.z, 6);
        if (rt.disposed) return;
        const res = await m.play(rt, A);
        if (rt.disposed) return;
        await finishGame(rt, m, G, res || {});
    } catch (e) { console.error("[arcade] game", e); }
    finally { A.busy = false; }
}
async function finishGame(rt, m, G, res) {
    const score = res.score | 0;
    if (G.id === "claw") {
        if (res.got) {
            const pl = PLUSH[res.kind] || PLUSH[0];
            S.plush[pl.id] = (S.plush[pl.id] | 0) + 1; saveSoon();
            emit("stat", { id: "arcadeClaw", n: 1 });
            rt.bubble(LINES.clawWin(pl.name), rt.lulu.obj, 3);
            rt.burst({ x: m.cab.x, y: 1.2, z: m.cab.z + 0.1 }, ["#FFE14F", "#FF4F9A", "#6FE3FF"], 22, 2.4, 0.06);
            sfx.fanfare();
        } else rt.bubble(res.slip ? LINES.clawSlip : pick(LINES.clawMiss), rt.lulu.obj, 2.8);
        emit("arcade:claw", { got: !!res.got, kind: res.got ? (PLUSH[res.kind] || {}).id : "" });
        emit("arcade:game", { game: G.id, score: res.got ? 1 : 0, tickets: 0 });
        return;
    }
    const n = ticketsFor(G.id, score);
    if (score > (S.best[G.id] | 0)) S.best[G.id] = score;
    saveSoon();
    emit("arcade:game", { game: G.id, score, tickets: n });
    if (G.id === "roller" && score >= 300) rt.bubble(pick(LINES.great), rt.lulu.obj, 2);
    // the tickets come out of the machine; she tears them off
    const got = await V.tickets.stream(m.cab, m.slot, n, true);
    if (rt.disposed) return;
    addLoose(got);
    hint(rt, "");
    if (S.loose >= 25 && !A.toldLoose) { A.toldLoose = true; const b = rt.byId.bubbe; if (b) rt.bubble(LINES.loose(S.loose), b.p.obj, 3); }
}
/** Hand-height spot for the tickets to fly to. */
V.handAt = () => { const rt = V.rt; if (!rt || !rt.lulu) return null; const o = rt.lulu.obj.position; return { x: o.x + Math.sin(rt.lulu.obj.rotation.y + 0.6) * 0.25, y: 1.0, z: o.z + Math.cos(rt.lulu.obj.rotation.y + 0.6) * 0.25 }; };

// ── the FUN CARD machine ──
async function cardMachine(rt) {
    if (busy()) return;
    A.busy = true;
    try {
        const opts = CARD.loads.map(L => `💳 ${L.credits} credits · ${L.coins} 💰`);
        const i = await rt.choose("💳 FUN CARD", `${LINES.cardHello} On your card: ${fmt(S.credits)}.`, [...opts, "Not now"]);
        if (i < 0 || i >= CARD.loads.length) return;
        if (S.credits + CARD.loads[i].credits > CARD.max) { rt.bubble(LINES.cardFull, rt.lulu.obj, 2.6); return; }
        if (!loadCard(i)) { rt.bubble(LINES.cardBroke, rt.lulu.obj, 2.8); sfx.deny(); return; }
        tone(660, 0.07, "square", 0.06); tone(990, 0.1, "square", 0.06, 0, 0.07); tone(1320, 0.14, "square", 0.06, 0, 0.15);
        if (V.atlas) V.atlas.dirty(V.cardCell);
        rt.bubble(`*beep* ${fmt(S.credits)} credits!`, rt.lulu.obj, 2.2);
    } finally { A.busy = false; }
}

// ── Bubbe's TICKET MUNCHER ──
async function muncher(rt) {
    if (busy()) return;
    const b = rt.byId.bubbe;
    if (S.loose <= 0) { rt.bubble(LINES.nothingToCount, b ? b.p.obj : rt.lulu.obj, 2.6); return; }
    A.busy = true;
    try {
        const s = V.muncher.w(0.32, 0, 0.55);
        await walkPath(rt, s.x, s.z, 5);
        if (rt.disposed) return;
        const n = S.loose, secs = clamp(n / TUNE.countRate, 1.2, 4.0);
        const mouth = V.muncher.w(0, 1.1, 0.02), hand = V.handAt();
        const fly = V.tickets.feed(hand, { x: mouth.x, y: 1.1, z: mouth.z }, secs);
        V.munch = { shown: 0, total: n };
        let t = 0;
        await rt.runMode({
            start() { A.cam = (r, dt, snap) => cabCamera(r, V.muncher, [-0.62, 1.95, 1.55], [0.02, 1.28, -0.25], dt, snap); },
            update(r, dt) {
                if (r.disposed) return true;
                t += dt;
                r.lulu.obj.rotation.y = V.muncher.ry + Math.PI; r.lulu.update(dt, { walk: 0 });
                const done = fly(dt);
                const prev = Math.floor(V.munch.shown);
                V.munch.shown = Math.min(n, n * (t / secs));
                if (Math.floor(V.munch.shown) !== prev) { V.atlas.dirty(V.muncherCell); if ((A.clk = (A.clk || 0) + 1) % 3 === 0) tone(1500, 0.02, "square", 0.025); }
                return done && t > secs + 0.6;
            },
            stop() { A.cam = null; },
        });
        if (rt.disposed) return;
        const got = countLoose();
        tone(700, 0.08, "triangle", 0.08); tone(1050, 0.14, "triangle", 0.08, 0, 0.08);
        rt.bubble(LINES.countDone(fmt(got)), b ? b.p.obj : rt.lulu.obj, 3);
        setTimeout(() => { V.munch = null; if (V.atlas) V.atlas.dirty(V.muncherCell); }, 2500);
    } finally { A.busy = false; }
}

// ── Dovid's prize counter: she POINTS at the shelf ──
const tagState = p => ({ owned: prizeOwned(p, S), off: prizeOff(p), can: !prizeOff(p) && S.tickets >= p.t });
function shelfRows() { const rows = [[], [], [], []]; for (const p of PRIZES) rows[p.shelf].push(p); return rows; }
async function prizeCounter(rt) {
    if (busy()) return;
    const d = rt.byId.dovid;
    A.busy = true;
    try {
        const i = await rt.choose("🏆 Dovid", `${pick(LINES.prizeHello)} You have ${fmt(S.tickets)} tickets.`, ["🏆 Pick a prize", "💬 How does it work?", "Not now"], { person: d });
        if (i === 1) { await rt.say("🏆 Dovid", "Load the Fun Card by the door. Play anything. Tickets come out. Bubbe's machine counts them onto your card. Then you come to me. Simple! Like me.", { person: d }); return; }
        if (i !== 0) return;
        await walkPath(rt, COUNTER.x + 0.85, clamp(rt.lulu.obj.position.z, COUNTER.z0 + 0.4, COUNTER.z1 - 0.4), 5);
        if (rt.disposed) return;
        await prizeMode(rt);
    } finally { A.busy = false; }
}
function prizeMode(rt) {
    const rows = shelfRows(), nav = new Nav(), W = V.wall;
    let row = 0, col = 0, armed = -1, taps = [], off = null, said = "";
    // (start on the first one she can afford that isn't hers, else the cheapest)
    { let best = null; for (const p of PRIZES) if (!tagState(p).owned && !tagState(p).off && S.tickets >= p.t) best = p; if (best) { row = best.shelf; col = rows[row].indexOf(best); } }
    const cur = () => rows[row][clamp(col, 0, rows[row].length - 1)];
    W.drawTags(tagState);
    const P0 = new THREE.Vector3();
    const pickTap = (cx, cy) => {
        const cam = rt.set.camera, r = document.getElementById("scene").getBoundingClientRect();
        let best = null, bd = 1e9;
        for (const p of PRIZES) { const s = prizeSpot(p); P0.set(s.x + 0.1, s.y + 0.2, s.z).project(cam); if (P0.z > 1) continue; const sx = r.left + (P0.x + 1) / 2 * r.width, sy = r.top + (1 - P0.y) / 2 * r.height, dd = Math.hypot(sx - cx, sy - cy); if (dd < bd) { bd = dd; best = p; } }
        return bd < Math.max(60, r.width * 0.09) ? best : null;
    };
    const buy = p => {
        const r = redeem(p.id), dv = rt.byId.dovid, who = dv ? dv.p.obj : rt.lulu.obj;
        if (r === "ok") {
            const s = prizeSpot(p);
            rt.burst({ x: s.x + 0.25, y: s.y + 0.25, z: s.z }, ["#FFE14F", "#FF4F9A", "#6FE3FF", "#7CFF6B"], 26, 2.2, 0.05);
            sfx.fanfare();
            rt.bubble(LINES.prizeGot(p.name), who, 3.4);
            W.drawTags(tagState);
        } else if (r === "owned") rt.bubble(LINES.prizeOwned, who, 2.6);
        else if (r === "short") rt.bubble(LINES.prizeShort(fmt(p.t - S.tickets)), who, 3);
        else if (r === "nopet") rt.bubble(LINES.prizeNoPet, who, 3);
        else sfx.deny();
        armed = -1;
    };
    return rt.runMode({
        start() {
            const dv = rt.byId.dovid; if (dv) dv.goal = { x: COUNTER.x - 0.85, z: COUNTER.z1 - 0.25 };      // (Dovid steps aside: she sees the wall)
            A.cam = (r, dt, snap) => { const s = prizeSpot(cur()); const cam = r.set.camera; const k = snap ? 1 : 1 - Math.exp(-dt * 3.5); cam.position.lerp(P0.set(COUNTER.x + 1.9, s.y + 0.55, s.z + 0.15), k); r.camLook.lerp(new THREE.Vector3(WALL.x, s.y + 0.2, s.z), k); cam.lookAt(r.camLook); };
            off = bindTaps(e => { const p = pickTap(e.clientX, e.clientY); if (p) taps.push(p); });
        },
        update(r, dt, P) {
            if (r.disposed) return true;
            if (P.back) return true;
            r.lulu.obj.rotation.y = -Math.PI / 2; r.lulu.update(dt, { walk: 0 });
            const n = nav.step(dt, P);
            if (n.edge) {
                if (n.dy) { const z = prizeSpot(cur()).z; row = clamp(row - n.dy, 0, 3); col = rows[row].reduce((bi, q, i) => (Math.abs(prizeSpot(q).z - z) < Math.abs(prizeSpot(rows[row][bi]).z - z) ? i : bi), 0); }
                if (n.dx) col = clamp(col - n.dx, 0, rows[row].length - 1);        // (the wall runs to her left: right on screen = toward the door)
                armed = -1; tone(700, 0.03, "square", 0.03);
            }
            while (taps.length) { const p = taps.shift(); const was = cur(); row = p.shelf; col = rows[row].indexOf(p); if (was === p) { if (armed === PRIZES.indexOf(p)) buy(p); else armed = PRIZES.indexOf(p); } else armed = -1; }
            const p = cur();
            if (P.interact || P.confirm) { const st = tagState(p); if (st.owned || st.off || !st.can) buy(p); else if (armed === PRIZES.indexOf(p)) buy(p); else { armed = PRIZES.indexOf(p); tone(880, 0.05, "square", 0.04); } }
            W.point(p);
            const st = tagState(p), ask = armed === PRIZES.indexOf(p) && st.can && !st.owned;
            const act = input.device === "touch" ? (ask ? "tap again to trade" : "tap a prize") : `${glyph("move")} look · ${glyph("confirm")} ${ask ? "again to trade" : "trade"}${backHint()}`;
            const line = `<b>${p.name}</b> · ${st.owned ? "yours" : `${fmt(p.t)} tickets`} · you have ${fmt(S.tickets)}<br>${act}`;
            if (line !== said) { said = line; hint(r, line); }
            return false;
        },
        stop(r) { if (off) off(); W.point(null); A.cam = null; hint(r, ""); const dv = r.byId.dovid; if (dv) dv.goal = { x: COUNTER.x - 0.85, z: 3.7 }; },
    });
}
function bindTaps(fn) {
    const cv = document.getElementById("scene");
    if (!cv) return () => { };
    const h = e => { fn(e); e.stopImmediatePropagation(); };
    cv.addEventListener("pointerdown", h, { capture: true });
    return () => cv.removeEventListener("pointerdown", h, { capture: true });
}

// ── the room's own setup (room.js builds the place; this adds the spots + the life) ──
V.build = rt => {
    A.busy = false; A.cam = null; A.toldLoose = false;
    const base = rt.updateCamera.bind(rt);
    rt.updateCamera = (dt, snap) => (A.cam ? A.cam(rt, dt, snap) : base(dt, snap));
    for (const m of V.list) {
        if (!GAMES[m.cab.game]) continue;
        const s = m.cab.stand(0.75);
        rt.hot({ id: m.cab.id, x: s.x, z: s.z, r: 0.95, label: () => `🕹️ ${cabLabel(m)}`, action: r => playCab(r, m) });
        // the ones the house's players are on: what they do (the room's shared timers: the same on every screen)
        if (m.cab.game === "roller" && npcAt(m.cab.id)) { m.onNpcDone = (mm, G) => { if (G && G.score) V.tickets.stream(mm.cab, mm.slot, ticketsFor("roller", G.score), false); }; rt.every(2.6, 4.2, r => { if (!r.disposed) m.npcRoll(Math.random); }); }
        if (m.cab.game === "hoops" && npcAt(m.cab.id)) { m.onNpcDone = (mm, G) => { if (G) V.tickets.stream(mm.cab, mm.slot, ticketsFor("hoops", G.score), false); const q = V.people[mm.cab.id]; if (q && G && G.score > 30) rt.bubble("Did you SEE that?!", q.p.obj, 2.2); }; rt.every(1.2, 2.0, r => { if (!r.disposed) m.npcShoot(Math.random); }); }
        if (m.cab.game === "bop" && npcAt(m.cab.id)) { m.onNpcDone = (mm, G) => { if (G) V.tickets.stream(mm.cab, mm.slot, ticketsFor("bop", G.score), false); }; rt.every(36, 46, r => { if (!r.disposed) m.npcPlay(Math.random); }, { first: 3 }); }
        if (m.cab.game === "bop") m.onChallah = () => { const b = rt.byId.bubbe; if (b) rt.bubble(LINES.bopChallah, b.p.obj, 2.4); };
    }
    for (const id of Object.keys(V.people)) { const q = V.people[id], m = V.cabs[id]; if (m && m.video) rt.hot({ id: "watch_" + id, x: q.p.obj.position.x, z: q.p.obj.position.z + 0.4, r: 0.8, label: () => `👀 Watch ${q.name.split(" ")[0]} play`, action: r => r.bubble(pick(LINES.videoWatch), q.p.obj, 2.6) }); }
    rt.hot({ id: "card", x: CARDSPOT.x - 0.8, z: CARDSPOT.z, r: 1.0, label: () => `💳 Fun Card · ${fmt(S.credits)} credits`, action: r => cardMachine(r) });
    rt.hot({ id: "muncher", x: MUNCHER.x - 0.8, z: MUNCHER.z, r: 1.0, label: () => (S.loose > 0 ? `🎟️ Count ${fmt(S.loose)} tickets` : "🎟️ The Ticket Muncher"), action: r => muncher(r) });
    rt.hot({ id: "prizes", x: COUNTER.x + 0.85, z: 3.7, r: 1.6, who: "dovid", label: () => `🏆 Prizes · ${fmt(S.tickets)} tickets`, action: r => prizeCounter(r) });
    rt.hot({ id: "bubbe", x: MUNCHER.x - 0.6, z: MUNCHER.z + 1.0, r: 0.8, who: "bubbe", label: () => "💬 Bubbe Raizy", action: r => r.bubble(pick(["Every ticket counts. I count them. That's what counts.", "Forty years I'm counting tickets. Dovid says the machine counts. The machine LIES.", "You want a tip? Bop the bobka. Never the challah. That's life advice too."]), r.byId.bubbe.p.obj, 3) });
    // the room's life: the cheering, the claw kid watching, Dovid calling out a winner (shared timers)
    rt.every(18, 30, r => { if (r.disposed) return; const ps = Object.values(V.people); if (ps.length) r.bubble(pick(["WOOO!", "One more! ONE more!", "I'm SO close!", "Ima, I need more credits!", "Did you see that?!"]), pick(ps).p.obj, 2.2); }, { first: 5 });
    if (!S.seen) { S.seen = true; saveSoon(); const d = rt.byId.dovid; if (d) rt.bubble(pick(LINES.hello), d.p.obj, 4); }
    emit("shops:open", { place: "arcade", town: "midwood" });
};
V.tick = (rt, dt) => {
    // (people with somewhere to be: Dovid stepping aside from the wall and back)
    for (const q of rt.people) {
        if (!q.goal) continue;
        const o = q.p.obj.position, dx = q.goal.x - o.x, dz = q.goal.z - o.z, d = Math.hypot(dx, dz);
        if (d < 0.03) { q.goal = null; q.pose.walk = 0; continue; }
        const st = Math.min(d, dt * 1.6); o.x += dx / d * st; o.z += dz / d * st; q.p.obj.rotation.y = Math.atan2(dx, dz); q.pose.walk = 1;
    }
};
V.beforeLeave = async rt => {
    if (S.loose > 0) { const n = countLoose(); const b = rt.byId.bubbe; rt.bubble(LINES.leaveCount(fmt(n)), b ? b.p.obj : rt.lulu.obj, 3); await rt.wait(1.2); }
};
V.dispose = () => { A.cam = null; A.busy = false; if (S.loose > 0) countLoose(); };

// ── the door: Midwood, Avenue M (south side), across from the lanes ──
// With features/storefronts: the COMING SOON front it keeps for us (data.js › FRONT; storefronts/data.js › ARCADE) is CLAIMED
// — its ✋ walks in here. Without it: one ✋ at that front.
const inTown = () => !!(ctx.town && ctx.town.active && ctx.town.id === FRONT.town);
const herPos = () => (ctx.foot && ctx.foot.active && ctx.foot.pos) || null;
export const isOpen = () => (A.force.open != null ? !!A.force.open : !holyNow() && openAt(HOURS));
function closedLine() {
    if (holyNow()) return LINES.closedShabbos;
    return "CLOSED · the machines are sleeping. Back at 10.";
}
function canWalkIn() {
    if (!inTown() || ctx.state !== "footRun" || !ctx.interiors || dina()) return false;
    if ((ctx.law && (ctx.law.chasing || ctx.law.fugitive)) || (ctx.foot && ctx.foot.chasing)) return false;
    if (ctx.heist && (ctx.heist.robbery || ctx.heist.snatcher || ctx.heist.thief)) return false;
    return true;
}
const DOOR = { claims: "" };
function claimed() {
    const SF = ctx.storefronts;
    if (!SF || !SF.reservedFor || !SF.claim) return null;
    const r = SF.reservedFor(ID) || [], key = r.map(f => f.id).join(",");
    if (key !== DOOR.claims) { DOOR.claims = key; for (const f of r) SF.claim(f.id, { label: `🕹️ GO INTO ${NAME.toUpperCase()}`, walkIn: isOpen() ? { id: ID } : null, enter: fr => enterArcade({ front: fr }) }); }
    return r;
}
export function doorWorld() {
    if (!inTown() || !ctx.town.plan) return null;
    const P = ctx.town.plan, w = toW(P, FRONT.x, FRONT.z), s = toW(P, FRONT.x, FRONT.z + 1);
    return { x: w.x, z: w.z, nx: s.x - w.x, nz: s.z - w.z };
}
function sayOutside(text) { try { if (ctx.foot && ctx.foot.say && ctx.foot.obj) ctx.foot.say(ctx.foot.obj, text, 2.8); } catch (e) { /* */ } }
export function enterArcade(opts = {}) {
    if (!ctx.interiors || !ctx.interiors.arcade || dina()) return false;
    if (opts.exit) return ctx.interiors.arcade.enter(Object.assign({ from: "foot" }, opts));
    if (!isOpen()) { sayOutside(closedLine()); return false; }
    const fd = opts.front && opts.front.door;
    const sp = fd ? { x: fd.x, z: fd.z } : doorWorld();
    if (!sp || !inTown()) return false;
    const n = ctx.world.road.nearest(sp.x, sp.z, ctx.car.s, {});
    const dr = { id: "arcade", s: n.s, d: n.d, side: Math.sign(n.d) || 1 };
    emit("stat", { id: "footInteriors", n: 1 });
    const exit = () => { setState("footRun", { resume: "interior", door: dr }); OUT.at = { x: sp.x, z: sp.z }; OUT.t = ctx.time + 8; };
    return ctx.interiors.arcade.enter({ exit, door: "arcade", from: "foot" });
}
const OUT = { at: null, t: 0 };
function doorPos() {
    if (inTown()) claimed();
    if (!canWalkIn()) return null;
    const p = herPos(), sp = doorWorld();
    if (!sp || !p) return null;
    const d = Math.hypot(sp.x - p.x, sp.z - p.z);
    if (d < 24 && isOpen() && ctx.interiors.arcade && ctx.interiors.arcade.warm) ctx.interiors.arcade.warm();
    const c = claimed();
    if (c && c.length) return null;                 // (storefronts' own ✋ on the claimed front walks in)
    if (OUT.at && ctx.time < OUT.t && Math.hypot(p.x - OUT.at.x, p.z - OUT.at.z) < 4) return null;
    return d < 4 ? sp : null;
}
function addDoor() {
    if (!ctx.foot || !ctx.foot.addSpot) return;
    ctx.foot.addSpot({ pos: () => doorPos(), r: 2.4, door: true, walkIn: { id: ID }, short: "ARCADE", label: () => `🕹️ GO INTO ${NAME.toUpperCase()}`, act: () => enterArcade() });
}
function addPinAndBadges() {
    if (ctx.pins && ctx.pins.add && !A.pinned) { A.pinned = true; try { ctx.pins.add({ id: "midwood:arcade", town: FRONT.town, local: [FRONT.x, FRONT.z], cat: "town", icon: "🕹️", name: NAME, sub: TAG }); } catch (e) { console.error("[arcade] pin", e); } }
    if (ctx.meta && ctx.meta.addBadge && !A.badges) {
        A.badges = true;
        for (const b of BADGES) ctx.meta.addBadge({ id: b.id, icon: b.icon, name: b.name, desc: b.desc, test: s => ((s.stats && s.stats[b.stat]) || 0) >= b.n });
    }
}
// ── 📱 the ONE row in Messages: the card, the tickets, what she's won ──
function phonePin() {
    try {
        if (!ctx.phone || !ctx.phone.addPin) return;
        ctx.phone.addPin({
            id: "arcade", order: 57, head: NAME, headIcon: "🕹️",
            visible: () => !dina() && (S.seen || S.credits > 0 || S.tickets > 0),
            row: () => ({ icon: "🕹️", color: "#AD1457", title: NAME, sub: `Card: ${fmt(S.credits)} credits · ${fmt(S.tickets + S.loose)} tickets` }),
            render(el) {
                const won = S.prizes.map(id => prizeById(id)).filter(Boolean);
                const plush = Object.entries(S.plush).filter(([, n]) => n > 0).map(([id, n]) => { const p = PLUSH.find(q => q.id === id); return p ? `${p.name.replace(/^a /, "")} × ${n}` : ""; }).filter(Boolean);
                const best = Object.entries(S.best).filter(([, v]) => v > 0).map(([g, v]) => `${GAMES[g] ? GAMES[g].short : g}: ${v}`);
                el.innerHTML = `<div class="lp-chat"><p class="lp-note"><b>Fun Card:</b> ${fmt(S.credits)} credits</p>`
                    + `<p class="lp-note"><b>Tickets:</b> ${fmt(S.tickets)} on the card${S.loose ? ` · ${fmt(S.loose)} still to count` : ""}</p>`
                    + (won.length ? `<p class="lp-fine">Prizes: ${won.map(p => p.name).join(" · ")}</p>` : `<p class="lp-fine">No prizes yet. Dovid's wall is waiting.</p>`)
                    + (plush.length ? `<p class="lp-fine">From the claw: ${plush.join(" · ")}</p>` : "")
                    + (best.length ? `<p class="lp-fine">Best: ${best.join(" · ")}</p>` : "")
                    + `<p class="lp-fine">Avenue M, across from the lanes. Closed on Shabbos.</p></div>`;
            },
        });
    } catch (e) { console.warn("[arcade] phone", e); }
}
on("boot", () => { addDoor(); addPinAndBadges(); phonePin(); });

ctx.arcade = {
    on: true,
    enter: enterArcade,
    get card() { return S.credits; },
    get tickets() { return S.tickets; },
    get loose() { return S.loose; },
    isOpen,
    debug: {
        S, V, A, loadCard, payGame, countLoose, redeem, claimed, doorWorld, doorPos, canWalkIn, prizeSpot, def: ARCADE_DEF, dayKey,
        /** (tests) play a machine through its real controls: the hot's own action */
        use: id => { const rt = V.rt, h = rt && rt.hots.find(x => x.id === id); if (!h) return false; rt.use(h); return true; },
        /** (tests) add loose tickets as if a machine paid them (never coins) */
        addLoose,
        phoneRow: () => ({ sub: `Card: ${fmt(S.credits)} credits · ${fmt(S.tickets + S.loose)} tickets` }),
    },
};
export { ID };
