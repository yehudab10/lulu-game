// features/finance/index.js — 💹 THE CAREERS AND THE CROOKED SIDE OF GELT STREET (roadmap 74 D, ci/finance; plan
// 3d/docs/next/ci-finance.md). → ctx.finance.
//   the switch:   data.js › SWITCH (`?finance=0|1`; a test page only with `&enable=…finance…`)
//   the roles:    roles.js (careers role rows registered from here, like features/corporate)
//   the desk:     ONE ✋ "📈 The investment desk" in the room the brokerage stands in — ci/wallst's brokerage when it exists
//                 (`ctx.wallst.room("brokerage")` → its spots), until then the bank lobby's front-right corner (STANDIN):
//                 a code-built desk + two chairs, Mr. Feivish behind it by the hour (shut Shabbos / Yom Tov / at night).
//                 The desk ASKS (golden rule 13): the job row (the licence exam / my job) · 💬 Something else · Not now.
//   the shift:    broker.js (careers' INDOOR.broker): three clients, the order ticket, paid by careers inside CAREER_DAY.
// Nothing here pays except careers' own shift pay. The licence fee is a sink (never refunded).
import { ctx, on, emit } from "../../core/ctx.js";
import { store, saveSoon, wallet } from "../../core/save.js";
import { holyNow, worldNow } from "../storefronts/hours.js";
import { current } from "../interiors/engine.js";
import { S as CS, K as CK, hire, startShift, blocked, why, quit, left, rankName, INDOOR } from "../careers/engine.js";
import { RANKS, SWITCH as CSWITCH } from "../careers/data.js";
import { SWITCH, ID, STANDIN, HOST, L, LICENCE, CLIENTS, NAMES } from "./data.js";
import * as R from "./rules.js";
import BROKER from "./roles.js";
import { BK, serve } from "./broker.js";
import { buildDesk, setAt, STG } from "./stage.js";
import { ensureModels } from "../../models.js";

// ── the switch ──
const Q = typeof location !== "undefined" ? location.search : "";
const QS = new URLSearchParams(Q).get("finance");
if (QS === "1" || QS === "on") SWITCH.on = true;
if (QS === "0" || QS === "off") SWITCH.on = false;
if (ctx.TEST && QS == null) SWITCH.on = /[?&]enable=[^&]*\bfinance\b/.test(Q);
CSWITCH.broker = !!(SWITCH.on && SWITCH.broker);

export const F = { force: {}, log: [], clock: null };
const now = () => (F.clock != null ? F.clock : Date.now());
const log = (ev, d = {}) => { F.log.push(Object.assign({ ev, at: now() }, d)); if (F.log.length > 80) F.log.shift(); };
const SAVE = store(ID, R.blank());
Object.assign(SAVE, R.clean(SAVE));
const dina = () => { const G = ctx.G || {}; return G.mode === "dina" || /^dina/.test(ctx.state || ""); };
const abroad = () => !!(ctx.region && ctx.region.abroad);
/** On for her right now. */
export const live = () => SWITCH.on && ctx.enabled(ID) && !dina() && !abroad();
const careersOn = () => !!(ctx.careers && ctx.careers.on);
const shut = () => (F.force.shut != null ? !!F.force.shut : (() => { try { return !!holyNow(); } catch (e) { return false; } })());
const hourNow = () => { if (F.force.hour != null) return F.force.hour; try { const d = worldNow(); return d && d.getHours ? d.getHours() : 12; } catch (e) { return 12; } };
const open = () => !shut() && hourNow() >= HOST.open[0] && hourNow() < HOST.open[1];

