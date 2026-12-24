// features/missing/quiet.js — 🕴️ THE BUREAU OF WHEREABOUTS LOOKS INTO IT, AND NOBODY TELLS HER. A customer who eats nothing, a plumber with clean hands, an empty store with something on
// the wall: a cork board with string on it, and her own picture, a little nearer the middle every day. She climbs in, hangs the string on somebody else, climbs out before the bathroom door
// opens. Or talks to them: half of it, the wrong way, somebody's address, somebody home for a day, or "I found him". And SOLVING IT: four small things that say where they really are.
import { on, hook, css } from "../../core/ctx.js";
import { say, choose } from "../../core/dialog.js";
import * as H from "../../hud.js";
import { Kit } from "../decor/props.js";
import { B, K, TUNE } from "./data.js";
import { ctx, emit, wallet, saveSoon, R, S, L, F, fill, note, oops, live, out, inTown, me, free, dist, at, next, bubble, roll, shared, town, who as who_ } from "./state.js";
import { Somebody, HOOK } from "./street.js";
import { DAY } from "./index.js";
import { clean } from "../gone/rules.js";

export const Z = { folk: {}, busy: false, board: null, sayT: 5, err: "" };
const near_ = () => town() >= R.Q.from, q = () => (S.q && S.q.st === 1 ? S.q : null), known = () => !!(S.q && S.q.saw && S.q.saw.known), open = () => near_() && out();
const rowOf = f => { try { return ctx.gone && ctx.gone.get ? ctx.gone.get(f.id) : null; } catch (e) { return null; } };
/** Somebody she has really met where they are: she can say where, send a ticket, or "find" them. */
const met = () => R.open(S).find(f => { const g = rowOf(f); return g && g.found && !g.keep; }) || null;
const fin = (how, talk, lulu, f, news) => { R.qEnd(S, how, talk, lulu); if (news) S.news = { how: news, of: f, d: S.day }; R.settle(S, false); S.ends.push("q:" + how); saveSoon(); note("bureau", { how }); emit("missing:bureau", { how }); };

DAY.push(() => { if (!live()) return; if (S.home && S.day > S.home.d) { S.home = null; } const w = R.qDay(S); if (w && S.q) S.q.say = w; });

// ── who stands there ──
/** The pastry with no bite in it, on its little plate; the wrench that has never met a pipe. */
const holds = (build, x, y, z) => p => { const k = new Kit(); build(k); const m = k.build("Missing_held"); m.position.set(x, y, z); p.obj.add(m); };
const HOLD = { quill: holds(k => { k.cyl(0.15, 0.11, 0.02, "#FFFFFF", 0, 0, 0, {}, 16); k.torus(0.062, 0.035, "#D8953F", 0, 0.045, 0, { rx: Math.PI / 2 }, Math.PI * 1.25, 12); }, 0.02, 1.0, 0.42), stroh: holds(k => { k.box(0.045, 0.34, 0.03, "#CFD8DC", 0, 0, 0); k.torus(0.06, 0.02, "#ECEFF1", 0, 0.21, 0, {}, Math.PI * 1.5, 12); }, 0.3, 0.98, 0.28) };
const plumber = () => { try { const h = ctx.town.spot("luluHome"), d = h.door || h, nx = h.nx || 0, nz = h.nz || 0; return { x: d.x + nx * 5 - nz * 3, z: d.z + nz * 5 + nx * 3, h: Math.atan2(nx, nz) + 0.6 }; } catch (e) { return null; } };
const FOLK = { quill: { on: () => open(), who: B.quill, place: () => at(B.at.eat) }, stroh: { on: () => open(), who: B.stroh, place: plumber }, home: { on: () => out() && !!S.home, who: null, place: () => at(B.at.home) } };
const whoHome = (f = S.home) => { return { name: f.name, emoji: f.lady ? "🙋‍♀️" : "🙋‍♂️", color: "#00897B", key: f.key || (f.lady ? "npcWoman" : "npcMan"), colors: f.colors && Object.keys(f.colors).length ? f.colors : null }; };
function stand() {
    const m = inTown() ? me() : null; tellFriends(); if (m && open() && R.qOpen(S, town())) { saveSoon(); note("bureau", { how: "open" }); emit("missing:bureau", { how: "open" }); } for (const id in FOLK) { const d = FOLK[id], a = Z.folk[id], w = a ? a.pos || a.place() : null; if (a && (!m || (!d.on() && dist(m, w) > 22) || dist(m, w) > TUNE.far + 12) && !Z.busy) { a.down(); delete Z.folk[id]; } else if (!a && m && d.on()) { const p = d.place(); if (p && dist(m, p) < TUNE.far) Z.folk[id] = new Somebody(d.who || whoHome(id === "guest" ? NOTE.guest : S.home), () => p, { turn: id === "home" || id === "guest", built: HOLD[id] }); } if (Z.folk[id]) Z.folk[id].up(); }
}
export function clear() { for (const id in Z.folk) { Z.folk[id].down(); delete Z.folk[id]; } shut(""); }
const talker = (id, name) => { const w = FOLK[id].who || whoHome(), a = Z.folk[id], o = { emoji: w.emoji, color: w.color, person: a && a.p }; const n = name || (known() ? w.real || w.name : w.name); return { say: (t, f, x) => say(n, fill(t, f, "", x), o), ask: (t, l, f) => choose(n, fill(t, f), l, o), act: g => a && a.act(g) }; };

