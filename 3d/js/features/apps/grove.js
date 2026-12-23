// features/apps/grove.js — 🌳 THE GROVE on her phone (roadmap 63 stage 3): from "my app runs" to "it's in", and the apps other players made.
//
//   send   one page for one draft: what other players will see (picture, name, one line) → Send → where it stands (three steps:
//          sent · a reviewer · in the Grove), or what to fix, with the reason and the line
//   grove  the apps, newest or most kept, or by name            src    how one is made (the text; a copy of her own)
//   wrong  something is wrong with this one (what, and "no more from this maker")
// Rules both sides share: groverules.js. The relay's answers: grovenet.js. An app she takes is one more app on her phone: index.js runs it
// in the same box, asks her what it may see, and keeps its place. Every word a player wrote is escaped (UI.esc) before it is drawn.
import { ctx, css, on, emit } from "../../core/ctx.js";
import { saveSoon } from "../../core/save.js";
import { icon, ICONS } from "../../core/icons.js";
import { compile, print } from "./lang.js";
import { inspect, say, MAKER_RULES, REASONS, REPORTS, NAME_MAX, ABOUT_MAX } from "./groverules.js";
import { PERMS } from "./sdktable.js";
import { TILE_COLOURS, TUNE } from "./data.js";
import * as UI from "./ui.js";
import * as N from "./grovenet.js";

const esc = UI.esc, safe = (fn, d) => { try { const v = fn(); return v === undefined ? d : v; } catch (e) { return d; } };
const LEAF = "#3E9B57", btn = (label, what, cls = "") => `<button class="btn pa-btn ${cls}" data-do="${what}">${esc(label)}</button>`;
export const who = name => (name ? safe(() => ctx.accounts.badgeHtml(name), "") || esc(name) : "a player");
export const people = n => (n === 1 ? "1 person keeps it" : n + " people keep it");
const hash = s => { let a = 5381, b = 52711; for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); a = (a * 33 ^ c) >>> 0; b = (b * 31 + c) >>> 0; } return a.toString(36) + b.toString(36); };

css("appsgr", `
.pg-list { display: flex; flex-direction: column; gap: 8px; flex: none; }
.pg-steps { display: grid; grid-template-columns: 1fr 1fr 1fr; flex: none; margin: 4px 0 2px; }
.pg-steps > span { display: flex; flex-direction: column; align-items: center; gap: 5px; font-size: 12px; font-weight: 700; text-align: center; line-height: 1.15; position: relative; opacity: .5; }
.pg-steps > span > i { width: 44px; height: 44px; border-radius: 50%; display: flex; align-items: center; justify-content: center; background: #E9DED2; z-index: 1; font-style: normal; transition: background .25s; }
.pg-steps > span > i .ic { width: 27px; height: 27px; }
.pg-steps > span + span::before { content: ""; position: absolute; top: 20px; left: -50%; width: 100%; height: 5px; background: #E9DED2; }
.pg-steps > .ok, .pg-steps > .now, .pg-steps > .bad { opacity: 1; }
.pg-steps > .ok > i { background: #BFE6C4; } .pg-steps > .ok::before { background: #7CC68A !important; } .pg-steps > .now::before, .pg-steps > .bad::before { background: #7CC68A !important; }
.pg-steps > .now > i { background: #FFE08A; animation: pgNow 1.6s ease-in-out infinite; } .pg-steps > .bad > i { background: #F6B8B0; }
@keyframes pgNow { 50% { box-shadow: 0 0 0 7px rgba(255, 224, 138, .45); } }
.pg-card { display: flex; align-items: center; gap: 12px; padding: 12px; border-radius: 18px; background: #fff; box-shadow: 0 3px 0 rgba(43, 27, 46, .1); flex: none; }
.pg-card > span:last-child { min-width: 0; flex: 1; } .pg-card b { display: block; font-size: 17px; line-height: 1.15; overflow-wrap: anywhere; } .pg-card small { display: block; font-size: 12.5px; font-weight: 600; opacity: .65; }
.pg-card p { margin: 4px 0 0; font-size: 13.5px; font-weight: 600; line-height: 1.25; overflow-wrap: anywhere; }
.pg-rules { margin: 0; padding: 10px 12px 10px 30px; border-radius: 15px; background: rgba(255, 255, 255, .7); font-size: 13.5px; font-weight: 600; line-height: 1.35; flex: none; } .pg-rules li + li { margin-top: 5px; }
.lphone .btn.pa-btn.pg-go { position: sticky; bottom: 0; z-index: 2; box-shadow: 0 3px 0 #27663A, 0 -10px 14px 6px #FFF8EE; }          /* (Send stays in reach while the page scrolls under it) */
.pg-mark { position: absolute; top: 2px; right: 8px; width: 20px; height: 20px; border-radius: 50%; background: #FFE08A; display: flex; align-items: center; justify-content: center; } .pg-mark .ic { width: 14px; height: 14px; }
.pg-src { max-height: none; } .pg-src > span { display: block; } .pg-src > .new { background: #D9F2DD; border-radius: 4px; } .pg-src > .old { background: #F9DAD5; border-radius: 4px; text-decoration: line-through; opacity: .75; } .pg-src > .at { outline: 2px solid #E5484D; border-radius: 4px; }
.pg-tag { font-size: 11px; font-weight: 800; padding: 2px 8px; border-radius: 9px; background: #D9F2DD; color: #1E6B36; }
@media (max-height: 520px) { .pg-steps > span > i { width: 34px; height: 34px; } .pg-steps > span > i .ic { width: 21px; height: 21px; } .pg-steps > span + span::before { top: 15px; } .pg-card { padding: 8px 10px; } }
@media (prefers-reduced-motion: reduce) { .pg-steps > .now > i { animation: none; } }
body.tv .pg-card b { font-size: 23px; } body.tv .pg-card p, body.tv .pg-rules { font-size: 18px; } body.tv .pg-steps > span { font-size: 16px; }
`);

