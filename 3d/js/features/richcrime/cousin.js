// features/richcrime/cousin.js — 🎓 COUSIN DUDI, 23, WANTS TO GO TO KOLLEGE (roadmap 94 b). He stands in the Kollege's hall with a bag. They want a test and
// an activity. The honest road: she sits down with him (five questions a day, and which way of saying it makes it stick), and it turns out he does have an
// activity: 214 pigeons, by name. The other road is Mr. Feifer's: a gentleman of 44 sits the test, a photograph of him rowing a bedsheet (studio.js), and
// at the dean's table a chair, a wing or a building with a name on it (drawn by features/power's plaque engine).
//   THE DEAN: three questions, and she sits next to him. In, or "not this time" (he may always come again).
//   A TERM later he is wonderful (Assistant Professor of Birds; he comes to court for her once) or he has flooded the library. By the back door somebody
//   may look at the picture first: the paper, the dean with a magnifying glass, the truth (he sits the test himself) or a judge.
import * as THREE from "three";
import { ctx, emit } from "../../core/ctx.js";
import { spawnPerson } from "../../core/people.js";
import { dissolve } from "../../core/transition.js";
import { HOOKS, AT, ROOM_ID } from "../careers/kollege/room.js";
import { WITNESSES, EVENT_HOOKS } from "../law/court.js";
import { tone } from "../interiors/fx.js";
import { sign } from "../wallst/kit.js";
import { PLACES } from "../power/data.js";
import { S, live, holy, saveSoon, wallet, pick, roll, letter, story, warrant, did, owe, herName, note, onDay } from "./state.js";
import { DUDI as T, DUDI_L as L, DEAN, DUDI_END as END, STUDIO, FEIFER as F, SWITCH } from "./data.js";
import * as R from "./rules.js";
import { ROWS, street, STORE } from "./office.js";
import { step } from "./island.js";
import { ROOM as RIVER, LOOK, drawPhoto } from "./studio.js";

export const C = () => S.cousin || (S.cousin = { stage: "new", know: 0, sat: 0, act: "", clues: 0, pick: null, gift: -1, name: "", tries: 0, wait: 0, tired: -1, since: 0, day: 0 });
const on_ = () => live() && SWITCH.cousin;
const O = rt => ({ emoji: L.emoji, color: L.color, person: rt.byId.rcDudi }), DO = rt => ({ emoji: DEAN.emoji, color: DEAN.color, person: rt.byId.rcDean, framed: true });
export const G = { err: null, scene: null };
const fail = (w, e) => { G.err = w + ": " + String((e && e.stack) || e).slice(0, 400); console.error("[richcrime] " + w, e); };

// ── in the Kollege's hall ──
const SPOT = { x: -0.15, z: -3.55, ry: 2.5 }, BENCH = { x: 1.5, z: -1.6, ry: 0 };
HOOKS.build.push(rt => {
    if (!on_() || holy()) return; const c = C(), end = c.stage === "wonder" || c.stage === "cart", sits = c.stage === "in", at = sits ? BENCH : SPOT;
    if (c.stage === "home") return; const p = rt.person("rcDudi", "npcMan", at, { name: L.name, colors: LOOK, collide: false, y: sits ? 0.02 : 0, pose: sits ? { sit: true } : {}, faceLulu: !sits });
    rt.hot({ id: "rcDudi", x: at.x + (sits ? -0.2 : -0.75), z: at.z + (sits ? 0 : 0.55), r: 1.25, who: "rcDudi", label: `💬 ${L.name}`, action: r => talk(r).catch(e => fail("talk", e)) });
    if (c.stage === "new" || c.stage === "apply") rt.timers.push({ once: true, t: 1.4, gate: false, fn: () => { if (!rt.disposed && !rt.busy) { p.p.act("wave"); rt.bubble(pick(L.hi), p.p.obj, 3.4); } } });
    if (c.stage === "found") dean(rt, true); if (c.gift >= 0 && c.name) plaque(rt, c); if (c.pick && /in|wonder/.test(c.stage)) { const q = sign(rt, 0.72, 0.6, 5.97, 2.05, 0.55, -Math.PI / 2, (g, w, h) => drawPhoto(g, w, h, c.pick), false, 384); q.mesh.name = "TheRowing"; }
    if (end && c.stage === "wonder") import("../pets/companion.js").then(m => { if (rt.disposed) return; const b = new m.Companion({ sp: "pigeon", look: "" }, {}); b.group.scale.setScalar(b.animal.scale * 1.1); rt.add(b.group); b.group.position.set(at.x + 0.17, 1.39, at.z); b.group.rotation.y = at.ry; b.animal.set("idle"); rt.data.gershon = b; }).catch(() => { /* he's on the roof */ });
});
HOOKS.tick.push((rt, dt) => { const b = rt.data.gershon; if (b) b.animal.update(dt); });
/** The dean at the table in front of the board. */
function dean(rt, waits = false) {
    if (!rt.byId.rcDean) rt.person("rcDean", "npcMan", { x: AT.tableMate.x, z: AT.tableMate.z, ry: Math.PI }, { name: DEAN.name, colors: { Top: "#4E342E", Bottom: "#37302C", Hair: "#D7D2CA" }, faceLulu: false, collide: false, y: 0.06, pose: { sit: true } });
    if (waits) rt.hot({ id: "rcDean", x: AT.tableHer.x, z: AT.tableHer.z, r: 1.4, who: "rcDean", label: `💬 ${DEAN.name}`, enabled: () => C().stage === "found" && !G.scene, action: r => hem(r).catch(e => fail("hem", e)) });
}
/** Whose name is on it: features/power's own bronze. */
function plaque(rt, c) { try { const paint = ctx.power && ctx.power.plaques && ctx.power.plaques.paint, P = Object.assign({}, PLACES[0], { id: "rc:kollege", room: T.gifts[c.gift][0].replace(/^A /, "This "), of: "Brooklyn Kollege", by: "the dean's office", kind: "wing" }); if (!paint) return; const q = sign(rt, 1.0, 0.69, 5.97, 2.05, -2.12, -Math.PI / 2, (g, w) => paint(g, P, c.name, w), false, 512); q.mesh.name = "TheGift"; rt.data.rcGift = q.mesh; } catch (e) { fail("plaque", e); } }

