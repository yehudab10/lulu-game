// features/apps/workshop.js — 📲 THE WORKSHOP: where she makes an app of her own (roadmap 63 stage 2; no server).
//
// A DRAFT is Pip text she owns: it lives on her phone, uses none of her places, runs in the same box as every app
// (lang.js) and reaches nobody else until she sends it to the Grove (grove.js). Four tabs over one text:
//   Try    the app, running, right there          Steps   the same app as cards (steps.js — the model)
//   Pip    the text itself                         Book    every word Pip knows, with an example to copy
// Start from nothing, from one of Kumquat's examples, or from an app on her phone ("Make my own copy").
//
// The folder (index.js) hands in what this needs (`init(H)`): the list of apps, the one that is running, the pages.
import { css } from "../../core/ctx.js";
import { icon, ICONS } from "../../core/icons.js";
import { compile, print, show as showValue, LIMITS } from "./lang.js";
import * as ST from "./steps.js";
import * as UI from "./ui.js";
import { SDK_ROWS, PERMS, LANG_DOCS, PART_DOCS, CORE_DOCS } from "./sdktable.js";
import { split, shape } from "./desk.js";
import { DRAFTS, DESK_DRAFTS, TUNE, TILE_COLOURS, KUMQUAT } from "./data.js";
import { ALL } from "./starter.js";
import * as AI from "./describe.js";          // ✍️ "Describe it" (stage 4): one row on the new page, "Change it" on Try

// ── HOOK (features/appschool: a teacher beside the Workshop) ── every part is optional; nothing plugged in = the Workshop as it is.
//   on(d) → is a lesson running on this draft?            tabs(list) · steps(list) · keep(kind, what) → what is shown while it is
//   before(d): the page is about to be drawn · bar(d) → html (under everything) · drawn(box, d) · click(t, box, d) → true (handled)
//   home(n) / start() → html (the folder's "Made by you" / the "Make an app" page) · tap(t) → true (handled)
//   tile(big) → html (the lessons on a computer's desktop) · going() → is she in the middle of one?
//   loan() → is the classroom's old phone in her hand?    (it runs the apps she makes, nothing else)
export const COACH = {};
const coached = d => !!(COACH.on && safe(() => COACH.on(d), false));

const esc = UI.esc;
const safe = (fn, d) => { try { const v = fn(); return v === undefined ? d : v; } catch (e) { return d; } };
const TABS = [["try", "Try"], ["steps", "Steps"], ["pip", "Pip"], ["book", "Book"]];

css("appsws", `
.pa.pw { flex-shrink: 0; }          /* (as tall as what is in it: the tabs can only stay put inside their own box) */
.pw-tabs { display: flex; gap: 5px; flex: none; order: -3; position: sticky; top: -7px; z-index: 3; margin: -7px -4px 0; padding: 7px 4px 6px; background: #FFF8EE; box-shadow: 0 -14px 0 #FFF8EE; }          /* (…and nothing peeks out above them: the page's own top padding is taller than 7) */          /* (the tabs stay put while a long page scrolls) */
.lphone .btn.pw-tab { flex: 1; min-width: 0; min-height: 38px; padding: 4px 2px; border-radius: 13px; font-size: 13.5px; background: rgba(43, 27, 46, .07); color: var(--ink); box-shadow: none; }
.lphone .btn.pw-tab.on { background: var(--pc, #2FA6A0); color: #fff; }
.lphone .btn.pw-tab.focus { transform: none; box-shadow: 0 0 0 3px var(--pc, #2FA6A0); }
.pw-stage { flex: 1 0 auto; display: flex; flex-direction: column; min-height: 120px; }
.pw-foot { display: flex; gap: 6px; flex: none; } .pw-foot .btn.pa-btn { flex: 1; }
.lphone .btn.pw-card { width: 100%; min-height: 40px; flex: none; display: flex; align-items: center; justify-content: flex-start; gap: 7px; text-align: left; padding: 5px 8px 5px calc(8px + var(--d, 0) * 13px);
  border-radius: 12px; background: #fff; color: var(--ink); font-size: 13px; font-weight: 600; box-shadow: 0 2px 0 rgba(43, 27, 46, .1); }
.lphone .btn.pw-card.focus { transform: none; box-shadow: 0 0 0 3px var(--pc, #2FA6A0); }
.lphone .btn.pw-card.top { margin-top: 6px; background: color-mix(in srgb, var(--pc, #2FA6A0) 12%, #fff); }
.lphone .btn.pw-card.bad { box-shadow: inset 4px 0 0 #E5484D, 0 2px 0 rgba(43, 27, 46, .1); }
.pw-card > i { flex: none; font-style: normal; font-size: 11px; font-weight: 800; letter-spacing: .02em; padding: 3px 7px; border-radius: 9px; color: #fff; background: var(--t, #5C6B7A); white-space: nowrap; }
.pw-card > span { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.t-see { --t: #2FA6A0; } .t-do { --t: #E8833A; } .t-flow { --t: #7A6FD6; } .t-keep { --t: #4A90D9; } .t-part { --t: #5C6B7A; } .t-note { --t: #8D6E63; }
.pw-lab { margin: 6px 4px -3px; font-size: 12.5px; font-weight: 800; opacity: .7; flex: none; display: flex; align-items: center; gap: 6px; }
.pw-lab > span { flex: 1; }
.lphone .btn.pw-mode { flex: none; width: auto; min-height: 26px; padding: 2px 9px; border-radius: 10px; font-size: 11.5px; background: rgba(43, 27, 46, .08); color: var(--ink); box-shadow: none; }
.lphone .btn.pw-mode.on { background: var(--pc, #2FA6A0); color: #fff; }
.pw-hint { margin: -3px 4px 0; font-size: 11.5px; font-weight: 600; opacity: .55; flex: none; }
.pa-in.pw-mono, .pw-code, .pw-eg { font-family: ui-monospace, "SF Mono", Menlo, Consolas, monospace; font-weight: 500; letter-spacing: 0; text-transform: none; }
.pa-in.pw-mono { font-size: 14px; }
.pw-code { width: 100%; box-sizing: border-box; flex: 1 0 auto; min-height: 260px; resize: none; border: 2px solid rgba(43, 27, 46, .16); border-radius: 14px; padding: 9px 10px; font-size: 16px; line-height: 1.4;
  background: #fff; color: var(--ink); outline: none; white-space: pre; overflow: auto; tab-size: 2; }
.pw-code:focus, .pw-code.focus { border-color: var(--pc, #2FA6A0); }
.pw-eg { margin: 0; padding: 8px 10px; border-radius: 12px; background: rgba(43, 27, 46, .07); font-size: 12px; line-height: 1.4; white-space: pre-wrap; overflow-wrap: anywhere; flex: none; }
.pw-icons { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 6px; flex: none; }
.lphone .btn.pw-ic { min-height: 0; padding: 5px 0; border-radius: 13px; background: #fff; box-shadow: 0 2px 0 rgba(43, 27, 46, .1); display: flex; justify-content: center; }
.lphone .btn.pw-ic.on, .lphone .btn.pw-ic.focus { transform: none; box-shadow: 0 0 0 3px var(--pc, #2FA6A0); }
.lphone .btn.pw-col { flex: none; width: 38px; min-width: 38px; height: 38px; min-height: 38px; padding: 0; border-radius: 50%; background: var(--c, #fff); box-shadow: inset 0 -3px 0 rgba(0, 0, 0, .15); color: var(--ink); font-size: 11px; }
.lphone .btn.pw-col.on, .lphone .btn.pw-col.focus { transform: none; box-shadow: 0 0 0 3px #fff, 0 0 0 6px var(--ink); }
.pw-two { display: flex; gap: 6px; flex: none; } .pw-two .btn.pa-btn { flex: 1; }
.pw-bang { position: absolute; top: 2px; right: 8px; width: 18px; height: 18px; border-radius: 50%; background: #E5484D; color: #fff; font-size: 12px; font-weight: 800; line-height: 18px; text-align: center; }
.pa-app { position: relative; }
.pw-plus { width: 50px; height: 50px; border-radius: 15px; border: 2px dashed rgba(43, 27, 46, .3); display: inline-flex; align-items: center; justify-content: center; font-size: 26px; font-weight: 700; opacity: .7; box-sizing: border-box; }
@media (max-height: 520px) { .pw-code { min-height: 150px; } .lphone .btn.pw-tab { min-height: 32px; } .pw-icons { grid-template-columns: repeat(7, minmax(0, 1fr)); } .pw-plus { width: 44px; height: 44px; } }
body.tv .lphone .btn.pw-card { font-size: 18px; min-height: 54px; } body.tv .pw-card > i { font-size: 14px; } body.tv .lphone .btn.pw-tab { font-size: 18px; min-height: 50px; } body.tv .pw-code { font-size: 17px; } body.tv .pw-lab { font-size: 16px; } body.tv .pw-eg { font-size: 16px; }
`);

