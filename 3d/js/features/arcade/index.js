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
import { holyNow, openAt, nextOpen, worldNow } from "../storefronts/hours.js";
import { V, ARCADE_DEF, COUNTER, MUNCHER, CARD as CARDSPOT, dayKey } from "./room.js";
import { prizeSpot, prizeOwned, prizeOff, grantPrize, WALL, allPrizes } from "./prizes.js";
import { rng, hashStr } from "./rules.js";
import { STACK } from "./rules3.js";
import { ticketsFor } from "./rules.js";
import { Nav } from "./controls.js";
import { cabCamera, hint, backHint, lens } from "./machine.js";
import { txt } from "./kit.js";
import { ID, NAME, TAG, FRONT, CARD, GAMES, GAMES2, GAMES3, TICKETS2, TICKETS3, H2H_BONUS, SONGS2, TUNE, PRIZES, PLUSH, LINES, LINES2, BADGES, JACKPOT, PARTY, prizeById } from "./data.js";
import { N as NET, publish, sync, peersHere, challengeForMe, acceptedBy, liveOf, nameOf, netDebug } from "./net.js";
import { HOCKEY } from "./rules2.js";
import { HOOP } from "./rules.js";
const HOOP_D = HOOP.d;
import { input, glyph } from "../../input.js";
import * as THREE from "three";
import { atMachine, playButtons, endCard, endOff, endUp, pop, cells, esc } from "./play.js";

export const S = store("arcade", { credits: 0, tickets: 0, loose: 0, prizes: [], plush: {}, best: {}, plays: {}, spent: 0, ticketsWon: 0, seen: false, board: { day: "", rows: {} }, h2h: { played: 0, won: 0 } });
/** Every machine she can play (stage 1 + stage 2). */
const ALL = Object.assign({}, GAMES, GAMES2, GAMES3);
const HOURS = "0-4 10-23; 5 10-14; 6 20-25";          // (Fri closes early; Saturday night after Shabbos)
const A = { cam: null, busy: false, force: { open: null } };
const dina = () => !!(ctx.G && ctx.G.mode === "dina");
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const fmt = n => Math.max(0, Math.floor(n)).toLocaleString("en-US"); const tix = n => `${fmt(n)} ${fmt(n) === "1" ? "ticket" : "tickets"}`, creds = n => `${fmt(n)} ${fmt(n) === "1" ? "credit" : "credits"}`;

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
/** Shabbos came in while she's inside: what's running ends, nothing new begins. */
const resting = rt => { if (A.force.open != null || !holyNow()) return false; rt.bubble(LINES.closedShabbos, rt.lulu.obj, 3.4); return true; };
/** A game's credits off the card. → true if paid */
export function payGame(game) {
    const G = ALL[game];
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
    const p = prizeById(id) || allPrizes().find(q => q.id === id) || null;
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
    const G = ALL[m.cab.game];
    if (!G) return "";
    if (npcAt(m.cab.id)) return `${G.short} · ${V.people[m.cab.id].name.split(" ")[0]}'s playing`;
    const ch = challengeHere(m);
    if (ch) return `${G.short} · play ${nameOf(ch.uid)}`;
    const f = V.busy && V.busy.get(m.cab.id);
    if (f && !(NET.mine && NET.mine.cab === m.cab.id)) return `${G.short} · ${nameOf(f)}'s playing`;
    return `${G.short} · ${G.cost} credits`;
}
/** A friend's challenge that this machine answers (the same machine; for hoops, the OTHER hoop next to hers). */
function challengeHere(m) {
    const ch = challengeForMe();
    if (!ch) return null;
    if (ch.cab === m.cab.id && m.cab.game !== "hoops") return ch;
    if (m.cab.game === "hoops" && /^hoops/.test(ch.cab) && ch.cab !== m.cab.id) return ch;
    return null;
}
async function playCab(rt, m) {
    const G = ALL[m.cab.game];
    if (!G || busy() || resting(rt)) return;
    if (npcAt(m.cab.id)) { const q = V.people[m.cab.id]; rt.bubble(pick(LINES.videoWatch), q.p.obj, 2.6); return; }
    const f = V.busy && V.busy.get(m.cab.id), ch = challengeHere(m);
    if (f && !ch) { rt.bubble(`*${nameOf(f)}'s on it* …next!`, rt.lulu.obj, 2.2); return; }
    // (rule 13: a two-player machine ASKS — alone, or one of the friends here; a challenge waiting for her comes first)
    let mode = { vs: "house" };
    const two = G.h2h || G.id === "hoops";
    if (two && (ch || peersHere().length)) {
        A.busy = true;
        let i = -1, opts = [];
        try {
            const ps = ch ? [] : peersHere().filter(q => !(q.w && q.w.cab)).slice(0, 3);
            opts = [...(ch ? [{ t: `🤝 Play ${nameOf(ch.uid)} · ${G.cost} credits`, v: { accept: ch } }] : []), { t: `▶ Play alone · ${G.cost} credits`, v: { vs: "house" } }, ...ps.map(q => ({ t: `🤝 Challenge ${nameOf(q.uid)} · ${G.cost} credits`, v: { invite: q.uid } })), { t: "Not now", v: null }];
            i = await rt.choose(`🕹️ ${G.short}`, ch ? LINES2.challenge(nameOf(ch.uid), G.short) : "Alone, or against a friend?", opts.map(o => o.t));
        } finally { A.busy = false; }
        if (i < 0 || !opts[i] || !opts[i].v) return;
        mode = opts[i].v;
    }
    if (S.credits < G.cost) { const d = rt.byId.dovid; rt.bubble(LINES.noCard, d ? d.p.obj : rt.lulu.obj, 3.4); return; }
    A.busy = true;
    try {
        payGame(G.id);
        tone(880, 0.06, "square", 0.05); tone(1320, 0.08, "square", 0.05, 0, 0.06);
        const play = await setUp(rt, m, G, mode);
        if (!play || rt.disposed) return;
        const s = standFor(play.m, play.opts);
        if (!play.walked) await walkPath(rt, s.x, s.z, 6);
        if (rt.disposed) return;
        mine(play.m, play.opts);
        const res = await play.m.play(rt, A, play.opts);
        if (rt.disposed) return;
        await finishGame(rt, play.m, G, res || {}, play.opts);
    } catch (e) { console.error("[arcade] game", e); }
    finally { A.busy = false; endMine(); }
}
/** Her machine for the group's update (net.js) + what it reports as she plays. */
function mine(m, opts = {}) {
    NET.mine = { cab: m.cab.id, gid: (Date.now() % 1e9).toString(36), score: 0, detail: "" };
    m.onThrow = (s, G) => { if (NET.mine && NET.mine.cab === m.cab.id) { NET.mine.detail += s; } };
    m.onMove = s => { if (NET.mine && NET.mine.cab === m.cab.id) NET.mine.detail = s; };
}
function endMine() { NET.mine = null; NET.inv = 0; NET.acc = 0; NET.live = 0; A.match = null; }
/** Alone / a challenge sent (wait for the yes) / a challenge accepted → { m, opts, at } | null (nobody came: credits back). */
async function setUp(rt, m, G, mode) {
    const id = G.id;
    if (mode.accept) {
        const ch = mode.accept;
        const other = id === "hoops" ? m : V.cabs[ch.cab];
        NET.acc = [ch.uid, ch.cab];
        A.match = { kind: id, peer: ch.uid, role: "guest", cab: other.cab.id };
        const opts = { vs: ch.uid, side: 1, seat: 1, pad: 1, seed: ch.seed, song: ch.song, peer: ch.uid, names: [nameOf(ch.uid).toUpperCase(), "YOU"] };
        rt.bubble(LINES2.accepted(nameOf(ch.uid)), rt.lulu.obj, 2);
        return { m: other, opts };
    }
    if (mode.invite) {
        const uid = mode.invite, seed = (Math.random() * 1e9) >>> 0, song = Math.floor(Math.random() * SONGS2.length);
        NET.inv = [uid, m.cab.id, seed, song];
        A.match = { kind: id, peer: uid, role: "host", cab: m.cab.id };
        const s = standFor(m, { side: 0, seat: 0, pad: 0 });
        await walkPath(rt, s.x, s.z, 6);
        // wait for the yes (≤ 90 s; ○ / Back calls it off — the credits go back on the card)
        let t = 0, gone = false;
        const d = rt.byId.dovid; if (d) rt.bubble(`I'll call ${nameOf(uid)} over! ${G.short}, head to head!`, d.p.obj, 3);
        await rt.runMode({
            update(r, dt, P) { t += dt; r.lulu.update(dt, { walk: 0 }); hint(r, LINES2.waiting(esc(nameOf(uid))) + backHint()); if (P.back || t > 90) { gone = true; return true; } return acceptedBy(uid); },
            stop(r) { hint(r, ""); },
        });
        if (gone || rt.disposed) { NET.inv = 0; A.match = null; S.credits += G.cost; saveSoon(); if (!rt.disposed) rt.bubble(LINES2.declined, rt.lulu.obj, 2.4); return null; }
        A.match.started = true;
        return { m, walked: true, opts: { vs: uid, side: 0, seat: 0, pad: 0, seed, song, peer: uid, names: ["YOU", nameOf(uid).toUpperCase()] } };
    }
    return { m, opts: { vs: "house" } };
}
/** Where she stands to play a machine (her end of the table, her seat, her pad). */
function standFor(m, o = {}) {
    const g = m.cab.game, c = m.cab;
    if (g === "hockey") return c.w(0, 0, (o.side ? -1 : 1) * (HOCKEY.l + 0.5));
    if (g === "race") return c.w((o.seat ? 1 : -1) * 0.42, 0, 0.95);
    if (g === "dance") return c.w((o.pad ? 1 : -1) * 0.55, 0, 0.55);
    return c.stand(0.6);
}
const NAME_ME = () => (ctx.accounts && ctx.accounts.name) || "Lulu";
/** A machine pays: the tickets are HERS the moment it does — straight on to her card (no press, never lost, even if she
 *  walks out mid-stream), the end card says what she scored + what it paid, and the paper streams out of the machine. */
