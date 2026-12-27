// features/careers/kollege/index.js — 🎓 BROOKLYN KOLLEGE OF KNOWLEDGE IS A REAL SCHOOL (roadmap 69; the owner 2026-12-14).
// The quad and its gate are features/town's; the Registrar and her one joke were storefronts' one-joke room. With this
// on (careers' data.js › SWITCH.kollege) careers TAKES that door (ctx.storefronts.claim — nothing edited there) and it
// opens on the Kollege's own hall (room.js): the Registrar at her counter (her 4:07 lines kept, one row among the
// school's), the catalogue, the lecture room. She ENROLS at the counter (tuition up front: a coin SINK), then a class
// starts when she takes her seat (klass.js) — at most PER_DAY a real day; a class she didn't pass is free again tomorrow.
// The last class of a programme = its certificate (`ctx.careers.kollege.has(id)`: what a career asks for).
// Saved in careers' own save (rules.js › school, cleaned by kollege/rules.js). Classes never pay.
import { ctx, on, emit, setState } from "../../../core/ctx.js";
import { saveSoon, wallet } from "../../../core/save.js";
import { SHOPS } from "../../storefronts/data.js";
import { holyNow } from "../../storefronts/hours.js";
import { restWord } from "../../seasons/restword.js";
import { S, now, live, addSp } from "../engine.js";
import { SWITCH } from "../data.js";
import * as KR from "./rules.js";
import { PROGRAMMES, CLASSES, L } from "./data.js";
import { ROOM_ID, HOOKS, AT } from "./room.js";
import { runClass, KL, tickRoom, tickMates } from "./klass.js";
import { gradDebug } from "./grad.js";

const NAME = "BROOKLYN KOLLEGE OF KNOWLEDGE", ROW = SHOPS[NAME] || {};
const on_ = () => live("kollege");
const school = () => S().school;
const K = { town: null, claimed: null, said: 0, visits: 0, shutSaid: 0 };
const SHUT = () => restWord("Closed for Shabbos.");
HOOKS.registrar = ROW.who || null;
const WHO = (ROW.who && ROW.who.name) || "the Registrar";
const coins = () => { try { return wallet.coins | 0; } catch (e) { return 0; } };
const held = (role, rank) => { const r = S().roles[role]; return !!r && r.rank >= rank; };

// ── the door (storefronts' landmark front: claimed while she's in a town that has the quad) ──
function enter(f) {
    const reg = ctx.interiors && ctx.interiors[ROOM_ID];
    if (!reg) return false;
    // (Shabbos / Yom Tov: shut like every shop on the avenue and every other job in careers — it was the one door that opened)
    if (holyNow()) { if (ctx.foot && ctx.foot.say && ctx.foot.obj && !(ctx.time < K.shutSaid)) { K.shutSaid = ctx.time + 3; ctx.foot.say(ctx.foot.obj, SHUT(), 2.6); } return true; }
    const dr = f.door, n = ctx.world.road.nearest(dr.x, dr.z, ctx.car.s, {});
    const ref = { id: "storefront:" + f.id, s: n.s, d: n.d, side: Math.sign(n.d) || 1 };
    K.visits++;
    // (where the quad is, for the graduation: the town only answers spot() from close by — she is AT the gate now)
    // (ci/polish4: the library's doors when the town has them — she walks out there, and the class gathers on its steps)
    try { const T = ctx.town, dr = T && T.spot ? T.spot("collegeDoor") : null, sp = dr || (T && T.spot ? T.spot("college") : null); if (sp) gradDebug.GR.quad = { door: !!dr, town: T.id, x: sp.x, z: sp.z, nx: sp.nx, nz: sp.nz, ux: sp.ux, uz: sp.uz }; } catch (e) { /* */ }
    emit("stat", { id: "footInteriors", n: 1 });
    const exit = () => { if (ctx.foot && ctx.foot.active !== undefined) setState("footRun", { resume: "interior", door: ref }); };
    return reg.enter({ exit, door: ROOM_ID, from: "foot" });
}
function claim() {
    const SF = ctx.storefronts, T = ctx.town, id = T && T.active ? T.id : null;
    if (K.claimed && (!on_() || K.town !== id)) { try { SF && SF.release && SF.release(K.claimed); } catch (e) { /* */ } K.claimed = null; }
    K.town = id;
    if (!id || !on_() || !SF || !SF.claim || !SF.fronts) return;
    const f = SF.fronts().find(x => x.landmark === "college");
    if (!f || K.claimed === f.id) return;
    SF.claim(f.id, { get label() { return holyNow() ? `🔒 BROOKLYN KOLLEGE — ${restWord("closed for Shabbos")}` : "🎓 BROOKLYN KOLLEGE"; }, get walkIn() { return holyNow() ? null : { id: ROOM_ID }; }, enter: () => { const full = SF.fronts().find(x => x.id === f.id); return enter(full && full.door ? full : f); } });
    K.claimed = f.id;
}
on("town:enter", () => setTimeout(claim, 0));
on("town:leave", () => setTimeout(claim, 0));
on("boot", () => setTimeout(claim, 0));

