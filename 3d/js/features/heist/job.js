// features/heist — 💰 LULU'S OWN CARTOON HEIST (optional, opt-in, every step readable).
//
//   1. CASE IT: on a visit she looks at things (bank.js): the founder, the vault, the sleeping guard (a number of the dial each), the
//      camera, the back door. Or Shmulik's payphone TIP rings (Cruise; honk = "not now").
//   2. NOW or LATER: at the vault. Later = the job is on (J.plan): she pulls up out front, gets out and walks in (or round the back at night).
//   3. THE JOB is played in the room, she's in the picture the whole time: play.js, guests.js, vault.js. No cutscene (ci/bankjob).
//   4. OUTSIDE (here): what happened in there decides the chase. Nobody knows yet (0 stars): get some distance before they count the drawer.
//      Else on foot to the car, then ctx.law.startChase with the room's stars: law's own escalation, streets' roadblocks, our stun nets
//      (gear.js). A hard crash bounces a money bag out (the take shrinks).
//   5. CLEAN ESCAPE: the take (rules.js; 1 / 2 / 3 bags = the quiet / classic / loud plan) and the warrant goes on file. CAUGHT (law:arrest):
//      jail and court with the heist charge. A second job soon finds a half empty vault and a guard who is up (playrules.js › fullOf).
import { ctx, on, hook, emit } from "../../core/ctx.js";
import { addCoins } from "../../core/driving.js";
import { store, saveSoon, shared, wallet } from "../../core/save.js";
import { glyph } from "../../input.js";
import * as H from "../../hud.js";
import { HEIST, PLANS, JOB, TUNE, BANK, CHASE } from "./data.js";
import { heatOf, traced, courtOf } from "./rules.js";
import { need, live, rand, pick, inTown, onFoot, distTo, stat, best, remember, luluSays, luluPos, inParty,
    prop, setChip, setBeacon, fmtM, sfx, burst } from "./common.js";
import { W } from "./playdata.js";
import { QUIET, CUT, PLAN_OF, fullOf } from "./playrules.js";
import { PL, K, start as playIn, finish, knowOf, dreamed } from "./play.js";
import { holy } from "../robbery/index.js";
import { pubOn, robKey, heldByOther, takePlace, holdPlace, dropPlace, endPlace } from "./public.js";

export const S = store("heist", { lastJob: 0, jobs: 0, clean: 0, busted: 0, best: 0, cased: 0, onFile: 0, fileAt: 0, recent: [] });
if (!Array.isArray(S.recent)) S.recent = [];
/** How hot the banks are about her (0–3: her bank jobs of the last days, cooling while she lies low). */
export const bankHeat = () => heatOf(S.recent);
/** What the court could still trace of her clean takes (it goes cold day by day — rules.js › traced). */
export const onFile = () => traced(S.onFile | 0, S.fileAt ? Math.abs(Date.now() - S.fileAt) / 86400000 : 0);
export const J = { plan: null, job: null, done: false, tipT: 0, tipping: false, bypass: false };

export const planById = id => PLANS.find(p => p.id === id) || PLANS[1];
/** Minutes until the next heist is allowed (0 = now). */
export function cooldownLeft() {
    if (J.bypass) return 0;
    const ms = (S.lastJob || 0) + HEIST.cooldownMin * 60000 - Date.now();
    return ms > 0 && ms <= HEIST.cooldownMin * 60000 + 6e4 ? Math.ceil(ms / 60000) : 0;      // (longer than the wait itself: the phone's clock was put back)
}
/** Why a CREW can't plan one right now ("" = it can; crew.js + missions.js). */
export function blocked() {
    if (J.done && !J.bypass) return JOB.oneRun;
    const m = cooldownLeft();
    if (m > 0) return JOB.cooldown(m);
    if (J.job) return "A job's already on!";
    return "";
}

/** Why SHE can't, alone. The world's own reasons only: a job soon after the last one is allowed, and worse (fullOf, bankHeat). */
export function soloBlocked() { return J.job ? "A job's already on!" : holy() ? W.holy : ""; }

