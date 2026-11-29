// features/earn/valet.js — 🔑 WEDDING VALET at the Avenue M Ballroom (ci/earn; the coordinator's yes 2026-11-29). On the
// hall's wedding evenings (features/family › ctx.family.avigail().hall === "wedding"), a VALET podium stands by its door.
// On foot: ✋ the podium → a guest's car pulls up at the kerb → ✋ TAKE THE KEYS (ctx.foot.hopInto — no hotwire, no crime)
// → one chip + a beacon at a kerb spot around the block → stop there → VALET.pay, and she's back on her feet to walk to
// the podium for the next one. VALET.perNight a real day. Her own car stays where she left it (features/cars).
// Shown to others: the guest's car waiting at the kerb while she drives up isn't (she's on foot — d.ec is sent only from a
// car); the car she's parking is HER ride on everyone's screen already.
import * as THREE from "three";
import { ctx, on, emit, hook } from "../../core/ctx.js";
import { saveSoon } from "../../core/save.js";
import { addCoins } from "../../core/driving.js";
import { models, cloneWithColors } from "../../models.js";
import * as H from "../../hud.js";
import { beacon, hideBeacon } from "../openworld/marks.js";
import { kerbAt } from "../places/out.js";
import { VALET } from "./data.js";
import { dayLedger, live, inTown, townId, onFoot, busy, dist, chip } from "./common.js";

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
    const stand = new THREE.Mesh(new THREE.BoxGeometry(0.6, 1.1, 0.45), new THREE.MeshStandardMaterial({ color: "#1B1B1B", roughness: 0.6 }));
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
function podiumTick() {
    const want = open() ? podiumAt() : null;
    if (!want) { if (VA.podium) VA.podium.removeFromParent(); return; }
    if (!VA.podium) VA.podium = podiumMesh();
    VA.podium.position.set(want.x, 0, want.z);
    VA.podium.rotation.y = Math.atan2(want.sp.ux, want.sp.uz);
    if (!VA.podium.parent && ctx.scene) ctx.scene.add(VA.podium);
}
const near = (p, r) => { const f = onFoot() ? ctx.foot.pos : null; return f && p && Math.hypot(p.x - f.x, p.z - f.z) < r; };
const podiumSpot = {
    r: 2.6, short: "VALET",
    pos() { if (!open() || VA.job || VA.car) return null; const p = podiumAt(); return near(p, 4) ? { x: p.x, z: p.z } : null; },
    label() { return left() ? `🔑 VALET — ${VALET.pay} 💰 A CAR (${left()} TONIGHT)` : "🔑 VALET — THAT'S ALL FOR TONIGHT"; },
    act() { if (left() && !busy()) bringCar(); },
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
    addCoins(VALET.pay, "earn:valet");
    emit("stat", { id: "earnValet", n: 1 });
    emit("earn:job", { kind: "valet", phase: "done", pay: VALET.pay });
    H.toast(`🔑 ${pick(VALET.done)} +${VALET.pay} 💰`, "gold", { key: "earn:va", prio: 3 });
    // (out of the guest's car, onto the pavement: the walk back to the podium for the next one)
    if (ctx.foot && ctx.foot.start) ctx.foot.start("parked", { noIntro: true });
}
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
    if (sp && Math.hypot(sp.x - c.pos.x, sp.z - c.pos.z) > VALET.lose) { VA.job = null; hideBeacon("earn:va"); chip(VA.c, "valet", "🔑", null); H.toast("🔑 The valet captain took the keys back. Joyriding isn't valet.", "", { key: "earn:va" }); return; }
    beacon("earn:va", j.to.x, j.to.z, "#E8C766", 1.4, 14);
    chip(VA.c, "valet", "🔑", `🔑 Park the guest's car<small>${dist(m)}</small>`);
    if (m < VALET.reach && Math.abs(c.speed) < 2) parked();
});
on("run:start", () => { dropCar(); VA.job = null; hideBeacon("earn:va"); });
on("town:leave", () => { dropCar(); });

ctx.earnValet = { left, open, bringCar, takeKeys, get car() { return VA.car ? { x: VA.car.x, z: VA.car.z } : null; }, get job() { return VA.job ? Object.assign({}, VA.job) : null; }, podiumAt, debug: { VA, L, podiumSpot, keysSpot } };