// ── somebody of HERS, home for a day: other players near see them too (one room note, no ✋: they yell at everybody) ──
const NOTE = { k: "", at: -1e12, guest: null };
function tellFriends() { try { const m = ctx.mp; if (!m || !m.note || !m.memoryOn || !m.memoryOn()) return; const id = ctx.player && ctx.player.id ? ctx.player.id() : "", k = id && m.memKey ? m.memKey("mh", id) : ""; if (!k) return; if (S.home && inTown()) { if (NOTE.k !== k || Date.now() - NOTE.at > 1200000) { NOTE.k = k; NOTE.at = Date.now(); m.note(k, { n: S.home.name, k: S.home.key, c: S.home.colors || {} }, 1800000); } } else if (NOTE.k && !S.home) { m.unnote(NOTE.k); NOTE.k = ""; } } catch (e) { oops("note", e); } }
on("mp:note", e => { if (!e) return; if (e.left) { NOTE.at = -1e12; NOTE.guest = null; } if (typeof e.k !== "string" || !e.k.startsWith("mh:") || e.mine) return; NOTE.guest = e.d ? clean({ name: e.d.n, key: e.d.k, colors: e.d.c }) : null; });
FOLK.guest = { on: () => out() && !!NOTE.guest && !S.home, who: null, place: () => at(B.at.home) };