/** The plan is set: town (null = whichever bank she reaches first), plan id, via "inside" | "tip" | "debug". */
export function setPlan(town, planId = "classic", via = "inside", { shmulik = false } = {}) {
    if (soloBlocked()) return false;
    J.plan = { town: town || null, plan: planById(planId), via, t: 0, shmulik };
    need(["heistProps", "luluPerson"]);        // the confetti blaster, the rugelach, the money bags
    S.cased++; saveSoon();
    stat("heistCased", 1);
    emit("heist:job", { phase: "plan", town: town || "", plan: J.plan.plan.id, via });
    H.banner(JOB.onBanner, 2600, { key: "heist:job", prio: 3 });
    return true;
}
export function dropPlan() { J.plan = null; setChip(null); setBeacon(null); }

// ── the arrival: she pulls up out front, stops, and gets out; the door is hers to walk to ──────────────
function bankSpot() { return inTown() ? ctx.town.spot("bank") : null; }
const hourNow = () => { try { return ctx.daytime && ctx.daytime.hourNow ? ctx.daytime.hourNow() : null; } catch (e) { return null; } };
/** After hours, and she knows the back door: she goes round (bank.js › door asks). */
export const nightIn = () => { const h = hourNow(); return !!J.plan && !inParty() && inTown() && h != null && (h >= 20 || h < 6) && !!knowOf(ctx.town.id).back; };
const planHere = () => J.plan && inTown() && (!J.plan.town || J.plan.town === ctx.town.id);
function arrivalCheck(dt) {
    const p = J.plan;
    if (!planHere() || J.job || ctx.state !== "playing" || onFoot() || inParty() || (ctx.law && ctx.law.chasing)) return;
    const sp = bankSpot(), car = ctx.car; if (!sp) return;
    if (Math.hypot(car.pos.x - sp.x, car.pos.z - sp.z) < HEIST.arriveR && car.speed < 0.8) { if (pubOn() && heldByOther(ctx.town.id, "bank")) { busyLine(); return; } p.stopT = (p.stopT || 0) + dt; if (p.stopT > 0.35) { p.stopT = -6; getOut(); } } else if ((p.stopT || 0) > 0) p.stopT = 0;
}
function getOut() { if (holy()) { luluSays(W.holy, true); return false; } return !!(ctx.foot && ctx.foot.start && (ctx.foot.start("droveOff", { line: "" }), true)); }      // (the car stays exactly where she stopped it)
let busyAt = -99;
function busyLine() {
    if (ctx.time - busyAt < 10) return;
    busyAt = ctx.time;
    H.toast("🙅 Someone's already robbing this one — come back in a few minutes.", "", { key: "heist:busy", prio: 2 });
}
/** She does it: the room is hers to play. rt = the bank she's in. */
export async function goIn(rt, { night = false } = {}) {
    if (J.job || J.asking || inParty() || soloBlocked() || !inTown()) return false;
    const town = ctx.town.id, plan = J.plan; let lease = null;
    // 🌐 in the shared world the bank is ONE robber's at a time (the relay's rob:<town>:bank claim: public.js)
    if (pubOn()) {
        if (heldByOther(town, "bank")) { busyLine(); J.plan = null; return false; }
        J.asking = true; lease = { k: robKey(town, "bank"), d: { k: "job", t: town, s: "bank" }, ok: false };
        let res = null; try { res = await takePlace(lease); } catch (e) { /* the relay is away: her own bank */ }
        J.asking = false; if (res && !res.ok) { busyLine(); J.plan = null; return false; }
        lease.ok = !!(res && res.ok); if (rt.disposed || J.job) { dropPlace(lease); return false; }
    }
    const heat = bankHeat();
    J.job = { town, plan: PLANS[0], bags: 0, lost: 0, t: 0, phase: "inside", stars: 0, maxStars: 0, door: bankSpot(), pulledT: 0, heat, full: fullOf(heat), cut: plan && plan.shmulik ? CUT : 0 };
    J.plan = null; J.lease = lease; setChip(null); setBeacon(null);
    PL.out = o => outside(o);
    if (!await playIn(rt, { town, night, heat, shmulik: !!(plan && plan.shmulik), hour: hourNow() })) { J.job = null; return false; }
    return true;
}
/** (tests, the debug hook: what pulling up does) */
export function startJob() { return !!(J.plan && bankSpot() && !J.job) && getOut(); }
/** (tests: skip the room. She's outside with `bags`, and the room gave her `stars`) */
export function skipRoom(bags = 2, stars = 3, more = {}) { if (J.job || !inTown()) return false; const heat = bankHeat(); J.job = { town: ctx.town.id, plan: PLANS[0], bags: 0, lost: 0, t: 0, phase: "inside", stars: 0, maxStars: 0, door: bankSpot(), pulledT: 0, heat, full: more.full || fullOf(heat), cut: 0 }; J.plan = null; outside(Object.assign({ bags, stars, exit: "front", calm: false, touched: true, town: ctx.town.id }, more)); return !!J.job; }
/** Every frame in the bank's room (bank.js): a job that's on starts as she walks in. */
export function roomTick(rt) { if (planHere() && !J.job && !J.asking && !inParty() && rt.ready && !rt.leaving && !rt.nightAsk) { rt.nightAsk = true; if (holy()) { J.plan = null; return; } goIn(rt, { night: !!rt.data.night }).catch(e => console.error("[heist] in", e)); } }

