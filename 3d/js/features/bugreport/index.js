// features/bugreport — 🐞 THE TESTER'S BUG BUTTON (the owner, 2026-12-06: "I have a QA analyst who wants to be able to collaborate
// with you and report bugs and keep track. It needs to be a simple way to do it … He plays on both pc and android").
//
// Bugs live as GitHub Issues on the game's repo (public; the coordinator reads + answers them: AGENTS.md › "The QA
// inbox", scripts/qa-inbox.js). This file makes reporting ONE TAP from inside the game, for the tester only:
//   • ON for a device after it opens the game once with ?qa=1 (remembered; ?qa=0 turns it off). Players never see it.
//   • a small 🐞 tab on the left edge, in every screen of the game (and F8 on a PC, ❚❚ › 🐞 Report a bug).
//   • a press: (1) a picture of that very moment is taken — the 3D view + an outline of everything the HUD is showing,
//     with its words (so an overlapping bar or a stuck line shows even though a web page can't photograph itself);
//     (2) the game pauses where it can; (3) a small box asks ONE thing: "What went wrong?".
//   • Send → GitHub's bug form opens in a new tab with his sentence + the GAME DETAILS already filled in: the version,
//     where she is (town, street, position), what she's driving / the room, the time and weather, the device, the
//     screen, the input, what the HUD shows, the last screens she went through and any errors the page logged. The
//     picture is saved to the device (PC: also copied, so Ctrl+V pastes it) for him to attach. The details are copied
//     too, in case a phone opens the form without them.
//   • nothing is sent anywhere by the game itself: no server, no account inside the game — the report is HIS post.
//   ctx.bugreport = { on, open(), report(), details(), url(text), hudNow(), debug }
//   test: scripts/tests3d/bugreport.js (a test page: only with &enable=bugreport by name, never with enable=all)
import { ctx, on, css, addMenuItem } from "../../core/ctx.js";
import { pause, resume } from "../../core/screens.js";
import { input } from "../../input.js";
import { wallet } from "../../core/save.js";
import * as H from "../../hud.js";

export const QA = {
    repo: "yehudab10/lulu-game",
    template: "bug.yml",
    key: "luluQA",
    maxDetails: 2600,          // characters of details in the link (a browser + GitHub take a long address, not an endless one)
    hudMax: 36,                // things on screen listed / outlined
};
const Q = new URLSearchParams(location.search).get("qa");
let ON = false;
try {
    if (Q === "1" || Q === "on") localStorage.setItem(QA.key, "1");
    if (Q === "0" || Q === "off") localStorage.removeItem(QA.key);
    ON = localStorage.getItem(QA.key) === "1";
} catch (e) { ON = Q === "1" || Q === "on"; }
if (ctx.TEST) ON = (new URLSearchParams(location.search).get("enable") || "").split(",").includes("bugreport");     // (a test asks for it by name: never with enable=all)

// ── what the page logged (kept only while the tester's switch is on) ──
const LOG = { errors: [], trail: [], room: "" };
const clip = (s, n) => { s = String(s == null ? "" : s).replace(/\s+/g, " ").trim(); return s.length > n ? s.slice(0, n - 1) + "…" : s; };
function noteError(msg) {
    const t = clip(msg, 180);
    if (!t || LOG.errors[LOG.errors.length - 1] === t) return;
    LOG.errors.push(t);
    if (LOG.errors.length > 6) LOG.errors.shift();
}
if (ON) {
    window.addEventListener("error", e => noteError((e && e.message) + (e && e.filename ? ` @ ${String(e.filename).split("/").slice(-2).join("/")}:${e.lineno}` : "")));
    window.addEventListener("unhandledrejection", e => noteError("promise: " + (e && e.reason && (e.reason.message || e.reason))));
    const ce = console.error;
    console.error = function (...a) { try { noteError(a.map(x => (x && x.message) || (typeof x === "string" ? x : "")).filter(Boolean).join(" ")); } catch (err) { /* never in the way */ } return ce.apply(this, a); };
    on("state", e => { LOG.trail.push(`${e && e.to}`); if (LOG.trail.length > 10) LOG.trail.shift(); });
    on("interior:enter", e => { LOG.room = (e && e.id) || ""; });
    on("interior:leave", () => { LOG.room = ""; });
}