// ── the board ──
css("missing-board", `.mq-w { width: min(560px, 100%); } @media (orientation: portrait) { #screen .card.mq-card { display: block; } .mq-card .menu { margin-top: 8px; } } .mq { position: relative; width: 100%; max-width: 520px; margin: 0 auto; aspect-ratio: 1 / 1.02; border-radius: 14px; overflow: hidden; background: #D2A56D radial-gradient(circle, #B98850 1.2px, transparent 1.6px) 0 0 / 17px 15px; box-shadow: inset 0 0 0 9px #8D6239; }
.mq > svg { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; } .mq button { position: absolute; width: 27%; padding: 5px 4px 6px; overflow-wrap: normal; border: 0; border-radius: 3px; background: #FFFDF4; color: #263238; font: 700 11px/1.15 Fredoka, Arial, sans-serif; text-align: center; box-shadow: 0 3px 5px rgba(0,0,0,.3); min-height: 0; } .mq button svg { width: 100%; height: auto; display: block; margin-bottom: 3px; } .mq button.on { box-shadow: 0 0 0 3px #C62828, 0 3px 5px rgba(0,0,0,.3); } .mq button.focus, .mq button:focus-visible { outline: 3px solid #EC407A; outline-offset: 2px; }
.mq-say { min-height: 42px; margin: 8px 4px 0; font-weight: 600; text-align: center; } .mq-t { height: 8px; border-radius: 4px; background: #E8DCC8; margin: 6px 4px 8px; overflow: hidden; } .mq-t i { display: block; height: 100%; width: 100%; background: #29B6F6; border-radius: 4px; } .mq-hd { text-align: center; font-weight: 800; letter-spacing: .04em; margin: 0 0 8px; }
@media (max-height: 480px) { .mq-hd { display: none; } .mq { aspect-ratio: auto; height: 56vh; } .mq button { width: 13%; font-size: 9px; padding: 3px 3px 4px; } .mq-say { min-height: 20px; margin-top: 5px; } }`);
const PIC = {
    lift: `<rect width="58" height="40" fill="#cfd8dc"/><rect x="15" y="4" width="28" height="36" fill="#78909c"/><path d="M29 4v36" stroke="#37474f" stroke-width="2"/><path d="M47 16l3-5 3 5zM47 22l3 5 3-5z" fill="#37474f"/>`,
    clev: `<rect width="58" height="40" fill="#b3e5fc"/><path d="M0 30h58v10H0z" fill="#8bc34a"/><rect x="9" y="13" width="40" height="19" rx="2" fill="#A1744A"/><rect x="12" y="16" width="34" height="13" rx="1" fill="none" stroke="#6D4C41" stroke-width="1.2" stroke-dasharray="2 1.6"/><text x="29" y="26" font-size="8.5" font-weight="800" text-anchor="middle" fill="#3E2723">HELLO</text>`,
    zev: `<rect width="58" height="40" fill="#e9dcc0"/><path d="M10 28L29 9l19 19z" fill="#f0c27a"/><path d="M12 28h34v4H12z" fill="#ef9a9a"/><path d="M10 32h38v4H10z" fill="#e0a95c"/>`,
    her: `<rect width="58" height="40" fill="#F8BBD0"/><path d="M15 40c0-10 6-14 14-14s14 4 14 14z" fill="#26C6DA"/><circle cx="29" cy="18" r="10" fill="#8D4E2A"/><circle cx="29" cy="19" r="7" fill="#FFE0C2"/><circle cx="26.5" cy="18.5" r="1.1" fill="#263238"/><circle cx="31.5" cy="18.5" r="1.1" fill="#263238"/><path d="M26 22q3 2.4 6 0" stroke="#C2185B" stroke-width="1.2" fill="none"/>`,
};
/** Where her picture hangs: from the corner to the middle (per cent of the board). */
const HERE = [[80, 85], [73, 73], [66, 63], [59, 56], [50, 50]], PINS = { lift: [18, 18], clev: [80, 20], zev: [18, 78] };
export function boardHtml() {
    const n = Math.max(0, Math.min(4, Math.round((S.q && S.q.near) || 0))), P = Object.assign({ her: HERE[n] }, PINS), to = (S.q && S.q.on) || "her"; const str = (a, b, c, w) => `<path d="M${a[0]} ${a[1] - 9}Q${(a[0] + b[0]) / 2} ${(a[1] + b[1]) / 2 + 5} ${b[0]} ${b[1]}" stroke="${c}" stroke-width="${w}" fill="none"/>`;
    return `<div class="mq"><svg viewBox="0 0 100 100" preserveAspectRatio="none">${n < 4 ? `<g transform="translate(40 42)"><rect width="21" height="15" fill="#FFF176"/><text x="10.5" y="9.6" font-size="5.2" font-weight="800" text-anchor="middle" fill="#5D4037">WHERE?</text></g>` : ""}${Object.keys(P).map(k => str(P[k], [50, 43], "#F5F5F5", 0.4)).join("")}</svg>${Object.keys(P).map(k => `<button class="mq-c${to === k ? " on" : ""}" data-k="${k}" style="left:${P[k][0]}%;top:${P[k][1]}%;transform:translate(-50%,-50%) rotate(${{ lift: -4, clev: 3, zev: 2, her: -2 }[k]}deg)${k === "her" ? ";z-index:3" : ""}"><svg viewBox="0 0 58 40">${PIC[k]}</svg>${B.names[k]}</button>`).join("")}<svg viewBox="0 0 100 100" preserveAspectRatio="none" style="z-index:4">${str(P[to], [50, 43], "#C62828", 1)}<circle cx="50" cy="43" r="1.6" fill="#C62828"/><circle cx="${P[to][0]}" cy="${P[to][1] - 9}" r="1.5" fill="#C62828"/></svg></div>`;
}
function peek() {
    const o = q(); if (!o || Z.board) return Promise.resolve(); o.saw.board = 1; saveSoon(); note("peek", { near: o.near });
    return new Promise(res => {
        const b = Z.board = { t: 14, max: 14, res, moved: false, flushed: false }; const n = () => Math.max(0, Math.min(4, Math.round(o.near)));
        b.el = H.showScreen(`<div class="mq-w"><div class="mq-hd">${B.boardHead}</div><div class="mq-b">${boardHtml()}</div><div class="mq-say">${B.boardSub[n()]} ${B.boardDo}</div><div class="mq-t"><i></i></div></div>`, [{ id: "mqOut", label: B.boardOut, action: () => shut("out") }], { onBack: () => shut("out"), focus: "mqOut", cls: "mq-card" });
        const wire = () => b.el.querySelectorAll(".mq-c").forEach(c => c.addEventListener("click", () => { const k = c.dataset.k, s = b.el.querySelector(".mq-say"); if (!R.qMove(S, k)) { s.textContent = B.boardTwice; return; } b.moved = true; saveSoon(); note("string", { to: k }); if (k === "zev") R.suspect(S, "zev", 2); b.el.querySelector(".mq-b").innerHTML = boardHtml(); wire(); s.textContent = B.boardMoved[k]; })); wire();
        const go = { update(dt) { if (Z.board !== b) return false; b.t -= dt; const i = b.el.querySelector(".mq-t i"); if (i) i.style.width = Math.max(0, b.t / b.max * 100) + "%"; if (b.t < 4 && !b.flushed) { b.flushed = true; const s = b.el.querySelector(".mq-say"); if (s) s.textContent = B.flush; } if (b.t <= 0) shut("caught"); return Z.board === b; }, abort() { shut(""); } };
        if (!(ctx.foot && ctx.foot.script && ctx.foot.script(go))) b.iv = setInterval(() => go.update(1 / 30), 33);
    });
}
function shut(how) { const b = Z.board; if (!b) return; Z.board = null; if (b.iv) clearInterval(b.iv); H.hideScreen(); b.res(how); }
async function board() { const how = await peek(); if (how !== "caught" || !q()) return; R.near(S, 1); S.q.saw.known = 1; saveSoon(); note("caught"); const o = { emoji: B.stroh.emoji, color: B.stroh.color }; await say(B.stroh.real, B.boardCaught[0], o); await say(B.stroh.real, B.boardCaught[1], o); }