/** She's out of the door (or gave it back): o = play.js › finish. What happened in there decides the rest. */
function outside(o) {
    const job = J.job; if (!job || job.phase !== "inside" || !o) return;
    emit("heist:inside", Object.assign({ known: !!o.named }, o));          // (the facts, once: features/feds' file, the paper)
    if (o.tube && !o.gave) { job.lane = laneNine(job, o.tube); if (!o.bags) o.bags = 0; }
    if (o.gave || (!o.bags && !job.lane)) {
        J.job = null; if (o.touched || o.gave) { stat("heistCalledOff", 1); heatUp(); }
        emit("heist:job", { phase: o.gave ? "gaveback" : "off", town: job.town, plan: job.plan.id, why: o.gave ? "gave it back" : "changed her mind" });
        if (!o.gave) setTimeout(() => luluSays(W.out.empty, true), 600); return;
    }
    Object.assign(job, { plan: planById(PLAN_OF[Math.max(1, o.bags)]), bags: o.bags, stars0: o.stars, out: o, outT: 0, phase: o.stars ? "street" : "quiet", headT: CHASE.head + 9, from: { x: job.door ? job.door.x : 0, z: job.door ? job.door.z : 0 } });
    stat("heistJobs", 1); heatUp(); S.jobs++; S.lastJob = Date.now(); saveSoon(); J.done = true;
    emit("heist:job", { phase: "start", town: job.town, plan: job.plan.id, bags: o.bags, stars: o.stars, exit: o.exit });
    if (o.exit === "back") backStreet(job); if (o.shmulik) shmulikWaits(job);
    if (o.stars) { H.banner(JOB.go, 2600, { key: "heist:job", prio: 3 }); sfx.siren(1.2); setTimeout(() => { if (J.job === job) luluSays(pick(JOB.lulu), true); }, 1800); }
    else setTimeout(() => { if (J.job === job) luluSays(o.exit === "escort" ? W.out.escort : W.street.none, true); }, 900);
}
function heatUp() { S.recent = S.recent.filter(t => Math.abs(Date.now() - t) < CHASE.days * 86400000); S.recent.push(Date.now()); saveSoon(); }
/** 🚗 Lane nine: what she sent down the tube waits by the drive-thru, at the side of the bank. She walks up to it (or stops the car there). */
function laneNine(job, n) {
    const sp = job.door; if (!sp) return null; const x = sp.x - sp.ux * 11.5 + sp.nx * 1.6, z = sp.z - sp.uz * 11.5 + sp.nz * 1.6, objs = [];
    for (let i = 0; i < n; i++) { const b = prop("MoneyBag"); b.scale.setScalar(1.15); b.position.set(x + sp.ux * i * 0.45, 0.75, z + sp.uz * i * 0.45); ctx.scene.add(b); objs.push(b); }
    return { x, z, n, objs };
}
function dropLane(job) { if (job && job.lane) { for (const b of job.lane.objs) b.removeFromParent(); job.lane = null; } }
function laneTick(job) {
    const l = job.lane; if (!l) return false; const near = Math.hypot(luluPos().x - l.x, luluPos().z - l.z), foot = onFoot();
    if (near < (foot ? 1.7 : 5.5) && (foot || ctx.car.speed < 3)) { job.bags += l.n; job.plan = planById(PLAN_OF[Math.min(3, job.bags)]); dropLane(job); sfx.yay(); luluSays(pick(W.tube.got), true); if (foot && ctx.foot.person) ctx.foot.person.act("take"); job.outT = 0; emit("heist:step", { step: "lane", n: job.bags, town: job.town }); return false; }
    if (near > 150) { dropLane(job); if (!job.bags) { J.job = null; setChip(null); emit("heist:job", { phase: "failed", town: job.town, plan: job.plan.id, why: "left it in lane nine" }); return true; } return false; }
    setChip(W.tube.spot, `${W.tube.line(l.n)} · ${fmtM(near)}`, null, "#FFD740"); setBeacon({ x: l.x, y: 0, z: l.z, lift: 2.6 }, "#FFD740"); return true;
}
/** The back door is round the side of the building. */
function backStreet(job) { try { const sp = job.door, P = ctx.foot && ctx.foot.pos; if (P && sp) { P.x = sp.x + sp.ux * 11.5 + sp.nx * 1.4; P.z = sp.z + sp.uz * 11.5 + sp.nz * 1.4; ctx.cam.snap(); } } catch (e) { /* she's at the front then */ } }
/** Shmulik has brought her car round. */
function shmulikWaits(job) {
    try {
        const F = ctx.foot.debug.F, c = F && F.car && F.car.stub, sp = job.door; if (!c || !sp) return;
        // (double-parked in the lane that passes the door she comes out of, of course: that's Shmulik)
        const P = ctx.foot.pos, R = ctx.world.road, at = R.nearest(P.x, P.z, c.s || 0, {}), side = Math.sign(at.d) || 1, k = R.point(at.s, side * 1.75, {}); k.h += side > 0 ? 0 : Math.PI;
        c.x = k.x; c.z = k.z; c.h = k.h; if (c.obj) { c.obj.position.x = k.x; c.obj.position.z = k.z; c.obj.rotation.y = k.h; } c.s = at.s; c.d = side * 1.75;
        H.toast("🚗 Shmulik's out front, engine running", "", { key: "heist:shmulik" });
    } catch (e) { console.warn("[heist] shmulik", e); }
}