async function talk(rt) {
    const c = C(), o = O(rt), p = rt.byId.rcDudi.p, days = c.wait - S.played;
    if (c.stage === "in") return rt.say(L.name, pick(L.atWork), o); if (c.stage === "wonder") { p.act("bow"); return rt.say(L.name, pick(L.wonder), o); } if (c.stage === "cart") return rt.say(L.name, pick(L.cart), o); if (c.stage === "found") return rt.say(L.name, "The dean's over there with a magnifying glass. I waved. He didn't wave.", o);
    if (c.stage === "new") { c.stage = "apply"; saveSoon(); p.act("hug"); await rt.say(L.name, L.first, o); emit("richcrime:cousin", { phase: "met" }); emit("stat", { id: "metDudi", n: 1 }); }
    for (let g = 0; g < 6 && !rt.disposed; g++) {
        const rows = []; if (!c.sat && c.know < 5) rows.push([L.rows.study, () => study(rt)]); if (!c.act) rows.push([L.rows.act, () => birds(rt)]); if (!c.sat || !c.act) rows.push([L.rows.feifer, async () => { p.act("shrug"); await rt.say(L.name, c.told ? L.feiferDone : L.feifer, o); c.told = 1; return true; }]);
        rows.push([L.rows.dean, async () => { if (days > 0) { await rt.say(L.name, L.waits(days), o); return true; } if (!c.act || (!c.sat && !c.know)) { p.act("flop"); await rt.say(L.name, L.notReady, o); return true; } p.act("panic"); await rt.say(L.name, L.dean, o); await interview(rt); return false; }], [L.rows.no, null]);
        const i = await rt.choose(L.name, c.sat && c.act ? (c.act === "birds" ? L.haveAct : L.haveBoat) : g ? "What else? I'm on a ROLL." : "What do we do first? I say lunch.", rows.map(r => r[0]), o), f = i >= 0 ? rows[i][1] : null; if (!f || rt.disposed || !(await f())) return;
    }
}
/** Five questions: he has an answer; what makes the right one stick is a silly way of saying it. */
async function study(rt) {
    const c = C(), o = O(rt), p = rt.byId.rcDudi.p; if (S.played < c.tired) { p.act("hide"); await rt.say(L.name, L.tired, o); return true; } await rt.say(L.name, L.studyHi, o);
    const Q = L.quiz.map((q, i) => i).sort((a, b) => R.h01(S.played + ":" + c.tries + ":" + a) - R.h01(S.played + ":" + c.tries + ":" + b)).slice(0, T.ask); let n = 0;
    for (const k of Q) { const q = L.quiz[k]; p.act("sniff"); const i = await rt.choose(L.name, q.q, q.a, o); if (rt.disposed) return false; const ok = i === q.right; if (ok) n++; tone(ok ? 660 : 220, 0.12, "triangle", 0.09, ok ? 990 : 160); p.act(ok ? "hop" : "write"); await rt.say(L.name, ok ? q.ok : q.bad, o); if (rt.disposed) return false; }
    c.know = Math.max(c.know, n); c.tired = S.played + T.tired; saveSoon(); if (n >= 4) { rt.burst({ x: rt.byId.rcDudi.p.obj.position.x, y: 1.7, z: rt.byId.rcDudi.p.obj.position.z }); p.act("cheer"); } note("study", { n }); emit("richcrime:cousin", { phase: "studied", n }); await rt.say(L.name, L.studied(n, c.know), o); return true;
}
async function birds(rt) {
    const c = C(), o = O(rt), p = rt.byId.rcDudi.p; p.act("shrug"); await rt.say(L.name, L.act, o); const i = await rt.choose(L.name, "That's not an activity, is it.", L.actOpts, o); if (i !== 0) { await rt.say(L.name, L.birdsNot, o); return true; }
    p.act("show"); await rt.say(L.name, L.birds, o); c.act = "birds"; c.clues = 0; saveSoon(); p.act("write"); await rt.say(L.name, L.birdsYes, o); note("birds", {}); emit("richcrime:cousin", { phase: "birds" }); return true;
}

