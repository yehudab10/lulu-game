// features/phonestore/bureau.js — 🕴️ THE BUREAU OF BEEPS (roadmap 59 stage 3; 3d/docs/next/ci-phonestore.md § 15 + 15.7;
// approved 2026-12-07). Its own switch (data.js › BUREAU, lands OFF). The rules are bureaurules.js (pure); this is the world.
//
//   the case    derived from the game's own record (ctx.memory.notoriety().score + the Remote's traced count), ticked once
//               a second on the hud (and right away on boot / a town); the save keeps only where the story is (SV.bureau)
//   step 1      the line clicks: ONE kept 💬 row from "Unknown" (no pop-up)
//   step 2      the van down her block in Midwood ("FLOWERS & PLUMBING & FLOWERS", a kerb ≤ 45 m from her house) + one
//               agent beside it; ✋ the window = the florist lines; a friend sees it (ctx.mp.showMine); the Max's radar
//               glows for it (glowNear); it "spots" her (her look + car, for ci/purpose's disguise)
//   the knock   at home (her porch on foot, or walking into the house), in the morning (5–9 by the game's clock; no clock
//               → any time), solo, not hunted, not Shabbos, not abroad: Agent Feinkuchen ASKS (golden rule 13) — come
//               quietly / a lawyer (law's own tiers + fees) → the fine (pocket, then the bank: law's levy, never below 0,
//               never a debt), a day's hold on her credit cards (ctx.bank.hold), a short FED stay (ctx.law.serveFed: no
//               cell, out at her own door, her car untouched), one power scandal, one react deed; then the case closes,
//               a letter row when she's out, a sticker. NEVER her phone, homes, cars, shops, items or save. Nothing pays.
// Off: Dina's mode, the tutorial; Shabbos / Yom Tov / a quiet day = nothing moves; abroad = days count as clean, no knock.
import * as THREE from "three";
import { ctx, on, emit, hook, pick } from "../../core/ctx.js";
import { saveSoon, wallet } from "../../core/save.js";
import { choose, say } from "../../core/dialog.js";
import { models, cloneWithColors, ensureModels } from "../../models.js";
import { spawnPerson } from "../../core/people.js";
import { levyCoins, chargeCoins, lawyerFee } from "../law/rules.js";
import { LAWYER_TIERS } from "../law/data.js";
import { BUREAU, BL } from "./data.js";
import * as BR from "./bureaurules.js";
import { SV, live, can } from "./state.js";
import { GLOW } from "./phonefx.js";

// ── the switch (its own) ──
const Q = typeof location !== "undefined" ? location.search : "";
const QB = new URLSearchParams(Q).get("bureau");
if (QB === "1" || QB === "on") BUREAU.on = true;
if (QB === "0" || QB === "off") BUREAU.on = false;
if (ctx.TEST && QB == null) BUREAU.on = /[?&]enable=[^&]*\bbureau\b/.test(Q);

/** Runtime (not saved): the van + agent, the log, the test levers. force: { score, day, hour, holy, ahead (ms added to the
 *  real clock) } */
export const BU = { van: null, agent: null, spot: null, building: false, busy: false, log: [], force: {}, said: 0, t: 0 };
const log = (ev, d = {}) => { BU.log.push(Object.assign({ ev }, d)); if (BU.log.length > 60) BU.log.shift(); };