// ── the details ──
const num = v => (Number.isFinite(v) ? Math.round(v * 10) / 10 : "?");
const tryGet = (fn, d = "") => { try { const v = fn(); return v == null ? d : v; } catch (e) { return d; } };
/** Everything the page shows over the 3D view right now: [{ t: words, r: [x, y, w, h], id }] (an overlap is two rects). */
export function hudNow() {
    const out = [];
    let list = [];
    try { list = [...document.body.querySelectorAll("*")]; } catch (e) { list = []; }
    for (const el of list) {
        if (el.tagName === "CANVAS" || el.tagName === "SCRIPT" || el.tagName === "STYLE" || el.closest("#qaBox, #qaTab")) continue;
        let own = "";
        for (const n of el.childNodes) if (n.nodeType === 3) own += n.nodeValue;
        own = own.replace(/\s+/g, " ").trim();
        if (!own && el.tagName !== "BUTTON") continue;                          // (the words themselves, and every button)
        const r = el.getBoundingClientRect();
        if (r.width < 6 || r.height < 6 || r.right <= 0 || r.bottom <= 0 || r.left >= innerWidth || r.top >= innerHeight) continue;
        let seen = true;
        try { seen = el.checkVisibility ? el.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true }) : getComputedStyle(el).display !== "none"; } catch (e) { seen = true; }
        if (!seen) continue;
        const box = el.closest("[id]");
        out.push({ t: clip(own || el.textContent, 40), r: [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)], id: el.id || (box ? box.id + "›" : "") + (String(el.className && el.className.baseVal == null ? el.className : "").split(" ")[0] || el.tagName.toLowerCase()) });
        if (out.length >= QA.hudMax) break;
    }
    return out;
}
/** The game details, as lines of text (what the form's last box gets). */
export function details() {
    const L = [];
    const built = tryGet(() => new Date(document.lastModified).toISOString().slice(0, 16).replace("T", " ") + "Z");
    const ota = tryGet(() => ctx.native && ctx.native.ota && ctx.native.ota.active ? ctx.native.ota.status().copy : "");
    L.push(`version: page ${built}${ota ? " · " + ota : ""} · reported ${new Date().toISOString().slice(0, 16).replace("T", " ")}Z`);
    const town = tryGet(() => (ctx.town && ctx.town.active ? ctx.town.id : "")), sign = tryGet(() => clip(document.getElementById("tripLabel").textContent, 50));
    const room = LOG.room;
    L.push(`where: state ${ctx.state}${ctx.paused ? " (paused)" : ""}${town ? " · town " + town : " · highway"}${room ? " · room " + room : ""}${sign ? ` · sign "${sign}"` : ""} · region ${tryGet(() => ctx.region.id, "us")}`);
    const car = ctx.car, foot = tryGet(() => !!(ctx.foot && ctx.foot.active), false);
    const p = tryGet(() => (foot && ctx.foot.lulu && ctx.foot.lulu.obj ? ctx.foot.lulu.obj.position : car && car.obj ? car.obj.position : null), null);
    const cam = tryGet(() => ctx.camera.position, null);
    L.push(`her: ${foot ? "on foot" : "driving"}${car ? ` · car ${car.skinKey} s=${num(car.s)} d=${num(car.d)} ${num(Math.abs(car.speed || 0) * 2.237)} mph` : ""}${p ? ` · pos ${num(p.x)}, ${num(p.y)}, ${num(p.z)}` : ""}${cam ? ` · cam ${num(cam.x)}, ${num(cam.y)}, ${num(cam.z)}` : ""}`);
    const at = tryGet(() => ctx.atmos.info(), null), day = tryGet(() => ctx.seasons.day(), null);
    L.push(`world: ${at ? `clock ${num(at.clock)} (${at.phase}) · weather ${tryGet(() => ctx.atmos.weather, "?")}` : "clock ?"}${day ? ` · day ${day.key}${day.main ? " " + day.main : ""}` : ""} · coins ${tryGet(() => wallet.coins, "?")} · friends ${tryGet(() => (ctx.mp && ctx.mp.connected ? `online (${ctx.mp.room || "?"}, ${ctx.mp.riders || 0} around)` : "offline"), "?")} · wanted ${tryGet(() => ctx.law.wanted, "?")}${tryGet(() => (ctx.law.chasing ? " (chase)" : ""), "")} · 18+ ${tryGet(() => !!ctx.adult, "?")}`);
    L.push(`device: ${innerWidth}×${innerHeight} @${num(devicePixelRatio)} · ${input.device}${input.padConnected ? " + pad" : ""} · graphics ${tryGet(() => (ctx.gfx ? `${ctx.gfx.setting}/${ctx.gfx.tier}` : "?"), "?")} · ${tryGet(() => (matchMedia("(display-mode: standalone)").matches ? "installed · " : ""))}${clip(navigator.userAgent.replace(/Mozilla\/5\.0 |AppleWebKit\/[\d.]+ \(KHTML, like Gecko\) /g, ""), 110)}`);
    const her = tryGet(() => ctx.lulu.report(), ""); if (her) L.push(her);          // (which Lulu this device draws, and why: lulu/device.js; "" while the new one is off)
    // (ci/presence) 👯 the friends check — when she has friends: why a friend shows as "not playing"
    const fc = tryGet(() => (ctx.friends && ctx.friends.checkText && ctx.friends.list.length ? ctx.friends.checkText({ names: false }) : ""), "");
    if (fc) L.push(...fc.split("\n").slice(0, 14));
    if (LOG.trail.length) L.push("screens: " + LOG.trail.join(" → "));
    if (LOG.errors.length) L.push(...LOG.errors.map(e => "error: " + e));
    const hud = S.hud || hudNow();
    if (hud.length) L.push("on screen:", ...hud.map(h => `  ${h.id} [${h.r.join(",")}] ${h.t}`));
    let txt = L.join("\n");
    if (txt.length > QA.maxDetails) txt = txt.slice(0, QA.maxDetails - 12) + "\n…(cut)";
    return txt;
}
/** GitHub's bug form, filled in. */
export function url(what = "") {
    const first = clip(what, 70);
    const q = new URLSearchParams({ template: QA.template, title: "🐞 " + (first || "…"), what: String(what || "").slice(0, 1200),
        device: /Android/i.test(navigator.userAgent) ? "Android phone" : /iPhone|iPad/i.test(navigator.userAgent) ? "iPhone app" : "PC", details: S.details || details() });
    return `https://github.com/${QA.repo}/issues/new?${q.toString()}`;
}
const LIST_URL = `https://github.com/${QA.repo}/issues?q=is%3Aissue+label%3Aqa+sort%3Aupdated-desc`;

