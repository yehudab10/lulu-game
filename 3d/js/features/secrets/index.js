// ─────────────────────────────────────────────────────────────────────────
//  features/secrets — 🔦 WHAT SHE FINDS IN PEOPLE'S HOUSES + THE TRAILS (roadmap 71 e–f, ci/secrets; the plan:
//  3d/docs/next/ci-secrets.md). Now and then a neighbour's house holds real wrongdoing — a fence's back room, a money
//  press under a rug, a loan shark's ledger, a basement Zoom drum, a blackmail file, a payroll of envelopes, crates that
//  skipped customs. She FINDS it by looking (never a list, never a marker), she understands it in her own words, and
//  then it's her choice: say nothing · tell them she knows (a favour, once) · call the precinct (a raid she can watch;
//  "how did YOU see it?" when she sneaked in) · tip the Shmooze · the DA · the Shpilkis family · take a cut. Some finds
//  are the first thread of a TRAIL to a big find.
//
//  Files: data.js (every number, line, find, choice, trail) · rules.js (pure: which door, the record, the caps) ·
//  index.js (this: the switch, the save, the 📱 notes row, the choices, the raid, the favour, the hooks) ·
//  house.js (in a house — through ci/insides' placement service on ctx.homes) · places.js (a trail's out-of-house steps).
//
//  Service ctx.secrets: on · live · findAt(doorId) → { kind, thread, key } | null · seen() · notes() · tips() (roadmap
//  67's hook: what she tipped the paper) · choose(key, choice) · debug.
//  Events: secrets:seen { key, kind, door, sneaked } · secrets:choice { key, choice } · secrets:raid { key } ·
//  secrets:tip { key, kind, fam } (roadmap 67 builds on this) · secrets:step { trail, k } · secrets:big { trail, choice }.
//  Hooks INTO: ctx.law (addCharge, addWarrant, clearHeat), ctx.react (did + CHAT_EXTRA), careers (the reporter's file,
//  ctx.careers.has / sideOf for the DA + the family), ctx.phone (one pinned row in 💬 Messages), ctx.decor (the prizes).
//  Off: Dina's mode, abroad, a party activity, the tutorial; the raid and trail steps wait out Shabbos / Yom Tov.
// ─────────────────────────────────────────────────────────────────────────
import * as THREE from "three";
import { ctx, on, emit, hook } from "../../core/ctx.js";
import { store, saveSoon, wallet } from "../../core/save.js";
import { ensureModels, models, cloneWithColors } from "../../models.js";
import { spawnPerson } from "../../core/people.js";
import * as A from "../../audio.js";
import { SWITCH, ID, TUNE, FINDS, CHOICES, LINES, CHARGES, TRAILS, BIG } from "./data.js";
import * as R from "./rules.js";
import { CHAT_EXTRA, adultOk } from "../react/index.js";
import { choose as menu } from "../../core/dialog.js";
import * as PLC from "./places.js";
import * as HSE from "./house.js";

// ── the switch (tamper's way) ────────────────────────────────────────────
const Q = typeof location !== "undefined" ? location.search : "";
const QS = new URLSearchParams(Q).get("secrets");
if (QS === "1" || QS === "on") SWITCH.on = true;
if (QS === "0" || QS === "off") SWITCH.on = false;
if (ctx.TEST && QS == null) SWITCH.on = /[?&]enable=[^&]*\bsecrets\b/.test(Q);

const S = store(ID, R.blank());
Object.assign(S, R.sane(S));

export const SC = { force: {}, log: [], raid: null, favourRm: null, clock: null };
const log = (ev, d = {}) => { SC.log.push(Object.assign({ ev }, d)); if (SC.log.length > 80) SC.log.shift(); };
const now = () => (SC.clock ? new Date(SC.clock()) : ctx.worldDate ? ctx.worldDate() : new Date());
const today = () => R.dayKey(SC.force.day ? new Date(SC.force.day) : now());
const month = () => R.monthKey(SC.force.day ? new Date(SC.force.day) : now());
const dina = () => { const G = ctx.G || {}; return G.mode === "dina" || /^dina/.test(ctx.state || ""); };
const abroad = () => !!(ctx.region && ctx.region.abroad) || !!(ctx.town && ctx.town.def && ctx.town.def.region && ctx.town.def.region !== "us");
function holy() {
    if (SC.force.holy != null) return SC.force.holy;
    try { const d = ctx.seasons && ctx.seasons.day && ctx.seasons.day(); return !!(d && (d.shabbos || d.yomtov)); } catch (e) { return false; }
}
const adult = () => { try { return !!adultOk() && !!(ctx.buzz ? (ctx.buzz.live ? ctx.buzz.live() : true) : true); } catch (e) { return false; } };
const inParty = () => !!(ctx.party && ctx.party.activity && ctx.party.activity());
/** On at all for this player (the switch + who she is right now). */
export const live = () => SWITCH.on && ctx.enabled(ID) && !dina() && !abroad() && !(ctx.G && ctx.G.tutorial);
const townId = () => (ctx.town && ctx.town.active && ctx.town.def ? ctx.town.def.id : "");
const famOf = name => (name ? `the ${/s$/.test(name) ? name + "es" : name + "s"}` : "a family");

