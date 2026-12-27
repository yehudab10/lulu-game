// features/heist — 💰 THE BANK JOB WITH FRIENDS (a 🎉 party's 🌍 Free Roam; ci/bankfriends stage 3). Opt-in, cartoon only.
//
//   1. PLAN IT: in the bank's lobby (a room friends share — features/together) ✋ at the vault → "💰 Plan a job with the
//      crew" + a plan (🤫 / 🏎️ / 🚀, the solo plans). That friend is the LEADER; an INVITATION is open for INVITE_S:
//      friends in the lobby see "💰 Join <leader>'s job" at the vault — nobody is dragged in (no warp, no hold).
//      Joining needs your OWN heist rules to allow it (one heist a run, HEIST.cooldownMin minutes between — job.js).
//   2. THE ROLES (by crew size, in join order): 🔓 THE VAULT (the leader: crack it at the vault door) · 🗣️ THE TALKER
//      (distract the teller with a ridiculous story) · 🏎️ THE DRIVER (out to your car and pull up at the kerb) ·
//      👀 THE LOOKOUT (keep watch at the door). Each is one ✋ in the lobby (or the kerb, for the driver).
//   3. THE ALARM: once every role is done (or ROLES_S runs out) — confetti, Bubbe's hearing-aid alarm — the crew is out
//      the door and it's a GETAWAY: each friend's own law (personal in a party) chases them with the plan's heat
//      (law.startChase in a car; a cop on foot if they're still walking); stun nets / spike strips as usual. Friends can
//      pile into one car (as many as it holds: openworld/seats.js) — a passenger shares the driver's fate.
//   4. THE RESULT, per friend, from their own screen: shook them (cop:chase escaped / disguise / talked out) = "ok";
//      law:arrest = "busted" (in a town: the precinct, and out of its front door — features/places). A passenger gets
//      the driver's result.
//   5. THE TAKE: the leader works it out ONCE with the solo formula (the town's base × the plan × bags kept + heat) and
//      asks the party's HOST (`hjo`): a new job id, members only, ≤ MAX_TAKE, each friend ≤ 1 paying job a session →
//      the shares (`hja`, host-only): the take SPLIT among the friends who got away (never multiplied); caught = 0. Every
//      crew member's own heist cooldown + one-a-run are spent (they took part).
// Fair: nobody risks coins they didn't opt into; a leaver never traps the rest (the leader leaving calls it off for
// everyone — their chases stay their own, no pay); strangers are never part of it (only party members, only in the
// shared lobby). Wire (existing relay protocol): the leader's d.x.hj; broadcasts hjin (join) · hjd (a role done) · hjx (my
// result) · hja (host: the shares); reliable hjo (leader → host).
import { ctx, on, emit, hook, addMenuItem } from "../../core/ctx.js";
import { addCoins } from "../../core/driving.js";
import { saveSoon } from "../../core/save.js";
import * as H from "../../hud.js";
import { HEIST, PLANS, JOB } from "./data.js";
import { J, S as JS, blocked } from "./job.js";
import { current } from "../interiors/engine.js";
import { crackByHand } from "./play.js";
import * as ROOM from "./crewroom.js";
import * as WHEEL from "./crewwheel.js";
import { BAGS, CREW as CREWR } from "./playrules.js";
import { seatsIn } from "../openworld/ride.js";
import { setChip, setBeacon, sfx, confetti, stat, inParty, partyFree, inTown, onFoot, luluSays, pick, fmtM, distTo } from "./common.js";

const INVITE_S = ctx.TEST ? 40 : 20;       // an invitation made AT the vault stays open this long (party seconds)
const MEET_S = ctx.TEST ? 240 : 180;       // getting everyone to the bank: after this, whoever's there goes in (or it's off)
const ROLES_S = ctx.TEST ? 120 : 110;       // …and the inside part, before the alarm goes anyway
const DRIVER_R = 32;                       // m from the bank's door: "parked out front" for the crew's driver (the kerb either side)
const RIDE_WAIT = 12;                      // s the driver waits out front for the crew to hop in before the cops come for her
const RESULT_S = 420;                      // a getaway with no result after this long: the job's off for whoever hasn't reported
export const MAX_TAKE = Math.round((Math.max(...Object.values(HEIST.base)) * Math.max(...PLANS.map(p => p.mul)) + HEIST.heatBonus * 5) / 5) * 5;
// the roles by crew size (in join order; the one who started it is first): two friends = the vault + the driver, so the
// getaway is one car — the driver waits out front, the vault hops in
const ORDER = ["vault", "driver", "talker", "lookout"];
export const ROLE = {
    vault: { emoji: "🔓", name: "the vault", task: "Crack the vault: ✋ at it, inside", doing: "cracking the vault", inside: true },
    talker: { emoji: "🗣️", name: "the talker", task: "Distract the teller: ✋ at the window, inside", doing: "distracting the teller", inside: true },
    driver: { emoji: "🏎️", name: "the driver", task: "Park your car right out front", doing: "parking out front", inside: false },
    lookout: { emoji: "👀", name: "the lookout", task: "Keep watch: ✋ by the guard, inside", doing: "keeping watch", inside: true },
};
const STORIES = ["My cousin's goat ate my bank card. The WHOLE card. Do you have a goat form?",
    "I need to open an account for my pet rock. He's very responsible. Never spends anything.",
    "Is it true the vault is haunted? My Bubbe says a ghost withdraws exactly $3 every Tuesday.",
    "Can I pay in kugel? It's a family recipe. It's VERY valuable. Ask anyone in Lakewood."];

const C = { lead: null, mine: null, paid: new Set(), host: { seen: new Set(), n: new Map() }, sent: "", sendT: 0, hereSent: "", hereT: 0, pinged: "" };
// C.lead (I'm the leader): { id, plan, town, ph: "meet" | "inside" | "getaway" | "done", until, open, crew: [uid], roles: {uid: role},
//                            done: {role: 1}, here: {uid: 1}, res: {uid: "ok" | "busted" | "gone"} }
// C.mine (I'm in a crew, leader or not): { leader, id, role, ph, result, chased, gT }

const me = () => (ctx.party ? ctx.party.uid : "");
const now = () => (ctx.party ? ctx.party.clock() : 0);
const members = () => (ctx.party && ctx.party.active ? ctx.party.members() : []);
const fresh = p => !!p && ctx.party.fresh(p, 8000);
const name = u => (u === me() ? "you" : ctx.party ? ctx.party.displayName(u) : "your friend");
const roam = () => inParty() && partyFree() && !!(ctx.openworld && ctx.openworld.partyTowns && ctx.openworld.partyTowns());
const townName = id => { const d = ctx.town && ctx.town.towns && ctx.town.towns[id]; return d ? d.name : id; };
/** Who sits in driver uid's passenger seat (openworld/ride.js, read only) — or null. */
/** Who sits in uid's car, and is there room for another? */
const carOf = uid => { try { const S = seatsIn(uid); return { riders: S.riders, room: S.free.length > 0 }; } catch (e) { return { riders: [], room: false }; } };
const inBank = () => { try { const rt = current(); return !!(rt && rt.def && rt.def.id === "bank"); } catch (e) { return false; } };

