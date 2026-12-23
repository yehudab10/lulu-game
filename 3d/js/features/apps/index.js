// ─────────────────────────────────────────────────────────────────────────
//  features/apps — 📲 APPS ON THE KUMQUAT PHONES (roadmap 63, ci/appstore-ugc; the plan: 3d/docs/next/ci-appstore-ugc.md)
//
//  The owner: "an app store for the luxury phones … players can actually develop apps for the ingame phone … it should
//  be safe obv but i want it to be simple to build upon". STAGE 1 (this landing): the Apps icon, the box apps run in and
//  the THREE apps that come with the phone (the owner, 2026-12-08: no clutter — "1-3 could be ok"). The Workshop (stage 2), the Grove + Review (3) and "Describe it" (4) plug in here.
//
//   data.js      THE SWITCH (on since 2026-12-08) + the iPhone brake + the numbers
//   lang.js      Pip: the tiny language an app is written in — parse / print / check / Runtime (pure; apps are DATA)
//   sdktable.js  THE SDK TABLE: every game fact an app may read, the three things it may do (pure: the docs read it)
//   sdk.js       the code behind each row (read-only copies of `ctx.<feature>`)
//   ui.js        the screen kit: draws an app's screen with the phone's own pieces (finger, keys, pad)
//   starter.js   the three apps on the phone + six examples that are NOT on it (tests, the docs, the Workshop), in Pip
//   describe.js  ✍️ "DESCRIBE IT" (stage 4): she says what she wants, the relay has it written (server/appsai.mjs), it lands as a draft; webads.js: an ad for more, on the website (off)
//   tryout.js    a finger that tries every button of an app (pure: the relay asks it before a described app goes out)
//   workshop.js  THE WORKSHOP (stage 2): her own apps — Try · Steps · Pip · the Book;  steps.js: the card editor's model (pure)
//
//   grove.js     THE GROVE (stage 3): sending hers in, the apps other players made;  grovenet.js: its line to the relay (server/apps.mjs)
//   review.js    REVIEW, for the admin + QA (the relay says who);  groverules.js: what may go in — the same file the relay reads (pure)
//
//  HOW AN APP IS BOXED IN (ARCHITECTURE › Apps on the phone): no eval, no page, no network — its text is walked by
//  lang.js with a step budget; it sees the game only through sdk.js; she is asked before it sees anything of hers; what
//  it remembers lives in its own little store outside the save. NOTHING an app can call moves a coin (golden rule 5).
//
//  ctx.apps = { on, live(), tier(), slots(), list(), kept(), keep(id), drop(id), open(id), allow(id, perm, yes),
//               sdk: { add(row), rows(), version }, drafts(), canPublish, publish(draftId), debug }
//  events  apps:open { id } · apps:close { id } · apps:keep { id } · apps:drop { id } · apps:sent { id }
//  Which phone: features/phonestore's model → SLOTS (the Mini has no Apps at all). Dina's mode: nothing.
// ─────────────────────────────────────────────────────────────────────────
import { ctx, on, emit } from "../../core/ctx.js";
import { store, saveSoon } from "../../core/save.js";
import { badgeTotals } from "../meta/badges.js";
import { compile, Runtime, MemStore, LIMITS, toPip } from "./lang.js";
import { SDK, addRow, PERMS, dina } from "./sdk.js";
import { SDK_VERSION } from "./sdktable.js";
import { SWITCH, ID, SLOTS, KUMQUAT, TUNE } from "./data.js";
import { STARTER, EXAMPLES } from "./starter.js";
import * as UI from "./ui.js";
import { init as workshop, typing, COACH } from "./workshop.js";
import { init as grove, who, people } from "./grove.js";
import { init as reviewer } from "./review.js";
import { GATE as NET_GATE } from "./grovenet.js";
import * as SAY from "./describe.js";