// ── Mr. Feifer's part ──
ROWS.push(rt => { const c = S.cousin; if (!on_() || !c || c.stage !== "apply" || (c.sat && c.act)) return []; return [{ label: STUDIO.rows.menu, run: feifer }]; });
async function feifer(rt, o) {
    const c = C(), p = rt.byId.feifer.p; await rt.say(F.name, STUDIO.pitch, o); const rows = []; if (!c.sat) rows.push([STUDIO.rows.sit(T.sitter), "sit"]); if (!c.act) rows.push([STUDIO.rows.pic(T.photo), "pic"]); rows.push([STUDIO.rows.no, ""]);
    const i = await rt.choose(F.name, STUDIO.ask, rows.map(r => r[0]), o), w = i >= 0 ? rows[i][1] : ""; if (!w) return true; if (!wallet.spend(w === "sit" ? T.sitter : T.photo)) { p.act("shrug"); await rt.say(F.name, F.broke, o); return true; }
    did("cousin", { crooked: 1 }, [], "trade"); if (w === "sit") { c.sat = 1; saveSoon(); p.act("give"); note("sat", {}); emit("richcrime:cousin", { phase: "sat" }); emit("richcrime:papers", { what: "test" }); await rt.say(F.name, STUDIO.sat, o); return true; }
    p.act("open"); await rt.say(F.name, STUDIO.pic, o); const f = STORE.f, back = () => street(f); rt.opts.exit = () => step(RIVER, { exit: back, from: "office" }, back); rt.leave(); return false;
}

