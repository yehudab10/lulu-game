// features/apps/describe.js — ✍️ "DESCRIBE IT" (roadmap 63 stage 4, ci/appdescribe; the owner, 2026-12-23): she says in a sentence what app she
// wants, the relay (server/appsai.mjs) has it written in Pip, and it lands as an ordinary draft in her Workshop, running. "Change it" does the
// same to a draft she has. The Workshop owns the drafts and the pages; this file owns one page (NAV.page "say") and the talk with the relay.
//
// `draw(el)` fills whatever box it is given, any width; the way back is `back()`, called by whoever owns the box. Players read "tries", never "builds" (the owner).
//
// NOTHING SHOWS while the relay's switch is off, on an old relay, or in Dina's mode (there are no Apps there). Her sentence goes to the relay
// when she presses the button, and is kept nowhere: not in the save, not in storage. Before her first use one screen says who reads it.
// She may put the phone away: the relay goes on, this file fetches it, the draft waits in the folder with "New" on it. A reload finds it too
// (localStorage lulu3dAppSay: that she read the notice, and the id of the build that is going).
//
//   GET /appsai/config · POST hello, build, job, stop, ad/ticket, ad/done     (a ?test page only talks to a relay it names: &mpurl=)
import { css, ctx } from "../../core/ctx.js";
import { MP_URL } from "../multiplayer/net.js";
import * as UI from "./ui.js";
import { DESCRIBE } from "./data.js";
import * as WEB from "./webads.js";

const esc = UI.esc, KEY = "lulu3dAppSay", QS = new URLSearchParams(typeof location !== "undefined" ? location.search : "");
const safe = (fn, d) => { try { const v = fn(); return v === undefined ? d : v; } catch (e) { return d; } };
let H = null, WS = null;          // the folder's hands (index.js) · the Workshop's drafts
/** cfg: the relay's answer · me: her builds today · job: the one that is being written { id, draft, src, t0, step } · note: one line for the page · text: what is in the box */
export const AI = { cfg: null, at: -1e9, asking: null, me: null, job: null, note: "", text: "", of: "", ads: "", log: [] };