async function pay(rt, m, n, title, scoreText, line = "") {
    n = Math.max(0, n | 0);
    addLoose(n); countLoose();
    endCard(title, scoreText, fmt(n), fmt(S.tickets), line);      // (the game's line goes INTO the card: no bubble behind it)
    if (n > 0) { tone(1400, 0.06, "square", 0.05); tone(1900, 0.1, "square", 0.05, 0, 0.07); }
    if (rt && !rt.disposed && n > 0) await V.tickets.stream(m.cab, m.slot, n, true);
}
async function finishGame(rt, m, G, res, opts = {}) {
    if (GAMES2[G.id]) return finish2(rt, m, G, res, opts);
    if (GAMES3[G.id]) return finish3(rt, m, G, res);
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
    let n = ticketsFor(G.id, score);
    if (score > (S.best[G.id] | 0)) S.best[G.id] = score;
    boardMine(G.id, score);
    // (hoops, head to head: the higher score wins the bonus — her friend's score, once their clock is out too)
    if (G.id === "hoops" && opts.peer && !res.stepAway) { const won = await h2hHoops(rt, opts.peer, score); if (won) n += H2H_BONUS; }
    saveSoon();
    emit("arcade:game", { game: G.id, score, tickets: n });
    const great = G.id === "roller" && score >= 300 ? pick(LINES.great) : "";
    // the tickets come out of the machine; she tears them off
    await pay(rt, m, n, G.name, `${fmt(score)} ${+(fmt(score)) === 1 ? "point" : "points"}`, A.h2hLine || great); A.h2hLine = "";
}
async function h2hHoops(rt, uid, mineScore) {
    NET.live = [mineScore, 1];
    let t = 0, theirs = null;
    await rt.runMode({ update(r, dt) { t += dt; r.lulu.update(dt, { walk: 0 }); const L = liveOf(uid); if (L && L[1] === 1) theirs = L[0] | 0; return theirs != null || t > 6; } });
    if (theirs == null) return false;
    const won = mineScore > theirs;
    S.h2h.played++; if (won) S.h2h.won++;
    A.h2hLine = (won ? `${mineScore}–${theirs}! You beat ${nameOf(uid)}!` : mineScore === theirs ? `${mineScore}–${theirs}. A tie!` : `${mineScore}–${theirs}. ${nameOf(uid)} takes it.`);
    return won;
}
/** Stage 2's machines: their tickets (+ the head-to-head bonus), her bests, a line. */
async function finish2(rt, m, G, res, opts) {
    let n = 0, line = "", won = false, best = 0;
    if (G.id === "hockey") { won = !!res.won; n = TICKETS2.hockey(res.score ? res.score[0] : 0, won); best = won ? 1 : 0; line = won ? pick(LINES2.hockeyWin) : pick(LINES2.hockeyLose); if (won) S.best.hockey = (S.best.hockey | 0) + 1; }
    else if (G.id === "race") { won = res.place === 1; n = TICKETS2.race(res.place); line = won ? LINES2.raceWin : res.place > 1 && res.place < 4 ? LINES2.raceLose : ""; if (res.time && (!S.best.race || res.time < S.best.race)) S.best.race = res.time; best = res.time || 0; }
    else if (G.id === "dance") { n = TICKETS2.dance(res.score | 0); if ((res.score | 0) > (S.best.dance | 0)) S.best.dance = res.score | 0; best = res.score | 0; line = (res.score | 0) >= 150 ? LINES2.danceGreat : ""; if (opts.peer) { const L = liveOf(opts.peer); won = !!L && (res.score | 0) > (L[0] | 0); } }
    if (res.stepAway) n = Math.max(1, Math.floor(n / 3));
    if (opts.peer && !res.stepAway) { S.h2h.played++; if (won) { S.h2h.won++; n += H2H_BONUS; } }
    boardMine(G.id, G.id === "hockey" ? (S.best.hockey | 0) : best);
    saveSoon();
    emit("arcade:game", { game: G.id, score: G.id === "race" ? res.place : G.id === "hockey" ? (res.score ? res.score[0] : 0) : res.score | 0, tickets: n, vs: opts.peer ? "friend" : "house", won });
    const sc = G.id === "race" ? (res.place ? ["1st", "2nd", "3rd", "4th"][res.place - 1] + " place" : "the race") : G.id === "hockey" ? (res.score ? `${res.score[0]} – ${res.score[1]}` : "0 – 0") : `${fmt(res.score | 0)} ${+(fmt(res.score | 0)) === 1 ? "point" : "points"}`;
    await pay(rt, m, n, G.name, sc, line);
}

