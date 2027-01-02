// features/earn/shifts.js — 🕐 SHIFTS (ci/earn stage 2): a short paid shift at a real place in town. A HELP WANTED
// sign stands by the door of each shift place (SHIFTS in data.js — the pizza shop, the makolet, City Hall); ✋ it → the
// boss asks → a timed task with one objective chip (what's next · the time left · how far) and a beacon. Done in time
// → SHIFT.pay[0]…[1] coins (the faster, the more). Late, a chase, leaving town → no pay, and the day's shift isn't used.
// Also a card in 📱 💼 Jobs (how many are left today; "Show me" pings the place). No new button, no pop-up.
// Golden rule 5 by economics (ci/limits): SHIFT.perDay a real day at full pay, SHIFT.perPlace at each; past them a shift
// still happens for less (mult: the back room, the slow hours — the boss says so). Solo pay — with friends each player
// works her own shift. Never in Dina's mode; asleep in ?test unless &enable=earn.
import * as THREE from "three";
import { readBoth } from "../../core/twoway.js";
import { lensProp } from "../../core/lensfolk.js";
import { ctx, on, emit, hook } from "../../core/ctx.js";
import { store, saveSoon } from "../../core/save.js";
import { choose, say } from "../../core/dialog.js";
import * as H from "../../hud.js";
import { sfxPop } from "../../audio.js";
import { beacon, hideBeacon, beaconAt } from "../openworld/marks.js";
import { JOB_EXTRAS } from "../phone/apps.js";
import { jobPic } from "../phone/jobart.js";
import { SHIFT, SHIFTS } from "./data.js";
import { fams, payJob, thin } from "./common.js";
import { holyNow } from "../storefronts/hours.js";
import { current } from "../interiors/engine.js";

const E = store("earn", { seen: {}, d: "", paid: 0, since: 0 });
const dayKey = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
function ledger() { const k = dayKey(); if (!E.sh || E.sh.d !== k) E.sh = { d: k, n: 0, by: {}, coins: 0 }; return E.sh; }
const inTown = () => !!(ctx.town && ctx.town.active);
const townId = () => (inTown() && ctx.town.id) || null;
const party = () => !!(ctx.party && ctx.party.active);
const live = () => ctx.enabled("earn") && ctx.G && ctx.G.mode !== "dina";
const onFoot = () => ctx.state === "footRun" && !!(ctx.foot && ctx.foot.active && ctx.foot.pos);
const herPos = () => (onFoot() ? ctx.foot.pos : ctx.car && ctx.car.pos);
const fmtT = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

const SH = { cur: null, chip: null, chipText: "", signs: new Map(), town: null, boxes: null, held: null };

/** Full-pay shifts left today (all places) and at this place — past them a shift still happens, for less (mult). */
export function left(id = null) {
    const L = ledger();
    const all = Math.max(0, SHIFT.perDay - L.n);
    return id ? Math.min(all, Math.max(0, SHIFT.perPlace - (L.by[id] | 0))) : all;
}
const DAYCAP = "daycap";
/** What a shift at `id` pays now, as a share of the full band: the second at the same place is the back room, past
 *  SHIFT.perDay a day the slow hours — whichever is thinner, each a gentle slope (earn's thin: 0.8, 0.64 … a floor), never
 *  both at once (two slopes multiplied would be a cliff) — ci/limits, golden rule 14 › More never makes less. */
export function mult(id) { const L = ledger(); return Math.min(thin(L.by[id] | 0, SHIFT.perPlace), thin(L.n, SHIFT.perDay)); }
const band = m => [Math.round(SHIFT.pay[0] * m), Math.round(SHIFT.pay[1] * m)];
const SLOW = ["I can use you in the back. It pays less, though — the front's covered.", "Again? There's always something. It pays what slow hours pay."];
const pick = a => a[Math.floor(Math.random() * a.length)];
const SHIFT_FULL = ["We're covered today, sweetheart. Half the town already asked. You too — twice. Go rest.", "Today? Full. Tomorrow I'll need hands again. Tomorrow I ALWAYS need hands."];
/** Why she can't start a shift now (null = she can). */
function blocked(id) {
    if (!live()) return "off";
    if (SH.cur) return "You're already on a shift.";
    if (holyNow()) return "Not today. The shops are shut, and so is the back room.";
    if (!inTown()) return "Shifts are in town.";
    if (party() && !(ctx.openworld && ctx.openworld.partyTowns && ctx.openworld.partyTowns())) return "Not while you're in a party game.";
    if (ctx.law && (ctx.law.chasing || ctx.law.wanted >= 2 || ctx.law.fugitive)) return "Lose the cops first.";
    if (ctx.hustle && ctx.hustle.job) return "Finish your side job first.";
    return null;
}