// ── the Registrar's counter (rule 13: the desk asks; the school's rows among her own) ──
async function registrar(rt) {
    const o = { person: rt.byId.registrar, emoji: "🎓", color: "#7A1F2B" };
    for (let n = 0; n < 8 && !rt.disposed; n++) {
        const sc = school(), tt = KR.timetable(sc);
        const open = Object.values(PROGRAMMES).filter(p => !sc.enrolled[p.id] && !sc.certs[p.id] && (!p.sw || SWITCH[p.sw]));
        const rows = [];
        if (tt.length) rows.push(["mine", L.rowMine(tt.length)]);
        if (open.length) rows.push(["enrol", L.rowEnrol]);
        rows.push(["time", (ROW.act && ROW.act.label) || L.rowTime], ["no", "Not now"]);
        const i = await rt.choose(WHO, n ? "Anything else?" : L.greet, rows.map(r => r[1]), o);
        const what = (rows[i] || ["no"])[0];
        if (what === "no") return;
        if (what === "time") { const lines = (ROW.act && ROW.act.lines) || ["4:07."]; await rt.say(WHO, lines[K.said++ % lines.length], o); continue; }
        if (what === "mine") {
            for (const r of tt) {
                const C = CLASSES[r.cls], why = KR.canAttend(sc, r.cls, now());
                await rt.say(WHO, why === "day" ? L.day : why === "tried" ? L.tried : L.next(`${C.code}, ${C.name}`, r.done + 1, r.of), o);
            }
            continue;
        }
        const j = await rt.choose(WHO, "The catalogue's on the wall. This term:", open.map(p => `${p.icon} ${p.name} · ${p.tuition} 💰`).concat(["Not now"]), o);
        const P = open[j];
        if (!P) continue;
        const k = await rt.choose(WHO, P.pitch, [`✅ Enroll · ${P.tuition} 💰`, "Not now"], o);
        if (k !== 0) continue;
        const why = KR.canEnrol(sc, P.id, coins(), held);
        if (why === "poor" || (!why && !rt.pay(P.tuition))) { await rt.say(WHO, L.poor(P.tuition), o); continue; }
        if (why) { await rt.say(WHO, why === "done" ? L.done : why === "needsCert" || why === "needsRole" ? (P.needLine || L.already) : L.already, o); continue; }
        KR.enrol(sc, P.id, now()); saveSoon();
        emit("careers:enrol", { prog: P.id });
        emit("stat", { id: "kollegeEnrolled", n: 1 });
        const C = CLASSES[P.classes[0]];
        await rt.say(WHO, L.enrolled(P.name, `${C.code}, ${C.name}`), o);
    }
}
/** The class she could sit right now (the first of her timetable that's allowed), or null. */
function classNow() {
    const sc = school();
    for (const r of KR.timetable(sc)) if (!KR.canAttend(sc, r.cls, now())) return r.cls;
    return null;
}
async function seat(rt) {
    const sc = school(), id = classNow();
    if (!id) {
        const tt = KR.timetable(sc), why = tt.length ? KR.canAttend(sc, tt[0].cls, now()) : null;
        try { rt.bubble(why === "day" ? L.day : why === "tried" ? L.tried : L.empty, rt.lulu.obj, 3); } catch (e) { /* */ }
        return;
    }
    const res = await runClass(rt, id);
    if (!res) return;
    const out = KR.record(sc, id, res.right, now());
    saveSoon();
    emit("careers:class", { cls: id, grade: out.grade, pass: out.pass });
    emit("stat", { id: "kollegeClasses", n: 1 });
    if (out.graduated) {
        emit("careers:graduated", { prog: out.graduated });
        emit("stat", { id: "kollegeGraduated", n: 1 });
        if (!rt.disposed) await rt.say(WHO, L.grad(PROGRAMMES[out.graduated].name), { person: rt.byId.registrar, emoji: "🎓", color: "#7A1F2B" });
        // (a degree that moves a career along: service points toward her next rank, once — a coin never)
        const G = PROGRAMMES[out.graduated].grant;
        if (G && S().roles[G.role]) { try { addSp(G.role, G.sp | 0); } catch (e) { console.error("[kollege] grant", e); } if (!rt.disposed && PROGRAMMES[out.graduated].gradLine) await rt.say(WHO, PROGRAMMES[out.graduated].gradLine, { person: rt.byId.registrar, emoji: "🎓", color: "#7A1F2B" }); }
        // (a degree a job asks for, and she hasn't got the job yet: where to take it — Night Law → the courthouse clerk)
        else if (G && !rt.disposed && PROGRAMMES[out.graduated].gradLineNew) await rt.say(WHO, PROGRAMMES[out.graduated].gradLineNew, { person: rt.byId.registrar, emoji: "🎓", color: "#7A1F2B" });
    }
}
HOOKS.build.push(rt => {
    rt.hot({ id: "registrar", x: AT.counter.x, z: AT.counter.z, who: "registrar", r: 1.4, label: `🎓 Talk to ${WHO}`, action: rt2 => registrar(rt2) });
    rt.hot({ id: "seat", x: AT.aisle.x, z: AT.aisle.z, r: 1.15, enabled: () => !KL.on,
        label: () => { const id = classNow(); return id ? L.seat(CLASSES[id].name) : L.seatNone; }, action: rt2 => seat(rt2) });
});
// Mrs. Adler, the supervisor, on her very small chair in the Learning Lab (the technician's desk: ../desks.js wraps her ✋
// with the job's row when that role is live; her own small talk is this)
const ADLER = ["I'm supervising. From here. This is the chair they gave me.", "The plan is eleven pages. I wrote it. I'm sorry.", "The tablet's syncing. Don't touch it. Don't look at it.", "If you're not sure, ask me. That's what the small chair is for."];
HOOKS.build.push(rt => {
    rt.person("super", "npcWoman", AT.superSeat, { name: "Mrs. Adler", colors: { Top: "#6A4C93", Bottom: "#2F2F36", Hair: "#8D6E63" }, pose: { sit: true }, faceLulu: false, collide: false, y: -0.14 });      // (the chair's seat is 0.3 m up: a very small chair)
    let said = Math.floor(Date.now() / 86400000);
    rt.hot({ id: "super", x: AT.superTalk.x, z: AT.superTalk.z, who: "super", r: 1.25, label: "🧩 Talk to Mrs. Adler",
        action: rt2 => rt2.say("Mrs. Adler", ADLER[said++ % ADLER.length], { person: rt2.byId.super, emoji: "🧩", color: "#00897B" }) });
});
HOOKS.tick.push((rt, dt) => { tickRoom(rt, dt); tickMates(rt, dt); });

export const kollege = {
    get on() { return on_(); },
    /** Has she finished programme `id` (its certificate)? */
    has: id => !!school().certs[id],
    enrolled: id => !!school().enrolled[id],
    timetable: () => KR.timetable(school()),
    classNow,
    debug: { K, KL, KR, PROGRAMMES, CLASSES, school, claim, registrar, seat, grad: gradDebug,
        /** tests: through the claimed door, as ✋ at the gate does */
        enterNow() { const SF = ctx.storefronts, f = SF && SF.fronts().find(x => x.landmark === "college"); return f ? enter(f) : false; } },
};