export function init(H) {
    const { S, REG, NAV, WS } = H;
    const G = () => { const g = S.grove && typeof S.grove === "object" ? S.grove : (S.grove = {}); for (const k of ["hid", "hm", "down"]) if (!Array.isArray(g[k])) g[k] = []; return g; };
    const V = { by: "new", q: "", p: 0, rows: null, more: false, busy: false, off: false, sure: "", note: null, sending: false, pick: false, live: true };
    const go = (o, sel) => { const a = H.api(); if (!a) return; a.refresh(o); if (sel) a.focus(sel); };
    /** Something came back from the relay: draw it, unless she is in the middle of typing. */
    const soft = page => { if (NAV.page !== page || !H.onScreen()) return; const e = document.activeElement; if (e && /^(INPUT|TEXTAREA)$/.test(e.tagName) && V.el && V.el.contains(e)) return; go(); };

    // ── the Grove's apps on this phone ──
    let GOT = null;
    function got() { if (!GOT) { const j = safe(() => JSON.parse(localStorage.getItem(TUNE.gotKey) || "{}"), {}); GOT = Object.create(null); if (j && typeof j === "object") for (const k of Object.keys(j)) if (N.gid(k) && j[k] && typeof j[k].src === "string") GOT[k] = j[k]; } return GOT; }
    const writeGot = () => safe(() => localStorage.setItem(TUNE.gotKey, JSON.stringify(got())));
    /** An app from the Grove → an app this phone knows. (null: it doesn't run on this version of the game) */
    function know(a) {
        const c = compile(a.src, H.SDK); if (!c.ok) return null; const id = "g." + a.id;
        const e = Object.assign(H.entry({ id, v: a.v, src: a.src, blurb: a.a || "" }, c, String(a.o || "")), { grove: { id: a.id, v: a.v, m: a.m | 0, k: a.k | 0 } }); REG.set(id, e); return e;
    }
    function ensure() { const g = got(); for (const id of Object.keys(g)) if (!REG.has(id)) know(Object.assign({ id: N.gid(id) }, g[id])); }
    const isDown = id => G().down.includes(id);
    on("apps:keep", e => { const id = e && e.id, a = N.gid(id) && REG.get(id); if (!a) return; got()[id] = { v: a.v, src: a.src, o: a.by, m: a.grove.m, a: a.blurb }; if (!writeGot()) { /* a full phone: it's fetched again next time */ } N.post("keep", { id: a.grove.id, on: 1 }); });
    on("apps:drop", e => { const id = e && e.id; if (!N.gid(id)) return; delete got()[id]; writeGot(); G().down = G().down.filter(x => x !== id); saveSoon(); N.post("keep", { id: N.gid(id) }); });
    /** Once an hour while Apps is open: what came down, what has a newer version, what this phone lost the text of. */
    function check(force) {
        const have = {}; for (const id of Array.isArray(S.kept) ? S.kept : []) if (N.gid(id)) have[N.gid(id)] = got()[id] ? got()[id].v | 0 : 0;
        N.check(have, async (j, turned) => {
            if (j) {
                const g = G(), down = (j.down || []).map(x => "g." + x).filter(x => N.gid(x)), back = g.down.filter(x => !down.includes(x)); g.down = down; if (down.length || back.length) saveSoon();
                for (const id of down) if (H.RUN.app && H.RUN.app.id === id) H.stopApp();
                for (const id of Object.keys(have)) if ((j.up && j.up[id] > have[id]) || (!have[id] && !down.includes("g." + id))) { const a = await N.app(id, true); if (a && know(a)) { got()["g." + id] = { v: a.v, src: a.src, o: a.o, m: a.m, a: a.a }; writeGot(); } }
                if (N.ready() && N.NET.me && (N.NET.me.n || linked())) await N.mine();
            }
            if (j || turned) soft("home");
        }, force);
    }
    const linked = () => WS.D.list.some(d => d.g);
    N.whenHello(async me => { if (me && me.n && N.ready() && await N.mine(true)) { soft("home"); } });

    // ── her own: how a draft stands ──
    const canon = src => { const c = compile(src, H.SDK); return c.ast ? print(c.ast) : src; };
    const mineOf = d => (d && d.g && N.NET.mine ? N.NET.mine.apps.find(a => a.id === d.g) || null : null);
    /** → null | "wait" | "live" | "fix" | "down" */
    function state(d) {
        const a = mineOf(d); if (!a) return null; const L = a.last;
        if (a.st === "pulled") return L && L.st === "wait" ? "wait" : "down"; if (a.st === "hidden" || (L && L.st === "wait")) return "wait";
        if (L && L.st === "no" && L.v > a.v) return "fix"; return a.st === "live" ? "live" : null;
    }
    const changed = d => !d.gs || hash(canon(d.src)) !== d.gs;
    const can = () => N.open() && WS.cap() > 0;
    /** The one row under a running draft (Try). */
    function strip(d) {
        if (!N.ready()) return ""; const st = state(d), a = mineOf(d);
        if (!st) return can() ? btn("Send it to the Grove", "grove", "b-primary") : "";
        const T = { wait: ["clock", "#E8B93C", "Waiting for a reviewer", "See where it is"], live: ["tree", LEAF, "It's in the Grove", a.k ? people(a.k) : "Other players can get it now"], fix: ["wrench", "#E5484D", "The Grove: fix one thing", REASONS[a.last && a.last.why] || "See what they said"], down: ["stop", "#E5484D", "It was taken down", REASONS[a.why] || "See why"] }[st];
        return `<button class="btn lp-row pa-row" data-do="grove">${UI.tile(T[0], T[1], st, "sm")}<span class="lp-tx"><b>${esc(T[2])}</b><small>${esc(T[3])}</small></span></button>`;
    }
    /** A little mark on her app in the folder. */
    const mark = d => { const s = N.ready() && state(d); return s === "fix" || s === "down" ? `<i class="pw-bang">!</i>` : s === "wait" ? `<i class="pg-mark">${icon("clock")}</i>` : ""; };

    // ── the page "Send it to the Grove" ──
    function head(d) { const c = compile(d.src, H.SDK).ast; return { name: c ? c.name : d.name, about: (c && c.about) || "", glyph: d.glyph, colour: d.colour }; }
    /** The name, the line, the picture: written into the app's own first card. */
    function edit(d, o) {
        const c = compile(d.src, H.SDK); if (!c.ast) return false; const a = c.ast;
        if (o.name != null && o.name.trim()) a.name = o.name.trim().slice(0, 30); if (o.about != null) a.about = o.about.trim().slice(0, 200) || null;
        if (o.glyph || o.colour) a.icon = { glyph: o.glyph || (a.icon && a.icon.glyph) || "sparkle", colour: o.colour || (a.icon && a.icon.colour) || UI.colourOf("", d.id) };
        const src = print(a); if (src === d.src) return false; WS.setSrc(d, src); return true;
    }
    const steps = (a, b, c) => `<div class="pg-steps"><span class="${a}"><i>${icon("mail")}</i>Sent</span><span class="${b}"><i>${icon(b === "bad" ? "wrench" : "eye")}</i>${b === "bad" ? "Fix one thing" : "A reviewer tries it"}</span><span class="${c}"><i>${icon("tree")}</i>In the Grove</span></div>`;
    const errCard = (title, text) => `<div class="lp-card pa-err"><b>${esc(title)}</b><small>${esc(text)}</small></div>`;
    function drawSend(el, d) {
        const h = head(d), st = state(d), a = mineOf(d), me = safe(() => ctx.accounts.name, ""), col = UI.colourOf(d.colour, d.id);
        if (V.pick) { el.innerHTML = `<div class="pa" style="--pc:${LEAF}"><p class="pa-sec">Choose a picture</p><div class="pw-icons">${ICONS.map(n => `<button class="btn pw-ic${n === d.glyph ? " on" : ""}" data-icon="${esc(n)}" aria-label="${esc(n)}">${UI.tile(n, col, n, "sm")}</button>`).join("")}</div><p class="pa-sec">And a color</p><div class="pa-chips">${TILE_COLOURS.map(c => `<button class="btn pw-col${c.toLowerCase() === col.toLowerCase() ? " on" : ""}" style="--c:${c}" data-col="${c}" aria-label="color ${c}"></button>`).join("")}</div></div>`; }
        else {
            let x = `<div class="pa" style="--pc:${LEAF}">`; const L = a && a.last, isNew = changed(d), form = !st || st === "fix" || st === "down" || isNew, w = V.note;
            if (st === "wait") x += steps("ok", "now", "") + `<p class="pa-t s-center">${a.st === "hidden" ? "A few players reported it, so a reviewer is looking at it again." : "A reviewer tries every app before anybody else gets it. You'll hear in Messages."}</p>`;
            else if (st === "live") x += steps("ok", "ok", "ok") + `<p class="pa-t s-center s-good s-bold">It's in the Grove!${a.k ? " " + esc(people(a.k)) + "." : " Other players can get it now."}</p>`;
            else if (st === "fix") x += steps("ok", "bad", "") + errCard(REASONS[L.why] || REASONS.other, (L.note ? `"${L.note}"` : "") + (L.ln ? (L.note ? " " : "") + "Look at line " + L.ln + "." : "") || "Change it and send it again.") + btn("Show me where", "where", "b-quiet") + (a.v ? `<p class="lp-note">The version before it stays in the Grove.</p>` : "");
            else if (st === "down") x += errCard("It was taken down", REASONS[a.why] || REASONS.other) + `<p class="lp-note">Fix that and you can send it again.</p>`;
            if (w) x += errCard(w.why === "offline" ? "No answer" : "Not yet", say(w)) + (w.ln ? btn("Show me where", "whereme", "b-quiet") : "");
            if (form) {
                x += `<p class="pa-sec">What other players will see</p><div class="pg-card">${UI.tile(d.glyph, d.colour, d.id, "lg")}<span><b>${esc(h.name)}</b><small>by ${who(me)}</small><p>${esc(h.about || "…")}</p></span></div>`;
                x += `<p class="pw-lab"><span>Its name</span></p><input class="pa-in nav" id="pgName" maxlength="${NAME_MAX}" value="${esc(h.name.slice(0, NAME_MAX))}" autocomplete="off" spellcheck="false" enterkeyhint="done">`;
                x += `<p class="pw-lab"><span>What it does, in one line</span></p><input class="pa-in nav" id="pgAbout" maxlength="${ABOUT_MAX}" value="${esc(h.about.slice(0, ABOUT_MAX))}" placeholder="It counts how many knishes you ate" autocomplete="off" enterkeyhint="done">`;
                x += btn("Change the picture", "pic", "b-quiet");
                if (!(N.NET.mine && N.NET.mine.rules)) x += `<p class="pa-sec">The Grove's rules</p><ul class="pg-rules">${MAKER_RULES.map(r => `<li>${esc(r)}</li>`).join("")}</ul>`;
                x += !me ? errCard("Pick a username first", "The Grove shows who made it. You can pick one in Settings, under Your name.") : btn(V.sending ? "Sending…" : st === "wait" ? "Send this one instead" : a && a.v ? "Send the new version" : N.NET.mine && N.NET.mine.rules ? "Send it" : "I'll keep to the rules. Send it", "send", "b-primary pg-go");
            } else if (st === "live") x += H.desk() ? `<p class="lp-note">On the phone it's in Apps, in the Grove.</p>` : btn("See it in the Grove", "see", "b-primary");
            if (st === "wait" && a.st !== "hidden") x += btn("Take it back", "back", "b-quiet");
            if (st === "live") x += btn(V.sure === "out" ? "Really take it out?" : "Take it out of the Grove", "out", "b-quiet b-small");
            el.innerHTML = x + `</div>`;
        }
        const box = el.firstChild, val = id => { const i = box.querySelector("#" + id); return i ? i.value : null; }, gather = () => (V.pick ? false : edit(d, { name: val("pgName"), about: val("pgAbout") }));
        H.typing(box);
        box.addEventListener("change", () => { if (gather()) { V.note = null; const p = box.querySelector(".pg-card b"), t = box.querySelector(".pg-card p"), n = head(d); if (p) p.textContent = n.name; if (t) t.textContent = n.about || "…"; } });
        box.addEventListener("click", async e => {
            let t; if ((t = e.target.closest("[data-icon]"))) { edit(d, { glyph: t.dataset.icon }); V.pick = false; return go({ top: true }, `[data-do="pic"]`); } if ((t = e.target.closest("[data-col]"))) { edit(d, { colour: t.dataset.col }); return go(); }
            if (e.target.closest("input")) { e.target.closest("input").focus(); return; } if (!(t = e.target.closest("[data-do]")) || V.sending) return; const what = t.dataset.do; gather(); if (what !== "out") V.sure = "";
            if (what === "pic") { V.pick = true; return go({ top: true }); } if (what === "where" || what === "whereme") return H.toLine(d, what === "where" ? a.last.ln : V.note.ln); if (what === "see") { stale(); return openApp(a.id, "send"); }
            if (what === "out" && V.sure !== "out") { V.sure = "out"; return go(undefined, `[data-do="out"]`); }
            if (what === "send") return send(d); if (what === "back" || what === "out") { V.sending = true; const r = await N.post(what === "back" ? "withdraw" : "out", { id: a.id }); V.sending = false; V.sure = ""; if (!r.ok) V.note = r; else { V.note = null; H.toast(what === "back" ? "You have it back." : "It's out of the Grove."); } stale(); await N.mine(true); soft("send"); }
        });
    }
    const stale = () => N.stale();
    async function send(d) {
        const I = inspect(d.src, undefined); if (!I.ok) { V.note = I; return go({ top: true }); }
        V.sending = true; V.note = null; go(undefined, `[data-do="send"]`); const a = mineOf(d), r = await N.post("submit", Object.assign({ src: d.src, rules: 1 }, d.ai ? { ai: 1 } : {}, a ? { id: a.id } : {})); V.sending = false;
        if (!r.ok) { V.note = r; if (r.why === "offline" || r.why === "rate") V.note = { why: "offline" }; } else { d.g = r.id; d.gs = hash(I.app.src); WS.write(); await N.mine(true); H.toast(r.ahead > 0 ? `Sent! ${r.ahead} ahead of it.` : "Sent!"); emit("apps:sent", { id: d.id }); }
        if (NAV.page === "send" && H.onScreen()) go({ top: true }); return r;
    }
    /** Go to the send page of a draft. */
    function openSend(id) { WS.load(); const d = WS.byId(id); if (!d) return false; if (WS.coached(d)) return WS.open(d.id);          // (in the middle of a lesson: the lesson first)
        H.stopApp(); NAV.page = "send"; NAV.id = id; V.note = null; V.sure = ""; V.pick = false; if (N.ready()) N.mine().then(() => soft("send")); return true; }

    // ── the Grove ──
    const shown = L => { const g = G(); return L.filter(a => !g.hid.includes(a.id) && !g.hm.includes(a.m)); };
    async function load(fresh) {
        if (V.busy) return; V.busy = true; if (fresh) { V.p = 0; V.rows = null; } const p = V.p, key = V.by + "|" + V.q, r = await N.list(V.by, V.q, p); V.busy = false;
        if (key !== V.by + "|" + V.q) return load(true); V.off = !r; if (r) { V.rows = p && V.rows ? V.rows.concat(r.list.filter(x => !V.rows.some(y => y.id === x.id))) : r.list; V.more = r.more; } soft("grove");
    }
    function openGrove() { H.stopApp(); NAV.page = "grove"; V.q = ""; V.by = "new"; load(true); }
    function drawGrove(el) {
        const L = V.rows ? shown(V.rows) : null, g = G(), k = S.kept || [];
        let h = `<div class="pa" style="--pc:${LEAF}"><input class="pa-in nav" id="pgFind" placeholder="Find an app" maxlength="24" value="${esc(V.q)}" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="search"><div class="pa-chips">${[["new", "New"], ["top", "Most kept"]].map(([id, n]) => `<button class="btn pa-chip${V.by === id ? " on" : ""}" data-by="${id}">${n}</button>`).join("")}</div>`;
        if (!L) h += `<p class="pa-t s-dim s-center">${V.off ? "Can't reach the Grove right now. Try again in a bit." : "Looking…"}</p>` + (V.off ? btn("Try again", "again", "b-quiet") : "");
        else if (!L.length) h += `<p class="pa-t s-center">${V.q ? "Nothing by that name." : "Nothing here yet. Yours could be the first!"}</p>` + (!V.q && can() && !H.away() ? btn("Make an app", "make", "b-primary") : "");
        else h += `<div class="pg-list">${L.map(a => `<button class="btn lp-row pa-row" data-gapp="${a.id}">${UI.tile(a.g, a.c, a.id)}<span class="lp-tx"><b>${esc(a.n)}</b><small>${esc(a.a)}</small></span><span class="lp-meta">${k.includes("g." + a.id) ? `<i class="pg-tag" style="font-style:normal">On</i>` : ""}</span></button>`).join("")}</div>` + (V.more ? btn("Show more", "more", "b-quiet") : "");
        if (L && (g.hm.length || g.hid.length)) h += btn("Show the ones I hid", "unhide", "b-quiet b-small");
        el.innerHTML = h + `</div>`; const box = el.firstChild; H.typing(box);
        box.addEventListener("change", e => { if (e.target.id === "pgFind" && e.target.value.trim() !== V.q) { V.q = e.target.value.trim(); load(true).then(() => soft("grove")); go(); } });
        box.addEventListener("click", e => {
            let t = e.target.closest("input"); if (t) { t.focus(); return; } if ((t = e.target.closest("[data-by]"))) { if (V.by !== t.dataset.by) { V.by = t.dataset.by; load(true); go(undefined, `[data-by="${V.by}"]`); } return; }
            if ((t = e.target.closest("[data-gapp]"))) return openApp(t.dataset.gapp, "grove"); if (!(t = e.target.closest("[data-do]"))) return;
            const w = t.dataset.do; if (w === "again") load(true); else if (w === "more") { V.p++; load(); } else if (w === "make") { WS.newPage(); return go({ top: true }); } else if (w === "unhide") { g.hm = []; g.hid = []; saveSoon(); } go();
        });
    }
    /** One app's page (index.js draws it). from: the page ‹ goes back to. */
    async function openApp(id, from) {
        const pid = "g." + id; NAV.page = "info"; NAV.id = pid; NAV.from = from || "grove"; NAV.ask = false; V.live = true; V.miss = ""; go({ top: true });
        const a = await N.app(id); if (a) { const e = REG.get(pid); if (!e || e.v !== a.v || !e.grove) { if (!know(a)) V.miss = "This app needs a newer version of the game."; } else e.grove.k = a.k; } else if (!REG.has(pid)) V.miss = a === false ? "That app isn't in the Grove any more." : "Can't reach the Grove right now. Try again in a bit.";
        if (NAV.page === "info" && NAV.id === pid) soft("info");
    }
    const missing = () => `<div class="pa" style="--pc:${LEAF}"><p class="pa-t s-dim s-center">${esc(V.miss || "Getting it…")}</p></div>`;
    /** The Grove's part of an app's page: at the bottom, quiet. */
    const infoHtml = a => `<p class="pa-sec">From the Grove</p>${btn("See how it's made", "gsrc", "b-quiet")}${btn("Something wrong with it?", "gwrong", "b-quiet")}${N.role() && !H.away() ? btn("Open it in Review", "greview", "b-quiet") : ""}`;
    function info(what, a) { if (what === "gsrc" || what === "gwrong") { NAV.back = NAV.from; NAV.page = what === "gsrc" ? "src" : "wrong"; NAV.id = a.id; go({ top: true }); return true; } if (what === "greview") { H.review.open(a.grove.id, true); return true; } return false; }
    function drawSrc(el, a) {
        el.innerHTML = `<div class="pa" style="--pc:${LEAF}"><p class="pa-sec">How ${esc(a.name)} is made</p><pre class="pw-eg pg-src">${esc(a.src)}</pre>${btn("Make my own copy to change", "copy", "b-primary")}</div>`;
        el.querySelector(`[data-do="copy"]`).addEventListener("click", () => { H.toast(WS.remix(a.id) ? (H.away() ? "A copy is on your computer now." : "") : WS.full()); go({ top: true }); });
    }
    function drawWrong(el, a) {
        const g = G(); el.innerHTML = `<div class="pa" style="--pc:${LEAF}"><p class="pa-t">What's wrong with ${esc(a.name)}? Nobody is told it was you.</p><div class="pg-list">${Object.keys(REPORTS).map(k => `<button class="btn lp-row pa-row" data-why="${k}"><span class="lp-tx"><b>${esc(REPORTS[k])}</b></span></button>`).join("")}</div>${btn(`Hide every app by ${a.by || "this maker"}`, "hide", "b-quiet")}</div>`;
        const off = () => { if ((S.kept || []).includes(a.id)) H.drop(a.id); REG.delete(a.id); saveSoon(); stale(); openGrove(); go({ top: true }); };
        el.firstChild.addEventListener("click", e => {
            const w = e.target.closest("[data-why]"), h = e.target.closest(`[data-do="hide"]`); if (w) { N.post("report", { id: a.grove.id, why: w.dataset.why }); if (!g.hid.includes(a.grove.id)) g.hid = g.hid.concat([a.grove.id]).slice(-200); H.toast("Thanks. You won't see it any more."); off(); }
            else if (h) { if (a.grove.m && !g.hm.includes(a.grove.m)) g.hm = g.hm.concat([a.grove.m]).slice(-200); for (const id of (S.kept || []).slice()) { const x = REG.get(id); if (x && x.grove && x.grove.m === a.grove.m) H.drop(id); } H.toast("Hidden."); off(); }
        });
    }

    // ── the folder's front page ──
    function homeHtml() {
        if (!N.ready()) return ""; const r = N.role(), q = (N.NET.me && N.NET.me.q) || 0;
        return `<p class="pa-sec">From other players</p><button class="btn lp-row pa-row" data-wide="1" data-grove="1">${UI.tile("tree", LEAF, "grove")}<span class="lp-tx"><b>The Grove</b><small>Apps other players made</small></span></button>` +
            (r && !H.away() ? `<button class="btn lp-row pa-row" data-wide="1" data-review="1">${UI.tile("shield", "#7A6FD6", "review")}<span class="lp-tx"><b>Review</b><small>${q ? q + " waiting" : "Nothing waiting"}</small></span>${q ? `<span class="lp-meta"><i class="lp-badge">${q}</i></span>` : ""}</button>` : "");
    }
    /** Her apps in the Grove that this phone has no draft of (a new phone): one row each, to have the text again. */
    const lost = () => (N.ready() && N.NET.mine ? N.NET.mine.apps.filter(a => a.st !== "out" && !WS.D.list.some(d => d.g === a.id)) : []);
    async function fetchBack(id) { const r = await N.post("text", { id }); if (!r.ok) return H.toast("Can't reach the Grove right now."); const d = WS.create(r.src, "try"); if (!d) return H.toast(WS.full()); d.g = id; d.gs = hash(r.src); WS.write(); go({ top: true }); }

    // ── a letter in 💬 Messages when something happened to one of hers ──
    const LINE = a => { const L = a.last, n = a.n || (L && L.n) || "Your app"; if (a.st === "pulled") return [n + " was taken down", REASONS[a.why] || REASONS.other]; if (a.st === "hidden") return [n + " is being looked at", "A few players reported it. A reviewer will decide."]; if (L && L.st === "no" && L.v > a.v) return [n + " needs one fix", REASONS[L.why] || REASONS.other]; return [n + " is in the Grove", "Other players can get it now."]; };
    if (ctx.phone && ctx.phone.add) ctx.phone.add({ kind: "notice", id: "grove", order: 34, visible: () => H.live() && N.news().length > 0,
        row: () => { const L = N.news(), a = L[0]; if (!a) return null; const t = LINE(a); return { icon: "🌳", color: LEAF, title: L.length > 1 ? `The Grove: ${L.length} letters` : t[0], sub: t[1], badge: "!" }; },
        render: (el, api) => {
            const L = N.news(); el.innerHTML = `<div class="pa" style="--pc:${LEAF}">${L.map(a => { const t = LINE(a), d = WS.D.list.find(x => x.g === a.id); return `<div class="pg-card">${UI.tile(a.g, a.c, a.id, "lg")}<span><b>${esc(t[0])}</b><p>${esc(t[1])}${a.last && a.last.st === "no" && a.last.v > a.v && a.last.note ? ` "${esc(a.last.note)}"` : ""}</p></span></div>${d && !H.moved() ? `<button class="btn pa-btn b-primary" data-d="${esc(d.id)}">Open it</button>` : ""}`; }).join("")}${H.moved() && L.some(a => WS.D.list.some(x => x.g === a.id)) ? H.wayRow() : ""}</div>`;
            el.firstChild.addEventListener("click", e => { const b = e.target.closest("[data-d]"); if (e.target.closest("[data-way]")) { const s = H.way(); if (s) api.toast(s); return; } if (b) api.open(H.ID, { send: b.dataset.d }); }); N.mine(true, true);
        } });

    return {
        check, ensure, isDown, state, strip, mark, openSend, openGrove, openApp, missing, infoHtml, info, homeHtml, lost, fetchBack, can, V, N, G, got, hash, send, stale,
        /** → true when the page is one of mine and it's drawn */
        draw(el) {          // (into whatever box it is given: the phone today, a wider screen some day)
            V.el = el; if (NAV.page === "send") { WS.load(); const d = WS.byId(NAV.id); if (!d || !N.ready()) return false; drawSend(el, d); return true; }
            if (NAV.page === "grove") { if (!N.ready()) return false; if (!V.rows && !V.busy && !V.off) load(true); drawGrove(el); return true; }
            if (NAV.page === "src" || NAV.page === "wrong") { const a = REG.get(NAV.id); if (!a || !a.grove) return false; (NAV.page === "src" ? drawSrc : drawWrong)(el, a); return true; }
            return false;
        },
        back() {
            if (NAV.page === "send") { if (V.pick) { V.pick = false; go({ top: true }, `[data-do="pic"]`); return true; } const i = document.getElementById("pgName"), l = document.getElementById("pgAbout"), d = WS.byId(NAV.id); if (d && i) edit(d, { name: i.value, about: l ? l.value : null }); if (!WS.open(NAV.id, "try")) return false; go({ top: true }); return true; }
            if (NAV.page === "grove") { H.goHome(); return true; }
            if (NAV.page === "src" || NAV.page === "wrong") { NAV.page = "info"; NAV.from = NAV.back || "grove"; go({ top: true }); return true; }
            return false;
        },
    };
}