/** Stage 3's machines: their tickets, the stacker's JACKPOT (the room's show, for everyone in it). */
async function finish3(rt, m, G, res) {
    let n = 1, line = "", score = 0;
    if (G.id === "stacker") {
        score = res.rows | 0; n = TICKETS3.stacker(score);
        if (res.jackpot) { jackpot(rt, true); emit("stat", { id: "arcadeJackpot", n: 1 }); }
        else if (score >= STACK.minor) line = LINES2.minor;
    } else if (G.id === "squirt") { score = Math.round((res.fill || 0) * 100); n = TICKETS3.squirt(!!res.won, res.fill || 0); line = res.won ? LINES2.squirtWin : LINES2.squirtLose; }
    else if (G.id === "pinball") { score = res.score | 0; n = TICKETS3.pinball(score); if (score >= 3000) line = LINES2.pinball(score); }
    if (res.stepAway) n = Math.max(1, Math.floor(n / 3));
    if (score > (S.best[G.id] | 0)) S.best[G.id] = score;
    boardMine(G.id, S.best[G.id] | 0 ? score : 0);
    saveSoon();
    emit("arcade:game", { game: G.id, score, tickets: n, jackpot: !!res.jackpot });
    await pay(rt, m, n, G.name, res.jackpot ? "JACKPOT!" : G.id === "stacker" ? `${score} rows` : G.id === "squirt" ? (res.won ? "first balloon!" : `${score}% full`) : `${fmt(score)} ${+(fmt(score)) === 1 ? "point" : "points"}`, line);
}
// ── 🎰 THE JACKPOT: the room's lights go wild + the bell — on every screen in the arcade (one small event, rare) ──
const JK = { until: 0, sentAt: -1e9 };
function jackpot(rt, mine) {
    if (!rt || rt.disposed) return;
    JK.until = rt.t + JACKPOT.secs;
    const d = rt.byId.dovid, b = rt.byId.bubbe;
    if (mine) { if (d) rt.bubble(LINES2.jackpot, d.p.obj, 3.4); } else if (b) rt.bubble(LINES2.jackpotOther, b.p.obj, 3.2);
    for (let i = 0; i < 6; i++) sfx.bell && setTimeout(() => { if (!rt.disposed) sfx.bell(); }, i * 420);
    rt.burst({ x: 0, y: 2.6, z: -2 }, ["#FFE14F", "#FF4F9A", "#6FE3FF", "#7CFF6B"], 40, 3.2, 0.07);
    if (mine && Date.now() - JK.sentAt > JACKPOT.every * 1000) { JK.sentAt = Date.now(); try { if (ctx.mp && ctx.mp.event) ctx.mp.event("ajack", { r: 1 }); } catch (e) { /* offline */ } }
}
on("mp:event", e => { try { if (e && e.k === "ajack" && ctx.state === "interior" && V.rt && !V.rt.disposed && V.rt.def.id === "arcade") jackpot(V.rt, false); } catch (err) { /* */ } });
/** The show itself (every frame while it's on): the neon + the coloured lights cycle. */
function jackpotTick(rt) {
    const on = rt.t < JK.until, N = rt.data.neon;      // (the room's neon material's colour: × every neon strip's own)
    if (!N) return;
    if (on) { const h = (rt.t * 2.2) % 1; N.setHSL(h, 1, 0.6); for (const l of rt.lightsList) l.color.setHSL((h + 0.5) % 1, 1, 0.55); JK.showing = true; }
    else if (JK.showing) { N.set("#ffffff"); rt.lightsList.forEach((l, i) => l.color.set(i % 2 ? "#6FE3FF" : "#FF4F9A")); JK.showing = false; }
}

// ── 🎂 a birthday party in the corner (some days — the same for everyone — and every Sunday afternoon) ──
function partyToday() {
    const d = ctx.worldDate ? ctx.worldDate() : new Date(), h = worldNow().getHours();      // (the real day, the sky's hour — as its door)
    if (h < PARTY.from || h >= PARTY.to) return null;
    const R = rng(hashStr("arcade:party:" + dayKey()));
    if (d.getDay() !== 0 && R() > PARTY.chance) return null;
    return { name: PARTY.names[Math.floor(R() * PARTY.names.length)], age: PARTY.ages[Math.floor(R() * PARTY.ages.length)] };
}
function party(rt) {
    const P = A.force.party !== undefined ? A.force.party : partyToday();
    rt.data.party = P;
    if (!P) return;
    const x = -3.3, z = -2.5;
    const kids = [0, 1, 2, 3].map(i => rt.person("pkid" + i, "npcKid", { x: x - 0.75 + i * 0.5, z: z + (i % 2 ? 0.62 : -0.62), ry: i % 2 ? Math.PI : 0 }, { name: i === 0 ? P.name : ["Gitty", "Avi", "Leah"][i - 1], colors: { Top: ["#EC407A", "#29B6F6", "#FFB300", "#7CFF6B"][i], Pants: "#37474F" } }));
    rt.person("pmom", "npcWoman", { x: x + 1.25, z, ry: -Math.PI / 2 }, { name: `${P.name}'s mother`, colors: { Top: "#80DEEA", Skirt: "#37474F" } });
    rt.data.partyKit(x, z, P);
    rt.every(9, 16, r => { if (!r.disposed) r.bubble(pick(LINES2.partySing), pick(kids).p.obj, 2.4); }, { first: 3 });
    rt.hot({ id: "party", x: x + 0.9, z: z + 0.9, r: 1.2, label: () => `🎂 Wish ${P.name} a happy birthday`, action: r => {
        const mom = r.byId.pmom;
        r.bubble(LINES2.party(P.name), mom ? mom.p.obj : r.lulu.obj, 3);
        if (ctx.perks && ctx.perks.once && ctx.perks.once("arcade:cake") && ctx.perks.give) { ctx.perks.give("fed", { mins: 20, from: "a slice of birthday cake" }); r.bubble("*a slice of cake* …the frosting is mostly sprinkles. Perfect.", r.lulu.obj, 2.6); }
        r.burst({ x, y: 1.4, z }, ["#FF4F9A", "#FFE14F", "#6FE3FF"], 16, 2.0, 0.05);
    } });
}

