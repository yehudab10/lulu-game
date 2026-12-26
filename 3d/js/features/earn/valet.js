// features/earn/valet.js — 🔑 WEDDING VALET at the Avenue M Ballroom (ci/earn; the coordinator's yes 2026-11-29). On the
// hall's wedding evenings (features/family › ctx.family.avigail().hall === "wedding"), a VALET podium stands by its door.
// On foot: ✋ the podium → a guest's car pulls up at the kerb → ✋ TAKE THE KEYS (ctx.foot.hopInto — no hotwire, no crime)
// → one chip + a beacon at a kerb spot around the block → stop there → VALET.pay, and she's back on her feet to walk to
// the podium for the next one. VALET.perNight a real day. Her own car stays where she left it (features/cars).
// Shown to others: the guest's car waiting at the kerb while she drives up isn't (she's on foot — d.ec is sent only from a
// car); the car she's parking is HER ride on everyone's screen already.
import { seeThrough } from "../../core/seethrough.js";
import * as THREE from "three";
import { ctx, on, emit, hook } from "../../core/ctx.js";
import { saveSoon } from "../../core/save.js";
import { models, cloneWithColors } from "../../models.js";
import * as H from "../../hud.js";
import { beacon, hideBeacon } from "../openworld/marks.js";
import { kerbAt } from "../places/out.js";
import { VALET } from "./data.js";
import { dayLedger, live, inTown, townId, onFoot, busy, dist, chip, payJob } from "./common.js";
import { solidProps, along } from "../town/props.js";

const PAINT = ["#37474F", "#ECEFF1", "#1A237E", "#4A148C", "#B71C1C", "#212121", "#C0A060"];
const pick = a => a[Math.floor(Math.random() * a.length)];
const VA = { podium: null, car: null, job: null, c: { el: null, text: "" } };
const L = () => dayLedger("va");
/** Cars left tonight. */
export const left = () => Math.max(0, VALET.perNight - L().n);
const hallSpot = () => (inTown() && townId() === "midwood" && ctx.town.spot ? ctx.town.spot("simchaHall") : null);
export const open = () => !!(live() && hallSpot() && ctx.family && ctx.family.avigail && ctx.family.avigail().hall === "wedding");
const podiumAt = () => { const sp = hallSpot(); return sp && sp.ux != null ? { x: sp.x - sp.ux * 3.2 + (sp.nx || 0) * 0.8, z: sp.z - sp.uz * 3.2 + (sp.nz || 0) * 0.8, sp } : null; };

