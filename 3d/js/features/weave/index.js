// ─────────────────────────────────────────────────────────────────────────
//  features/weave — 🕸️ THE CONNECTOR (roadmap 117, ci/weave; the owner, 2026-12-24: "look at so far what the other agents are building, and … try to connect everything … maybe a computer will
//  now have more options to do stuff, which would also have more crime stuff and more Fed stuff"). The plan + the list of connections: 3d/docs/next/ci-weave.md.
//    data.js every word · rules.js the numbers, pure · state.js her save
//    everybody.js / pages.js / shmooze.js the three sites on KUKKER (features/computer/kukker.js) · clip.js the attachment, by hand · otherbook.js the second book
//    street.js what follows on a corner: Mr. Presser's cart, the odd ads, the man in the mustache, the walk with the flower · index.js what comes later, who reads her card, the court
//  ctx.weave = { on, jobs, card(), alias(), cold(), hidden(), knock(), claimed(claim), ad(def), debug } · events weave:look / write / bait / paper / flower / book / sent / printed / burned
//  Nothing here pays a coin. Nothing in Dina's mode, abroad (KUKKER's directory works, the corners don't), on Shabbos / Yom Tov. `?weave=0` off.
// ─────────────────────────────────────────────────────────────────────────
import { ctx, on, hook } from "../../core/ctx.js";
import { SWITCH, L, COURT } from "./data.js";
import { S, F, LOG, R, live, holy, safe, oops, roll, pick, note, saveSoon, emit, letter, bureau, evidence, kase, size, herSay, abroad, hunted } from "./state.js";
import { everybodyDebug } from "./everybody.js";
import { ad, pagesDebug } from "./pages.js";
import { printed, shmoozeDebug } from "./shmooze.js";
import { bookDebug, hidden } from "./otherbook.js";
import { clip } from "./clip.js";
import { local, darkDebug, aside } from "./dark.js";
import { streetDebug, X } from "./street.js";
import { homeLetter, lateLetter, claimed, blanket, blanketSold, town, linksDebug } from "./links.js";

// ── later ── a letter a day, never two at once
const DUE = {
    chair: () => letter("Spatz", L.chair.later, "🪑", "#7B5E2A"), couch: v => { if (v === "job") S.told.guard = 1; const c = L.couch.later[v] || L.couch.later.sit; letter(c.from, c.msg, c.from === "Ima" ? "👩" : "🛋️", "#AD1457"); },
    clip: () => bureau(L.flower.clip), tape: v => { bureau(v === "heard" ? L.flower.heard : L.flower.kugel); if (v === "heard") evidence("The word MICROPHONE, on a microphone", 3, true); },
    street: () => { const f = L.flower.street; letter(f.from, f.msg, "🕶️", "#455A64"); }, print: v => { const P = L.printed[v]; if (P) letter("Yenta Kvetchman", P, "📰", "#37474F"); printed(v); }, looked: v => { const [fam, n] = v.split("|"); letter("EVERYBODY", L.lookedMsg(`The ${fam}`, +n || 1), "👥", "#5C6BC0"); },
    local, mail: v => bureau(v ? L.mailbox : L.mailbox0), late: () => lateLetter("late"), lateBack: () => lateLetter("lateBack"), lateOpen: () => lateLetter("lateOpen"), home: v => homeLetter(v), blanket, blanketSold: () => { if (blanketSold()) DUE.print("book"); },
    answer: v => { bureau(L.ask[v] || L.ask.none); if (v === "book") evidence("The other book, attached", 3, true); if (v === "none") evidence("A letter nobody answered", 1); },
};
// ── the Bureau writes for a page (one letter, answered at a computer with the clip) ──
const TH = "Bureau of Beeps";
function asks() {
    const K = kase(); if (!K || S.ask || K.P.stage || K.P.box || S.t - S.asked < R.T.ask.gap || size() < R.T.ask.from) return; const w = safe(() => K.P.items.slice().sort((a, b) => K.E.weigh(K.P, b) - K.E.weigh(K.P, a))[0].what, ""); if (!w) return;
    S.ask = { what: w, t: S.t }; S.asked = S.t; saveSoon(); note("ask", { w }); bureau(L.ask.msg(w)); emit("weave:ask", { phase: "letter" });
}
export function answer(id) {
    const q = S.ask; if (!q) return false; S.ask = null; note("answer", { id }); emit("weave:ask", { phase: "sent", id }); const K = kase();
    // (the page they asked for: they have it now, so it isn't on hers. The recipe: they forget what they asked)
    if (K) safe(() => { const i = K.P.items.find(x => x.what === q.what); if (i && id === "ask") i.w *= 0.4; if (i && id === "kugel") i.w *= 0.75; }); R.later(S, "answer", 0.3, id === "ask" ? "right" : id); saveSoon(); return true;
}
let C = null;
on("boot", () => { safe(() => ctx.phone.add({ kind: "notice", id: "weaveAsk", order: 32, visible: () => live() && !!S.ask, thread: () => TH, row: () => ({ icon: "📎", color: "#546E7A", title: L.ask.title, sub: L.ask.sub }), render(el, api) {
    const pc = safe(() => ctx.computer.isOpen, false); if (!pc) { el.innerHTML = `<p class="lp-note">${L.ask.at}</p>`; return; }
    el.innerHTML = `<button class="btn lp-row" data-wk="1"><span class="lp-tx"><b>${L.ask.do}</b><small>${L.ask.sub}</small></span></button>`; el.firstChild.addEventListener("click", () => { el.innerHTML = ""; if (C) C.stop(); C = clip(el, { ids: ["kugel", "ask", "me"].concat(bookDebug.crooked() ? ["book"] : []), done: id => { C = null; answer(id); api.toast(L.shmooze.sent); api.refresh(); } }); });
} })); safe(() => { for (const c of COURT) ctx.law.addCharge(c); }); safe(() => ctx.fedprison.tag("ANSWERING AN AD")); });