// ── 🏆 the top shelf at home: the mini cabinet she won plays a Tower of Babka on its little screen (pays nothing) ──
/** realestate/house.js asks: her shelf holds the mini cabinet → a ✋ to play it, at the shelf's spot. */
export function miniCab(rt, at) {
    if (!rt || !at) return;
    rt.hot({ id: "minicab", x: at.x, z: at.z, r: 1.1, label: "🕹️ Play my mini cabinet", action: r => playMini(r, at) });
}
async function playMini(rt, at) {
    const { Stacker } = await import("./stacker.js");
    const mini = rt.data.miniCab || (rt.data.miniCab = Stacker.mini(rt, at));
    A.mini = rt; atMachine(true);
    let res = { rows: 0 };
    try { res = await mini.playMini(rt); } finally { A.mini = null; atMachine(false); }
    rt.bubble(res.rows >= STACK.rows ? "THE TOP! On my own shelf! Nobody saw. Everybody will hear." : res.rows >= STACK.minor ? `${res.rows} rows! At home! In my pajamas!` : pick(["One more go. Just one.", "The tower always wins. Today.", LINES2.minicab]), rt.lulu.obj, 2.6);
}

// ── 📋 the daily boards: today's best on every cabinet — hers and her friends' (seen in the room today) ──
const dayNow = () => dayKey();
function boardRows(game) {
    if (S.board.day !== dayNow()) { S.board = { day: dayNow(), rows: {} }; }
    return S.board.rows[game] || (S.board.rows[game] = {});
}
/** Today's best on this machine (everyone she's seen today: hers + friends') — the scoreboards show it. */
A.best = game => { const R = boardRows(game), v = Object.values(R).filter(x => x > 0); return v.length ? (game === "race" ? Math.min(...v) : Math.max(...v)) : 0; };
A.plush = () => S.plush || {};
A.tix = (game, score) => { try { return TICKETS3[game] && game === "pinball" ? TICKETS3.pinball(score) : ticketsFor(game, score); } catch (e) { return 0; } };
function boardMine(game, v) {
    if (!v) return;
    const R = boardRows(game), me = NAME_ME();
    const better = game === "race" ? !(R[me] > 0) || v < R[me] : !(R[me] >= v);
    if (better) { R[me] = v; saveSoon(); }
    NET.bests = [dayNow(), S.board.rows.roller ? S.board.rows.roller[me] | 0 : 0, S.board.rows.hoops ? S.board.rows.hoops[me] | 0 : 0, S.board.rows.bop ? S.board.rows.bop[me] | 0 : 0, S.board.rows.hockey ? S.board.rows.hockey[me] | 0 : 0, S.board.rows.race ? Math.round((S.board.rows.race[me] || 0) * 10) : 0, S.board.rows.dance ? S.board.rows.dance[me] | 0 : 0];
}
function boardFriend(uid, b) {
    if (!Array.isArray(b) || b[0] !== dayNow()) return;
    const name = nameOf(uid);
    ["roller", "hoops", "bop", "hockey", "race", "dance"].forEach((g, i) => { const v = +b[i + 1] || 0; if (!v) return; const R = boardRows(g); const val = g === "race" ? v / 10 : v; if (R[name] !== val) R[name] = val; });
}
/** The top three today for a cabinet: [[name, value]…] (race: the fastest time). */
export function boardTop(game) {
    const R = boardRows(game);
    return Object.entries(R).filter(([, v]) => v > 0).sort((a, b) => (game === "race" ? a[1] - b[1] : b[1] - a[1])).slice(0, 3);
}
/** Hand-height spot for the tickets to fly to. */
V.handAt = () => { const rt = V.rt; if (!rt || !rt.lulu) return null; const o = rt.lulu.obj.position; return { x: o.x + Math.sin(rt.lulu.obj.rotation.y + 0.6) * 0.25, y: 1.0, z: o.z + Math.cos(rt.lulu.obj.rotation.y + 0.6) * 0.25 }; };

// ── the FUN CARD machine ──
async function cardMachine(rt) {
    if (busy() || resting(rt)) return;
    A.busy = true;
    try {
        const opts = CARD.loads.map(L => `💳 ${L.credits} credits · ${L.coins} 💰`);
        const i = await rt.choose("💳 FUN CARD", `${LINES.cardHello} On your card: ${fmt(S.credits)}.`, [...opts, "Not now"]);
        if (i < 0 || i >= CARD.loads.length) return;
        if (S.credits + CARD.loads[i].credits > CARD.max) { rt.bubble(LINES.cardFull, rt.lulu.obj, 2.6); return; }
        if (!loadCard(i)) { rt.bubble(LINES.cardBroke, rt.lulu.obj, 2.8); sfx.deny(); return; }
        tone(660, 0.07, "square", 0.06); tone(990, 0.1, "square", 0.06, 0, 0.07); tone(1320, 0.14, "square", 0.06, 0, 0.15);
        if (V.atlas) V.atlas.dirty(V.cardCell);
        rt.bubble(`*beep* ${creds(S.credits)}!`, rt.lulu.obj, 2.2);
    } finally { A.busy = false; }
}

// ── Bubbe's TICKET MUNCHER ──
async function muncher(rt) {
    if (busy()) return;
    const b = rt.byId.bubbe;
    if (S.loose <= 0) { rt.bubble(`The machines put them right on your card, sweetheart: ${tix(S.tickets)}!`, b ? b.p.obj : rt.lulu.obj, 3); return; }      // (tickets go on the card the moment a machine pays: the Muncher counts only old loose ones)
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
            update(r, dt, P) {
                if (r.disposed) return true;
                if (P && P.back) return true;          // (✕: she steps away — the count still lands on her card, below)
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
        const got = countLoose();
        if (rt.disposed) return;
        tone(700, 0.08, "triangle", 0.08); tone(1050, 0.14, "triangle", 0.08, 0, 0.08);
        rt.bubble(LINES.countDone(fmt(got)), b ? b.p.obj : rt.lulu.obj, 3);
        setTimeout(() => { V.munch = null; if (V.atlas) V.atlas.dirty(V.muncherCell); }, 2500);
    } finally { A.busy = false; }
}

