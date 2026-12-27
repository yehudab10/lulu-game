// features/corporate/work.js — 💼 A SHIFT AT THE OFFICE (careers' engine › INDOOR.corp; the row: roles.js). One sequence in
// the room, golden rule 12 (staged, not a menu): for each piece of work she goes to where it is done — the seat behind the
// reception counter (the phone rings on her desk; somebody walks in from the stairs; Mr. Gelt comes out about his
// calendar), the case board on the floor's wall, the biller's desk, the meeting table (the staff around it, an applicant,
// the auditor with her binders), the visitor's chair in the corner office — the person is there, the drawn thing changes
// with her pick (her calendar, the board's magnets, the screen's bars), the company's books move (ctx.corp.effect), and a
// crooked pick goes through the ONE risk ledger (ctx.corp.crooked). "Not now" ends it and pays for what was done.
// Other players in the room see her figure where she works (her own update) and the office's people (staff.js, the hour).
import { ctx, on } from "../../core/ctx.js";
import { ensureModels } from "../../models.js";
import { tone } from "../interiors/fx.js";
import CORP, { optsFor } from "./roles.js";
import * as R from "./rules.js";
import { S as CS, K, endShift, pushResult, INDOOR } from "../careers/engine.js";
import { AT, CUR, SEAT_Y, glassOff } from "./room.js";
import { borrow, release, ST } from "./staff.js";
import { COMPANIES } from "./data.js";

export const WK = { force: {}, cur: null, beat: "", stats: { done: 0, crooked: 0 } };
const MODEL = { woman: "npcWoman", man: "npcMan", bubbe: "npcWoman" };
const LOOK = { woman: { Top: "#AD1457", Bottom: "#37474F" }, man: { Top: "#455A64", Bottom: "#263238" }, bubbe: { Top: "#8D6E63", Bottom: "#4E342E", Hair: "#CFD8DC" } };
const wait = (rt, s) => new Promise(res => { let t = 0; const id = setInterval(() => { t += 0.05; if (t >= s || rt.disposed) { clearInterval(id); res(); } }, 50); });
/** Walk a room person to a point (their own `post`). */
export function walk(rt, rec, x, z, speed = 1.4, face = null) {
    return new Promise(res => {
        let t = 0; const keep = rec.post;
        rec.post = (p, dt) => {
            t += dt;
            const q = p.obj.position, dx = x - q.x, dz = z - q.z, m = Math.hypot(dx, dz);
            if (m < 0.06 || t > 8 || rt.disposed) { rec.pose = {}; rec.post = keep; if (face) p.face(face.x, face.z, 1, 99); res(); return; }
            const v = Math.min(m, speed * dt); q.x += dx / m * v; q.z += dz / m * v; q.y = 0;
            rec.pose = { walk: speed }; p.face(q.x + dx, q.z + dz, dt, 9);
        };
    });
}
function gone(rt, rec) {
    try { rec.p.obj.removeFromParent(); } catch (e) { /* */ }
    const i = rt.people.indexOf(rec); if (i >= 0) rt.people.splice(i, 1);
    if (rt.byId[rec.id] === rec) delete rt.byId[rec.id];
}
/** Sit / stand her at a room spot. */
function placeHer(rt, sp) {
    const me = rt.lulu.obj;
    glassOff(rt, sp === AT.meetHer || sp === AT.cornerHer);
    me.position.set(sp.x, sp.sit ? 0.07 : 0, sp.z); me.rotation.y = sp.ry || 0;
    rt.luluPose = sp.sit ? { sit: true } : null;
}
/** Seat / stand a room person at a spot. */
function setAt(rec, sp) { const o = rec.p.obj; o.position.set(sp.x, sp.sit ? SEAT_Y : 0, sp.z); o.rotation.y = sp.ry || 0; rec.pose = sp.sit ? { sit: true } : {}; }
const ring = () => { try { tone(880, 0.08, "square", 0.08, 1320); setTimeout(() => { try { tone(880, 0.08, "square", 0.08, 1320); } catch (e) { /* */ } }, 160); } catch (e) { /* */ } };