/** A crew job someone's leading (as this screen sees it): { leader, a } (a = their d.x.hj) — or null. */
function crewOn() {
    if (C.lead && C.lead.ph !== "done") return { leader: me(), a: pubArr() };
    if (C.mine && C.mine.last) { const p = ctx.party.peer(C.mine.leader), a = p && p.x && p.x.hj; return { leader: C.mine.leader, a: Array.isArray(a) && fresh(p) && a[0] === C.mine.id ? a : C.mine.last }; }          // (the job she's in, also while its line is gone)
    for (const u of members()) {
        if (u === me()) continue;
        const p = ctx.party.peer(u), a = p && p.x && Array.isArray(p.x.hj) ? p.x.hj : null;
        if (a && fresh(p) && a[1] !== "done") return { leader: u, a };
    }
    return null;
}
// ── somebody's line goes (ci/manyhands, slice c) ── The job is never lost with one phone. Who leads is a number (rev): the leader gone for LOST s → the first of the crew who's here takes the last state everybody has
// (rev + 1) and goes on; the old leader, back again, sees the higher number and is a member. MY line gone → I go on from the last state (≤ HOLD s) and say what I did once it's back (again(), below).
const LOST = 5, AWAY = 12, HOLD = 60;
/** Whoever leads this job now, as the snapshots say: whoever is furthest on (a job never goes back a step), then the highest rev, then the earlier in the crew. */
function leaderOf(m, crew) {
    let best = null; for (const u of members()) { const p = u === me() ? null : ctx.party.peer(u), a = u === me() ? (C.lead && C.lead.id === m.id && C.lead.ph !== "done" ? pubArr() : null) : p && fresh(p) && p.x && p.x.hj; if (!Array.isArray(a) || a[0] !== m.id) continue; const i = crew.indexOf(u), r = (a[1] === "getaway" ? 1000 : a[1] === "done" ? 2000 : 0) + (a[13] | 0); if (i >= 0 && (!best || r > best.r || (r === best.r && i < best.i))) best = { u, r, i, a }; }
    return best;
}
/** Is it MY line? Not connected, or nobody of the crew has been heard from and none of them said goodbye. */
const myLine = crew => !ctx.party.connected || crew.every(u => { if (u === me()) return true; const p = ctx.party.peer(u); return !!p && !p.left && !fresh(p); });
function takeOver(m, j, why) {
    const L = C.lead = { id: j.id, plan: j.plan.id, town: j.town, ph: j.ph, until: Math.max(j.until, now() + 20000), open: false, crew: j.crew.slice(), roles: {}, done: {}, here: {}, res: {}, t0: j.t0, opened: j.opened, vaultOpen: j.opened, pressed: j.pressed ? 1 : 0, rev: j.rev + 1, away: {} };
    j.crew.forEach((u, i) => { L.roles[u] = j.roles[i]; if (j.res[i]) L.res[u] = j.res[i]; }); for (const x of j.done) L.done[x] = 1; for (const x of Object.keys(m.did || {})) L.done[x] = 1; if (m.did && m.did.vault) L.opened = true; if (m.result) L.res[me()] = m.result;
    const old = m.leader; m.leader = me(); m.lostT = 0; if (why === "left") gone(L, old, "left"); emit("heist:crew", { phase: "lead", id: L.id, rev: L.rev });
}
/** Out of the crew for good (no share). Her part goes to somebody who's here if it was the vault and it's still shut: nobody else can open it. */
function gone(L, u, how = "gone") {
    if (L.res[u]) return; L.res[u] = how; const role = L.roles[u]; if (L.ph !== "inside") return;
    const next = role === "vault" && !L.opened && (l => l.find(x => L.roles[x] !== "driver") || l[0])(L.crew.filter(x => x !== u && !L.res[x] && members().includes(x)));
    if (next) { L.roles[u] = L.roles[next]; L.roles[next] = "vault"; delete L.done.vault; if (!L.pressed) L.until = Math.max(L.until, now() + 60000); }
    if (L.roles[u]) L.done[L.roles[u]] = 1;
}
/** What the leader hasn't heard from me yet, again (a word can get lost with the line). */
function again(j, m, dt) {
    if (m.leader === me()) return; m.againT = (m.againT || 0) - dt; if (m.againT > 0) return; m.againT = 2; const i = j.crew.indexOf(me());
    if (j.ph === "meet" && j.open && i < 0 && j.crew.length < 4) ctx.party.broadcast("hjin", m.leader, m.id);          // ("I'm in" too: said once while the leader's line was gone, she waited in a crew that never heard of her)
    if (m.did) for (const x of Object.keys(m.did)) if (x === "vault" ? !j.opened && !j.res[i] : j.ph === "inside" && !j.done.includes(x) && j.roles[i] === x) ctx.party.broadcast("hjd", m.leader, m.id, x);
    if (m.result && j.ph === "getaway" && i >= 0 && !["ok", "busted"].includes(j.res[i])) ctx.party.broadcast("hjx", m.leader, m.id, m.result);
}
/** The leader's job, published: [id, ph, plan, town, crew csv, roles csv, done csv, results csv, until (party ms), here csv, open]. */
function pubArr() {
    const L = C.lead;
    if (!L) return null;
    return [L.id, L.ph, L.plan, L.town, L.crew.join(","), L.crew.map(u => L.roles[u] || "").join(","), Object.keys(L.done).join(","),
        L.crew.map(u => L.res[u] || "").join(","), Math.round(L.until), L.crew.map(u => (L.here[u] ? 1 : 0)).join(","), L.open ? 1 : 0, Math.round(L.t0 || 0), L.opened ? 1 : 0, L.rev | 0, L.pressed ? 1 : 0];
}
const parse = a => ({ id: a[0], ph: a[1], plan: PLANS.find(p => p.id === a[2]) || PLANS[1], town: a[3], crew: String(a[4] || "").split(",").filter(Boolean),
    roles: String(a[5] || "").split(","), done: String(a[6] || "").split(",").filter(Boolean), res: String(a[7] || "").split(","), until: +a[8] || 0,
    here: String(a[9] || "").split(",").map(x => x === "1"), open: !!a[10], t0: +a[11] || 0, opened: !!a[12], rev: a[13] | 0, pressed: !!a[14] });
const roleOf = (j, u) => { const i = j.crew.indexOf(u); return i >= 0 ? j.roles[i] || "" : ""; };
const driverOf = j => { const i = j.roles.indexOf("driver"); return i >= 0 ? j.crew[i] : null; };

