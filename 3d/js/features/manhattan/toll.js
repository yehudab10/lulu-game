// features/manhattan/toll.js — THE TOLL PLAZA (both mouths, inbound only — leaving Manhattan is free, as in real life).
// She stops at a booth in an inbound lane → the collector takes the toll (a sink: garage/buy.js buyExtra, never below 0),
// the light goes green, the arm lifts, it drops behind her. No money: "No money, no Manhattan" and the arm stays down.
// Driving through a closed arm: it snaps up and stays up (crooked.js weighs what it costs her — landing 5).
import { ctx, emit } from "../../core/ctx.js";
import { MOUTH, TOLL } from "./data.js";
import { mouthAt } from "./mouth.js";
import { buyExtra } from "../garage/buy.js";
import { sayAt } from "../world/places.js";
import { ranArm } from "./crooked.js";

const P = MOUTH.plaza, RD = MOUTH.road.d;
export const TOLLS = { paid: 0, ran: 0, broke: 0, last: null, force: { shut: null } };
const pick = a => a[Math.floor(Math.random() * a.length)];
export const LINES = {
    a: { who: "Marv (toll)", paid: ["Eight. Thank you. Welcome to Manhattan. Don't look up, they'll know you're a tourist.", "Thank you kindly. The tunnel's that way. It's the only way. That's what a tunnel is.", "Eight coins, beautiful. Keep your windows up, the tunnel's got feelings."],
        broke: ["No money, no Manhattan. That's not a rule, that's a philosophy.", "Eight coins, sweetheart. I don't take IOUs. I took one in 1987. Never again."],
        ran: ["HEY! HEY!! …I'm writing that down.", "That arm's older than you! …Plate's on camera, kiddo."] },
    b: { who: "Dolores (toll)", paid: ["Eight. Thanks, hon. Manhattan's straight through. Try not to get a parking ticket. You'll get a parking ticket.", "Paid! Go on. Enjoy the yellow. Everybody asks about the yellow."],
        broke: ["Eight coins, hon. Come back when you're richer. Everybody comes back richer. Or poorer. Mostly poorer."],
        ran: ["Oh, you did NOT. Camera saw that, hon.", "I'll remember that car. I remember EVERY car."] },
};

const OVER = ["There's no price for OVER! …I'm asking my supervisor.", "Eight is for THROUGH! What are you, a pigeon?"];
let tick = 0;
/** Each frame on the lap: the booth in front of her, the arms, the lights. `copies`: mouth.js' live copies. */
export function tickToll(dt, copies, shutNow) {
    const car = ctx.car; tick++;
    for (const c of copies.values()) for (const a of c.arms) {
        a.open += Math.sign(a.want - a.open) * Math.min(Math.abs(a.want - a.open), dt * 1.6);
        a.lift.rotation.x = -a.open * 1.45;
        // (a lane she paid for stays open while she's still in it: a phone call at the booth and the arm came down on her, paid, and nobody asked again)
        if (a.want > 0 && a.closeAt && performance.now() > a.closeAt && !a.broken && !(tick - a.held <= 2)) { a.want = 0; a.closeAt = 0; a.by = null; a.asked = false; c.lights[c.arms.indexOf(a)].material.color.set("#D32F2F"); }
    }
    if (!car || (ctx.town && ctx.town.active)) return;
    const at = mouthAt(car.s);
    if (!at || at.u < P.u0 || at.u > P.arms + 12) return;
    const c = [...copies.values()].find(k => k.m.id === at.id && Math.abs(k.S + at.u * at.m.dir - car.s) < 1);
    if (!c) return;
    const off = (car.d - RD) * at.m.dir;
    const i = P.lanes.findIndex(l => Math.abs(off - l) < 1.75);
    if (i < 0) return;
    const a = c.arms[i], L = LINES[at.id], light = c.lights[i];
    const shut = shutNow();
    // (Shabbos / Yom Tov: the booths are dark, the arms are up — nobody's collecting)
    if (shut) { if (a.want < 1) a.want = 1; light.material.color.set("#424242"); return; }
    const v = Math.hypot(car.vx, car.vz);
    if (a.want === 0 && at.u > P.booths - 7 && at.u < P.arms - 0.4 && v < 1.6 && !a.asked) {
        a.asked = true;
        const r = buyExtra("toll", "manhattan", TOLL.price);
        const head = c.heads[Math.min(i, c.heads.length - 1)];
        if (!r.ok) { sayAt(pick(L.broke), head, { who: L.who }); TOLLS.broke++; setTimeout(() => { a.asked = false; }, 4000); return; }
        TOLLS.paid++; TOLLS.last = { id: at.id, how: "paid", lane: i };
        a.want = 1; a.by = "her"; a.closeAt = performance.now() + 30000; light.material.color.set("#43A047");
        sayAt(pick(L.paid), head, { who: L.who });
        emit("manhattan:toll", { id: at.id, how: "paid", price: TOLL.price });
        emit("stat", { id: "manhattanTolls", n: 1 });
    }
    if (a.want === 1 && a.by !== "npc" && at.u < P.arms + 5) a.held = tick;
    // through: the arm drops behind her
    if (a.want === 1 && a.by !== "npc" && at.u > P.arms + 5 && !a.broken) { a.closeAt = performance.now() + 1200; a.asked = false; light.material.color.set("#D32F2F"); }
    // through a CLOSED arm, at speed: it snaps up and stays up
    if (a.open < 0.3 && !a.broken && at.u > P.arms - 0.2 && at.u < P.arms + 2.5 && v > 3 && !(car.aloft && ctx.play.jump.y > 1.3)) {
        a.broken = true; a.want = 1; TOLLS.ran++; TOLLS.last = { id: at.id, how: "ran", lane: i };
        sayAt(pick(L.ran), c.heads[Math.min(i, c.heads.length - 1)], { who: L.who, cls: "angry" });
        emit("manhattan:toll", { id: at.id, how: "ran" });
        ranArm(c);
    }
    // 🛸 OVER it (features/roadster): the arm never moved. The camera did
    if (a.open < 0.3 && car.aloft && ctx.play.jump.y > 1.3 && at.u > P.arms - 0.2 && at.u < P.arms + 2.5 && !(a.overT > performance.now())) {
        a.overT = performance.now() + 20000; TOLLS.last = { id: at.id, how: "over", lane: i }; sayAt(pick(OVER), c.heads[Math.min(i, c.heads.length - 1)], { who: L.who, cls: "angry" });
        emit("manhattan:toll", { id: at.id, how: "over" }); ranArm(c, true);
    }
}
