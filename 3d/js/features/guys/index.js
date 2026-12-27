// ─────────────────────────────────────────────────────────────────────────
//  features/guys — 🫱 I KNOW A GUY (roadmap 107, ci/il-office; the plan: 3d/docs/next/ISRAEL2.md). Favors, Israel's second
//  currency: held by a person, told by a person, never counted on the screen and never coins.
//    rules.js  pure: what happens when she says a name at a door, and when he calls (Node test `guysrules`)
//    data.js   the people, the doors, every line
//  ctx.guys = { on, add(def), has(id), all(), met(id), owe(id), owes(id), standing(id), use(id, door, o) → { ok, line, why },
//               drop(door, io) → what happened | null, helped(id), letDown(id), worst(on), debug }
//  A door of another feature: `const r = await ctx.guys?.drop?.("judge", { name, emoji, person })` asks her whose name she says, and
//  says the answer; r = null → she said nothing; r.ok → open it.
// ─────────────────────────────────────────────────────────────────────────
import { ctx, on, emit, hook } from "../../core/ctx.js";
import { store, saveSoon } from "../../core/save.js";
import { say, choose } from "../../core/dialog.js";
import * as R from "./rules.js";
import { SWITCH, GUYS, DOORS, NOBODY, SAY, VIA, DROP, RING, DONE, ROW, BUBBE } from "./data.js";

{
    const Q = typeof location !== "undefined" ? location.search : "", q = new URLSearchParams(Q).get("guys");
    if (q === "0" || q === "off") SWITCH.on = false;
    else if (ctx.TEST && q == null) SWITCH.on = /[?&]enable=[^&]*\b(guys|misrad)\b/.test(Q);
}
/** t: seconds she has played in Israel (a favor's clock never runs while she's away) · g: a record a person · told: what Bubbe has said. */
export const S = store("guys", { t: 0, g: {}, told: {}, job: null });
const V = { list: GUYS.slice(), worst: false, busy: false, tick: 0, ring: null, force: {} };
const dina = () => !!(ctx.G && ctx.G.mode === "dina") || /^dina/.test(ctx.state || "");
export const live = () => SWITCH.on && !dina();
const pick = a => a[Math.floor(Math.random() * a.length)];
export const guy = id => V.list.find(g => g.id === id) || null;
export const rec = id => { let r = S.g[id]; if (!r || !r.__ok) { r = S.g[id] = R.clean(r); Object.defineProperty(r, "__ok", { value: true }); } return r; };
export const fill = (t, o) => String(t).replace(/\{(\w)\}/g, (m, k) => (o[k] != null ? o[k] : m)).replace(/\{asks\}/g, o.asks || "");
const face = g => ({ emoji: g.emoji, color: g.color });

/** Somebody new who can owe her one: { id, name, does: [doors], asks (what he says when HE calls), feuds?, emoji?, color?, at?, back?() }.
 *  back(): his own way to be paid back (else his calls end at him: ctx.guys.helped(id) when she has done it). */
function add(def) {
    if (!def || !def.id) return false;
    const g = Object.assign({ emoji: "🫱", color: "#6D4C41", feuds: [], at: "", owesLine: ["I owe you one. Say my name and see."], evenLine: ["We're even."], sourLine: ["*looks the other way*"], knows: "", asks: "I need you. Now." }, def);
    g.does = [].concat(def.does || []); g.feuds = [].concat(def.feuds || []);
    const i = V.list.findIndex(x => x.id === g.id); if (i >= 0) V.list[i] = Object.assign({}, V.list[i], g); else V.list.push(g);
    return true;
}
export function met(id) { if (!live() || !guy(id)) return false; const r = rec(id); if (!r.met) { r.met = 1; saveSoon(); emit("guys:met", { id }); } return true; }

