// features/appschool/coach.js — 🌱 the lesson beside the Workshop: Mrs. Kern's bar, what glows, what is shown, the page of lessons.
//
// A lesson runs in the REAL Workshop (features/apps/workshop.js) through its one hook, COACH. After every draw — and after every press inside the
// running app — the beats are looked at again: what the app HAS decides where she is (lessons.js), never which button she pressed.
//   S (saved)  met · loan · done { lesson: day } · at { les, i, draft, good } (stop anywhere: it goes on at the same line)
import { ctx, css, emit, on } from "../../core/ctx.js";
import { saveSoon } from "../../core/save.js";
import { icon } from "../../core/icons.js";
import { ui as uiSound } from "../../core/uisfx.js";
import { COACH } from "../apps/workshop.js";
import { esc } from "../apps/ui.js";
import { PLACE } from "./data.js";
import { PALETTE } from "../apps/steps.js";
import { LESSONS, UNSAID, lesson, look, KERN, YANKY } from "./lessons.js";
import { kern, yanky, pot } from "./faces.js";

css("appschool", `
.as-bar { position: sticky; bottom: -7px; z-index: 4; order: 9; flex: none; display: flex; align-items: center; gap: 8px; margin: auto -5px -5px; padding: 8px 10px; border-radius: 18px; background: #2F5D3A; color: #FFFBF2;
  box-shadow: 0 -6px 16px rgba(47, 93, 58, .22), inset 0 2px 0 rgba(255, 255, 255, .14); }
.as-bar p { margin: 0; flex: 1; min-width: 0; font-size: 14.5px; line-height: 1.28; font-weight: 600; }
.as-mug { flex: none; width: 52px; height: 52px; border-radius: 50%; background: #CFE7C4; overflow: hidden; align-self: flex-start; }
.as-face { width: 100%; height: 100%; display: block; }
.as-eyes { transform-box: fill-box; transform-origin: center; animation: asBlink 4.6s infinite; } @keyframes asBlink { 0%, 95%, 100% { transform: scaleY(1); } 97.5% { transform: scaleY(.1); } }
.as-bar.new .as-mug { animation: asNod .5s ease; } .as-bar.new p { animation: asIn .28s ease; }
@keyframes asNod { 40% { transform: translateY(3px) rotate(-4deg); } } @keyframes asIn { from { opacity: 0; transform: translateY(5px); } }
${PLACE.skin} .btn.as-go { flex: none; width: auto; max-width: 44%; min-height: 46px; padding: 6px 14px; border-radius: 15px; font-size: 15px; background: #FF8A3D; color: #fff; box-shadow: 0 3px 0 #C75C16; }
.as-bar.long { flex-wrap: wrap; } .as-bar.long p { flex: 1 1 60%; } ${PLACE.skin} .as-bar.long .btn.as-go { width: 100%; max-width: none; min-height: 48px; }
.pa.as-on .pw-card > i, .pa.as-on .pa-err small, .pa.as-on .pw-hint, .pa.as-on .pa-sec { font-size: 13px; } ${PLACE.skin} .as-on .lp-row small, ${PLACE.skin} .lp-row[data-as-door] small, ${PLACE.skin} .lp-row[data-as-map] small { font-size: 13px; } ${PLACE.skin} .lp-row[data-as-map] small { -webkit-line-clamp: 3; } .pa.as-on ${PLACE.skin} .btn.pw-card { font-size: 14px; }
.pa.as-on .pw-tabs { box-shadow: 0 -14px 0 #FFF8EE; } .pa.as-on .pa-more { display: none; }
${PLACE.skin} .pa.as-on .btn.pw-card.bad { background: #FFDAD6; } .pa.as-on .pw-card.bad > i { background: #E5484D; } ${PLACE.skin} .pa.as-on .pa-err { background: #FFDAD6; box-shadow: inset 5px 0 0 #E5484D; }
${PLACE.skin} .pa.as-on .btn.pw-card.as-new { animation: asNew 1.1s ease; } @keyframes asNew { 0% { transform: scale(.7); opacity: 0; } 35% { transform: scale(1.04); opacity: 1; background: #CFE7C4; } 70% { background: #CFE7C4; } }
.pa.as-on.as-fill [data-do="save"] { position: sticky; bottom: calc(var(--asbar, 70px) - 1px); z-index: 3; }
${PLACE.skin} .btn.as-go.focus { transform: none; box-shadow: 0 0 0 3px #fff; }
.as-ideas { margin: -2px 0 2px; }
${PLACE.skin} .btn.pa-chip.as-idea { background: #E4F2DC; box-shadow: 0 3px 0 rgba(47, 93, 58, .22); }
${PLACE.skin} .btn.as-glow.focus { box-shadow: 0 2px 0 rgba(43, 27, 46, .1); }
.as-glow { position: relative; outline: 3px solid rgba(255, 138, 61, .9); outline-offset: 2px; animation: asGlow 1.5s ease-in-out infinite; }
${PLACE.skin} .pa.as-on .btn.pw-card.as-new.as-glow { animation: asNew 1.1s ease, asGlow 1.5s 1.1s ease-in-out infinite; }
@keyframes asGlow { 0%, 100% { outline: 3px solid rgba(255, 138, 61, .6); outline-offset: 1px; } 50% { outline: 3px solid rgba(255, 138, 61, 1); outline-offset: 3px; } }
.as-pot { width: 40px; height: 40px; flex: none; }
.as-note { font-size: 13px; }
.as-say { display: flex; align-items: flex-start; gap: 9px; flex: none; }
.as-say p { margin: 0; padding: 9px 12px; border-radius: 4px 16px 16px 16px; background: #fff; font-size: 14.5px; line-height: 1.3; font-weight: 600; box-shadow: 0 2px 0 rgba(43, 27, 46, .1); }
.as-say.kern p { background: #E4F2DC; }
.as-hero { display: flex; flex-direction: column; align-items: center; gap: 2px; padding: 4px 0 2px; flex: none; } .as-hero .as-pot { width: 92px; height: 92px; animation: asGrow .7s cubic-bezier(.3, 1.6, .5, 1); transform-origin: 50% 90%; }
@keyframes asGrow { from { transform: scale(.4, .1); } }
.as-hero b { font-size: 19px; }
/* (a short box: the phone held sideways) */
.as-low .as-bar, .as-low .as-bar.long { padding: 4px 6px; flex-wrap: nowrap; } ${PLACE.skin} .as-low .as-bar.long .btn.as-go { width: auto; min-height: 38px; } .pa.as-on.as-low.as-card > .pa-sec, .pa.as-on.as-low.as-card > .pw-tabs, .pa.as-on.as-low.as-card > .pw-lab { display: none; } .pa.as-on.as-low.as-card { gap: 5px; } .as-low .as-mug { width: 34px; height: 34px; } .as-low .as-bar p { font-size: 13.5px; line-height: 1.22; } ${PLACE.skin} .as-low .btn.as-go { min-height: 38px; } .as-low .as-hero .as-pot { width: 60px; height: 60px; }
body.tv .as-bar p, body.tv .as-say p { font-size: 20px; } body.tv .as-mug { width: 64px; height: 64px; } body.tv ${PLACE.skin} .btn.as-go { font-size: 21px; min-height: 60px; }
`);

