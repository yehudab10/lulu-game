// features/careers/academy.js — 👮 THE ACADEMY'S PARKING COURSE (stage 1b, ci/careers-world; the plan §13: "the academy's
// parking course comes back with the cruiser"). The police academy is PLAYED now, not picked: at the precinct desk she
// pays the academy's fee and Sergeant Brisket BOOKS her a run on the Parking Challenge's lot on E 8th St (the role row's
// `examPlay: "course"`; desks.js asks EXAMS.course.book). Out there:
//   • the course's START box takes her for the academy (features/parking's `addRoadTest`: no 1,000 unlock, no coins,
//     even for someone who unlocked the challenge — the box says "👮 The academy course");
//   • Sergeant Brisket stands by the attendant's booth with his clipboard while her course is booked, faces her, and
//     says how it went in a bubble over his head (a person in the world, not a card);
//   • ONE bay parked without a crash (any stars; the car's self-park doesn't count) = passed: the exam is on her record
//     (S.exams.academy) and the badge is at the precinct desk (desks.js › licence — the desk's person hires her);
//     a crash = not this time, try again tomorrow (the academy's one try a real day, as before). The run ends after
//     the one bay, like the DMV's road test.
// The booking is S.tries.academyCourse = the day's key (kept by rules.js › clean: a string). Nothing here pays.
import { ctx, on, hook } from "../../core/ctx.js";
import { saveSoon } from "../../core/save.js";
import { spawnPerson } from "../../core/people.js";
import { ensureModels, models } from "../../models.js";
import * as H from "../../hud.js";
import { townCourseNow, boothPoint } from "../parking/course.js";
import { ROLES } from "./roles/index.js";
import * as R from "./rules.js";
import { S, K, now, live, EXAMS } from "./engine.js";

const KEY = "academyCourse";
export const AC = { brisket: null, said: "", stats: { booked: 0, passed: 0, failed: 0 } };
const cop = () => ROLES.cop;
/** Her course is booked for today (paid at the desk, not yet driven). */
export const booked = () => { try { return live() && !!cop() && S().tries[KEY] === R.dayKeyOf(now()) && !S().roles.cop && !S().exams.academy; } catch (e) { return false; } };

// ── the desk books it (desks.js: after the fee, instead of the picked rounds) ──
EXAMS.course = {
    pending: () => booked(),
    async book(rt, r, o) {
        const s = S();
        s.tries[KEY] = R.dayKeyOf(now());
        AC.stats.booked++;
        K.log.push({ ev: "course", role: r.id, booked: true, at: now() });
        await rt.say(`📝 ${r.examName}`, r.examLines.course, o && o.person ? { person: o.person, emoji: r.icon, color: r.color } : { emoji: "📝", color: r.color });
        try { if (ctx.parking && ctx.parking.mark) ctx.parking.mark(); } catch (e) { /* */ }
        return true;
    },
};

// ── the course's START box takes her for it ──
on("boot", () => {
    if (ctx.parking && ctx.parking.addRoadTest) ctx.parking.addRoadTest(() => (booked() ? { label: "👮 The academy course: stop in the box to start" } : null));
});

// ── one bay → passed / a crash → not this time ──
on("parking:result", e => {
    if (!e || !booked()) return;
    const s = S(), r = cop();
    if (e.ok && e.auto) { brisketSays("The CAR parked. You sat there. Park it yourself, Probie."); return; }
    delete s.tries[KEY];
    s.tries[r.exam || r.id] = R.dayKeyOf(now());
    if (e.ok) {
        s.exams[r.exam || r.id] = { at: now(), ready: now() + (r.licenceWait || 0) * 864e5 };
        AC.stats.passed++;
        K.log.push({ ev: "exam", role: r.id, right: e.stars, pass: true, at: now(), course: true });
        brisketSays(r.examLines.coursePass);
    } else {
        AC.stats.failed++;
        K.log.push({ ev: "exam", role: r.id, right: 0, pass: false, at: now(), course: true });
        brisketSays(r.examLines.courseFail);
    }
    saveSoon();
    // (like the DMV's road test: the run ends after its one bay)
    setTimeout(() => { try { if (ctx.parking && ctx.parking.active && ctx.parking.debug && ctx.parking.debug.endRun) ctx.parking.debug.endRun("left"); } catch (err) { /* */ } }, 2800);
});

// ── Sergeant Brisket by the booth, while her course is booked and she's near the lot ──
const BRISKET = { Top: "#1F2A6B", Bottom: "#1A1F3D", Hair: "#9E9E9E", Skin: "#E0AC8A" };
function brisketSays(text) {
    AC.said = text;
    const b = AC.brisket;
    try { if (b && ctx.foot && ctx.foot.say) ctx.foot.say(b.obj, text, 4); else H.toast(`👮 ${text}`, "", { key: "careers:course" }); } catch (e) { /* */ }
    try { if (b && b.act) b.act(/not|again|yourself/i.test(text) ? "facepalm" : "thanks"); } catch (e) { /* */ }
}
function drop() { if (AC.brisket) { AC.brisket.obj.removeFromParent(); AC.brisket = null; } }
let tick = 0, loading = false;
hook("hud", dt => {
    if (!AC.brisket && (tick -= dt) > 0) return;
    tick = 0.5;
    const c = (booked() || (AC.brisket && AC.said)) && ctx.town && ctx.town.active ? townCourseNow() : null;
    const me = (ctx.foot && ctx.foot.active && ctx.foot.pos) || (ctx.car && ctx.car.pos);
    if (!c || !me) { drop(); return; }
    const bp = boothPoint(c);
    const d = Math.hypot(bp.x - me.x, bp.z - me.z);
    if (d > 120) { drop(); if (!booked()) AC.said = ""; return; }
    if (!AC.brisket) {
        if (!models.npcMan) { if (!loading) { loading = true; ensureModels(["npcMan"]).catch(() => {}).finally(() => { loading = false; }); } return; }
        try {
            const p = spawnPerson("npcMan", { colors: BRISKET, role: "police" });
            p.obj.name = "SergeantBrisket";
            // (beside the attendant's booth, a step toward the lot: both men in the picture from the START box)
            p.obj.position.set(bp.x + 1.6, 0, bp.z - 0.8);
            ctx.scene.add(p.obj);
            AC.brisket = p;
        } catch (e) { AC.brisket = null; return; }
    }
    try { AC.brisket.face(me.x, me.z, dt, 3); AC.brisket.update(dt, {}); } catch (e) { /* */ }
});
on("town:leave", drop);
on("title", drop);
export const academyDebug = { AC, booked, KEY, brisketSays, drop };