// ── talking to them ──
async function quill() {
    const T = talker("quill"), o = q(); if (!o) return void await T.say(B.closed); o.saw.eat = 1; if (!known() && !o.saw.board) { const i = await T.ask(B.quillAsk, B.quillOpts); if (i === 0) o.saw.odd = 1; saveSoon(); if (i === 0 || i === 1) await T.say(B.quillA[i]); return; }
    if (!known()) { if (await T.say(B.know[0]) < 0) return; o.saw.known = 1; saveSoon(); if (await talker("quill").say(B.know[1]) < 0) return; } return office("quill");
}
async function stroh() { const T = talker("stroh"), o = q(); if (!o) return void await T.say(B.closed); if (known()) return office("stroh"); o.saw.pipe = 1; saveSoon(); const i = await T.ask(B.strohAsk, B.strohOpts); if (i === 0 || i === 1) await T.say(B.strohA[i]); if (o.saw.odd && !o.saw.told && i >= 0) { o.saw.told = 1; saveSoon(); await say("Lulu", B.notice, { emoji: "🤔", color: "#E91E63" }); } }
/** What she tells them. */
async function office(id) {
    const T = talker(id), o = q(), f = met(); if (o.say === "back") { const was = o.was || "lift"; o.say = ""; saveSoon(); if (await T.say(B.leadBack[was]) < 0) return; } if (o.say === "visit") { for (const t of B.visit) if (await T.say(t) < 0) return; }
    const O = B.asks.map((t, i) => [t, i ? R.LEADS[i - 1] : "half"]).filter(([, k]) => k === "half" || (!o.lead && !(o.tried || []).includes(k))); if (f) O.push([fill(B.give, f), "give"], [fill(B.home, f, "", { c: R.Q.home }), "home"], [fill(B.credit, f), "credit"]); O.push([B.bye, ""]);
    const i = await T.ask(B.ask, O.map(x => x[0])), k = i < 0 ? "" : O[i][1]; note("office", { k }); if (!k) { if (i >= 0) { await T.say(B.byeA); if (o.say === "visit") await found(T); } return; }
    if (k === "half") { const proof = S.truth && S.truth.id === who_().id && S.truth.have.length >= 2; if (await T.say(B.half) < 0) return; T.act(proof ? "nod" : "write"); await T.say(proof ? B.halfYes : B.halfNo); if (proof) fin("half", -8, -3); else { R.near(S, -0.5); saveSoon(); if (o.say === "visit") await found(T); } return; }
    if (R.LEADS.includes(k)) { R.qLead(S, k); o.was = k; o.tried = (o.tried || []).concat(k); o.say = ""; saveSoon(); await T.say(B.leadA[k]); return; }
    if (k === "give") { await T.say(B.giveA, f); fin("give", -6, 0, f, "found"); ctx.gone.back(f.id, "found"); return; }
    if (k === "home") { if (wallet.coins < R.Q.home) return void await T.say("*looks in your hand* The Bureau doesn't lend."); wallet.spend(R.Q.home); H.toast(`−${R.Q.home} 💰`, "red", { key: "missing" }); S.home = Object.assign({}, f, { d: S.day }); await T.say(B.homeA, f); const g = S.facts.find(x => x.id === f.id && x.k === "gone"); if (g) g.back = 1; fin("home", -26, -4, f, "home"); return; }
    if (S.credit || R.sheIs(S) >= 2) { await T.say(S.credit ? B.creditNo : B.creditA[1]); R.near(S, 1); R.suspect(S, "lulu", 2); saveSoon(); if (S.credit) return; await T.say(B.creditNo); return; }
    S.credit = 1; wallet.add(R.Q.credit); H.toast(`+${R.Q.credit} 💰`, "gold", { key: "missing" }); await T.say(B.creditA[0], f, { c: R.Q.credit }); await T.say(B.creditA[1]); fin("credit", -6, 2, f, "found"); ctx.gone.back(f.id, "found");
}
/** Nobody told them anything: they find one themselves. */
async function found(T) { const f = R.open(S).find(x => { const g = rowOf(x); return g && !g.keep; }); await T.say(B.visitOver); fin("found", -4, 3, f, f ? "found" : ""); if (f && ctx.gone) ctx.gone.back(f.id, "found"); }
async function home() { const T = talker("home"), f = S.home; if (!S.home.met) { S.home.met = 1; saveSoon(); await T.say(B.homeAsk, f); } else await T.say(next("homeS", B.homeSay), f); }