// ── the vault in a party (bank.js asks): what the ✋ there does ─────────────────────────
/** The vault hotspot's label with friends. */
export function vaultLabel() {
    const on = crewOn();
    if (!on) return "💰 Plan a bank job with your friends";
    const j = parse(on.a);
    if (j.ph === "meet" && j.open && !j.crew.includes(me())) return `💰 Join ${name(on.leader)}'s bank job`;
    if (j.ph === "meet" && on.leader === me()) return j.crew.length > 1 ? "▶ Start the job now" : "💰 Waiting for a friend to join…";
    const my = C.mine && C.mine.role;
    if (j.ph === "inside" && my === "vault" && !j.done.includes("vault")) return "🔓 Crack the vault";
    return "🔒 The vault";
}
/** ✋ at the vault with friends. rt = the bank's Room. */
export async function vaultAct(rt) {
    const on = crewOn();
    if (!on) {
        const why = blocked();
        if (why) { await rt.say("Lulu", why, { emoji: "⏳" }); return; }
        if (!roam()) { await rt.say("Lulu", "Not now — not in the middle of a game.", { emoji: "⏳" }); return; }
        const opts = PLANS.map(p => `${p.emoji} ${p.name} <small>(${p.blurb})</small>`).concat(["😇 Nah"]);
        const i = await rt.choose("Plan a bank job", "Friends in the bank can join you. Nobody has to.", opts, { emoji: "💰", color: "#2E7D32" });
        if (rt.disposed || i < 0 || i >= PLANS.length) return;
        lead(PLANS[i].id, [me()], true);
        return;
    }
    const j = parse(on.a);
    if (j.ph === "meet" && j.open && !j.crew.includes(me())) {
        const why = blocked();
        if (why) { await rt.say("Lulu", why, { emoji: "⏳" }); return; }
        if (j.crew.length >= 4) { await rt.say("Lulu", "Four's a crew. Five's a parade.", { emoji: "🙅‍♀️" }); return; }
        ctx.party.broadcast("hjin", on.leader, j.id);
        C.mine = { leader: on.leader, id: j.id, role: "", ph: "meet", result: "", chased: false, againT: 2 };
        sfx.pop();
        return;
    }
    if (j.ph === "meet" && on.leader === me()) { if (j.crew.length > 1) goInside(); return; }
    if (j.ph === "inside" && C.mine && C.mine.role === "vault" && !j.done.includes("vault")) {
        // (by hand, as she does alone: the dial, then the door; the talker's story and the guard's snore cover for her)
        if (await crackByHand(rt, ctx.town.id)) roleDone("vault");
        return;
    }
    await rt.say("Lulu", "Nice vault. Very… vaulty.", { emoji: "🔒" });
}
/** The other roles' ✋ in the lobby: "talker" at the window, "lookout" by the guard (bank.js adds the hotspots). */
export function roleLabel(role) {
    const m = C.mine, on = crewOn();
    if (!m || !on || m.role !== role) return null;
    const j = parse(on.a);
    if (j.ph !== "inside" || j.done.includes(role)) return null;
    return role === "talker" ? "🗣️ Distract the teller" : role === "lookout" ? "👀 Keep watch" : null;
}
export async function roleAct(rt, role) {
    if (!roleLabel(role)) return;
    if (role === "talker") {
        const T = rt.byId.teller; await rt.say("Lulu", pick(STORIES), { emoji: "🗣️", color: "#E91E63" });
        if (rt.disposed) return;
        await rt.say("The Teller", pick(["…A GOAT form?", "Ma'am. Ma'am. MA'AM.", "Let me get my manager. And a glass of water.", "Is… is the rock here with you?"]), { emoji: "🏦", person: T }); if (rt.disposed) return; if (T) { T.p.act("look", 3); T.p.obj.rotation.y = Math.PI; }
    } else {
        await rt.say("Lulu", pick(["All clear. Unless that's a cop. No — a mailman. All clear.", "👀 Eyes on the street. Nobody move. Except you guys. Move.", "Lookout reporting: one pigeon, suspicious."]), { emoji: "👀" });
    }
    roleDone(role);
    if (role === "talker" && ROOM.CR.p) ROOM.CR.p.desk = 0.8;          // (and her hands go on: crewroom.js)
    if (role === "lookout" && ROOM.CR.p) ROOM.CR.p.mind = 0.8;
}

