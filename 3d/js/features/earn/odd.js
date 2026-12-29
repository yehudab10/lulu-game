// features/earn/odd.js — ci/earn stage 4: the little things she runs into (every number in data.js):
//   👛 LOST & FOUND   on foot in town, now and then something lost on the pavement by a house (a small glinting thing) —
//                     ✋ pick it up → the owner's door (a chip + a beacon) → LOST.pay. LOST.perDay a real day at full pay, then less (ci/limits).
//   🔧 THE CREW       a repair crew at work near her (features/repairs) → ✋ LEND A HAND → CREW.pay, once per job.
//   📸 THE PAPER      📱 💼 Jobs › the local paper wants a photo of a place in town today → snap it near there → PHOTO.pay.
//   👨‍👩‍👧 FAMILY      the family's own errands (Yossi's lunch, Fayge's circle) pay FAMILY.pay, once each a real day.
// No new button, no pop-up: ✋ spots, the objective line, the Jobs card. Never in Dina's mode; ?test needs &enable=earn.
import * as THREE from "three";
import { ctx, on, emit, hook } from "../../core/ctx.js";
import { saveSoon } from "../../core/save.js";
import * as H from "../../hud.js";
import { beacon, hideBeacon } from "../openworld/marks.js";
import { JOB_EXTRAS } from "../phone/apps.js";
import { LOST, CREW, PHOTO, FAMILY } from "./data.js";
import { dayLedger, live, inTown, townId, onFoot, busy, dist, chip, dayKey, fams, payJob, thin } from "./common.js";
import { holyNow } from "../storefronts/hours.js";
import { lendHand, HAND } from "./crewhand.js";

const pick = a => a[Math.floor(Math.random() * a.length)];
const rint = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const say = (obj, text, sec = 2.6) => { if (ctx.foot && ctx.foot.say && obj) ctx.foot.say(obj, text, sec); };
const luluObj = () => ctx.foot && ctx.foot.debug && ctx.foot.debug.F && ctx.foot.debug.F.lulu ? ctx.foot.debug.F.lulu.obj : null;
/** `free`: how many of this kind a real day pay in full; past them it pays less (thin) and `less` is said — ci/limits. */
function paid(kind, pay, why, text, free = Infinity, less = "") {
    const L = dayLedger(kind), m = thin(L.n, free, kind === "cr" ? CREW.floor : undefined);
    pay = Math.max(1, Math.round(pay * m)); if (m < 1 && less) text += ` ${less}`;
    L.n++; L.coins += pay; saveSoon();
    const extra = payJob(pay, "earn:" + why);
    emit("earn:job", { kind: why, phase: "done", pay });
    H.toast(`${text} +${pay} ${extra} 💰`, "gold", { key: "earn:" + why, prio: 3 });
}