css("appsay", `
.pw-say { width: 100%; box-sizing: border-box; min-height: 92px; resize: none; border: 2px solid rgba(43, 27, 46, .16); border-radius: 16px; padding: 11px 13px; font: inherit; font-size: 16px; font-weight: 600; line-height: 1.35; background: #fff; color: var(--ink); outline: none; flex: none; text-transform: none; letter-spacing: 0; }
.pw-say:focus, .pw-say.focus { border-color: var(--pc); box-shadow: 0 0 0 3px color-mix(in srgb, var(--pc) 30%, transparent); }
.lphone .btn.pw-eg1 { width: 100%; min-height: 40px; flex: none; justify-content: flex-start; text-align: left; padding: 7px 13px; border-radius: 13px; background: rgba(43, 27, 46, .07); box-shadow: none; color: var(--ink); font-size: 13.5px; font-weight: 600; line-height: 1.25; }
.lphone .btn.pw-eg1.focus { transform: none; box-shadow: 0 0 0 3px var(--pc); }
.pw-wait { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 12px; min-height: 230px; flex: 1 0 auto; text-align: center; }
.pw-desk { position: relative; width: 124px; height: 96px; }
.pw-desk > i { position: absolute; left: 50%; bottom: 0; width: 74px; height: 92px; margin-left: -37px; border-radius: 15px; background: #fff; box-shadow: 0 4px 0 rgba(43, 27, 46, .16), inset 0 0 0 3px var(--pc); overflow: hidden; }
.pw-desk > i > u { position: absolute; left: 11px; right: 11px; height: 9px; border-radius: 5px; background: var(--pc); transform-origin: left; animation: pwline 3.6s ease-in-out infinite; }
.pw-desk > i > u:nth-child(1) { top: 14px; opacity: .95; } .pw-desk > i > u:nth-child(2) { top: 31px; opacity: .45; animation-delay: .5s; } .pw-desk > i > u:nth-child(3) { top: 48px; opacity: .45; animation-delay: 1s; } .pw-desk > i > u:nth-child(4) { top: 65px; height: 14px; opacity: .8; animation-delay: 1.5s; }
.pw-desk > .pa-tile { position: absolute; right: 0; top: -4px; animation: pwbob 1.2s ease-in-out infinite; }
@keyframes pwline { 0% { transform: scaleX(0); } 28%, 84% { transform: scaleX(1); } 100% { transform: scaleX(0); } }
@keyframes pwbob { 0%, 100% { transform: translateY(0) rotate(-7deg); } 50% { transform: translateY(9px) rotate(7deg); } }
.pw-wait b { font-size: 16px; line-height: 1.3; min-height: 42px; display: flex; align-items: center; padding: 0 8px; transition: opacity .25s; }
.pw-wait small { font-size: 12.5px; font-weight: 600; opacity: .62; }
.pw-new { position: absolute; top: 1px; right: 3px; padding: 1px 7px; border-radius: 9px; background: #2E9E5B; color: #fff; font-size: 10.5px; font-weight: 800; line-height: 16px; font-style: normal; }
.pa-app.busy .pa-tile { animation: pwbob 1.2s ease-in-out infinite; }
@media (max-height: 520px) { .pw-say { min-height: 62px; } .pw-wait { min-height: 150px; gap: 7px; } .pw-desk { height: 74px; } .pw-desk > i { height: 74px; } .pw-desk > i > u:nth-child(4) { display: none; } .pw-wait b { min-height: 24px; } .lphone .btn.pw-eg1 { min-height: 34px; } }
@media (prefers-reduced-motion: reduce) { .pw-desk *, .pa-app.busy .pa-tile { animation: none; } }
body.tv .pw-say { font-size: 21px; } body.tv .lphone .btn.pw-eg1 { font-size: 18px; min-height: 54px; } body.tv .pw-wait b { font-size: 22px; } body.tv .pw-wait small { font-size: 16px; }
`);

/** Sentences to tap: a pad has no keys, and an empty box is a hard question. */
const EGS = ["A tip calculator that splits the bill", "A quiz about Shabbos food, with three lives", "A countdown to my birthday", "Catch the falling latkes", "Help me pick what's for supper", "A chore wheel for me and my cousins", "Count how many glasses of water I drink", "A memory game with matching pairs", "Truth or dare for a long car ride", "Times tables practice with a high score"];
const CHANGES = ["Make it pink", "Keep my best score", "Add a button to start over", "Make it harder", "Put more jokes in it", "Make it simpler"];
/** While it is written (the phone's own voice; the game's humor, honest about the wait). */
const WAITS = ["Reading your sentence twice. Ima says always read twice.", "Drawing round buttons. Square ones are for tax forms.", "Asking Bubbe if it needs more salt.", "Pressing every button to see what it does.", "Telling the phone to sit up straight.", "Looking for a missing word. It was under the couch.", "Making it work first, then making it pretty.", "Almost. Good kugel can't be rushed either."];
const FIXING = ["One button came out crooked. Fixing it.", "It tripped on its own shoelace. Tying it.", "Trying it once more, from the top."];
const pickN = (list, n, seed) => { const a = list.slice(), o = []; let s = seed; while (o.length < n && a.length) { s = (s * 1103515245 + 12345) & 0x7fffffff; o.push(a.splice(s % a.length, 1)[0]); } return o; };
let seed = 7;
/** What is doing the writing, as she sees it: the phone, or (roadmap 93) the computer she sits at. */
const dev = () => (H && H.moved() ? "computer" : "phone");