let H = null;          // the folder's hands (init)
const D = { loaded: false, n: 1, list: [] };
const W = { model: null, key: "", form: null, book: "", sure: "", pipErr: null };

// ── her drafts (their own little store beside the save, like what apps remember) ─────────────────────────────────────
function sync(d) {
    const c = compile(d.src, H.SDK);
    d.ok = c.ok; d.error = c.error;
    if (c.ast) { d.name = c.ast.name; d.glyph = c.ast.icon ? c.ast.icon.glyph : ""; d.colour = c.ast.icon ? c.ast.icon.colour || "" : ""; }
    else { const m = /^\s*app\s+"([^"\n]{1,30})"/m.exec(d.src); d.name = m ? m[1] : d.name || "Untitled"; }
    if (c.ok) H.REG.set(d.id, Object.assign(H.entry({ id: d.id, v: 1, src: d.src, blurb: "" }, c, "you"), { draft: true })); else H.REG.delete(d.id);
}
function load() {
    if (D.loaded) return; D.loaded = true;
    const j = safe(() => JSON.parse(localStorage.getItem(TUNE.draftKey) || "null"), null);
    if (j && typeof j === "object" && Array.isArray(j.list)) {
        D.n = Math.max(1, Math.min(999999, j.n | 0));
        for (const d of j.list.slice(0, TUNE.draftsKept)) if (d && typeof d.src === "string" && d.src.length <= LIMITS.src * 2 && /^my\.\d{1,6}$/.test(d.id) && !D.list.some(x => x.id === d.id)) D.list.push(Object.assign({ id: d.id, src: d.src, at: +d.at || 0 }, /^a[a-z0-9]{5,16}$/.test(d.g) ? { g: d.g, gs: String(d.gs || "") } : {}, d.ai ? { ai: 1 } : {}, d.fresh ? { fresh: true } : {}, d.les ? { les: String(d.les).slice(0, 20) } : {}));          // (les: made in a lesson · g: this draft's app in the Grove · gs: a mark of the text that was sent)
    }
    for (const d of D.list) sync(d);
}
/** Her drafts as they are kept (and as they ride along in a save code). */
const pack = () => ({ n: D.n, list: D.list.map(d => Object.assign({ id: d.id, src: d.src, at: d.at }, d.g ? { g: d.g, gs: d.gs } : {}, d.ai ? { ai: 1 } : {}, d.fresh ? { fresh: true } : {}, d.les ? { les: d.les } : {})) });
function write() { return safe(() => { localStorage.setItem(TUNE.draftKey, JSON.stringify(pack())); return true; }, false); }
const titled = src => { const m = /^\s*app\s+"([^"\n]{1,30})"/m.exec(src); return m ? m[1] : ""; };
/** 📥 A save code came in from another device: her apps from there join the ones that are here. Nothing is lost: the same app = the newer text; two
 *  different ones under one number = the one that was here gets a new number (her phone's pictures, in the save, mean the one that came). → { old number: new } */
