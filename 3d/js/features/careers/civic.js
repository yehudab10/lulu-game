// features/careers/civic.js — 🌍 THE CIVIC CLIENT (roadmap 64 stage 4; plan §11): one ballot, one count and one mayor per town
// for every player, through the relay's /civic/* (server/civic.mjs). Behind TWO switches: the game's (data.js › CIVIC_NET)
// and the relay's (world.mjs › WORLD.civic: /civic/config answers { off: 1 } while it's off). With either off — or the
// relay unreachable, Dina's mode, a test page without `&civicnet=1` + `mpurl` — every call here answers null and the
// election is HER town's, in her own world, exactly as election.js plays it alone.
// What the relay changes when both are on (nothing here pays or charges: coins only move on her phone, as before):
//   • FILING asks the relay first (one ballot a town a term, first come; you run where you LIVE — a home she owns there, or
//     Midwood, where she lives with her family); the fee is paid after its yes; a fee that didn't go through is withdrawn.
//   • her campaign numbers go up after each round / poster / rally / debate (≤ one write per 10 min; the relay cleans them
//     into the formula's bands) · THE BOOTH lists the other players who filed in that town (their username + slogan)
//   • THE COUNT is the relay's (the same vote.js on both sides: every player sees one result) — the game waits ≤ 25 s
//     for it, then counts at home · another player holding the office: their decree's banner over City Hall's door, the
//     street talking about it, and their policy levers (ctx.policy) for everyone in that town (golden rule 11)
//   • her own office pushes up: the policy paper, the decree of the week, resigning (a scandal's removal too).
import { ctx, on } from "../../core/ctx.js";
import { MP_URL } from "../multiplayer/net.js";
import { SLATE, SLOGANS, DECREES, HER } from "./roles/mayor.js";
import { CIVIC_NET } from "./data.js";
import * as P from "./policy.js";
import { C, pos, on_ } from "./election.js";

const QS = new URLSearchParams(typeof location !== "undefined" ? location.search : "");
if (ctx.TEST) CIVIC_NET.on = QS.get("civicnet") === "1";
const HOME = "midwood";                          // (where Lulu lives: ctx.town's route starts here)
export const NET = { on: false, base: "", cfg: null, probeAt: -1e9, st: {}, me: {}, effortAt: {}, pending: {}, wait: {}, lastW: -1e9, log: [], stats: { reads: 0, writes: 0, fails: 0 } };
const nlog = (ev, d = {}) => { NET.log.push(Object.assign({ ev, t: Math.round(performance.now()) }, d)); if (NET.log.length > 60) NET.log.shift(); };

function base() {
    if (!CIVIC_NET.on) return "";
    if (ctx.TEST && !QS.get("mpurl")) return "";
    if (ctx.G && ctx.G.mode === "dina") return "";
    if (ctx.native && ctx.native.ota && ctx.native.ota.solo) return "";
    return String(MP_URL || "").replace(/^ws/, "http");
}
const who = () => (ctx.player && ctx.player.id && ctx.player.secret ? { pid: ctx.player.id(), sec: ctx.player.secret() } : null);
async function req(path, body) {
    const b = NET.base || base();
    if (!b) throw new Error("off");
    if (body) {                                                     // (the relay takes one write per account per ~0.6 s: space them)
        const wait = NET.lastW + 700 - performance.now();
        NET.lastW = performance.now() + Math.max(0, wait);
        if (wait > 0) await new Promise(r => setTimeout(r, wait));
    }
    const ctl = typeof AbortController !== "undefined" ? new AbortController() : null;
    const tm = setTimeout(() => ctl && ctl.abort(), 8000);
    try {
        const r = await fetch(b + path, body ? { method: "POST", cache: "no-store", headers: { "Content-Type": "application/json" }, body: JSON.stringify(Object.assign({}, who(), body)), signal: ctl && ctl.signal } : { cache: "no-store", signal: ctl && ctl.signal });
        if (body) NET.stats.writes++; else NET.stats.reads++;
        return { st: r.status, j: await r.json().catch(() => null) };
    } finally { clearTimeout(tm); }
}
/** Is the shared ballot up? (once a session, again every 10 min while it's off) */
export async function probe() {
    NET.probeAt = performance.now();
    if (!base() || !who()) { NET.on = false; return false; }
    try {
        const r = await req("/civic/config");
        NET.on = r.st === 200 && !!(r.j && r.j.cfg) && !r.j.off;
        if (NET.on) { NET.base = base(); NET.cfg = r.j.cfg; }
    } catch (e) { NET.on = false; }
    nlog("probe", { on: NET.on });
    return NET.on;
}
/** The shared ballot is in play for `town` (both switches on, the relay answered, a US town she plays in). */
export function live(town) { return !!(NET.on && CIVIC_NET.on && on_() && base() && (!town || SLATE[town])); }

