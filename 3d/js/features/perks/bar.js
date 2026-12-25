// features/perks/bar.js — 🍸 WHY GO TO THE BAR (The Thirsty Scholar, the highway's shop blocks — interiors/bar.js is the
// interiors engine's; this wraps Sol's ✋ spot after the room is built, nothing else of it changes):
//   🥤 chat (the free seltzer, as before) · 💬 a TIP (BAR.tip coins, ≤ BAR.tipsADay a real day — something real other
//   features know: a family with a safe (homes' leads — it lands in 📱 Notes the next time she's in a town), today's 🌅 first-job
//   bonus, or — wanted — where to lay low) · 🥂 buy the room a round (BAR.round → 😎 Charm) · 🎯 darts on the bar's own board
//   (3 throws on a moving dot; BAR.darts.win points → a free round once a real day — no coins).
import * as THREE from "three";
import { ctx, on } from "../../core/ctx.js";
import { wallet, saveSoon } from "../../core/save.js";
import { glyph, input } from "../../input.js";
import * as H from "../../hud.js";
import { current } from "../interiors/engine.js";
import { tone } from "../interiors/fx.js";
import { SAFES } from "../homes/safes.js";
import { S, give, once, dayKey, log } from "./index.js";
import { L, BAR } from "./data.js";

const SOL = { emoji: "🍸", color: "#8E1E3C" };
const fill = (s, o) => String(s).replace(/\{(\w+)\}/g, (m, k) => (o[k] != null ? o[k] : m));
const note = (ev, d = {}) => { log.push(Object.assign({ ev, t: Date.now() }, d)); if (log.length > 60) log.shift(); };
const LAST = { darts: null };
const tipsToday = () => (S.tips && S.tips.d === dayKey() ? S.tips.n | 0 : 0);

// ── 💬 the tips ──
/** Every tip Sol has for her right now (lay-low first when she's hot) → [{ kind, name, line, act() }] — she picks. */
export function tipsNow() {
    const out = [];
    for (const f of TIPS) { const x = f(); if (x) out.push(x); }
    return out;
}
/** The first tip Sol would sell right now → { kind, line, act() } | null. */
export const tipNow = () => tipsNow()[0] || null;
const TIPS = [
    () => (ctx.law && (ctx.law.wanted | 0) > 0 ? { kind: "laylow", name: "🛫 Where to lie low", line: "Hot? Go to JFK. Terminal 4½'s gate desk sells a ticket out of town — come back in three days, nobody remembers your face. I put it on your Map.", act() { try { if (ctx.pins && ctx.pins.ping) ctx.pins.ping("hw:jfk", { from: "perks" }); } catch (e) { /* no pins */ } } } : null),
    () => (!S.lead ? { kind: "safe", name: "🔐 Who has a safe", line: "My cousin installs safes. He TALKS. Next time you're in Midwood or Lakewood, I'll text you which family has one. Their kid's birthday is probably the code. (You didn't hear it from me.)", act() { S.lead = { at: Date.now() }; saveSoon(); tryLead(); } } : null),
    () => (ctx.earn && ctx.earn.firstJobPaid && !ctx.earn.firstJobPaid() ? { kind: "firstjob", name: "💼 A job that pays extra", line: "The first job you finish today pays a hundred extra on top. Every day. Nobody reads the fine print. 📱 💼 Jobs.", act() { } } : null),
];
/** Another feature's tip kind: addTip(() → { kind, name, line, act() } | null) — features/purpose: "who needs what this week". */
export const addTip = f => { TIPS.push(f); };
/** A safe lead Sol promised → the first town she's in: the nearest family with a safe she could crack, into 📱 Notes. */
export function tryLead() {
    if (!S.lead || !ctx.town || !ctx.town.active || !ctx.foot) return false;
    try {
        const ds = SAFES.doors();
        if (!ds || !ds.length) return false;
        const p = (ctx.foot.active && ctx.foot.pos) || (ctx.car && ctx.car.pos);
        if (!p) return false;
        const Ld = SAFES.leadFor({ key: "", ap: { x: p.x, z: p.z } });
        if (!Ld) return false;
        SAFES.giveLead(Ld.home, `🍸 Sol's cousin: ${Ld.note}`);
        S.lead = null; saveSoon();
        if (ctx.phone && ctx.phone.text) ctx.phone.text({ from: "🍸 Sol (the bar)", emoji: "🍸", color: SOL.color, msg: `As promised: ${Ld.say} 🤫 (It's in your 📱 Notes.)`, thread: "sol", dur: 4.2 });
        note("lead", { home: Ld.home.key });
        return true;
    } catch (e) { console.warn("[perks] lead", e); return false; }
}
let leadT = 0;
on("town:enter", () => { leadT = 3; });
on("boot", () => { const tick = () => { if (S.lead && ctx.town && ctx.town.active && (leadT -= 1) <= 0) { leadT = 4; tryLead(); } }; setInterval(tick, 1000); });