const esc = UI.esc;
const safe = (fn, d) => { try { const v = fn(); return v === undefined ? d : v; } catch (e) { return d; } };

// ── the switch (the tamper / bank way) ──
const Q = new URLSearchParams(typeof location !== "undefined" ? location.search : "");
const QP = Q.get(ID), QT = Q.get("appstier");
if (QP === "1" || QP === "on") SWITCH.on = true;
if (QP === "0" || QP === "off") SWITCH.on = false;

const S = store(ID, { kept: null, grants: {} });
if (!S.grants || typeof S.grants !== "object") S.grants = {};

/** Which Kumquat she holds: 0 Mini · 1 the 7 · 2 the 7 Pro · 3 the Ultra. */
let TIER = null;          // (tests: debug.tier_(n) pins a tier; debug.tier_("phone") = read the real phone, whatever the page's link says)
function tier() {
    if (typeof TIER === "number") return TIER;
    if (TIER !== "phone" && QT != null && (ctx.TEST || QP === "1")) return Math.max(0, Math.min(3, QT | 0));
    const ps = ctx.phonestore;
    if (ps && ps.live) return Math.max(0, Math.min(3, safe(() => ps.model().tier | 0, 0)));
    return QP === "1" && TIER !== "phone" ? 3 : 0;          // (the phone store is off: the link `?apps=1` shows Apps as the top phone would have it)
}
const slots = () => SLOTS[tier()] || 0;
const onIphone = () => !!(ctx.native && ctx.native.active);
/** Is there an Apps icon on her phone right now? */
const live = () => SWITCH.on && ctx.enabled(ID) && !dina() && !(onIphone() && !SWITCH.native) && (tier() >= 1 || loan());
/** The classroom's old phone (features/appschool lends it): it runs the apps she makes and nothing else. */
const loan = () => tier() < 1 && !!(COACH.loan && safe(() => COACH.loan(), false));

// ── the apps this phone knows (stage 1: the three that come with it) ──
const REG = new Map();
function register(def, by = KUMQUAT) {
    const c = compile(def.src, SDK);
    if (!c.ok) { console.warn(`[apps] ${def.id} did not compile (line ${c.error && c.error.ln}): ${c.error && c.error.message}`); return null; }
    const a = entry(def, c, by);
    REG.set(a.id, a); return a;
}
function entry(def, c, by) {
    return { id: def.id, v: def.v || 1, by, blurb: def.blurb || "", src: def.src, ast: c.ast, name: c.ast.name,
        glyph: c.ast.icon ? c.ast.icon.glyph : "", colour: c.ast.icon ? c.ast.icon.colour : "", about: c.ast.about || def.blurb || "", perms: c.perms.filter(p => PERMS[p]), uses: c.uses, tier: c.tier || 0 };
}
let ready = false;
function ensure() { if (ready) return; ready = true; for (const a of STARTER) register(a); GR.ensure(); }

function kept() {
    ensure();
    if (!Array.isArray(S.kept)) { S.kept = STARTER.map(a => a.id); saveSoon(); }
    return S.kept.filter(id => REG.has(id));
}
const usable = id => { const a = REG.get(id); if (a && a.draft) return true; const k = kept(), i = k.indexOf(id); return i >= 0 && i < slots() && !!a && a.tier <= tier() && !GR.isDown(id); };          // (her own apps use no place)
function keep(id) {
    ensure(); if (!REG.has(id)) return { ok: false, why: "unknown" };
    const k = kept(); if (k.includes(id)) return { ok: true };
    if (k.length >= slots()) return { ok: false, why: "full" };
    S.kept = k.concat([id]); saveSoon(); emit("apps:keep", { id }); return { ok: true };
}
function drop(id) {
    const k = kept(); if (!k.includes(id)) return false;
    if (RUN.app && RUN.app.id === id) stopApp();
    S.kept = k.filter(x => x !== id); saveSoon(); emit("apps:drop", { id }); return true;
}
// — what she let each app see —
const grantOf = (id, p) => (S.grants[id] ? S.grants[id][p] : undefined);
const granted = (id, p) => grantOf(id, p) === 1;
function allow(id, p, yes) { if (!PERMS[p] || !REG.has(id)) return false; (S.grants[id] || (S.grants[id] = {}))[p] = yes ? 1 : 0; saveSoon(); return true; }
const unasked = a => a.perms.filter(p => grantOf(a.id, p) === undefined);
const ungrant = id => { if (S.grants[id]) { delete S.grants[id]; saveSoon(); } };