// ── the relay ────────────────────────────────────────────────────────────────────────────────────────────────────────
function base() { if (ctx.TEST && !QS.get("mpurl")) return ""; if (ctx.G && ctx.G.mode === "dina") return ""; return String(MP_URL || "").replace(/^ws/, "http"); }
const me = () => (ctx.player && ctx.player.id && ctx.player.secret ? { pid: ctx.player.id(), sec: ctx.player.secret() } : null);
async function req(path, body, ms = 12000) {
    const b = base(); if (!b) throw new Error("off");
    const ctl = new AbortController(), tm = setTimeout(() => ctl.abort(), ms);
    try { const r = await fetch(b + "/appsai/" + path, body ? { method: "POST", cache: "no-store", headers: { "Content-Type": "application/json" }, body: JSON.stringify(Object.assign({}, me(), body)), signal: ctl.signal } : { cache: "no-store", signal: ctl.signal }); const j = await r.json().catch(() => null); return { st: r.status, j: j || {} }; }
    finally { clearTimeout(tm); }
}
const keep = () => safe(() => JSON.parse(localStorage.getItem(KEY) || "{}"), {}) || {};
const save = o => safe(() => localStorage.setItem(KEY, JSON.stringify(Object.assign(keep(), o))));
/** The classroom's phone on loan (features/appschool) runs what she makes by hand, nothing else. */
const lent = () => !!(H && H.loaned && H.loaned());
/** The owner (2026-12-23): no disclaimer in the game, only "Don't type anything personal." under the box (who writes the app stands in privacy.html).
 *  The iPhone app alone still asks once, in one sentence: Apple's rule 5.1.2(i) (say WHICH third party's AI gets what she types, and ask first). */
export const askFirst = (iphone = inApp()) => (iphone && !keep().ok ? "What you type goes to Anthropic's Claude, and it writes the app." : "");
/** Is there a "Describe it" on this phone right now? (unknown = no) */
export const live = () => !!(DESCRIBE.on && !lent() && AI.cfg && base() && me());
/** Ask the relay, once in a while: the folder calls it each time it is drawn. */
export function wake() {
    const t = Date.now(); if (!DESCRIBE.on || lent() || !base() || AI.asking || t - AI.at < (AI.cfg ? 300000 : 60000)) return;
    AI.at = t; AI.asking = (async () => {
        let had = live();
        try { const r = await req("config"); AI.cfg = r.st === 200 && r.j.v >= 1 && !r.j.off ? r.j : null; if (AI.cfg) await hello(); } catch (e) { /* offline: what we know stays */ }
        const j = keep().job; if (AI.cfg && j && j.id && !AI.job) { AI.job = Object.assign({ step: 0 }, j); follow(); }
        if (had !== live()) redraw();
    })().finally(() => { AI.asking = null; });
}
async function hello() { try { const r = await req("hello", {}); AI.me = r.st === 200 && r.j.ok ? r.j : r.st === 403 ? { named: false } : AI.me; } catch (e) { /* offline */ } return AI.me; }
const redraw = (o, sel) => { const a = H.api(); if (a && H.onScreen()) { a.refresh(o); if (sel) a.focus(sel); } };
const onPage = () => H.NAV.page === "say" && H.onScreen();

