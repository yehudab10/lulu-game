// ─────────────────────────────────────────────────────────────────────────
//  features/careers — 💼 BECOME ANYONE: CAREERS AND ROLES (roadmap 64, ci/careers; the owner 2026-12-07: "I want more
//  gta level style freedom… a lawyer. A clerk. A cop. A judge. A nurse…"; plan + the owner's 19 decisions, approved
//  2026-12-07: 3d/docs/next/ci-careers.md). ONE engine; a role is a data row (roles/<id>.js).
//
//  Stage 1 — GET A JOB (switch data.js › SWITCH.s1): the engine + 👮 cop (the precinct desk, the academy) + 🩺 nurse (the
//  hospital's reception, the triage licence). Apply at the desk (it ASKS) → the exam (a fee, 3 rounds, pass 2, one try
//  a real day) → hired, the uniform in her closet → ▶️ Start my shift at the desk: the uniform goes on, 2–4 calls at real
//  doors in town (a beacon + one objective chip; picked lines decide "well" / "okay" / "bad") → back to the place to
//  clock out: paid by rank inside CAREER_DAY (500 a real day, all careers), SP → ranks (the rank-up is said by the
//  desk's own person), her clothes back. Quit / fired / suspended / strikes; 📱 › 💼 Jobs › "Your work".
//    data.js · rules.js (pure) · roles/ · engine.js (save, shifts, pay, ranks) · desks.js (desk + exams) · work.js (📱)
//    scene.js (a call STAGED: the caller at the door, the props, the gestures) · uniforms.js (the cap + badge, the bag)
//  Service: ctx.careers { on, roles(), line(id), has(id), rank(id), onShift(), title(), office(), nextShift(), debug }
//  Events: careers:role { role, rank, how } · careers:shift { role, on, why } · careers:call { role, q, n }
//  Save: f.careers (one key; broken = no roles); the day's pay in earn's save (f.earn.career).
//  Never in Dina's mode; US only (abroad: paused, nothing lost); no shift starts on Shabbos / Yom Tov.
// ─────────────────────────────────────────────────────────────────────────
import { ctx, on } from "../../core/ctx.js";
import { SWITCH, CAREER_DAY } from "./data.js";
import { ROLES } from "./roles/index.js";
import * as R from "./rules.js";
import * as EN from "./engine.js";
import { exam, deskDebug } from "./desks.js";
import "./uniforms.js";
import { sceneDebug } from "./scene.js";
import { farmDebug } from "./farmwork.js";
import { clerkDebug } from "./clerkshift.js";
import { attendantDebug } from "./attendantshift.js";
import { lawDebug } from "./lawshift.js";
import { nightDebug } from "./nightcourt.js";
import { watchDebug } from "./nightwatch.js";
import { daWatchDebug } from "./dawatch.js";
import { kollege } from "./kollege/index.js";
import { sessionDebug } from "./session.js";
import { bcbaDebug } from "./bcbawork.js";
import { mafiaDebug } from "./mafia.js";
import { tractorDebug } from "./tractor.js";
import { crowsDebug } from "./crows.js";
import { marketDebug } from "./market.js";
import { guruDebug } from "./guru.js";
import { advisorDebug } from "./advisor.js";
import { reporterDebug } from "./reporter.js";
import { fleetDebug, onDuty } from "./fleet.js";
import { greetDebug } from "./greet.js";
import { colleaguesDebug } from "./colleagues.js";
import { newsboardDebug } from "./newsboard.js";
import { buyerDebug } from "./buyer.js";
import { academyDebug } from "./academy.js";
import { radarDebug } from "./radar.js";
import { bedsideDebug } from "./bedside.js";
import { familyDebug, FAMILY } from "./family.js";
import { sedanDebug } from "./sedan.js";
import { advtownDebug } from "./advtown.js";
import { bentDebug } from "./bent.js";
import { farmlandDebug } from "./farmland.js";
import "./work.js";
import "./apps.js";
import { electionDebug } from "./election.js";
import { campaignDebug } from "./campaign.js";
import { governDebug } from "./govern.js";
import { crookedDebug } from "./crooked.js";
import "./mayorwear.js";
import { debateDebug } from "./debate.js";
import { officeDebug } from "./mayoroffice.js";
import { civic } from "./civic.js";
import { pvpDebug } from "./pvp.js";
import { blocksDebug } from "./blocks.js";
import { famnetDebug } from "./famnet.js";

// ── THE SWITCHES ──
const Q = (typeof location !== "undefined" && location.search) || "";
const QP = (Q.match(/[?&]careers=([^&]*)/) || [])[1];
const force = QP === "1" || QP === "on" ? true : QP === "0" || QP === "off" ? false : null;
if (force != null) for (const k of Object.keys(SWITCH)) SWITCH[k] = force;
if (ctx.TEST && force == null) { const t = /[?&]enable=[^&]*\bcareers\b/.test(Q); for (const k of Object.keys(SWITCH)) SWITCH[k] = t; }
// (🗳️ stage 4 — the election + the mayor — on a test page only with its own word, `&enable=…careersmayor`: the Permits
//  window's "Run for mayor" row and the lawn signs stay out of every other careers test's way)
if (ctx.TEST && force == null) SWITCH.mayor = /[?&]enable=[^&]*\bcareersmayor\b/.test(Q);

