// features/weave/links.js — 🧵 THE THREADS: what one story does in another (roadmap 117, round 2; the table: 3d/docs/next/ci-weave.md). Every line here is an optional call: a story that isn't in the
// game, or is switched off, is simply never mentioned, and each of them works without this file. Nothing pays, nothing pops up: it is an ad, a line on a page, a note, a letter a day later.
import { ctx, on } from "../../core/ctx.js";
import { ADS, BLANKET, LOOK, GONE, NOTE, LATE, FORM } from "./links-data.js";
import { MORE_LOOK, S, R, live, safe, saveSoon, emit, note, evidence, letter, did, herSay, kase, size } from "./state.js";
import { ad } from "./pages.js";
import { crooked } from "./otherbook.js";
import { SAW } from "./saw-data.js";

const ping = id => safe(() => (ctx.pins.discover && ctx.pins.discover(id), ctx.pins.ping(id, { from: "weave" }) !== false && !!ctx.pins.get(id)), false);
const T = S.told;
// ── ads ──
const simple = (id, when) => { const a = ADS[id]; ad({ dark: a.dark, id: "x_" + id, head: a.head, body: a.body, sign: a.sign, when, go: () => a.say + (a.pin && ping(a.pin) ? " It's on your Map." : "") }); };
simple("tunkel", () => ctx.kugel && ctx.kugel.on && !ctx.kugel.knows && !ctx.kugel.end);
simple("inch", () => ctx.oneinch && ctx.oneinch.on && (ctx.oneinch.moves | 0) >= 2 && !ctx.oneinch.end);
simple("swain", () => ctx.hungry && ctx.hungry.on && !ctx.hungry.cur && !ctx.hungry.last);
ad({ id: "x_collar", dark: 1, head: ADS.collar.head, body: ADS.collar.body, get sign() { return ADS.collar.sign(corner() || "somewhere"); }, when: () => !!(ctx.vanish && ctx.vanish.on && ctx.vanish.offer && corner()), go: () => { safe(() => { const c = ctx.vanish.debug.CORNERS[ctx.vanish.debug.S.offer.corner % ctx.vanish.debug.CORNERS.length]; if (Number.isFinite(c.x)) { ctx.pins.add({ id: "weave:collar", name: "Somebody with his collar up", icon: "🧥", cat: "town", town: "midwood", local: [c.x, c.z], sub: "whisper" }); ping("weave:collar"); } }); return ADS.collar.say; } });
const corner = () => safe(() => { const D = ctx.vanish.debug; return D.CORNERS[D.S.offer.corner % D.CORNERS.length].name; }, "");
ad({ id: "x_chin", head: ADS.chin.head, get body() { return ADS.chin.body(S.chin || "somebody"); }, sign: ADS.chin.sign, when: () => !!S.chin, go: () => { const v = S.name && !S.spare; S.chin = ""; if (v) S.spare = 1; saveSoon(); return v ? ADS.chin.take : ADS.chin.say; } });

simple("baila", () => !!safe(() => ctx.computer.nudnik && !ctx.computer.nudnik.owned && kase() && size() >= 2, false));
on("weave:write", e => { if (e && e.id === "x_baila") safe(() => ctx.computer.nudnik.heard("backpages")); });
const nud = () => ADS.nudnik[S.nud] || null;
ad({ id: "x_nudnik", get head() { return nud() ? nud()[0] : "A NEIGHBOR"; }, get body() { return nud() ? nud()[1] : ""; }, sign: ADS.nudnik.sign, when: () => !!nud(), go: () => { S.nud = ""; saveSoon(); return ADS.nudnik.say; } });
on("nudnik:out", e => { if (live() && e && e.how === "out" && Array.isArray(ADS.nudnik[e.target])) { S.nud = e.target; T.nudnik = 1; saveSoon(); } });
/** Her laptop left with somebody else (features/computer): whatever she had in Books went along. She gets it back, or a lady at a newspaper does. */
on("computer:stolen", () => { if (!live() || S.book || !crooked()) return; S.told.blanket = 1; R.later(S, "blanket", 0.25); R.later(S, "blanketSold", 3); saveSoon(); note("blanket", {}); });
on("computer:found", () => { if (!S.told.blanket) return; delete S.told.blanket; S.later = S.later.filter(x => !/^blanket/.test(x.id)); saveSoon(); herSay(BLANKET.back); });
export const blanket = () => { if (S.told.blanket) letter(BLANKET.from, BLANKET.msg, "🧺", "#6D4C41"); }, blanketSold = () => { const had = S.told.blanket; delete S.told.blanket; saveSoon(); return !!had; };