/** She did something for him, by hand. → what he says about it. */
export function helped(id) {
    const g = guy(id); if (!g || !live()) return null;
    const how = R.helped(rec(id)); if (V.ring === id) V.ring = null; saveSoon();
    emit("guys:helped", { id, how, name: g.name }); emit("stat", { id: "guysHelped", n: 1 });
    try { if (ctx.react && ctx.react.did) ctx.react.did("guy:" + id, { kind: 1 }, [], "street"); } catch (e) { /* no react */ }
    return { how, line: pick(DONE[how]) };
}
export function letDown(id) { const g = guy(id); if (!g) return; R.letDown(rec(id)); if (V.ring === id) V.ring = null; saveSoon(); emit("guys:sour", { id, name: g.name }); }

/** She says his name at a door. o.keeper { name, feuds }: who sits there (else data.js › DOORS). → { ok, why, line, via } (line: what the one at the door says) */
export function use(id, door, o = {}) {
    const g = guy(id) || (id === NOBODY.id ? NOBODY : null), k = Object.assign({}, DOORS[door], o.keeper || {});
    if (!live()) return { ok: false, why: "off", line: "" };
    const r = guy(id) ? rec(id) : null, x = R.outcome(r, guy(id), door, k, V.list);
    if (r) R.spend(r, x.why, door, S.t);
    saveSoon();
    const name = g ? g.name : String(id), via = x.via ? guy(x.via) : null;
    let line = fill(pick(SAY[x.why]), { g: name, a: /^[AEIOU]/i.test(name) ? "an" : "a", k: k.keeper || "" });
    if (via) line += ` "${fill(pick(VIA), { v: via.name })}"`;
    emit("guys:use", { id, door, ok: x.why === "ok", why: x.why, name });
    if (x.why === "ok") emit("stat", { id: "guysDoors", n: 1 });
    if (x.why === "twice") emit("guys:sour", { id, name });
    return { ok: x.why === "ok", why: x.why, line, via: x.via };
}
/** At a door: whose name does she say? The ones she has met, and always one she never did. io: { name, emoji, color, person, ask, say, choose, keeper }
 *  → null (nothing said) | use()'s answer, already spoken. */
export async function drop(door, io = {}) {
    if (!live()) return null;
    const known = V.list.filter(g => rec(g.id).met);
    known.sort((a, b) => rec(b.id).owes - rec(a.id).owes);                        // (no more than four; the ones who owe her are among them, but not always first)
    const list = known.slice(0, 4).sort((a, b) => (a.name < b.name ? -1 : 1)).concat([NOBODY]);
    const ask = io.choose || choose, tell = io.say || say, who = io.name || (DOORS[door] || {}).keeper || "…", o = { emoji: io.emoji, color: io.color, person: io.person };
    const i = await ask(who, io.ask || DROP.ask, list.map(g => DROP.row(g.name)).concat([DROP.no]), o);
    if (!(i >= 0 && i < list.length)) return null;
    const res = use(list[i].id, door, { keeper: io.keeper });
    await tell(who, res.line, o);
    return Object.assign({ id: list[i].id }, res);
}