const R = { les: null, i: 0, pressed: 0, opened: 0, acted: 0, said: "", fin: null, made: 0, closed: "", hello: "" };
let S = null, WS = null, A = null;          // her save · the Workshop · ctx.apps.debug
const today = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
const go = o => { const P = A && A.api(); if (P) P.refresh(o); };
const toast = t => { const P = A && A.api(); if (P) P.toast(t); };
/** The box the lesson is drawn in: whatever scrolls round it. */
const scroller = e => { for (let p = e && e.parentElement; p; p = p.parentElement) { const o = getComputedStyle(p).overflowY; if (o === "auto" || o === "scroll") return p; } return null; };
const fit = box => { const sc = scroller(box); box.classList.toggle("as-low", (sc ? sc.clientHeight : box.clientHeight) < PLACE.low); };
const val = (x, c) => (typeof x === "function" ? x(c) : x);

// ── where she is ─────────────────────────────────────────────────────────────────────────────────────────────────────
/** Everything a beat may ask about: the app (look), the page, the running app. */
function context(d) {
    const m = WS.model(d); if (!m.ok) return null;
    const rt = A.RUN.app && A.RUN.app.id === d.id ? A.RUN.rt : null, view = rt && !rt.dead ? rt.render() : null;
    const texts = view ? view.items.filter(x => x.k === "text").map(x => x.text) : [];
    const L = look(m.ast), els = m.cards.find(k => k.kind === "else");
    return Object.assign(L, { d, m, src: d.src, ok: d.ok, nav: A.NAV, pressed: R.pressed, opened: R.opened, elseLn: els ? els.ln : 0, shown: texts[0] || "",
        did: what => !!rt && rt.acted.some(x => x.startsWith(what)), sees: s => !!s && texts.includes(s) });
}
const running = () => !!(R.les && S.at && WS);
const draft = () => (S.at ? WS.byId(S.at.draft) : null);
/** Go on past every beat the app already answers. */
function advance(c) {
    const les = R.les; let moved = false;
    for (let n = 0; n < 20; n++) {
        const b = les.beats[R.i]; if (!b) break;
        if (!b.done(c)) break;
        R.i++; R.pressed = R.opened = 0; c.pressed = c.opened = 0; moved = true;
        S.at.i = R.i; S.at.good = c.src; saveSoon();
        emit("appschool:beat", { les: les.id, beat: b.id });
        const nx = les.beats[R.i];
        if (nx && nx.enter && S.at.in !== nx.id) { S.at.in = nx.id; const t = nx.enter(c); if (nx.broken) { A.NAV.tab = "try"; A.NAV.card = null; WS.W.form = null; } if (t && t !== c.src) { WS.setSrc(c.d, t, false); c = context(c.d) || c; saveSoon(); return { moved, c, redraw: true }; } }
    }
    if (moved) uiSound("pick");
    return { moved, c };
}
/** What the bar says now: { say, btn, act, mood, glow, scope } */
function now(d) {
    let c = context(d);
    if (!c) return { say: "Now it isn't an app, it's a letter. I kept yours.", btn: "Put it back", act: "undo", mood: "brow" };
    if (R.hello) return { say: R.hello, btn: "All right", act: "hello", c };
    const r = advance(c); c = r.c;
    // (the step she was asked for is in: back to the cards, where she can see it stand — unless the next thing is on this very card)
    if (r.moved && A.NAV.card != null && !A.NAV.add) { const nb = R.les.beats[R.i]; if (!nb || nb.tab !== "steps" || val(nb.card, c) !== A.NAV.card) { A.NAV.card = null; WS.W.form = null; } }
    if (r.redraw) setTimeout(() => go({ top: true }), 0);
    const les = R.les, b = les.beats[R.i], N = A.NAV;
    if (N.add) R.made = -1; else if (N.card == null) R.made = 0; else if (R.made === -1) R.made = N.card;
    if (!b) return { say: les.bye(c), btn: "Done", act: "finish", mood: "pleased", c, end: true };
    if ((les.need && !les.need(c)) || (!d.ok && b.id !== "oops")) return { say: "Something's missing that we need. I kept yours.", btn: "Put it back", act: "undo", mood: "brow", c, b };
    if (b.tab === "try") return N.tab === "try" ? { say: val(b.say, c), glow: val(b.glow, c), c, b } : { say: val(b.out || b.say, c), btn: "Try it", act: "try", mood: "pleased", c, b };
    if (b.broken && N.tab === "try") return { say: b.broken, glow: `[data-do="fix"]`, mood: "brow", c, b };
    // a beat on the cards
    const card = val(b.card, c);
    if (N.tab !== "steps") return { say: val(b.far || b.say, c), btn: b.btn || "Look inside", act: "steps", mood: b.btn ? "plain" : "pleased", c, b };
    if (N.pick) return { say: "Any one. You can change it tomorrow.", c, b, scope: "pick" };
    if (N.add) return Object.assign({ c, b, scope: "add" }, b.add ? { say: b.add.say, glow: `[data-add="${b.add.want}"]` } : { say: "Not now. Go back one.", btn: "Back", act: "list" });
    if (N.card != null) {
        const put = val(b.put, c);
        if (N.card === card) return { say: val(b.on, c), c, b, scope: "card", glow: put ? `[data-do="${put}"]` : "" };
        const k = c.m.cards.find(x => x.ln === N.card), just = k && R.made === k.ln;          // (a step she has just added opens on its own page)
        if (just) return { say: val(b.say, c), btn: "Go on", act: "list", c, b, scope: "made" };
        return { say: `That's the ${k ? "“" + k.chip + "”" : "other"} card. Leave it for now.`, btn: "Show me", act: "card", mood: "brow", c, b, scope: "off" };
    }
    return { say: val(b.say, c), glow: card ? `[data-ln="${card}"]` : "", c, b, scope: "list" };
}