function merge(v) {
    const good = d => !!d && typeof d.src === "string" && /^my\.\d{1,6}$/.test(d.id), come = v && Array.isArray(v.list) ? v.list.filter(good) : [], moved = {}; if (!come.length) return moved;
    const j = safe(() => JSON.parse(localStorage.getItem(TUNE.draftKey) || "null"), null), list = j && Array.isArray(j.list) ? j.list.filter(good) : []; let n = Math.max(1, (j && j.n) | 0, v.n | 0);
    for (const d of come.concat(list)) n = Math.max(n, +d.id.slice(3) + 1);
    for (const d of come) {
        const k = list.findIndex(x => x.id === d.id), mine = list[k]; if (!mine) { if (!list.some(x => x.src === d.src)) list.push(d); continue; } if (mine.src === d.src) continue;
        if (titled(mine.src) === titled(d.src)) { if ((+d.at || 0) > (+mine.at || 0)) list[k] = d; } else { list[k] = d; moved[d.id] = "my." + n; list.push(Object.assign({}, mine, { id: "my." + n++ })); }
    }
    safe(() => localStorage.setItem(TUNE.draftKey, JSON.stringify({ n, list }))); D.loaded = false; D.list.length = 0; return moved;
}
/** Room for her own apps: at least the same for everybody (never fewer than her phone did), more with a better computer; without computers it is the phone's. */
const cap = () => (H.moved() ? Math.max(DESK_DRAFTS, H.room(), DRAFTS[H.tier()] || 0) : DRAFTS[H.tier()] || (COACH.loan && COACH.loan() ? 1 : 0));
/** What she hears when there is no room for one more. */
const full = () => (H.moved() ? `There is room for ${cap()} apps of your own. Delete one to start another.` : `Your phone keeps ${cap()} apps of your own.`);
/** Her own apps that use one of those places (an app made in a lesson — `les` — uses none: a full phone never stops a lesson). */
const used = () => D.list.filter(d => !d.les).length;
const byId = id => D.list.find(d => d.id === id) || null;
const cur = () => byId(H.NAV.id);
/** New text for a draft (the app, if it is running, stops: Try starts the new one). canon: tidy it when it is right. */
function setSrc(d, src, canon) {
    if (H.RUN.app && H.RUN.app.id === d.id) H.stopApp();
    src = String(src).replace(/\r\n?/g, "\n").slice(0, LIMITS.src * 2);
    if (canon) { const c = compile(src, H.SDK); if (c.ast) src = print(c.ast); }
    d.src = src; d.at = Date.now(); sync(d); W.model = null;
    if (!write()) H.toast(H.moved() ? "Its storage is full: this change may not be kept." : "Your phone's storage is full: this change may not be kept.");
}
function create(src, tab, les) {
    load();
    if (!les && used() >= cap()) return null;
    const d = { id: "my." + D.n++, src: String(src), at: Date.now() }; if (les) d.les = les;
    if (H.away()) d.fresh = true;          // (a copy made on the phone waits at the computer, with "New" on it)
    D.list.push(d); sync(d); write();
    if (!H.away()) open(d.id, tab);
    return d;
}
/** One that was written for her (describe.js): kept even when the phone filled up meanwhile. ai: 1 stays on it — the reviewers are told. */
function add(src, o = {}) { load(); const d = Object.assign({ id: "my." + D.n++, src: String(src), at: Date.now() }, o); D.list.push(d); sync(d); write(); return d; }
function destroy(id) {
    const i = D.list.findIndex(d => d.id === id); if (i < 0) return false;
    if (H.RUN.app && H.RUN.app.id === id) H.stopApp();
    D.list.splice(i, 1); H.REG.delete(id); H.forget(id); H.ungrant(id); write(); W.model = null;
    return true;
}
/** Go to a draft's page. */
function open(id, tab) {
    load(); const d = byId(id); if (!d || H.away()) return false;
    const N = H.NAV; N.page = "make"; N.id = id; N.tab = tab || (d.ok ? "try" : "steps"); N.card = null; N.add = null; N.pick = null; N.peek = false; N.ask = false;
    W.form = null; W.sure = ""; W.pipErr = null; if (d.fresh) { d.fresh = false; write(); } H.opened(id);
    return true;
}
function model(d) {
    const key = d.id + "\n" + d.src;
    if (!W.model || W.key !== key) { W.model = ST.outline(d.src, H.SDK); W.key = key; }
    return W.model;
}

// ── pieces ───────────────────────────────────────────────────────────────────────────────────────────────────────────
const btn = (label, what, cls = "") => `<button class="btn pa-btn ${cls}" data-do="${what}">${esc(label)}</button>`;
const lineOf = e => (e && e.ln ? "Line " + e.ln + ": " : "") + (e ? e.message : "");
function tabsHtml(tab, d) { const k = H.desk(), all = !k ? TABS : k.both ? TABS.filter(t => t[0] !== "try") : TABS.map(t => (t[0] === "try" ? ["try", "App"] : t)); return `<div class="pw-tabs">${(d && coached(d) && COACH.tabs ? COACH.tabs(all) : all).map(([id, nm]) => `<button class="btn pw-tab${id === tab ? " on" : ""}" data-tab="${id}">${nm}</button>`).join("")}</div>`; }