// ── solving it: what each thing has to say (street.js asks) ──
HOOK.clue = async k => { if (!live() || town() < 1) return; const f = R.theCase(S, who_()); if (!f || S.truth.have.includes(k)) return; const t = B.clue[R.where(f)][k]; if (!t || !R.learn(S, k, f)) return; saveSoon(); note("truth", { k, n: S.truth.have.length }); const n = Math.min(4, S.truth.have.length); if (k !== "kalman") { await say("Lulu", fill(t, f), { emoji: "🔎", color: "#E91E63" }); } else return { t: fill(t, f), n }; await say("Lulu", B.clueIt.replace("{k}", B.clueN[n - 1]), { emoji: "🔎", color: "#E91E63" }); };
HOOK.canTell = () => (live() && R.canTell(S, who_()) ? fill(B.tell, who_()) : "");
HOOK.tell = async T => {
    const f = who_(), ks = Object.keys(B.tellA), i = await T.ask(B.tellQ, ks.map(k => B.tellA[k])); if (i < 0) return; const r = R.tell(S, ks[i], f); saveSoon(); note("tell", { r }); if (r !== "right") return void await T.say(B.tellNo);
    if (await T.say(fill(B.tellYes[0], f)) < 0) return; const j = await T.ask(B.tellYes[1], B.tellOpts.map(t => fill(t, f))); if (j === 1) { await T.say(B.tellSecret); S.ends.push("secret"); R.calm(S, "", 1); saveSoon(); emit("missing:solved", { id: f.id, how: "secret" }); return; }
    const pay = !S.paid; if (pay) { S.paid = 1; wallet.add(R.Q.solved); H.toast(`+${R.Q.solved} 💰`, "gold", { key: "missing" }); } await T.say(pay ? B.tellTruth.replace("{c}", R.Q.solved) : B.tellTruth2); S.talk = Math.max(0, S.talk - 20); S.news = { how: "solved", of: f, d: S.day }; S.solved = { d: S.day, name: f.name }; if (q()) fin("solved", 0, -6, f, "solved"); R.settle(S, false); S.ends.push("solved"); saveSoon(); emit("missing:solved", { id: f.id, how: "told" });
};
Object.assign(K.news, { board: "WHOLE AVENUE PULLS STRING. IT'S AN ELEVATOR.", solved: B.solvedNews, found: B.giveNews, home: "{N} HOME FOR ONE DAY, YELLS AT ALL" });