const dina = () => !!(ctx.G && ctx.G.mode === "dina") || /^dina/.test(ctx.state || "");
/** Is the Bureau in her world at all? (its switch, the phone store's own live — not Dina —, not the tutorial) */
export const on_ = () => !!(BUREAU.on && live() && !dina() && !(ctx.G && ctx.G.tutorial));
const now = () => Date.now() + (+BU.force.ahead || 0);
function dayKey() { const d = BU.force.day ? new Date(BU.force.day) : new Date(now()); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; }
function holy() {
    if (BU.force.holy != null) return !!BU.force.holy;
    try { const d = ctx.seasons && ctx.seasons.day && ctx.seasons.day(); return !!(d && (d.shabbos || d.yomtov || d.quiet)); } catch (e) { return false; }
}
const abroad = () => !!(ctx.region && ctx.region.abroad) || !!(ctx.town && ctx.town.active && ctx.town.def && ctx.town.def.region && ctx.town.def.region !== "us");
const solo = () => !(ctx.party && ctx.party.active) && !(ctx.G && ctx.G.mode === "party");
const hunted = () => !!((ctx.law && (ctx.law.chasing || ctx.law.fugitive)) || (ctx.foot && ctx.foot.chasing));
function hour() {
    if (BU.force.hour !== undefined) return BU.force.hour;
    try { return ctx.daytime && ctx.daytime.hourNow ? ctx.daytime.hourNow() : null; } catch (e) { return null; }
}
function record() {
    let n = { score: 0, arrests: 0, escapes: 0, carjacks: 0 };
    try { if (ctx.memory && ctx.memory.notoriety) n = ctx.memory.notoriety(); } catch (e) { /* no memory */ }
    return Object.assign({}, n, { traced: SV.traced | 0 });
}
/** Her record for the Bureau: notoriety + the Remote's traces. */
export const scoreNow = () => (BU.force.score != null ? +BU.force.score : (record().score | 0) + (SV.traced | 0));
/** The case file (made on first ask: an old save starts at step 0 with base = her record now — B2). */
export function B() {
    if (!SV.bureau || SV.bureau.v !== 1) { SV.bureau = Object.assign(BR.sane(SV.bureau, scoreNow()), { v: 1 }); saveSoon(); }
    return SV.bureau;
}
function herPos() {
    if (ctx.foot && ctx.foot.active && ctx.foot.pos) return ctx.foot.pos;
    return ctx.car && ctx.car.pos ? ctx.car.pos : null;
}
const homeSpot = () => { try { return ctx.town && ctx.town.active && ctx.town.spot ? ctx.town.spot("luluHome") : null; } catch (e) { return null; } };
const keys = () => {
    const P = ctx.purpose;
    try { return { look: P && P.lookKey ? P.lookKey() : "", car: P && P.carKey ? P.carKey() : "" }; } catch (e) { return { look: "", car: "" }; }
};

// ── the phone rows (kept: need) ──
function post(row, msg) {
    try { if (ctx.phone && ctx.phone.inbox && ctx.phone.inbox.post) ctx.phone.inbox.post({ from: row.from, thread: row.thread, emoji: row.emoji, color: row.color, msg: msg || row.msg, need: true }); }
    catch (e) { console.error("[bureau] post", e); }
}