// — Try —
/** What the running app holds in its variables, and what it keeps for next time. */
function peekHtml() {
    const rt = H.RUN.rt, g = rt && rt.g ? rt.g.v : null, ks = g ? Object.keys(g) : [], saved = H.RUN.ms ? safe(() => Object.keys(H.RUN.ms.json()), []) : [];
    let h = `<p class="pa-sec">What it remembers right now</p>`;
    h += ks.length ? ks.map(k => `<div class="pa-rowd"><span class="lp-tx"><b>${esc(k)}</b><small>${esc(showValue(g[k]).slice(0, 160))}</small></span></div>`).join("") : `<p class="lp-note">This app has no variables.</p>`;
    if (saved.length) h += `<p class="pa-sec">Kept for next time</p>` + saved.map(k => `<div class="pa-rowd"><span class="lp-tx"><b>${esc(k)}</b></span></div>`).join("");
    return h;
}
function tryHtml(d) {
    if (H.NAV.peek) return peekHtml() + btn("Back to the app", "unpeek", "b-primary");
    if (!d.ok) return `<div class="lp-card pa-err"><b>It can't run yet</b><small>${esc(lineOf(d.error))}</small></div>` + btn("Show me where", "fix", "b-primary") + `<p class="lp-note">Half-built is fine. Fix this one thing and Try runs it.</p>`;
    if (coached(d)) return `<div class="pw-stage" id="pwStage"></div><div class="pw-foot">${btn("Start again", "restart", "b-quiet b-small")}</div>`;          // (in a lesson: nothing but the lesson — not sent, not changed by a sentence)
    return `<div class="pw-stage" id="pwStage"></div><div class="pw-foot">${btn("Start again", "restart", "b-quiet b-small")}${btn("Variables", "peek", "b-quiet b-small")}${AI.live() ? btn("Change it", "say", "b-primary b-small") : ""}</div>` +
        (W.undo && W.undo.id === d.id ? btn("Put it back the way it was", "undo", "b-quiet b-small") : "") + H.grove.strip(d);
}

// — on a computer: the phone drawn beside the code —
const mini_ = d => (H.desk() && !H.desk().both && H.NAV.tab !== "try");
/** What is under the drawn phone: the running app's buttons, the Grove, and whether her own phone runs it. */
function ctlHtml(d) {
    const again = d.ok ? btn("Start again", "restart", "b-quiet b-small") : ""; if (coached(d)) return again ? `<div class="pw-foot">${again}</div>` : "";
    return `<div class="pw-foot">${again}${d.ok ? (H.NAV.peek ? btn("Back to the app", "unpeek", "b-quiet b-small") : btn("Variables", "peek", "b-quiet b-small")) : ""}${AI.live() ? btn("Change it", "say", "b-primary b-small") : ""}</div>` +
        (W.undo && W.undo.id === d.id ? btn("Put it back the way it was", "undo", "b-quiet b-small") : "") + (d.ok ? H.grove.strip(d) : "") +
        `<p class="lp-note" id="lcMine">${H.lent() ? "It's on the greenhouse's phone too." : H.tier() >= 1 ? "It's on your phone too, in Apps." : "For your own phone: a Kumquat 7 or up."}</p>`;
}
function deskHtml(d, tab) {
    const N = H.NAV, mini = mini_(d), bad = `<div class="lp-card pa-err"><b>It can't run yet</b><small>${esc(lineOf(d.error))}</small></div>` + btn("Show me where", "fix", "b-primary") + `<p class="lp-note">Half-built is fine. Fix this one thing and it runs.</p>`;
    const code = tab === "try" ? N.code || "steps" : tab;
    return split({ code: code === "steps" ? stepsHtml(d) : code === "pip" ? pipHtml(d) : bookHtml(), stage: !d.ok ? bad : N.peek ? peekHtml() : null, ctl: ctlHtml(d), mini, name: esc(d.name), ok: d.ok, say: d.ok ? "It runs" : "One thing to fix",
        hd: AI.live() && !coached(d) ? btn("Change it", "say", "b-primary b-small") : "", tail: tabsHtml(H.desk().both ? code : tab, d) + (coached(d) && COACH.bar ? COACH.bar(d) : "") });
}