// ── what apps remember: their own little store, OUTSIDE the game save ──
let DATA = null, writeT = 0;
function data() {
    if (!DATA) { DATA = safe(() => JSON.parse(localStorage.getItem(TUNE.dataKey) || "{}"), {}); if (!DATA || typeof DATA !== "object" || Array.isArray(DATA)) DATA = {}; }
    return DATA;
}
function writeNow() { clearTimeout(writeT); writeT = 0; if (DATA) safe(() => localStorage.setItem(TUNE.dataKey, JSON.stringify(DATA))); }
function persist() {
    const ms = RUN.ms; if (!ms || !ms.dirty || !RUN.app) return;
    ms.dirty = false;
    const d = data(), j = safe(() => ms.json(), {});
    if (Object.keys(j).length) d[RUN.app.id] = j; else delete d[RUN.app.id];
    const ids = Object.keys(d); for (let i = 0; ids.length - i > TUNE.dataApps; i++) delete d[ids[i]];
    if (!writeT) writeT = setTimeout(writeNow, 400);
}
function forget(id) { const d = data(); if (!(id in d)) return false; delete d[id]; writeNow(); if (RUN.app && RUN.app.id === id) stopApp(); return true; }
if (typeof window !== "undefined") window.addEventListener("pagehide", () => { if (writeT) writeNow(); });

// ── the one app that is open ──
const RUN = { app: null, rt: null, ms: null, view: null, key: "", timer: 0, last: 0, laterT: 0 };
const NAV = { page: "home", id: null, from: "home", ask: false };
let API = null;
const body = () => document.getElementById("lpApp");
const onScreen = () => { const PH = safe(() => ctx.phone._dbg.PH, null); return !!(PH && PH.open && PH.app && PH.app.id === ID && body()); };

function stopApp() {
    if (!RUN.rt) return;
    const id = RUN.app.id;
    RUN.rt.close(); persist();
    clearInterval(RUN.timer); clearTimeout(RUN.laterT);
    RUN.app = RUN.rt = RUN.ms = RUN.view = null; RUN.timer = 0; RUN.key = "";
    emit("apps:close", { id });
}
/** Open app `id` inside the folder. → true (it is on) | "ask" (she is asked what it may see first) | false
 *  stay: the Workshop's Try tab — the page stays the Workshop's, and an app that was stopped stays stopped (its card shows). */