// ── he calls ──
function text(g, msg) { try { if (ctx.phone && ctx.phone.text) ctx.phone.text({ from: `${g.emoji} ${g.name}`, emoji: g.emoji, color: g.color, msg, thread: "guy:" + g.id, title: g.name, need: true, dur: 5 }); } catch (e) { /* no phone */ } }
/** His call, now: she answers wherever she is. → "coming" | "later" | "wrong" */
export async function ring(id) {
    const g = guy(id), r = g && rec(id); if (!g || !r.debt || V.busy) return "";
    V.busy = true; V.ring = id;
    try {
        R.rang(r.debt, S.t); saveSoon(); emit("guys:ring", { id, door: r.debt.door });
        const i = await choose(`📞 ${g.name}`, fill(RING.call, { g: g.name, asks: g.asks }), r.debt.later ? [RING.opts[0], RING.opts[2]] : RING.opts, face(g));
        const what = i === 0 || i < 0 ? "coming" : r.debt.later || i === 2 ? "wrong" : "later";
        await say(`📞 ${g.name}`, pick(RING[what]), face(g));
        if (what === "wrong") letDown(id); else { if (what === "later") r.debt.later = 1; else r.debt.coming = 1; try { if (ctx.pins && ctx.pins.ping && g.pin) ctx.pins.ping(g.pin, { from: "guys" }); } catch (e) { /* no pin */ } }
        saveSoon(); emit("guys:answer", { id, what }); return what;
    } finally { V.busy = false; }
}
const inIL = () => !!(ctx.region && ctx.region.id === "il");
const quiet = () => { try { return !!(ctx.il && ctx.il.shabbosIL && ctx.il.shabbosIL()); } catch (e) { return false; } };
const free = () => !ctx.dialogOpen && !ctx.paused && !ctx.skipping && ctx.state === "footRun" && !!(ctx.foot && ctx.foot.active) && ctx.foot.phase === "walk" && !(ctx.law && ctx.law.chasing);
/** Somebody who has a call to make right now ("" = nobody). worst: a feature says this is the worst moment (she's next in line). */
export function waiting(worst = false) { for (const g of V.list) { const r = S.g[g.id]; if (r && r.debt && !(r.debt.nags > 0) && R.due(r.debt, S.t, worst)) return g.id; } return ""; }
function tick(dt) {
    if (!live() || !inIL()) return;
    S.t += dt; if (quiet()) return;                      // (nobody calls on Shabbos)
    for (const g of V.list) {
        const r = S.g[g.id]; if (!r || !r.debt) continue;
        const w = R.due(r.debt, S.t);
        if (w === "call") { if (free() && !V.busy) { ring(g.id).catch(e => console.error("[guys] call", e)); return; } }
        else if (w === "nag") { R.rang(r.debt, S.t); saveSoon(); text(g, fill(pick(RING.nag), { g: g.name })); }
        else if (w === "gaveUp") { text(g, fill(RING.gaveUp, { g: g.name })); letDown(g.id); }
    }
}
// home: Bubbe has heard, and has an opinion (one a trip)
on("town:enter", e => {
    if (!live() || !e || e.town !== "midwood" || inIL()) return;
    const id = Object.keys(BUBBE).find(k => S.g[k] && S.g[k].did && !S.told[k]); if (!id) return;
    S.told[id] = 1; saveSoon();
    setTimeout(() => { try { if (live() && ctx.phone && ctx.phone.text) ctx.phone.text({ from: "Bubbe", emoji: "👵", color: "#8E24AA", msg: BUBBE[id], need: true, dur: 5 }); } catch (err) { /* no phone */ } }, ctx.TEST ? 200 : 14000);
    emit("guys:bubbe", { id });
});

// ── 📞 Contacts: their faces and one sentence each ──
const known = () => V.list.filter(g => S.g[g.id] && S.g[g.id].met);
function render(el) {
    el.textContent = "";
    for (const g of known()) {
        const d = document.createElement("div"), a = document.createElement("span"), t = document.createElement("span"), b = document.createElement("b"), s = document.createElement("small");
        d.className = "lp-row"; a.className = "lp-av"; t.className = "lp-tx"; a.textContent = g.emoji; b.textContent = g.name; s.textContent = fill(ROW[R.standing(S.g[g.id])], { g: g.name }) + (g.at ? ` ${g.at[0].toUpperCase()}${g.at.slice(1)}.` : "");
        t.append(b, s); d.append(a, t); el.append(d);
    }
}
on("boot", () => {
    if (!SWITCH.on) return;
    hook("hud", dt => { if ((V.tick += dt || 1 / 60) < 0.5) return; const d = Math.min(2, V.tick); V.tick = 0; try { tick(d); } catch (e) { console.error("[guys]", e); } });
    try { ctx.phone.add({ kind: "person", id: "guys", order: 30, visible: () => live() && known().length > 0, row: () => ({ icon: "🫱", color: "#8D6E63", title: ROW.title, sub: ROW.sub }), render }); } catch (e) { /* no phone */ }
});

ctx.guys = {
    get on() { return live(); }, add, has: id => !!guy(id), all: () => V.list.slice(), get: guy,
    met, helped, owe: helped, letDown, use, drop, ring, waiting,
    owes: id => live() && !!rec(id).owes, standing: id => R.standing(S.g[id]),
    debug: { S, V, R, DOORS, SAY, tick, reset() { S.g = {}; S.t = 0; S.told = {}; S.job = null; V.ring = null; saveSoon(); } },
};
