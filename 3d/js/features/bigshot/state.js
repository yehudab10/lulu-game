// features/bigshot/state.js — 🕴️ what is saved, and the small questions every file here asks.
import { ctx, emit } from "../../core/ctx.js";
import { store, saveSoon, wallet } from "../../core/save.js";
import * as H from "../../hud.js";
import { SWITCH, PEOPLE, ORDER, CALLED, CARRIES } from "./data.js";
import * as R from "./rules.js";

const Q = typeof location !== "undefined" ? location.search : "";
const QP = new URLSearchParams(Q).get("bigshot");
if (QP === "1" || QP === "on") SWITCH.on = true;
if (QP === "0" || QP === "off") SWITCH.on = false;
if (ctx.TEST && QP == null) SWITCH.on = /[?&]enable=[^&]*\bbigshot\b/.test(Q);

const BLANK = () => ({ v: 1, crew: {}, day: null, played: 0, owed: 0, days: 0, last: "", n: 0, hello: 0, spoons: null, ex: {}, mottel: false, cup2: false, hat: false, fries: 0, visits: 0, rude: 0, bought: 0, grudge: {}, shops: {}, suits: {}, gimpel: "", gmet: 0 });
export const S = store("bigshot", BLANK());
for (const [k, v] of Object.entries(BLANK())) if (S[k] === undefined || (v && typeof v === "object" && (!S[k] || typeof S[k] !== "object"))) S[k] = v;
for (const id of Object.keys(S.crew)) if (!PEOPLE[id] || !S.crew[id] || !Array.isArray(S.crew[id].done)) delete S.crew[id];
export const reset = () => { for (const k of Object.keys(S)) delete S[k]; Object.assign(S, BLANK()); saveSoon(); };

export const FORCE = { holy: null, roll: null, rude: null };            // tests
export const LOG = [];
export const note = (ev, d = {}) => { LOG.push(Object.assign({ ev, t: +(ctx.time || 0).toFixed(1) }, d)); if (LOG.length > 80) LOG.shift(); };
export const roll = () => (FORCE.roll != null ? FORCE.roll : Math.random());
export const pick = a => a[Math.floor(Math.random() * a.length)];
export const fmt = n => Math.round(n).toLocaleString("en-US");
export const dina = () => !!(ctx.G && ctx.G.mode === "dina") || /^dina/.test(ctx.state || "");
export const live = () => SWITCH.on && ctx.enabled("bigshot") && !dina();
export function holy() { if (FORCE.holy != null) return !!FORCE.holy; try { const d = ctx.seasons && ctx.seasons.day && ctx.seasons.day(); return !!(d && (d.shabbos || d.yomtov)); } catch (e) { return false; } }
export const abroad = () => !!(ctx.region && ctx.region.abroad);
export const today = () => (ctx.realestate && ctx.realestate.today ? ctx.realestate.today() : Math.floor((Date.now() - new Date().getTimezoneOffset() * 60000) / 86400000));
export const herPos = () => (ctx.foot && ctx.foot.active && ctx.state === "footRun" && ctx.foot.pos) || null;

export const crew = () => ORDER.filter(id => S.crew[id]);
/** The fourth one's name today. */
export const nameOf = id => (id === "nobody" ? CALLED[Math.floor(R.h01("called" + S.played + (S.last || "")) * CALLED.length)] : PEOPLE[id].short);
export const carries = () => CARRIES[Math.floor(R.h01("carry" + S.played) * CARRIES.length)];
/** Who is with her now: nobody on Shabbos / Yom Tov (they're home); abroad only the one who turns out to have a passport. */
export const along = () => (!live() || holy() ? [] : abroad() ? crew().filter(id => id === "nobody") : crew());
export const opts = (id, person) => ({ emoji: PEOPLE[id].emoji, color: PEOPLE[id].color, person });

export function hire(id) {
    if (!PEOPLE[id] || S.crew[id]) return false;
    const n = R.signOn(id);
    if (!wallet.spend(n)) return false;
    H.toast(`−${fmt(n)} 💰`, "red");
    const was = S.ex[id];
    S.crew[id] = Object.assign(R.blank(S.played), was ? { done: was.filter(x => x !== "sold") } : {});
    delete S.ex[id]; saveSoon(); note("hire", { id, n });
    emit("bigshot:hire", { id, name: PEOPLE[id].short, n: crew().length });
    return true;
}
/** One of them goes. how: "fired" | "unpaid" | "left" */
export function drop(id, how) {
    if (!S.crew[id]) return false;
    S.ex[id] = S.crew[id].done; delete S.crew[id];
    if (id === "berish") S.mottel = false;
    saveSoon(); note("gone", { id, how });
    emit("bigshot:gone", { id, how, name: PEOPLE[id].short });
    return true;
}
export function pay(n) { n = Math.round(n) || 0; if (n <= 0) return true; if (!wallet.spend(n)) return false; H.toast(`−${fmt(n)} 💰`, "red"); return true; }
export function react(kind, marks, who = ["gold"]) { if (!marks) return; try { ctx.react.did("bigshot:" + kind, marks, who); } catch (e) { /* no react */ } }
export { saveSoon, wallet, emit };