// ── the HELP WANTED signs (one small board per shift place in the town she's in) ─────────────
let SIGN_TEX = null;
function signTex() {
    if (SIGN_TEX) return SIGN_TEX;
    const cv = document.createElement("canvas"); cv.width = 256; cv.height = 160;
    const g = cv.getContext("2d");
    g.fillStyle = "#FFF8E1"; g.fillRect(0, 0, 256, 160);
    g.strokeStyle = "#E65100"; g.lineWidth = 10; g.strokeRect(5, 5, 246, 150);
    g.fillStyle = "#BF360C"; g.textAlign = "center"; g.textBaseline = "middle";
    g.font = "bold 40px system-ui, sans-serif"; g.fillText("HELP", 128, 52); g.fillText("WANTED", 128, 98);
    g.font = "bold 20px system-ui, sans-serif"; g.fillStyle = "#4E342E"; g.fillText("ask inside", 128, 136);
    SIGN_TEX = new THREE.CanvasTexture(cv); SIGN_TEX.colorSpace = THREE.SRGBColorSpace;
    return SIGN_TEX;
}
/** Where the sign + its ✋ stand for shift `id`: 2.4 m along the street from the place's door spot. */
function signAt(id) {
    const sp = inTown() && ctx.town.spot ? ctx.town.spot(SHIFTS[id].spot) : null;
    if (!sp || sp.ux == null) return null;
    return { x: sp.x + sp.ux * 2.4 + (sp.nx || 0) * 0.6, z: sp.z + sp.uz * 2.4 + (sp.nz || 0) * 0.6, sp };
}
function buildSigns() {
    dropSigns();
    if (!live() || !inTown() || !ctx.scene) return;
    SH.town = townId();
    for (const id of Object.keys(SHIFTS)) {
        const at = signAt(id);
        if (!at) continue;
        const g = new THREE.Group();
        // (a two-sided board on a post, facing both ways along the pavement — whoever walks by reads it)
        const mat = new THREE.MeshBasicMaterial({ map: signTex() }), geo = new THREE.PlaneGeometry(0.9, 0.56);
        const front = new THREE.Mesh(geo, mat), back = new THREE.Mesh(geo, mat);
        front.position.set(0, 1.25, 0.035); back.position.set(0, 1.25, -0.035); back.rotation.y = Math.PI;
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.0, 0.06), new THREE.MeshLambertMaterial({ color: "#5D4037" }));
        post.position.y = 0.5;
        g.add(post, front, back);
        g.position.set(at.x, 0, at.z);
        g.rotation.y = Math.atan2(at.sp.ux, at.sp.uz);
        g.name = "ShiftSign_" + id;
        ctx.scene.add(g);
        lensProp(g);             // (ci/lookpass: right at the lens it steps out of the picture — never through her in a door shot)
        SH.signs.set(id, { g, at });
    }
}
function dropSigns() {
    for (const s of SH.signs.values()) { ctx.scene && ctx.scene.remove(s.g); s.g.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); }); }
    SH.signs.clear(); SH.town = null;
}
function nearSign(r = 2.4) {
    const p = onFoot() ? ctx.foot.pos : null;
    if (!p) return null;
    let best = null, bd = r;
    for (const [id, s] of SH.signs) { const d = Math.hypot(s.at.x - p.x, s.at.z - p.z); if (d < bd) { bd = d; best = id; } }
    return best;
}

// ── the ✋ at the sign ─────────────────────────────────────────────────────
const spot = {
    r: 2.4, short: "SHIFT",
    pos() { const id = live() && !SH.cur && !holyNow() ? nearSign(4) : null; return id ? { x: SH.signs.get(id).at.x, z: SH.signs.get(id).at.z } : null; },
    label() { const id = nearSign(4), S = id && SHIFTS[id]; if (!S) return null; const [a, b] = band(mult(id)); return `${S.emoji} TAKE A SHIFT — ${a}–${b} 💰`; },
    act() { const id = nearSign(4); if (id) offer(id); return true; },
};
on("boot", () => { if (ctx.foot && ctx.foot.addSpot) ctx.foot.addSpot(spot); });