// ── one build ────────────────────────────────────────────────────────────────────────────────────────────────────────
const hour = at => safe(() => new Date(at).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }), "midnight");
function whyLine(r) {
    const n = AI.cfg ? AI.cfg.free : 20;
    switch (r.why) {
        case "short": return "Say a little more than that.";
        case "long": return "That's a lot of words. Try it in two or three sentences.";
        case "wish": return r.w === "asks" ? "An app can't ask people for something private. Try another idea." : r.w === "link" ? "No links, phone numbers or other companies' names, please. Say it another way." : r.w === "coins" ? "An app can't give coins. Try another idea." : "Let's keep it clean. Say it another way.";
        case "draft": return "This app is too big to change this way. Steps and Pip still work.";
        case "none": return "";          // (the page itself says when the next ones come)
        case "tired": return "That's enough tries for one day. Come back tomorrow, or start from an app that works.";
        case "closed": return `Everybody was busy making apps today. It opens again at ${hour(AI.me && AI.me.at)}.`;
        case "full": return "A few apps are being written right now. Try again in a minute.";
        case "rate": return "That was quick. Try again in a little while.";
        case "cant": return r.say || "The " + dev() + " can't make that one. Try another idea.";
        case "hard": return "I couldn't make that one. Say it another way?";
        case "stopped": return "Stopped. It didn't use up a try.";
        case "busy": return "Something went wrong on our side. It didn't use up a try. Give it another go.";
        case "gone": return "That one got lost. It didn't use up a try. Give it another go.";
        case "offline": return "No connection right now. Everything else in Apps works without one.";
        case "off": return "Describe it is resting right now. You can still start from an app that works.";
    }
    return "That didn't work. Try again in a bit.";
}
export async function make(text, draft) {
    if (AI.job || lent() || (draft && WS.coached(draft))) return false;          // (an app in the middle of a lesson is changed by her own hand)
    AI.note = ""; AI.job = { id: "", draft: draft ? draft.id : "", src: draft ? draft.src : "", t0: Date.now(), step: 0 }; redraw({ top: true });
    let r; try { r = await req("build", Object.assign({ wish: text }, draft ? { draft: draft.src } : {})); } catch (e) { r = { st: 0, j: { why: "offline" } }; }
    if (!r.j.ok || !r.j.job) { AI.job = null; if (r.st === 503) { AI.cfg = null; AI.at = Date.now(); r.j.why = "off"; } if (r.st === 403) { AI.me = { named: false }; } if (typeof r.j.left === "number") AI.me = Object.assign({}, AI.me, r.j); AI.note = whyLine(r.j); redraw({ top: true }); return false; }
    if (AI.job.stop) { AI.job.id = r.j.job; drop(); return false; }
    AI.job.id = r.j.job; save({ job: { id: AI.job.id, draft: AI.job.draft, t0: AI.job.t0 } });
    return follow();
}
function drop() { const J = AI.job; if (!J) return; if (J.id) req("stop", { job: J.id }).catch(() => { }); AI.job = null; save({ job: null }); AI.note = whyLine({ why: "stopped" }); }
/** Wait for it: here, or with the phone put away. A lost connection only waits longer. */
async function follow() {
    const J = AI.job; let miss = 0;
    for (; ;) {
        let r = null; try { r = await req("job", { job: J.id }, 25000); } catch (e) { r = null; }
        if (AI.job !== J) return false;
        if (!r || r.st !== 200 || !r.j.ok) { if (++miss > 90) { finish(J, { st: "no", why: "offline" }); return false; } await new Promise(z => setTimeout(z, Math.min(10000, 1500 * miss))); if (AI.job !== J) return false; continue; }
        miss = 0; if (r.j.st !== "on") return finish(J, r.j);
        if (J.step !== r.j.step) { J.step = r.j.step; J.fixAt = Date.now(); line(); }
        await new Promise(z => setTimeout(z, 300));
    }
}
function finish(J, r) {
    const here = onPage(); AI.job = null; save({ job: null }); if (typeof r.left === "number") AI.me = Object.assign({}, AI.me, { left: r.left });
    AI.log.push({ st: r.st, why: r.why, ms: Date.now() - J.t0 }); if (AI.log.length > 20) AI.log.shift();
    if (r.st !== "done") { AI.note = whyLine(r); hello().then(() => { if (onPage()) redraw(); }); if (here) redraw({ top: true }); else redraw(); return false; }
    const d = J.draft ? WS.byId(J.draft) : null; AI.text = ""; AI.note = ""; AI.of = "";
    // (she went on changing it by hand meanwhile: hers stays, this one becomes a new app beside it)
    if (d && !WS.coached(d) && (!J.src || d.src === J.src)) { WS.W.undo = { id: d.id, src: d.src }; WS.setSrc(d, r.src, false); d.ai = 1; WS.write(); if (here) { WS.open(d.id, "try"); redraw({ top: true }); } else { d.fresh = !(H.NAV.page === "make" && H.NAV.id === d.id && H.onScreen()); redraw(); } }
    else { const n = WS.add(r.src, { ai: 1, fresh: !here }); if (here) { WS.open(n.id, "try"); redraw({ top: true }); } else redraw(); }
    hello(); return true;
}