// ── Dovid's prize counter: she POINTS at the shelf ──
const tagState = p => ({ owned: prizeOwned(p, S), off: prizeOff(p), can: !prizeOff(p) && S.tickets >= p.t });
function shelfRows() { const rows = [[], [], [], [], []], L = (V.wall && V.wall.list) || PRIZES; for (const p of L) rows[p.shelf].push(p); return rows.filter(r => r.length); }
async function prizeCounter(rt) {
    if (busy()) return;
    const d = rt.byId.dovid;
    A.busy = true;
    try {
        const i = await rt.choose("🏆 Dovid", `${pick(LINES.prizeHello)} You have ${tix(S.tickets)}.`, ["🏆 Pick a prize", "💬 How does it work?", "Not now"], { person: d });
        if (i === 1) { await rt.say("🏆 Dovid", "Load the Fun Card by the door. Play anything. The tickets go right on your card. Then you come to me, point at a prize and trade. Simple! Like me.", { person: d }); return; }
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
    const LIST = rows.flat();
    { let best = null; for (const p of LIST) if (!p.top && !tagState(p).owned && !tagState(p).off && S.tickets >= p.t) best = p; if (best) { row = rows.findIndex(r => r.includes(best)); col = rows[row].indexOf(best); } }
    const cur = () => rows[row][clamp(col, 0, rows[row].length - 1)];
    W.drawTags(tagState);
    const P0 = new THREE.Vector3();
    const pickTap = (cx, cy) => {
        const cam = rt.set.camera, r = document.getElementById("scene").getBoundingClientRect();
        let best = null, bd = 1e9;
        for (const p of LIST) { const s = prizeSpot(p); P0.set(s.x + 0.1, s.y + 0.2, s.z).project(cam); if (P0.z > 1) continue; const sx = r.left + (P0.x + 1) / 2 * r.width, sy = r.top + (1 - P0.y) / 2 * r.height, dd = Math.hypot(sx - cx, sy - cy); if (dd < bd) { bd = dd; best = p; } }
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
            const dv = rt.byId.dovid; if (dv) dv.goal = ASIDE;      // (Dovid steps aside, past the shelves' end: nothing behind him)
            A.cam = (r, dt, snap) => wallCam(r, prizeSpot(cur()), dt, snap);
            A.trade = () => true;
            off = bindTaps(e => { const p = pickTap(e.clientX, e.clientY); if (p) taps.push(p); });
        },
        update(r, dt, P) {
            if (r.disposed) return true;
            if (P.back) return true;
            r.lulu.obj.rotation.y = -Math.PI / 2; r.lulu.update(dt, { walk: 0 });
            const n = nav.step(dt, P);
            if (n.edge) {
                if (n.dy) { const z = prizeSpot(cur()).z; row = clamp(row - n.dy, 0, rows.length - 1); col = rows[row].reduce((bi, q, i) => (Math.abs(prizeSpot(q).z - z) < Math.abs(prizeSpot(rows[row][bi]).z - z) ? i : bi), 0); }
                if (n.dx) col = clamp(col - n.dx, 0, rows[row].length - 1);        // (the wall runs to her left: right on screen = toward the door)
                armed = -1; tone(700, 0.03, "square", 0.03);
            }
            // (a tap on a prize points at it; 🎁 TRADE trades it — on touch one press, the button says what it does; ✕ is out)
            while (taps.length) { const p = taps.shift(); const was = cur(); row = rows.findIndex(r => r.includes(p)); col = rows[row].indexOf(p); if (was !== p) { armed = -1; tone(700, 0.03, "square", 0.03); } }
            const p = cur();
            if (P.interact || P.confirm) { const st = tagState(p); if (st.owned || st.off || !st.can || input.device === "touch") buy(p); else if (armed === LIST.indexOf(p)) buy(p); else { armed = LIST.indexOf(p); tone(880, 0.05, "square", 0.04); } }
            W.point(p);
            const st = tagState(p), ask = armed === LIST.indexOf(p) && st.can && !st.owned;
            cells([["prize", p.name, "#FFFFFF"], [st.owned ? "it's yours" : "price", st.owned ? "✓" : `${fmt(p.t)} 🎟️`, st.can || st.owned ? "#7CFF6B" : "#FF8A80"], ["you have", `${fmt(S.tickets)} 🎟️`, "#FFE14F"]]);
            hint(r, { touch: "tap a prize · 🎁 TRADE · ✕ to go", pad: `${glyph("move")} look · ${glyph("confirm")} ${ask ? "again to trade" : "trade"} · ${glyph("back")} go`, keys: `arrows look · Enter ${ask ? "again to trade" : "trades"} · Esc go` });
            return false;
        },
        stop(r) { if (off) off(); A.trade = null; W.point(null); A.cam = null; hint(r, ""); const dv = r.byId.dovid; if (dv) dv.goal = { x: COUNTER.x - 0.85, z: 3.7 }; },
    });
}
function bindTaps(fn) {
    const cv = document.getElementById("scene");
    if (!cv) return () => { };
    const h = e => { fn(e); e.stopImmediatePropagation(); };
    cv.addEventListener("pointerdown", h, { capture: true });
    return () => cv.removeEventListener("pointerdown", h, { capture: true });
}

// ── the prize wall's view: the WHOLE wall, centred (fitted to the screen's shape), leaning a little toward the prize she's on;
//    the counter's own row (the season's + the top shelf) stands in front of it, in the same view ──
const ASIDE = { x: COUNTER.x - 0.9, z: COUNTER.z1 + 0.5 };
const WC = { z: WALL.z0 + 2 * WALL.dz, y: (WALL.ys[0] - 0.2 + WALL.ys[3] + 0.42) / 2, hw: 2.75, hh: (WALL.ys[3] + 0.42 - WALL.ys[0] + 0.2) / 2 };      // (the shelves, the tags under the bottom one to the tallest prize on top)
const LK = new THREE.Vector3(), PW = new THREE.Vector3();
function wallCam(r, s, dt, snap) {
    const cam = r.set.camera, k = snap ? 1 : 1 - Math.exp(-dt * 3.5);
    lens(cam);
    const tv = Math.tan((cam.fov || 50) * Math.PI / 360), asp = cam.aspect || 1.6;
    // (the scoreboard strip sits at the top: the WHOLE wall goes in the picture BELOW it — its real height, measured)
    const bd = document.getElementById("arcBoard"), H = window.innerHeight || 1;
    const top = bd && bd.classList.contains("on") ? Math.min(0.45, (bd.getBoundingClientRect().bottom + 10) / H) : 0.06;
    const yTop = 1 - 2 * top, yBot = -0.94, span = (yTop - yBot) / 2, c = (yTop + yBot) / 2;     // (NDC: the space below the board)
    // (…and right of the touch buttons' column — ✕ / 🎁 — so no prize or tag sits under a button)
    let xl = -0.97; const W = window.innerWidth || 1;
    for (const id of ["tx_arcAway", "tx_arcTrade"]) { const e = document.getElementById(id); if (e && e.offsetParent && getComputedStyle(e).display !== "none") { const q = e.getBoundingClientRect(); if (q.right < W * 0.4) xl = Math.max(xl, 2 * (q.right + 8) / W - 1); } }
    const xr = 0.97, spanX = (xr - xl) / 2, cx = (xl + xr) / 2;
    const d = Math.min(11, Math.max(WC.hh / (span * tv), WC.hw / (tv * asp * spanX) * 1.02));
    const z = WC.z + cx * d * tv * asp;
    const low = s.x > WALL.x + 0.5 ? 0.45 : 0;          // (on the counter's own row: the view tips down to it)
    const yl = WC.y - c * d * tv - low;
    PW.set(WALL.x + d, yl, z); LK.set(WALL.x, yl, z);
    cam.position.lerp(PW, k); r.camLook.lerp(LK, k); cam.lookAt(r.camLook);
}
/** Test: how a hoops machine's camera frames it — the backboard's share of the screen, where it sits, and which of the
 *  machines next door have their middle in the picture. */