// ── the van down her block (+ one agent beside it) ──
let labelTex = null;
function vanLabel() {
    if (labelTex) return labelTex;
    const c = document.createElement("canvas"); c.width = 512; c.height = 160;
    const g = c.getContext("2d");
    g.clearRect(0, 0, 512, 160);
    // a drawn tulip each end (golden rule 12: drawn, not emoji)
    for (const x of [44, 468]) {
        g.strokeStyle = "#2E7D32"; g.lineWidth = 6; g.beginPath(); g.moveTo(x, 140); g.lineTo(x, 70); g.stroke();
        g.fillStyle = "#43A047"; g.beginPath(); g.ellipse(x + 12, 110, 14, 6, -0.6, 0, Math.PI * 2); g.fill();
        g.fillStyle = "#E91E63"; g.beginPath(); g.moveTo(x - 18, 40); g.lineTo(x - 9, 58); g.lineTo(x, 36); g.lineTo(x + 9, 58); g.lineTo(x + 18, 40);
        g.quadraticCurveTo(x + 20, 80, x, 80); g.quadraticCurveTo(x - 20, 80, x - 18, 40); g.fill();
    }
    g.textAlign = "center"; g.textBaseline = "middle";
    g.fillStyle = "#1B5E20"; g.font = "bold 46px Arial, sans-serif"; g.fillText(BL.van[0], 256, 58, 380);
    g.fillStyle = "#AD1457"; g.font = "bold 38px Arial, sans-serif"; g.fillText(BL.van[1], 256, 112, 360);
    labelTex = new THREE.CanvasTexture(c);
    labelTex.colorSpace = THREE.SRGBColorSpace;
    return labelTex;
}
function buildVan() {
    if (BU.van || BU.building || !models.van || !ctx.scene) return;
    const home = homeSpot();
    if (!home || !ctx.town.curbSpot) return;
    const k = ctx.town.curbSpot({ len: 9, near: home, minD: 10, maxD: 45, still: true });
    if (!k) { log("noKerb"); return; }
    const v = cloneWithColors(models.van, { Paint: "#F3F2EE" });
    v.traverse(o => { if (o.isMesh) o.castShadow = false; });
    const bb = new THREE.Box3().setFromObject(v), half = Math.max(0.6, (bb.max.x - bb.min.x) / 2), len = Math.max(2, bb.max.z - bb.min.z);
    const mat = new THREE.MeshBasicMaterial({ map: vanLabel(), transparent: true, depthWrite: false });
    for (const s of [-1, 1]) {
        const p = new THREE.Mesh(new THREE.PlaneGeometry(len * 0.62, len * 0.62 * 160 / 512), mat);
        p.position.set(s * (half + 0.025), bb.min.y + (bb.max.y - bb.min.y) * 0.4, (bb.max.z + bb.min.z) * 0.5);
        p.rotation.y = s * Math.PI / 2;
        p.name = "bureauLabel";
        v.add(p);
    }
    v.position.set(k.x, 0, k.z);
    v.rotation.y = k.h;
    v.name = "bureauVan";
    ctx.scene.add(v);
    BU.van = v; BU.spot = { x: k.x, z: k.z, h: k.h, street: k.street };
    log("van", { x: Math.round(k.x), z: Math.round(k.z), street: k.street });
    // the agent: behind the van, facing her house (lazy model — the van is there either way)
    BU.building = true;
    ensureModels(["npcWoman"]).then(() => {
        BU.building = false;
        if (!BU.van || BU.agent || !models.npcWoman) return;
        const p = spawnPerson("npcWoman", { colors: RUTHIE });                  // (Agent Brack and her sunflower seeds)
        p.obj.traverse(o => { if (o.isMesh) o.castShadow = false; });
        const fx = Math.sin(k.h), fz = Math.cos(k.h);
        p.obj.position.set(k.x - fx * (len / 2 + 0.9), 0, k.z - fz * (len / 2 + 0.9));
        p.obj.rotation.y = Math.atan2(home.x - p.obj.position.x, home.z - p.obj.position.z);
        p.obj.name = "bureauAgent";
        ctx.scene.add(p.obj);
        BU.agent = p;
    }).catch(() => { BU.building = false; });
}
export function dropVan(why = "") {
    if (BU.van && BU.van.parent) BU.van.parent.remove(BU.van);
    if (BU.agent && BU.agent.obj.parent) BU.agent.obj.parent.remove(BU.agent.obj);
    if (BU.van) log("vanGone", { why });
    BU.van = null; BU.agent = null; BU.spot = null;
}
/** features/computer/raid.js shares the van, the two agents and the calendar: van() → it wants the van down her block · busy() → a raid is under way or was just here: the Bureau's own knock waits · lines() → what the window says then. */
export const SHARE = { van: () => false, busy: () => false, lines: () => null };
/** The world as the Bureau sees it (and the raid). */
export const WORLD = { holy, abroad, solo, hunted, hour };
const vanWanted = () => on_() && (B().step === 2 || SHARE.van()) && !holy() && !abroad() && !!homeSpot();