/** Can door `id` (in the town she's in) hold a find at all? A family's door: not a claim, not a special household. */
function skipDoor(id) {
    const H = ctx.homes;
    if (!H || !H.livedIn || !H.livedIn(id)) return true;
    const h = H.debug && H.debug.byId ? H.debug.byId(id) : null;
    return !!(h && (h.model === "special" || h.menu));
}
/** What door `id` holds this month (or null). Seeded: the same for every visit and every friend. */
export function findAt(id) {
    if (!live() || !id) return null;
    if (SC.force[id]) return SC.force[id];
    const t = ctx.homes && ctx.homes.typeOf ? ctx.homes.typeOf(id) : null;
    if (!t) return null;
    return R.findAt(id, t.id, month(), { adult: adult(), skip: skipDoor });
}

// ── she SAW it (house.js calls this at the moment she understands) ───────
/** → the record. `o`: { sneaked, fam } */
export function saw(id, f, o = {}) {
    const { rec, fresh } = R.see(S, id, f, { sneaked: !!o.sneaked, day: today(), town: id.split(":")[0], fam: o.fam || "" });
    saveSoon();
    if (fresh) {
        emit("secrets:seen", { key: f.key, kind: f.kind, door: id, sneaked: !!o.sneaked });
        emit("stat", { id: "secretsSeen", n: 1 });
        if (f.thread) log("thread", { trail: f.thread, key: f.key });
    }
    log("seen", { key: f.key, kind: f.kind, fresh });
    return rec;
}

// ── the choices ──────────────────────────────────────────────────────────
const careers = () => ctx.careers || null;
const inFamily = () => { const c = careers(); return !!(c && c.has && c.has("mafia")); };
const daSide = () => { const c = careers(); try { return !!(c && c.has && c.has("lawyer") && c.sideOf && c.sideOf("lawyer") === "da"); } catch (e) { return false; } };
const react = (kind, marks, who = [], group = "") => { try { return ctx.react && ctx.react.did ? ctx.react.did(kind, marks, who, group) : null; } catch (e) { return null; } };
const phoneText = (from, emoji, msg) => { try { if (ctx.phone && ctx.phone.text) ctx.phone.text({ from, emoji, color: "#37474F", msg, thread: "secrets" }); } catch (e) { /* no phone */ } };
const raidToday = () => S.lastRaid === today() || Object.values(S.seen).some(r => r.reported && !r.raided && r.raidDay === today());

/** The choices she has for record `key` right now (`door`: she's at their door). */
export function choicesFor(key, door = false, inside = false) {
    const r = S.seen[key];
    return R.choicesFor(r, { door, inside, mafia: inFamily(), da: true, adult: adult() });
}
const ACCESSORY = "ACCESSORY TO A RACKET (CARTOON)", ROBBER = "ROBBING A ROBBER (CARTOON)";