// ── the hook ─────────────────────────────────────────────────────────────────────────────────────────────────────────
let V = null;          // the bar as it was last drawn
const barHtml = v => `<div class="as-bar${v.btn && v.say.length > 54 ? " long" : ""}${v.say !== R.said ? " new" : ""}" id="asBar" role="status"><span class="as-mug">${kern(v.mood || "plain")}</span><p>${esc(v.say)}</p>${v.btn ? `<button class="btn as-go" data-as="${v.act}">${esc(v.btn)}</button>` : ""}</div>`;
Object.assign(COACH, {
    on: d => !!(running() && S.at.draft === d.id) || resume(d),
    tabs: list => list.filter(([id]) => id === "try" || id === "steps"),
    before(d) { V = now(d); },
    bar(d) { V = V || now(d); const h = barHtml(V); R.said = V.say; return h; },
    keep(kind, what, f) {
        const v = V && V.scope ? V : null, N = A.NAV, b = R.les && R.les.beats[R.i];
        if (kind === "do") { if (what === "addtop" || what === "move") return false; }
        if (!b) return true;
        const c = context(draft()) || {}, mine = b.tab === "steps" && f && f.ln === val(b.card, c);
        if (kind === "blank") return what === "a1" || what === "act" ? false : mine ? (val(b.blanks, c) || []).includes(what) : true;
        if (what === "inside" || what === "after") return mine && val(b.put, c) === what;
        if (what === "remove") return !mine;
        return !!v || !!N;
    },
    steps(list) { const b = R.les.beats[R.i], ids = (b && b.add && b.add.ids) || ["text", "sound", "count"]; return ids.map(id => list.find(p => p.id === id) || PALETTE.find(p => p.id === id)).filter(Boolean); },
    drawn(box) {
        box.classList.add("as-on"); fit(box); box.classList.toggle("as-card", A.NAV.card != null && !A.NAV.add && !A.NAV.pick);
        refreshBar(); const b = V && V.b, c = V && V.c, bar = box.querySelector("#asBar"); glow(box);          // (an app that has just opened may have answered already)
        box.classList.toggle("as-fill", !!(V && V.scope === "card" && b && !val(b.put, c) && (val(b.blanks, c) || []).length !== 3 || (V && V.b && V.b.id === "ask"))); if (bar) requestAnimationFrame(() => box.style.setProperty("--asbar", bar.offsetHeight + "px"));
        // what is new since she last saw the cards comes in with a little hop
        box.querySelectorAll(".pa-err small").forEach(e => { e.textContent = e.textContent.replace(/^Line \d+: /, "").replace(/^Pip doesn't/, "It doesn't"); });          // (nobody has shown her a line yet)
        const Nv = A.NAV; if (V && V.c && Nv.tab === "steps" && Nv.card == null && !Nv.add) { let last = null; const names = V.c.m.cards.map(k => k.chip + "|" + k.text), old = R.cards; if (old) V.c.m.cards.forEach((k, i) => { if (!k.bad && !old.includes(names[i])) { const e = box.querySelector(`[data-ln="${k.ln}"]`); if (e) { e.classList.add("as-new"); last = e; } } }); R.cards = names; if (last && !V.glow) show_(box, last); }
        if (V && V.scope === "card" && b && val(b.put, c)) box.querySelectorAll(".pw-puts").forEach(e => e.remove());
        if (V && V.scope === "card" && b && b.ideas) for (const k of Object.keys(b.ideas)) {
            const inp = box.querySelector(`input[data-k="${k}"]`); if (!inp) continue;
            const puts = inp.nextElementSibling && inp.nextElementSibling.classList.contains("pw-puts") ? inp.nextElementSibling : null;
            if (puts && !b.ideas[k].some(x => x.includes("{"))) puts.remove();
            (puts && puts.isConnected ? puts : inp).insertAdjacentHTML("afterend", `<div class="pa-chips as-ideas">${val(b.ideas[k], c).map(t => `<button class="btn pa-chip as-idea" data-idea="${esc(k)}" data-t="${esc(t)}">${esc(t)}</button>`).join("")}</div>`);
            if (UNSAID.includes(inp.value)) { inp.value = ""; inp.placeholder = k === "name" ? "A name of your own" : "Your own words"; }
        }
    },
    click(t, box, d) {
        const idea = t.closest("[data-idea]");
        if (idea) { const inp = box.querySelector(`input[data-k="${idea.dataset.idea}"]`); if (inp) { inp.value = idea.dataset.t; inp.classList.remove("as-pop"); uiSound("tick"); const sv = box.querySelector(`[data-do="save"]`); if (sv) light(box, sv); } return true; }
        const x = t.closest("[data-as]"); if (!x) return false;
        const N = A.NAV; uiSound("pick");
        switch (x.dataset.as) {
            case "hello": R.hello = ""; go(); break;
            case "steps": N.tab = "steps"; N.card = N.add = N.pick = null; N.peek = false; WS.W.form = null; go({ top: true }); break;
            case "try": N.tab = "try"; N.card = N.add = N.pick = null; N.peek = false; WS.W.form = null; go({ top: true }); break;
            case "list": N.card = N.add = N.pick = null; WS.W.form = null; go({ top: true }); break;
            case "card": { const c = context(d); N.card = val(R.les.beats[R.i].card, c) || null; N.add = N.pick = null; WS.W.form = null; go({ top: true }); break; }
            case "undo": WS.setSrc(d, S.at.good || R.les.app, false); N.card = N.add = N.pick = null; WS.W.form = null; N.tab = "steps"; go({ top: true }); break;
            case "finish": finish(d); break;
        }
        return true;
    },
    home() { return S && S.met ? doorRow() : ""; },
    start() {
        if (!S || S.met) return S ? doorRow() : "";
        return `<button class="btn lp-row pa-row" data-as-map="1"><span class="as-mug">${kern()}</span><span class="lp-tx"><b>Somebody teaches this</b><small>Mrs. Kern, in the greenhouse at Kumquat Park. Tap to see where.</small></span></button>`;
    },
    tap(t) {
        const q = s => t.closest && t.closest(s);
        if (q("[data-as-map]")) { const ok = !!(ctx.pins && ctx.pins.ping && ctx.pins.ping("hw:campus", { from: "appschool" })); toast(ok ? "It's on your Map." : "It's on the highway, just before Midwood."); return true; }
        if (q("[data-as-door]")) { A.NAV.page = "school"; R.fin = null; go({ top: true }); return true; }
        return false;
    },
    /** On a computer's desktop: the lessons (or where the teacher is). big(attributes, picture, color, title, line) → html */
    tile(big) {
        if (!S) return ""; const a = at(), n = next();
        return S.met || a ? big(`data-as-door="1"`, "tree", "#2F7D4A", "Mrs. Kern", a ? "Go on: " + a.name : n ? "Next: " + n.name : "Every lesson again") : big(`data-as-map="1"`, "tree", "#2F7D4A", "Learn how", "Mrs. Kern's greenhouse. Tap for the way");
    },
    /** Is she in the middle of a lesson? */
    going: () => !!at(),
    loan: () => !!(S && S.loan),
    /** The phone opens on a lesson: an id, "page", or { id, spoken } (Mrs. Kern has said her hello in the room). */
    enter(x) { const id = x && x.id ? x.id : x; if (id === "page") { A.NAV.page = "school"; R.fin = null; } else start(id, { spoken: !!(x && x.spoken) }); },
    page: el => { drawPage(el); return true; },
});
function glow(box) { box.querySelectorAll(".as-glow").forEach(e => e.classList.remove("as-glow")); const e = V && V.glow && box.querySelector(V.glow); if (e) light(box, e); }
/** What to touch next: a soft orange ring, brought into view when it is off the page. */
function light(box, e) {
    box.querySelectorAll(".as-glow").forEach(x => x.classList.remove("as-glow")); e.classList.add("as-glow");
    if (!document.activeElement || !/INPUT|TEXTAREA/.test(document.activeElement.tagName)) { const P = A.api(); if (P && P.focus) setTimeout(() => { if (e.isConnected) P.focus(".as-glow"); }, 0); }          // (a pad's ring stands on it too)
    show_(box, e);
}
function show_(box, e) {
    requestAnimationFrame(() => {
        const sc = scroller(e), bar = box.querySelector("#asBar"); if (!sc) return;
        const r = e.getBoundingClientRect(), top = sc.getBoundingClientRect().top + 48, bottom = (bar ? bar.getBoundingClientRect().top : sc.getBoundingClientRect().bottom) - 16;
        if (r.bottom > bottom) sc.scrollTop += Math.min(r.bottom - bottom, r.top - top); else if (r.top < top) sc.scrollTop -= top - r.top;
    });
}
/** The running app changed (she pressed something in it): only the bar is drawn again. */
function refreshBar() {
    const d = running() && draft(), old = document.getElementById("asBar"); if (!d || !old || A.NAV.page !== "make" || A.NAV.id !== d.id) return;
    const box = old.closest(".pa"); V = now(d); const same = V.say === R.said; if (!same) { old.outerHTML = barHtml(V); R.said = V.say; }
    glow(box);
}
on("apps:press", e => { if (running() && S.at.draft === e.id) { R.pressed++; if (e.rt && e.rt.acted.some(x => /^map\.ping/.test(x)) && R.i < 7 && R.les.id === "home") toast("Your Map has a new pin: home."); setTimeout(refreshBar, 0); } });
// (closed and opened again as it was — not because she changed it: "Start again", or out to the folder and back)
on("apps:close", e => { const d = running() && S.at.draft === e.id && draft(); if (d) R.closed = d.src; });
on("apps:open", e => { const d = running() && S.at.draft === e.id && draft(); if (d && R.closed === d.src) R.opened++; R.closed = ""; });

// ── starting, stopping, finishing ────────────────────────────────────────────────────────────────────────────────────
/** She opened the app of a lesson she had stopped: go on. */
function resume(d) {
    if (!S || !S.at || S.at.draft !== d.id || R.les) return false;
    const L = lesson(S.at.les); if (!L) { S.at = null; return false; }
    R.les = L; R.i = Math.max(0, Math.min(L.beats.length, S.at.i | 0)); R.pressed = R.opened = 0; R.said = ""; return true;
}
/** Start lesson `id` (or go on with it) on her phone. again: from its own first app. */
export function start(id, { again = false, spoken = false } = {}) {
    const L = lesson(id); if (!L || !WS) return false;
    WS.load();
    if (!again && S.at && S.at.les === id && WS.byId(S.at.draft)) { R.les = null; resume(WS.byId(S.at.draft)); return show(S.at.draft); }
    // the app she made last time goes on growing; a lesson done over (or an app that is gone / became something else) starts from the lesson's own
    let d = !again && L.from && S.apps[L.from] ? WS.byId(S.apps[L.from]) : null;
    if (d) { const m = WS.model(d); if (!d.ok || !m.ok || !L.need(look(m.ast))) d = null; }
    if (!d) d = fresh(L);
    if (!d) return false;
    S.at = { les: id, i: 0, draft: d.id, good: d.src }; saveSoon();
    Object.assign(R, { les: L, i: 0, pressed: 0, opened: 0, said: "", fin: null, made: 0, closed: "", cards: null, hello: spoken ? "" : L.hello[0] });
    emit("appschool:start", { les: id });
    return show(d.id);
}
function fresh(L) {
    if (WS.D.list.length >= 22) { toast(PLACE.full); return null; }
    let src = L.app; const names = WS.D.list.map(x => x.name), nm = /app "([^"]+)"/.exec(src)[1];
    if (L.app && nm !== "My App" && names.includes(nm)) for (let i = 2; i < 40; i++) if (!names.includes(nm + " " + i)) { src = src.replace(`app "${nm}"`, `app "${nm} ${i}"`); break; }
    return WS.create(src, "try", L.id);
}
function show(id) { const L = R.les, b = L && L.beats[R.i]; WS.open(id, b && b.tab === "steps" && R.i ? "steps" : "try"); return true; }
/** Put the lesson away (the app stays hers). */
export function stop() { S.at = null; R.les = null; saveSoon(); }
function finish(d) {
    const L = R.les, c = context(d); if (!L) return;
    const first = !S.done[L.id];
    S.done[L.id] = today(); S.apps[L.id] = d.id; S.at = null; R.les = null; saveSoon();
    R.fin = { les: L.id, first, app: d.name, glyph: d.glyph, colour: d.colour, lines: L.yanky(c) };
    if (first) emit("stat", { id: "appLessons", n: 1 });
    A.stopApp(); A.NAV.page = "home";
    emit("appschool:done", { les: L.id, first, app: d.name });
    if (COACH.room && COACH.room(R.fin)) return;          // (in the greenhouse: the phone goes down and Yanky tries it for real)
    A.NAV.page = "school"; go({ top: true });
}

// ── the page of lessons (📱 Apps › Mrs. Kern) ────────────────────────────────────────────────────────────────────────
export const next = () => LESSONS.find(l => !S.done[l.id]) || null;
const at = () => (S.at && lesson(S.at.les) && WS && WS.byId(S.at.draft) ? lesson(S.at.les) : null);
function doorRow() {
    const a = at(), n = next(), small = a ? "Go on: " + a.name : n ? "Next: " + n.name : "Your pots, and every lesson again";
    return `<button class="btn lp-row pa-row" data-as-door="1"><span class="as-mug">${kern()}</span><span class="lp-tx"><b>Lessons with Mrs. Kern</b><small>${esc(small)}</small></span></button>` + (A.loaned && A.loaned() ? `<p class="lp-note as-note">This phone is on loan from the greenhouse. It runs the apps you make.</p>` : "");
}
const sayRow = (who, text) => `<div class="as-say ${who}"><span class="as-mug">${who === "kern" ? kern("brow") : yanky()}</span><p>${esc(text)}</p></div>`;
function drawPage(el) {
    WS.load(); const a = at(), n = next(), F = R.fin; let h = `<div class="pa as-on" style="--pc:#2F7D4A">`;
    if (F) {
        h += `<div class="as-hero">${pot(2)}<b>${esc(F.app)}</b></div>` + F.lines.map(([w, t]) => sayRow(w, t)).join("");
        const more = (lesson(F.les) || {}).after; if (!n && more) h += sayRow("kern", more);
        if (n) h += `<button class="btn pa-btn b-primary" data-les="${n.id}">Next: ${esc(n.name)}</button>`;
        h += `<button class="btn pa-btn ${n ? "b-quiet" : "b-primary"}" data-mine="${esc(S.apps[F.les] || "")}">Look at my app</button>`;
    } else {
        h += sayRow("kern", a ? "You left in the middle. I didn't touch anything. Yanky did, I put it back." : n ? (Object.keys(S.done).length ? "Good, you're back. Sit." : "So. We plant one?") : "That's all I have in the soil right now. More is coming up. Do one again, it's good for you.");
        h += LESSONS.map((l, i) => { const here = a === l, done = !!S.done[l.id];
            return `<button class="btn lp-row pa-row" data-les="${l.id}">${pot(here ? 1 : done ? 2 : 0)}<span class="lp-tx"><b>${i + 1}. ${esc(l.name)}</b><small>${here ? "Go on where you were" : done ? "Done. Tap to do it again." : esc(l.short)}</small></span></button>`; }).join("");
        if (a) h += `<button class="btn pa-btn b-quiet b-small" data-stop="1">Stop this lesson, keep the app</button>`;
    }
    el.innerHTML = h + `</div>`; fit(el.firstChild);
    el.firstChild.addEventListener("click", e => {
        const x = e.target.closest("[data-les]"), m = e.target.closest("[data-mine]");
        if (x) { const id = x.dataset.les; start(id, { again: !!S.done[id] && !(S.at && S.at.les === id) }); go({ top: true }); }
        else if (m) { if (!WS.open(m.dataset.mine, "try")) A.NAV.page = "home"; go({ top: true }); }
        else if (e.target.closest("[data-stop]")) { stop(); go({ top: true }); }
    });
}

/** index.js hands in her save + the Workshop. */
export function wire(save, apps) { S = save; A = apps; WS = apps.WS; }
export const coachDebug = { R, COACH, context: d => context(d), now: d => now(d), start, stop, get S() { return S; } };
export { icon, KERN, YANKY };
