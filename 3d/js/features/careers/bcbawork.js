// features/careers/bcbawork.js — 🎓 A BCBA's CASE DAY in the Learning Lab (roadmap 69; the row, the cases, every line:
// roles/bcba.js — THE TONE RULE is in roles/bt.js's header). Built on the technician's session kit (session.js: the
// Lab's shots, the drawn clipboard, stars, the game on the rug) and the Kollege's hall (kollege/room.js).
//
// What a player SEES, four moments:
//   plan    Mrs. Adler hands over what she saw this week — three jotted lines on the clipboard — and she writes page
//           one's goal in her own hand; Mrs. Adler's tick
//   chair   a new technician (a classmate who graduated) plays with the child on the rug; SHE is on the second very
//           small chair, watching; the child asks on their own (a star); then what she says to the technician
//   parent  the family meeting at the small table: the parent and her, how she opens it
//   phone   the insurance company: she's on the phone, the hold music drifts by, one menu, one pick
// Then Mrs. Adler says how the day went: paid by rank inside the career cap. The game's own people only.
import * as THREE from "three";
import { ctx, on } from "../../core/ctx.js";
import { ui } from "../../core/uisfx.js";
import BCBA from "./roles/bcba.js";
import BT from "./roles/bt.js";
import * as R from "./rules.js";
import { S, K, endShift, pushResult, INDOOR } from "./engine.js";
import { AT, CAST_LOOKS } from "./kollege/room.js";
import { MATES } from "./kollege/data.js";
import { KL, SHOTS, shot } from "./kollege/klass.js";
import { SE, star, gameProps, walk, gone, clip, kidBuild } from "./session.js";

const ID = "bcba";
export const BW = { on: false, beat: "", last: null, force: {}, stats: { days: 0 } };
const MODEL = { woman: "npcWoman", man: "npcMan", kid: "npcKid" };
// (the rug, a step left of where a session sits: the small chair is behind it on the right, and nobody is between her and the lens)
const TECH = { x: 3.25, z: -3.9 }, KID = { x: 2.6, z: -3.9 };
const PTS = { well: 2, okay: 1, bad: 0 };
/** The day's quality from her four moments: 7+ of 8 = well · 4+ = okay · less = bad. */
export const dayQ = qs => { const n = qs.reduce((s, q) => s + (PTS[q] || 0), 0); return n >= 7 ? "well" : n >= 4 ? "okay" : "bad"; };
const up = () => innerHeight > innerWidth;
const wait = (rt, s) => rt.wait(s * (BW.force.slow || 1));
const pickOf = (list, dice) => list[Math.floor(dice() * list.length)];
const act = (rec, g) => { try { rec && rec.p && rec.p.act && rec.p.act(g); } catch (e) { /* */ } };
// 🌍 a friend in the hall draws the new technician as the classmate they are ("mate:<n>": together/rooms.js)
CAST_LOOKS.mate = who => { const m = MATES[+who.split(":")[1] | 0]; return m ? { key: MODEL[m.cast] || MODEL.man, colors: m.colors } : null; };

Object.assign(SHOTS, {
    // the small chair: the technician and the child on the rug, her on the chair at the right, watching
    chair: () => (up() ? [[3.2, 2.3, -1.2], [3.2, 0.45, -4.2], 71] : [[3.75, 1.45, -2.25], [3.3, 0.4, -4.2], 58]),
    // the parent meeting: the two of them behind the small table, both to the lens
    meet: () => (up() ? [[4.35, 1.6, -0.9], [4.38, 1.05, -3.85], 56] : [[4.35, 1.3, -1.45], [4.35, 1.1, -3.85], 48]),
    // on the phone
    // (ci/polish4: a MEDIUM shot, a step to her phone side — her face filled the phone screen, the phone itself a red dot)
    phone: () => (up() ? [[3.7, 1.55, -1.0], [3.2, 1.2, -3.6], 54] : [[3.6, 1.48, -2.15], [3.2, 1.32, -3.6], 40]),      // (sideways a step closer: the phone at her ear reads)
});