// ── the picture: the 3D view of this very moment + the HUD drawn as outlines with its words ──
function snap(hud) {
    try {
        const r = ctx.renderer, v = ctx.view, src = r.domElement;
        ctx.repaint();          // (a fresh frame: the buffer is valid until we yield)
        const w = Math.min(1280, Math.max(src.width, innerWidth, 640));           // (LOW graphics draws a small view: the picture is never smaller than the page, so the words on it read)
        const c = document.createElement("canvas");
        c.width = Math.round(w); c.height = Math.max(1, Math.round(w * src.height / Math.max(1, src.width)));
        const g = c.getContext("2d");
        g.drawImage(src, 0, 0, c.width, c.height);
        const sx = c.width / innerWidth, sy = c.height / innerHeight;
        g.lineWidth = 2; g.font = `${Math.max(10, Math.round(11 * sx))}px sans-serif`; g.textBaseline = "top";
        for (const h of hud) {
            const [x, y, w, hh] = h.r;
            g.strokeStyle = "rgba(255,255,255,.95)"; g.strokeRect(x * sx, y * sy, w * sx, hh * sy);
            g.strokeStyle = "rgba(233,30,99,.95)"; g.strokeRect(x * sx + 1, y * sy + 1, w * sx - 2, hh * sy - 2);
            if (h.t) { const t = clip(h.t, 30), tw = g.measureText(t).width + 6; g.fillStyle = "rgba(0,0,0,.6)"; g.fillRect(x * sx, y * sy, Math.min(tw, w * sx + 60), 14 * sx); g.fillStyle = "#fff"; g.fillText(t, x * sx + 3, y * sy + 1); }
        }
        return c;
    } catch (e) { return null; }
}
const toBlob = c => new Promise(res => { try { c.toBlob(b => res(b), "image/png"); } catch (e) { res(null); } });
function saveFile(blob, name) {
    try { const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 20000); return true; } catch (e) { return false; }
}
async function copyImage(blob) { try { await navigator.clipboard.write([new ClipboardItem({ "image/png": blob })]); return true; } catch (e) { return false; } }
async function copyText(t) { try { await navigator.clipboard.writeText(t); return true; } catch (e) { return false; } }