/** Who plays the call's person: a staff member borrowed from their routine (by the call's `who`), or a visitor walked in. */
const STAFF_OF = { "Mordy": "sched", "Rivky": "biller", "Mr. Gelt": "boss", "Mr. Gelt (the board)": "boss" };
async function stage(rt, def, dice) {
    const kind = def.kind, out = { rec: null, staff: null, visitor: false };
    const sid = def.staff || STAFF_OF[def.who];
    if (sid && ST.people[sid]) {
        const st = borrow(sid); out.staff = sid; out.rec = st.rec; st.rec.p.obj.visible = true;
        if (kind === "board") { setAt(st.rec, { x: AT.boardHer.x - 0.2, z: AT.boardHer.z - 1.35, ry: 0.3 }); }
        else if (kind === "calendar") { setAt(st.rec, { x: AT.deskHer.x - 0.2, z: AT.front.z + 0.15, ry: 0 }); }
        else if (kind === "boardroom") { setAt(st.rec, AT.meetHead); }
        else if (kind === "forms") { setAt(st.rec, AT.desk2); }
        return out;
    }
    if (kind === "phone") return out;                                   // (a voice on the line: nobody walks in)
    if (kind === "meeting") {
        // (the staff around the table: whoever's in — borrowed and seated)
        const seats = [AT.lunch1, AT.lunch2, AT.meet, AT.lunch3];
        let k = 0;
        for (const id of ["sched", "biller", "bcba", "recep"]) { const st = ST.people[id]; if (!st || k >= seats.length) continue; borrow(id); st.rec.p.obj.visible = true; setAt(st.rec, seats[k++]); out.many = (out.many || []).concat(id); if (!out.rec) out.rec = st.rec; }
        return out;
    }
    // a visitor: in from the stairs to where the work is
    const cast = def.cast || "man";
    try { await ensureModels([MODEL[cast] || "npcMan"]); } catch (e) { /* */ }
    const name = def.who.replace(/\s*\(.*\)$/, "");
    const rec = rt.person("corpVisitor", MODEL[cast] || "npcMan", { x: AT.door.x, z: AT.door.z + 0.3, ry: 0 }, { name, colors: LOOK[cast] || LOOK.man, collide: false, faceLulu: false });
    out.rec = rec; out.visitor = true;
    const to = kind === "door" ? { x: AT.deskHer.x - 0.1, z: AT.front.z - 0.05, ry: 0 } : def.at === "cornerHer" ? AT.cornerVisitor : AT.meetVisitor;
    if (WK.force.fast) setAt(rec, to);
    else {
        // (into the glass rooms by their doors: the meeting room's at x −1.75, the corner office's at x 1.75)
        const gate = def.at === "cornerHer" ? { x: 1.75, z: 1.7 } : def.at === "meetHer" ? { x: -1.75, z: 1.7 } : null;
        if (gate) { await walk(rt, rec, gate.x, gate.z, 1.6); await walk(rt, rec, gate.x, gate.z + 1.3, 1.4); }
        await walk(rt, rec, to.x, to.z - (to.sit ? 0.5 : 0), 1.4);
        setAt(rec, to);
    }
    return out;
}
function unstage(rt, s) {
    if (!s) return;
    if (s.staff) release(s.staff);
    for (const id of s.many || []) release(id);
    if (s.visitor && s.rec) {
        const rec = s.rec;
        if (WK.force.fast || rt.disposed) gone(rt, rec);
        else { rec.pose = {}; rec.p.obj.position.y = 0; walk(rt, rec, AT.door.x, AT.door.z + 0.2, 1.6).then(() => gone(rt, rec)); }
    }
}
/** The drawn thing answers her pick. */
function show(rt, opt) {
    const d = rt.data;
    if (opt.cal && d.calScreen) { d.cal = Object.assign({}, d.cal, { [opt.cal]: true }); d.calScreen.redraw(); }
    if (opt.board && d.boardScreen) {
        // the magnets move with her pick: Tuesday's column filled with the right people, filled with whoever, or emptied
        const b = d.board || { rows: [] }, PICK = { fit: ["CHANI", "ROCHEL", "DOVI K."], ok: ["NEW", "NEW", "NEW"], push: ["", "", ""] }[opt.board] || [];
        const rows = (b.rows || []).map((r, i) => (i < 3 ? Object.assign({}, r, { slots: r.slots.map((t, k) => (k === 1 && t !== "LULU" ? PICK[i] : t)) }) : r));
        d.board = Object.assign({}, b, { rows, mark: opt.board, mineMark: opt.board }); d.boardScreen.redraw();
    }
}
function deck(rt, def, opt) {
    const d = rt.data, C = ctx.corp;
    if (!d.deckScreen || !C) return;
    if (def.kind === "boardroom") { d.deck = { title: "THE NUMBERS", series: C.history(CUR.co, 10), arrow: opt ? opt.q !== "well" : false }; d.deckBooks = d.deck.series.length; d.deckScreen.redraw(); }
    else if (def.kind === "meeting" || def.kind === "audit" || def.kind === "lunch" || def.kind === "hire") { d.deck = { title: { meeting: "STAFF MEETING · BAGELS", audit: "AUDIT · MARCH", lunch: "WELCOME, NEBECH MUTUAL", hire: "WELCOME, CANDIDATE" }[def.kind] }; d.deckScreen.redraw(); }
}

