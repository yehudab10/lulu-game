// ─────────────────────────────────────────────────────────────────────────
//  features/gala — 🥂 THE GALA ABOUT HERSELF (roadmap 100, ci/gala; the owner 2026-12-23). A charity evening in Lulu's honor: it costs up
//  to 200,000 and raises about 40. Mrs. Tischler (a clipboard, no sleep) sells it to her by the Avenue M Ballroom's kitchen door; they go in.
//    data.js every word + number · rules.js pure (who's asked, who can't sit with whom, a quiet evening always exists, the bill) ·
//    street.js Mrs. Tischler · hall.js the room · chart.js the seating chart · night.js the evening, act by act · fight.js · ice.js
//    party.js 🎂 a birthday party for her car (party-data.js the words, life.js the car's file)
//    friends.js 👯 her group at a table (d.x.ga, no server change)
//  Only sinks. Nothing in Dina's mode, on Shabbos / Yom Tov. `?gala=0` off; tests: &enable=…gala.
//  ctx.gala = { on, enter(), cur, last, debug } · events gala:open / fight / done { kind, a, b, cause, n, cost, pulled } / car { key, name, end, age } → connect/tales.js
// ─────────────────────────────────────────────────────────────────────────
import { ctx, on, emit, setState } from "../../core/ctx.js";
import { store, saveSoon, wallet } from "../../core/save.js";
import * as H from "../../hud.js";
import { holyNow } from "../storefronts/hours.js";
import { TENANTS } from "../realestate/data.js";
import { SWITCH, ROOM, CAST, TENANT, BLOCK, CAUSES, PAPER, TEXT, PLANNER, L, T, MIMI } from "./data.js";
import * as R from "./rules.js";
import * as Night from "./night.js";
import * as Party from "./party.js";
import { life, nameOf, ageOf, fileOf, owned, facts } from "./life.js";
import { PL, PROOM } from "./party-data.js";
import * as Friends from "./friends.js";
import { street } from "./street.js";

const OFF = /[?&]gala=0/.test(location.search);
export const S = store("gala", { v: 1, day: null, played: 0, n: 0, last: null, owed: 0, mem: {}, cur: null, wait: [], plates: 0, cars: {}, party: null });
for (const [k, d] of [["mem", {}], ["wait", []]]) if (!S[k] || typeof S[k] !== "object") S[k] = d;
export const LOG = [], F = { holy: null };
export const note = (k, d) => { LOG.push(Object.assign({ k }, d)); if (LOG.length > 80) LOG.shift(); };
export const live = () => SWITCH.on && !OFF && ctx.enabled("gala") && !(ctx.G && ctx.G.mode === "dina") && !/^dina/.test(ctx.state || "");
export const holy = () => (F.holy != null ? F.holy : holyNow());
export const played = () => S.played;
const fmt = n => Math.round(n).toLocaleString("en-US"), pick = a => a[Math.floor(Math.random() * a.length)];