// — Steps —
function field(f, plain) {
    const lab = (extra = "") => !f.label && !extra ? "" : `<p class="pw-lab"><span>${esc(f.label)}</span>${extra}</p>`;
    switch (f.type) {
        case "expr": {
            const two = f.modes.length > 1, words = f.v.mode === "words";
            const modes = two && !(plain && words) ? `<button class="btn pw-mode${words ? " on" : ""}" data-mode="${f.key}:words">Words</button><button class="btn pw-mode${words ? "" : " on"}" data-mode="${f.key}:pip">Pip</button>` : "";
            const puts = words && f.vars && f.vars.length ? `<div class="pa-chips pw-puts">${f.vars.slice(0, 6).map(v => `<button class="btn pa-chip" data-put="${f.key}:${esc(v)}">+ ${esc(v)}</button>`).join("")}</div>` : "";
            return lab(modes) + `<input class="pa-in nav${words ? "" : " pw-mono"}" data-k="${f.key}" value="${esc(f.v.text)}" maxlength="400" autocomplete="off" autocapitalize="${words ? "sentences" : "off"}" autocorrect="off" spellcheck="false" enterkeyhint="done">` +
                (f.hint && !words ? `<p class="pw-hint">${esc(f.hint)}</p>` : two && !words ? `<p class="pw-hint">Pip: a variable, a sum, or words in "quotes" joined with ..</p>` : "") + puts;
        }
        case "name": case "text": case "num":
            return lab() + `<input class="pa-in nav${f.type === "name" ? " pw-mono" : ""}" data-k="${f.key}" value="${esc(f.v)}" maxlength="${f.max || 40}" autocomplete="off" autocapitalize="${f.type === "text" ? "sentences" : "off"}" autocorrect="off" spellcheck="false" ${f.type === "num" ? 'inputmode="decimal"' : ""} enterkeyhint="done">`;
        case "styles": return lab() + `<div class="pa-chips">${f.options.map(o => `<button class="btn pa-chip${f.v.includes(o) ? " on" : ""}" data-sty="${f.key}:${o}">${o}</button>`).join("")}</div>`;
        case "choice": return lab() + `<div class="pa-chips">${f.options.map((o, i) => `<button class="btn pa-chip${o.v === f.v ? " on" : ""}" data-ch="${f.key}:${i}">${esc(o.label)}</button>`).join("")}</div>`;
        case "icon": return lab() + `<button class="btn lp-row pa-row" data-pick="${f.key}">${UI.tile(f.v || "sparkle", W.form && W.form.colour, "x", "sm")}<span class="lp-tx"><b>${esc(f.v || "None yet")}</b><small>Tap to choose a picture</small></span></button>`;
        case "colour": return lab() + `<div class="pa-chips">${TILE_COLOURS.map(c => `<button class="btn pw-col${f.v.toLowerCase() === c.toLowerCase() ? " on" : ""}" style="--c:${c}" data-col="${f.key}:${c}" aria-label="color ${c}"></button>`).join("")}<button class="btn pw-col${f.v ? "" : " on"}" data-col="${f.key}:" aria-label="the phone picks">auto</button></div>`;
    }
    return "";
}
function stepsHtml(d) {
    const m = model(d), N = H.NAV;
    if (!m.ok) return `<div class="lp-card pa-err"><b>Steps can't read this app yet</b><small>${esc(lineOf(m.error))}</small></div>` + btn("Fix it in Pip", "topip", "b-primary");
    if (N.pick) {
        const f = W.form && W.form.fields.find(x => x.key === N.pick), on = f ? f.v : "";
        return `<p class="pa-sec">Choose a picture</p><div class="pw-icons">${ICONS.map(n => `<button class="btn pw-ic${n === on ? " on" : ""}" data-icon="${esc(n)}" aria-label="${esc(n)}">${UI.tile(n, "#5C6B7A", n, "sm")}</button>`).join("")}</div>`;
    }
    if (N.add) {
        const all = ST.choices(m, N.add.ln, N.add.where), list = coached(d) && COACH.steps ? COACH.steps(all, N.add) : all; let h = "", g = "";
        for (const p of list) { if (p.group !== g) { g = p.group; h += `<p class="pa-sec">${esc(g)}</p>`; } h += `<button class="btn lp-row pa-row" data-add="${p.id}"><span class="lp-tx"><b>${esc(p.name)}</b><small>${esc(p.say)}</small></span></button>`; }
        return h;
    }
    if (N.card != null) {
        if (!W.form || W.form.ln !== N.card) { const f = ST.form(m, N.card); if (!f) { N.card = null; return stepsHtml(d); } W.form = f; W.form.colour = (f.fields.find(x => x.type === "colour") || {}).v || ""; }
        const f = W.form, on = coached(d) && COACH.keep, can = k => !on || COACH.keep("do", k, f), shown = f.fields.filter(x => (!x.when || x.when(f)) && (!on || COACH.keep("blank", x.key, f)));
        let h = `<p class="pa-sec">${esc(f.title)}</p>`;
        if (W.form.err) h += `<div class="lp-card pa-err"><b>That doesn't work yet</b><small>${esc(W.form.err)}</small></div>`;
        else if (f.bad) h += `<div class="lp-card pa-err"><b>This step has a mistake</b><small>${esc(f.bad)}</small></div>`;
        h += shown.map(x => field(x, on)).join("");
        if (shown.length) h += btn("Save", "save", "b-primary");
        if (f.can.inside && can("inside")) h += btn("Add a step inside it", "inside");
        if (f.can.after && can("after")) h += btn(f.kind === "app" ? "Add a part to the app" : "Add a step after it", f.kind === "app" ? "addtop" : "after");
        if (f.can.move && can("move")) h += `<div class="pw-two">${btn("Move up", "up", "b-quiet b-small")}${btn("Move down", "down", "b-quiet b-small")}</div>`;
        if ((f.can.copy || f.can.remove) && can("remove")) h += `<div class="pw-two">${f.can.copy ? btn("Make a copy", "copy", "b-quiet b-small") : ""}${f.can.remove ? btn(W.sure === "card" ? "Really take it out?" : "Take it out", "remove", "b-danger b-small") : ""}</div>`;
        return h;
    }
    let h = "";
    if (m.error) h += `<div class="lp-card pa-err"><b>One thing to fix</b><small>${esc(lineOf(m.error))}</small></div>`;
    h += m.cards.map(c => `<button class="btn pw-card t-${c.tone}${c.depth === 0 && c.opens ? " top" : ""}${c.bad ? " bad" : ""}" style="--d:${Math.min(c.depth, 8)}" data-ln="${c.ln}"><i>${esc(c.chip)}</i><span>${esc(c.text)}</span></button>`).join("");
    return h + (coached(d) && COACH.keep && !COACH.keep("do", "addtop", null) ? "" : btn("Add a part: a screen, a variable…", "addtop", "b-quiet"));
}

// — Pip —
function pipHtml(d) {
    const e = W.pipErr || (d.ok ? null : d.error);
    return `<textarea class="pw-code nav" id="pwCode" maxlength="${LIMITS.src}" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false">${esc(d.src)}</textarea>` +
        (e ? `<div class="lp-card pa-err"><b>One thing to fix</b><small>${esc(lineOf(e))}</small></div>` : "") +
        `<div class="pw-two">${btn("Save", "pipsave", "b-primary")}${btn("Copy all", "pipcopy", "b-quiet")}</div>` +
        `<p class="lp-note">This is the whole app. Steps shows the same thing as cards: change it in either one.</p>` +
        btn(W.sure === "app" ? "Really delete this app?" : "Delete this app", "del", "b-danger b-small");
}