/** Make choice `ch` for record `key`. → { ok, line } (the line is what the world says back). */
export function choose(key, ch, o = {}) {
    const r = S.seen[key];
    if (!r || !live()) return { ok: false };
    if (!choicesFor(key, !!o.door, !!o.inside).includes(ch)) return { ok: false, line: "" };
    const fam = famOf(r.fam), F = FINDS[r.kind];
    let line = CHOICES[ch].line, ok = true;
    if (ch === "nothing") { r.choice = r.choice || "nothing"; }
    else if (ch === "tell") {
        R.tell(S, key);
        line = F.door.line;
        react("secretsTold", { crooked: 1 }, [], "street");
        warnTrail(r);
    } else if (ch === "report" || ch === "da") {
        // (anyone can bring it to the DA's office; a DA-side lawyer makes it her own case: service points)
        const busy = raidToday();
        R.report(S, key, today(), ch === "da" ? "da" : "precinct");
        line = ch === "da" ? LINES.daYes : busy ? LINES.raidBusy : line;
        react("secretsReported", { trusted: 1 }, ["pomerantz"], ch === "da" ? "hall" : "law");
        if (ch === "da" && daSide()) try { careers().addSp("lawyer", 6); } catch (e) { /* careers */ }
        warnTrail(r);
    } else if (ch === "reporter") {
        r.tipped = true; r.choice = r.choice || "reporter";
        S.tips.push({ key, kind: r.kind, fam: r.fam, day: today(), at: Date.now() });
        if (S.tips.length > 10) S.tips.shift();
        react("secretsTipped", { trusted: 1 }, ["kvetchman"], "street");
        emit("secrets:tip", { key, kind: r.kind, fam: r.fam });
    } else if (ch === "family") {
        r.family = true; r.choice = "family";
        // (not family? the Don still listens — what follows is his to decide; sold to the paper too? he notices)
        line = r.tipped ? LINES.twice : inFamily() ? LINES.donIn : LINES.familyOut;
        react("secretsFamily", { crooked: 1, feared: 1 }, [], "street");
    } else if (ch === "cut") {
        const c = R.cut(S, key, now());
        if (c.coins > 0) { wallet.add(c.coins); emit("stat", { id: "secretsCut", n: c.coins }); line = c.exposed ? LINES.cutRisk : LINES.cutYes; react("secretsCut", { crooked: 1 }, [], "street"); }
        else { line = c.why === "cap" ? LINES.cutDry : LINES.cutNo; ok = false; }      // (the keeper says it, never a silent no)
        if (c.exposed && !r.reported) { r.reported = true; r.raidDay = today(); r.her = true; }        // (her name is on an envelope now)
    } else if (ch === "rob") {
        // (inside, after the reveal: she helps herself — once a find; seen doing it = a charge; the ring remembers either way)
        const res = R.rob(S, key, { seen: !!o.seen });
        if (res.coins > 0) {
            wallet.add(res.coins); emit("stat", { id: "secretsRobbed", n: res.coins }); emit("secrets:robbed", { key, kind: r.kind, coins: res.coins, seen: !!res.seen });
            line = res.seen ? LINES.robSeen : LINES.robGot(res.coins);
            react("secretsRobbed", { crooked: 1, wild: 1 }, [], "street");
            try { if (ctx.memory && ctx.memory.remember) ctx.memory.remember("grudge", { kind: "sedan", color: "#4E342E" }); } catch (e) { /* memory */ }
            if (res.seen) try { if (ctx.law && ctx.law.addWarrant) ctx.law.addWarrant([ROBBER]); } catch (e) { /* law */ }
        } else ok = false;
    }
    saveSoon();
    emit("secrets:choice", { key, choice: ch });
    log("choice", { key, ch });
    return { ok, line };
}
function warnTrail(r) { if (r.thread && S.trails[r.thread] && !S.trails[r.thread].done) { R.warn(S, r.thread); saveSoon(); } }

