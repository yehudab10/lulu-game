// features/phonestore/hack.js — 📡 THE KUMQUAT REMOTE (roadmap 59 b): a 📱 app on a Kumquat 7 and up. A list of the city
// things tamper already has (features/tamper: a speed camera's lens, a traffic light box, a junction box) within reach of her
// phone; each has a LOCK (data.js HACK) her phone's tier must meet. Tap one → a little game INSIDE the phone (never a
// pop-up): a drawn ring, a kumquat spinning round it, a green slice — tap when it's in the green, while City Hall's Wi-Fi
// guy fills the trace bar. In → tamper raises its flag, the same one the ✋ HOLD makes (`ctx.tamper.raise(id, { via:
// "phone" })`: nobody SAW her, nothing zaps her). Traced → tamper's repair bill (`ctx.tamper.traced(id)`).
// CARTOON ONLY: no real technique, only the city's own boxes — never a person, another player, their save or their phone.
import { ctx, on, emit, css } from "../../core/ctx.js";
import { HACK, BY_ID, L } from "./data.js";
import * as R from "./rules.js";
import { SV, live } from "./state.js";
import { drawKumquatSvg } from "./art.js";
import * as A from "../../audio.js";

export const HK = { g: null, site: null, view: null, res: "", log: [], raf: 0 };
const T = () => ctx.tamper;
const tamperLive = () => !!(T() && T().live);
const onFootNow = () => !!(ctx.foot && ctx.foot.active && ctx.state === "footRun");
function herPos() { return onFootNow() && ctx.foot.pos ? ctx.foot.pos : ctx.car && ctx.car.pos; }
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

/** The Remote's things near her: [{ id, kind, street, d, why }] nearest first (why: "" | tier | live | cool | edge | ?). */
export function targets() {
    if (!live() || !tamperLive() || !T().sites) return [];
    const p = herPos();
    if (!p) return [];
    const out = [];
    for (const s of T().sites()) {
        const H = HACK[s.kind];
        if (!H) continue;
        const d = Math.hypot(s.x - p.x, s.z - p.z);
        if (d > H.r) continue;
        const why = R.hackWhy(SV, s.kind) || (T().check ? T().check(s.id, { via: "phone" }) : "");
        out.push({ id: s.id, kind: s.kind, street: s.street || "", d, why });
    }
    return out.sort((a, b) => a.d - b.d);
}
/** Is the app on her phone? (a Kumquat 7 and up, tamper on — Shabbos / abroad / Dina it hides with tamper) */
export const hasRemote = () => live() && R.tierOf(SV) >= 1 && tamperLive();

/** Start a round at a site (the app + tests). → the game | why not */
export function begin(id, rnd = Math.random) {
    const t = targets().find(x => x.id === id);
    if (!t) return "?";
    if (t.why) return t.why;
    HK.g = R.game(t.kind, R.tierOf(SV), rnd);
    HK.site = t; HK.res = "";
    HK.log.push({ ev: "begin", kind: t.kind, site: id });
    return HK.g;
}
/** A round is over: in → tamper's flag; traced → the bill. → the line she reads */
export function settle() {
    const g = HK.g, t = HK.site;
    if (!g || !t || !g.done) return "";
    HK.g = null;
    if (g.done === "win") {
        const f = T() && T().raise ? T().raise(t.id, { via: "phone" }) : "?";
        const ok = f && typeof f === "object";
        if (ok) { emit("stat", { id: "remoteHacks", n: 1 }); emit("phonestore:remote", { kind: t.kind, site: t.id }); }
        HK.res = ok ? HACK[t.kind].done : L.hack.why[f] || L.hack.why["?"];
        HK.log.push({ ev: "win", kind: t.kind, ok });
    } else {
        if (T() && T().traced) T().traced(t.id);
        emit("phonestore:traced", { kind: t.kind, site: t.id });
        HK.res = L.hack.traced;
        HK.log.push({ ev: "traced", kind: t.kind });
    }
    return HK.res;
}
export function quit() { if (HK.g) HK.log.push({ ev: "quit" }); HK.g = null; HK.site = null; HK.res = L.hack.stopped; cancelAnimationFrame(HK.raf); }