// — the Book —
function bookRows() {
    const rows = [];
    for (const [a, b] of LANG_DOCS) rows.push({ g: "Pip, the language", t: a.replace(/`/g, ""), d: b.replace(/`/g, "").replace("{timers}", LIMITS.timers), eg: "" });
    for (const k of Object.keys(PART_DOCS)) rows.push({ g: "On the screen", t: k, d: PART_DOCS[k][1].replace(/`/g, ""), eg: PART_DOCS[k][0] });
    for (const r of SDK_ROWS) rows.push({ g: "The game", t: r.name + "()", d: r.doc, eg: r.eg || "", gives: r.gives, perm: r.perm && PERMS[r.perm] ? PERMS[r.perm].name : "", act: !!r.act });
    for (const [ns, list] of CORE_DOCS) rows.push({ g: "Sums, words and lists", t: ns === "(plain)" ? "anywhere" : ns + ".…", d: list, eg: "" });
    return rows;
}
let BOOK = null;
function bookHtml() {
    BOOK = BOOK || bookRows(); let h = "", g = "";
    BOOK.forEach((r, i) => {
        if (r.g !== g) { g = r.g; h += `<p class="pa-sec">${esc(g)}</p>`; }
        const open = W.book === String(i);
        h += `<button class="btn lp-row pa-row" data-book="${i}" aria-expanded="${open}"><span class="lp-tx"><b class="pw-mono">${esc(r.t)}</b>${open ? "" : `<small>${esc(r.d)}</small>`}</span></button>`;
        if (open) h += `<p class="pa-t">${esc(r.d)}</p>` + (r.gives ? `<p class="pa-t s-dim">Gives: ${esc(r.gives)}${r.perm ? " · she is asked first: " + esc(r.perm) : ""}${r.act ? " · only when she presses something" : ""}</p>` : "") + (r.eg ? `<pre class="pw-eg">${esc(r.eg)}</pre>` + btn("Copy the example", "egcopy", "b-quiet b-small") : "");
    });
    return h;
}

// ── the pages ────────────────────────────────────────────────────────────────────────────────────────────────────────
const go = (o, sel) => { const a = H.api(); if (!a) return; a.refresh(o); if (sel) a.focus(sel); };
function clip(text) { safe(() => navigator.clipboard.writeText(text).catch(() => { })); H.toast("Copied."); }
/** Read what she typed into the card's blanks (before anything redraws). */
function gather(box) {
    if (!W.form) return;
    box.querySelectorAll("input[data-k]").forEach(inp => {
        const f = W.form.fields.find(x => x.key === inp.dataset.k); if (!f) return;
        if (f.type === "expr") { if (inp.value !== f.v.text) f.v = { mode: f.v.mode, text: inp.value }; } else f.v = inp.value;
    });
}
function after(d, r, then) {
    if (!r.ok) { if (W.form) W.form.err = r.error ? r.error.message : "That didn't work."; else H.toast(r.error ? r.error.message : "That didn't work."); go(); return false; }
    setSrc(d, r.src, false); W.form = null; W.sure = "";
    then(r); return true;
}
// typing: the game's keys must not hear it; Enter / Esc leaves a blank; Tab in the text is two spaces
export function typing(box) {
    for (const ev of ["keydown", "keyup", "keypress"]) box.addEventListener(ev, e => {
        const inp = e.target && e.target.closest && e.target.closest("input.pa-in, textarea.pw-code"); if (!inp || inp.closest("#pwStage")) return;
        e.stopPropagation();
        if (ev !== "keydown") return;
        if (e.key === "Escape" || (e.key === "Enter" && inp.tagName === "INPUT")) { e.preventDefault(); inp.blur(); }
        else if (e.key === "Tab" && inp.tagName === "TEXTAREA") { e.preventDefault(); const a = inp.selectionStart, b = inp.selectionEnd; inp.value = inp.value.slice(0, a) + "  " + inp.value.slice(b); inp.selectionStart = inp.selectionEnd = a + 2; }
    });
}
function drawMake(el, d) {
    if (coached(d) && COACH.before) COACH.before(d);
    const N = H.NAV, desk = H.desk(), tab = N.tab, box = document.createElement("div");
    if (tab !== "try") N.code = tab; else if (coached(d)) N.code = "steps";
    const code = desk && desk.both && tab === "try" ? N.code || "steps" : tab;          // (side by side: the code is there while she plays)
    box.className = "pa pw" + (desk ? ` lc-make ${shape(desk, tab)}${coached(d) && desk.both ? " one" : ""}` : ""); box.style.setProperty("--pc", UI.colourOf(d.colour, d.id));
    if (desk) box.innerHTML = deskHtml(d, tab);
    else box.innerHTML = (tab === "try" ? tryHtml(d) : tab === "steps" ? stepsHtml(d) : tab === "pip" ? pipHtml(d) : bookHtml()) + tabsHtml(tab, d) + (coached(d) && COACH.bar ? COACH.bar(d) : "");
    el.appendChild(box);
    if ((desk || tab === "try") && d.ok && !N.peek) { const st = box.querySelector("#pwStage"); if (H.startApp(d.id, true) === true && st) H.drawApp(st); }

    if (coached(d) && COACH.drawn) COACH.drawn(box, d);

    box.addEventListener("click", e => {
        const t = e.target.closest ? e.target : e.target.parentNode; if (!t || !t.closest) return;
        if (COACH.click && COACH.click(t, box, d) === true) return;
        if (t.closest("#pwStage")) return;                      // (the running app hears its own taps)
        const q = sel => t.closest(sel);
        const inp = q("input.pa-in, textarea.pw-code"); if (inp) { inp.focus(); return; }
        let x;
        if ((x = q("[data-tab]"))) {
            gather(box); const code = box.querySelector("#pwCode"); if (code && code.value !== d.src) setSrc(d, code.value, false);
            N.tab = x.dataset.tab; N.card = null; N.add = null; N.pick = null; N.peek = false; W.form = null; W.sure = ""; W.pipErr = null;
            return go({ top: true });
        }
        const m = code === "steps" ? model(d) : null;
        if (desk && desk.both && code !== tab && q(".lc-code")) N.tab = code;          // (she turned to the code)
        if ((x = q("[data-ln]"))) { N.card = +x.dataset.ln; W.form = null; W.sure = ""; return go({ top: true }); }
        if ((x = q("[data-mode]"))) { gather(box); const [k, mode] = x.dataset.mode.split(":"), f = W.form.fields.find(y => y.key === k); if (f && f.v.mode !== mode) f.v = { mode, text: f.v.text }; return go(); }
        if ((x = q("[data-put]"))) {          // (a variable among her words: `{count}`, where the cursor is)
            gather(box); const [k, v] = x.dataset.put.split(":"), f = W.form.fields.find(y => y.key === k), inp = box.querySelector(`input[data-k="${k}"]`); if (!f || !inp) return;
            const old = f.v.text, at = document.activeElement === inp && inp.selectionStart != null ? inp.selectionStart : old.length, a = old.slice(0, at), b = old.slice(at);
            f.v = { mode: "words", text: a + (a && !/\s$/.test(a) ? " " : "") + "{" + v + "}" + (b && !/^\s/.test(b) ? " " : "") + b }; return go();
        }
        if ((x = q("[data-sty]"))) { gather(box); const [k, w] = x.dataset.sty.split(":"), f = W.form.fields.find(y => y.key === k); if (f) f.v = f.v.includes(w) ? f.v.filter(y => y !== w) : f.v.concat([w]); return go(); }
        if ((x = q("[data-ch]"))) { gather(box); const [k, i] = x.dataset.ch.split(":"), f = W.form.fields.find(y => y.key === k); if (f && f.options[+i]) f.v = f.options[+i].v; return go(); }
        if ((x = q("[data-col]"))) { gather(box); const i = x.dataset.col.indexOf(":"), f = W.form.fields.find(y => y.key === x.dataset.col.slice(0, i)); if (f) { f.v = x.dataset.col.slice(i + 1); W.form.colour = f.v; } return go(); }
        if ((x = q("[data-pick]"))) { gather(box); N.pick = x.dataset.pick; return go({ top: true }); }
        if ((x = q("[data-icon]"))) { const f = W.form && W.form.fields.find(y => y.key === N.pick); if (f) f.v = x.dataset.icon; const k = N.pick; N.pick = null; return go({ top: true }, `[data-pick="${k}"]`); }
        if ((x = q("[data-add]"))) { const a = N.add; N.add = null; return void after(d, ST.add(m, a.ln, a.where, x.dataset.add), r => { N.card = r.ln; go({ top: true }); }); }
        if ((x = q("[data-book]"))) {
            const i = x.dataset.book; W.book = W.book === i ? "" : i; go(undefined, `[data-book="${i}"]`);
            const row = W.book && el.querySelector(`[data-book="${i}"]`), sc = row && row.closest(".lc-code, .lp-appbody");          // (what just opened is under the row: bring the row up so it shows)
            if (sc) sc.scrollTop += row.getBoundingClientRect().top - sc.getBoundingClientRect().top - 52;
            return;
        }
        if (!(x = q("[data-do]"))) return;
        const what = x.dataset.do;
        if (what !== "remove" && what !== "del") W.sure = "";
        switch (what) {
            case "grove": H.grove.openSend(d.id); return go({ top: true });
            case "restart": H.stopApp(); return go({ top: true });
            case "say": AI.open(d); return go({ top: true });
            case "undo": { const u = W.undo; W.undo = null; if (u && u.id === d.id) setSrc(d, u.src, false); return go({ top: true }); }
            case "peek": N.peek = true; return go({ top: true });
            case "unpeek": N.peek = false; return go({ top: true });
            case "fix": case "topip": {
                const mm = model(d), ln = d.error && d.error.ln, c = what === "fix" && mm.ok && mm.cards.find(y => y.ln === ln);
                if (c) { N.tab = "steps"; N.card = c.ln; W.form = null; } else if (what === "fix" && mm.ok) { N.tab = "steps"; N.card = null; } else N.tab = "pip";
                N.peek = false; return go({ top: true });
            }
            case "save": gather(box); return void after(d, ST.save(m, N.card, W.form.fields), r => { N.card = null; go({ top: true }, r.ln ? `[data-ln="${r.ln}"]` : null); });
            case "inside": case "after": N.add = { ln: N.card, where: what }; return go({ top: true });
            case "addtop": N.add = { ln: 0, where: "top" }; return go({ top: true });
            case "up": case "down": return void after(d, ST.move(m, N.card, what === "up" ? -1 : 1), r => { N.card = r.ln; go(undefined, `[data-do="${what}"]`); });
            case "copy": return void after(d, ST.copy(m, N.card), r => { N.card = null; go({ top: true }, r.ln ? `[data-ln="${r.ln}"]` : null); });
            case "remove":
                if (W.sure !== "card") { W.sure = "card"; return go(undefined, `[data-do="remove"]`); }
                return void after(d, ST.remove(m, N.card), () => { N.card = null; go({ top: true }); });
            case "pipsave": {
                const code = box.querySelector("#pwCode"), text = code ? code.value : d.src, c = compile(text, H.SDK);
                setSrc(d, text, true); W.pipErr = c.ok ? null : c.error;
                H.toast(c.ok ? "Saved. It runs." : "Saved, with one thing to fix."); return go();
            }
            case "pipcopy": { const code = box.querySelector("#pwCode"); return clip(code ? code.value : d.src); }
            case "egcopy": { const r = BOOK && BOOK[+W.book]; if (r) clip(r.eg); return; }
            case "del":
                if (W.sure !== "app") { W.sure = "app"; return go(undefined, `[data-do="del"]`); }
                destroy(d.id); H.toast("Deleted."); return H.goHome("new");
        }
    });
    typing(box);
    box.addEventListener("change", e => { const code = e.target && e.target.id === "pwCode" ? e.target : null; if (code && code.value !== d.src && cur() === d) setSrc(d, code.value, false); });
}
function drawNew(el) {
    load(); H.ensure();
    const n = used(), c = cap(), over = n >= c;
    let h = `<div class="pa" style="--pc:#7A6FD6">${COACH.start ? COACH.start() : ""}<p class="pa-sec">Make an app · ${n} of ${c}</p>`;
    if (over) h += `<p class="lp-note">${H.moved() ? esc(full()) : `Your phone keeps ${c} apps of your own. Delete one to start another. A bigger ${esc(KUMQUAT)} keeps more.`}</p>`;
    else {
        h += `<p class="pa-t s-dim">Start from one that works and change it. ${H.grove.can() ? "Nobody else sees it until you send it to the Grove." : "Nobody else sees what you make here."}</p>`;
        h += AI.rowHtml();
        h += `<button class="btn lp-row pa-row" data-new="blank">${UI.tile("sparkle", "#7A6FD6", "blank")}<span class="lp-tx"><b>Start from nothing</b><small>One screen, one button</small></span></button>`;
        h += ALL.map((a, i) => { const r = H.REG.get(a.id) || safe(() => { const c2 = compile(a.src, H.SDK); return { name: c2.ast.name, glyph: c2.ast.icon ? c2.ast.icon.glyph : "", colour: c2.ast.icon ? c2.ast.icon.colour : "" }; }, { name: a.id }); return `<button class="btn lp-row pa-row" data-new="${i}">${UI.tile(r.glyph, r.colour, a.id)}<span class="lp-tx"><b>${esc(r.name)}</b><small>${esc(a.blurb)}</small></span></button>`; }).join("");
    }
    el.innerHTML = h + `</div>`;
    el.firstChild.addEventListener("click", e => {
        if (COACH.tap && COACH.tap(e.target) === true) return;
        const x = e.target.closest("[data-new]"); if (!x) return;
        if (x.dataset.new === "say") { AI.open(null); return go({ top: true }); }
        const src = x.dataset.new === "blank" ? ST.BLANK : ST.remix(ALL[+x.dataset.new].src, H.SDK, D.list.map(y => y.name));
        if (!create(src, "try")) H.toast(full());
        go({ top: true });
    });
}
/** The folder asks: draw the Workshop's page (false = not mine: go home). */
function draw(el) {
    load();
    AI.wake();
    if (H.NAV.page === "say") { if (!AI.live() && !AI.AI.job) H.NAV.page = "new"; else { AI.draw(el); return true; } }
    if (H.NAV.page === "new") { drawNew(el); return true; }
    const d = cur(); if (!d) return false;
    drawMake(el, d); return true;
}
/** ○ / ‹ inside the Workshop. → true (handled) */
function back() {
    const N = H.NAV;
    if (N.page === "say") return AI.back();
    if (N.page === "new") { H.goHome("new"); return true; }
    const d = cur(); if (!d) { H.goHome(); return true; }
    if (N.pick) { const k = N.pick; N.pick = null; go({ top: true }, `[data-pick="${k}"]`); return true; }
    if (N.add) { N.add = null; go({ top: true }); return true; }
    if (N.card != null) { const ln = N.card; N.card = null; W.form = null; W.sure = ""; go({ top: true }, `[data-ln="${ln}"]`); return true; }
    if (N.peek) { N.peek = false; go({ top: true }); return true; }
    if (N.tab === "try" && H.RUN.rt && H.RUN.app && H.RUN.app.id === d.id && H.RUN.rt.back()) { H.show(); return true; }
    const code = document.getElementById("pwCode"); if (N.tab === "pip" && code && code.value !== d.src) setSrc(d, code.value, false);
    H.stopApp(); H.goHome(d.id); return true;
}
/** The same on a phone when there are computers: the apps she made, to run. (The row that says where making went is the folder's.) */
function mineHtml() {
    load(); AI.wake(); const busy = AI.cellHtml(); if (!D.list.length && !busy) return "";
    return `<p class="pa-sec">Made by you</p><div class="pa-grid">${D.list.map(d => `<button class="btn pa-app${d.ok ? "" : " off"}" data-draft="${esc(d.id)}">${UI.tile(d.glyph, d.colour, d.id)}${d.fresh ? `<i class="pw-new">New</i>` : d.ok ? H.grove.mark(d) : `<i class="pw-bang">!</i>`}<small>${esc(d.name)}</small></button>`).join("")}${busy}</div>`;
}
/** The folder's front page: her own apps (and the way in). */
function homeHtml() {
    if (H.away()) return mineHtml();
    load(); AI.wake();
    const c = cap(), u = used(), busy = AI.cellHtml(), school = COACH.home ? COACH.home(D.list.length) : ""; if (!c && !D.list.length) return school;
    const cell = d => `<button class="btn pa-app" data-draft="${esc(d.id)}">${UI.tile(d.glyph, d.colour, d.id)}${d.fresh ? `<i class="pw-new">New</i>` : d.ok ? H.grove.mark(d) : `<i class="pw-bang">!</i>`}<small>${esc(d.name)}</small></button>`;
    if (!D.list.length && !busy) return school + `<p class="pa-sec">Made by you</p><button class="btn lp-row pa-row" data-wide="1" data-draft="new">${UI.tile("sparkle", "#7A6FD6", "new")}<span class="lp-tx"><b>Make your own app</b><small>Start from one that works and change it</small></span></button>`;
    return school + `<p class="pa-sec">Made by you${u ? ` · ${u} of ${c}` : ""}</p><div class="pa-grid">${D.list.map(cell).join("")}${busy}${u < c ? `<button class="btn pa-app" data-draft="new"><span class="pw-plus">+</span><small>New</small></button>` : ""}</div>` +
        (u >= c ? `<p class="lp-note" id="pwFull">Your phone keeps ${c} apps of your own. Delete one to make another${c < DRAFTS[DRAFTS.length - 1] ? `; a bigger ${esc(KUMQUAT)} keeps more` : ""}.</p>` : "");
}

export function init(hands) {
    H = hands;
    const WS = {
        draw, back, homeHtml, open, create, destroy, load, write, pack: () => { load(); return pack(); }, merge,
        /** Her draft at a line of its text: that card in Steps (or the text itself when Steps can't read it). */
        atLine(d, ln) { open(d.id, "steps"); const m = model(d); if (!m.ok) { H.NAV.tab = "pip"; return; } let c = null; for (const y of m.cards) if (y.ln <= ln && (!c || y.ln >= c.ln)) c = y; if (c && ln > 0) H.NAV.card = c.ln; },
        /** A copy of app `id` to change (→ its page), or null when her phone is full of her own. */
        remix(id) { load(); const a = H.REG.get(id); if (!a) return null; return create(ST.remix(a.src, H.SDK, D.list.map(y => y.name)), "try"); },
        newPage() { load(); const N = H.NAV; N.page = "new"; N.ask = false; },
        list: () => { load(); return D.list.map(d => ({ id: d.id, name: d.name, ok: d.ok, ai: d.ai ? 1 : 0, grove: H.grove.state(d) })); },
        cap, full, used: () => { load(); return used(); }, byId: id => { load(); return byId(id); }, setSrc, model, W, D, coached, add, room: () => { load(); return used() < cap(); },
    };
    AI.init(H, WS); return WS;
}