function phoneProp() {
    const g = new THREE.Group(); g.name = "Phone";
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.19, 0.022), new THREE.MeshStandardMaterial({ color: "#E63946", roughness: 0.4 }));
    const scr = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.165, 0.004), new THREE.MeshBasicMaterial({ color: "#9AD8F5" })); scr.position.z = 0.012;
    g.add(body, scr); g.position.set(-0.21, 1.5, 0.14); g.rotation.set(0, 1.0, 0.22);      // (her own space: at her right ear, in front of the hand that holds it)
    return g;
}

INDOOR[ID] = async function caseDay(rt, r, o) {
    const sh = S().shift;
    if (!sh || sh.role !== ID || BW.on || SE.on || KL.on) return;
    const call = r.calls.find(x => x.id === (BW.force.case || sh.calls[0].id)) || r.calls[0];
    const kidD = BT.calls.find(x => x.id === call.child) || BT.calls[0], NAME = kidD.who;
    const dice = R.rng((sh.seed ^ 0x3c6ef372) >>> 0), L = r.L;
    const me = rt.lulu, adler = rt.byId.super;
    const AD = { person: adler, emoji: "🧩", color: "#00897B" }, ME = { person: me, emoji: "💁‍♀️", color: "#E91E63" };
    K.indoor = true; rt.lock = true; BW.on = true; BW.beat = "plan";
    const qs = [], cast = [];
    let props = null, phone = null;
    const say = (who, text, opts, auto) => rt.say(who, text, Object.assign({ auto: auto || 0 }, opts));
    const choose = async (who, text, list, opts, key) => {
        const f = BW.force.picks ? BW.force.picks[key] : null;
        const order = list.map((_, i) => i);
        for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(dice() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
        if (list[order[0]].q === "well" && dice() < 0.67) { const j = 1 + Math.floor(dice() * (order.length - 1)); [order[0], order[j]] = [order[j], order[0]]; }
        const i = f != null ? order.findIndex(k => list[k].q === f) : await rt.choose(who, text, order.map(k => list[k].t), opts);
        return list[order[Math.max(0, i)]] || list[0];
    };
    const stand = async (x, z, face) => { rt.faceTo = null; rt.luluPose = null; rt.data.luluY = null; me.obj.position.y = 0; if (!BW.force.fast) await rt.walkTo(x, z, 4); me.obj.position.set(x, 0, z); rt.faceTo = face; };
    try {
        // 1 · THE PLAN: what Mrs. Adler saw → page one
        await stand(3.3, -4.3, { x: 4.75, z: -4.6 });            // (beside the picture: it's Mrs. Adler and the sheet)
        shot(rt, "adler"); act(adler, "give");
        clip({ saw: call.saw, emoji: kidD.emoji, name: NAME, age: kidD.age, note: "", tick: null, tally: null });
        await say("Mrs. Adler", L.intro(NAME), AD);
        if (rt.disposed) return;
        try { me.act("write"); } catch (e) { /* */ }
        const pl = await choose("LULU", "Page one. The goal:", call.plan, ME, "plan"); qs.push(pl.q);
        if (rt.disposed) return;
        clip({ note: pl.t.replace(/^\S+\s/, "").replace(/^"|"$/g, ""), tick: pl.q }); try { ui("pick"); } catch (e) { /* */ }
        act(adler, pl.q === "well" ? "nod" : pl.q === "okay" ? "look" : "sigh");
        await say("Mrs. Adler", pl.say, AD);
        clip(null);
        if (rt.disposed) return;

        // 2 · THE SMALL CHAIR: a new technician and the child on the rug; she watches
        BW.beat = "chair";
        const ch = pickOf(r.chair, dice), mi = Math.max(0, MATES.findIndex(m => m.who === ch.tech)), M = MATES[mi];
        const st = kidD.stage || {};
        const kid = rt.person("bcKid", MODEL.kid, { x: 0.3, z: -4.9, ry: Math.PI / 2 }, { name: NAME, colors: st.colors || null, scale: 0.82, faceLulu: false, collide: false });
        try { kidBuild(kid); } catch (e) { /* */ }      // (the same five-year-old as the session's)
        const tech = rt.person("bcTech", MODEL[M.cast] || MODEL.man, { x: -0.3, z: -4.9, ry: Math.PI / 2 }, { name: M.who, colors: M.colors, faceLulu: false, collide: false });
        kid.castId = `bt:${kidD.id}:kid`; tech.castId = `mate:${mi}`;
        cast.push(kid, tech);
        props = gameProps(rt, kidD.game, 2.9, -3.3);
        shot(rt, "lab");
        await say("Mrs. Adler", L.chairIntro(M.who, NAME), AD);
        if (rt.disposed) return;
        walk(rt, tech, [[2.9, -2.1], [2.9, -3.0], [TECH.x, TECH.z]], 2.0, { x: 3.2, z: -2.3 }).then(() => { tech.p.obj.position.y = -0.38; tech.pose = { sit: true }; });
        walk(rt, kid, [[2.9, -2.1], [2.9, -3.0], [KID.x, KID.z]], 2.4, { x: KID.x + 0.3, z: KID.z + 3 }).then(() => { kid.p.obj.position.y = -0.12; kid.pose = { sit: true }; });
        // she takes the second very small chair
        rt.faceTo = null;
        if (!BW.force.fast) await rt.walkTo(AT.smallChair.x - 0.4, AT.smallChair.z + 0.3, 4);
        me.obj.position.set(AT.smallChair.x, 0, AT.smallChair.z); rt.data.luluY = -0.14; rt.luluPose = { sit: true }; rt.faceTo = { x: 3.1, z: -2.6 };
        shot(rt, "chair");
        await wait(rt, 1.4);
        // the technician waits… the child asks on their own
        try { rt.bubble("…", tech.p.obj, 1.3); } catch (e) { /* */ }
        await wait(rt, 1.3);
        if (rt.disposed) return;
        kid.pose = { sit: true, cheer: true }; star(rt, kid.p.obj.position); act(tech, "clap");
        await wait(rt, 1.2);
        kid.pose = { sit: true };
        await say("Mrs. Adler", ch.did, AD);
        if (rt.disposed) return;
        const cf = await choose("LULU", `${M.who} looks over at the small chair. You say:`, ch.opts, ME, "chair"); qs.push(cf.q);
        if (rt.disposed) return;
        try { me.act(cf.q === "well" ? "clap" : cf.q === "okay" ? "gab" : "point"); } catch (e) { /* */ }
        tech.pose = cf.q === "well" ? { sit: true, cheer: true } : { sit: true };
        await wait(rt, 0.7);
        await say(M.who.toUpperCase(), cf.say, { person: tech, emoji: "🙂", color: "#3F7CAC" });
        if (rt.disposed) return;
        tech.pose = {}; tech.p.obj.position.y = 0; kid.pose = {}; kid.p.obj.position.y = 0;
        act(kid, "wave");
        walk(rt, tech, [[2.9, -3.0], [2.9, -2.0], [0.4, -4.6]], 1.8).then(() => gone(rt, tech));
        walk(rt, kid, [[2.9, -3.0], [2.9, -2.0], [0.4, -4.6]], 2.2).then(() => gone(rt, kid));

        // 3 · THE PARENT MEETING at the small table
        BW.beat = "parent";
        const mom = dice() < 0.6, pm = pickOf(r.parent, dice);
        const parent = rt.person("bcParent", mom ? MODEL.woman : MODEL.man, { x: 0.3, z: -4.9, ry: Math.PI / 2 }, { name: mom ? `${NAME}'s mother` : `${NAME}'s father`, colors: mom ? { Top: "#E0A93B", Bottom: "#3D5A80", Hair: "#2E1F1A" } : { Top: "#C8553D", Bottom: "#2F2F36", Hair: "#3E2723" }, faceLulu: false, collide: false });
        parent.castId = `bt:${kidD.id}:${mom ? "mom" : "dad"}`; cast.push(parent);
        shot(rt, "adler");
        await say("Mrs. Adler", L.parentIntro(NAME), AD);
        if (rt.disposed) return;
        walk(rt, parent, [[2.9, -2.1], [3.3, -3.9], [4.8, -3.9]], 2.0, { x: 4.2, z: -2.2 });
        await stand(3.95, -3.9, { x: 4.5, z: -2.2 });
        shot(rt, "meet");
        await wait(rt, 1.0);
        const pa = await choose("LULU", "The family meeting. You open with:", pm.opts, ME, "parent"); qs.push(pa.q);
        if (rt.disposed) return;
        try { me.act(pa.q === "well" ? "give" : pa.q === "okay" ? "show" : "gab"); } catch (e) { /* */ }
        act(parent, pa.q === "well" ? "nod" : pa.q === "okay" ? "look" : "sigh");
        await wait(rt, 0.6);
        await say(parent.name.toUpperCase(), pa.say, { person: parent, emoji: "🙂", color: "#B7791F" });
        if (rt.disposed) return;
        act(parent, "wave");
        walk(rt, parent, [[3.3, -3.9], [2.9, -2.0], [0.4, -4.6]], 1.8).then(() => gone(rt, parent));

        // 4 · THE PHONE TREE
        BW.beat = "phone";
        const ph = pickOf(r.phone, dice);
        shot(rt, "adler");
        await say("Mrs. Adler", L.phoneIntro, AD);
        if (rt.disposed) return;
        await stand(3.15, -3.6, { x: 3.7, z: -1.5 });
        phone = phoneProp(); me.obj.add(phone);
        rt.luluPose = { facepalm: true };                       // (her hand up at her ear: the phone's in it)
        shot(rt, "phone");
        for (const h of L.hold.slice(0, 2)) { try { rt.bubble(h, me.obj, 1.5); ui("tick"); } catch (e) { /* */ } await wait(rt, 1.3); if (rt.disposed) return; }
        const pc = await choose("THE INSURANCE COMPANY", ph.menu, ph.opts, { emoji: "📞", color: "#455A64" }, "phone"); qs.push(pc.q);
        if (rt.disposed) return;
        try { ui(pc.q === "well" ? "reward" : pc.q === "okay" ? "pick" : "nope"); } catch (e) { /* */ }
        await say("THE INSURANCE COMPANY", pc.say, { emoji: "📞", color: "#455A64" });
        if (rt.disposed) return;
        phone.removeFromParent(); phone = null; rt.luluPose = null;

        // the day
        const q = dayQ(qs);
        BW.beat = "done";
        await stand(3.4, -4.75, { x: 4.2, z: -3.0 });          // (beside the very small chair, not in it)
        shot(rt, "debrief"); act(adler, q === "bad" ? "shrug" : "clap");
        BW.last = { case: call.id, qs: qs.slice(), q }; BW.stats.days++;
        pushResult(q);
        await say("Mrs. Adler", L.done[q], AD);
    } catch (e) { console.error("[careers] case day", e); }
    finally {
        BW.on = false; BW.beat = ""; K.indoor = false; clip(null);
        if (props) props.removeFromParent();
        if (phone) phone.removeFromParent();
        for (const c of cast) if (rt.people.includes(c) && !c.post) gone(rt, c);
        if (!rt.disposed) { rt.luluPose = null; rt.data.luluY = null; rt.lulu.obj.position.y = 0; rt.faceTo = null; rt.lock = false; }
        KL.shot = null;
        const s2 = S().shift;
        if (s2 && s2.role === ID) endShift(s2.back ? "done" : "walked");
    }
};

export const bcbaDebug = { BW, dayQ };
on("interior:leave", () => { if (!BW.on) return; BW.on = false; BW.beat = ""; clip(null); });      // (cut short: session.js)