// ── the clock ──
/** "Drive around. A phone will ring by the road.": it does, as soon as nothing else stands there; until then he waits. */
let ringing = false;
async function rings() {
    const h = ctx.hustle; if (ringing || !h || !h.offer || h.job || h.marker || holy()) return; ringing = true; const id = ["uw_package", "uw_tail"][S.n % 2];
    try { const m = await h.offer(id, "marker"); if (m && m.jobId === id) { S.drive = 0; saveSoon(); note("rings", { id }); } } catch (e) { oops("rings", e); } finally { ringing = false; }
}
let acc = 0, keep = 0, calm = 0, day = -1;
export function tick(sec) {
    S.t += sec * F.fast; if (holy() || abroad()) return; const d = Math.floor(S.t / R.DAY); if (day < 0) day = d; else if (d !== day) { day = d; if (R.bookDay(S, roll()) === "found") { S.book = ""; saveSoon(); letter("Ima", L.book.found, "👩", "#E91E63"); emit("weave:book", { where: "found" }); } asks(); }
    town(sec);
    if (S.ask && S.t - S.ask.t > R.T.ask.wait) { S.ask = null; R.later(S, "answer", 0, "none"); }
    if ((calm -= sec * F.fast) > 0 || hunted() || ctx.dialogOpen) return; const x = R.due(S); if (x) { calm = 90; saveSoon(); note("due", { id: x.id, v: x.v }); try { (DUE[x.id] || (() => {}))(x.v); } catch (e) { oops("due " + x.id, e); } }
    if (S.drive && ctx.state === "playing" && ctx.G && ctx.G.mode === "cruise" && !ctx.engaged()) rings();
}
hook("hud", dt => { acc += dt || 0.016; if (acc < 1) return; const s = acc; acc = 0; if (!live() || !/^(footRun|playing|interior)$/.test(ctx.state || "")) return; try { tick(s); } catch (e) { oops("tick", e); } if ((keep += s) > 25) { keep = 0; saveSoon(); } });