/** The chase starts, with the stars the room gave her. */
function sirens(job) {
    const stars = Math.max(1, Math.min(5, job.stars0 || 2));
    job.phase = "getaway"; if (job.plan.nitro && ctx.G) ctx.G.boost = 1;
    if (ctx.law && ctx.law.startChase) {
        ctx.law.startChase(HEIST.warrant, { heat: stars, msg: `🚨 ${"★".repeat(stars)} BANK ROBBERY!`, charges: [HEIST.warrant] });
        job.stars = job.maxStars = ctx.law.wanted || stars;
    }
}
// ── the getaway ─────────────────────────────────────────────────────────
function getawayTick(dt) {
    const job = J.job;
    if (!job || job.phase === "inside") return;
    job.t += dt;
    if (job.phase === "quiet" || job.phase === "street" || job.phase === "foot" || job.phase === "bolo") { onTheStreet(job, dt); return; }
    if (ctx.law && ctx.law.chasing) { job.stars = ctx.law.wanted; job.maxStars = Math.max(job.maxStars, job.stars); job.phase = "getaway"; }
    if (job.phase === "pulled") {
        // pulled over and NOT arrested: she talked her way out (or floored it — that's a new chase)
        if (ctx.state === "playing" && !(ctx.law && ctx.law.chasing)) { job.pulledT += dt; if (job.pulledT > 1.5) paid(job, "talked"); }
        return;
    }
    // (a getaway with no chase any more and no result — e.g. an arrest that never got going): the job's off
    if (job.phase === "getaway" && ctx.state === "playing" && !(ctx.law && ctx.law.chasing)) { job.idleT = (job.idleT || 0) + dt; if (job.idleT > 4) return failed(job, "lost"); }
    else job.idleT = 0;
    const left = job.bags - job.lost;
    setChip("💰 THE GETAWAY · lose the cops", `💰 bags ${left}/${job.bags} · ${"★".repeat(Math.max(1, job.stars || 1))}${ctx.law && ctx.law.searching ? " · 👀 they lost sight of you!" : ""}`,
        ctx.law && ctx.law.chasing ? ctx.law.searchProgress : null, "#66BB6A");
}
/** What she took out is in her hands on the street too, till she's in a car. */
let carried = [];
function carry(job) {
    const L = job && ["quiet", "street", "foot"].includes(job.phase) && onFoot() && ctx.foot.person, n = L ? job.bags - job.lost : 0;
    if (carried.length === n && (!n || carried[0].userData.on === L)) return;
    for (const b of carried) b.removeFromParent(); carried = [];
    for (let i = 0; i < n; i++) { const b = prop("MoneyBag"), arm = i < 2 && L.limbs[i ? "Arm_L" : "Arm_R"]; b.userData.on = L; if (arm) { b.position.set(0, -0.62, 0.04); arm.add(b); } else { b.position.set(0, 0.92, 0.34); L.obj.add(b); } carried.push(b); }
}
/** On foot to the car, or away before anybody has counted. */
function onTheStreet(job, dt) {
    const foot = onFoot(), driving = ctx.state === "playing" && !foot, L = ctx.law, near = Math.hypot(luluPos().x - job.from.x, luluPos().z - job.from.z), car = foot && ctx.foot.parkedCar, chased = !!(L && L.chasing);
    job.outT += dt; if (!chased && job.outT < 60 && laneTick(job)) return;
    if (chased) { job.phase = "getaway"; job.stars = job.maxStars = L.wanted || 1; return; }
    if (job.phase === "quiet") {
        setChip(foot ? `🚶‍♀️ ${W.street.car}` : `🚗 ${W.street.drive}`, `💰 ${job.bags - job.lost} ${job.bags - job.lost === 1 ? "bag" : "bags"} · ${fmtM(Math.max(0, QUIET.far - near))} to go`, Math.min(1, near / QUIET.far), "#66BB6A"); if (foot && car) setBeacon({ x: car.x, y: 0, z: car.z }, "#66BB6A");
        if (near > QUIET.far || !inTown()) return paid(job, "quiet");
        if (job.outT > QUIET.count && near < QUIET.near) {
            H.banner(W.street.counted, 3000, { key: "heist:job", prio: 3 }); if (driving && L && L.callIn) { L.callIn(HEIST.warrant, { delay: 4 }); job.phase = "bolo"; job.idleT = 0; } else { job.stars0 = 1; job.phase = "street"; job.headT = 5; }
        }
        return;
    }
    if (job.phase === "bolo") { setChip("🚗 They're looking for the car", "drive nicely, get out of sight", null, "#66BB6A"); if (L && L.reported) { job.idleT = 0; return; } job.idleT += dt; if (job.idleT > 2.5) paid(job, "quiet"); return; }
    job.headT -= dt;
    if (driving) { if (job.headT < CHASE.head || job.phase === "foot") sirens(job); else job.headT = CHASE.head; setChip(`🚗 ${W.street.carNow}`, "", null, "#66BB6A"); return; }
    if (!foot) return;
    setChip(`🏃‍♀️ ${W.street.carNow}`, car ? fmtM(distTo(car.x, car.z)) : "any car", null, "#FF5252"); if (car) setBeacon({ x: car.x, y: 0, z: car.z }, "#66BB6A");
    if (job.phase === "street" && job.headT <= 0) { if (ctx.foot.startChase && ctx.foot.startChase({ x: job.from.x, z: job.from.z }, { charges: [HEIST.warrant] })) { job.phase = "foot"; job.stars = job.maxStars = job.stars0; job.idleT = 0; } else job.headT = 1; }
    else if (job.phase === "foot") { if (ctx.foot.chasing) job.idleT = 0; else if ((job.idleT += dt) > 3) paid(job, "hid"); }
}
function take(job) {
    const base = HEIST.base[job.town] || HEIST.base.lakewood;
    const kept = 1 - HEIST.bagLost * job.lost;
    return Math.round((base * job.plan.mul * kept * (job.full || 1) + HEIST.heatBonus * Math.max(1, job.maxStars)) * (1 - (job.cut || 0)) / 5) * 5;
}
function paid(job, how) {
    if (J.job !== job) return; dropLane(job); if (!job.bags) return failed(job, "lost");
    J.job = null;
    setChip(null);
    const n = take(job);
    addCoins(n, "heist:job");
    if (ctx.law && ctx.law.addWarrant) ctx.law.addWarrant([HEIST.warrant]);
    S.clean++; S.best = Math.max(S.best || 0, n); S.onFile = onFile() + n; S.fileAt = Date.now(); saveSoon();      // (on file with the warrant — ci/crimepay)
    stat("heistJobsClean", 1); best("heistBestPay", n);
    sfx.yay();
    H.banner(JOB.paid(n, Math.max(1, job.maxStars)), 3400, { key: "heist:job", prio: 3 });
    remember("job", { town: job.town, plan: job.plan.id, pay: n, how, stars: job.maxStars });
    emit("heist:job", { phase: "escaped", town: job.town, plan: job.plan.id, pay: n, how, lost: job.lost, stars: job.maxStars });
    J.trail = how === "quiet" && job.out && (job.out.named || job.out.filmed) ? { loot: n } : null;
    endPlace(J.lease, "done");          // (🌐 everyone in town sees she pulled it off)
}
function failed(job, why) {
    if (J.job !== job) return; dropLane(job);
    J.job = null;
    setChip(null);
    if (why === "busted") { S.busted++; saveSoon(); stat("heistBusted", 1); H.banner(JOB.busted, 2600, { key: "heist:job", prio: 3 }); }
    else H.banner(JOB.failed, 2400, { key: "heist:job", prio: 2 });
    remember("job", { town: job.town, plan: job.plan.id, pay: 0, how: why });
    emit("heist:job", { phase: why === "busted" ? "busted" : "failed", town: job.town, plan: job.plan.id, why });
    if (why === "busted") endPlace(J.lease, "busted");      // (🌐 …and that she didn't)
}
on("cop:chase", e => {
    const job = J.job;
    if (!job || !e || e.active !== false || ["inside", "quiet", "street", "bolo"].includes(job.phase)) return;      // (her own chase hasn't begun)
    const r = e.result;
    if (r === "busted") { job.phase = "pulled"; job.pulledT = 0; return; }
    if (r === "arrest") return;                           // (law:arrest follows)
    if (r === "quit") return failed(job, "quit");
    // escaped · disguise (a quick change on foot) · left (she walked off with the bags) · safe · standDown · ended
    paid(job, r || "escaped");
});
on("law:arrest", () => { if (J.job) failed(J.job, "busted"); });
/** ⚖️ booked with the heist on the sheet (ci/crimepay — heist/rules.js prices it): every clean take still on file goes back
 *  × restitution + the court's fine, from her wallet as far as it goes (never into debt). → what was taken */