function startApp(id, stay) {
    ensure();
    const a = REG.get(id); if (!a || !live() || !usable(id)) return false;
    if (a.draft) for (const p of unasked(a)) allow(id, p, true);          // (her own app: she wrote what it reads; the i button still has the switches)
    if (unasked(a).length) { NAV.page = "info"; NAV.id = id; NAV.ask = true; NAV.from = "home"; return "ask"; }
    if (!(RUN.app && RUN.app.id === id && RUN.rt && (stay || !RUN.rt.dead))) {
        stopApp();
        const ms = new MemStore(toPip(data()[id]), LIMITS.store);
        const rt = new Runtime(a.ast, { sdk: SDK, allow: p => granted(id, p), store: ms });
        RUN.app = a; RUN.rt = rt; RUN.ms = ms; RUN.view = null; RUN.key = ""; RUN.last = 0;
        rt.open(); persist();
        RUN.timer = setInterval(beat, TUNE.tickMs);
        emit("apps:open", { id });
    }
    if (!stay) { NAV.page = "app"; NAV.id = id; NAV.ask = false; }
    return true;
}
/** Is an app's screen what she is looking at? (the folder's own app page, or the Workshop's Try) */
const running = () => NAV.page === "app" || RV.trying() || (NAV.page === "make" && NAV.tab === "try" && !NAV.peek);
const stage = () => (NAV.page === "make" || NAV.page === "rev" ? document.getElementById("pwStage") : body());
/** Time passes for the open app (only while it is on screen: away, it sleeps — `time.now()` still counts). */
function beat(force) {
    if (!RUN.rt) return false;
    if (!running() || !onScreen()) { RUN.last = 0; return false; }
    const now = performance.now(), dt = typeof force === "number" ? force : RUN.last ? Math.min(TUNE.maxDt, (now - RUN.last) / 1000) : 0;
    RUN.last = now;
    if (dt > 0 && RUN.rt.tick_(dt)) { show(); return true; }
    return false;
}
/** Draw what the app shows now: in place when it is the same screen, else a fresh page. */
function show() {
    clearTimeout(RUN.laterT);
    persist();
    const el = stage(); if (!el || !RUN.rt || !running() || !onScreen()) return;
    const view = RUN.rt.render(), key = view.screen + "/" + view.depth;
    if (key === RUN.key && UI.patch(el, view)) { denyNote(el); return; }
    const same = key === RUN.key, sc = body(), top = sc.scrollTop;
    RUN.view = view;
    if (API) API.refresh(same ? undefined : { top: true });
    if (same) sc.scrollTop = top;
}
const HOST = {
    fire(id) { if (RUN.rt) { RUN.rt.fire(id); emit("apps:press", { id: RUN.app.id, rt: RUN.rt }); show(); } },
    bind(id, v) { if (RUN.rt) { RUN.rt.setBind(id, v); show(); } },
    set(id, v) { if (RUN.rt) { RUN.rt.setBind(id, v); persist(); } },
    later() { clearTimeout(RUN.laterT); RUN.laterT = setTimeout(() => { if (RUN.rt) show(); }, TUNE.inputWait); },
    more() { if (NAV.page === "rev") return RV.toDecide(); if (!RUN.app) return; NAV.from = NAV.page === "make" ? "make" : "app"; NAV.page = "info"; NAV.id = RUN.app.id; NAV.ask = false; if (API) API.refresh({ top: true }); },
    close() { if (NAV.page === "rev") { stopApp(); return RV.toDecide(); } if (NAV.page === "make") { stopApp(); NAV.tab = "steps"; if (API) API.refresh({ top: true }); return; } stopApp(); goHome(); },
};
function goHome(focusId) {
    NAV.page = "home"; NAV.ask = false;
    if (API) { API.refresh({ top: true }); if (focusId) API.focus(`[data-open="${focusId}"], [data-info="${focusId}"], [data-draft="${focusId}"]`); }
}