// ── starting it: from 👯 › Missions (everyone who said yes is in, roles at once) or at the vault ──
/** The bank's town for a job started out on the road: the one she's in, else her home town (the first exit). */
// (ctx.town.home is { town, exitS }, not a name: from the highway the crew was sent to "[object Object]'s bank", and no town was ever the right one. A town without a bank sends them home too.)
function jobTown() { const h = ctx.town && ctx.town.home; return inTown() && ctx.town.spot("bank") ? ctx.town.id : (h && h.town) || "midwood"; }
/** Start a crew job as the LEADER. crew = everyone in it (me first); open = others in the bank can still join (the vault's invitation). */
function lead(planId, crew, open = false) {
    const L = C.lead = { id: 1 + Math.floor(Math.random() * 1e6), plan: planId, town: jobTown(), ph: "meet", until: now() + (open ? INVITE_S : MEET_S) * 1000, open,
        crew: crew.slice(0, 4), roles: {}, done: {}, here: {}, res: {} };
    assign();
    C.mine = { leader: me(), id: L.id, role: L.roles[me()], ph: "meet", result: "", chased: false };
    emit("heist:crew", { phase: "meet", id: L.id, plan: planId, crew: L.crew.slice() });
}
function assign() { const L = C.lead; L.roles = {}; L.crew.forEach((u, i) => { L.roles[u] = ORDER[i] || "lookout"; }); }
/** 👯 › Missions: the bank job started on every participant's screen at once. */
export function fromMission({ members: crew, me: mine, by }) {
    if (!Array.isArray(crew) || crew.length < 2) return;
    if (mine === by) lead("classic", [by].concat(crew.filter(u => u !== by)), false);
    else C.adopt = { leader: by, until: performance.now() + 15000 };      // (the leader's job shows up in its snapshot: memberTick adopts it)
}
function goInside() {
    const L = C.lead;
    if (!L || L.ph !== "meet") return;
    L.crew = L.crew.filter(u => u === me() || members().includes(u));
    if (L.crew.length < 2) { L.ph = "done"; C.mine = null; clearMarks(); sayOff("Nobody's left in your crew."); emit("heist:crew", { phase: "off", id: L.id }); return; }
    assign();
    L.open = false; L.ph = "inside"; L.t0 = now(); L.until = now() + ROLES_S * 1000;
    emit("heist:crew", { phase: "inside", id: L.id, crew: L.crew.slice() });
}
/** Everyone where their part starts: the inside roles in the bank, the driver in a car in the bank's town. */
const allHere = L => L.crew.every(u => L.here[u]);
function leaderTick() {
    const L = C.lead;
    if (!L || (L.ph !== "meet" && myLine(L.crew))) return;          // (my line's gone: I can't tell who is here. The clock is the group's: it goes on when I'm back)
    if (C.mine && L.ph !== "done") { const b = leaderOf(C.mine, L.crew); if (b && b.u !== me()) { C.lead = null; C.mine.leader = b.u; return; } }          // (somebody went on without me)
    const t = now();
    // a crew member gone from the party: off the crew (no share), never holding the rest up
    const A = L.away || (L.away = {});
    for (const u of L.crew) {
        if (u === me()) continue; if (members().includes(u)) { delete A[u]; if (L.res[u] === "gone" && L.ph !== "done") delete L.res[u]; continue; }          // (back again: her share too)
        if (L.res[u]) continue;
        if (L.ph === "meet") { L.crew = L.crew.filter(x => x !== u); assign(); }
        else if (t - (A[u] || (A[u] = t)) > AWAY * 1000) gone(L, u);
    }
    if (L.ph === "meet") {
        if (!L.open && L.crew.length < 2) { L.ph = "done"; C.mine = null; clearMarks(); sayOff("Nobody's left in your crew."); emit("heist:crew", { phase: "off", id: L.id }); return; }
        if (L.open && t >= L.until) { L.open = false; L.until = t + MEET_S * 1000; if (L.crew.length < 2) { L.ph = "done"; C.mine = null; clearMarks(); sayOff("Nobody came along."); return; } }
        if (!L.open && L.crew.length >= 2 && allHere(L)) goInside();
        else if (!L.open && t >= L.until) { if (L.here[me()] && L.crew.some(u => u !== me() && L.here[u])) goInside(); else { L.ph = "done"; C.mine = null; clearMarks(); sayOff("Not everyone made it to the bank."); emit("heist:crew", { phase: "off", id: L.id }); } }
    } else if (L.ph === "inside") {
        const need = L.crew.map(u => L.roles[u]);
        // (the button in the bank: the crew has this long to be done — crewroom.js)
        if (!L.pressed && ROOM.pressedFor() > 0) { L.pressed = 1; L.until = Math.min(L.until, t + CREWR.pressed * 1000); }
        // (the vault's open: the bags go from hand to hand first, never longer than this; playrules.js › BAGS)
        if (L.opened && !L.bagT) L.bagT = t; const bags = L.opened && !L.bagged && ctx.hands && ctx.hands.on && t - L.bagT < BAGS.most * 1000;
        if ((need.every(r => L.done[r]) && !bags) || t >= L.until) { L.vaultOpen = !!L.opened; L.ph = "getaway"; L.until = t + RESULT_S * 1000; emit("heist:crew", { phase: "alarm", id: L.id }); }
    } else if (L.ph === "getaway") {
        const all = L.crew.every(u => L.res[u]);
        if (all || t >= L.until) { for (const u of L.crew) if (!L.res[u]) L.res[u] = "gone"; settle(); }
    }
}
/** The solo formula (the vault never opened: what was in the drawer). */
const takeOf = (town, plan, open) => Math.min(MAX_TAKE, Math.round(((HEIST.base[town] || HEIST.base.lakewood) * plan.mul + HEIST.heatBonus * plan.stars) * (open ? 1 : CREWR.drawer) / 5) * 5);
/** The leader asks the host for the shares. */
function settle() {
    const L = C.lead;
    if (!L || L.ph === "done") return;
    L.ph = "done"; L.settling = true; L.dT = 0;
    const plan = PLANS.find(p => p.id === L.plan) || PLANS[1];
    const take = takeOf(L.town, plan, L.vaultOpen !== false);
    const crew = [me()].concat(L.crew.filter(u => u !== me() && members().includes(u))), res = crew.map(u => (["ok", "busted"].includes(L.res[u]) ? L.res[u] : "gone"));          // (whoever isn't in the group any more has no share; the take is whole)
    L.claim = [L.id, crew, res, take]; ctx.party.sendEvent("hjo", ...L.claim);
    emit("heist:crew", { phase: "settle", id: L.id, take, res });
}

// ── every crew member ────────────────────────────────────────────────────────────────────
function roleDone(role) {
    const m = C.mine;
    if (!m) return;
    (m.did || (m.did = {}))[role] = 1; if (m.leader === me()) { if (C.lead) { C.lead.done[role] = 1; if (role === "vault") C.lead.opened = C.lead.vaultOpen = true; } }
    else ctx.party.broadcast("hjd", m.leader, m.id, role);
    sfx.pop();
    stat("heistCrewRoles", 1);
}
function report(result) {
    const m = C.mine;
    if (!m || m.result) return;
    m.result = result;
    if (m.leader === me()) { if (C.lead) C.lead.res[me()] = result; }
    else ctx.party.broadcast("hjx", m.leader, m.id, result);
    emit("heist:crew", { phase: "result", id: m.id, result });
}
/** Am I where my part starts? (the inside roles: in the bank; the driver: in a car in the bank's town) */
function amHere(j, role) {
    if (!inTown() || ctx.town.id !== j.town) return false;
    return ROLE[role] && ROLE[role].inside ? inBank() : ctx.state === "playing" && !onFoot();
}
function sendHere(j, m, dt) {
    const here = amHere(j, m.role) ? "1" : "0";
    C.hereT -= dt;
    if (here === C.hereSent && C.hereT > 0) return;
    C.hereSent = here; C.hereT = 3;
    if (m.leader === me()) { if (C.lead) { if (here === "1") C.lead.here[me()] = 1; else delete C.lead.here[me()]; } }
    else ctx.party.broadcast("hjh", m.leader, m.id, here === "1" ? 1 : 0);
}
/** Leave the job (❚❚ › Leave the bank job): no penalty beyond what she'd have solo — a chase she's in stays hers. */
export function leaveJob() {
    const m = C.mine;
    if (!m) return false;
    if (m.leader === me()) {
        const L = C.lead;
        const next = L && L.ph === "inside" && L.crew.find(u => u !== me() && !L.res[u] && fresh(ctx.party.peer(u)));
        if (next) { ctx.party.broadcast("hjt", next, L.id); C.lead = null; }          // (the others go on without her)
        else if (L && L.ph !== "getaway") { L.ph = "done"; emit("heist:crew", { phase: "off", id: L.id }); }
        else if (L) { L.res[me()] = L.res[me()] || "left"; }
    } else ctx.party.broadcast("hjl", m.leader, m.id);
    C.mine = null; clearMarks();
    emit("heist:crew", { phase: "left", id: m.id });
    return true;
}
function clearMarks() {
    setChip(null); setBeacon(null); roomLine(null);
    if (C.pinged && ctx.pins && ctx.pins.current === C.pinged && ctx.pins.clear) { try { ctx.pins.clear(); } catch (e) { /* no pins */ } }
    C.pinged = "";
}
/** Light the place to go: the bank on the 📱 Map (the beam + the edge pointer) while she's not in its town; the cone over
 *  the door / the kerb / the driver's car once she's there. */