// ── an ad for more ───────────────────────────────────────────────────────────────────────────────────────────────────
const inApp = () => !!(ctx.native && ctx.native.active);
function adState() {
    if (!AI.cfg || !AI.me || !AI.me.ads) return ""; if (inApp()) return AI.cfg.ads.app && ctx.ads && ctx.ads.buildAdState ? ctx.ads.buildAdState() : ""; return AI.cfg.ads.web && WEB.on() ? "ready" : "";
}
export async function watchAd() {
    if (AI.ads || adState() !== "ready") { redraw(); return false; }
    AI.ads = "on"; AI.note = ""; redraw(); const app = inApp(), n = AI.cfg.perAd; let how = "none", say = "";
    try {
        const t = await req("ad/ticket", { where: app ? "app" : "web" }); if (!t.j.ok) throw new Error("no ticket");
        how = app ? await ctx.ads.watchForBuild(t.j.t, !!AI.cfg.ads.ssv) : await WEB.watch();
        if (how === "watched") {
            let d = await req("ad/done", { t: t.j.t }); for (let i = 0; i < 6 && (d.j.soon || d.j.why === "fast"); i++) { await new Promise(z => setTimeout(z, 2000)); d = await req("ad/done", { t: t.j.t }); }
            if (typeof d.j.left === "number") AI.me = Object.assign({}, AI.me, d.j); say = d.j.ok && !d.j.soon ? `Thank you. ${n} more tries are yours.` : d.j.soon ? "Your tries will be here in a moment." : "That ad didn't count. Sorry about that.";
        } else say = how === "early" ? "You closed it early, so there are no new tries this time." : "No ad right now. Try again later.";
    } catch (e) { say = "No ad right now. Try again later."; }
    AI.ads = ""; AI.note = say; redraw({ top: true }); return how === "watched";
}