// ── the pages of the folder ──
const head = a => ({ name: a.name, by: a.by, glyph: a.glyph, colour: a.colour, id: a.id });
const phoneName = () => safe(() => (ctx.phonestore && ctx.phonestore.live ? ctx.phonestore.model().name : "Kumquat"), "Kumquat");
function denyNote(el) {
    const box = el.querySelector(":scope > .pa"); if (!box || !RUN.rt || NAV.page === "rev") return;
    const no = [...RUN.rt.denied].filter(p => PERMS[p] && !granted(RUN.app.id, p)).map(p => PERMS[p].name.toLowerCase());
    let n = box.querySelector("#paDeny");
    if (!no.length) { if (n) n.remove(); return; }
    const text = `This app can't see ${no.join(", ")}. The i button changes that.`;
    if (!n) { n = document.createElement("p"); n.id = "paDeny"; n.className = "lp-note"; box.appendChild(n); }
    if (n.textContent !== text) n.textContent = text;
}
function drawApp(el) {
    const view = RUN.view || RUN.rt.render(); RUN.view = null; RUN.key = view.screen + "/" + view.depth;
    UI.draw(el, view, HOST, head(RUN.app)); denyNote(el);
}
function drawHome(el) {
    if (loan()) { el.innerHTML = `<div class="pa" style="--pc:#2FA6A0">` + WS.homeHtml() + `</div>`; wireHome(el, 0); return; }          // (the classroom's phone: her own apps, no Grove)
    const k = kept(), n = slots(), rest = [...REG.values()].filter(a => !k.includes(a.id) && !a.draft && !a.grove);
    const cell = (a, i) => `<button class="btn pa-app${i < n && a.tier <= tier() && !GR.isDown(a.id) ? "" : " off"}" data-open="${esc(a.id)}">${UI.tile(a.glyph, a.colour, a.id)}<small>${esc(a.name)}</small></button>`;
    let h = `<div class="pa" style="--pc:#2FA6A0"><p class="pa-sec">On your phone · ${Math.min(k.length, n)} of ${n}</p>`;
    h += k.length ? `<div class="pa-grid">${k.map((id, i) => cell(REG.get(id), i)).join("")}</div>` : `<p class="lp-note">No apps yet. Pick one below.</p>`;
    if (rest.length) {
        h += `<p class="pa-sec">More from ${esc(KUMQUAT)}</p>`;
        h += rest.map(a => `<button class="btn lp-row pa-row" data-wide="1" data-info="${esc(a.id)}">${UI.tile(a.glyph, a.colour, a.id)}<span class="lp-tx"><b>${esc(a.name)}</b><small>${esc(a.blurb)}</small></span><span class="lp-meta">${k.length < n ? "Get" : ""}</span></button>`).join("");
        if (k.length >= n && n < SLOTS[SLOTS.length - 1]) h += `<p class="lp-note">Your ${esc(phoneName())} keeps ${n} apps. Take one off to add another. A bigger Kumquat keeps more.</p>`;
    }
    const lost = GR.lost();
    el.innerHTML = h + GR.homeHtml() + WS.homeHtml() + (lost.length ? `<p class="pa-sec">Yours, in the Grove</p>` + lost.map(a => `<button class="btn lp-row pa-row" data-wide="1" data-lost="${esc(a.id)}">${UI.tile(a.g, a.c, a.id)}<span class="lp-tx"><b>${esc(a.n || "Your app")}</b><small>Get it back to change it</small></span></button>`).join("") : "") + `</div>`;
    GR.check(); wireHome(el, n);
}
function wireHome(el, n) {
    el.firstChild.addEventListener("click", e => {
        if (COACH.tap && COACH.tap(e.target) === true) return;
        const o = e.target.closest("[data-open]"), i = e.target.closest("[data-info]"), d = e.target.closest("[data-draft]");
        const l = e.target.closest("[data-lost]");
        if (e.target.closest("[data-grove]")) { GR.openGrove(); API.refresh({ top: true }); } else if (e.target.closest("[data-review]")) RV.openQueue(); else if (l) GR.fetchBack(l.dataset.lost);
        else if (d) { if (d.dataset.draft === "new") WS.newPage(); else if (d.dataset.draft === "say") { NAV.page = "say"; NAV.id = null; } else WS.open(d.dataset.draft); API.refresh({ top: true }); }
        else if (o) {
            const id = o.dataset.open, r = startApp(id);
            if (!r) { API.toast(GR.isDown(id) ? "This app was taken down." : REG.get(id) && REG.get(id).tier > tier() ? "This one needs a bigger Kumquat." : `Your phone keeps ${n} apps.`); NAV.page = "info"; NAV.id = id; NAV.from = "home"; NAV.ask = false; }
            API.refresh({ top: true });
        } else if (i) { NAV.page = "info"; NAV.id = i.dataset.info; NAV.from = "home"; NAV.ask = false; API.refresh({ top: true }); }
    });
}
function drawInfo(el) {
    const a = REG.get(NAV.id); if (!a && GR.N.gid(NAV.id)) { el.innerHTML = GR.missing(); return; } if (!a) { NAV.page = "home"; return drawHome(el); }
    const mine = !!a.draft, k = kept(), has = mine || k.includes(a.id), can = usable(a.id), full = k.length >= slots(), ask = NAV.ask && has, saved = a.id in data();
    let h = `<div class="pa" style="--pc:${UI.colourOf(a.colour, a.id)}"><div class="pa-hero">${UI.tile(a.glyph, a.colour, a.id, "lg")}<span><b>${esc(a.name)}</b><small>by ${a.grove ? who(a.by) : esc(a.by)}${a.grove && a.grove.k ? ", " + people(a.grove.k) : ""}</small></span></div>`;
    h += `<p class="pa-t">${esc(a.about)}</p>`;
    if (ask) {
        h += `<p class="pa-sec">Before it opens, it would like to see</p>`;
        h += a.perms.map(p => `<div class="pa-rowd">${UI.tile(PERMS[p].icon, "#5C6B7A", p, "sm")}<span class="lp-tx"><b>${esc(PERMS[p].name)}</b><small>${esc(PERMS[p].line)}</small></span></div>`).join("");
        h += `<button class="btn pa-btn b-primary" data-do="allow">Allow and open</button><button class="btn pa-btn b-quiet" data-do="deny">Open without</button>`;
        h += `<p class="lp-note">You can change this any time with the i button.</p>`;
    } else {
        if (mine) h += `<button class="btn pa-btn b-primary" data-do="edit">Change it</button>`;
        else if (has && can) h += `<button class="btn pa-btn b-primary" data-do="open">Open</button>`;
        else if (!has && !full) h += `<button class="btn pa-btn b-primary" data-do="keep">Add to my phone</button>`;
        else if (!has) h += `<p class="lp-note">Your ${esc(phoneName())} keeps ${slots()} apps. Take one off to add this one.</p>`;
        else if (GR.isDown(a.id)) h += `<p class="pa-t s-bad s-bold">This app was taken down. What it saved stays here for now, in case it comes back.</p>`;
        else h += `<p class="lp-note">${a.tier > tier() ? "This one needs a bigger Kumquat." : `Your ${esc(phoneName())} keeps ${slots()} apps: this one is over the line.`}</p>`;
        h += `<p class="pa-sec">What it can see</p>`;
        if (!a.perms.length) h += `<p class="pa-t s-dim">Nothing of yours. Only what every app can: the time, the weather, the date and what's on the map of the world.</p>`;
        else h += a.perms.map(p => `<button class="btn lp-row pa-row" data-perm="${p}" role="switch" aria-checked="${granted(a.id, p)}">${UI.tile(PERMS[p].icon, "#5C6B7A", p, "sm")}<span class="lp-tx"><b>${esc(PERMS[p].name)}</b><small>${esc(PERMS[p].line)}</small></span><span class="pa-sw${granted(a.id, p) ? " on" : ""}"></span></button>`).join("");
        if (has) {
            h += `<p class="pa-sec">This app</p>`;
            if (saved) h += `<button class="btn pa-btn b-quiet" data-do="forget">Forget what it saved</button>`;
            if (!mine) h += `<button class="btn pa-btn b-danger" data-do="drop">Take it off my phone</button>`;
        }
        if (!mine && !GR.isDown(a.id)) h += `<p class="pa-sec">Make it yours</p><button class="btn pa-btn b-quiet" data-do="remix">Make my own copy to change</button>`;
        if (a.grove && !GR.isDown(a.id)) h += GR.infoHtml(a);
    }
    el.innerHTML = h + `</div>`;
    el.firstChild.addEventListener("click", e => {
        const p = e.target.closest("[data-perm]"), d = e.target.closest("[data-do]");
        if (p) { allow(a.id, p.dataset.perm, !granted(a.id, p.dataset.perm)); if (RUN.rt && RUN.app.id === a.id) RUN.rt.denied.clear(); API.refresh(); return; }
        if (!d) return;
        const what = d.dataset.do;
        if (a.grove && GR.info(what, a)) return;
        if (what === "allow" || what === "deny") { for (const q of a.perms) if (grantOf(a.id, q) === undefined) allow(a.id, q, what === "allow"); startApp(a.id); API.refresh({ top: true }); }
        else if (what === "open") { const r = startApp(a.id); if (!r) API.toast("It can't open right now."); API.refresh({ top: true }); }
        else if (what === "keep") { const r = keep(a.id); if (!r.ok) API.toast(`Your phone keeps ${slots()} apps.`); API.refresh({ top: true }); }
        else if (what === "forget") { forget(a.id); API.toast("Forgotten."); API.refresh(); }
        else if (what === "drop") { drop(a.id); goHome(a.id); }
        else if (what === "edit") { WS.open(a.id, "steps"); API.refresh({ top: true }); }
        else if (what === "remix") { if (!WS.remix(a.id)) API.toast(`Your phone keeps ${WS.cap()} apps of your own.`); API.refresh({ top: true }); }
    });
}
function render(el, api, arg) {
    API = api; ensure();
    if (arg && arg.school && COACH.enter && !arg.done) { arg.done = true; COACH.enter(arg.school); }
    if (arg && arg.open && !arg.done) { arg.done = true; if (!startApp(arg.open)) { NAV.page = "info"; NAV.id = arg.open; NAV.from = "home"; NAV.ask = false; } }
    if (arg && arg.send && !arg.done) { arg.done = true; GR.openSend(arg.send); }
    if (GR.draw(el) || RV.draw(el)) return;
    if (["send", "grove", "src", "wrong", "review", "rev"].includes(NAV.page)) NAV.page = "home";
    if (NAV.page === "school") { if (COACH.page && COACH.page(el, arg)) return; NAV.page = "home"; }          // (features/appschool's own page)
    if (NAV.page === "make" || NAV.page === "new" || NAV.page === "say") { if (WS.draw(el)) return; NAV.page = "home"; }
    if (NAV.page === "app" && RUN.rt && usable(RUN.app.id)) return drawApp(el);
    if (NAV.page === "app") { stopApp(); NAV.page = "home"; }
    if (NAV.page === "info") return drawInfo(el);
    drawHome(el);
}
/** ○ / ‹ : a screen back inside the app → the folder → (false) the phone's own home. */
function back(api) {
    API = api || API;
    if (NAV.page === "school") { goHome(); return true; }
    if (GR.back() || RV.back()) return true;
    if (NAV.page === "make" || NAV.page === "new" || NAV.page === "say") return WS.back();
    if (NAV.page === "app" && RUN.rt) {
        if (RUN.rt.back()) { show(); return true; }
        const id = RUN.app.id; stopApp(); goHome(id); return true;
    }
    if (NAV.page === "info") {
        const id = NAV.id;
        if (NAV.from === "make" && WS.byId(id)) { NAV.page = "make"; RUN.key = ""; API.refresh({ top: true }); return true; }
        if (NAV.from === "app" && RUN.rt && RUN.app.id === id && !NAV.ask) { NAV.page = "app"; RUN.key = ""; API.refresh({ top: true }); return true; }
        if (NAV.from === "grove") { NAV.page = "grove"; API.refresh({ top: true }); API.focus(`[data-gapp="${GR.N.gid(id)}"]`); return true; }
        if (NAV.from === "send") { goHome(); return true; }
        goHome(id); return true;
    }
    return false;
}