INDOOR.corp = async function corpShift(rt, r, o) {
    const sh = CS().shift;
    if (!sh || sh.role !== "corp") return;
    const me = rt.lulu.obj, was = { x: me.position.x, z: me.position.z, ry: me.rotation.y };
    const co = CUR.co, row = COMPANIES[co];
    K.indoor = true; rt.lock = true;
    const dice = R.h01;
    try {
        while (sh.i < sh.calls.length && !rt.disposed && CS().shift === sh) {      // (fired mid-shift — a crooked pick found — ends it)
            const def = CORP.calls.find(x => x.id === sh.calls[sh.i].id);
            if (!def) { pushResult("okay"); continue; }
            WK.beat = def.kind;
            // a company's OWN played work (ci/kumquat's rooms: ctx.corp.addWork(co, rung, { run })) stages itself
            if (typeof def.run === "function") {
                let q = null;
                try { q = await def.run(rt, { co, row, say: (w, t, x) => rt.say(w, t, Object.assign({}, o, x)), choose: (w, t, l, x) => rt.choose(w, t, l, Object.assign({}, o, x)), effect: (fx, why) => ctx.corp && ctx.corp.effect(co, fx, why || def.id), crooked: play => ctx.corp && ctx.corp.crooked(co, play), force: WK.force.pick }); } catch (e) { console.error("[corporate] work.run", e); q = null; }
                if (rt.disposed) break;
                if (q !== "well" && q !== "okay" && q !== "bad") { await rt.say(o.name || r.home.who, r.L.early, o); break; }
                if (ctx.corp) ctx.corp.workDone(co, def.id, q);
                pushResult(q); WK.stats.done++;
                continue;
            }
            placeHer(rt, AT[def.at] || AT.deskHer);
            if (def.kind === "phone" && !WK.force.fast) { ring(); try { rt.bubbles.say("📞 ring ring", rt.data.herPhone || me, 1.2); } catch (e) { /* */ } await wait(rt, 0.9); }
            const s = await stage(rt, def, dice);
            if (rt.disposed) break;
            WK.cur = { def, s };
            deck(rt, def, null);
            const opts = optsFor(def);
            const seed = sh.calls[sh.i].pick | 0, order = opts.map((_, k) => k);
            for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(R.h01(`${seed}:${i}`) * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
            const D = { person: s.rec || null, emoji: def.emoji, color: r.color };
            const f = WK.force.pick;
            const ask = typeof def.ask === "function" ? def.ask() : def.ask;      // (a few asks read the world: her shop, her family)
            const pick = f ? order.findIndex(k => opts[k].q === f || (f === "crook" && opts[k].crook)) : await rt.choose(def.who, ask, order.map(k => opts[k].t).concat(["Not now"]), D);
            if (rt.disposed) break;
            if (pick == null || pick < 0 || pick >= order.length) {
                unstage(rt, s); WK.cur = null;
                await rt.say(o.name || r.home.who, r.L.early, o);
                break;
            }
            const opt = opts[order[pick]];
            show(rt, opt); deck(rt, def, opt);
            try { rt.lulu.act(opt.q === "well" ? "nod" : opt.q === "bad" ? "shrug" : "point"); } catch (e) { /* */ }
            if (s.rec) { try { s.rec.p.act(opt.q === "well" ? "laugh" : opt.q === "bad" ? "facepalm" : "nod"); } catch (e) { /* */ } }
            if (!f) await rt.say(def.who, opt.say, D);
            if (ctx.corp) {
                if (opt.fx) ctx.corp.effect(co, opt.fx, def.id);
                if (opt.also && opt.also.co && opt.also.fx) ctx.corp.effect(opt.also.co, opt.also.fx, `${co}:${def.id}`);      // (the link: another company's books move too — the insurer decides the agency's claims)
                if (opt.crook) {
                    WK.stats.crooked++;
                    const res = ctx.corp.crooked(co, opt.crook, { rt, o });
                    if (res && res.line && !f) await rt.say(res.coup ? (res.won ? "📰 The board" : row.boss) : res.who || row.boss, res.line, o);
                    if (res && res.coup && !res.won) { pushResult(opt.q); break; }          // (walked out: the shift is over)
                }
                ctx.corp.workDone(co, def.id, opt.crook ? "crooked" : opt.q);      // ("crooked": the family counts its tin — ci/careers-world)
            }
            pushResult(opt.q); WK.stats.done++;
            unstage(rt, s); WK.cur = null;
            if (sh.i < sh.calls.length && !f) { try { rt.bubbles.say(r.L.next[sh.i % r.L.next.length], me, 1.4); } catch (e) { /* */ } await wait(rt, 0.6); }
        }
    } catch (e) { console.error("[corporate] shift", e); }
    finally {
        WK.cur = null; WK.beat = ""; K.indoor = false; glassOff(rt, false);
        if (!rt.disposed) { rt.luluPose = null; me.position.set(was.x, 0, was.z); me.rotation.y = was.ry; rt.lock = false; }
        const s2 = CS().shift;
        if (s2 && s2.role === "corp") endShift(s2.back ? "done" : "walked");
    }
};
on("interior:leave", () => { WK.cur = null; WK.beat = ""; });