// ── 👛 lost & found ──────────────────────────────────────────────────────
const LF = { next: 30, item: null, carry: null, mesh: null, c: { el: null, text: "" } };
const lfLeft = () => Math.max(0, LOST.perDay - dayLedger("lf").n);
function lfMesh() {
    if (LF.mesh) return LF.mesh;
    const g = new THREE.Group();
    const m = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.08, 0.18), new THREE.MeshStandardMaterial({ color: "#6D4C41", roughness: 0.5, emissive: "#3E2723", emissiveIntensity: 0.4 }));
    m.position.y = 0.05; g.add(m);
    const spark = new THREE.Mesh(new THREE.OctahedronGeometry(0.09), new THREE.MeshBasicMaterial({ color: "#FFF59D" }));
    spark.position.y = 0.32; g.add(spark);
    g.name = "EarnLost";
    return (LF.mesh = g);
}
function lfDrop() { if (LF.mesh) LF.mesh.removeFromParent(); LF.item = null; }
function lfSpawn() {
    const p = ctx.foot.pos, doors = ctx.homes && ctx.homes.doors ? ctx.homes.doors() : [];
    const near = doors.filter(d => { const m = Math.hypot(d.ap.x - p.x, d.ap.z - p.z); return m > LOST.ahead[0] && m < LOST.ahead[1]; });
    if (near.length < 2) return false;
    const at = pick(near), owner = pick(doors.filter(d => d.id !== at.id && Math.hypot(d.ap.x - at.ap.x, d.ap.z - at.ap.z) < 220) || [at]);
    if (!owner) return false;
    const n = ctx.world.road.nearest(at.ap.x, at.ap.z, ctx.car ? ctx.car.s : 0, {});
    const k = ctx.world.road.point(n.s, n.d * 0.7, {});
    LF.item = Object.assign({ x: k.x, z: k.z, owner: { x: owner.ap.x, z: owner.ap.z, fam: owner.name } }, pick(LOST.things));
    const g = lfMesh(); g.position.set(k.x, 0, k.z);
    if (ctx.scene) ctx.scene.add(g);
    return true;
}
const lfSpot = {
    r: 2.2, short: "PICK UP",
    pos() { return live() && LF.item && onFoot() && !LF.carry ? { x: LF.item.x, z: LF.item.z } : null; },
    label() { return LF.item ? `${LF.item.emoji} PICK UP THE ${LF.item.name.toUpperCase()}` : null; },
    act() {
        const it = LF.item; if (!it) return;
        LF.carry = { emoji: it.emoji, name: it.name, owner: it.owner, town: townId() };
        lfDrop();
        say(luluObj(), `Someone's ${it.name}… there's an address inside. The ${fams(it.owner.fam)}.`);
    },
};
function lfTick(dt) {
    const ok = live() && inTown();
    if (LF.carry) {
        if (!ok || townId() !== LF.carry.town) { LF.carry = null; hideBeacon("earn:lf"); chip(LF.c, "lost", "👛", null); return; }
        const o = LF.carry.owner, p = onFoot() ? ctx.foot.pos : ctx.car.pos, m = Math.hypot(o.x - p.x, o.z - p.z);
        beacon("earn:lf", o.x, o.z, "#FFCA28", 1.0, 14);
        chip(LF.c, "lost", LF.carry.emoji, `${LF.carry.emoji} The ${fams(o.fam)}' ${LF.carry.name}<small>${dist(m)}</small>`);
        if (onFoot() && m < LOST.reach) {
            const c = LF.carry; LF.carry = null; hideBeacon("earn:lf"); chip(LF.c, "lost", "👛", null);
            say(luluObj(), `"${pick(LOST.thanks)}"`, 3);
            paid("lf", rint(LOST.pay[0], LOST.pay[1]), "lost", `${c.emoji} The ${fams(o.fam)} got their ${c.name} back.`, LOST.perDay, "A small thank-you — the whole town's been losing things today.");
        }
        return;
    }
    chip(LF.c, "lost", "👛", null);
    if (LF.item) { const p = herPosOrNull(); if (!ok || !p || Math.hypot(LF.item.x - p.x, LF.item.z - p.z) > LOST.lose) { lfDrop(); } else if (LF.mesh) LF.mesh.children[1].rotation.y += dt * 3; return; }
    if (!ok || holyNow() || !onFoot() || busy()) return;       // (Shabbos: nothing to carry home, nobody to pay her for it)
    LF.next -= dt;
    if (LF.next > 0) return;
    LF.next = LOST.every[0] + Math.random() * (LOST.every[1] - LOST.every[0]);
    lfSpawn();
}
const herPosOrNull = () => (onFoot() ? ctx.foot.pos : ctx.car ? ctx.car.pos : null);

// ── 🔧 lend the crew a hand ──────────────────────────────────────────────
const CR = { helped: new Set() };
const crLeft = () => Math.max(0, CREW.perDay - dayLedger("cr").n);
function crewHere() {
    const sc = ctx.repairs && ctx.repairs.scene;
    if (!sc || !sc.crew || !sc.crew.length || !onFoot()) return null;
    const key = `${sc.kind}:${sc.key}`, rec = (ctx.repairs.list() || []).find(r => `${r.kind}:${r.key}` === key);
    if (!rec || rec.phase !== "work" || CR.helped.has(key)) return null;
    const p = ctx.foot.pos;
    for (const [, x, z, vis] of sc.crew) if (vis !== false && Math.hypot(x - p.x, z - p.z) < CREW.r) return { key, x, z };
    return null;
}
const crSpot = {
    r: CREW.r, short: "HELP",
    pos() { if (!live() || busy()) return null; const c = crewHere(); return c ? { x: c.x, z: c.z } : null; },
    label() { return `🔧 LEND A HAND — ${CREW.pay[0]}–${CREW.pay[1]} 💰`; },
    act() {
        const c = crewHere(); if (!c) return;
        const pay = n => paid("cr", n, "crew", "🔧 A hand for the crew.", CREW.perDay, "The foreman: \"You again? I already tipped you. Here's lunch money.\"");
        // (she takes a shovel and does it with them: crewhand.js. Walking off = no pay, and they'd still take her back)
        lendHand(c, ({ done, hits, who }) => {
            if (!done) { say(luluObj(), CREW.left, 2.4); return; }
            const good = hits >= CREW.clean, mid = Math.round((CREW.pay[0] + CREW.pay[1]) / 2);
            CR.helped.add(c.key);
            say(who || luluObj(), `"${pick(good ? CREW.lines : CREW.slow)}"`, 3);
            pay(good ? rint(CREW.pay[0], CREW.pay[1]) : rint(CREW.pay[0], mid));
        });
    },
};