// ── the Workshop (stage 2): her own apps ──
const HANDS = { S, ID, REG, RUN, NAV, SDK, tier, entry, ensure, startApp, stopApp, drawApp, show, goHome, forget, ungrant, api: () => API, toast: t => { if (API) API.toast(t); }, onScreen, live, loaned: loan, drop, typing, tick() { clearInterval(RUN.timer); RUN.timer = setInterval(beat, TUNE.tickMs); }, toLine(d, ln) { WS.atLine(d, ln); API.refresh({ top: true }); } };
const WS = HANDS.WS = workshop(HANDS);
// ── the Grove + Review (stage 3) ──
NET_GATE.loaned = loan;
const GR = HANDS.grove = grove(HANDS), RV = HANDS.review = reviewer(HANDS);

if (ctx.phone && ctx.phone.addApp) ctx.phone.addApp({ id: ID, icon: UI.APPS_ICON, name: "Apps", order: 64, color: "#2FA6A0", color2: "#1B6F7A", visible: live, render, back,
    badge: () => (!live() || !GR.N.ready() ? null : ((GR.N.NET.me && GR.N.NET.me.q) || 0) + WS.D.list.filter(d => ["fix", "down"].includes(GR.state(d))).length || null) });
// she left the folder for another app on the phone → the open app really closes (putting the phone away only lets it sleep)
on("phone:app", e => { if (e && e.app !== ID && RUN.rt) { stopApp(); NAV.page = "home"; } });