// the ✋ at the van's window: the florist lines (and the van has a good look at her)
export const windowSpot = {
    r: 3.2, short: "WINDOW",
    pos() {
        if (!BU.van || !BU.spot || !(ctx.foot && ctx.foot.active && ctx.state === "footRun")) return null;
        const s = BU.spot, rx = Math.cos(s.h), rz = -Math.sin(s.h), p = herPos();
        // (whichever side she's on: the window's on both)
        const side = p && ((p.x - s.x) * rx + (p.z - s.z) * rz) < 0 ? -1 : 1;
        return { x: s.x + rx * 1.6 * side + Math.sin(s.h) * 0.8, z: s.z + rz * 1.6 * side + Math.cos(s.h) * 0.8 };
    },
    label: () => BL.window,
    act() {
        if (ctx.dialogOpen || BU.busy) return;
        const k = keys(); BR.spotted(B(), k.look, k.car); saveSoon();
        BU.said++;
        log("window");
        emit("phonestore:bureauWindow", {});
        const W = SHARE.lines() || BL.florist; say(BL.ruthie, W[(BU.said - 1) % W.length], who(BU.agent));
    },
};

// ── the knock ──
export const FISHEL = { Top: "#8E9196", Bottom: "#4A4D52" }, RUTHIE = { Top: "#7D8086", Bottom: "#4A4D52", Hair: "#3E2723" };
/** A line's options: THIS agent's face in the box (the dialog would guess the nearest stranger), or no face at all. */
const who = p => Object.assign({}, BL.say, p ? { person: p } : { noPerson: true });
/** The two agents on her porch for the knock (Agent Feinkuchen + his clipboard, Agent Brack and her seeds), one each side. */
async function doorAgents(where) {
    dropDoor();
    if (where !== "porch" || !ctx.scene) return;
    try { await ensureModels(["npcMan", "npcWoman"]); } catch (e) { return; }
    const h = homeSpot(), p = herPos();
    if (!h || !p || BU.door) return;
    const ux = Number.isFinite(h.ux) ? h.ux : 1, uz = Number.isFinite(h.uz) ? h.uz : 0, nx = h.nx || 0, nz = h.nz || 0;
    BU.door = [];
    for (const [s, key, colors] of [[1, "npcMan", FISHEL], [-1, "npcWoman", RUTHIE]]) {
        if (!models[key]) continue;
        const q = spawnPerson(key, { colors });
        q.obj.traverse(o => { if (o.isMesh) o.castShadow = false; });
        q.obj.position.set(p.x + ux * 1.6 * s + nx * 0.7, 0, p.z + uz * 1.6 * s + nz * 0.7);
        q.obj.rotation.y = Math.atan2(p.x - q.obj.position.x, p.z - q.obj.position.z);
        q.obj.name = "bureauAgentDoor";
        ctx.scene.add(q.obj);
        BU.door.push(q);
    }
}
function dropDoor() { for (const q of BU.door || []) if (q.obj.parent) q.obj.parent.remove(q.obj); BU.door = null; }

/** Where she is for the knock: "porch" (on foot at her own house) | "inside" (in her house) | "" */
function atHome() {
    if (ctx.state === "interior") return BU.inside ? "inside" : "";
    if (ctx.state !== "footRun" || !(ctx.foot && ctx.foot.active) || (ctx.foot.phase && ctx.foot.phase !== "walk")) return "";
    // (her front door — the town's spot carries it; a day starts ~2.5 m from it — else the lot's middle)
    const h = homeSpot(), p = herPos(), d = h && (h.door || h);
    return d && p && Math.hypot(p.x - d.x, p.z - d.z) < (h.door ? 10 : 14) ? "porch" : "";
}
function knockReady() {
    if (SHARE.busy()) return "";
    const where = atHome();
    return BR.knockNow(B(), { now: now(), hour: hour(), home: !!where, solo: solo(), hunted: hunted(), holy: holy(), abroad: abroad() }) ? where : "";
}
/** Still the same moment? (a state change / a chase between two lines = nothing happened: the knock comes again) */
const still = where => on_() && atHome() === where && !hunted() && B().step === 2;