// ── reading a town: GET /civic/state (cached maxAge s) + her own row (POST /civic/me) ──
export async function refresh(town, force = false) {
    if (!town || !SLATE[town]) return null;
    if (!NET.on && CIVIC_NET.on && performance.now() - NET.probeAt > 600000) await probe();
    if (!live(town)) return null;
    const have = NET.st[town], age = have ? (performance.now() - have.at) / 1000 : Infinity;
    if (!force && have && age < Math.min(120, (have.j && have.j.maxAge) || 120)) return have.j;
    try {
        const r = await req(`/civic/state?town=${encodeURIComponent(town)}`);
        if (r.st === 200 && r.j && Number.isFinite(r.j.term)) { NET.st[town] = { at: performance.now(), j: r.j }; nlog("state", { town, term: r.j.term, stage: r.j.stage, cands: (r.j.cands || []).length, mayor: r.j.mayor ? r.j.mayor.name : null }); }
        else if (r.st === 503 || (r.j && r.j.off)) { NET.on = false; nlog("off"); return null; }
        const m = await req("/civic/me", { town });
        if (m.st === 200 && m.j && m.j.ok) NET.me[town] = { at: performance.now(), term: NET.st[town] ? NET.st[town].j.term : null, j: m.j };
    } catch (e) { NET.stats.fails++; }
    return NET.st[town] ? NET.st[town].j : null;
}
const stateOf = town => (live(town) && NET.st[town] ? NET.st[town].j : null);
/** Her public id on the town's ballot this term ("p2"…) — never her player id. */
const myId = town => { const m = NET.me[town]; return m && m.j ? m.j.cand : null; };

/** Where she lives, for the relay's "you run / vote where you live" (it checks the property registry itself first). */
export function residence(town) {
    try { const own = ctx.realestate && ctx.realestate.owned ? ctx.realestate.owned() : []; if ((own || []).some(h => h && h.town === town && !h.seized && !h.lost)) return { kind: "home", town }; } catch (e) { /* */ }
    return town === HOME ? { kind: "room", town } : null;           // (her family's house: her room)
}
/** What her campaign looks like on the relay's side (it cleans every number into the formula's bands). */
function boostOf(b) {
    const c = C(), cr = c.crook && c.crook.term === pos().term ? c.crook : null;
    return { effort: b ? b.effort : {}, rung: b ? b.rung : 0, facts: b ? b.facts : {}, endorse: b ? b.endorse : 0, against: b ? b.against : 0,
        marks: (c.filed && c.filed.marks) || [], moves: cr && !cr.found ? cr.moves : [], exposed: cr ? cr.exposed || "" : "" };
}

