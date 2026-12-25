// features/careers/attendantshift.js — 🕹️ THE ATTENDANT AT THE PRIZE COUNTER (the row + the lines: roles/attendant.js).
// Dovid & Bubbe's is features/arcade's: this only uses the interiors engine's own room (rt.person / rt.choose / rt.lock)
// and the counter's spot. Bubbe hires her (careers wraps Bubbe's ✋ — golden rule 13: one row among Bubbe's own).
// The shift is INDOORS and is one sequence in the room (engine.js › INDOOR): Dovid goes on his break; she steps behind the
// prize counter; one at a time somebody walks up with a trouble (a seeded look), says it, she picks — a gesture, his
// answer — and he walks back onto the floor; "Next!". 3–4 of them, then she's out front again: paid by rank inside the
// career cap, SP, her own clothes back. "Not now" ends it early and pays for what was done. Other players in the room
// (golden rule 11): her figure behind the counter in the visor (her own update); the line is hers alone — not sent.
import { ctx, on } from "../../core/ctx.js";
import { ensureModels } from "../../models.js";
import ATT from "./roles/attendant.js";
import * as R from "./rules.js";
import { S, K, endShift, pushResult, INDOOR } from "./engine.js";
import { COUNTER } from "../arcade/room.js";

const ID = "attendant";
export const AT = { stats: { served: 0 }, cur: null, force: {} };
const MODEL = { woman: "npcWoman", man: "npcMan", kid: "npcKid" };
const TOPS = ["#EC407A", "#29B6F6", "#FFB300", "#7CFF6B", "#7E57C2", "#26A69A"], BOTTOMS = ["#37474F", "#283593", "#4E342E"];
const NAMES = ["Yanky", "Malky", "Shimi", "Esti", "Dovi", "Raizy", "Feld", "Katz", "Gross", "Stern"];
const wait = (rt, s) => new Promise(res => { let t = 0; const id = setInterval(() => { t += 0.05; if (t >= s || rt.disposed) { clearInterval(id); res(); } }, 50); });
function walk(rt, rec, x, z, speed = 1.4, face = null) {
    return new Promise(res => {
        let t = 0;
        rec.post = (p, dt) => {
            t += dt;
            const q = p.obj.position, dx = x - q.x, dz = z - q.z, m = Math.hypot(dx, dz);
            if (m < 0.06 || t > 7 || rt.disposed) { rec.pose = {}; rec.post = null; if (face) p.face(face.x, face.z, 1, 99); res(); return; }
            const v = Math.min(m, speed * dt); q.x += dx / m * v; q.z += dz / m * v;
            rec.pose = { walk: speed }; p.face(q.x + dx, q.z + dz, dt, 9);
        };
    });
}
function gone(rt, rec) {
    rec.p.obj.removeFromParent();
    const i = rt.people.indexOf(rec); if (i >= 0) rt.people.splice(i, 1);
    if (rt.byId[rec.id] === rec) delete rt.byId[rec.id];
}
INDOOR[ID] = async function attendantShift(rt, r, o) {
    const sh = S().shift;
    if (!sh || sh.role !== ID) return;
    const me = rt.lulu.obj, was = { x: me.position.x, z: me.position.z, ry: me.rotation.y };
    const behind = { x: COUNTER.x - 0.62, z: 3.4 }, front = { x: COUNTER.x + 0.78, z: 3.4 };
    const dovid = rt.byId.dovid, wall = (rt.cols || []).find(c => c.id === "counter");
    K.indoor = true; rt.lock = true;
    try { await ensureModels(Object.values(MODEL)); } catch (e) { /* a missing model = that one isn't drawn */ }
    try {
        await rt.say(o.name || r.home.who, r.L.behind, o);
        if (rt.disposed) return;
        if (dovid) dovid.goal = { x: COUNTER.x - 0.85, z: COUNTER.z1 - 0.25 };          // (Dovid's break: features/arcade walks him)
        if (wall) wall.on = false;                    // (the counter keeps the floor out of the back; she's IN the back now)
        me.position.set(behind.x, 0, behind.z); me.rotation.y = Math.PI / 2;
        const dice = R.rng((sh.seed ^ 0x51ed) >>> 0);
        while (sh.i < sh.calls.length && !rt.disposed) {
            const def = r.calls.find(x => x.id === sh.calls[sh.i].id), st = (def && def.stage) || {};
            if (!def) { pushResult("okay"); continue; }
            const nm = NAMES[Math.floor(dice() * NAMES.length)], who = def.who.replace(/\{name\}/g, nm);
            const colors = { Top: TOPS[Math.floor(dice() * TOPS.length)], Shirt: TOPS[Math.floor(dice() * TOPS.length)], Bottom: BOTTOMS[Math.floor(dice() * BOTTOMS.length)], Pants: BOTTOMS[Math.floor(dice() * BOTTOMS.length)] };
            let rec = null;
            try { rec = rt.person("attLine" + sh.i, MODEL[st.cast] || MODEL.man, { x: front.x + 2.4, z: front.z + 0.6, ry: -Math.PI / 2 }, { name: who, colors, scale: st.cast === "kid" ? 0.84 : 1, pose: {}, collide: false, faceLulu: false }); } catch (e) { rec = null; }
            if (rec) await walk(rt, rec, front.x, front.z, 1.5, { x: behind.x, z: behind.z });
            if (rt.disposed) break;
            AT.cur = { rec, def };
            const order = def.opts.map((_, k) => k);
            for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(dice() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
            const D = { person: rec || null, emoji: def.emoji, color: r.color };
            const f = AT.force.pick;
            const pick = f ? order.findIndex(k => def.opts[k].q === f) : await rt.choose(who, def.ask, order.map(k => def.opts[k].t).concat(["Not now"]), D);
            if (rt.disposed) break;
            if (pick == null || pick < 0 || pick >= order.length) {
                if (rec) { try { rec.p.act("shrug"); } catch (e) { /* */ } }
                await rt.say(o.name || r.home.who, r.L.early, o);
                if (rec) gone(rt, rec);
                break;
            }
            const opt = def.opts[order[pick]];
            try { const g = st.lulu && st.lulu[opt.q]; if (g) rt.lulu.act(g); } catch (e) { /* */ }
            await wait(rt, f ? 0.05 : 0.6);
            if (rec) { try { rec.p.act(opt.q === "well" ? "bow" : opt.q === "bad" ? "facepalm" : "nod"); } catch (e) { /* */ } }
            if (!f) await rt.say(who, opt.say, D);
            pushResult(opt.q); AT.stats.served++;
            if (rec) { const back = rec; walk(rt, back, front.x + 2.6, front.z - 1.4, 1.6).then(() => gone(rt, back)); }
            if (sh.i < sh.calls.length && !f) { try { rt.bubbles.say(r.L.next[sh.i % r.L.next.length], me, 1.6); } catch (e) { /* */ } await wait(rt, 0.5); }
        }
    } catch (e) { console.error("[careers] attendant shift", e); }
    finally {
        AT.cur = null; K.indoor = false;
        if (dovid && !rt.disposed) dovid.goal = { x: COUNTER.x - 0.85, z: 3.7 };
        if (!rt.disposed) { me.position.set(was.x, 0, was.z); me.rotation.y = was.ry; rt.lock = false; }
        if (wall) wall.on = true;
        const s2 = S().shift;
        if (s2 && s2.role === ID) endShift(s2.back ? "done" : "walked");
    }
};
on("interior:leave", () => { AT.cur = null; });
export const attendantDebug = { AT, role: ATT };
export { ctx };