/** The knock (→ "fooled" | "done" | "" when it stopped before anything was taken). */
export async function knock(where) {
    if (BU.busy || ctx.dialogOpen) return "";
    BU.busy = true;
    try {
        const b = B(), t = now(), k = keys();
        // (ci/purpose (c): a change of look + car out of sight since the van saw her — it waits a day, once a step)
        if (BR.fooled(b, k.look, k.car, b.disg, t)) {
            saveSoon(); log("fooled"); emit("phonestore:bureau", { step: b.step, fooled: true });
            await say("🚐", BL.fooled, { emoji: "🚐", color: BL.say.color, noPerson: true });
            return "fooled";
        }
        log("knock", { where });
        emit("phonestore:knock", { where });
        await doorAgents(where);
        if (!still(where)) return "";
        const n = record(), O = who(BU.door && BU.door[0]), OR = who(BU.door && BU.door[1]);
        if ((await say(BL.fishel, BL.knock, O)) < 0 || !still(where)) return "";
        if ((await say(BL.fishel, BL.file(n), O)) < 0 || !still(where)) return "";
        const i = await choose(BL.fishel, BL.ask, [BL.quietly, BL.lawyer], O);
        if (i < 0 || !still(where)) return "";
        let cut = BR.BTUNE.fine.off, stay = BR.BTUNE.stay, lawyer = null;
        if (i === 1) {
            const tiers = LAWYER_TIERS.map(tr => ({ tr, fee: lawyerFee(tr, 1), cut: BR.lawyerCut(tr.mitig) })).filter(x => wallet.coins >= x.fee);
            if (!tiers.length) await say(BL.fishel, BL.broke, O);
            else {
                const j = await choose(BL.fishel, BL.lawyerAsk, tiers.map(x => `🤵 ${x.tr.name} · ${BL.lawyerTag(x.fee, x.cut)}`).concat([BL.noLawyer]), O);
                if (j < 0 || !still(where)) return "";
                if (j < tiers.length) {
                    const x = tiers[j];
                    if (wallet.coins < x.fee) return "";
                    chargeCoins(x.fee);
                    lawyer = x.tr.name; cut = x.cut; stay = BR.BTUNE.stayLawyer;
                    log("lawyer", { name: lawyer, fee: x.fee });
                    await say(x.tr.name, pick(x.tr.says || ["I'll handle this."]), { emoji: "🤵", color: x.tr.accent || "#455A64", noPerson: true });
                    if (!still(where)) return "";
                }
            }
        }
        // the penalties, all at once (nothing before this line has taken a thing but the lawyer she hired)
        const bank = ctx.bank && ctx.bank.balance ? ctx.bank.balance | 0 : 0;
        const fine = BR.fineFor((wallet.coins | 0) + bank, cut);
        const before = (wallet.coins | 0) + bank;
        const paid = fine > 0 ? levyCoins(fine) : 0;
        let until = 0;
        try { if (ctx.bank && ctx.bank.hold) until = ctx.bank.hold(BR.BTUNE.hold, "bureau"); } catch (e) { console.error("[bureau] hold", e); }
        try { if (ctx.power && ctx.power.scandal) ctx.power.scandal(); } catch (e) { /* no power */ }
        try { if (ctx.react && ctx.react.did) ctx.react.did("bureau", { feared: 1 }, [], "law"); } catch (e) { /* no react */ }
        log("penalty", { fine, paid, before, until, lawyer, stay });
        await say(BL.fishel, BL.bill(paid), O);
        await say(BL.ruthie, BL.stay, OR);
        let served = false;
        try { served = !!(ctx.law && ctx.law.serveFed && ctx.law.serveFed(stay)); } catch (e) { console.error("[bureau] serve", e); }
        // the case closes on her record AFTER the conviction (law counts it): 6 new points before the next one
        const kn = b.knocks;
        BR.close(b, scoreNow(), now());
        b.mail = 1;
        if (!served) { post(BL.letter); b.mail = 0; }
        saveSoon();
        dropVan("knock");
        emit("stat", { id: "bureauKnocks", n: 1 });
        emit("phonestore:bureau", { step: 0, knock: kn + 1, paid, lawyer, served });
        return "done";
    } finally { BU.busy = false; dropDoor(); }
}