async function offer(id) {
    const S = SHIFTS[id], why = blocked(id);
    // (ci/freedom: the manager at the sign says why — a person, not a toast)
    if (why) { await say(`${S.emoji} ${S.name}`, why === DAYCAP ? pick(SHIFT_FULL) : why); return false; }
    const m = mult(id), [a, b] = band(m);
    const r = await choose(`${S.emoji} ${S.name}`, `${m < 1 ? pick(SLOW) : S.ask} (${a}–${b} 💰 — the faster, the more.)`, [`✅ Take the shift`, `Not now`]);
    if (r !== 0 || blocked(id)) return false;
    return start(id);
}

// ── "ask inside" (ci/polish-connect): the sign says so and the whole street tells a new player to walk in; inside there was nobody to ask ──
/** The two shops the street sends her to: room → its shift. */
const INSIDE = { shopsBakery: "bakery", shopsPizza: "pizza" };
/** Where the card stands (on the end of the counter where nobody stands in line) and where she asks: the two rooms are one plan (shops/). */
const ASK = { card: { x: -3.05, y: 1.12, z: -1.75 }, x: -3.0, z: -1.2, r: 0.85 };
on("interior:enter", e => {
    const id = e && INSIDE[e.id], rt = current();
    if (!id || !rt || !rt.def || rt.def.id !== e.id || !live() || party() || !signAt(id)) return;
    const card = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.26), readBoth(new THREE.MeshBasicMaterial({ map: signTex(), side: THREE.DoubleSide })));
    card.position.set(ASK.card.x, ASK.card.y + 0.13, ASK.card.z); card.rotation.x = -0.12; card.name = "ShiftCard"; rt.add(card);
    rt.hot({ id: "earn:job", x: ASK.x, z: ASK.z, r: ASK.r, enabled: () => live() && !SH.cur && !holyNow(),
        label: () => { const [a, b] = band(mult(id)); return `${SHIFTS[id].emoji} Ask about the job · ${a}–${b} 💰`; },
        action: async r => {
            const S = SHIFTS[id], who = r.byId.server, op = { emoji: S.emoji, person: who }, name = (who && who.name) || S.name, why = blocked(id);
            if (why) return void await r.say(name, why, op);
            const m = mult(id), [a, b] = band(m), i = await r.choose(name, `${m < 1 ? pick(SLOW) : S.ask} (${a}–${b} 💰 — the faster, the more.)`, ["✅ Take the shift", "Not now"], op);
            if (i !== 0 || r.disposed) return;
            r.leave();
            const t0 = ctx.time, go = () => { if (ctx.time - t0 > 12) return; if (onFoot() && !ctx.dialogOpen) start(id); else setTimeout(go, 200); };
            setTimeout(go, 300);
        } });
});

/** The doors of one round (ci/polish-connect): three at random, in any order, could be 1,000 m of zigzag in 190 s: her first job ever,
 *  and nobody on foot could do it. Now they're in walking order (the next nearest), and a round fits in ~2/3 of the clock at her own
 *  pace; if no round does, the shortest one. Pure (cands arrive shuffled), so a test can ask it. */
export const ROUND = { pace: 3.2, detour: 1.25, share: 0.66, tries: 14 };
export const roundM = (ds, at) => { let x = at.x, z = at.z, m = 0; for (const d of ds) { m += Math.hypot(d.ap.x - x, d.ap.z - z); x = d.ap.x; z = d.ap.z; } return m; };
export function goodRound(cands, n, secs, at) {
    const max = ROUND.share * secs * ROUND.pace / ROUND.detour;
    let best = null, bm = 1e9;
    for (let k = 0; k < ROUND.tries && cands.length >= n; k++) {
        const left = Array.from({ length: n }, (_, i) => cands[(k * n + i) % cands.length]), ds = [];
        if (new Set(left).size < n) continue;
        for (let x = at.x, z = at.z; left.length;) {
            let j = 0;
            for (let i = 1; i < left.length; i++) if (Math.hypot(left[i].ap.x - x, left[i].ap.z - z) < Math.hypot(left[j].ap.x - x, left[j].ap.z - z)) j = i;
            const d = left.splice(j, 1)[0]; ds.push(d); x = d.ap.x; z = d.ap.z;
        }
        const m = roundM(ds, at);
        if (m <= max) return ds;
        if (m < bm) { bm = m; best = ds; }
    }
    return best || [];
}