export function clawback(charges) {
    if (!(charges || []).some(c => c && c.startsWith("BANK HEIST"))) return 0;
    const file = onFile(), again = !!(ctx.law && ctx.law.holds && ctx.law.holds(HEIST.warrant));       // (out on bail, booked again: the fine's with the court already)
    if (again && !file) return 0;
    const want = courtOf(file) - (again ? HEIST.fine : 0);
    S.onFile = 0; saveSoon();
    const n = Math.min(want, wallet.coins | 0);
    if (n <= 0 || !wallet.spend(n)) return 0;
    try { if (ctx.law && ctx.law.escrow) ctx.law.escrow(n, [HEIST.warrant]); } catch (e) { /* no law */ }      // (held until the verdict: law/held.js)
    try { H.toast(JOB.claw(n), "red", { prio: 3, key: "heistClaw" }); } catch (e) { /* no hud */ }
    emit("heist:claw", { n, want });
    return n;
}
on("law:booked", e => clawback(e && e.charges));
on("wreck", () => { if (J.job && J.job.phase !== "inside") setTimeout(() => { if (J.job && !(ctx.law && ctx.law.chasing)) failed(J.job, "wreck"); }, 50); });
on("crash", e => {
    const job = J.job;
    if (!job || job.phase !== "getaway" || !e || (e.impact || 0) < HEIST.bagImpact || job.lost >= job.bags - 1) return;
    if (job.bagT > ctx.time) return;
    job.bagT = ctx.time + 1.2;
    job.lost++;
    const c = ctx.car.pos;
    burst(c.x, 1.4, c.z, 18, 3.5, [0.3, 0.75, 0.35], 0.35, 1.0);
    H.toast(`💰 A money bag bounced out! (${job.bags - job.lost}/${job.bags})`, "red", { key: "heist:bag" });
});