// ── the raid (a played day after the report) ─────────────────────────────
/** Due raids → run the first one: staged at the door when she's in that town, else heard about. */
function checkRaids() {
    if (!live() || holy() || SC.raid) return;
    const due = R.raidsDue(S, today());
    if (!due.length) return;
    const key = due[0], r = S.seen[key];
    const here = townId() === r.town && ctx.homes && ctx.homes.household && ctx.homes.household(r.id);
    if (here) stageRaid(key, r, ctx.homes.household(r.id));
    else finishRaid(key, r, false);
}
function finishRaid(key, r, watched) {
    R.raided(S, key, today()); saveSoon();
    const F = FINDS[r.kind], fam = famOf(r.fam);
    if (!watched) phoneText("Officer Pomerantz", "🚔", `We went in at ${fam}'. ${F.name[0].toUpperCase() + F.name.slice(1)}, just like you said. Thank you, citizen.`);
    // "How did YOU see it?" — she sneaked in to see it: the burglary is on file now (law's own charge + court)
    if (r.sneaked || r.her) {
        const charges = [];
        if (r.sneaked) charges.push("BURGLARY (BREAKING & ENTERING)");
        if (r.her) charges.push(ACCESSORY);
        try { if (ctx.law && ctx.law.addWarrant) ctx.law.addWarrant(charges); } catch (e) { /* law */ }
        // (her name was on an envelope: the court takes back clawX × what she took from that house — never below 0)
        const claw = r.her ? Math.min(wallet.coins, R.clawback(r)) : 0;
        if (claw > 0) { wallet.add(-claw); phoneText("Courtroom 2B", "⚖️", LINES.claw(claw)); r.clawed = claw; }
        phoneText("Detective Babka", "🕵️", LINES.howSaw.replace(/^Detective Babka: /, "").replace(/^"|"$/g, ""));
    }
    react("secretsRaid", { trusted: 1 }, ["ostrow"], "law");
    emit("secrets:raid", { key, watched });
    emit("stat", { id: "secretsRaids", n: 1 });
    log("raid", { key, watched, sneaked: r.sneaked });
    // (🌍 friends near her see it: one small event; their game stages the same cruiser at that door)
    try { if (watched && ctx.mp && ctx.mp.event) ctx.mp.event("secretsraid", { d: r.id }); } catch (e) { /* offline */ }
}
/** Beside the parking lane in front of a door (double-parked: the lane's width further out), heading with the traffic. */
function kerbBeside(sp) {
    try {
        const rd = ctx.world && ctx.world.road;
        if (!rd) return null;
        const n = rd.nearest(sp.x, sp.z, ctx.car ? ctx.car.s : undefined, {}), side = Math.sign(n.d) || 1;
        const pd = (n.street && n.street.parkLane && n.street.park) || 4.7;
        const p = rd.point(n.s, side * Math.max(1.6, pd - 2.4), {});
        return { x: p.x, z: p.z, h: p.h + (side > 0 ? 0 : Math.PI) };
    } catch (e) { return null; }
}
/** The raid at the door: a cruiser at the kerb, two cops, the family out on the step, boxes carried out; ~70 s. */
function stageRaid(key, r, hh, fromFriend = false) {
    const ap = hh.ap, door = hh.door;
    const nx = ap.nx || 0, nz = ap.nz || 1, ux = ap.ux || 1, uz = ap.uz || 0;
    const R0 = { key, t: 0, objs: [], people: [], boxes: [], mats: [], said: 0, ap, door, friend: fromFriend };
    SC.raid = R0;
    const g = new THREE.Group();
    ctx.scene.add(g); R0.objs.push(g);
    ensureModels(["cop", "copPerson", "npcMan", "npcWoman"]).then(() => {
        if (SC.raid !== R0) return;
        // the cruiser double-parked beside the parked cars, lights going (a short stop — it never stands on a lane for long)
        if (models.cop) {
            const car = cloneWithColors(models.cop), k = kerbBeside(ap);
            if (k) { car.position.set(k.x, 0, k.z); car.rotation.y = k.h; } else { car.position.set(ap.x + nx * 6, 0, ap.z + nz * 6); car.rotation.y = Math.atan2(ux, uz); }
            R0.lit = [];
            car.traverse(o => { if (o.isMesh && o.material && /LightRed|LightBlue/.test(o.material.name)) { o.material = o.material.clone(); R0.lit.push(o.material); R0.mats.push(o.material); } });
            g.add(car); R0.car = car;
        }
        const mk = (key2, x, z, face, colors) => { if (!models[key2]) return null; const p = spawnPerson(key2, { colors }); p.obj.position.set(x, 0, z); p.obj.rotation.y = face; g.add(p.obj); R0.people.push(p); return p; };
        const toDoor = Math.atan2(door.x - ap.x, door.z - ap.z);
        R0.cop1 = mk("copPerson", door.x + nx * 0.9 + ux * 0.6, door.z + nz * 0.9 + uz * 0.6, toDoor);
        R0.cop2 = mk("copPerson", door.x + nx * 1.2 - ux * 0.5, door.z + nz * 1.2 - uz * 0.5, toDoor + Math.PI);
        R0.fam = mk("npcMan", door.x + nx * 0.7 - ux * 1.3, door.z + nz * 0.7 - uz * 1.3, toDoor + Math.PI * 0.75, { Top: "#6D4C41" });
        // (cop 2 carries the boxes out: the door → the pile by the kerb, a box in his arms each trip)
        R0.walk = { a: { x: door.x + nx * 1.2 - ux * 0.5, z: door.z + nz * 1.2 - uz * 0.5 }, b: { x: ap.x + nx * 2.0 + ux * 1.6, z: ap.z + nz * 2.0 + uz * 1.6 } };
        // the boxes: ONE merged mesh, carried out one by one (cardboard, an EVIDENCE stripe)
        const box = new THREE.BoxGeometry(0.5, 0.36, 0.4), mat = new THREE.MeshLambertMaterial({ color: "#C8A26B" });
        for (let i = 0; i < 4; i++) { const m = new THREE.Mesh(box, mat); m.position.set(ap.x + nx * 2.4 + ux * (2.2 + i * 0.55), 0.18, ap.z + nz * 2.4 + uz * (2.2 + i * 0.55)); m.visible = false; g.add(m); R0.boxes.push(m); }
        R0.geo = box; R0.mat = mat;
        if (R0.cop2) { const held = new THREE.Mesh(box, mat); held.position.set(0, 1.0, 0.35); R0.cop2.obj.add(held); R0.held = held; }
    }).catch(() => { });
    try { A.sfxSiren(1.2); } catch (e) { /* audio */ }
    log("stage", { key });
}
function tickRaid(dt) {
    const R0 = SC.raid;
    if (!R0) return;
    R0.t += dt;
    const say = (p, text) => { try { if (p && ctx.foot && ctx.foot.say) ctx.foot.say(p.obj, text, 2.6); } catch (e) { /* foot */ } };
    const beats = [[2, () => say(R0.cop1, LINES.raidCop[0])], [7, () => say(R0.fam, LINES.raidFam[0])], [12, () => say(R0.cop2, LINES.raidCop[1])],
        [18, () => say(R0.fam, LINES.raidFam[1])], [22, () => { try { if (ctx.foot && ctx.foot.obj) ctx.foot.say(ctx.foot.obj, LINES.raidHer, 2.2); } catch (e) { /* foot */ } }]];
    while (R0.said < beats.length && R0.t >= beats[R0.said][0]) { beats[R0.said][1](); R0.said++; }
    R0.boxes.forEach((b, i) => { if (R0.t > 9 + i * 6) b.visible = true; });
    // cop 2's trips: 6 s each — out with a box (3 s), back empty (3 s)
    if (R0.cop2 && R0.walk && R0.t > 3) {
        const ph = ((R0.t - 3) % 6) / 6, out = ph < 0.5, k = out ? ph * 2 : (1 - ph) * 2, W = R0.walk, o = R0.cop2.obj;
        o.position.set(W.a.x + (W.b.x - W.a.x) * k, o.position.y, W.a.z + (W.b.z - W.a.z) * k);
        o.rotation.y = Math.atan2((W.b.x - W.a.x) * (out ? 1 : -1), (W.b.z - W.a.z) * (out ? 1 : -1));
        if (R0.held) R0.held.visible = out;
    }
    if (R0.lit) { const on = Math.floor(R0.t * 4) % 2; R0.lit.forEach(m => { if (!m.emissive) return; const red = /Red/.test(m.name), lit = red ? on : !on; m.emissive.set(lit ? (red ? "#FF2020" : "#2050FF") : "#000000"); }); }
    if (R0.t >= TUNE.raidSec) endRaid(true);
}
function endRaid(done) {
    const R0 = SC.raid;
    if (!R0) return;
    SC.raid = null;
    for (const o of R0.objs) if (o.parent) o.parent.remove(o);
    if (R0.geo) R0.geo.dispose(); if (R0.mat) R0.mat.dispose();
    for (const m of R0.mats) m.dispose();
    if (!R0.friend) { const r = S.seen[R0.key]; if (r && !r.raided) finishRaid(R0.key, r, !!done); }
}