// ── a shift ───────────────────────────────────────────────────────────────
/** Start shift `id` now (she's at the place). → true when it started. */
export function start(id) {
    const S = SHIFTS[id];
    if (!S || blocked(id)) return false;
    const at = signAt(id);
    if (!at) return false;
    const cur = { id, t: S.secs, n: 0, town: townId(), at, targets: [], carrying: false, m: mult(id) };
    if (S.kind === "doors") {
        const doors = ctx.homes && ctx.homes.doors ? ctx.homes.doors() : [];
        const far = S.far || [20, 200];
        const cands = doors.map(d => Object.assign({ dist: Math.hypot(d.ap.x - at.x, d.ap.z - at.z) }, d)).filter(d => d.dist >= far[0] && d.dist <= far[1]);
        for (let i = cands.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [cands[i], cands[j]] = [cands[j], cands[i]]; }
        cur.targets = goodRound(cands, S.n, S.secs, at).map(d => ({ x: d.ap.x, z: d.ap.z, name: d.name, id: d.id }));
        if (cur.targets.length < S.n) { H.toast(`${S.emoji} No houses near enough for this one. Try another place.`, "", { key: "earn:shift" }); return false; }
    } else {
        const sp = at.sp;
        cur.truck = { x: sp.x + (sp.nx || 0) * 3.2 - sp.ux * 3.5, z: sp.z + (sp.nz || 0) * 3.2 - sp.uz * 3.5 };
        cur.door = { x: sp.x, z: sp.z };
        placeBoxes(cur.truck, S.n);
    }
    SH.cur = cur;
    sfxPop(0.7);          // (the boss's word to go stands in the chip's small line for a moment: a toast for the start and one for the end were four in a minute for two quick shifts)
    emit("earn:shift", { id, phase: "start" });
    return true;
}
function target(cur = SH.cur) {
    if (!cur) return null;
    const S = SHIFTS[cur.id];
    if (S.kind === "doors") { const t = cur.targets[cur.n]; return t ? { x: t.x, z: t.z, label: `the ${fams(t.name)}' door` } : null; }
    return cur.carrying ? { x: cur.door.x, z: cur.door.z, label: "the shop door" } : { x: cur.truck.x, z: cur.truck.z, label: "the truck" };
}
function end(why) {
    const cur = SH.cur;
    if (!cur) return 0;
    const S = SHIFTS[cur.id];
    SH.cur = null;
    hideBeacon("earn:shift");
    clearChip(); dropBoxes();
    let pay = 0;
    if (why === "done") {
        const L = ledger();
        L.n++; L.by[cur.id] = (L.by[cur.id] | 0) + 1;
        const frac = Math.max(0, Math.min(1, cur.t / S.secs));
        pay = Math.round((SHIFT.pay[0] + (SHIFT.pay[1] - SHIFT.pay[0]) * frac) * (cur.m != null ? cur.m : 1));
        L.coins += pay;
        saveSoon();
        const extra = payJob(pay, "earn:shift");
        emit("stat", { id: "earnShifts", n: 1 });
        const first = +((/\+(\d+)\s*$/.exec(extra) || [])[1] || 0);      // (one sum at the end: the coin beside the words. It used to be cut off with the last joke. The first job of the day: the news takes the joke's place, four lines were cut at "And it's…")
        H.toast(`${S.emoji} ${first ? `${(/^.*?[.!?](?=\s|$)/.exec(S.done) || [S.done])[0]} Your first job today!` : S.done} +${pay + first} 💰`, "gold tall", { key: "earn:shift", prio: 3 });
    } else if (why === "late") H.toast(`${S.emoji} ${S.late}`, "", { key: "earn:shift", prio: 3 });
    else if (why) H.toast(`${S.emoji} Shift's off: ${why}`, "", { key: "earn:shift", prio: 3 });
    emit("earn:shift", { id: cur.id, phase: why === "done" ? "done" : "off", why, pay });
    emit("earn:job", { kind: "shift", id: cur.id, phase: why === "done" ? "done" : "off", pay });
    return pay;
}