const run = fn => { if (Z.busy) return; Z.busy = true; Promise.resolve().then(fn).catch(e => { Z.err = Z.err || String((e && e.stack) || e).slice(0, 500); oops("quiet", e); shut(""); }).finally(() => { Z.busy = false; }); };
let t0 = 0;
hook("prerender", dt => { dt = Math.min(0.1, dt || 0.016); try { if ((t0 -= dt) <= 0) { t0 = 0.4; stand(); } for (const id in Z.folk) Z.folk[id].tick(dt); if ((Z.sayT -= dt) <= 0) { Z.sayT = 3; const m = me(); if (m && free() && !Z.busy) for (const id in Z.folk) { const a = Z.folk[id]; if (a.p && dist(m, a.pos) < 8) { const t = id === "home" || id === "guest" ? fill(next("homeS", B.homeSay), id === "home" ? S.home : NOTE.guest) : id === "quill" ? shared("qS", B.quillSay) : shared("sS", B.strohSay); a.act(id === "home" ? "point" : id === "quill" ? "look" : "fiddle"); bubble(a.p, t); Z.sayT = 15; break; } } } } catch (e) { oops("quiet", e); } });
on("town:leave", () => { Z.busy = false; clear(); }); on("title", () => { Z.busy = false; clear(); });
on("boot", () => {
    if (!ctx.foot || !ctx.foot.addSpot) return; const sp = (id, pos, label, act, r = 2.1, short = "TALK") => ctx.foot.addSpot({ id: "missing:" + id, r, first: true, short, pos: () => { try { return !Z.busy && free() ? pos() : null; } catch (e) { return null; } }, label, act() { run(act); return true; } }), P = id => Z.folk[id] && Z.folk[id].pos;
    sp("quill", () => (open() ? P("quill") : null), () => (known() ? B.label.quill2 : B.label.quill), quill); sp("stroh", () => (open() ? P("stroh") : null), () => (known() ? B.label.stroh2 : B.label.stroh), stroh); sp("home", () => (S.home ? P("home") : null), () => fill(B.label.home, S.home), home);
    sp("board", () => (q() && town() >= 4 && out() && inTown() ? at(B.at.board) : null), () => B.label.board, board, 2.2, "PEEK");
    Object.assign(ctx.missing.debug, { Z, NOTE, quiet: { boardHtml, peek, shut, clear, met, file(near = 1, days = 0) { S.q = { st: 1, d: S.day, o: S.day - days, near, saw: {}, lead: "", ld: -9, md: -9, how: "" }; saveSoon(); return S.q; } } });
});