// ── the favour (a household that owes her one hides her from a chase, once) ──
const FAV = { spot: null, key: "", rm: null };
function favourSpot() {
    if (FAV.rm || !ctx.foot || !ctx.foot.addSpot) return;
    FAV.rm = ctx.foot.addSpot({
        r: 2.2, short: "HIDE",
        pos() {
            if (!live() || !(ctx.law && (ctx.law.chasing || ctx.law.wanted > 0))) return null;
            const t = townId();
            const r = Object.values(S.seen).find(x => x.favour === 1 && x.town === t && !x.raided);
            const hh = r && ctx.homes && ctx.homes.household ? ctx.homes.household(r.id) : null;
            FAV.key = r ? r.id : "";
            return hh ? { x: hh.ap.x, z: hh.ap.z } : null;
        },
        label: () => "🚪 They owe you one — duck inside",
        act() {
            const r = R.useFavour(S, townId());
            if (!r) return;
            saveSoon();
            try { if (ctx.law && ctx.law.clearHeat) ctx.law.clearHeat(LINES.favourUsed(famOf(r.fam).replace(/^the /, ""))); } catch (e) { /* law */ }
            emit("secrets:favour", { key: r.id });
            log("favour", { id: r.id });
        },
    });
}

// ── her 📱 notes: ONE pinned row in 💬 Messages ───────────────────────────
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
function notesHtml() {
    const rows = S.notes.slice().reverse().map(n => {
        const r = n.at && S.seen[n.at];
        const head = n.kind === "trail" ? `🧵 ${esc(TRAILS[n.trail] ? TRAILS[n.trail].name : "A thread")}` : n.kind === "big" ? `⭐ ${esc(TRAILS[n.trail].name)}` : `${FINDS[n.kind] ? FINDS[n.kind].emoji : "🔦"} ${esc(famOf(n.fam))}`;
        const state = r ? (r.raided ? "Raided." : r.reported ? "Reported." : r.family ? "The family knows." : r.tipped ? "The Shmooze knows." : r.told ? "They know you know." : "") : "";
        const btns = r ? choicesFor(n.at, false).filter(c => c !== "nothing").map(c => `<button class="sc-ch" data-k="${esc(n.at)}" data-c="${c}">${esc(CHOICES[c].label)}</button>`).join("") : "";
        return `<div class="ph-note sc-note"><b>${head}</b><div>${esc(n.text)}</div>${state ? `<i>${state}</i>` : ""}${btns ? `<div class="sc-btns">${btns}</div>` : ""}</div>`;
    });
    return rows.join("") || `<div class="ph-note">Nothing yet.</div>`;
}
function notesPin() {
    try {
        if (!ctx.phone || !ctx.phone.addPin) return;
        ctx.phone.addPin({
            id: "secrets", order: 61, visible: () => live() && S.notes.length > 0,
            row: () => ({ icon: "🔦", color: "#263238", title: "What I've seen", sub: S.notes.length ? S.notes[S.notes.length - 1].text.slice(0, 48) + "…" : "" }),
            render(el, api) {
                el.innerHTML = `<div class="ph-notes">${notesHtml()}</div>`;
                el.querySelectorAll(".sc-ch").forEach(b => b.addEventListener("click", () => {
                    const res = choose(b.dataset.k, b.dataset.c);
                    if (res.line) try { ctx.foot && ctx.foot.obj && ctx.foot.say(ctx.foot.obj, res.line, 2.6); } catch (e) { /* foot */ }
                    A.sfxCloseCall(6);
                    if (api && api.refresh) api.refresh(); else el.innerHTML = `<div class="ph-notes">${notesHtml()}</div>`;
                }));
            },
        });
    } catch (e) { console.warn("[secrets] notes", e); }
}
const st0 = typeof document !== "undefined" ? document.createElement("style") : null;
if (st0) {
    st0.textContent = `.sc-note i{display:block;opacity:.7;font-size:12px;margin-top:2px}.sc-btns{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px}
.sc-btns .sc-ch{font:700 12px system-ui,sans-serif;padding:6px 10px;border-radius:14px;border:0;background:#37474F;color:#fff}
.sc-btns .sc-ch:active{transform:scale(.96)}`;
    document.head.appendChild(st0);
}