// ── the payphone tip (Cruise, on the highway, rarely) ───────────────────
function tipTick(dt) {
    const G = ctx.G;
    if (J.plan || J.job || J.done || J.tipping || !live("job") || G.mode !== "cruise" || inTown() || G.tutorial) return;
    if (ctx.state !== "playing" || (ctx.law && (ctx.law.chasing || ctx.law.reported)) || (ctx.hustle && ctx.hustle.job) || ctx.engaged("heist")) return;
    if ((G.runTime || 0) < TUNE.tip.after) return;
    J.tipT -= dt;
    if (J.tipT > 0) return;
    J.tipT = rand(TUNE.tip.every[0], TUNE.tip.every[1]);
    if (cooldownLeft() > 0 || Math.random() > TUNE.tip.chance) return;
    offerTip();
}
export function offerTip() {
    if (!ctx.phone || !ctx.phone.call || ctx.phone.busy()) return false;
    const o = JOB.tip;
    J.tipping = true;
    const call = ctx.phone.call({
        from: o.from, emoji: o.emoji, talkEmoji: o.emoji, color: o.color, lines: o.lines, ring: 6, talk: 7.5, flip: false, declinable: true,
        ringText: `📣 ${glyph("honk")} HONK = "Not now!"`, ringSub: "…or let it ring to take the tip (💰 a cartoon heist)",
        talkSub: "📣 {honk} hangs up",
        doneText: r => r === "full" ? "💰 Tip's yours — take the next exit to a bank" : r === "declined" ? "\"Suit yourself, sweetheart.\"" : "\"Rude!\"",
        onDone(r) { J.tipping = false; if (r === "full") setPlan(null, "classic", "tip"); },
    });
    if (!call) { J.tipping = false; return false; }
    emit("heist:job", { phase: "tip" });
    return true;
}