async function buyTip(rt) {
    const who = { person: rt.byId.bartender };
    if (tipsToday() >= BAR.tipsADay) { await rt.say("Sol", L.tipNone, Object.assign({}, SOL, who)); return false; }
    const all = tipsNow();
    if (!all.length) { await rt.say("Sol", L.tipNone, Object.assign({}, SOL, who)); return false; }
    // (more than one: she picks — being hot doesn't make the lay-low tip the only one on the menu)
    let t = all[0];
    if (all.length > 1) {
        const i = await rt.choose("Sol", "Which one?", all.map(x => x.name).concat(["‹ Never mind"]), Object.assign({}, SOL, who));
        if (rt.disposed || i < 0 || i >= all.length) return false;
        t = all[i];
    }
    if (!wallet.spend(BAR.tip)) { await rt.say("Sol", fill(L.tipPoor, { n: BAR.tip }), Object.assign({}, SOL, who)); return false; }
    S.tips = { d: dayKey(), n: tipsToday() + 1 }; saveSoon();
    note("tip", { kind: t.kind });
    await rt.say("Sol", t.line, Object.assign({}, SOL, who));
    try { t.act(); } catch (e) { console.warn("[perks] tip", e); }
    return t.kind;
}
// ── 🥂 a round ──
async function round(rt, free = false) {
    if (!free && !wallet.spend(BAR.round)) { await rt.say("Sol", fill(L.roundPoor, { n: BAR.round }), Object.assign({ person: rt.byId.bartender }, SOL)); return false; }
    H.banner(`<b>${L.round}</b>`, 1800);
    tone(523, 0.1, "triangle", 0.12, 784); tone(659, 0.14, "sine", 0.1, 988, 0.1);
    for (const q of rt.people) if (q.id !== "bartender" && q.id !== "bouncer" && q.p && !q.pose.sit) q.cheerT = 1.5;
    try { const a = rt.byId.drunkB; if (a) rt.bubble("🥂 TO LULU!", a.p.obj, 1.8); } catch (e) { /* */ }
    give("charm", { from: free ? "darts" : "the bar" });
    note("round", { free });
    return true;
}
// ── 🎯 darts ──
const ring = r => (r < 0.12 ? 50 : r < 0.35 ? 25 : r < 0.65 ? 10 : r < 1 ? 5 : 0);
export function scoreOf(x, y) { return ring(Math.hypot(x, y)); }
async function darts(rt) {
    const c = rt.spot("courage");
    if (c) { await rt.walkTo(c.x - 1.1, c.z, 2.5); }
    if (rt.disposed) return null;
    const board = c ? new THREE.Vector3(c.x + 0.84, 2.0, c.z) : null;
    if (board) { rt.focusAt = board; rt.faceTo = { x: board.x, z: board.z }; }
    H.banner(`<b>🎯 DARTS</b><small>${input.device === "touch" ? "TAP" : glyph("interact")} when the dot's on the bullseye</small>`, 1500);
    let el = null, dot = null;
    const mode = {
        up: "ENOUGH",
        tap: true,      // (a tap / a click anywhere throws — the engine's modeTapOn; on a phone ✋ was hidden and nothing threw)
        t: 0, n: 0, pts: 0, hits: [], wait: 0,
        start() {
            el = document.createElement("div");
            el.className = "perk-darts";
            el.innerHTML = `<div class="pd-b"><i class="r4"></i><i class="r3"></i><i class="r2"></i><i class="r1"></i><b class="pd-dot"></b></div><div class="pd-s">0</div>`;
            rt.extraEl.appendChild(el);
            dot = el.querySelector(".pd-dot");
        },
        update(r, dt, P) {
            if (P.back) return true;
            this.t += dt;
            const sp = BAR.darts.speed * (ctx.buzz && ctx.buzz.timing ? ctx.buzz.timing().speed : 1), x = Math.sin(this.t * sp * 1.3) * 0.82, y = Math.sin(this.t * sp * 1.9 + 0.7) * 0.82;
            if (dot) dot.style.transform = `translate(${(x * 54).toFixed(1)}px, ${(y * 54).toFixed(1)}px)`;
            if (this.wait > 0) { this.wait -= dt; return this.n >= BAR.darts.throws && this.wait <= 0; }
            if ((P.interact || P.confirm) && this.t > 0.35) {
                const s = scoreOf(x, y);
                this.n++; this.pts += s; this.hits.push(s);
                const m = document.createElement("u"); m.style.transform = `translate(${(x * 54).toFixed(1)}px, ${(y * 54).toFixed(1)}px)`; el.querySelector(".pd-b").appendChild(m);
                el.querySelector(".pd-s").textContent = `${this.pts}  (${this.hits.join(" + ")})`;
                tone(s >= 50 ? 1100 : s >= 25 ? 880 : s ? 600 : 200, 0.07, "square", 0.08);
                this.wait = this.n >= BAR.darts.throws ? 0.8 : 0.25;
            }
            return false;
        },
        stop() { if (el) el.remove(); rt.focusAt = null; },
    };
    await rt.runMode(mode);
    // (runMode runs a COPY of the mode object: the hits array is shared, the plain numbers aren't)
    const pts = mode.hits.reduce((a, b) => a + b, 0);
    LAST.darts = { pts, hits: mode.hits.slice() };
    if (rt.disposed) return pts;
    note("darts", { pts });
    if (pts >= BAR.darts.win && once("dartsPrize", true)) {
        once("dartsPrize");
        await rt.say("Sol", fill(L.dartsWin, { n: pts }), Object.assign({ person: rt.byId.bartender }, SOL));
        await round(rt, true);
    } else await rt.say("Lulu", fill(pts >= BAR.darts.win ? L.dartsDone : L.dartsLose, { n: pts }), { emoji: "🎯" });
    return pts;
}