// ── 🎓 the dean's table ──
const _e = new THREE.Vector3(), _l = new THREE.Vector3(), HER = { x: -1.22, z: 3.42 }, HIM = { x: -2.58, z: 3.42 };
function lens(rt, who) { const c = rt.set.camera, up = innerHeight > innerWidth, t = (rt.t || 0) * 0.2, near = who === "dudi" ? 1 : 0; if (near) { _e.set(up ? -2.5 : -3.05, up ? 1.75 : 1.62, up ? 5.72 : 5.25); _l.set(up ? -2.5 : -2.1, up ? 0.92 : 0.92, 3.3); } else { _e.set(-1.9 + Math.sin(t) * 0.06, up ? 1.95 : 1.85, up ? 1.75 : 1.65); _l.set(-1.9, up ? 0.5 : 0.8, 4.9); } c.position.copy(_e); c.lookAt(_l); const f = up ? 58 : 42; if (Math.abs(c.fov - f) > 0.05) { c.fov = f; c.updateProjectionMatrix(); } return true; }
/** The two of them in front of him (a soft cut); undo() puts the hall back. */
async function table(rt) {
    const d = rt.byId.rcDudi, L0 = rt.lulu.obj, was = d ? { x: d.p.obj.position.x, z: d.p.obj.position.z, y: d.p.obj.position.y, ry: d.p.obj.rotation.y, pose: d.pose, face: d.faceLulu } : null; const st = G.scene = { who: "dean", rt };
    await new Promise(r => dissolve(() => { dean(rt); if (d) { d.p.obj.position.set(HIM.x, 0, HIM.z); d.p.obj.rotation.y = 0.2; d.pose = {}; d.faceLulu = false; d.home = { x: HIM.x, z: HIM.z, ry: 0.2 }; } L0.position.set(HER.x, 0, HER.z); L0.rotation.y = -0.2; rt.camFn = (r2) => (G.scene ? lens(r2, G.scene.who) : false); r(); }));
    return () => { G.scene = null; if (rt.disposed) return; dissolve(() => { rt.camFn = null; if (d && was) { d.p.obj.position.set(was.x, was.y, was.z); d.p.obj.rotation.y = was.ry; d.pose = was.pose; d.faceLulu = was.face; d.home = { x: was.x, z: was.z, ry: was.ry }; } if (C().stage !== "found" && rt.byId.rcDean) { rt.byId.rcDean.p.obj.visible = false; } L0.position.set(-0.55, 0, 2.95); }); };
}
export async function interview(rt) {
    const c = C(), undo = await table(rt), dd = rt.byId.rcDudi, dn = rt.byId.rcDean, me = rt.lulu, st = G.scene; dn.p.obj.visible = true; let said = 0; rt.lock = true;
    const D = async (t, g) => { st.who = "dean"; if (g) dn.p.act(g); await rt.say(DEAN.name, t, DO(rt)); }, B = async (t, g) => { st.who = "dudi"; if (g) dd.p.act(g); await rt.say(L.name, t, Object.assign(O(rt), { framed: true })); }, ask = async (q, rows) => { st.who = "dean"; return rt.choose(DEAN.name, q, rows, DO(rt)); };
    try {
        await D(DEAN.hi[c.tries % DEAN.hi.length], "open");
        // the test
        let i = await ask(c.sat ? DEAN.test.sat : DEAN.test.know(c.know), DEAN.testOpts), knows = c.know >= 3; if (rt.disposed) return; if (i === 1) { me.act("swing"); await B(DEAN.testSay.kick, "flinch"); said += knows ? 0 : 1; } else if (i === 2) { me.act("point"); await D(DEAN.testSay.her, "write"); said -= 1; } else { await B(knows ? DEAN.testSay.know : DEAN.testSay.dont, knows ? "dance" : "shrug"); said += knows ? 1 : -1; }
        // the activity
        if (c.act === "birds") { await D(DEAN.birds, "look"); await B(DEAN.birdsSay, "point"); await D(DEAN.birdsDean, "wipe"); said += 1; }
        else { i = await ask(DEAN.pic, DEAN.picOpts); if (rt.disposed) return; me.act(["nod", "shrug", "point"][Math.max(0, i)]); if (i === 0 || i < 0) { await B(DEAN.picSay[0], "gab"); said -= 1; } else await D(DEAN.picSay[i], "look"); if (i === 2) said += 1; }
        // the folder
        const G3 = T.gifts, n = c.given != null ? -1 : await ask(DEAN.gift, DEAN.giftOpts(G3)); if (rt.disposed) return; let gift = c.given != null ? c.given : -1;          // (given: paid the last time, and the talk was cut off before his answer)
        if (n >= 0 && n < G3.length) { if (wallet.spend(G3[n][1])) { gift = c.given = n; saveSoon(); } else await D("*looks at the check* …This is a library card.", "sigh"); } if (gift >= 0) { await D(DEAN.giftSay[gift], gift ? "panic" : "clap"); if (gift) { const k = Math.max(0, await ask(DEAN.nameAsk, DEAN.names(herName()))); c.name = DEAN.names(herName())[k]; } else c.name = `${herName()}'s Chair`; c.gift = Math.max(c.gift, gift); did("gift", { generous: 1 }, ["gold"]); if (gift >= 1) emit("richcrime:papers", { what: "gift", n: G3[gift][1] }); } else await D(DEAN.just, "look");
        if (rt.disposed || rt.leaving) return;          // (called away before he answered: no try used, what she gave stands)
        const p = R.deanP({ know: c.know, sat: !!c.sat, act: c.act, clues: c.clues, gift, said, tries: c.tries }), ok = roll() < p; c.tries++; delete c.given; saveSoon(); note("dean", { p, ok, said, gift }); if (rt.disposed) return;
        if (ok) { c.stage = "in"; c.since = S.played; saveSoon(); await D(DEAN.yes, "nod"); if (rt.disposed) return; rt.burst({ x: HIM.x, y: 1.8, z: HIM.z }); tone(523, 0.12, "triangle", 0.1); tone(784, 0.25, "triangle", 0.1, 0, 0.13); await B(L.in, "cheer"); letter(L.name, END.letter.in, L.emoji, L.color); did(c.sat || c.act === "boat" ? "cousinIn" : "cousinHonest", c.sat || c.act === "boat" ? { crooked: 1 } : { kind: 1, trusted: 1 }, ["gold"]); emit("richcrime:cousin", { phase: "in", how: c.sat || c.act === "boat" ? "crooked" : "honest" }); }
        else { c.wait = S.played + T.wait; saveSoon(); await D(DEAN.no, "no"); if (!rt.disposed) await B("Best one YET, he said! *hugs the plant*", "hop"); emit("richcrime:cousin", { phase: "refused" }); }
    } finally { rt.lock = false; undo(); }
}