// ── she looked them up, and then something happened there ──
on("homes:knock", e => { const r = live() && e && R.looked(S, e.key); if (!r || r.hit || S.told["k:" + e.key]) return; S.told["k:" + e.key] = 1; saveSoon(); setTimeout(() => { if (ctx.state === "footRun" && !ctx.dialogOpen) herSay(pick(L.looked)); }, 1400); });
on("homes:exit", e => {
    if (!live() || !e || e.guest || e.own) return; const r = R.looked(S, e.key); if (!r || r.hit) return; r.hit = 1; saveSoon(); note("hit", { key: e.key, n: r.n }); evidence(`The ${r.fam}, looked up${r.n > 1 ? ` ${r.n} times` : ""}`, R.T.lookW + (e.reported ? 1 : 0)); if (e.reported || e.spotted) R.later(S, "looked", 0.4, `${r.fam}|${r.n}`); emit("weave:burned", { key: e.key, n: r.n });
});
// ── the raid: an address where nobody lives, a book that isn't there ──
/** They go to the mailbox first (or they know about the mailbox): once a raid, whether she had the address before their letter or ran for it after. They write when they would have been at hers. */
function mail() {
    const K = kase(); if (!live() || !K || K.P.stage !== 3 || !S.addr || S.told.mail) return; const ok = R.mailbox(S, roll()); S.told.mail = 1; if (ok) S.told.cactus = 1; else delete S.told.cactus; note("mailbox", { ok }); emit("weave:paper", { kind: "addr", phase: ok ? "worked" : "failed" });
    if (ok) K.P.wait = K.P.t + R.T.addr.wait * K.E.DAY; R.later(S, "mail", ok ? R.T.addr.write : R.T.addr.know, ok ? "ok" : ""); saveSoon();
}
on("weave:paper", e => { if (e && e.kind === "addr" && e.phase === "buy") mail(); });
on("computer:raid", e => {
    if (!live() || !e) return; if (e.stage === "letter") mail();
    else if (e.stage === "taken") { S.later = S.later.filter(x => x.id !== "mail"); delete S.told.mail; delete S.told.cactus; saveSoon(); }
});
/** At her door, after the mailbox: one line more before they ask to come in (computer/raidscene.js). */
const knock = () => (live() && S.told.cactus ? L.cactus : "");
// ── who reads her card ──
/** law/bust.js: one more thing she can do at her window: the tactic (its odds are how straight the card is), or null. */
function card() {
    const c = live() && !holy() ? R.card(S) : null; if (!c) return null; const fill = t => t.replace(/\{n\}/g, c.name).replace(/\{N\}/g, c.name.toUpperCase());
    return { id: "weaveCard", label: L.stop.label(c.name), free: R.passP(c, S.spare), name: c.name, scene: out => { const k = out === "free" ? "ok" : "bad"; return { outcome: out, title: fill(L.stop[k + "Title"]), lines: L.stop[S.spare ? (k === "ok" ? "chinOk" : "chinBad") : k].map(([w, t]) => [w, fill(t)]) }; } };
}
on("law:bust", e => { if (!e || e.tactic !== "weaveCard" || !S.name) return; const ok = e.outcome === "free"; R.shown(S, ok); S.spare = 0; /* (a chin is good for one officer) */ saveSoon(); note("shown", { ok }); emit("weave:paper", { kind: "name", phase: ok ? "passed" : "caught" }); if (!ok) { evidence("Lunch meat with a name on it", 2); safe(() => ctx.law.addWarrant(["A NAME THAT WASN'T HERS"])); } });
/** The Line Office: "it was somebody else", and here is a card that says who. → { p: how much likelier, say } | null; it is used once more. */
function alias() { const c = live() ? R.card(S) : null; if (!c) return null; R.shown(S, true); saveSoon(); emit("weave:paper", { kind: "name", phase: "line" }); return { p: R.T.blame * (0.4 + 0.6 * c.q), say: L.line.replace("{n}", c.name) }; }

ctx.weave = {
    get on() { return live(); },
    /** The odd jobs are found in the Back Pages (computer/gigs.js: no tile of their own). */
    get jobs() { return live() && !abroad() && !holy(); },
    /** Who walks round City Hall at night since the couch (computer/gigs.js: the mayor's screensaver). */
    get guard() { return live() && S.told.guard ? L.guard : ""; },
    /** Mr. Swain, Mr. Grubman or the sleeping boss's helper has heard of another of her stories: a line, once, or "" (dark.js). */
    aside,
    card, alias, cold: () => live() && R.cold(S), knock, claimed, hidden: () => (live() && hidden() ? R.T.book.cut : 0), ad,
    debug: { S, F, LOG, R, L, SWITCH, tick, answer, asks, everybody: everybodyDebug, pages: pagesDebug, shmooze: shmoozeDebug, book: bookDebug, street: streetDebug, links: linksDebug, dark: darkDebug, X, reset() { Object.assign(S, R.blank(S.seed)); LOG.length = 0; } },
};