// ── the page ─────────────────────────────────────────────────────────────────────────────────────────────────────────
const btn = (label, what, cls = "") => `<button class="btn pa-btn ${cls}" data-say="${what}">${esc(label)}</button>`;
function lineNow() { const J = AI.job; if (!J) return ""; if (J.step > 0) return FIXING[Math.min(FIXING.length - 1, Math.floor((Date.now() - (J.fixAt || Date.now())) / 9000))]; const k = Math.floor((Date.now() - J.t0) / 5500); return k < WAITS.length ? WAITS[k] : WAITS[WAITS.length - 1]; }
function line() { const b = BOX && BOX.querySelector("#paWait"); if (!b || !AI.job) return; const s = lineNow(); if (b.textContent !== s) { b.style.opacity = 0; setTimeout(() => { b.textContent = lineNow(); b.style.opacity = 1; }, 220); } const m = BOX.querySelector("#paWaitS"), secs = Math.floor((Date.now() - AI.job.t0) / 1000), w = secs < 60 ? "It usually takes less than a minute." : "This one takes a little longer. You don't have to wait here."; if (m && m.textContent !== w) m.textContent = w; }
let ticking = 0, BOX = null;          // (BOX: what the page was last drawn into. The phone today, a computer's screen tomorrow: nothing here asks which)
function pageHtml() {
    const N = H.NAV, d = N.id ? WS.byId(N.id) : null, M = AI.me || {}, left = typeof M.left === "number" ? M.left : null;
    if (AI.job) {
        const c = AI.job.draft && WS.byId(AI.job.draft); clearInterval(ticking); ticking = setInterval(() => { if (!AI.job || !BOX || !BOX.isConnected) { clearInterval(ticking); return; } line(); }, 500);
        return `<p class="pa-sec">${c ? "Changing " + esc(c.name) : "Writing your app"}</p><div class="pw-wait"><span class="pw-desk"><i><u></u><u></u><u></u><u></u></i>${UI.tile(c ? c.glyph : "sparkle", c ? c.colour : "#E8833A", "w")}</span><b id="paWait" aria-live="polite">${esc(lineNow())}</b><small id="paWaitS">It usually takes less than a minute.</small></div>` +
            btn("Stop", "stop", "b-quiet") + `<p class="pa-t s-dim s-center">You can do something else. It will wait for you ${H.moved() ? "here, and on your phone" : "in Apps"}.</p>`;
    }
    if (M.named === false) return `<p class="pa-sec">Describe it</p><p class="pa-t">Pick a username first. Then come back and say what app you want.</p>` + btn(H.moved() ? "Back" : "Back to Apps", "home", "b-primary");
    if (askFirst()) return `<p class="pa-sec">Before the first one</p><div class="pa-hero">${UI.tile("talk", "#7A6FD6", "c", "lg")}<span><b>Say it, and the ${dev()} writes it</b><small>You get an app you can run and change</small></span></div>` +
        `<p class="pa-t">${askFirst()}</p><p class="pa-t s-bold">Don't type anything personal.</p>` + btn("OK, let's make one", "ok", "b-primary") + btn("Not now", "home", "b-quiet");
    const from = d ? "Change " + d.name : "Describe your app"; let h = `<p class="pa-sec">${esc(from)}</p>` + (d && left !== 0 ? `<p class="pa-t s-dim">It stays the same app, with your change in it.</p>` : "");
    if (AI.note) h += `<div class="lp-card" id="paSaid"><b>${esc(AI.note)}</b></div>`;
    if (left === 0) {
        const ad = adState();
        h += `<p class="pa-t s-big s-center">That's all your tries for today</p><p class="pa-t s-center">${AI.cfg.free} new ones come at ${esc(hour(M.at))}.</p>`;
        if (AI.ads) h += `<p class="pa-t s-dim s-center">Getting the ad…</p>`;
        else if (ad === "ready") h += `<button class="btn lp-row pa-row" data-say="ad">${UI.tile("play", "#58B368", "ad")}<span class="lp-tx"><b>Watch an ad for ${AI.cfg.perAd} more tries</b><small>${M.ads} more ${M.ads === 1 ? "ad" : "ads"} today</small></span></button>`;
        else if (ad === "busy") h += `<p class="pa-t s-dim s-center">You can watch an ad for ${AI.cfg.perAd} more tries. Finish what you're doing first.</p>`;
        else if (ad === "none") h += `<p class="pa-t s-dim s-center">No ad right now.</p>`;
        return h + btn(d ? "Back to the app" : "Start from an app that works", d ? "draft" : "new", "b-quiet");
    }
    const egs = d ? pickN(CHANGES, 3, seed) : pickN(EGS, 3, seed);
    h += `<textarea class="pw-say nav" id="paSay" maxlength="${(AI.cfg && AI.cfg.wish) || 400}" rows="3" placeholder="${d ? "What should be different?" : "What should your app do?"}" enterkeyhint="done" autocapitalize="sentences">${esc(AI.text)}</textarea>`;
    h += `<p class="pa-t s-dim s-center" id="paOwn">Don't type anything personal.</p>` + btn(d ? "Change it" : "Make it", "go", "b-primary");
    h += `<p class="pa-sec">For example</p>` + egs.map(s => `<button class="btn pw-eg1" data-eg="${esc(s)}">${esc(s)}</button>`).join("");
    return h + (left != null ? `<p class="pa-t s-dim s-center" id="paLeft">${left} ${left === 1 ? "try" : "tries"} left today. One that doesn't work out is free.</p>` : "");
}
export function draw(el) {
    const N = H.NAV, d = N.id ? WS.byId(N.id) : null, of = N.id || "new"; if (AI.of !== of) { AI.of = of; AI.text = ""; }
    const box = document.createElement("div"); box.className = "pa"; box.style.setProperty("--pc", d ? UI.colourOf(d.colour, d.id) : "#7A6FD6"); box.innerHTML = pageHtml(); el.appendChild(box); BOX = box;
    const read = () => { const t = box.querySelector("#paSay"); if (t) AI.text = t.value; };
    box.addEventListener("input", read);
    for (const ev of ["keydown", "keyup", "keypress"]) box.addEventListener(ev, e => { if (!e.target || e.target.id !== "paSay") return; e.stopPropagation(); if (ev === "keydown" && (e.key === "Escape" || (e.key === "Enter" && !e.shiftKey))) { e.preventDefault(); e.target.blur(); } });
    box.addEventListener("click", e => {
        const t = e.target.closest && e.target.closest("[data-say], [data-eg], #paSay"); if (!t) return; if (t.id === "paSay") { t.focus(); return; }
        read(); if (t.dataset.eg) { AI.text = t.dataset.eg; AI.note = ""; return redraw(undefined, `[data-say="go"]`); }
        switch (t.dataset.say) {
            case "ok": save({ ok: 1 }); return redraw({ top: true });
            case "home": return H.goHome("say");
            case "new": N.page = "new"; return redraw({ top: true });
            case "draft": if (d) WS.open(d.id, "try"); else H.goHome(); return redraw({ top: true });
            case "stop": if (AI.job && !AI.job.id) AI.job.stop = true; else drop(); if (AI.job && AI.job.stop) { const J = AI.job; AI.note = whyLine({ why: "stopped" }); setTimeout(() => { if (AI.job === J) redraw(); }, 50); } return redraw({ top: true });
            case "ad": return void watchAd();
            case "go": { const s = AI.text.replace(/\s+/g, " ").trim(); if (s.length < 2) { AI.note = "Say what your app should do, or tap one of the examples."; return redraw({ top: true }); } if (!d && !WS.room()) { AI.note = H.moved() ? WS.full() : "Your phone is full of apps you made. Delete one first."; return redraw({ top: true }); } return void make(s, d); }
        }
    });
}
/** Go there. d: the draft to change (none = a new app). */
export function open(d) { if (d && WS.coached(d)) return WS.open(d.id); const N = H.NAV; N.page = "say"; N.id = d ? d.id : null; N.ask = false; seed = (Date.now() % 9973) + 1; hello().then(() => { if (onPage() && !AI.job && !document.activeElement?.matches?.("#paSay")) redraw(); }); }
export function back() { const N = H.NAV, d = N.id && WS.byId(N.id); if (d) { WS.open(d.id, "try"); redraw({ top: true }); } else if (AI.job) H.goHome("say"); else { N.page = "new"; redraw({ top: true }, `[data-new="say"]`); } return true; }
/** The row on the Workshop's "make an app" page. */
export const rowHtml = () => (live() ? `<button class="btn lp-row pa-row" data-wide="1" data-new="say">${UI.tile("talk", "#E8833A", "say")}<span class="lp-tx"><b>Describe it</b><small>${AI.job ? "Writing one now…" : AI.note && /couldn't|can't|lost|wrong/.test(AI.note) ? esc(AI.note) : "Say what you want, and the " + dev() + " writes it"}</small></span></button>` : "");
/** While one is being written: a tile among her apps. */
export const cellHtml = () => (AI.job && !AI.job.draft ? `<button class="btn pa-app busy" data-draft="say">${UI.tile("talk", "#E8833A", "say")}<small>Writing…</small></button>` : "");
export function init(hands, workshop) { H = hands; WS = workshop; }