// ── the box ──
const S = { open: false, hud: null, details: "", shot: null, paused: false, sent: 0 };
css("bugreport", `
#qaTab { position: fixed; left: 0; top: 44%; z-index: 9000; box-sizing: border-box; width: calc(34px + env(safe-area-inset-left, 0px)); height: 44px; border: 0; border-radius: 0 14px 14px 0; background: rgba(43, 27, 46, .55); color: #fff; font-size: 19px; line-height: 1; padding: 0 0 0 env(safe-area-inset-left, 0px); opacity: .7; touch-action: manipulation; }
#qaTab:active, #qaTab:hover { opacity: 1; background: #E91E63; }
#qaTab.right { left: auto; right: 0; border-radius: 14px 0 0 14px; width: calc(34px + env(safe-area-inset-right, 0px)); padding: 0 env(safe-area-inset-right, 0px) 0 0; }
body.qa-open #qaTab { display: none; }
#qaBox { position: fixed; inset: 0; z-index: 9001; display: flex; align-items: center; justify-content: center; background: rgba(20, 10, 24, .78); padding: 10px; box-sizing: border-box; }
#qaBox .qa-card { width: min(520px, 100%); max-height: 100%; overflow: auto; background: #FFF7EE; color: #2B1B2E; border-radius: 20px; padding: 14px 16px 12px; box-sizing: border-box; font: 16px/1.35 system-ui, sans-serif; box-shadow: 0 10px 40px rgba(0,0,0,.4); }
#qaBox h3 { margin: 0 0 8px; font-size: 19px; }
#qaBox textarea { width: 100%; min-height: 76px; box-sizing: border-box; border: 2px solid #D9C7DC; border-radius: 12px; padding: 9px 10px; font: inherit; resize: vertical; background: #fff; color: inherit; }
#qaBox .qa-row { display: flex; gap: 8px; flex-wrap: wrap; margin-top: 10px; }
#qaBox button { font: inherit; font-weight: 700; min-height: 46px; border: 0; border-radius: 14px; padding: 8px 16px; background: #EDE3EF; color: #2B1B2E; }
#qaBox button.go { background: #E91E63; color: #fff; flex: 1 1 180px; }
#qaBox button.focus { outline: 3px solid #2B1B2E; outline-offset: 2px; }
#qaBox .qa-note { font-size: 13px; opacity: .8; margin: 8px 0 0; }
#qaBox img { display: block; max-width: 100%; max-height: 22vh; border-radius: 10px; margin: 0 0 8px; }
@media (max-height: 430px) { #qaBox img { display: none; } #qaBox textarea { min-height: 54px; } }
`);
const PC = () => !/Android|iPhone|iPad/i.test(navigator.userAgent);
function close() {
    const box = document.getElementById("qaBox");
    if (box) box.remove();
    document.body.classList.remove("qa-open");
    H.setModal(null);
    if (S.paused) { S.paused = false; try { resume(); } catch (e) { /* stays paused: ❚❚ resumes */ } }
    S.open = false; S.hud = null; S.details = ""; S.shot = null;
}
/** Take the picture + the details NOW, then ask the one question. */
export function open() {
    if (!ON || S.open) return false;
    S.open = true;
    S.hud = hudNow();
    S.shot = snap(S.hud);
    S.details = details();
    try { if (!ctx.paused && ctx.states[ctx.state] && ctx.states[ctx.state].pausable) { pause(); S.paused = !!ctx.paused; } } catch (e) { /* not a place that pauses */ }
    const box = document.createElement("div");
    box.id = "qaBox";
    box.innerHTML = `<div class="qa-card" role="dialog" aria-label="Report a bug"><h3>🐞 What went wrong?</h3><img alt="" id="qaShot">
        <textarea id="qaWhat" maxlength="1200" placeholder="One or two sentences. What did you do, and what happened?"></textarea>
        <div class="qa-row"><button class="go" id="qaSend">Send</button><button id="qaMine">My reports</button><button id="qaClose">Cancel</button></div>
        <p class="qa-note" id="qaNote">A picture of this moment is saved when you send. Attach it on the next page${PC() ? " (or just press Ctrl+V there)" : ""}.</p></div>`;
    document.body.appendChild(box);
    document.body.classList.add("qa-open");
    const ta = box.querySelector("#qaWhat"), img = box.querySelector("#qaShot");
    if (S.shot) try { img.src = S.shot.toDataURL("image/jpeg", 0.6); } catch (e) { img.remove(); } else img.remove();
    // typing here is typing, not driving (input.js listens on the window)
    for (const ev of ["keydown", "keyup", "keypress"]) ta.addEventListener(ev, e => { e.stopPropagation(); if (ev === "keydown" && e.key === "Escape") close(); });
    box.querySelector("#qaClose").addEventListener("click", close);
    box.querySelector("#qaMine").addEventListener("click", () => { window.open(LIST_URL, "_blank", "noopener"); });
    box.querySelector("#qaSend").addEventListener("click", () => report(ta.value));
    box.addEventListener("pointerdown", e => { if (e.target === box) close(); });
    H.setModal({ list: () => [...box.querySelectorAll("button")], back: close, pick: list => list[0] });
    if (PC()) setTimeout(() => { try { ta.focus(); } catch (e) { /* fine */ } }, 30);
    return true;
}
/** Send: the picture to the device (+ the clipboard on a PC), the details to the clipboard on a phone, GitHub's form in a new tab. */
export async function report(what = "") {
    const link = url(what);
    const name = `lulu-bug-${new Date().toISOString().slice(0, 19).replace(/[-:T]/g, "")}.png`;
    let win = null;
    try { win = window.open(link, "_blank"); } catch (e) { win = null; }            // (first, while it is still her tap: a pop-up blocker lets it through)
    const blob = S.shot ? await toBlob(S.shot) : null;
    let pasted = false;
    if (blob) { if (PC()) pasted = await copyImage(blob); saveFile(blob, name); }
    if (!pasted) await copyText(`${what}\n\n${S.details || details()}`);
    S.sent++;
    const note = document.getElementById("qaNote");
    if (note) note.textContent = (win ? "The bug form opened in a new tab. " : "") + (blob ? (pasted ? "The picture is copied: press Ctrl+V in the form (it is also in your Downloads)." : `The picture is in your Downloads (${name}): attach it in the form.`) : "No picture this time: add a screenshot if you can.");
    if (!win) { const b = document.getElementById("qaSend"); if (b) { const a = document.createElement("a"); a.href = link; a.target = "_blank"; a.rel = "noopener"; a.textContent = "Open the bug form"; a.style.cssText = "display:block;margin-top:10px;font-weight:700"; b.parentNode.parentNode.appendChild(a); } }
    return { link, picture: !!blob, pasted, opened: !!win };
}

