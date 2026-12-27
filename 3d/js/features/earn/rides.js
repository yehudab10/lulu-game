// features/earn/rides.js — 🙋 RIDES IN TOWN (ci/earn stage 3). Now and then, while she drives in a town, someone on the
// pavement up ahead waves for a ride (a person + a small teal beacon — no pop-up, she can just drive past). Pull up
// beside them, slowly → they get in → one chip + a beacon to their door → stop there → TOWN_RIDE.pay by how quickly.
// TOWN_RIDE.perDay a real day. Driving away from a waving person (or leaving town) lets them go; nothing lost.
// On Shabbos and Yom Tov nobody asks for a ride: they walk.
import { ctx, on, emit, hook } from "../../core/ctx.js";
import { saveSoon } from "../../core/save.js";
import { models, ensureModels } from "../../models.js";
import { spawnPerson } from "../../core/people.js";
import * as H from "../../hud.js";
import { beacon, hideBeacon } from "../openworld/marks.js";
import { TOWN_RIDE as R } from "./data.js";
import { dayLedger, live, inTown, townId, busy, payBy, dist, chip, fams, payJob, thin } from "./common.js";
import { holyNow } from "../storefronts/hours.js";

const NAMES = ["Mrs. Gold", "Reb Berel", "Chaya Sara", "Mr. Kaufman", "Bubby Rose", "Yitzy", "Mrs. Blum", "Shaindy"];
const LOOKS = [
    { key: "npcWoman", colors: { Top: "#5C6BC0", Bottom: "#263238", Hair: "#3E2723" } },
    { key: "npcMan", colors: { Top: "#FFFFFF", Bottom: "#212121", Hair: "#212121" } },
    { key: "npcWoman", colors: { Top: "#8D6E63", Bottom: "#37474F", Hair: "#212121" } },
    { key: "npcMan", colors: { Top: "#90A4AE", Bottom: "#263238", Hair: "#5D4037" } },
];
const HI = ["Taxi! …you're not a taxi. Can you be one?", "Oh thank G-d, my feet. Ride?", "Are you going my way? I'll tell you my way."];
const IN = ["You drive like my grandson. That's not a compliment.", "Not so fast! …OK, a little fast.", "Turn here. No, the OTHER here."];
const OUT = ["Here! Here! You're a doll.", "Perfect. Tell your mother I said hi.", "Door to door. Like a mensch."];
const pick = a => a[Math.floor(Math.random() * a.length)];
const RD = { next: 20, who: null, ride: null, c: { el: null, text: "" } };
const L = () => dayLedger("rd");
/** Full-pay rides left today (past them people still wave — short hops, smaller tips: ci/limits). */
export const left = () => Math.max(0, R.perDay - L().n);
const driving = () => ctx.state === "playing" && !!ctx.car;

function drop() {
    if (RD.who) { RD.who.p.obj.removeFromParent(); RD.who = null; }
    hideBeacon("earn:rd");
}
/** Someone waving up ahead: at a lived-in door ahead of her car, standing out on the pavement. `anywhere` (tests): any
 *  door around her, inside the distance the hud tick keeps a waving person (R.lose) — not one it lets go at once. */