function hoopFrame(id) {
    const rt = V.rt, m = V.cabs[id]; if (!rt || !m) return null;
    const cam = rt.set.camera; cam.updateMatrixWorld(); cam.updateProjectionMatrix();
    const P = (lx, ly, lz) => { const w = m.cab.w(lx, ly, lz); return new THREE.Vector3(w.x, w.y, w.z).project(cam); };
    const bz = -HOOP_D - 0.29, by = 2.6, a = P(-0.475, by - 0.31, bz), b = P(0.475, by + 0.31, bz);
    const others = V.list.filter(o => o !== m && Math.hypot(o.cab.x - m.cab.x, o.cab.z - m.cab.z) < 4).filter(o => { const v = new THREE.Vector3(o.cab.x, 1.5, o.cab.z).project(cam); return v.z < 1 && Math.abs(v.x) < 0.95 && Math.abs(v.y) < 0.95; }).map(o => o.cab.id);
    return { w: Math.abs(b.x - a.x) / 2, h: Math.abs(b.y - a.y) / 2, cx: (a.x + b.x) / 2, cy: (a.y + b.y) / 2, neighbours: others };
}
/** Test: how the view treats the wall — prizes on screen, prizes / tags behind Dovid, and whether she covers a machine. */
function viewCheck() {
    const rt = V.rt; if (!rt || rt.disposed) return null;
    const cam = rt.set.camera; cam.updateMatrixWorld(); cam.updateProjectionMatrix();
    const ndc = (x, y, z) => new THREE.Vector3(x, y, z).project(cam);
    const rectOf = obj => { const b = new THREE.Box3().setFromObject(obj); let x0 = 9, x1 = -9, y0 = 9, y1 = -9; for (const X of [b.min.x, b.max.x]) for (const Y of [b.min.y, b.max.y]) for (const Z of [b.min.z, b.max.z]) { const v = ndc(X, Y, Z); if (v.z > 1) continue; x0 = Math.min(x0, v.x); x1 = Math.max(x1, v.x); y0 = Math.min(y0, v.y); y1 = Math.max(y1, v.y); } return { x0, x1, y0, y1 }; };
    const inR = (R, v) => v.x > R.x0 && v.x < R.x1 && v.y > R.y0 && v.y < R.y1;
    const dv = rt.byId.dovid, D = dv && dv.p.obj.visible ? rectOf(dv.p.obj) : null;
    const wall = (V.wall && V.wall.list || PRIZES).filter(p => p.shelf !== 4);
    // (the scoreboard strip at the top: a prize "under the board" has its top AND its tag below the strip's bottom edge)
    const bd = document.getElementById("arcBoard"), bOn = bd && bd.classList.contains("on") && document.body.classList.contains("arcade-play");
    const bY = bOn ? 1 - 2 * bd.getBoundingClientRect().bottom / (window.innerHeight || 1) : 1;
    const BTN = ["tx_arcAway", "tx_arcTrade"].map(id => document.getElementById(id)).filter(e => e && e.offsetParent && getComputedStyle(e).display !== "none").map(e => e.getBoundingClientRect());
    let on = 0, behind = 0, under = 0;
    for (const p of wall) {
        const s = prizeSpot(p), a = ndc(s.x, s.y + 0.15, s.z), t = ndc(s.x, s.y - 0.08, s.z), top = ndc(s.x, s.y + 0.36, s.z), tag = ndc(s.x, s.y - 0.13, s.z);
        if (Math.abs(a.x) < 1 && Math.abs(a.y) < 1 && Math.abs(t.x) < 1 && Math.abs(t.y) < 1) on++;
        const inBtn = v => BTN.some(q => { const sx = (v.x + 1) / 2 * innerWidth, sy = (1 - v.y) / 2 * innerHeight; return sx > q.left && sx < q.right && sy > q.top && sy < q.bottom; });
        if (top.y < bY && tag.y > -1 && Math.abs(top.x) < 1 && !inBtn(a) && !inBtn(t) && !inBtn(tag)) under++;
        if (D && (inR(D, a) || inR(D, t))) behind++;
    }
    const her = rt.lulu.obj.visible ? rectOf(rt.lulu.obj) : null, look = ndc(rt.camLook.x, rt.camLook.y, rt.camLook.z);
    return { prizes: wall.length, onScreen: on, underBoard: under, behindDovid: behind, herCovers: !!(her && inR(her, look)), herShown: rt.lulu.obj.visible };
}