// ── the boxes (kind "boxes"): a stack by the truck + the one she carries ──
const BOX_GEO = new THREE.BoxGeometry(0.5, 0.36, 0.4), BOX_MAT = new THREE.MeshLambertMaterial({ color: "#C8A46E" });
function placeBoxes(at, n) {
    dropBoxes();
    if (!ctx.scene) return;
    const g = new THREE.Group();
    for (let i = 0; i < n; i++) { const b = new THREE.Mesh(BOX_GEO, BOX_MAT); b.position.set((i % 2) * 0.55 - 0.27, 0.18 + Math.floor(i / 2) * 0.37, 0); g.add(b); }
    g.position.set(at.x, 0, at.z); g.name = "ShiftBoxes";
    ctx.scene.add(g);
    SH.boxes = g;
    SH.held = new THREE.Mesh(BOX_GEO, BOX_MAT); SH.held.visible = false; SH.held.name = "ShiftBoxHeld";
    ctx.scene.add(SH.held);
}
function dropBoxes() {
    if (SH.boxes && ctx.scene) ctx.scene.remove(SH.boxes);
    if (SH.held && ctx.scene) ctx.scene.remove(SH.held);
    SH.boxes = SH.held = null;
}

// ── the chip (one objective line: what's next · time · how far) ─────────
function chipTick(cur) {
    const def = ctx.states[ctx.state];
    if (!def || !def.hud) { clearChip(); return; }
    const S = SHIFTS[cur.id], t = target(cur), p = herPos();
    const far = t && p ? Math.hypot(t.x - p.x, t.z - p.z) : null;
    const txt = `${S.emoji} ${S.name} <span class="ok">${cur.n}/${S.n}</span> ·&nbsp;${fmtT(cur.t)}<small>${S.secs - cur.t < 3.5 ? S.go : t ? `${t.label}${far != null ? ` · ${far > 25 ? Math.round(far) + " m" : "here!"}` : ""}` : ""}</small>`;
    if (!SH.chip) { SH.chip = document.createElement("div"); SH.chip.className = "earn-chip day-chip"; H.hudSlot("left").appendChild(SH.chip); SH.chipText = "";
        H.objective(SH.chip, { prio: H.OBJ.timed, id: "shift", icon: S.emoji, badge: ".ok", at: () => beaconAt("earn:shift") }); }
    if (txt !== SH.chipText) { SH.chipText = txt; SH.chip.innerHTML = txt; }
}
function clearChip() { if (SH.chip) { SH.chip.remove(); SH.chip = null; SH.chipText = ""; } }

// walking by, a board she hasn't been called from today speaks up once (a bubble over it: in the world, no pop-up)
function callout() {
    if (!onFoot() || holyNow() || !left() || !ctx.foot.say) return;
    const p = ctx.foot.pos, L = ledger(); L.called = L.called || [];
    for (const [id, s] of SH.signs) {
        if (L.called.includes(id) || !left(id) || Math.hypot(s.at.x - p.x, s.at.z - p.z) > SHIFT.callout) continue;
        L.called.push(id); saveSoon();
        s.pulse = 4;                        // (a silent cue: the board bounces + glints — no bubble, no toast)
        emit("earn:callout", { id });
        return;
    }
}
hook("hud", dt => {
    // the signs follow the town she's in
    const tid = live() && inTown() ? townId() : null;
    if (tid !== SH.town) { if (tid) buildSigns(); else dropSigns(); }
    const cur = SH.cur;
    for (const sg of SH.signs.values()) if (sg.pulse > 0) {
        sg.pulse -= dt;
        const k = sg.pulse > 0 ? 1 + 0.14 * Math.abs(Math.sin(sg.pulse * 7)) : 1;
        sg.g.scale.set(k, k, k);
        if (!sg.glint) { sg.glint = new THREE.Mesh(new THREE.OctahedronGeometry(0.12), new THREE.MeshBasicMaterial({ color: "#FFD54F" })); sg.glint.position.set(0.5, 1.6, 0); sg.g.add(sg.glint); }
        sg.glint.visible = sg.pulse > 0; sg.glint.rotation.y += dt * 6;
    }
    if (!cur) { callout(); return; }
    const S = SHIFTS[cur.id];
    if (!live()) return void end(null);
    if (townId() !== cur.town) return void end("you left town.");
    if (ctx.law && (ctx.law.chasing || ctx.law.fugitive)) return void end("the cops are after you.");
    if (ctx.state === "title") return void end(null);
    const def = ctx.states[ctx.state];
    if (def && def.hud && !ctx.dialogOpen) cur.t -= dt;
    if (cur.t <= 0) return void end("late");
    const t = target(cur), p = herPos();
    if (t) beacon("earn:shift", t.x, t.z, "#FFA000", 1.2, 18);
    chipTick(cur);
    if (SH.held) {
        SH.held.visible = cur.carrying && onFoot();
        if (SH.held.visible) SH.held.position.set(ctx.foot.pos.x, 1.95, ctx.foot.pos.z);
    }
    if (!t || !p) return;
    const reach = S.kind === "boxes" ? SHIFT.boxReach : onFoot() ? SHIFT.reach : SHIFT.carReach;
    if (S.kind === "boxes" && !onFoot()) return;           // (boxes are carried by hand)
    if (Math.hypot(t.x - p.x, t.z - p.z) > reach) return;
    if (S.kind === "doors") { cur.n++; H.toast(`${S.emoji} ${S.tick}`, "gold", { key: "earn:shiftTick" }); }
    else if (!cur.carrying) { cur.carrying = true; if (SH.boxes && SH.boxes.children.length) SH.boxes.remove(SH.boxes.children[SH.boxes.children.length - 1]); }
    else { cur.carrying = false; cur.n++; sfxPop(0.7); }          // (no toast a box: it's out of her hands, and the chip counts them)
    if (cur.n >= S.n) end("done");
});
on("run:start", () => { if (SH.cur) end(null); });