// ── the tick ──
let lastStep = -1;
export function tick() {
    if (!on_()) { if (BU.van) dropVan("off"); return; }
    const b = B(), was = b.step;
    const ev = BR.roll(b, { score: scoreNow(), day: dayKey(), now: now(), holy: holy(), abroad: abroad() });
    if (ev) {
        saveSoon();
        log("step", { ev, step: b.step });
        if (ev === "open") post(BL.unknown);
        if (ev === "back" && was === 1) post(BL.unknown, BL.bored);
    }
    if (b.step !== lastStep) { if (lastStep >= 0 || ev) emit("phonestore:bureau", { step: b.step, ev }); lastStep = b.step; }
    // the van
    if (vanWanted()) buildVan(); else if (BU.van) dropVan(b.step === 2 ? "away" : "step");
    if (BU.van && BU.spot) {
        const p = herPos();
        if (p && !b.spot && Math.hypot(p.x - BU.spot.x, p.z - BU.spot.z) < BR.BTUNE.spotR) { const k = keys(); BR.spotted(b, k.look, k.car); saveSoon(); log("spotted"); }
        // the agent mutters as she walks by (a bubble, never a pop-up)
        if (BU.agent && p && ctx.foot && ctx.foot.active && ctx.foot.say && Math.hypot(p.x - BU.agent.obj.position.x, p.z - BU.agent.obj.position.z) < 7 && now() - (BU.mutter || 0) > 20000) {
            BU.mutter = now();
            try { ctx.foot.say(BU.agent.obj, pick(BL.agent), 2.6); } catch (e) { /* */ }
        }
    }
    // the knock (her porch; the house's own is on interior:enter)
    if (!BU.busy && !ctx.dialogOpen && !ctx.paused) { const w = knockReady(); if (w === "porch") knock(w); }
}
hook("hud", dt => {
    BU.t -= dt || 0.033;
    if (BU.t > 0) return;
    BU.t = 1;
    try { tick(); } catch (e) { console.error("[bureau] tick", e); }
});
on("boot", () => {
    try { if (ctx.foot && ctx.foot.addSpot) ctx.foot.addSpot(windowSpot); } catch (e) { /* */ }
    try { if (ctx.meta && ctx.meta.addBadge) ctx.meta.addBadge(Object.assign({ prog: s => [(s.stats && s.stats.bureauKnocks) || 0, 1] }, BL.badge)); } catch (e) { /* */ }
    // a friend sees the van at her kerb (her business shown as a puppet: rides on her update, 0 extra messages)
    try { if (ctx.mp && ctx.mp.showMine) ctx.mp.showMine("bureau_van", { model: "van", colors: { Paint: "#F3F2EE" }, source: () => (BU.van && BU.spot ? [{ x: BU.spot.x, z: BU.spot.z, h: BU.spot.h }] : null) }); } catch (e) { /* */ }
});
on("town:enter", () => { BU.t = 0.2; });
on("town:leave", () => dropVan("town"));
on("interior:enter", e => {
    BU.inside = !!(e && e.id === "luluHome");
    if (!BU.inside) return;
    setTimeout(() => { try { if (ctx.state === "interior" && knockReady() === "inside") knock("inside"); } catch (err) { console.error("[bureau] knock", err); } }, 1400);
});
on("interior:leave", () => { BU.inside = false; });
on("purpose:disguise", () => { try { if (on_()) { BR.disguise(B()); saveSoon(); } } catch (e) { /* */ } });
on("law:release", e => {
    if (!e || e.how !== "fed" || !SV.bureau || !SV.bureau.mail) return;
    SV.bureau.mail = 0; saveSoon();
    post(BL.letter);
});
// the Max's radar glows for the van on her block (it counts as "a cop up ahead": a heads-up, nothing more)
BU.glow = (x, z) => !!(BU.van && BU.spot && can("radar") && Math.hypot(x - BU.spot.x, z - BU.spot.z) < BR.BTUNE.vanR);
GLOW.push(BU.glow);

/** ctx.phonestore.bureau() → { step } (features/purpose reads it). */
export const bureauInfo = () => (on_() ? { step: B().step } : { step: 0 });