function solMenu(rt) {
    const h = rt.hots.find(x => x.id === "bartender");
    if (!h) return;
    const chat = h.action;
    h.label = "🍸 Talk to Sol: a seltzer, a tip, a round, darts";
    h.action = async r => {
        const k = await r.choose("Sol", "What'll it be, walker?", ["🥤 A seltzer + a chat", `💬 A tip · ${BAR.tip} 💰`, `🥂 A round for the room · ${BAR.round} 💰 (😎)`, "🎯 Darts", "‹ Nothing"], Object.assign({ person: r.byId.bartender }, SOL));
        if (k === 0) return chat(r);
        if (k === 1) return buyTip(r);
        if (k === 2) return round(r);
        if (k === 3) return darts(r);
    };
}
on("interior:enter", e => { if (e && e.id === "bar") { const rt = current(); if (rt && rt.hots) try { solMenu(rt); } catch (err) { console.error("[perks] bar", err); } } });

const st = document.createElement("style");
st.textContent = `.perk-darts { display: flex; flex-direction: column; align-items: center; gap: 6px; margin-top: 6px; }
.perk-darts .pd-b { position: relative; width: 120px; height: 120px; }
.perk-darts .pd-b i { position: absolute; border-radius: 50%; left: 50%; top: 50%; transform: translate(-50%, -50%); }
.perk-darts .r4 { width: 120px; height: 120px; background: #1B1B1B; } .perk-darts .r3 { width: 78px; height: 78px; background: #F5E6C8; }
.perk-darts .r2 { width: 42px; height: 42px; background: #C62828; } .perk-darts .r1 { width: 14px; height: 14px; background: #2E7D32; }
.perk-darts .pd-dot, .perk-darts u { position: absolute; left: 54px; top: 54px; width: 12px; height: 12px; border-radius: 50%; }
.perk-darts .pd-dot { background: #FFD740; box-shadow: 0 0 0 2px #000; }
.perk-darts u { background: #40C4FF; box-shadow: 0 0 0 1px #000; text-decoration: none; }
.perk-darts .pd-s { font-weight: 800; color: #FFE082; font-size: 15px; }`;
document.head.appendChild(st);

export const BARX = { LAST, tipNow, tipsNow, tryLead, buyTip, round, darts, scoreOf, tipsToday };