// ── who has been looking at her ──
MORE_LOOK.push(() => {
    const L = []; if (safe(() => ctx.insure.on && ctx.insure.debug.S.claims.length > 0, false)) L.push(LOOK.glass); if (safe(() => ctx.hungry.on && ctx.hungry.last, null)) L.push(LOOK.dome); if (safe(() => ctx.vanish.on && ctx.vanish.done.length > 0, false)) L.push(LOOK.collar);
    if (safe(() => ctx.kugel.on && ctx.kugel.knows, false)) L.push(LOOK.dishes); if (safe(() => ctx.drlulu.on && ctx.drlulu.faces().length > 2, false)) L.push(LOOK.board); if (T.nudnik) L.push(LOOK.vacuum); if (safe(() => ctx.oneinch.on && ctx.oneinch.moves >= 2, false)) L.push(LOOK.inch); if (S.boss) L.push(LOOK.boss(S.boss)); return L;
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

// ── the ones who left ── (an auto-reply each; never a notice that somebody is missing)
export const away = () => safe(() => (ctx.gone.on ? ctx.gone.all() : []), []);
const thing = r => { const k = Object.keys(GONE.thing).find(q => String(r.place).includes(q)); return k ? GONE.thing[k] : "a cart"; };
/** A vanished one's page → { name, last, hint | known, tell } */
export function pageOf(id) {
    const r = away().find(x => x.id === id); if (!r) return null; const P = safe(() => ctx.gone.place(r.place), {}) || {}, met = (r.found | 0) > 0;
    return { r, last: GONE.by[r.by] || GONE.by.other, hint: met ? GONE.known(r.newName || "somebody else") : P.region === "us" ? GONE.hint.us() : GONE.hint.il(thing(r)), tell: met && !r.keep };
}
/** She wrote where they are. They come home, and they know who it was. */
export function tellOn(id) {
    const g = pageOf(id); if (!g || !g.tell) return false; safe(() => ctx.gone.back(id, "told")); R.later(S, "home", 0.4, g.r.name.slice(0, 60)); did("toldOn", { trusted: -2 }, ["kvetchman"]); saveSoon(); note("toldOn", { id }); emit("weave:toldOn", { id, name: g.r.name, by: g.r.by }); return true;
}
export const homeLetter = n => { const h = GONE.home(n); letter(h.from, h.msg, "🧳", "#6D4C41"); };
// ── features/latelulu: she's gone, they think ── her page is full of people, the Bureau had cake; and her own computer says who reads it
export const late = () => safe(() => !!(ctx.late && ctx.late.on && ctx.late.gone), false);
/** Lou opened HER page. On her own desk that is a sign-in: once a played day somebody finds it interesting. */
export function lateRead(mine) { if (!late() || !mine || S.t - (S.done.latePage ?? -1e9) < R.DAY) return; S.done.latePage = S.t; saveSoon(); note("latePage", {}); safe(() => ctx.late.noticed(0.5, "her page")); emit("weave:latePage", {}); }
on("late:gone", () => { if (!live()) return; S.ask = null; S.later = S.later.filter(x => !["mail", "answer", "lateBack", "lateOpen"].includes(x.id)); R.later(S, "late", 0.4); saveSoon(); });
on("late:back", () => { if (!live()) return; S.later = S.later.filter(x => x.id !== "late"); delete S.done.latePage; delete T.lou; R.later(S, "lateBack", 0.15); R.later(S, "lateOpen", 0.8); saveSoon(); });
export const lateLetter = k => { if (k === "late" ? !late() : late()) return; if (k === "lateBack") letter(LATE.back.from, LATE.back.msg, "👥", "#5C6BC0"); else letter("Bureau of Beeps", k === "late" ? LATE.bureau : LATE.folder); };
// ── the islands ── what she did in a place nobody else mentions, on somebody's page (saw-data.js)
SAW.forEach(([ev, , is], i) => on(ev, e => { if (!live() || (is && !safe(() => is(e || {}), false))) return; const id = `${ev}:${i}`; if (S.saw[S.saw.length - 1] === id) return; S.saw = R.sawIt(S.saw, id); saveSoon(); }));
export const sawLine = key => { const id = R.sawBy(S.saw, key), r = id && SAW.find(([ev], i) => `${ev}:${i}` === id); return r ? r[1] : ""; };
// ── features/insure: the form ── for the newest claim that waits at window 2
const waits = () => safe(() => (ctx.insure.on && ctx.insure.debug.S.claims.slice(-1)[0]) || null, null), formFor = c => (c && S.form && S.form.id === c.id ? S.form : null);
ad({ id: "x_form", head: FORM.head, get body() { return formFor(waits()) ? FORM.again : FORM.body; }, sign: FORM.sign, opts: FORM.opts, when: () => { const c = waits(), f = formFor(c); return !!c && !(f && f.was >= 0); },
    go: k => { const c = waits(), f = formFor(c); if (!c || !(k >= 0 && k < FORM.opts.length)) return ""; S.form = { id: c.id, k, was: f && f.k !== k ? f.k : -1 }; saveSoon(); emit("weave:form", { id: c.id, n: f ? 2 : 1 }); return S.form.was >= 0 ? FORM.twice : FORM.sent; } });
/** insure/window2.js: the claim c is being opened. → what she says about the form, or "" (it didn't start on the computer) */
export function claimed(c) {
    const f = live() && formFor(c); if (!f) return ""; S.form = null; saveSoon(); note("claimed", f); if (f.was >= 0) { evidence(FORM.note, 1); return FORM.two(FORM.opts[f.was], FORM.opts[f.k]); } return FORM.says[f.k];
}
/** Who Lou Lewis is, in his own words (features/latelulu), or null. */
export const louPage = () => (late() ? safe(() => ctx.late.page(), null) || null : null);
// ── features/missing: what the town makes of it ── its letters go in the one mailbox, its paper is on the Shmooze's site (shmooze.js)
let mt = 0; export function town(sec) { if ((mt -= sec) > 0) return; mt = 20; for (const l of safe(() => ctx.missing.letters(), [])) { const k = "ml:" + l.id; if (!l || !l.id || !l.body || T[k] || /^paper:/.test(l.id)) continue;   /* (the paper is on the Shmooze's own page: not a letter a day as well) */ T[k] = 1; saveSoon(); letter(String(l.from || "Somebody"), String(l.body), "✉️", "#607D8B"); return; } }
export const linksDebug = { town, late, away, pageOf, tellOn, corner, ADS, GONE };
