// features/apps/review.js — 🛡️ REVIEW: the admin and the QA reviewers look at an app before anybody else gets it (roadmap 63 stage 3).
//
// Only drawn when the RELAY said she is a reviewer (grovenet.js › role); drawing it for somebody else would get her nothing: the relay
// checks every call by account. One app, three tabs: Try (it runs in the same box as every app; what it would DO is written down, not
// done) · Text (all of it; what is new since the last version is green, what went is red; tap a line to point at it) · Decide.
import { compile, Runtime, MemStore, LIMITS } from "./lang.js";
import { REASONS, REPORTS, NOTE_MAX } from "./groverules.js";
import { PERMS } from "./sdktable.js";
import { ctx } from "../../core/ctx.js";
import * as UI from "./ui.js";
import * as N from "./grovenet.js";
import { who, people } from "./grove.js";
import { split, shape } from "./desk.js";

const esc = UI.esc, VIO = "#7A6FD6", btn = (label, what, cls = "") => `<button class="btn pa-btn ${cls}" data-do="${what}">${esc(label)}</button>`;
const KIND = { new: "New", update: "New version", reports: "Reported", pulled: "Taken down" };

export function init(H) {
    const { NAV, RUN } = H, V = { q: null, a: null, tab: "try", why: "", note: "", ln: 0, sure: "", err: "", busy: false, see: false, did: [], desk: false };
    const go = (o, sel) => { const a = H.api(); if (!a) return; a.refresh(o); if (sel) a.focus(sel); };
    const here = p => NAV.page === p && H.onScreen();
    const WHY = { gone: "Somebody was faster, or its maker took it back.", yours: "It's yours: another reviewer looks at it.", boss: "Only the admin can do that.", note: "Something in your note can't be sent. Try other words.", nobody: "Nobody has that name.", stopped: "Its maker is stopped.", review: "Decide about the reports first.", staff: "You're not a reviewer any more.", offline: "Can't reach the Grove right now." };

    async function queue() { const r = await N.post("review/queue"); V.err = r.ok ? "" : WHY[r.why] || WHY.offline; if (r.ok) { V.q = r; if (N.NET.me) N.NET.me.q = r.n; } if (here("review")) go(); moon(); }
    /** 🫙 Notes in jars on the moon that two players reported (space/moon/jar-desk.js; only while the relay has them on) */
    let jars = null; async function moon() { const W = ctx.worldClock; if (!W || !W.flags || !(W.flags.moonjars > 0)) return; try { jars = jars || await import("../space/moon/jar-desk.js"); await jars.load(); if (here("review") && !V.desk) go(); } catch (e) { console.warn("[review] moon", e); } }
    function openQueue() { H.stopApp(); NAV.page = "review"; V.desk = false; V.sure = ""; queue(); go({ top: true }); }
    async function open(id, live) {
        H.stopApp(); NAV.page = "rev"; NAV.id = id; Object.assign(V, { a: null, tab: "try", why: "", note: "", ln: 0, sure: "", err: "", see: false, did: [], from: live ? "info" : "review" }); go({ top: true });
        const r = await N.post("review/get", live ? { id, live: 1 } : { id }); if (NAV.id !== id) return; if (!r.ok) V.err = WHY[r.why] || WHY.offline; else V.a = r.app; if (here("rev")) go({ top: true });
    }
    /** It runs here with every fact of the game, and with what it would do only written down. */
    function start() {
        const c = compile(V.a.src, H.SDK); if (!c.ok) return c.error.message;
        const sdk = new Map(H.SDK); for (const [k, r] of sdk) if (r.act) sdk.set(k, Object.assign({}, r, { fn: (rt, x) => { V.did.unshift(k + (x == null ? "" : " " + String(x)).slice(0, 60)); V.did.length = Math.min(V.did.length, 6); return true; } }));
        const e = H.entry({ id: "rv." + V.a.id, v: V.a.v, src: V.a.src, blurb: "" }, c, V.a.o); H.stopApp();
        RUN.app = e; RUN.ms = null; RUN.rt = new Runtime(c.ast, { sdk, allow: () => V.see, store: new MemStore(null, LIMITS.store) }); RUN.view = null; RUN.key = ""; RUN.last = 0; RUN.rt.open(); H.tick(); return "";
    }
    /** The new text against the old one: [[" " | "+" | "-", line, its number]]. What went is shown too: taking a line out changes an app as much as putting one in. */
    function diff(old, src) {
        const B = src.replace(/\n$/, "").split("\n"); if (!old) return B.map((l, i) => [" ", l, i + 1]); const A = old.replace(/\n$/, "").split("\n"); let s = 0, e = 0;
        while (s < A.length && s < B.length && A[s] === B[s]) s++; while (e < A.length - s && e < B.length - s && A[A.length - 1 - e] === B[B.length - 1 - e]) e++;
        const a = A.slice(s, A.length - e), b = B.slice(s, B.length - e), out = B.slice(0, s).map((l, i) => [" ", l, i + 1]), n = a.length, m = b.length;
        if (n * m > 4e6) { for (const l of a) out.push(["-", l, 0]); b.forEach((l, i) => out.push(["+", l, s + i + 1])); }
        else { const W = m + 1, T = new Uint16Array((n + 1) * W); for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) T[i * W + j] = a[i] === b[j] ? T[(i + 1) * W + j + 1] + 1 : Math.max(T[(i + 1) * W + j], T[i * W + j + 1]); let i = 0, j = 0; while (i < n || j < m) { if (i < n && j < m && a[i] === b[j]) { out.push([" ", b[j], s + j + 1]); i++; j++; } else if (i < n && (j >= m || T[(i + 1) * W + j] >= T[i * W + j + 1])) out.push(["-", a[i++], 0]); else { out.push(["+", b[j], s + j + 1]); j++; } } }
        return out.concat(B.slice(B.length - e).map((l, i) => [" ", l, B.length - e + i + 1]));
    }
    const said = o => Object.keys(o || {}).filter(k => REPORTS[k]).map(k => `${REPORTS[k]}: ${o[k] | 0}`).join(". ");

    function drawQueue(el) {
        const q = V.q, boss = N.role() === "admin"; let h = `<div class="pa" style="--pc:${VIO}">`;
        if (V.err) h += `<p class="pa-t s-center">${esc(V.err)}</p>`; if (!q) h += V.err ? "" : `<p class="pa-t s-dim s-center">Looking…</p>`;
        else if (V.desk && boss) {
            h += `<button class="btn lp-row pa-row" data-do="pause" role="switch" aria-checked="${!q.pause}"><span class="lp-tx"><b>Take new apps</b><small>Off: the rest goes on, nothing new comes in</small></span><span class="pa-sw${q.pause ? "" : " on"}"></span></button><p class="pa-sec">Reviewers</p>`;
            h += q.staff.map(s => `<div class="pa-rowd"><span class="lp-tx"><b>${who(s.n)}</b><small>${s.role === "admin" ? "Admin" : "Reviewer"}</small></span>${s.role === "qa" ? `<button class="btn pa-chip" data-off="${esc(s.n)}">${V.sure === "off" + s.n ? "Really?" : "Remove"}</button>` : ""}</div>`).join("");
            if ((q.stopped || []).length) h += `<p class="pa-sec">Stopped makers</p>` + q.stopped.map(n => `<div class="pa-rowd"><span class="lp-tx"><b>${who(n)}</b></span><button class="btn pa-chip" data-in="${esc(n)}">Let back in</button></div>`).join("") + `<p class="pa-sec">One more reviewer</p>`;
            h += `<input class="pa-in nav" id="rvName" placeholder="A username" maxlength="16" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="done">${btn("Make them a reviewer", "add", "b-primary")}<p class="lp-note">${q.count.live === 1 ? "1 app" : q.count.live + " apps"} in the Grove, ${Math.max(1, Math.round(q.count.bytes / 1024))} KB.</p>`;
        } else {
            const rows = L => `<div class="pg-list">${L.map(a => `<button class="btn lp-row pa-row" data-rev="${a.id}" ${a.kind === "pulled" ? `data-live="1"` : ""}>${UI.tile(a.g, a.c, a.id)}<span class="lp-tx"><b>${esc(a.n)}</b><small>${a.kind === "pulled" ? "by" : KIND[a.kind] + ", by"} ${who(a.o)}</small></span></button>`).join("")}</div>`;
            h += q.pause ? `<p class="lp-note">New apps are paused.</p>` : ""; h += q.list.length ? rows(q.list) : `<p class="pa-t s-center">Nothing waiting. Nice.</p>`; if (q.down.length) h += `<p class="pa-sec">Taken down</p>` + rows(q.down); if (boss) h += btn("Reviewers and new apps", "desk", "b-quiet"); if (H.desk()) h += btn("Look through the Grove", "grove", "b-quiet");
        }
        el.innerHTML = h + `</div>`; const box = el.firstChild; H.typing(box); if (jars && !V.desk) jars.draw(box, { esc, go: () => go(), toast: t => H.toast(t) });
        box.addEventListener("click", async e => {
            let t = e.target.closest("input"); if (t) { t.focus(); return; } if ((t = e.target.closest("[data-rev]"))) return open(t.dataset.rev, !!t.dataset.live);
            if ((t = e.target.closest("[data-in]"))) return act("stop", { name: t.dataset.in, on: 0 }, "Done.", queue);
            if ((t = e.target.closest("[data-off]"))) { const n = t.dataset.off; if (V.sure !== "off" + n) { V.sure = "off" + n; return go(); } V.sure = ""; return act("staff", { name: n, on: 0 }, "Done.", queue); }
            if (!(t = e.target.closest("[data-do]"))) return; const w = t.dataset.do; if (w === "grove") { H.grove.openGrove(); return go({ top: true }); } if (w === "desk") { V.desk = true; return go({ top: true }); } if (w === "pause") return act("pause", { on: q.pause ? 0 : 1 }, "", queue); if (w === "add") return act("staff", { name: box.querySelector("#rvName").value.trim(), on: 1 }, "Done.", queue);
        });
    }
    async function act(what, body, done, then) { if (V.busy) return; V.busy = true; const r = await N.post("review/" + what, body); V.busy = false; if (!r.ok) { H.toast(WHY[r.why] || WHY.offline); if (r.why === "gone") openQueue(); return; } if (done) H.toast(done); N.stale(); then(); }

    function decideHtml(a, boss) {
        const waits = a.vst === "wait", rep = said(a.rep), can = !a.mine || boss, chips = `<div class="pa-chips">${Object.keys(REASONS).map(k => `<button class="btn pa-chip${V.why === k ? " on" : ""}" data-why="${k}">${esc({ broken: "Doesn't work", words: "Words", asks: "Asks private things", copy: "A copy", pretend: "Pretends", empty: "Too little", holy: "Something holy", other: "Other" }[k])}</button>`).join("")}</div>`;
        let h = `<div class="pg-card">${UI.tile(a.g, a.c, a.id, "lg")}<span><b>${esc(a.n)}</b><small>by ${who(a.o)}, version ${a.v}</small><p>${esc(a.a)}</p></span></div>`;
        h += `<p class="pa-t s-dim">It can see: ${a.s.length ? esc(a.s.map(p => (PERMS[p] || { name: p }).name.toLowerCase()).join(", ")) : "nothing of hers"}.</p>`; if (a.ai) h += `<p class="pa-t s-dim">Made with Describe it.</p>`; for (const n of a.notes || []) h += `<p class="pa-t s-warn">${esc(n)}</p>`; if (rep) h += `<p class="pa-t s-bad">${esc(rep)}</p>`; if (a.past && a.past.length) h += `<p class="pa-t s-dim">Sent back before: ${esc(a.past.map(p => REASONS[p.why] || "").join(" "))}</p>`;
        if (!can) return h + `<p class="pa-t s-bold s-center">${esc(WHY.yours)}</p>`; const down = a.st === "pulled" && !waits;
        h += waits ? btn("Let it into the Grove", "yes", "b-primary") : down ? btn("Put it back in the Grove", "restore", "b-primary") : a.st === "hidden" ? btn("It's fine. Put it back", "restore", "b-primary") : "";
        if (!down) { h += `<p class="pa-sec">${waits ? "Or send it back, because" : "Take it down, because"}</p>${chips}`; if (V.why) { if (waits) h += `<input class="pa-in nav" id="rvNote" maxlength="${NOTE_MAX}" value="${esc(V.note)}" placeholder="A few words for its maker" autocomplete="off" enterkeyhint="done"><p class="lp-note">${V.ln ? `You point at line ${V.ln}.` : "Tap a line in Text to point at it."}</p>`; h += btn(waits ? "Send it back" : "Take it down", waits ? "no" : "pull", "b-danger"); } }
        if (boss) h += `<p class="pa-sec">Only you</p>${btn(V.sure === "gone" ? "Really? There's no way back" : "Remove it for good", "gone", "b-quiet b-small")}${a.mine ? "" : btn(V.sure === "stop" ? `Really stop ${a.o}?` : "Stop this maker", "stop", "b-quiet b-small")}`;
        return h;
    }
    function drawOne(el) {
        const a = V.a, boss = N.role() === "admin"; if (!a) { el.innerHTML = `<div class="pa" style="--pc:${VIO}"><p class="pa-t s-dim s-center">${esc(V.err || "Getting it…")}</p></div>`; return; }
        const box = document.createElement("div"); const desk = H.desk(), tab = desk && desk.both && V.tab === "try" ? "text" : V.tab, again = () => `<div class="pw-foot">${btn("Start again", "restart", "b-quiet b-small")}${btn(V.see ? "It sees her things" : "It can't see her things", "see", "b-quiet b-small")}</div>` + (V.did.length ? `<p class="lp-note">It would: ${esc(V.did.join(", "))}</p>` : "");
        box.className = "pa pw" + (desk ? " lc-make " + shape(desk, V.tab === "try" && !desk.both ? "try" : "text") : ""); box.style.setProperty("--pc", VIO); let h = "", bad = "";
        if (tab === "try") { h = `<div class="pw-stage" id="pwStage"></div><div class="pw-foot">${btn("Start again", "restart", "b-quiet b-small")}${btn(V.see ? "It sees her things" : "It can't see her things", "see", "b-quiet b-small")}</div>` + (V.did.length ? `<p class="lp-note">It would: ${esc(V.did.join(", "))}</p>` : ""); }
        else if (tab === "text") { const R = diff(a.was, a.src), add = R.filter(r => r[0] === "+").length, cut = R.filter(r => r[0] === "-").length; h = (a.was ? `<p class="lp-note">${add} new, ${cut} taken out since the version that's out.</p>` : "") + `<pre class="pw-eg pg-src">${R.map(([k, l, n]) => (k === "-" ? `<span class="old">${esc(l) || " "}</span>` : `<span data-ln="${n}" class="${k === "+" ? "new" : ""}${V.ln === n ? " at" : ""}">${esc(l) || " "}</span>`)).join("")}</pre>`; }
        else h = decideHtml(a, boss);
        const tabs = `<div class="pw-tabs">${[["try", desk ? "App" : "Try"], ["text", "Text"], ["decide", "Decide"]].filter(x => !(desk && desk.both && x[0] === "try")).map(([id, n]) => `<button class="btn pw-tab${tab === id ? " on" : ""}" data-tab="${id}">${n}</button>`).join("")}</div>`;
        box.innerHTML = desk ? split({ code: tab === "try" ? "" : h, ctl: again(), mini: !desk.both && tab !== "try", name: esc(a.n), ok: true, say: "by " + esc(a.o), tail: tabs }) : h + tabs; el.appendChild(box); H.typing(box);
        if (desk || tab === "try") { const st = box.querySelector("#pwStage"); if (!RUN.rt || !RUN.app || RUN.app.id !== "rv." + a.id) bad = start(); if (bad) st.innerHTML = `<p class="pa-t s-bad">${esc(bad)}</p>`; else H.drawApp(st); }
        box.addEventListener("change", e => { if (e.target.id === "rvNote") V.note = e.target.value; });
        box.addEventListener("click", e => {
            const t = e.target.closest ? e.target : e.target.parentNode; if (!t || !t.closest || t.closest("#pwStage")) return; let x = t.closest("input"); if (x) { x.focus(); return; } const nt = box.querySelector("#rvNote"); if (nt) V.note = nt.value;
            if ((x = t.closest("[data-tab]"))) { if (V.tab === "try" && !desk) H.stopApp(); V.tab = x.dataset.tab; V.sure = ""; return go({ top: true }); } if ((x = t.closest("[data-ln]"))) { if (!x.textContent.trim()) return; const n = +x.dataset.ln; V.ln = V.ln === n ? 0 : n; box.querySelectorAll(".at").forEach(y => y.classList.remove("at")); if (V.ln) x.classList.add("at"); return; }
            if ((x = t.closest("[data-why]"))) { V.why = x.dataset.why; return go(undefined, `[data-why="${V.why}"]`); } if (!(x = t.closest("[data-do]"))) return; const w = x.dataset.do, id = a.id;
            if (w === "restart") { H.stopApp(); V.did = []; return go(); } if (w === "see") { V.see = !V.see; H.stopApp(); return go(undefined, `[data-do="see"]`); }
            if ((w === "gone" || w === "stop") && V.sure !== w) { V.sure = w; return go(undefined, `[data-do="${w}"]`); }
            if (w === "yes") return act("decide", { id, v: a.v, yes: 1 }, "It's in the Grove.", openQueue); if (w === "no") return act("decide", { id, v: a.v, why: V.why, note: V.note, ln: V.ln }, "Sent back.", openQueue); if (w === "pull") return act("pull", { id, why: V.why }, "Taken down.", openQueue); if (w === "restore") return act("back", { id }, "It's back.", openQueue);
            if (w === "gone") return act("gone", { id, why: V.why || "other" }, "Gone.", openQueue); if (w === "stop") return act("stop", { name: a.o, on: 1, why: V.why || "other" }, "Stopped.", openQueue);
        });
    }
    return { V, diff, open, openQueue, trying: () => NAV.page === "rev" && V.tab === "try", toDecide() { V.tab = "decide"; if (!H.desk()) H.stopApp(); go({ top: true }); },
        draw(el) { if (!N.role()) return false; if (NAV.page === "review") { drawQueue(el); return true; } if (NAV.page === "rev") { drawOne(el); return true; } return false; },
        back() { if (NAV.page === "review") { if (V.desk) { V.desk = false; go({ top: true }); return true; } H.goHome(); return true; } if (NAV.page === "rev") { if ((V.tab === "try" || (H.desk() && H.desk().both)) && RUN.rt && RUN.rt.back()) { H.show(); return true; } H.stopApp(); openQueue(); return true; } return false; } };
}