// ── the group chat reads the tips + the raids (react's CHAT_EXTRA) ───────
CHAT_EXTRA.push(played => {
    if (!live()) return [];
    const out = [], DAY = 86400000, t = Date.now();
    for (const tip of S.tips) if (tip.kind === "big") out.push({ day: Math.max(0, played - Math.floor((t - (tip.at || t)) / DAY)), who: "kvetchman", paper: true,
        text: `🗞️ FRONT PAGE: ${TRAILS[tip.trail] ? TRAILS[tip.trail].big.line : "The block was never what it seemed."} Full story inside. Yes, that girl again.` }); else out.push({ day: Math.max(0, played - Math.floor((t - (tip.at || t)) / DAY)), who: "kvetchman", paper: true,
        text: LINES.reporterRun(famOf(tip.fam).replace(/^the /, ""), FINDS[tip.kind] ? FINDS[tip.kind].name : "something") });
    return out;
});

// ── the trails: a step found out in the world (places.js), the big find ──
const placeApi = {
    S, live, holy, today,
    spotted(t, k) { R.spotted(S, t, today()); saveSoon(); log("spotted", { t, k }); emit("secrets:spotted", { trail: t, k }); },
    found(t, k) { foundStep(t, k); },
};
function foundStep(t, k) {
    const res = R.stepDone(S, t, k, today());
    if (!res) return null;
    saveSoon();
    A.sfxCloseCall(7);
    try { if (ctx.foot && ctx.foot.obj) ctx.foot.say(ctx.foot.obj, res.step.see, 3.2); } catch (e) { /* foot */ }
    emit("secrets:step", { trail: t, k });
    emit("stat", { id: "secretsSteps", n: 1 });
    log("step", { t, k, big: res.big });
    if (res.big) setTimeout(() => { bigFind(t).catch(e => console.error("[secrets] big", e)); }, 3400);
    return res;
}
/** The BIG FIND: what she knows now, and the big version of the choice — once per trail. */
async function bigFind(t) {
    const def = TRAILS[t], T = S.trails[t];
    if (!T || T.done || !T.bigFound) return null;
    const ids = Object.keys(BIG).filter(k => k !== "family" || inFamily());
    const i = SC.force.big != null ? ids.indexOf(SC.force.big) : await menu(`${def.emoji} ${def.name}`, def.big.line, ids.map(k => BIG[k].label), { emoji: def.emoji });
    if (i < 0 || !ids[i]) return null;             // (not now: the big choice waits in her 📱 notes)
    return bigChoose(t, ids[i]);
}
export function bigChoose(t, ch) {
    const def = TRAILS[t];
    const out = R.bigChoice(S, t, ch);
    if (!out) return null;
    saveSoon();
    if (out.prize) try { if (ctx.decor && ctx.decor.grant) ctx.decor.grant(out.prize.slot, out.prize.id); } catch (e) { /* decor */ }
    if (ch === "raid") { react("secretsBigRaid", { trusted: 2 }, ["ostrow"], "law"); phoneText("Captain Ostrow", "🚔", "The raid of the year. Your name stays out of the paper. Thank you."); }
    if (ch === "front") { S.tips.push({ key: "big:" + t, kind: "big", big: true, trail: t, day: today(), at: Date.now() }); react("secretsBigFront", { trusted: 1, wild: 1 }, ["kvetchman"], "street"); emit("secrets:tip", { key: "big:" + t, big: true, trail: t }); }
    if (ch === "family") react("secretsBigFamily", { crooked: 1, feared: 2 }, [], "street");
    if (ch === "cut") {
        wallet.add(out.coins);
        react("secretsBigCut", { crooked: 2, feared: 1 }, [], "street");
        try { if (ctx.memory && ctx.memory.remember) ctx.memory.remember("grudge", { kind: "sedan", color: "#263238" }); } catch (e) { /* memory */ }
    }
    try { if (ctx.foot && ctx.foot.obj) ctx.foot.say(ctx.foot.obj, BIG[ch].line, 3.4); } catch (e) { /* foot */ }
    emit("secrets:big", { trail: t, choice: ch });
    emit("stat", { id: "secretsBig", n: 1 });
    log("big", { t, ch, prize: !!out.prize, coins: out.coins });
    return out;
}