ctx.apps = {
    get on() { return SWITCH.on; },
    live, tier, slots,
    /** Every app this phone knows: [{ id, name, by, blurb, about, perms, kept, usable }] */
    list: () => { ensure(); const k = kept(); return [...REG.values()].map(a => ({ id: a.id, name: a.name, by: a.by, blurb: a.blurb, about: a.about, perms: a.perms.slice(), kept: k.includes(a.id), usable: usable(a.id) })); },
    kept: () => kept().slice(),
    keep: id => (live() ? keep(id) : { ok: false, why: "off" }),
    drop: id => live() && drop(id),
    /** Open app `id` on her phone (the phone opens on it). → bool */
    open: id => !!(live() && ctx.phone && ctx.phone.openPhone && ctx.phone.openPhone(ID, { open: id })),
    allow,
    /** Another feature gives apps something to read: sdk.add({ name: "ns.fn", min, max, perm?, gives, doc, eg, fn }) */
    sdk: { add: addRow, rows: () => [...SDK.keys()], version: SDK_VERSION },
    /** 🌳 Can she send an app of hers to the Grove right now? (the relay's yes, her phone) */
    get canPublish() { return live() && GR.can(); },
    /** Open her phone on draft `id`'s "Send it to the Grove" page. It never sends by itself. → bool */
    publish: id => !!(live() && GR.can() && WS.byId(id) && !WS.coached(WS.byId(id)) && ctx.phone && ctx.phone.openPhone && ctx.phone.openPhone(ID, { send: id })),
    /** The apps she is making: [{ id, name, ok, grove: null | "wait" | "live" | "fix" | "down" }] */
    drafts: () => (live() ? WS.list() : []),
    _badges: () => badgeTotals(),
    /** Which phone runs them: her own, or the one on loan from the greenhouse? */
    get loan() { return loan(); },
    debug: { S, RUN, NAV, COACH, api: () => API, loaned: loan, AI: SAY, REG, SDK, SWITCH, HOST, WS, GR, RV, ensure, startApp, stopApp, beat, show, data, forget, granted, usable, register,
        /** (tests) put the six examples on this phone's list too */
        examples() { ensure(); for (const a of EXAMPLES) if (!REG.has(a.id)) register(a); return REG.size; },
        on_(v = true) { SWITCH.on = !!v; }, tier_(n) { TIER = n == null ? null : n === "phone" ? n : Math.max(0, Math.min(3, n | 0)); } },
};