// ── the podium (a small stand + a VALET sign, both ways along the pavement) — only on the wedding evenings ──
function podiumMesh() {
    const g = new THREE.Group(); g.name = "EarnValetPodium";
    const stand = new THREE.Mesh(new THREE.BoxGeometry(0.6, 1.1, 0.45), seeThrough(new THREE.MeshStandardMaterial({ color: "#1B1B1B", roughness: 0.6 }), { all: true }));      // (cut away between the lens and her: on a phone held upright she was a black box)
    stand.position.y = 0.55; g.add(stand);
    const cv = document.createElement("canvas"); cv.width = 256; cv.height = 96;
    const x = cv.getContext("2d");
    x.fillStyle = "#1B1B1B"; x.fillRect(0, 0, 256, 96); x.strokeStyle = "#E8C766"; x.lineWidth = 6; x.strokeRect(4, 4, 248, 88);
    x.fillStyle = "#E8C766"; x.textAlign = "center"; x.textBaseline = "middle"; x.font = "bold 46px system-ui, sans-serif"; x.fillText("VALET", 128, 50);
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace;
    const m = new THREE.MeshBasicMaterial({ map: t, toneMapped: false }), geo = new THREE.PlaneGeometry(0.8, 0.3);
    for (const ry of [0, Math.PI]) { const s = new THREE.Mesh(geo, m); s.position.set(0, 1.45, ry ? -0.02 : 0.02); s.rotation.y = ry; g.add(s); }
    return g;
}
const solid = solidProps();      // (she stood in the middle of it, the sign through her head)
function podiumTick() {
    const want = open() ? podiumAt() : null;
    if (!want) { solid.clear(); if (VA.podium) VA.podium.removeFromParent(); return; }
    if (!VA.podium) VA.podium = podiumMesh();
    VA.podium.position.set(want.x, 0, want.z);
    VA.podium.rotation.y = Math.atan2(want.sp.ux, want.sp.uz);
    if (!VA.podium.parent && ctx.scene) ctx.scene.add(VA.podium);
    { const r = VA.podium.rotation.y; solid.set(`${want.x.toFixed(1)}:${want.z.toFixed(1)}`, along(want.x, want.z, Math.cos(r), -Math.sin(r), 0.8, 0.26)); }
}
const near = (p, r) => { const f = onFoot() ? ctx.foot.pos : null; return f && p && Math.hypot(p.x - f.x, p.z - f.z) < r; };
const podiumSpot = {
    r: 2.6, short: "VALET",
    pos() { if (!open() || VA.job || VA.car) return null; const p = podiumAt(); return near(p, 4) ? { x: p.x, z: p.z } : null; },
    label() { return left() && !bannedLine() ? `🔑 VALET — ${VALET.pay} 💰 A CAR (${left()} TONIGHT)` : "🔑 VALET — ASK THE CAPTAIN"; },
    // (ci/freedom: the captain at the podium says why — a ban she earned, or tonight's cars all parked — never a sign alone)
    act() {
        const no = bannedLine() || (!left() ? VALET.full : "");
        if (no) { const p = podiumAt(); if (p && ctx.foot && ctx.foot.say) ctx.foot.say(new THREE.Vector3(p.x, 0.2, p.z), no, 3); return; }
        if (!busy()) bringCar();
    },
};
const keysSpot = {
    r: 3.2, short: "KEYS",
    pos() { return VA.car && onFoot() && near(VA.car, 5) ? { x: VA.car.x, z: VA.car.z } : null; },
    label() { return "🔑 TAKE THE KEYS — PARK IT"; },
    act() { takeKeys(); },
};
on("boot", () => { if (ctx.foot && ctx.foot.addSpot) { ctx.foot.addSpot(podiumSpot); ctx.foot.addSpot(keysSpot); } });

/** A guest's car pulls up at the kerb in front of the hall. */
export function bringCar() {
    if (!open() || VA.car || VA.job || !left() || !models.sedan) return false;
    const sp = hallSpot(), kb = kerbAt(sp, 0);
    const colors = { Paint: pick(PAINT) };
    const obj = cloneWithColors(models.sedan, colors);
    obj.position.set(kb.x, 0, kb.z); obj.rotation.y = kb.h; obj.name = "EarnValetCar";
    ctx.scene.add(obj);
    VA.car = { obj, x: kb.x, z: kb.z, h: kb.h, colors };
    if (ctx.foot && ctx.foot.say) ctx.foot.say(obj, pick(VALET.hand), 3);
    return true;
}
function dropCar() { if (VA.car) { VA.car.obj.removeFromParent(); VA.car = null; } }
/** She takes the keys: into the guest's car (her own stays put), the spot around the block. */
export function takeKeys() {
    const c = VA.car;
    if (!c || !ctx.foot || !ctx.foot.hopInto) return false;
    const sp = hallSpot();
    const side = Math.random() < 0.5 ? -1 : 1, along = VALET.around[0] + Math.random() * (VALET.around[1] - VALET.around[0]);
    const to = kerbAt(sp, side * along);
    VA.job = { to: { x: to.x, z: to.z }, town: townId(), car: c.colors };
    ctx.foot.hopInto({ vtype: "car", key: "sedan", colors: c.colors, x: c.x, z: c.z, h: c.h, how: "valet" }, { before() { dropCar(); } });
    emit("earn:job", { kind: "valet", phase: "start" });
    return true;
}
function parked() {
    const led = L();
    led.n++; led.coins += VALET.pay; saveSoon();
    VA.job = null;
    hideBeacon("earn:va"); chip(VA.c, "valet", "🔑", null);
    const extra = payJob(VALET.pay, "earn:valet");
    emit("stat", { id: "earnValet", n: 1 });
    emit("earn:job", { kind: "valet", phase: "done", pay: VALET.pay });
    H.toast(`🔑 ${pick(VALET.done)} +${VALET.pay} ${extra} 💰`, "gold", { key: "earn:va", prio: 3 });
    // (out of the guest's car, onto the pavement: the walk back to the podium for the next one)
    if (ctx.foot && ctx.foot.start) ctx.foot.start("parked", { noIntro: true });
}
/** ci/freedom (golden rule 14): she drove the guest's car off. Nobody takes it back by magic — she's still driving it; the
 *  captain phones her, then the police (law's call-in: GRAND THEFT AUTO — a cruiser looks for the car she's in), no pay, and
 *  the podium won't hand her keys again tonight (he says so at the podium). */