// ── in the house: through ci/insides' placement service (ctx.homes.onDress / doorRow) — nothing until it exists ──
const houseApi = { live, findAt, saw, choose, rec: key => S.seen[key] || null };
/** The record of what she saw behind door `id` this month (or null). */
const recAt = id => S.seen[`${id}@${month()}`] || null;
function houseHooks() {
    const H = ctx.homes;
    if (!H) return;
    try {
        if (H.addInside) H.addInside(ID, Hx => HSE.dress(HSE.fromInside(Hx), houseApi));       // (ci/insides' service, as agreed)
        else if (H.onDress) H.onDress(P => HSE.dress(P, houseApi));
    } catch (e) { console.error("[secrets] addInside", e); }
    // at their door: ONE labelled row (rule 13) — "I know what's in there" → the keeper comes to the door, their line + reason
    try {
        SC.doorRow = (home, api) => {
            const r = live() && recAt(home.key || home.id);
            if (!r || r.raided || r.told) return null;
            return { label: CHOICES.tell.label, fn: async () => { await doorTalk(home, api, r); try { if (api && api.end) api.end(); } catch (e) { /* homes */ } return true; } };
        };
        if (H.doorRow) H.doorRow(SC.doorRow);
    } catch (e) { console.error("[secrets] doorRow", e); }
}
async function doorTalk(home, api, r) {
    const key = `${r.id}@${month()}`, F = FINDS[r.kind];
    try { if (api.knock) await api.knock(); } catch (e) { /* homes */ }
    const kind = (home.cast || []).find(k => k === "dad" || k === "mom" || k === "bubbe" || k === "zeidy") || "dad";
    try { if (api.answer) api.answer(kind); } catch (e) { /* homes */ }
    const who = (home.names && home.names[kind]) || famOf(home.name);
    const res = choose(key, "tell", { door: true });
    if (!res.ok) return true;
    await menu(who, `${res.line} ${F.door.favour}`, ["🤐 Understood"], { emoji: F.emoji }).catch(() => -1);
    // the cut is offered once they know she knows (18+ for the lab)
    if (choicesFor(key, true).includes("cut")) {
        const i = await menu("Lulu", CHOICES.cut.line, ["🤝 Ask for a cut", "✖ Not now"], { emoji: "😏" }).catch(() => -1);
        if (i === 0) { const c = choose(key, "cut", { door: true }); await menu(who, c.line, ["👍"], { emoji: F.emoji }).catch(() => -1); }
    }
    return true;
}

// ── a trail that ends in an office (ci/corporate's ctx.corp.addFind): the ✋ is there while the trail is at that step;
//    whoever is in the office (the night cleaner, the staff by day) decides it — not a clock (golden rule 14) ──
function officeHook() {
    const Cp = ctx.corp;
    if (!Cp || !Cp.addFind) return;
    for (const [t, def] of Object.entries(TRAILS)) def.steps.forEach((st, k) => {
        if (st.at !== "office") return;
        Cp.addFind({ id: `secrets_${t}_${k}`, co: st.co, spot: st.spot || "file", label: st.find,
            when: () => { const T = S.trails[t]; return live() && !!T && !T.done && T.step === k && R.stepOpen(T, k, today()) === "ok"; },
            run: (rt, o) => {
                if (o && o.seen) {          // (caught at the boss's drawer: the cleaner / the staff say so; the next link hears of it)
                    placeApi.spotted(t, k);
                    try { if (rt && rt.say) rt.say("", st.guard ? st.guard.line : "Can I HELP you?"); } catch (e) { /* room */ }
                    return;
                }
                foundStep(t, k);
                try { if (rt && rt.bubble && rt.lulu) rt.bubble(st.see, rt.lulu.obj, 3.4); } catch (e) { /* room */ }
            } });
    });
}