function spawn(anywhere = false) {
    const doors = ctx.homes && ctx.homes.doors ? ctx.homes.doors() : [];
    const c = ctx.car, fx = Math.sin(c.h), fz = Math.cos(c.h);
    const cands = doors.filter(d => { const dx = d.ap.x - c.pos.x, dz = d.ap.z - c.pos.z, m = Math.hypot(dx, dz); return anywhere ? m > R.pickup * 2 && m < R.lose * 0.8 : m > R.ahead[0] && m < R.ahead[1] && (dx * fx + dz * fz) / m > 0.75; });
    if (!cands.length) return false;
    const d = pick(cands), li = Math.floor(Math.random() * LOOKS.length), look = LOOKS[li];
    if (!models[look.key]) { ensureModels([look.key]).catch(() => { }); return false; }
    const n = ctx.world.road.nearest(d.ap.x, d.ap.z, c.s, {});
    const k = ctx.world.road.point(n.s, n.d * 0.62, {});         // (out on the pavement, toward the kerb)
    const p = spawnPerson(look.key, { colors: look.colors });
    p.obj.position.set(k.x, 0, k.z);
    p.obj.name = "EarnRider";
    ctx.scene.add(p.obj);
    RD.who = { p, x: k.x, z: k.z, from: d.id, name: pick(NAMES), said: false, look: li };
    return true;
}
function board() {
    const w = RD.who;
    const doors = (ctx.homes && ctx.homes.doors ? ctx.homes.doors() : []).filter(d => { const m = Math.hypot(d.ap.x - w.x, d.ap.z - w.z); return d.id !== w.from && m > R.far[0] && m < R.far[1]; });
    if (!doors.length) { drop(); return; }
    const to = pick(doors);
    RD.ride = { name: w.name, to: { x: to.ap.x, z: to.ap.z, fam: to.name }, t: 0, town: townId() };
    w.p.obj.removeFromParent(); RD.who = null;
    hideBeacon("earn:rd");
    H.toast(`🙋 ${RD.ride.name} gets in: "${pick(IN)}" To the ${fams(RD.ride.to.fam)}'.`, "", { key: "earn:rd" });
    emit("earn:job", { kind: "ride", phase: "start" });
}
function arrive() {
    const r = RD.ride;
    RD.ride = null;
    hideBeacon("earn:rd");
    const led = L(), m = thin(led.n, R.perDay), pay = Math.round(payBy(R.pay, r.t, R.quick, R.slow) * m);
    led.n++; led.coins += pay; saveSoon();
    const extra = payJob(pay, "earn:ride");
    emit("stat", { id: "earnRides", n: 1 });
    emit("earn:job", { kind: "ride", phase: "done", pay });
    H.toast(`🙋 ${pick(OUT)} +${pay} ${extra} 💰`, "gold", { key: "earn:rd", prio: 3 });
}
hook("hud", dt => {
    const ok = live() && inTown();
    // a ride in progress
    if (RD.ride) {
        if (!ok || townId() !== RD.ride.town || ctx.state === "title") { RD.ride = null; hideBeacon("earn:rd"); chip(RD.c, "ride", "🙋", null); return; }
        const def = ctx.states[ctx.state];
        if (def && def.hud && !ctx.dialogOpen) RD.ride.t += dt;
        const c = ctx.car, to = RD.ride.to, m = Math.hypot(to.x - c.pos.x, to.z - c.pos.z);
        beacon("earn:rd", to.x, to.z, "#26A69A", 1.2, 16);
        chip(RD.c, "ride", "🙋", `🙋 ${RD.ride.name} → the ${fams(to.fam)}'<small>${dist(m)}</small>`);
        if (driving() && m < R.drop && Math.abs(c.speed) < 3) arrive();
        return;
    }
    chip(RD.c, "ride", "🙋", null);
    // someone waving
    if (RD.who) {
        const w = RD.who, c = ctx.car, m = c ? Math.hypot(w.x - c.pos.x, w.z - c.pos.z) : 1e9;
        if (!ok || holyNow() || !driving() || busy() || m > R.lose) { drop(); RD.next = R.every[0]; return; }
        w.p.face(c.pos.x, c.pos.z, dt, 3);
        w.p.update(dt, { wave: true });
        beacon("earn:rd", w.x, w.z, "#26A69A", 0.7, 3.2);
        // (no bubble: the arm up + the small teal beacon are the cue — the on-foot talk budget stays for people who talk to HER)
        if (m < R.pickup && Math.abs(c.speed) < 3) board();
        return;
    }
    if (!ok || holyNow() || !driving() || busy() || (ctx.party && ctx.party.active && !(ctx.openworld && ctx.openworld.partyTowns && ctx.openworld.partyTowns()))) return;
    if (ctx.earnShifts && ctx.earnShifts.cur) return;
    RD.next -= dt;
    if (RD.next > 0) return;
    RD.next = R.every[0] + Math.random() * (R.every[1] - R.every[0]);
    if (!spawn()) RD.next = 4;          // (no door ahead on this street / the model still loading: look again in a moment)
});
on("town:leave", () => { drop(); });
// 🎭 golden rule 11 — her business, shown: whoever's near sees the person waving for HER ride (a puppet: scenery, nothing
// to earn). One kind per look (the same names + models on every screen); d.ec goes out only while she drives — which is
// when someone waves. Once they're in her car there's nothing more to show.
on("boot", () => {
    if (!ctx.mp || !ctx.mp.showMine) return;
    LOOKS.forEach((lk, i) => ctx.mp.showMine(`earn_rider${i}`, { model: lk.key, colors: lk.colors,
        source: () => (RD.who && RD.who.look === i ? [{ x: RD.who.x, z: RD.who.z, h: RD.who.p.obj.rotation.y }] : []) }));
});
on("run:start", () => { drop(); RD.ride = null; });

ctx.earnRides = { left, get waiting() { return RD.who ? { x: RD.who.x, z: RD.who.z, name: RD.who.name } : null; }, get ride() { return RD.ride ? Object.assign({}, RD.ride) : null; }, debug: { RD, spawn, board, arrive, drop, L } };