// ── who they are ──
/** Her two tenants tonight: real ones (features/landlady) first, else two from the block. */
function tenants() { const L_ = []; try { const h = ctx.landlady && ctx.landlady.debug && ctx.landlady.debug.S.homes; for (const k in h || {}) if (TENANTS[h[k].who] && !TENANTS[h[k].who].only) L_.push(h[k].who); } catch (e) { /* no houses */ } for (const k of [0, 1, 5, 8]) if (L_.length < 2 && !L_.includes(k)) L_.push(k); return L_.slice(0, 2); }
/** Does this one really rent from her? */
const rents = n => { try { return !Friends.FR.guest && Object.values(ctx.landlady.debug.S.homes || {}).some(h => h.who === n); } catch (e) { return false; } };
export function who(id) {
    if (id !== "@1" && id !== "@2") return CAST[id] || CAST.plusone; const n = (Friends.FR.guest ? Friends.FR.guest.plan.ten : S.cur && S.cur.ten ? S.cur.ten : tenants())[id === "@1" ? 0 : 1], Q = TENANTS[n] || TENANTS[0], nm = Q.name.replace(/ \(.*/, "").replace(/^a /, "The "), h = n | 0, W = rents(n) ? TENANT : BLOCK;
    return { name: nm[0].toUpperCase() + nm.slice(1), short: nm, key: Q.key, colors: Object.assign({ Bottom: "#263238", Hair: "#5D4037" }, Q.colors), wear: Q.key === "npcMan" ? [["cap", ["#6D4C41", "#33691E", "#455A64"][h % 3]]] : [["flower", "#F06292"]], hi: W.hi, eat: W.eat, no: W.no };
}
/** Who she really has to do with (they're asked first). */
function known() {
    const k = {}; const up = (id, n) => { k[id] = (k[id] || 0) + n; }; const t = f => { try { return f(); } catch (e) { return 0; } };
    if (t(() => ctx.landlady.debug.S.rival.n > 0)) up("luxenbaum", 0.7); if (t(() => ctx.power.rung >= 2)) { up("marxdani", 0.35); up("ostrow", 0.2); } if (t(() => ctx.highlife && ctx.highlife.debug.S.stmt > 0)) up("zeitlin", 0.6); if (t(() => (ctx.highlife.debug.S.eve || {}).done)) up("bupkis", 0.6);
    if (t(() => { const j = ctx.corp.job(); return j && j.rung >= 2; })) { up("shtark", 0.4); up("gelt", 0.3); up("plotkin", 0.3); } if (t(() => ctx.playershops.mine().length > 0)) up("pinchas", 0.4); if (t(() => (ctx.law.warrants || []).length > 0)) up("ostrow", 0.5); return k;
}
/** This week's paper → a feud with who wrote it. */
function news() { const o = []; try { for (const s of ctx.scandal ? ctx.scandal.stories() : []) if (CAST[s.who] && s.who !== "yenta" && s.who !== "lulu") o.push(["yenta", s.who, "It was in the paper this week. She wrote it. He read it. Twice.", "You came! After Tuesday's front page!", "I'm here to eat, madam. NEAR you, apparently."]); } catch (e) { /* no paper */ } return o.slice(0, 1); }

/** She shook on it: the deposit's gone, the twelve are asked, the hall's ready. plan: { cause, hall, food, band, ice } → the evening */
export function book(plan) {
    const dep = R.deposit(plan); if (!wallet.spend(dep)) return null; H.toast(`−${fmt(dep)} 💰`, "red"); const seed = (Math.random() * 1e9) | 0, heat = (() => { try { return ctx.scandal && ctx.scandal.herHeat ? ctx.scandal.herHeat() : 0; } catch (e) { return 0; } })(), since = S.last ? S.played - S.last.day : 99;
    const E = R.evening(seed, { known: known(), mem: S.mem, news: news(), regrets: R.regretsFor(since, heat) }), M = Object.keys(CAST).filter(k => CAST[k].ice);
    S.cur = Object.assign({}, plan, { seed, dep, ids: E.ids, feuds: E.feuds, likes: E.likes, regrets: E.regrets, soon: since < T.soon, seat: E.ids.map(() => -1), ten: tenants(), melt: M[seed % M.length], greeted: false, started: false }); saveSoon(); note("book", { dep, plan }); emit("gala:book", { cause: plan.cause, dep }); return S.cur;
}
/** 🎂 The same for a car: { car, band, gift } → the party | null (an empty hand). */
export function bookParty(p) { const dep = Math.round(Party.priceOf(p) * T.deposit); if (!wallet.spend(dep)) return null; H.toast(`−${fmt(dep)} 💰`, "red"); S.party = Object.assign({}, p, { dep, seed: (Math.random() * 1e9) | 0 }); saveSoon(); note("bookParty", { dep, p }); emit("gala:book", { car: p.car, dep }); return S.party; }
export function partyDone(r) {
    const c = fileOf(r.car); c.party = { n: ((c.party && c.party.n) | 0) + 1, day: S.played, end: r.end, gift: r.gift }; S.party = null; S.wait.push({ at: S.played + 1, car: true, ima: PL.ima2[r.end], pals: r.end === "left" ? [[PLANNER.short, PL.leftText]] : [] }); saveSoon();
    try { if (ctx.react && ctx.react.did) ctx.react.did("gala:car", { wild: 1, kind: 1 }, ["gold"], "gala"); } catch (e) { /* no react */ } emit("stat", { id: "carParties", n: 1 }); emit("gala:car", { key: r.car, name: nameOf(r.car), end: r.end, age: r.age, gift: r.gift, cost: r.cost }); note("partyDone", r);
}
/** Into the hall. at: where she comes out again (a street door). */
export function enter(at = null, from = "foot") {
    const R0 = S.cur || Friends.FR.guest ? ROOM : PROOM, I = ctx.interiors && ctx.interiors[R0]; if (!I || !live() || !(S.cur || S.party || Friends.FR.guest) || holy()) return false; let door = null; if (at) try { const n = ctx.world.road.nearest(at.x, at.z, ctx.car.s, {}); door = { id: R0, s: n.s, d: n.d, side: Math.sign(n.d) || 1 }; } catch (e) { /* no road here */ }
    if (S.cur && S.cur.started) Object.assign(S.cur, { started: false });          // (the evening broke off — a reload: they're all standing in the lobby again)
    if (ctx.foot && ctx.foot.handoff && ctx.state === "footRun") { ctx.foot.handoff(R0, door); return true; } I.enter({ exit: () => setState("footRun", { resume: "interior" }), door: R0, from }); return true;
}
export function payBill(n, how) { const t = Math.min(wallet.coins, n); if (t > 0) { wallet.spend(t); H.toast(`−${fmt(t)} 💰`, "red"); } if (how === "sink") S.plates++; else S.owed = Math.max(0, (S.owed | 0) + (n - t)); saveSoon(); note("pay", { n, t, how }); return t; }

// ── 🧾 what she still owes Mrs. Tischler goes on THE BILLS (features/highlife); till that statement it's Mrs. Tischler who asks (pay her, or wash the plates) ──
on("boot", () => { try { if (ctx.highlife && ctx.highlife.addBill) ctx.highlife.addBill({ id: "gala", lines: () => (S.owed > 0 ? [["The evening · Mrs. Tischler", S.owed]] : []), rows: () => (S.owed > 0 ? [["The evening · Mrs. Tischler", `${fmt(S.owed)} on the next statement`]] : []), billed() { S.owed = 0; saveSoon(); } }); } catch (e) { console.warn("[gala] bills", e); } });

// ── it's over: what stays ──
const text = (from, emoji, msg, color = "#6A1B9A") => { try { if (ctx.phone && ctx.phone.text) ctx.phone.text({ from: `${emoji} ${from}`, emoji, color, msg, thread: "gala:" + from, title: from, need: true, dur: 4.6 }); } catch (e) { /* no phone */ } note("text", { from, msg }); };
const fill = (t, v) => String(t).replace(/\{(\w+)\}/g, (m, k) => (v[k] != null ? v[k] : m));
export function settle(r) {
    const p = S.cur; if (!p) return; const c = Night.cause(p.cause), sh = id => (id ? who(id).short : ""), v = { A: sh(r.a).toUpperCase(), B: sh(r.b).toUpperCase(), c: c.name, n: r.n }, Pp = PAPER[r.kind] || PAPER.fine;
    // (the tenants' numbers belong to tonight: what's remembered is who they are, never "@1")
    for (const k in r.mem) if (!k.includes("@")) { if (S.mem[k] && Math.sign(S.mem[k]) !== Math.sign(r.mem[k]) && S.mem[k] > 0) delete S.mem[k]; else S.mem[k] = r.mem[k]; }
    const healed = Object.keys(r.mem).find(k => r.mem[k] < 0), made = Object.keys(r.mem).find(k => r.mem[k] > 0); S.n++; S.last = { day: S.played, kind: r.kind, cause: p.cause, n: r.n, cost: r.cost, a: sh(r.a), b: sh(r.b) };
    S.wait.push({ at: S.played + 1, head: fill(Pp.head, v), say: fill(Pp.say, { A: sh(r.a).replace(/^the /, "The "), B: sh(r.b), c: c.name, n: r.n }), kind: r.kind, pals: [healed && [who(healed.split("|")[0]).name, TEXT.healed.a], made && [who(made.split("|")[1]).name, TEXT.made.b]].filter(Boolean), ima: TEXT.ima[r.kind === "left" ? "left" : /spat|brawl/.test(r.kind) ? "fight" : "boring"] }); S.cur = null; saveSoon();
    try { if (ctx.react && ctx.react.did) ctx.react.did("gala:" + r.kind, { brawl: { wild: 2, feared: 1 }, spat: { wild: 1 }, brink: { kind: 1, trusted: 1 }, boring: { trusted: 1 }, fine: { trusted: 1 }, left: { trusted: -1 } }[r.kind] || {}, ["gold"], "gala"); } catch (e) { /* no react */ }
    emit("stat", { id: "galas", n: 1 }); if (r.coat === "more") S.wait[S.wait.length - 1].pals.push([MIMI.short, MIMI.note]); saveSoon(); emit("gala:done", { bought: r.bought | 0, kind: r.kind, a: sh(r.a), b: sh(r.b), cause: c.short, n: r.n, cost: r.cost, pulled: r.pulled | 0, hers: !!r.hers, melt: r.melt ? who(p.melt).name : "" }); note("done", r);
}
/** The next played day: the Shmooze, a guest or two, Ima. */
function morning(w) {
    if (w.kind === "brawl") { try { if (ctx.power && ctx.power.scandal) ctx.power.scandal({ head: w.head, size: 1, src: "gala" }); } catch (e) { /* no paper */ } }
    if (!w.car) text("The Midwood Shmooze", "🗞️", `${w.head}. ${w.say}`, "#37474F"); for (const [n, m] of w.pals || []) text(n, "🥂", m); text("Ima", "🥘", w.ima, "#AD1457"); emit("gala:paper", { kind: w.kind });
}
const today = () => (ctx.realestate && ctx.realestate.today ? ctx.realestate.today() : Math.floor((Date.now() - new Date().getTimezoneOffset() * 60000) / 86400000));
export function newDay(d = today()) { if (S.day === d) return; if (S.day != null) S.played++; S.day = d; if (!holy()) { const due = S.wait.filter(w => w.at <= S.played); S.wait = S.wait.filter(w => w.at > S.played); for (const w of due.slice(-2)) morning(w); } saveSoon(); }
on("run:start", () => { if (live()) newDay(); });
if (typeof setInterval === "function") setInterval(() => { try { if (live() && ctx.G && (ctx.state === "footRun" || ctx.state === "playing")) newDay(); } catch (e) { /* */ } }, 15000);
on("boot", () => { if (SWITCH.on && !OFF) { street(); Friends.wire(ROOM); } });
life(S, () => S.played, live);

ctx.gala = {
    get on() { return live(); }, enter, book, get cur() { return S.cur; }, get party() { return S.party; }, bookParty, car: k => ({ age: ageOf(k), file: Object.assign({}, fileOf(k)) }), get last() { return S.last; },
    debug: { Friends, Party, PG: Party.PG, facts, owned, CAST, S, LOG, F, R, Night, NG: Night.NG, SWITCH, who, known, settle, morning, newDay, L, PLANNER, CAUSES, pick, err: () => Night.NG.err || Party.PG.err, days(n = 1) { for (let i = 0; i < n; i++) newDay((S.day == null ? today() : S.day) + 1); return S.played; } },
};