// ── wiring ───────────────────────────────────────────────────────────────
let t5 = 0;
hook("prerender", dt => {
    if (!SWITCH.on) return;
    try {
        if (SC.raid) tickRaid(Math.min(0.1, dt || 0));
        PLC.tick(Math.min(0.1, dt || 0), placeApi);
        if ((t5 += dt || 0) > 5) { t5 = 0; checkRaids(); }
    } catch (e) { console.error("[secrets] frame", e); }
});
// (in a house: rooms run their own per-frame hook — the world's "prerender" stays out of a room)
hook("prerenderView", dt => { if (HSE.HV.cur) try { HSE.tick(Math.min(0.1, dt || 0)); } catch (e) { console.error("[secrets] house", e); } });
on("town:leave", () => { if (SC.raid) endRaid(false); PLC.drop(); });
on("title", () => { if (SC.raid) endRaid(false); });
on("mp:event", e => {
    // a friend's raid: stage the same cruiser at that door if we're in that town (no record of ours changes)
    try {
        if (!e || e.k !== "secretsraid" || !live() || SC.raid || !e.d || typeof e.d.d !== "string") return;
        const hh = ctx.homes && ctx.homes.household ? ctx.homes.household(e.d.d) : null;
        if (hh) stageRaid("friend:" + e.d.d, { id: e.d.d }, hh, true);
    } catch (err) { /* ignore */ }
});
on("boot", () => {
    try { if (ctx.law && ctx.law.addCharge) for (const c of CHARGES) ctx.law.addCharge(c); } catch (e) { /* no law */ }
    notesPin();
    favourSpot();
    try { if (ctx.foot && ctx.foot.addSpot) ctx.foot.addSpot(PLC.spot(placeApi)); } catch (e) { console.error("[secrets] trail spot", e); }
    houseHooks();
    officeHook();
});

ctx.secrets = {
    get on() { return SWITCH.on; },
    get live() { return live(); },
    findAt,
    /** Her records: { key: { id, kind, thread, sneaked, choice, told, reported, raided, … } } (copies). */
    seen: () => JSON.parse(JSON.stringify(S.seen)),
    notes: () => S.notes.map(n => Object.assign({}, n)),
    /** What she tipped the paper (roadmap 67 — scandals — builds on this): [{ key, kind, fam, day }] */
    tips: () => S.tips.map(t => Object.assign({}, t)),
    choicesFor, choose, saw,
    trails: () => JSON.parse(JSON.stringify(S.trails)),
    // ── for ci/robbery ("secrets' rings can be robbed and rob back"): what a ring holds + that it remembers her ──
    /** The rings she knows of (the finds with a stash): [{ key, door, town, kind, fam, stash, robbed, knowsHer, raided }] */
    rings: () => Object.entries(S.seen).filter(([, r]) => FINDS[r.kind] && FINDS[r.kind].stash).map(([key, r]) => ({ key, door: r.id, town: r.town, kind: r.kind, fam: r.fam,
        stash: FINDS[r.kind].stash, robbed: !!r.robbed, knowsHer: !!r.ringKnows, raided: !!r.raided })),
    /** What ring `key` holds right now: { stash, coins: [min, max] } — nothing once robbed or raided. */
    holds(key) { const r = S.seen[key]; if (!r || !FINDS[r.kind] || !FINDS[r.kind].stash) return null; return r.robbed || r.raided ? { stash: FINDS[r.kind].stash, coins: [0, 0] } : { stash: FINDS[r.kind].stash, coins: TUNE.rob.slice() }; },
    /** Another feature marks that the ring knows her (it robbed her back, she robbed it another way): → bool */
    remember(key, why = "") { const r = S.seen[key]; if (!r) return false; r.ringKnows = true; r.grudge = String(why).slice(0, 40); saveSoon(); emit("secrets:ring", { key, why }); return true; },
    debug: {
        S, SC, R, TUNE, FINDS, TRAILS, BIG,
        /** Door `id` holds `kind` this month (tests: rarity aside). thread: a trail id or null. */
        force(id, kind, thread = null) { SC.force[id] = { kind, thread, key: `${id}@${month()}` }; return SC.force[id]; },
        unforce(id) { delete SC.force[id]; return true; },
        /** She saw door `id`'s find (tests: skip the house). */
        see(id, o = {}) { const f = findAt(id); return f ? saw(id, f, o) : null; },
        raidNow(key) { const r = S.seen[key]; if (!r) return false; r.reported = true; r.raidDay = "2000-01-01"; S.lastRaid = ""; checkRaids(); return !!SC.raid || r.raided; },
        endRaid: () => endRaid(true),
        house: HSE.HV, dress: P => HSE.dress(P, houseApi), doorTalk,
        /** Trails (tests): the place of step k, put it here, find it now, the big choice. */
        PL: PLC.PL, placeOf: (t, k) => PLC.placeOf(S, t, k), found: (t, k) => foundStep(t, k), big: (t, ch) => bigChoose(t, ch),
        /** Start trail t from a find at door `id` (tests). */
        startTrail(t, id, day = "2000-01-01") { S.trails[t] = { start: `${id}@${month()}`, door: id, town: id.split(":")[0], step: 1, day, warned: false, done: false, big: null }; saveSoon(); return true; },
        reset() { Object.assign(S, R.blank()); for (const k of Object.keys(SC.force)) delete SC.force[k]; saveSoon(); return true; },
        get log() { return SC.log; },
    },
};