function markTo(where, j) {
    if (where === "bank" && !(inTown() && ctx.town.id === j.town)) {
        const id = `${j.town}:bank`;
        if (C.pinged !== id && ctx.pins && ctx.pins.ping) { try { if (ctx.pins.ping(id, { from: "heist" })) C.pinged = id; } catch (e) { /* no pins */ } }
        setBeacon(null);
        return;
    }
    if (C.pinged && ctx.pins && ctx.pins.current === C.pinged && ctx.pins.clear) { try { ctx.pins.clear(); } catch (e) { /* */ } }
    C.pinged = "";
    if (where && where.x != null) { setBeacon(where, "#66BB6A"); return; }
    const sp = inTown() && ctx.town.spot("bank");
    if (!sp || inBank()) { setBeacon(null); return; }
    if (where === "kerb") setBeacon({ x: sp.x + sp.nx * 7, y: 0, z: sp.z + sp.nz * 7, lift: 4.5 }, "#66BB6A");
    else setBeacon({ x: sp.x, y: 0, z: sp.z, lift: 5.5 }, "#66BB6A");
}
/** The one line on the objective slot: what we're doing, MY part, my friends' parts, what's next. */
function others(j, fn) { return j.crew.filter(u => u !== me()).map(u => fn(u, roleOf(j, u))).filter(Boolean).join(" "); }
function distOf(u, j) {
    const rc = ctx.party.remoteCar && ctx.party.remoteCar(u);
    const sp = inTown() && ctx.town.id === j.town && ctx.town.spot("bank");
    return rc && rc.shown && sp ? Math.hypot(rc.x - sp.x, rc.z - sp.z) : null;
}
function lineMeet(j, m) {
    const role = ROLE[m.role] || ROLE.lookout, here = j.here[j.crew.indexOf(me())];
    const title = `💰 The bank job: you're ${role.name}`;
    let sub;
    if (!here) sub = !(inTown() && ctx.town.id === j.town) ? `Head to ${townName(j.town)}'s bank.` : role.inside ? "Go into the bank." : "Get in your car and drive to the bank.";
    else {
        const wait = j.crew.filter((u, i) => u !== me() && !j.here[i]);
        sub = wait.length ? `Waiting for ${wait.map(u => { const d = distOf(u, j); return name(u) + (d != null && d > 25 ? ` (${fmtM(d)} away)` : ""); }).join(" and ")}.` : "Everyone's here!";
    }
    return [title, sub];
}
function lineInside(j, m) {
    const role = ROLE[m.role] || ROLE.lookout, done = j.done.includes(m.role);
    const rest = j.crew.filter((u, i) => u !== me() && !j.done.includes(j.roles[i]));
    if (j.opened) return inBank() ? ["💰 The vault's open! Pass the bags", "Take hold anywhere between the vault and the door."] : ["🏎️ It's open! Stay right there", "They're passing the bags out."];
    if (!done) return [`${role.emoji} Your part: ${role.task}`, others(j, (u, r) => ROLE[r] ? `${name(u)} is ${j.done.includes(r) ? "done ✓" : ROLE[r].doing}.` : "")];
    if (rest.length && (!j.done.includes("vault"))) { if (C.wheel) return C.wheel; const three = j.crew.length > 2; return [m.role === "driver" && !inBank() ? (three ? "🏎️ At the wheel: keep it warm, keep it there" : "🏎️ Parked. Now come in and keep them busy!") : m.role === "lookout" && three ? "🚪 Mind the door, or keep them busy" : (three ? "🪙 Keep them busy: the teller, the line, the door" : "🪙 Keep them busy: the teller, the line"), `${rest.map(u => `${name(u)} is ${ROLE[roleOf(j, u)].doing}`).join(". ")}.`]; }
    return [`✓ Your part's done`, rest.length ? `Waiting for ${rest.map(u => `${name(u)} (${ROLE[roleOf(j, u)].doing})`).join(" and ")}.` : "Here comes the alarm…"];
}
function lineGetaway(j, m) {
    const drv = driverOf(j), riding = ctx.openworld && ctx.openworld.riding;
    const chasing = ctx.law && ctx.law.chasing;
    if (riding && riding !== me()) return [`🚗 Riding with ${name(riding)}`, "Hang on! Lose the cops together and you both get a share."];
    if (m.role === "driver") {
        const C1 = carOf(me()), seat = C1.riders.map(u => name(u)).join(" and ");
        const want = j.crew.filter(u => u !== me() && !C1.riders.includes(u) && ROLE[roleOf(j, u)] && ROLE[roleOf(j, u)].inside && !j.res[j.crew.indexOf(u)]);
        if (!m.chased && onFoot()) return ["🏎️ Back to your car!", want.length ? `${want.map(u => name(u)).join(" and ")} ${want.length > 1 ? "are" : "is"} running out too.` : "Quick!"];
        if (C1.room && want.length && !m.chased) return ["🏎️ Wait out front!", `${want.map(u => name(u)).join(" and ")} ${want.length > 1 ? "are" : "is"} running out to your car.`];
        return ["🏎️ Lose the cops!", seat ? `${seat}${C1.riders.length > 1 ? " are" : "'s"} in your car. Shake them and you ${C1.riders.length > 1 ? "all" : "both"} get a share.` : "Shake them and you get your share."];
    }
    if (drv && !chasing) {
        if (carOf(drv).room) return [`🚗 Run out to ${name(drv)}'s car!`, `✋ hop in. ${name(drv)} drives.`];
        return ["🚗 Run to your own car!", `${name(drv)}'s car is full. Lose the cops to get your share.`];
    }
    return ["🚨 Lose the cops!", "Get away clean to get your share."];
}
/** The line, everywhere she can see it: the objective line out in the world; inside the bank (where the street HUD is the
 *  room's), the same two lines under the room's title (the interiors engine's .int-extra slot). */