// ── the drawing: a ring (the green slice), the kumquat spinning round it, the trace bar ──
const RR = 62, C = 80;
const pt = (a, r = RR) => [C + Math.sin(a * Math.PI * 2) * r, C - Math.cos(a * Math.PI * 2) * r];
function arc(a0, a1) {
    const [x0, y0] = pt(a0), [x1, y1] = pt(a1);
    return `M${x0.toFixed(1)} ${y0.toFixed(1)} A${RR} ${RR} 0 ${a1 - a0 > 0.5 ? 1 : 0} 1 ${x1.toFixed(1)} ${y1.toFixed(1)}`;
}
function draw(el) {
    const g = HK.g;
    if (!g || !el.isConnected) return;
    const svg = el.querySelector(".pst-rm-ring"), bar = el.querySelector(".pst-rm-trace i"), dots = el.querySelector(".pst-rm-dots");
    if (!svg) return;
    svg.querySelector(".g").setAttribute("d", arc(g.gap, g.gap + g.slice));
    const [x, y] = pt(g.a);
    svg.querySelector(".k").setAttribute("transform", `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(g.a * 360).toFixed(0)})`);
    if (bar) bar.style.width = `${Math.round(g.trace * 100)}%`;
    if (dots) dots.textContent = "●".repeat(g.got) + "○".repeat(Math.max(0, g.need - g.got));
}
function gameHtml(t) {
    const H = HACK[t.kind];
    return `<div class="lp-card lp-hero"><span class="lp-av" style="background:#FF8A3D">${H.icon}</span><span class="lp-tx"><b>${esc(H.name)}</b><small>${esc(t.street)}</small></span></div>
        <p class="lp-note">${esc(L.hack.how)}</p>
        <div class="pst-rm-box"><svg class="pst-rm-ring" viewBox="0 0 160 160" width="160" height="160" style="width:160px;height:160px" aria-hidden="true">
            <circle cx="${C}" cy="${C}" r="${RR}" fill="none" stroke="#37474F" stroke-width="14"/>
            <path class="g" d="" fill="none" stroke="#66BB6A" stroke-width="14" stroke-linecap="round"/>
            <circle cx="${C}" cy="${C}" r="40" fill="#F7F9FB"/>
            <g transform="translate(${C} ${C})">${drawKumquatSvg(0, 0, 34)}</g>
            <g class="k">${drawKumquatSvg(0, 0, 20)}</g>
        </svg></div>
        <div class="pst-rm-dots"></div>
        <div class="pst-rm-trace"><i></i></div><small class="pst-rm-tl">${esc(L.hack.trace)}</small>
        <button class="btn lp-row pst-rm-tap" id="pstTap">${esc(L.hack.tap)}</button>
        <button class="btn lp-row lp-mini" id="pstQuit">${esc(L.hack.stop)}</button>`;
}
function listHtml() {
    const list = targets();
    const rows = list.map((t, i) => {
        const H = HACK[t.kind], need = t.why === "tier" ? L.hack.needs.replace("{name}", (R.phoneFor(t.kind) || BY_ID.k7max).name) : L.hack.why[t.why] || "";
        return `<button class="btn lp-row" data-i="${i}"${t.why ? ' aria-disabled="true"' : ""}><span class="lp-av" style="background:${t.why ? "#90A4AE" : "#FF8A3D"}">${H.icon}</span><span class="lp-tx"><b>${esc(H.name)}</b><small>${esc(t.street)} · ${Math.round(t.d)} m${need ? ` · ${esc(need)}` : ""}</small></span><span class="lp-meta">${t.why ? "🔒" : esc(H.verb)}</span></button>`;
    }).join("");
    return `<div class="lp-card lp-hero"><span class="lp-av" style="background:#FF8A3D">📡</span><span class="lp-tx"><b>${esc(L.hack.head)}</b><small>${esc(L.hack.sub)}</small></span></div>`
        + (HK.res ? `<p class="lp-note">${esc(HK.res)}</p>` : "")
        + (rows || `<p class="lp-note">${esc(L.hack.none)}</p>`)
        + `<p class="lp-fine">Not affiliated with anything real. Works on city boxes only.</p>`;
}
function render(el, api) {
    cancelAnimationFrame(HK.raf);
    if (!HK.g) {
        const list = targets();
        el.innerHTML = listHtml();
        el.querySelectorAll("[data-i]").forEach(b => b.addEventListener("click", () => {
            const t = list[+b.dataset.i];
            if (!t) return;
            if (t.why) { api.toast(t.why === "tier" ? `🔒 ${L.hack.needs.replace("{name}", (R.phoneFor(t.kind) || BY_ID.k7max).name)}` : `🔒 ${L.hack.why[t.why] || ""}`); return; }
            const g = begin(t.id);
            if (typeof g === "object") api.refresh({ top: true });
        }));
        return;
    }
    el.innerHTML = gameHtml(HK.site);
    let last = performance.now();
    const loop = now => {
        if (!HK.g || !el.isConnected) return;
        R.tick(HK.g, Math.min(0.1, (now - last) / 1000)); last = now;
        draw(el);
        if (HK.g.done) { settle(); api.refresh({ top: true }); return; }
        HK.raf = requestAnimationFrame(loop);
    };
    draw(el);
    HK.raf = requestAnimationFrame(loop);
    el.querySelector("#pstTap").addEventListener("click", () => {
        if (!HK.g) return;
        const r = R.tap(HK.g);
        try { A.sfxFoley(r === "hit" ? "beep" : "thud", 0); } catch (e) { /* no audio */ }
        draw(el);
        if (HK.g.done) { settle(); api.refresh({ top: true }); }
    });
    el.querySelector("#pstQuit").addEventListener("click", () => { quit(); api.refresh({ top: true }); });
    api.focus("#pstTap");
}

css("phonestore-remote", `
.pst-rm-box{display:flex;justify-content:center;min-height:164px;flex:none}
.lphone svg.pst-rm-ring{display:block;width:160px;height:160px;max-width:none;flex:none;margin:2px auto}
.pst-rm-dots{text-align:center;font-size:18px;letter-spacing:4px;color:#FF8A3D}
.lphone .pst-rm-trace{flex:none;min-height:10px;height:10px;border-radius:5px;background:rgba(0,0,0,.25);overflow:hidden;margin:6px 4px 0}
.lphone .pst-rm-trace i{display:block;height:10px;width:0;background:linear-gradient(90deg,#FFCA28,#E53935)}
.pst-rm-tl{display:block;text-align:center;opacity:.8;margin-bottom:6px}
.lphone .btn.lp-row.pst-rm-tap{justify-content:center;font-size:22px;font-weight:700;letter-spacing:2px;background:linear-gradient(#FF9E5A,#E8590C);color:#fff}
`);

function registerApp() {
    if (!ctx.phone || !ctx.phone.addApp) return false;
    ctx.phone.addApp({
        id: "kqremote", icon: "📡", name: L.hack.app, order: 64, color: "#FF8A3D", color2: "#E8590C",
        visible: () => hasRemote(),
        back(api) { if (HK.g) { quit(); api.refresh({ top: true }); return true; } return false; },
        render,
    });
    return true;
}
if (!registerApp()) on("boot", registerApp);
on("phone:close", () => { if (HK.g) quit(); HK.res = ""; });