// The tab keeps out of the way: a spot on an edge where it covers no button (the title's ▶ PLAY, a phone's pedals,
// the ✋ …). It only moves when its own spot gets covered.
const SPOTS = [[0, 44], [0, 28], [0, 14], [0, 62], [0, 78], [1, 44], [1, 28], [1, 62], [1, 14], [1, 78]];      // [edge 0 left / 1 right, % down]
let spot = 0;
function blocked(tab, sp) {
    const w = 34, h = 44, y = innerHeight * sp[1] / 100, x = sp[0] ? innerWidth - w : 0;
    let list = [];
    try { list = document.querySelectorAll("button, .tbtn, .nav, .pill, .chip"); } catch (e) { return false; }
    for (const el of list) {
        if (el === tab || el.closest("#qaBox")) continue;
        const r = el.getBoundingClientRect();
        if (r.width < 8 || r.height < 8 || r.right <= x - 4 || r.left >= x + w + 4 || r.bottom <= y - 4 || r.top >= y + h + 4) continue;
        let seen = true;
        try { seen = el.checkVisibility ? el.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true }) : true; } catch (e) { seen = true; }
        if (seen) return true;
    }
    return false;
}
function place(tab) {
    if (S.open || !tab.isConnected) return;
    if (blocked(tab, SPOTS[spot])) { const i = SPOTS.findIndex(sp => !blocked(tab, sp)); if (i >= 0) spot = i; }
    tab.style.top = SPOTS[spot][1] + "%";
    tab.classList.toggle("right", !!SPOTS[spot][0]);
}

if (ON) {
    on("boot", () => {
        const tab = document.createElement("button");
        tab.id = "qaTab"; tab.textContent = "🐞"; tab.setAttribute("aria-label", "Report a bug");
        tab.addEventListener("click", e => { e.stopPropagation(); open(); });
        for (const ev of ["pointerdown", "touchstart"]) tab.addEventListener(ev, e => e.stopPropagation(), { passive: true });
        document.body.appendChild(tab);
        place(tab);
        setInterval(() => place(tab), 500);
        on("state", () => setTimeout(() => place(tab), 60));
    });
    window.addEventListener("keydown", e => { if (e.code === "F8" && !S.open) { e.preventDefault(); open(); } });
    addMenuItem("pause", { id: "qaReport", order: 97, cls: "alt", group: "tools", label: "🐞 Report a bug", visible: () => ON, action: () => { open(); } });
    addMenuItem("title", { id: "qaReport", order: 97, group: "more", label: "🐞 Report a bug", sub: "For testers", visible: () => ON, action: () => { open(); } });
}

ctx.bugreport = { get on() { return ON; }, open, report, details, url, hudNow, debug: { QA, LOG, S, close, LIST_URL, SPOTS, get spot() { return spot; } } };