// ── HUD while a plan is pending ─────────────────────────────────────────
function planHud() {
    const p = J.plan;
    if (!p || J.job) return;
    p.t += 1 / 30;
    const sp = bankSpot();
    const name = inTown() ? (BANK[ctx.town.id] || BANK.lakewood).name : "";
    if (sp && (!p.town || p.town === ctx.town.id)) {
        const d = distTo(sp.x, sp.z);
        setChip(`💰 THE JOB · ${p.plan.emoji} ${p.plan.name}`, nightIn() ? W.chipNight(name) : onFoot() || d < 25 ? W.chip(name) : `pull up out front of ${name} · ${fmtM(d)}`, null, "#66BB6A");
        setBeacon({ x: sp.x, y: 0, z: sp.z, lift: 5.5 }, "#66BB6A");
    } else {
        setChip(`💰 THE JOB · ${p.plan.emoji} ${p.plan.name}`, inTown() ? `the bank's in ${p.town ? p.town[0].toUpperCase() + p.town.slice(1) : "town"}` : "take the next exit — Lakewood or Midwood (a bank in each)", null, "#66BB6A");
        setBeacon(null);
    }
}

hook("update", (dt, P, controlsOn) => {
    if (!controlsOn) return;
    try { arrivalCheck(dt); tipTick(dt); } catch (e) { console.error("[heist job]", e); }
});
hook("hud", dt => {
    if (ctx.paused || (ctx.state !== "playing" && ctx.state !== "footRun")) return;
    try { getawayTick(dt); planHud(); } catch (e) { console.error("[heist job hud]", e); }
    carry(J.job);
    if (J.lease) { if (J.job) holdPlace(J.lease); else if (!J.asking) { dropPlace(J.lease); J.lease = null; } }      // (🌐 the bank's hers while the job runs)
});
hook("runStart", () => { dropLane(J.job); J.trail = null; J.plan = null; J.job = null; J.done = false; J.tipT = rand(30, 60); J.tipping = false; if (K.mid) { K.mid = null; saveSoon(); setTimeout(() => luluSays(W.dream, true), 9000); } });
on("run:end", () => { if (J.job) failed(J.job, "quit"); J.plan = null; });
on("title", () => { dreamed(); J.plan = null; J.job = null; setChip(null); setBeacon(null); });
// 🕴️ over the state line with it and no chase: the federal file (features/feds) hears of it only if somebody in there could say who she was
on("feds:cross", e => { const w = J.trail; J.trail = null; if (!w || !e || (ctx.law && ctx.law.chasing)) return; try { if (ctx.feds && ctx.feds.fact) ctx.feds.fact("load", "BANK HEIST", 3, { from: e.from, to: e.to, loot: w.loot }); } catch (er) { console.error("[heist] feds", er); } });
// (she left the room some other way: warped to a friend, thrown out… the bags stay in the bank)
on("state", ({ from, to }) => { const was = PL.p; if (from === "interior" && was && J.job && J.job.phase === "inside") setTimeout(() => { const job = J.job; if (PL.p !== was || !job || job.phase !== "inside") return; finish(); J.job = null; emit("heist:job", { phase: "failed", town: job.town, plan: job.plan.id, why: "left" }); }, to === "footRun" ? 400 : 0); });
/** The street door closed behind her (bank.js). */
export function steppedOut() { if (!J.job || J.job.phase !== "inside") return; const o = finish(); if (o) outside(o); }