function stolen() {
    VA.job = null; VA.banned = Date.now();
    hideBeacon("earn:va"); chip(VA.c, "valet", "🔑", null);
    try { if (ctx.phone && ctx.phone.text) ctx.phone.text({ from: VALET.captain, emoji: "🔑", color: "#8D6E63", msg: pick(VALET.stolen), dur: 4.4 }); } catch (e) { /* no phone */ }
    try { if (ctx.law && ctx.law.callIn) ctx.law.callIn(VALET.charge, { msg: "📞 The valet captain reported a guest's car stolen" }); } catch (e) { /* no law */ }
    try { if (ctx.react && ctx.react.did) ctx.react.did("valetcar", { crooked: 2 }, [], "trade"); } catch (e) { /* */ }
    emit("stat", { id: "earnValetStolen", n: 1 });
    emit("earn:job", { kind: "valet", phase: "stolen" });
}
/** The night she drove off with a guest's car: no keys from this podium till tomorrow's night (a real 12 h). → his line | "" */
export const bannedLine = () => (VA.banned && Date.now() - VA.banned < 12 * 3600e3 ? VALET.banned : "");
let podT = 0;
hook("hud", dt => {
    if ((podT -= dt) <= 0) { podT = 1; podiumTick(); }
    const j = VA.job;
    if (VA.car && (!open() || !hallSpot())) dropCar();
    if (!j) { chip(VA.c, "valet", "🔑", null); return; }
    const c = ctx.car;
    if (!live() || townId() !== j.town || ctx.state === "title" || busy()) { VA.job = null; hideBeacon("earn:va"); chip(VA.c, "valet", "🔑", null); return; }
    if (ctx.state !== "playing" || !c) return;
    const m = Math.hypot(j.to.x - c.pos.x, j.to.z - c.pos.z), sp = hallSpot();
    if (sp && Math.hypot(sp.x - c.pos.x, sp.z - c.pos.z) > VALET.lose) { stolen(); return; }
    beacon("earn:va", j.to.x, j.to.z, "#E8C766", 1.4, 14);
    chip(VA.c, "valet", "🔑", `🔑 Park the guest's car<small>${dist(m)}</small>`);
    if (m < VALET.reach && Math.abs(c.speed) < 2) parked();
});
on("run:start", () => { dropCar(); VA.job = null; hideBeacon("earn:va"); });
on("town:leave", () => { dropCar(); });

ctx.earnValet = { left, open, bringCar, takeKeys, bannedLine, get car() { return VA.car ? { x: VA.car.x, z: VA.car.z } : null; }, get job() { return VA.job ? Object.assign({}, VA.job) : null; }, podiumAt, debug: { VA, L, podiumSpot, keysSpot, stolen } };