// ── 📱 💼 Jobs › Shifts (a card at the bottom — the phone stays one screen) ──
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
JOB_EXTRAS.push({
    id: "earn:shifts",
    html() {
        if (!live() || (ctx.region && ctx.region.abroad)) return "";          // (overseas: nobody there is waiting for her with two pies from Avenue M)
        const cur = SH.cur;
        if (cur) { const S = SHIFTS[cur.id]; return `<div class="lp-card lp-on"><span class="lp-av" style="--c:#FFA000">${jobPic(cur.id, S.emoji)}</span><span class="lp-tx"><b>On a shift: ${esc(S.name)}</b><small>${cur.n}/${S.n} · ${fmtT(cur.t)} left</small></span></div>`; }
        // (Shabbos / Yom Tov: the shops are shut, and the phone offered her three shifts in them — ci/polish-connect)
        if (holyNow()) return `<p class="lp-sec">🕐 Shifts in town</p><p class="lp-note">The shops are shut today. They look for people again afterwards.</p>`;
        const n = left();
        // (ci/phoneui: the shift is its picture + numbers as chips — how many, how long — and a 📍 that marks the shop)
        let h = `<p class="lp-sec">🕐 Shifts in town · ${n ? `${n} left today` : "the slow hours (less pay)"}</p>`;
        h += Object.entries(SHIFTS).filter(([id]) => !n || left(id)).map(([id, S]) => `<button class="btn lp-row lp-shift" data-shift="${id}" aria-label="${esc(S.name)}: ${esc(S.blurb)} Show me"><span class="lp-av" style="--c:#FFA000">${jobPic(id, S.emoji)}</span>
            <span class="lp-tx"><b>${esc(S.name)}</b><span class="lp-chips"><i class="lp-chip">${jobPic(id, S.emoji)} ×${S.n}</i><i class="lp-chip">⏱️ ${fmtT(S.secs)}</i></span></span><span class="lp-meta lp-go lp-goic" title="Show me">📍</span></button>`).join("");
        return h;
    },
    bind(el, api) {
        el.querySelectorAll(".lp-shift").forEach(b => b.addEventListener("click", () => {
            const S = SHIFTS[b.dataset.shift];
            api.close();
            let ok = false;
            try { ok = !!(ctx.pins && ctx.pins.pingKind && ctx.pins.pingKind(S.spot, { from: "shift" })); } catch (e) { /* no pin */ }
            H.toast(`${S.emoji} ${ok ? "Look for the HELP WANTED sign by the door." : "Look for the HELP WANTED sign in town."}`, "", { key: "earn:shift" });
        }));
    },
});

ctx.earnShifts = {
    get cur() { const c = SH.cur; return c ? { id: c.id, n: c.n, of: SHIFTS[c.id].n, t: c.t, carrying: c.carrying, target: target(c) } : null; },
    left, start, offer,
    /** Is there a job to ask about in this room now? (connect's talk.js: the person at the counter says so to somebody who never worked a shift) */
    asks: room => !!INSIDE[room] && !party() && !blocked(INSIDE[room]),
    debug: { SH, ledger, signAt, end, nearSign, buildSigns, mult },
};