// ── writes (each → { ok } | { ok:false, why } | null = "not shared: play it at home") ──
async function post(path, town, body) {
    if (!live(town)) return null;
    try {
        let r = await req(path, Object.assign({ town }, body));
        for (let k = 0; k < 3 && r.st === 429; k++) { await new Promise(ok => setTimeout(ok, 900)); r = await req(path, Object.assign({ town }, body)); }      // (too quick: once more)
        if (r.st === 200 && r.j) { nlog(path.slice(7), { town, ok: !!r.j.ok, why: r.j.why || "" }); return r.j; }
        if (r.st === 503) { NET.on = false; return null; }
        if (r.st === 429) return { ok: false, why: "rate" };
        nlog(path.slice(7), { town, st: r.st });
        return null;                                                 // (403: no username yet — her own town's election)
    } catch (e) { NET.stats.fails++; return null; }
}
/** Filing (before the fee): the relay holds her place on the town's one ballot. */
export async function file(town, slogan, b) {
    await refresh(town);
    const body = { slogan, residence: residence(town), boost: boostOf(b) }, fails = NET.stats.fails; let r = await post("/civic/file", town, body);
    if (!r && NET.stats.fails > fails) { await new Promise(ok => setTimeout(ok, 1200)); r = await post("/civic/file", town, body); }          // (no answer: once more)
    // (she's on this town's ballot already, and her own game never filed her: an answer that got lost. That place is hers, now she pays for it)
    if (r && !r.ok && r.why === "already") { await refresh(town, true); const id = myId(town), s = stateOf(town); if (id && s) r = { ok: true, id, term: s.term }; }
    if (r && r.ok) { NET.me[town] = { at: performance.now(), term: r.term, j: Object.assign({}, (NET.me[town] || {}).j, { ok: true, cand: r.id }) }; refresh(town, true); }
    return r;
}
export async function unfile(town) { const fails = NET.stats.fails, r = await post("/civic/unfile", town, {}); if (r || NET.stats.fails === fails) return r; await new Promise(ok => setTimeout(ok, 1200)); return post("/civic/unfile", town, {}); }
/** Her campaign numbers after a round (≤ one write per 10 min; the newest waits for the next gap). */
export function effort(town, b) {
    if (!live(town) || !myId(town)) return;
    NET.pending[town] = b;
    const gap = (NET.cfg && NET.cfg.effortGapMs) || 10 * 60000, t = performance.now(), last = NET.effortAt[town] || -1e12;
    if (t - last < gap) return;
    NET.effortAt[town] = t;
    const x = NET.pending[town]; NET.pending[town] = null;
    post("/civic/effort", town, { boost: boostOf(x) });
}
setInterval(() => { for (const t of Object.keys(NET.pending)) if (NET.pending[t]) effort(t, NET.pending[t]); }, 60000);
/** Her ballot: her own row ("lulu") is her public id on the relay's ballot. → { ok } | { ok:false, why } | null */
export async function vote(town, cand) {
    await refresh(town);
    const id = cand === HER ? myId(town) : cand;
    if (!id) return null;
    return post("/civic/vote", town, { cand: id, residence: residence(town) });
}
/** The other players on the town's ballot this term (their username + slogan) — the booth lists them after the slate. */
export function others(town, term) {
    const s = stateOf(town), me = myId(town);
    if (!s || s.term !== term) return [];
    return (s.cands || []).filter(x => x.id !== me && /^p\d+$/.test(x.id)).slice(0, 6).map(x => ({ id: x.id, name: String(x.name || "a player").slice(0, 24), short: String(x.name || "player").slice(0, 12), kind: "player", net: true, color: "#6A1B9A", slogan: SLOGANS[x.slogan] || SLOGANS[0] }));
}
/** THE COUNT from the relay, in the game's shape (her public id → "lulu"); null = not in yet (or not shared). */
export function result(town, term) {
    const s = stateOf(town);
    const r = s && s.result && s.result.term === term ? s.result : null;
    if (!r) return null;
    const me = myId(town), map = id => (me && id === me ? HER : id), pct = {};
    for (const [k, v] of Object.entries(r.pct || {})) pct[map(k)] = v;
    const names = {}; for (const [k, v] of Object.entries(r.names || {})) if (k !== me) names[k] = v;
    return { term, town, winner: map(r.winner), pct, order: (r.order || []).map(map), tie: !!r.tie, voters: r.voters | 0, names, fraud: me ? (r.fraud || []).includes(me) : false, net: true };
}
/** election.js asks at the count: the relay's result → use it · "wait" → ask again in a second · null → count at home. */
export function countFrom(town, term) {
    if (!live(town)) return null;
    const r = result(town, term);
    if (r) { delete NET.wait[town + term]; return r; }
    const k = town + term, t = performance.now();
    if (NET.wait[k] == null) NET.wait[k] = t;
    if (t - NET.wait[k] > 25000) { nlog("countLocal", { town, term }); return null; }       // (the relay's slow: her own count)
    if (!NET.wait["r" + k] || t - NET.wait["r" + k] > 5000) { NET.wait["r" + k] = t; refresh(town, true); }
    return "wait";
}
/** Another player holds `town`'s office: { name, inRow } (null: nobody but the NPC, or her). */
export function playerMayor(town) {
    const s = stateOf(town);
    if (!s || !s.mayor) return null;
    const m = NET.me[town];
    if (m && m.j && m.j.mayor) return null;                          // (it's her)
    return s.mayor.paused ? null : { name: String(s.mayor.name || "a player").slice(0, 24), inRow: s.mayor.inRow | 0 };
}
/** That player's decree this week → a DECREES row | null. */
export function decreeOf(town) { const s = stateOf(town); return playerMayor(town) && s.decree ? DECREES.find(d => d.id === s.decree.id) || null : null; }
/** That player's levers (policy.js › derived) — every player in that town plays under them. null = none. */
export function policyOf(town) { const s = stateOf(town); return playerMayor(town) && s.policy ? s.policy : null; }
// her own office, pushed up (the relay checks she's the one holding it)
export const sendPolicy = (town, pol) => post("/civic/policy", town, { budget: P.cleanBudget(pol.budget), levers: P.cleanLevers(pol.levers) });
export const sendDecree = (town, id) => post("/civic/decree", town, { id });
export const resign = town => post("/civic/resign", town, {});
/** A voter of the election the town's mayor won signs the recall (features/scandal/recall.js; the relay checks she voted
 *  in it) → { ok, signers } | { ok, recalled } | { ok:false, why: "voter" | "none" } | null */
export const recall = town => post("/civic/recall", town, {});

// read the town she drives into; once at boot, the probe
on("town:enter", e => { const t = e && e.town; if (t && CIVIC_NET.on) refresh(t); });
on("boot", () => { if (CIVIC_NET.on) setTimeout(() => probe().then(() => { if (ctx.town && ctx.town.active) refresh(ctx.town.id); }), 4000); });

export const civic = {
    get on() { return on_(); },
    get shared() { return NET.on && CIVIC_NET.on; },
    /** The town's mayor now: "lulu" (her) | { player name } | an NPC id. */
    mayorOf(town) {
        const c = C(), p = pos();
        if (on_() && c.office && c.office.town === town && c.office.term === p.term) return "lulu";
        const pm = on_() ? playerMayor(town) : null;
        return pm ? { player: pm.name } : ((SLATE[town] || [])[0] || {}).id || null;
    },
    stage: () => pos().stage,
    result: () => (on_() ? C().result : null),
    decree: town => (on_() && town ? decreeOf(town) : null),
    probe, refresh, NET, live, recall,
};