function line(t1, t2, frac = null, color = "#66BB6A") {
    setChip(t1, t2, frac, color);
    roomLine(t1, t2);
}
function roomLine(t1, t2) {
    let rt = null;
    try { rt = current(); } catch (e) { rt = null; }
    const ex = rt && rt.def && rt.def.id === "bank" && rt.extraEl;
    if (!ex || !t1) { const c = document.querySelector(".heist-chip"); if (c && c.style.visibility) c.style.visibility = ""; }
    if (C.roomEl && (!ex || C.roomEl.parentElement !== ex || !t1)) { C.roomEl.remove(); C.roomEl = null; }
    if (!ex || !t1) return;
    if (!C.roomEl) { C.roomEl = document.createElement("div"); C.roomEl.className = "int-meter heist-room"; ex.appendChild(C.roomEl); }
    const html = `${t1}${t2 ? `<div style="font-weight:600;font-size:.86em;opacity:.92;margin-top:3px">${t2}</div>` : ""}`;
    if (C.roomEl.dataset.h !== html) { C.roomEl.dataset.h = html; C.roomEl.innerHTML = html; }
    { const c = document.querySelector(".heist-chip"); if (c) c.style.visibility = "hidden"; }          // (in the bank the room says it: not twice on one phone)
}
function memberTick(dt) {
    // 👯 › Missions said yes on this screen: take the leader's job once it shows up
    if (!C.mine && C.adopt) {
        if (performance.now() > C.adopt.until) C.adopt = null;
        else {
            const p = ctx.party.peer(C.adopt.leader), a = p && p.x && Array.isArray(p.x.hj) ? p.x.hj : null;
            if (a && fresh(p)) { const j = parse(a); if (j.crew.includes(me())) { C.mine = { leader: C.adopt.leader, id: j.id, role: roleOf(j, me()), ph: j.ph, result: "", chased: false }; C.adopt = null; } }
        }
    }
    const m = C.mine;
    if (!m) { ROOM.tick(null, null, null, dt); WHEEL.end(); return; }
    let a = m.leader === me() ? pubArr() : null;
    if (!a) {
        const b = m.last ? leaderOf(m, parse(m.last).crew) : null, p = ctx.party.peer(m.leader), here = p && members().includes(m.leader) && fresh(p); if (b) m.leader = b.u;
        a = b ? b.a : here && p.x && Array.isArray(p.x.hj) ? p.x.hj : null;
        if (a) m.lostT = 0;
        else {          // the leader's line, or mine: the last state everybody has goes on
            const l = m.last && parse(m.last); m.lostT = (m.lostT || 0) + dt; const meet = !l || l.ph === "meet"; if (meet && m.lostT < 8) return;          // (still gathering, and her line blinks: everybody was thrown out at once, and she went on counting them in)
            if (meet || l.ph === "done" || m.lostT > (myLine(l.crew) ? HOLD : 25)) { off(`${m.leader === me() ? "" : name(m.leader)} called it off`); return; }
            if (m.lostT > LOST && !myLine(l.crew)) { const next = l.crew.find((u, i) => u !== m.leader && !["left", "gone"].includes(l.res[i]) && (u === me() || fresh(ctx.party.peer(u)))); if (next === me()) takeOver(m, l); }
            a = m.leader === me() ? pubArr() : m.last;
        }
    }
    const j = parse(a);
    if (j.id !== m.id) { off(""); return; }
    m.last = a; again(j, m, dt);
    ROOM.tick(inBank() ? current() : null, j, m, dt);
    if (j.ph === "done" && !m.result && m.ph !== "getaway") { off(`${name(m.leader)} called it off`); return; }
    const i = j.crew.indexOf(me());
    if (i < 0 && j.ph !== "meet") { off(""); return; }
    m.role = i >= 0 ? j.roles[i] || "" : "";
    if (j.ph !== m.ph) {
        m.ph = j.ph;
        // (in it together: ask the law for the partnership on MY screen — my own consent; every crew member does the same).
        //  At the ALARM, not before: law's 🔗 PARTNERS tag takes a phone's one objective slot, and inside the bank that slot
        //  is the crew's line — "your part / your friend's part" (ci/crimefix)
        if (j.ph === "getaway" && i >= 0 && !m.partnered && ctx.law && ctx.law.crew && ctx.law.crew.partners) { m.partnered = true; try { ctx.law.crew.partners(j.crew.slice(), CRIME); } catch (e) { console.error("[heist crew] partners", e); } }
        if (j.ph === "getaway") alarm(j, m);
    }
    if (j.ph === "meet" && i >= 0) sendHere(j, m, dt);
    // the driver: pulled up out front = done
    if (j.ph === "inside" && m.role === "driver" && !j.done.includes("driver") && ctx.state === "playing" && !onFoot()) {
        const sp = inTown() && ctx.town.spot("bank");
        // (out front = anywhere along the bank's kerb: the spaces right at the door are usually taken by parked cars)
        if (sp && distTo(sp.x, sp.z) < DRIVER_R && ctx.car.speed < HEIST.arriveV) roleDone("driver");
    }
    // the wheel, while the others are inside (with two she comes in instead)
    C.wheel = j.ph === "inside" && m.role === "driver" && j.crew.length > 2 && j.done.includes("driver") ? WHEEL.tick(j.id, (now() - j.t0) / 1000, inTown() && ctx.town.spot("bank"), dt) : (WHEEL.end(), null);
    if (j.ph === "getaway" && !m.result) {
        m.gT = (m.gT || 0) + dt;
        const riding = ctx.openworld && ctx.openworld.riding;
        const drv = driverOf(j);
        if (riding) {
            // a passenger shares the driver's fate
            const r = riding === me() ? "" : riderResult(riding, j);
            if (r) report(r);
        } else if (!m.chased) {
            // the driver waits out front for the crew to hop in (or RIDE_WAIT s); the others get a moment to reach the car
            // (everybody who ran out of the bank and fits: a big car takes the whole crew)
            const mine = m.role === "driver" ? carOf(me()) : null, late = mine && j.crew.some(u => u !== me() && !mine.riders.includes(u) && ROLE[roleOf(j, u)] && ROLE[roleOf(j, u)].inside && !j.res[j.crew.indexOf(u)]);
            const seat = mine && mine.riders.length && (!mine.room || !late), wantRide = m.role !== "driver" && drv && carOf(drv).room;
            const walking = m.role === "driver" ? onFoot() || ctx.state === "interior" : !!(wantRide && ctx.party.remoteCar && (r => r && r.shown && r.foot)(ctx.party.remoteCar(drv))), wait = walking ? RIDE_WAIT + 18 : RIDE_WAIT;          // (the driver came in to help: she needs a moment to be back at the wheel)
            if (m.role === "driver" ? (seat || m.gT > wait) : (!wantRide || m.gT > wait)) m.chased = crewChase(j, m);
        }
        // shook them (a car chase that ended, or the cop on foot gave up): no chase of any kind for 3 s = got away
        const chasing = !!(ctx.law && (ctx.law.chasing || ctx.law.fugitive)) || !!(ctx.foot && ctx.foot.chasing);
        if (m.chased && !chasing && (ctx.state === "playing" || ctx.state === "footRun")) { m.calmT = (m.calmT || 0) + dt; if (m.calmT > 3) report("ok"); }
        else m.calmT = 0;
        const [t1, t2] = lineGetaway(j, m);
        line(t1, t2, ctx.law && ctx.law.chasing ? ctx.law.searchProgress : null);
        const rc = drv && drv !== me() && !riding && !(ctx.law && ctx.law.chasing) && ctx.party.remoteCar ? ctx.party.remoteCar(drv) : null;
        markTo(rc && rc.shown && !rc.foot ? { x: rc.x, y: 0, z: rc.z, lift: 3.2 } : null, j);
    } else if (j.ph === "inside" && m.role) {
        const [t1, t2] = lineInside(j, m);
        line(t1, t2);
        if (m.role === "driver" && !j.done.includes("driver")) markTo("kerb", j); else setBeacon(null);
    } else if (j.ph === "meet") {
        if (i < 0) line(`💰 ${name(m.leader)}'s bank job`, "You'll get your part when it starts.");
        else { const [t1, t2] = lineMeet(j, m); line(t1, t2); markTo(ROLE[m.role] && !ROLE[m.role].inside ? "bank" : "bank", j); }
    }
}
/**
 * The crew's getaway chase. features/law's 🔗 partners in crime (ctx.law.crew — law/crew.js): each member's screen asked
 * for the partnership when the job went in (partners(crew, "BANK ROBBERY") — see memberTick), so here the crew is ONE
 * wanted level (wanted(stars)): caught together → the same precinct, the same cell, one court. Every coin, charge and
 * verdict stays each player's own. Where law has its one call (ctx.law.partners.crime — ci/partners) that's used instead
 * (on foot too; it reports back with law:crew). No crew from the law (it never formed / a friend left): her own chase, as solo.
 * → started?
 */