// ── a term goes by ──
onDay(() => {
    const c = S.cousin; if (!c || holy() || !live()) return;
    if (c.stage === "found") { if (S.played - c.day >= 4) judge(c); return; } if (c.stage !== "in") return;
    const n = c.cleared ? 0 : R.noticedP({ sat: c.sat, act: c.act, clues: c.clues, gift: c.gift }); if (n > 0 && roll() < n) return found(c);
    if (S.played - c.since < T.term) return; finish(roll() < R.wonderP({ sat: c.sat, know: c.know, act: c.act }));
});
export function finish(good) {
    const c = C(); c.stage = good ? "wonder" : "cart"; c.day = S.played; saveSoon(); note("term", { good }); if (good) { letter(L.name, END.letter.wonder, L.emoji, L.color); did("cousinWonder", { kind: 2, trusted: 1 }, ["gold", "feldman"]); emit("stat", { id: "dudiProfessor", n: 1 }); } else { const n = R.floodOf(roll()); owe(n, "a library"); letter(L.name, END.letter.flood(n), L.emoji, L.color); story(END.floodHead); }
    emit("richcrime:cousin", { phase: "end", how: good ? "wonder" : "flood" });
}
export function found(c = C()) { c.stage = "found"; c.day = S.played; saveSoon(); note("found", {}); story(DEAN.outHead(herName().toUpperCase())); letter(DEAN.name, DEAN.outLetter, DEAN.emoji, DEAN.color); emit("richcrime:cousin", { phase: "found" }); emit("richcrime:papers", { what: "photo" }); }
function judge(c = C()) { c.stage = "home"; c.sat = 0; saveSoon(); warrant(T.charge); letter(L.name, END.letter.home, L.emoji, L.color); emit("richcrime:cousin", { phase: "end", how: "judge" }); }
/** The dean with a magnifying glass. */
async function hem(rt) {
    const c = C(), undo = await table(rt); rt.lock = true; const D = async (t, g) => { if (g) rt.byId.rcDean.p.act(g); await rt.say(DEAN.name, t, DO(rt)); };
    try {
        await D(DEAN.outHi, "look"); const i = await rt.choose(DEAN.name, "Well?", DEAN.outOpts, DO(rt)); if (rt.disposed || i < 0) return;
        if (i === 0) { rt.lulu.act("sigh"); await D(DEAN.truth, "nod"); Object.assign(c, { stage: "in", since: S.played, cleared: 1, sat: 0, act: "birds", know: Math.max(3, c.know), pick: null }); saveSoon(); did("cousinTruth", { trusted: 2 }, ["gold"]); emit("richcrime:cousin", { phase: "truth" }); return; }
        if (i === 2) { if (wallet.coins < 5000 || !wallet.spend(5000)) { await D("*waits* …You haven't got a building in there.", "sigh"); return; } if (roll() < 0.5) { c.stage = "in"; c.cleared = 1; saveSoon(); await D(DEAN.second, "pocket"); emit("richcrime:cousin", { phase: "bought" }); return; } await D(DEAN.secondNo, "point"); return judge(c); }
        rt.lulu.act("shrug"); await D(DEAN.lie, "no"); judge(c);
    } finally { rt.lock = false; undo(); if (rt.byId.rcDudi && c.stage === "home") rt.byId.rcDudi.p.obj.visible = false; }
}

// ── he remembers: once, when she stands alone in front of a judge ──
WITNESSES.rc_dudi = () => spawnPerson("npcMan", { colors: LOOK });
EVENT_HOOKS.push((court, { solo }) => { const c = S.cousin; if (!on_() || !c || c.stage !== "wonder" || c.testified || !solo || court.charges.some(x => /ADMISSIONS/.test(x))) return null; return { id: "rcDudi", nudge: "help", lines: END.court, played: () => { c.testified = 1; saveSoon(); emit("richcrime:cousin", { phase: "court" }); } }; });
// (he comes home after a while and starts again: nobody is barred for good)
onDay(d => { const c = S.cousin; if (c && c.stage === "home" && d - c.day >= 6) { Object.assign(c, { stage: "apply", act: "", clues: 0, pick: null, cleared: 0, wait: 0 }); saveSoon(); } });
export const cousinDebug = { C, G, talk, study, interview, found, finish, judge, hem, ROOM_ID };