// ── 📸 photos for the paper ──────────────────────────────────────────────
const PH = { done: new Set() };
const phLeft = () => Math.max(0, PHOTO.perDay - dayLedger("ph").n);
/** Today's photo asks: PHOTO.perDay places per town, the same all day (seeded by the date). */
function asks(town) {
    const d = dayKey(), seed = [...(d + town)].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
    const pl = PHOTO.places.slice();
    for (let i = pl.length - 1; i > 0; i--) { const j = (seed + i * 7919) % (i + 1); [pl[i], pl[j]] = [pl[j], pl[i]]; }
    return pl.slice(0, PHOTO.perDay).map(p => Object.assign({ id: `${d}:${town}:${p.spot}`, town }, p));
}
on("photo:snap", () => {
    if (!live() || !inTown() || !phLeft() || !PHOTO.paper[townId()]) return;
    const p = herPosOrNull();
    if (!p) return;
    for (const a of asks(townId())) {
        const L = dayLedger("ph"); L.ids = L.ids || [];
        if (L.ids.includes(a.id)) continue;
        const sp = ctx.town.spot(a.spot);
        if (!sp || Math.hypot(sp.x - p.x, sp.z - p.z) > PHOTO.r) continue;
        L.ids.push(a.id);
        paid("ph", rint(PHOTO.pay[0], PHOTO.pay[1]), "photo", `📰 ${PHOTO.paper[a.town] || "The paper"} bought your photo of ${a.name}.`);
        return;
    }
});
JOB_EXTRAS.push({
    id: "earn:photos",
    html() {
        if (!live() || !phLeft() || holyNow()) return "";      // (no photographs on Shabbos)
        const town = townId() || "midwood", L = dayLedger("ph"), ids = L.ids || [];
        if (!PHOTO.paper[town]) return "";                      // (no paper in this town: nobody to want one — it said "undefined wants photos")
        const open = asks(town).filter(a => !ids.includes(a.id));
        if (!open.length) return "";
        return `<div class="lp-card"><span class="lp-av">📰</span><span class="lp-tx"><b>${PHOTO.paper[town]} wants photos</b><small>${open.map(a => a.name).join(" · ")}. Stand near one and take its picture with 📸. ${PHOTO.pay[0]}–${PHOTO.pay[1]} 💰 each.</small></span></div>`;
    },
});

// ── 👨‍👩‍👧 family asks (the family's own errands pay a little, once each a real day) ──
on("stat", e => {
    const line = e && FAMILY.stats[e.id];
    if (!line || !live()) return;
    const L = dayLedger("fa"); L.ids = L.ids || [];
    if (L.n >= FAMILY.perDay || L.ids.includes(e.id)) return;
    L.ids.push(e.id);
    paid("fa", rint(FAMILY.pay[0], FAMILY.pay[1]), "family", line);
});

hook("hud", dt => { try { lfTick(dt); } catch (e) { console.error("[earn] lost", e); } });
on("boot", () => { if (ctx.foot && ctx.foot.addSpot) { ctx.foot.addSpot(lfSpot); ctx.foot.addSpot(crSpot); } });
on("town:leave", () => { lfDrop(); });
on("run:start", () => { lfDrop(); LF.carry = null; hideBeacon("earn:lf"); });

ctx.earnOdd = { lostLeft: lfLeft, crewLeft: crLeft, photoLeft: phLeft, asks, get lost() { return LF.item ? Object.assign({}, LF.item) : null; }, get carrying() { return LF.carry ? Object.assign({}, LF.carry) : null; },
    debug: { LF, CR, PH, lfSpawn, lfSpot, crSpot, HAND, crewHere, dayLedger } };