const CRIME = "BANK ROBBERY";
function crewChase(j, m) {
    const LC = ctx.law && ctx.law.crew;
    const msg = `🚨 ${"★".repeat(j.plan.stars)} BANK ROBBERY — WITH A CREW!`;
    const PC = ctx.law && ctx.law.partners;
    if (PC && typeof PC.crime === "function") return !!PC.crime({ id: "heist:" + j.id, crew: j.crew.slice(), charge: CRIME, heat: j.plan.stars, msg });
    const inCrew = !!(LC && LC.current && LC.current());
    if (inCrew && (ctx.state === "playing" || (onFoot() && m.gT > 6))) return !!LC.wanted(j.plan.stars, CRIME);
    if (ctx.state === "playing" && !onFoot() && ctx.law && ctx.law.startChase) {
        return !!ctx.law.startChase(HEIST.warrant, { heat: j.plan.stars, msg, charges: [HEIST.warrant] });
    }
    if (onFoot() && m.gT > 6 && ctx.foot && ctx.foot.startChase) {
        const sp = inTown() && ctx.town.spot("bank");
        return !!ctx.foot.startChase(sp ? { x: sp.x + sp.nx * 14, z: sp.z + sp.nz * 14 } : { x: ctx.foot.pos.x + 20, z: ctx.foot.pos.z }, { charges: [HEIST.warrant] });
    }
    return false;
}
/** What the driver I'm riding with got (their hjx / the leader's results) → "ok" | "busted" | "". */
function riderResult(driver, j) {
    const i = j.crew.indexOf(driver);
    if (i >= 0 && j.res[i]) return ["gone", "left"].includes(j.res[i]) ? "" : j.res[i];
    return C.seenRes.get(driver) || "";
}
function alarm(j, m) {
    sfx.bell(10);
    confetti(ctx.car.pos.x, 2.2, ctx.car.pos.z, 30);
    const drv = driverOf(j);
    const next = m.role === "driver" ? "Wait out front for your crew, then lose the cops." : drv && drv !== me() ? `Run out to ${name(drv)}'s car!` : "Out the door and lose the cops!";
    H.banner(`<b>🚨 THE ALARM! (Bubbe's hearing aid)</b><small>${next}</small>`, 3200, { key: "heist:crew", prio: 3 });
    luluSays(pick(JOB.lulu), true);
    // out of the lobby (the soft cut back to the street at the bank's door)
    try { const rt = current(); if (rt && rt.def && rt.def.id === "bank" && !rt.leaving) rt.leave(); } catch (e) { /* */ }
    J.done = true; JS.lastJob = Date.now(); JS.jobs++; saveSoon();         // (she took part: one heist a run + the cooldown)
    stat("heistCrewJobs", 1);
}
function off(why) {
    const m = C.mine;
    C.mine = null;
    clearMarks();
    if (why && m) sayOff(why.charAt(0).toUpperCase() + why.slice(1) + ".");
}
/** "The bank job's off", for four seconds. (The chip goes out by itself unless it's said again every frame, common.js: said once, it stood
 *  for two frames and nobody ever read it. crewTick says it again while offT lasts.) */
function sayOff(why) { C.offWhy = why; C.offT = 4; setChip("💰 The bank job's off", why, null, "#9E9E9E"); }
C.seenRes = new Map();
on("heist:crewroom", e => { const m = C.mine; if (!e || e.ev !== "bags" || !m || m.id !== e.id) return; if (C.lead) C.lead.bagged = 1; else ctx.party.broadcast("hjb", m.leader, m.id); });

// ── the wire ─────────────────────────────────────────────────────────────────────────────
on("party:bc", ({ p, k, a }) => {
    if (!inParty() || !p || !Array.isArray(a)) return;
    const L = C.lead;
    if (k === "hjin" && L && a[0] === me() && a[1] === L.id && L.ph === "meet" && L.open && L.crew.length < 4 && members().includes(p.uid) && !L.crew.includes(p.uid)) { L.crew.push(p.uid); assign(); }
    else if (k === "hjh" && L && a[0] === me() && a[1] === L.id && L.crew.includes(p.uid)) { if (a[2]) L.here[p.uid] = 1; else delete L.here[p.uid]; }
    else if (k === "hjl" && L && a[0] === me() && a[1] === L.id && L.crew.includes(p.uid)) {
        if (L.ph === "meet") { L.crew = L.crew.filter(u => u !== p.uid); delete L.here[p.uid]; assign(); }
        else gone(L, p.uid, "left");
    }
    else if (k === "hjd" && L && a[0] === me() && a[1] === L.id && (a[2] === "vault" ? L.ph === "inside" || L.ph === "getaway" : L.ph === "inside" && L.roles[p.uid] === a[2])) { L.done[a[2]] = 1; if (a[2] === "vault") L.opened = L.vaultOpen = true; }          // (the vault: also a word that came late)
    else if (k === "hjb" && L && a[0] === me() && a[1] === L.id && L.opened && L.crew.includes(p.uid)) L.bagged = 1;
    else if (k === "hjt" && a[0] === me() && C.mine && C.mine.id === a[1] && C.mine.leader === p.uid && C.mine.last) takeOver(C.mine, parse(C.mine.last), "left");
    else if (k === "hjx") {
        if (["ok", "busted"].includes(a[2])) C.seenRes.set(p.uid, a[2]);
        if (L && a[0] === me() && a[1] === L.id && L.crew.includes(p.uid) && !["ok", "busted"].includes(L.res[p.uid]) && ["ok", "busted"].includes(a[2])) L.res[p.uid] = a[2];
    } else if (k === "hja" && p.uid === ctx.party.host) payShare(a);
});
on("cop:chase", e => { if (C.mine && C.mine.ph === "getaway" && e && e.active === false && e.result && !["busted", "arrest", "quit"].includes(e.result)) report("ok"); });
on("law:arrest", () => { if (C.mine && C.mine.ph === "getaway") report("busted"); });
// law's partners-in-crime outcome for HER (ctx.law.partners.crime): the same as her own cop:chase / law:arrest
on("law:crew", e => { const m = C.mine; if (m && e && e.id === "heist:" + m.id && (!e.uid || e.uid === me()) && (e.result === "ok" || e.result === "busted")) report(e.result); });
// the party's host: checks the leader's claim, splits the take among the ones who got away, one paying job a session each
if (ctx.party && ctx.party.onHostEvent) ctx.party.onHostEvent((uid, kind, a) => {
    if (kind !== "hjo" || !Array.isArray(a)) return;
    const [id, crew, res, take] = a, mem = members(), key = id;
    if (C.host.said && C.host.said[0] === id) { ctx.party.broadcast("hja", ...C.host.said); return; }          // (asked again: the word got lost)
    if (C.host.seen.has(key) || !Array.isArray(crew) || !Array.isArray(res) || crew.length < 1 || crew.length > 4 || crew.length !== res.length) return;
    if (crew[0] !== uid || !crew.every(u => typeof u === "string" && mem.includes(u))) return;
    C.host.seen.add(key);
    const t = Math.max(0, Math.min(MAX_TAKE, take | 0));
    const won = crew.filter((u, i) => res[i] === "ok");
    const each = won.length ? Math.floor(t / won.length / 5) * 5 : 0;
    const shares = crew.map((u, i) => {
        if (res[i] !== "ok") return [u, 0, res[i] || "gone"];
        const n = C.host.n.get(u) || 0;
        if (n >= 1) return [u, 0, "cap"];
        C.host.n.set(u, n + 1);
        return [u, each, "ok"];
    });
    const msg = C.host.said = [id, uid, shares];
    ctx.party.broadcast("hja", ...msg);
    payShare(msg);
});
function payShare(a) {
    const [id, leader, shares] = a;
    const key = id;
    if (C.paid.has(key) || !Array.isArray(shares)) return;
    const mine = shares.find(s => Array.isArray(s) && s[0] === me());
    if (!mine) return;
    C.paid.add(key);
    const n = Math.max(0, Math.min(MAX_TAKE, mine[1] | 0)), got = shares.filter(s => s[2] === "ok").length;
    // who got what, in one line: "Riva got away with 60 coins. Moishe was caught."
    const who = shares.filter(s => Array.isArray(s) && s[0] !== me()).map(s => s[2] === "ok" ? `${name(s[0])} got ${s[1] | 0} coins.` : s[2] === "busted" ? `${name(s[0])} was caught.` : s[2] === "cap" ? `The boss shorted ${name(s[0])} — "you had your cut today."` : `${name(s[0])} left.`).join(" ");
    if (n > 0) {
        addCoins(n, "heist:crew");
        if (ctx.law && ctx.law.addWarrant) ctx.law.addWarrant([HEIST.warrant]);
        sfx.yay();
        H.banner(`<b>💰 You got away! +${n} coins</b><small>${who || "The whole take is yours."} The bank job goes on your record.</small>`, 4200, { key: "heist:crew", prio: 3 });
        stat("heistCrewClean", 1);
    } else H.banner(`<b>💰 ${mine[2] === "busted" ? "Caught — no share this time" : mine[2] === "cap" ? "The boss shorts you: “You had your cut today, kid.”" : "The bank job's over"}</b><small>${who || (got ? `${got} of the crew got away.` : "Nobody got away with it.")}</small>`, 3600, { key: "heist:crew", prio: 2 });
    emit("heist:crewPaid", { id, leader, pay: n, got });
    if (C.mine && C.mine.id === id) { C.mine = null; setChip(null); setBeacon(null); }
    if (C.lead && C.lead.id === id) C.lead = null;
}