// the envelope's charge has its own court lines (law: the first match wins)
on("boot", () => {
    if (ctx.law && ctx.law.addCharge) ctx.law.addCharge({ key: "BRIBERY", name: "BRIBERY", weight: 3,
        cop: ["Internal Affairs. That envelope was marked.", "Taking a \"donation\" on duty? You're under arrest."],
        lulu: ["It was for the Kugel Fund!", "I was going to give it back. Eventually."],
        defense: "My client thought it was a thank-you card. A very thick thank-you card." });
    // the family's round (roles/mafia.js): cartoon charges with their own court lines
    if (ctx.law && ctx.law.addCharge) ctx.law.addCharge({ key: "RACKETEERING", name: "RACKETEERING (CARTOON)", weight: 3,
        cop: ["Insurance? For a PICKLE SHOP? You're coming with me.", "Nice tracksuit. Turn around."],
        lulu: ["It was a courtesy visit!", "I was selling herring. Mostly herring."],
        defense: "My client is in the appetizing business. The appetizing business is very competitive." });
    if (ctx.law && ctx.law.addCharge) ctx.law.addCharge({ key: "FRAUD (A", name: "FRAUD (A LITTLE)", weight: 2,
        cop: ["The State Attorney would like a word. About pyramids.", "Essential Schmaltz™ does NOT cure everything, ma'am."],
        lulu: ["It was a TRIANGLE of OPPORTUNITY!", "I gave everyone a free bagel!"],
        defense: "My client believed in the Kvell Method™. Briefly. Like everyone." });
    if (ctx.law && ctx.law.addCharge) ctx.law.addCharge({ key: "EXTORTION", name: "EXTORTION OF A BAKERY", weight: 3,
        cop: ["You threatened the RUGELACH?", "The baker's very upset. So are the rugelach."],
        lulu: ["I said it'd be a SHAME. That's not a threat. That's an opinion.", "I didn't touch the rugelach!"],
        defense: "Your Honour, my client merely observed that the rugelach looked fragile." });
});

ctx.careers = {
    /** 🕴️ the Shpilkis family for other features (ci/robbery, ci/corporate): member/rank/talked/turf/tribute/fence/offer/took/noticed/partner — family.js. */
    family: FAMILY,
    get on() { return EN.anyLive(); },
    /** Is a stage on? (1 = cop + nurse · "farm" = the farmer) */
    stage: n => EN.live(n),
    roles: EN.roles, line: EN.line, has: EN.has, rank: EN.rank, onShift: EN.onShift, title: EN.title, office: EN.office,
    nextShift: EN.nextShift,
    /** ⚖️ Stage 5: Player law (pvp.js + plaw.js): her setting in force ("off" | "friends" | "all"). */
    playerLaw: () => pvpDebug.setting(),
    /** 🗳️ Stage 4: her town's election + her term (civic.js): { on, mayorOf(town), stage(), result(), decree(town) }. */
    civic,
    /** On a shift whose vehicle is `vtype` ("cop" | "ambulance") — the rides' impostor checks stand down (fleet.js). */
    onDuty,
    /** ⚖️ The side she works in role `id` ("da" | "defence" | "") + service points from outside (features/secrets: a case for the DA). */
    sideOf: id => EN.sideOf(id), addSp: (id, sp) => EN.addSp(id, sp),
    /** 🎓 Brooklyn Kollege: { on, has(programme), enrolled(programme), timetable() } (kollege/index.js). */
    kollege,
    /** Shifts she has left today in `id`, and the career coins paid today (of CAREER_DAY). */
    left: EN.left, paidToday: EN.paidToday, cap: CAREER_DAY,
    debug: {
        K: EN.K, S: EN.S, ROLES, R, SWITCH, ledger: EN.ledger, hire: EN.hire, quit: EN.quit, strike: EN.strike,
        start: EN.startShift, end: EN.endShift, target: EN.target, aim: EN.aim, runCall: EN.runCall, blocked: EN.blocked, env: EN.env, why: EN.why,
        pvp: pvpDebug, blocks: blocksDebug, famnet: famnetDebug,
        exam, desk: deskDebug, scene: sceneDebug, farm: farmDebug, clerk: clerkDebug, attendant: attendantDebug, law: lawDebug, night: nightDebug, watch: watchDebug, daWatch: daWatchDebug, session: sessionDebug, bcba: bcbaDebug, mafia: mafiaDebug, tractor: tractorDebug, crows: crowsDebug, market: marketDebug, guru: guruDebug, advisor: advisorDebug, reporter: reporterDebug, fleet: fleetDebug, greet: greetDebug, colleagues: colleaguesDebug, newsboard: newsboardDebug, buyer: buyerDebug, academy: academyDebug, radar: radarDebug, bedside: bedsideDebug, family: familyDebug, sedan: sedanDebug, advtown: advtownDebug, bent: bentDebug, farmland: farmlandDebug, election: electionDebug, govern: governDebug, crooked: crookedDebug, campaign: campaignDebug, debate: debateDebug, office: officeDebug, payCareer: EN.payCareer, addSp: EN.addSp,
        side: { sides: EN.sides, of: EN.sideOf, due: EN.sideDue, pick: EN.pickSide, wait: EN.sideWait, rankName: EN.rankName },
        app: { roles: EN.appRoles, shift: EN.appShift, calls: EN.appCalls, ledger: EN.appLedger },
    },
};
