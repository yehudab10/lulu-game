// features/weave/links.js — 🧵 THE THREADS: what one story does in another (roadmap 117, round 2; the table: 3d/docs/next/ci-weave.md). Every line here is an optional call: a story that isn't in the
// game, or is switched off, is simply never mentioned, and each of them works without this file. Nothing pays, nothing pops up: it is an ad, a line on a page, a note, a letter a day later.
import { ctx, on } from "../../core/ctx.js";
import { ADS, BLANKET, LOOK, GONE, NOTE } from "./links-data.js";
import { MORE_LOOK, S, R, live, safe, saveSoon, emit, note, evidence, letter, did, herSay } from "./state.js";
import { ad } from "./pages.js";
import { crooked } from "./otherbook.js";

const ping = id => safe(() => (ctx.pins.discover && ctx.pins.discover(id), ctx.pins.ping(id, { from: "weave" }) !== false && !!ctx.pins.get(id)), false);
const T = S.told;
// ── ads ──
const simple = (id, when) => { const a = ADS[id]; ad({ id: "x_" + id, head: a.head, body: a.body, sign: a.sign, when, go: () => a.say + (a.pin && ping(a.pin) ? " It's on your Map." : "") }); };
simple("tunkel", () => ctx.kugel && ctx.kugel.on && !ctx.kugel.knows && !ctx.kugel.end);
simple("swain", () => ctx.hungry && ctx.hungry.on && !ctx.hungry.cur && !ctx.hungry.last);
ad({ id: "x_collar", head: ADS.collar.head, body: ADS.collar.body, get sign() { return ADS.collar.sign(corner() || "somewhere"); }, when: () => !!(ctx.vanish && ctx.vanish.on && ctx.vanish.offer && corner()), go: () => { safe(() => { const c = ctx.vanish.debug.CORNERS[ctx.vanish.debug.S.offer.corner % ctx.vanish.debug.CORNERS.length]; if (Number.isFinite(c.x)) { ctx.pins.add({ id: "weave:collar", name: "Somebody with his collar up", icon: "🧥", cat: "town", town: "midwood", local: [c.x, c.z], sub: "whisper" }); ping("weave:collar"); } }); return ADS.collar.say; } });
const corner = () => safe(() => { const D = ctx.vanish.debug; return D.CORNERS[D.S.offer.corner % D.CORNERS.length].name; }, "");
ad({ id: "x_chin", head: ADS.chin.head, get body() { return ADS.chin.body(S.chin || "somebody"); }, sign: ADS.chin.sign, when: () => !!S.chin, go: () => { S.chin = ""; saveSoon(); return ADS.chin.say; } });

simple("gate", () => !!S.told.gate);
on("nudnik:out", e => { if (live() && e && e.pay > 0 && !S.told.gate) { S.told.gate = 1; saveSoon(); } });
/** Her laptop left with somebody else (features/computer): whatever she had in Books went along. She gets it back, or a lady at a newspaper does. */
on("computer:stolen", () => { if (!live() || S.book || !crooked()) return; S.told.blanket = 1; R.later(S, "blanket", 0.25); R.later(S, "blanketSold", 3); saveSoon(); note("blanket", {}); });
on("computer:found", () => { if (!S.told.blanket) return; delete S.told.blanket; S.later = S.later.filter(x => !/^blanket/.test(x.id)); saveSoon(); herSay(BLANKET.back); });
export const blanket = () => { if (S.told.blanket) letter(BLANKET.from, BLANKET.msg, "🧺", "#6D4C41"); }, blanketSold = () => { const had = S.told.blanket; delete S.told.blanket; saveSoon(); return !!had; };

// ── who has been looking at her ──
MORE_LOOK.push(() => {
    const L = []; if (safe(() => ctx.insure.on && ctx.insure.debug.S.claims.length > 0, false)) L.push(LOOK.glass); if (safe(() => ctx.hungry.on && ctx.hungry.last, null)) L.push(LOOK.dome); if (safe(() => ctx.vanish.on && ctx.vanish.done.length > 0, false)) L.push(LOOK.collar);
    if (safe(() => ctx.kugel.on && ctx.kugel.knows, false)) L.push(LOOK.dishes); if (safe(() => ctx.drlulu.on && ctx.drlulu.faces().length > 2, false)) L.push(LOOK.board); if (S.told.gate) L.push(LOOK.vacuum); if (S.boss) L.push(LOOK.boss(S.boss)); return L;
});

// ── what happened there is known here ──
/** The room she made up, photographed: she sent the picture from somewhere. */
on("vanish:done", () => { if (live()) evidence(NOTE.room, 2); });
on("drlulu:face", e => { if (live() && e && e.v === "awful" && e.name) { S.chin = String(e.name).slice(0, 40); saveSoon(); } });
/** Her hands were in his sleeves, and his sleeves have pockets: she knows something about him now (features/scandal: the paper, the rival, or she keeps it). */
const BOSS = { aba: "gelt", nebech: "plotkin", shtark: "shtark", paving: "feldstein" };
on("bossnap:done", e => { if (!live() || !e) return; S.boss = String(e.sir || e.name || "").slice(0, 40); saveSoon(); if (e.how !== "caught" && BOSS[e.co] && !T["boss:" + e.co]) { T["boss:" + e.co] = 1; safe(() => ctx.scandal.learn(BOSS[e.co], "pockets")); note("pockets", { co: e.co }); } });
/** Nebech and the raid read the same photographs. */
on("insure:paid", e => { if (!live() || !e || !(e.n >= 100)) return; S.paid = (S.paid | 0) + 1; saveSoon(); if (S.paid % 4 === 0) evidence(NOTE.dents(S.paid), 1); });

// ── the ones nobody has seen lately ──
export const missing = () => safe(() => (ctx.gone.on ? ctx.gone.all() : []), []);
const thing = r => { const k = Object.keys(GONE.thing).find(q => String(r.place).includes(q)); return k ? GONE.thing[k] : "a cart"; };
/** A vanished one's page → { name, last, hint | known, tell } */
export function pageOf(id) {
    const r = missing().find(x => x.id === id); if (!r) return null; const P = safe(() => ctx.gone.place(r.place), {}) || {}, met = (r.found | 0) > 0;
    return { r, last: GONE.lastBy[r.by] || GONE.lastBy.other, hint: met ? GONE.known(r.newName || "somebody else") : P.region === "us" ? GONE.hint.us() : GONE.hint.il(thing(r)), tell: met && !r.keep };
}
/** She wrote where they are. They come home, and they know who it was. */
export function tellOn(id) {
    const g = pageOf(id); if (!g || !g.tell) return false; safe(() => ctx.gone.back(id, "told")); R.later(S, "home", 0.4, g.r.name.slice(0, 60)); did("toldOn", { trusted: -2 }, ["kvetchman"]); saveSoon(); note("toldOn", { id }); emit("weave:toldOn", { id, name: g.r.name, by: g.r.by }); return true;
}
export const homeLetter = n => { const h = GONE.home(n); letter(h.from, h.msg, "🧳", "#6D4C41"); };
export const linksDebug = { missing, pageOf, tellOn, corner, ADS, GONE };