// ── per frame: publish (the leader), tick ────────────────────────────────────────────────
function publish(dt) {
    C.sendT -= dt;
    if (C.sendT > 0) return;
    C.sendT = 0.15;
    const a = C.lead && inParty() ? pubArr() : null;
    const k = a ? a.join("|") : "";
    if (k !== C.sent) { C.sent = k; ctx.party.setX("hj", a); }
}
/** The group fell apart while she was getting away with it (everybody else is gone): what's in the bag is hers, once she's shaken them. Before the alarm: it's off. */
function alone(dt) {
    const m = C.mine; C.lead = null; if (!m) return; const j = m.last && parse(m.last); if (!j || j.ph !== "getaway" || m.result === "busted" || !m.chased) { off(""); return; }
    const chasing = !!(ctx.law && (ctx.law.chasing || ctx.law.fugitive)) || !!(ctx.foot && ctx.foot.chasing); m.calmT = chasing ? 0 : (m.calmT || 0) + dt; if (m.result !== "ok" && m.calmT < 3) { line("🚨 Lose the cops!", "It's only you now. The bag's still with you."); return; }
    // (split by who was still in it when she last heard: a group she walks out of pays her share, never everybody's)
    const n = j.crew.filter((u, i) => u === me() || !["gone", "left", "busted"].includes(j.res[i])).length || 1; payShare([j.id, me(), [[me(), Math.floor(takeOf(j.town, j.plan, j.opened) / n / 5) * 5, "ok"]]]);
}
export function crewTick(dt) {
    if (!inParty()) { alone(dt); C.adopt = null; return; }
    try {
        leaderTick(); memberTick(dt); publish(dt);
        if (C.offT > 0 && !C.mine) { C.offT -= dt; if (C.offT <= 0) setChip(null); else setChip("💰 The bank job's off", C.offWhy, null, "#9E9E9E"); }
        // (a job called off before the getaway: publish "done" a few seconds so every screen sees it, then forget it)
        if (C.lead && C.lead.ph === "done" && !C.lead.settling) { C.lead.dT = (C.lead.dT || 0) + dt; if (C.lead.dT > 5) C.lead = null; }
        if (C.lead && C.lead.settling && ctx.party.connected) { const L = C.lead; L.dT += dt; if (L.dT > 4) { L.dT = 0; L.asked = (L.asked | 0) + 1; if (L.asked > 6) C.lead = null; else ctx.party.sendEvent("hjo", ...L.claim); } }          // (no answer from the host: ask again)
    } catch (e) { console.error("[heist crew]", e); }
}
// ❚❚ › Leave the bank job — any time, no penalty beyond what she'd have solo (a chase she's already in stays hers)
addMenuItem("pause", { id: "heistLeave", order: 86, cls: "alt", label: "💰 Leave the bank job", visible: () => !!C.mine && C.mine.ph !== "done" && !C.mine.result,
    action: () => { leaveJob(); } });
hook("hud", dt => { if (!ctx.paused) crewTick(dt); });
// (inside the bank the HUD hook runs too — interiors have hud: true)
on("party:status", e => { if (e && e.want === false) { C.sent = ""; ctx.party.setX("hj", null); C.lead = null; if (!(C.mine && C.mine.ph === "getaway")) C.mine = null; C.host.said = null; C.host.seen.clear(); C.host.n.clear(); } });
export const crewDebug = {
    room: ROOM.roomDebug, wheel: WHEEL.wheelDebug, C, MAX_TAKE, takeOf: (town, id, open) => takeOf(town, PLANS.find(p => p.id === id), open), ROLE, launch: () => goInside(), lead: id => lead(id || "classic", [me()], true), fromMission, leave: () => leaveJob(),
    line: () => { const m = C.mine, on = crewOn(); if (!m || !on) return null; const j = parse(on.a); return j.ph === "meet" ? lineMeet(j, m) : j.ph === "inside" ? lineInside(j, m) : j.ph === "getaway" ? lineGetaway(j, m) : null; },
    done: role => roleDone(role), result: r => report(r), settle: () => settle(),
    get on() { const o = crewOn(); return o ? Object.assign({ leader: o.leader }, parse(o.a)) : null; },
};