// ── where the desk stands: ci/wallst's brokerage (when it exists), else the stand-in ──
/** The spot map of the desk in room `id` → { desk, her, client, host, door } | null. */
export function spots(id) {
    try {
        const W = ctx.wallst;
        if (W && W.room) { const r = W.room("brokerage"); if (r && r.id === id && r.spots && r.spots.desk) return Object.assign({}, STANDIN, r.spots); }
    } catch (e) { /* */ }
    return id === STANDIN.room ? STANDIN : null;
}
/** The brokerage's room id now. */
export function deskRoom() {
    try { const W = ctx.wallst; if (W && W.room) { const r = W.room("brokerage"); if (r && r.id && r.spots && r.spots.desk) return r.id; } } catch (e) { /* */ }
    return STANDIN.room;
}

on("interior:enter", e => {
    if (!e || !live() || !SWITCH.broker) return;
    const rt = current();
    if (!rt || !rt.hot || e.id !== deskRoom()) return;
    if (ctx.party && ctx.party.active) return;            // (her own business: not in a party game)
    const S = spots(e.id);
    if (!S) return;
    try { buildDesk(rt, S); } catch (err) { console.error("[finance] desk", err); }
    rt.data.finS = S;
    if (open()) placeHost(rt, S);
    rt.hot({ id: "finDesk", x: S.her.x - 0.3, z: S.her.z - 0.5, r: 1.3, label: L.desk, action: r => desk(r) });
    log("room", { id: e.id, open: open() });
});
async function placeHost(rt, S) {
    try { await ensureModels(["npcMan"]); } catch (e) { /* */ }
    if (rt.disposed || rt.byId.finHost) return;
    const rec = rt.person("finHost", "npcMan", { x: S.host.x, z: S.host.z, ry: S.host.ry }, { name: HOST.name, colors: HOST.colors, collide: false, faceLulu: true });
    rec.pose = {};
}
const hostO = rt => ({ person: rt.byId.finHost || null, emoji: "📈", color: "#1B5E20", name: HOST.name });