// ── the room's own setup (room.js builds the place; this adds the spots + the life) ──
V.build = rt => {
    A.busy = false; A.cam = null; A.toldLoose = false;
    const base = rt.updateCamera.bind(rt);
    // (at a machine the camera is her eyes — the casino's way: she'd cover the glass / the screen; back on when she steps away)
    A.hid = false;
    rt.updateCamera = (dt, snap) => {
        const on = !!A.cam;
        if (on !== A.hid) { A.hid = on; rt.lulu.obj.visible = !on; atMachine(on); }
        return on ? A.cam(rt, dt, snap) : base(dt, snap);
    };
    for (const m of V.list) {
        if (!ALL[m.cab.game]) continue;
        const s = m.cab.game === "hockey" ? m.cab.w(0, 0, HOCKEY.l + 0.7) : m.cab.game === "race" ? m.cab.w(0, 0, 1.05) : m.cab.stand(0.75);
        rt.hot({ id: m.cab.id, x: s.x, z: s.z, r: 0.95, label: () => `🕹️ ${cabLabel(m)}`, action: r => playCab(r, m) });
        // the ones the house's players are on: what they do (the room's shared timers: the same on every screen)
        if (m.cab.game === "roller" && npcAt(m.cab.id)) { m.onNpcDone = (mm, G) => { if (G && G.score) V.tickets.stream(mm.cab, mm.slot, ticketsFor("roller", G.score), false); }; rt.every(2.6, 4.2, r => { if (!r.disposed) m.npcRoll(Math.random); }); }
        if (m.cab.game === "hoops" && npcAt(m.cab.id)) { m.onNpcDone = (mm, G) => { if (G) V.tickets.stream(mm.cab, mm.slot, ticketsFor("hoops", G.score), false); const q = V.people[mm.cab.id]; if (q && G && G.score > 30) rt.bubble("Did you SEE that?!", q.p.obj, 2.2); }; rt.every(1.2, 2.0, r => { if (!r.disposed) m.npcShoot(Math.random); }); }
        if (m.cab.game === "bop" && npcAt(m.cab.id)) { m.onNpcDone = (mm, G) => { if (G) V.tickets.stream(mm.cab, mm.slot, ticketsFor("bop", G.score), false); }; rt.every(36, 46, r => { if (!r.disposed) m.npcPlay(Math.random); }, { first: 3 }); }
        if (m.cab.game === "bop") m.onChallah = () => { const b = rt.byId.bubbe; if (b) rt.bubble(LINES.bopChallah, b.p.obj, 2.4); };
    }
    // 📋 today's best: every cabinet's attract loop shows its board now and then (atlas cells), the big screens a line
    for (const m of V.list) {
        const g = m.cab.game;
        if (!ALL[g]) continue;
        if (m.cell != null && V.atlas && V.atlas.cells[m.cell]) {
            const own = V.atlas.cells[m.cell].draw;
            V.atlas.cells[m.cell].draw = (gg, W, H, t) => {
                const top = boardTop(g), busyNow = (m.game && m.game.who) || m.state === "move" || m.state === "drop" || m.mine;
                if (busyNow || !top.length || Math.floor(t / 4) % 3 !== 2) return own(gg, W, H, t);
                gg.fillStyle = "#0A0618"; gg.fillRect(0, 0, W, H);
                txt(gg, "TODAY'S BEST", W / 2, 20, 18, "#FFE14F");
                top.forEach(([n, v], i) => { txt(gg, `${i + 1}. ${String(n).slice(0, 10)}`, 14, 52 + i * 34, 20, i ? "#FFFFFF" : "#7CFF6B", { align: "left" }); txt(gg, g === "race" ? `${v.toFixed(1)}s` : v, W - 14, 52 + i * 34, 20, "#FFFFFF", { align: "right" }); });
                return true;
            };
        }
        m.boardText = () => { const top = boardTop(g); return top.length ? `TODAY: ${top[0][0]} ${g === "race" ? top[0][1].toFixed(1) + "s" : top[0][1]}` : ""; };
    }
    for (const id of Object.keys(V.people)) { const q = V.people[id], m = V.cabs[id]; if (m && m.video) rt.hot({ id: "watch_" + id, x: q.p.obj.position.x, z: q.p.obj.position.z + 0.4, r: 0.8, label: () => `👀 Watch ${q.name.split(" ")[0]} play`, action: r => r.bubble(pick(LINES.videoWatch), q.p.obj, 2.6) }); }
    rt.hot({ id: "card", x: CARDSPOT.x - 0.8, z: CARDSPOT.z, r: 1.0, label: () => `💳 Fill my Fun Card (${creds(S.credits)})`, action: r => cardMachine(r) });
    rt.hot({ id: "muncher", x: MUNCHER.x - 0.8, z: MUNCHER.z, r: 1.0, label: () => (S.loose > 0 ? `🎟️ Count ${tix(S.loose)}` : `🎟️ Look at my card (${tix(S.tickets)})`), action: r => muncher(r) });
    rt.hot({ id: "prizes", x: COUNTER.x + 0.85, z: 3.7, r: 1.6, who: "dovid", label: () => `🏆 Pick a prize (${tix(S.tickets)})`, action: r => prizeCounter(r) });
    rt.hot({ id: "bubbe", x: MUNCHER.x - 0.6, z: MUNCHER.z + 1.0, r: 0.8, who: "bubbe", label: () => "💬 Bubbe Raizy", action: r => r.bubble(pick(["Every ticket counts. I count them. That's what counts.", "Forty years I'm counting tickets. Dovid says the machine counts. The machine LIES.", "You want a tip? Bop the bobka. Never the challah. That's life advice too."]), r.byId.bubbe.p.obj, 3) });
    // the room's life: the cheering, the claw kid watching, Dovid calling out a winner (shared timers)
    rt.every(18, 30, r => { if (r.disposed) return; const ps = Object.values(V.people); if (ps.length) r.bubble(pick(["WOOO!", "One more! ONE more!", "I'm SO close!", "Ima, I need more credits!", "Did you see that?!"]), pick(ps).p.obj, 2.2); }, { first: 5 });
    try { party(rt); } catch (e) { console.error("[arcade] party", e); }
    rt.hot({ id: "topshelf", x: COUNTER.x + 0.85, z: 5.75, r: 0.9, label: "🏆 Look at the top shelf", action: r => { const d = r.byId.dovid; r.bubble(LINES2.topShelf, d ? d.p.obj : r.lulu.obj, 3.6); } });
    if (!S.seen) { S.seen = true; saveSoon(); const d = rt.byId.dovid; if (d) rt.bubble(pick(LINES.hello), d.p.obj, 4); }
    emit("shops:open", { place: "arcade", town: "midwood" });
};
playButtons(() => !!(ctx.state === "interior" && ((A.mini && !A.mini.disposed) || (V.rt && !V.rt.disposed && (A.cam || V.rt.mode)))), () => !!(A.trade && A.trade()));
V.tick = (rt, dt) => {
    // (an end card up: the room's speech bubbles keep out from behind it — they'd collide and neither would read)
    if (rt.bubbles) { const up = endUp(); for (const b of rt.bubbles.list) b.sp.visible = !up; }
    // 💳 her card, always where she can see it (the room's chip): credits + tickets
    if (!rt.mode && !A.cam) hint(rt, `<span style="white-space:nowrap">💳 ${creds(S.credits)}</span> <span style="white-space:nowrap">🎟️ ${tix(S.tickets)}</span>`);
    // 🕹️ friends: my machine out, theirs in (net.js); a head-to-head's live state both ways
    if (NET.mine) { const m = V.cabs[NET.mine.cab]; if (m && m.game && m.game.who === "me") NET.mine.score = m.game.score | 0; }
    try { liveTick(); } catch (e) { console.error("[arcade] live", e); }
    jackpotTick(rt);
    publish();
    sync(rt, { challenged: (uid, cab) => { const m = V.cabs[cab], d = rt.byId.dovid, G = m && ALL[m.cab.game]; if (G && d) rt.bubble(LINES2.challenge(nameOf(uid), G.short), d.p.obj, 3.6); }, bests: boardFriend });
    // (people with somewhere to be: Dovid stepping aside from the wall and back)
    for (const q of rt.people) {
        if (!q.goal) continue;
        const o = q.p.obj.position, dx = q.goal.x - o.x, dz = q.goal.z - o.z, d = Math.hypot(dx, dz);
        if (d < 0.03) { q.goal = null; q.pose.walk = 0; continue; }
        const st = Math.min(d, dt * 1.6); o.x += dx / d * st; o.z += dz / d * st; q.p.obj.rotation.y = Math.atan2(dx, dz); q.pose.walk = 1;
    }
};
/** A head-to-head's live state: mine out (NET.live), theirs onto the machine. */
function liveTick() {
    const M = A.match;
    if (!M || !M.peer) return;
    const L = liveOf(M.peer);
    if (M.kind === "hockey") {
        const h = V.cabs.hockey0, G = h && h.game;
        if (!G) return;
        const st = h.st, me = st.pad[G.side], P = st.puck, k = 1000;
        NET.live = [me.x * k | 0, me.z * k | 0, P.x * k | 0, P.z * k | 0, P.vx * k | 0, P.vz * k | 0, (st.seq = (st.seq | 0) + 1), st.score[0], st.score[1]];
        if (!L || L.length < 9) return;
        G.peerPad = { x: L[0] / k, z: L[1] / k };
        // (the puck on THEIR half on my screen: they run it — take theirs; the scores only ever go up)
        const onMine = G.side === 0 ? P.z >= 0 : P.z < 0;
        if (!onMine) { P.x = L[2] / k; P.z = L[3] / k; P.vx = L[4] / k; P.vz = L[5] / k; G.ghost = true; }
        for (const i of [0, 1]) if ((L[7 + i] | 0) > st.score[i]) { st.score[i] = L[7 + i] | 0; h.event("goal" + i); h.st.score[i] = L[7 + i] | 0; }
    } else if (M.kind === "race") {
        const r = V.cabs.race0, R = r && r.race;
        if (!R) return;
        const k = R.karts[R.mine];
        NET.live = [Math.round(k.prog * 10), Math.round(k.x * 10), Math.round(k.y * 10), Math.round(k.h * 100), k.done ? 1 : 0, Math.round(k.time * 10)];
        if (!L || L.length < 6) return;
        const o = R.karts[1 - R.mine];
        o.peer = M.peer; o.x = L[1] / 10; o.y = L[2] / 10; o.h = L[3] / 100; o.prog = L[0] / 10; o.done = L[4] === 1; o.time = L[5] / 10;
    } else if (M.kind === "dance") {
        const d = V.cabs.dance0, G = d && d.game;
        if (!G) return;
        const lit = d.lit[G.pad].reduce((a, v, i) => a | (v > 0.9 ? 1 << i : 0), 0);
        NET.live = [G.score, Math.round(G.t * 10), lit];
        if (!L) return;
        const was = G.other ? G.other.mask : 0;
        G.other = { score: L[0] | 0, mask: L[2] | 0, lit: [0, 1, 2, 3].filter(i => (L[2] & (1 << i)) && !(was & (1 << i))) };
    }
}
V.beforeLeave = async rt => {
    if (S.loose > 0) { const n = countLoose(); const b = rt.byId.bubbe; rt.bubble(LINES.leaveCount(fmt(n)), b ? b.p.obj : rt.lulu.obj, 3); await rt.wait(1.2); }
};
V.dispose = () => {
    A.cam = null; A.busy = false; if (S.loose > 0) countLoose();
    // (taken out in the middle of a game: its scoreboard stayed on every screen, and with it the rule that takes her walking stick and her ✋ away)
    A.hid = false; A.mini = null; atMachine(false); endOff(); endMine();
};

// ── the door: Midwood, Avenue M (south side), across from the lanes ──
// With features/storefronts: the COMING SOON front it keeps for us (data.js › FRONT; storefronts/data.js › ARCADE) is CLAIMED
// — its ✋ walks in here. Without it: one ✋ at that front.
const inTown = () => !!(ctx.town && ctx.town.active && ctx.town.id === FRONT.town);
const herPos = () => (ctx.foot && ctx.foot.active && ctx.foot.pos) || null;
export const isOpen = () => (A.force.open != null ? !!A.force.open : !holyNow() && openAt(HOURS));
/** The ✋ at the door: it said GO INTO on Yom Kippur and at night too, and then she stood outside. */
const doorLabel = () => { if (isOpen()) return `🕹️ GO INTO ${NAME.toUpperCase()}`; const n = nextOpen(HOURS); return `🕹️ ${NAME.toUpperCase()}: CLOSED${n ? " · " + n : ""}`; };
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
    if (key !== DOOR.claims) { DOOR.claims = key; for (const f of r) SF.claim(f.id, { get label() { return doorLabel(); }, get walkIn() { return isOpen() ? { id: ID } : null; }, enter: fr => enterArcade({ front: fr }) }); }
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
    ctx.foot.addSpot({ pos: () => doorPos(), r: 2.4, door: true, walkIn: { id: ID }, short: "ARCADE", label: () => doorLabel(), act: () => enterArcade() });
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
            row: () => { const none = !(S.credits > 0 || S.tickets + S.loose > 0 || S.prizes.length); return { icon: "🕹️", color: "#AD1457", title: NAME, sub: none ? "Games, tickets and a wall of prizes on Avenue M." : `Card: ${creds(S.credits)} · ${tix(S.tickets + S.loose)}`, none }; },
            render(el) {
                const won = S.prizes.map(id => prizeById(id)).filter(Boolean);
                const plush = Object.entries(S.plush).filter(([, n]) => n > 0).map(([id, n]) => { const p = PLUSH.find(q => q.id === id); return p ? `${p.name.replace(/^a /, "")} × ${n}` : ""; }).filter(Boolean);
                const best = Object.entries(S.best).filter(([, v]) => v > 0).map(([g, v]) => `${GAMES[g] ? GAMES[g].short : g}: ${v}`);
                el.innerHTML = `<div class="lp-chat"><p class="lp-note"><b>Fun Card:</b> ${creds(S.credits)}</p>`
                    + `<p class="lp-note"><b>Tickets:</b> ${fmt(S.tickets)} on the card${S.loose ? ` · ${fmt(S.loose)} still to count` : ""}</p>`
                    + (won.length ? `<p class="lp-fine">Prizes: ${won.map(p => p.name).join(" · ")}</p>` : `<p class="lp-fine">No prizes yet. Dovid's wall is waiting.</p>`)
                    + (plush.length ? `<p class="lp-fine">From the claw: ${plush.join(" · ")}</p>` : "")
                    + (best.length ? `<p class="lp-fine">Best: ${best.join(" · ")}</p>` : "")
                    + `<p class="lp-fine">Avenue M, across from the lanes. Closed on Shabbos.</p></div>`;
            },
        });
    } catch (e) { console.warn("[arcade] phone", e); }
}
on("boot", () => { if (ctx.town && ctx.town.allowState) ctx.town.allowState("interior"); addDoor(); addPinAndBadges(); phonePin(); });

ctx.arcade = {
    on: true,
    enter: enterArcade,
    get card() { return S.credits; },
    get tickets() { return S.tickets; },
    get loose() { return S.loose; },
    /** The boardwalk's booths (features/coneypark) pay + take the SAME tickets (never coins). quiet: a refund, not a win. */
    addTickets(n, quiet = false) { n = Math.max(0, Math.floor(n) || 0); S.tickets += n; if (!quiet) { S.ticketsWon += n; emit("stat", { id: "arcadeTickets", n }); } saveSoon(); return S.tickets; },
    spendTickets(n) { if (!(n > 0) || S.tickets < n) return false; S.tickets -= n; saveSoon(); return true; },
    isOpen,
    /** realestate/house.js: her shelf holds the mini cabinet → its ✋ (plays a Tower of Babka there; pays nothing). */
    miniCab,
    debug: {
        viewCheck, hoopFrame, owned: p => prizeOwned(p, S),
        S, V, A, loadCard, payGame, countLoose, redeem, claimed, doorWorld, doorPos, canWalkIn, prizeSpot, def: ARCADE_DEF, dayKey,
        /** (tests) play a machine through its real controls: the hot's own action */
        use: id => { const rt = V.rt, h = rt && rt.hots.find(x => x.id === id); if (!h) return false; rt.use(h); return true; },
        /** (tests) add loose tickets as if a machine paid them (never coins) */
        addLoose,
        net: netDebug, boardTop, allPrizes, jackpot: mine => jackpot(V.rt, mine), JK, partyToday,
        phoneRow: () => ({ sub: `Card: ${creds(S.credits)} · ${tix(S.tickets + S.loose)}` }),
    },
};
export { ID };