/** THE DESK (golden rule 13): it asks. */
async function desk(rt) {
    const o = hostO(rt), who = HOST.name;
    if (!open()) { await rt.say("📈 The desk", shut() ? L.deskShut : L.deskNight, { emoji: "📈", color: "#1B5E20" }); return; }
    for (let n = 0; n < 8; n++) {
        const rows = [];
        if (careersOn() && CSWITCH.broker) rows.push(jobRow());
        rows.push({ label: "💬 Something else", run: async () => { await rt.say(who, L.chat[(SAVE.n.chat = ((SAVE.n.chat | 0) + 1)) % L.chat.length], o); saveSoon(); return true; } });
        const rec = CS().roles.broker;
        const greet = rec ? L.greetBroker(rankName("broker", rec)) : L.greet;
        const i = F.force.desk != null ? F.force.desk : await rt.choose(who, greet, rows.map(r => r.label).concat(["Not now"]), o);
        if (F.force.desk != null) F.force.desk = null;
        if (i == null || i < 0 || i >= rows.length) return;
        if (!await rows[i].run(rt, who, o)) return;
    }
}
function jobRow() {
    const rec = CS().roles.broker;
    if (!rec) return { label: BROKER.L.row, run: (rt, who, o) => licence(rt, who, o) };
    return { label: BROKER.L.rowHeld(rankName("broker", rec)), run: (rt, who, o) => myJob(rt, who, o) };
}
/** careers' own refusal, said in one line. */
function rCanJoin() {
    const s = CS(), held = Object.keys(s.roles), p = s.past.broker;
    if (p && p.firedAt && now() - p.firedAt < 7 * 86400000) return "You were let go. The licence board remembers. For a week. Then it forgets. Try then.";
    if (held.length >= 3) return "Three jobs already? When do you sleep? Drop one and come back.";
    return "";
}
/** 📜 THE LICENCE — played: Mr. Feivish plays a mock client across the desk; a well-suited ticket = licensed. */
async function licence(rt, who, o) {
    const fee = LICENCE.fee, dk = R.dayKeyOf(now());
    const i = F.force.exam != null ? 0 : await rt.choose(who, L.needLicence, [L.examRow(fee), "Not now"], o);
    if (i !== 0) return true;
    if (SAVE.tries.licence === dk && !F.force.again) { await rt.say(who, L.examTomorrow, o); return true; }
    const j = rCanJoin();
    if (j) { await rt.say(who, j, o); return true; }
    if (!rt.pay(fee)) { await rt.say(who, L.examBroke(fee), o); return true; }
    SAVE.tries.licence = dk; saveSoon();
    if (!F.force.exam) await rt.say(who, L.examHi, o);
    if (rt.disposed) return false;
    // (the mock client: one of the first-rank clients, seeded by the day — Mr. Feivish's "pretend I'm…")
    const pool = CLIENTS.filter(c => c.min <= 1), c = pool[Math.floor(R.h01(`lic:${dk}`) * pool.length)];
    const S = rt.data.finS || spots(rt.def.id);
    BK.force.pick = F.force.exam || BK.force.pick;
    let q = null;
    try { q = await serve(rt, Object.assign({}, c, { name: `${c.name} (Mr. Feivish's cousin)` }), S, o); } finally { if (F.force.exam) BK.force.pick = null; }
    SAVE.n.exams = (SAVE.n.exams | 0) + 1; saveSoon();
    log("licence", { q });
    if (q !== "well") { if (q) await rt.say(who, L.examFail, o); return false; }
    const rec = hire("broker", "exam");
    if (!rec) { await rt.say(who, "The licence board's computer says no. It says that a lot. Tomorrow?", o); return true; }
    emit("finance:job", { role: "broker", rank: rec.rank, how: "licence" });
    await rt.say(who, L.examPass, o);
    return true;
}
async function myJob(rt, who, o) {
    const rec = CS().roles.broker, sh = CS().shift, nx = RANKS[rec.rank];
    if (sh && sh.role === "broker") return true;
    const status = `${rankName("broker", rec)}. ${nx ? `${Math.max(0, nx.sp - rec.sp)} more points to ${rankName("broker", rec, rec.rank + 1)}.` : "Top of the ladder. Your name's on the door."} Shifts left today: ${left("broker")}.`;
    const i = F.force.my != null ? F.force.my : await rt.choose(who, status, ["▶️ Start my shift", "🎒 Quit the job", "Not now"], o);
    if (F.force.my != null) F.force.my = null;
    if (i === 0) {
        const b = blocked("broker");
        if (b) { await rt.say(who, why(b, "broker") || "Not right now.", o); return true; }
        if (!startShift("broker")) return true;
        emit("finance:shift", { role: "broker", on: true });
        // (Mr. Feivish steps aside: she has the chair)
        const host = rt.byId.finHost;
        if (host) setAt(host, { x: rt.data.finS.host.x, z: rt.data.finS.host.z - 0.9, ry: -Math.PI / 2 }, false);
        await INDOOR.broker(rt, BROKER, Object.assign({ name: who, S: rt.data.finS }, o));
        if (host && !rt.disposed) setAt(host, rt.data.finS.host, false);
        emit("finance:shift", { role: "broker", on: false });
        return false;
    }
    if (i === 1) {
        const j = await rt.choose(who, BROKER.L.quitAsk, [BROKER.L.quitYes, "Not now"], o);
        if (j === 0) { quit("broker"); emit("finance:job", { role: "broker", rank: 0, how: "quit" }); await rt.say(who, BROKER.L.quitSaid, o); return false; }
    }
    return true;
}

// ── the API ──
ctx.finance = {
    get on() { return live(); },
    names: NAMES,
    spots, deskRoom,
    /** her finance jobs: { role: rank } */
    jobs() { const out = {}; const s = CS(); for (const id of ["broker", "trader", "analyst", "fund", "regulator"]) if (s.roles[id]) out[id] = s.roles[id].rank; return out; },
    debug: { F, SAVE, BK, R, STG, desk: () => { const rt = current(); return rt ? desk(rt) : null; } },
};
export default ctx.finance;
