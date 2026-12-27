// features/corporate/staff.js — 🏢 THE OFFICE'S PEOPLE, BY THE HOUR (golden rule 12: "people at desks doing things by the
// hour"; golden rule 11 (a): core/daytime › hourNow is the same hour on a friend's screen in the room — 0 messages).
// Each person in data.js › STAFF[co] has a day: [from hour, { at (a room spot) · sit · type (fingers on the keys) · phone
// (the receiver at the ear) · acts (gestures cycled) · walk [spot, spot] · off (not in) }]. Built on `interior:enter` when
// the room is this company's; ✋ each one for their line of the hour. work.js borrows a person for a scene (`busy`).
import { ctx, on } from "../../core/ctx.js";
import { current } from "../interiors/engine.js";
import { hourNow } from "../../core/daytime.js";
import { STAFF } from "./data.js";
import { AT, ROOM_ID, CUR, SEAT_Y } from "./room.js";

export const ST = { force: { hour: null }, people: {}, alt: false, stats: { built: 0, acts: 0, talks: 0 } };
/** A person's day today (`dayAlt` while ST.alt: she's the CEO — Mr. Gelt is "the board"). */
const dayOf = p => (ST.alt && p.dayAlt ? p.dayAlt : p.day);
const hour = () => (ST.force.hour != null ? ST.force.hour : hourNow());
/** Someone's slot right now. */
export function slotOf(p, h = hour()) { const day = dayOf(p); let s = day[0][1]; for (const [from, x] of day) if (h >= from) s = x; return s; }
/** Is person `id` in the office now (and where)? → the slot | null */
export function inNow(co, id, h = hour()) { const p = (STAFF[co] || []).find(x => x.id === id); if (!p) return null; const s = slotOf(p, h); return s.off ? null : s; }
const faceTo = (x, z, tx, tz) => Math.atan2(tx - x, tz - z);
/** The line a person says now (her extra handling in index.js). */
export function lineOf(p, s) { const k = s.walk ? "walk" : s.phone ? "phone" : s.at; return (p.L && (p.L[k] || p.L[s.at])) || "Busy! Busy is good."; }

function place(rt, st) {
    const s = st.cur, rec = st.rec, o = rec.p.obj;
    st.i = 0; st.t = 0.6 + Math.random() * 1.2; st.leg = 0;
    if (s.off) { o.visible = false; if (st.hot) st.hot.enabled = () => false; return; }
    o.visible = true;
    if (st.hot) st.hot.enabled = () => !st.busy && o.visible;
    const sp = AT[s.at || s.walk[0]] || { x: 0, z: 0 };
    o.position.set(sp.x, s.sit || sp.sit ? SEAT_Y : 0, sp.z);
    o.rotation.y = sp.ry != null ? sp.ry : 0;
    rec.pose = s.sit || sp.sit ? { sit: true } : {};
}
function tick(rt, st, p, dt, t) {
    if (st.busy) return;                                    // (work.js has them in a scene)
    if (st.talk && ctx.dialogOpen) return;
    st.talk = false;
    const s = slotOf(st.def);
    if (s !== st.cur) { st.cur = s; place(rt, st); }
    if (s.off) return;
    const o = p.obj, rec = st.rec;
    if (s.walk) {
        const sp = AT[s.walk[st.leg % s.walk.length]], dx = sp.x - o.position.x, dz = sp.z - o.position.z, m = Math.hypot(dx, dz);
        if (m > 0.08 && st.t <= 0) { const v = Math.min(m, 0.9 * dt); o.position.x += dx / m * v; o.position.z += dz / m * v; p.face(o.position.x + dx, o.position.z + dz, dt, 7); rec.pose = { walk: 0.9 }; }
        else if (m <= 0.08 && st.t <= 0) { rec.pose = {}; st.t = 2.5; if (s.acts && s.acts.length) { p.act(s.acts[st.i++ % s.acts.length]); ST.stats.acts++; } st.leg++; }
        else { st.t -= dt; }
    } else if (s.type || s.phone) {
        const a = p.limbs.Arm_R, b = p.limbs.Arm_L;
        if (s.type) {
            const k = (t % 5) < 3.4 ? 1 : 0;
            if (a) a.rotateX(-1.05 - k * Math.max(0, Math.sin(t * 13)) * 0.12);
            if (b) b.rotateX(-1.0 - k * Math.max(0, Math.sin(t * 13 + 1.7)) * 0.12);
        } else {
            // (the receiver at her ear, the other hand talking)
            if (a) { a.rotateX(-2.5); a.rotateZ(0.5); }
            if (b) b.rotateX(-0.9 - Math.max(0, Math.sin(t * 2.2)) * 0.35);
            if (p.limbs.Head) p.limbs.Head.rotateZ(0.12);
        }
    } else if (rec.pose.sit) {
        // (seated: a whole-body gesture tips a sitter back in her chair — they talk with their hands instead, a sip now and then)
        const a = p.limbs.Arm_R, b = p.limbs.Arm_L, k = Math.max(0, Math.sin(t * 2.1 + st.def.id.length));
        if (a) a.rotateX(-0.35 - k * 0.4); if (b) b.rotateX(-0.3 - Math.max(0, Math.sin(t * 1.7)) * 0.15);
        if (p.limbs.Head) p.limbs.Head.rotateY(Math.sin(t * 0.6 + st.def.id.length) * 0.35);
        if ((st.t -= dt) <= 0) { st.t = 2.6 + (st.i++ % 3) * 0.9; ST.stats.acts++; }
    } else if ((st.t -= dt) <= 0) {
        st.t = 2.6 + (st.i % 3) * 0.9;
        if (s.acts && s.acts.length) { p.act(s.acts[st.i++ % s.acts.length]); ST.stats.acts++; }
    }
    if (st.hot) { st.hot.x = o.position.x + (rec.pose.sit ? -Math.sin(o.rotation.y) * -0.7 : 0); st.hot.z = o.position.z + (rec.pose.sit ? Math.cos(o.rotation.y) * 0.7 : 0); }
}

/** Build a company's people in the room (once per visit). `talk(rt, p, slot)` = what their ✋ does (index.js). */
export function buildStaff(rt, co, talk) {
    ST.people = {};
    for (const def of STAFF[co] || []) {
        if (rt.byId[def.id]) continue;
        const st = { def, rec: null, cur: null, i: 0, t: 0, leg: 0, busy: false, hot: null, talk: false };
        try {
            st.rec = rt.person(def.id, def.model, { x: 0, z: 0, ry: 0 }, { name: def.name, colors: def.colors, collide: false, faceLulu: false,
                post: (p, dt, t) => { try { tick(rt, st, p, dt, t); } catch (e) { console.error("[corporate] staff", e); } } });
        } catch (e) { console.error("[corporate] staff", e); continue; }
        st.cur = slotOf(def); place(rt, st);
        if (!def.desk) st.hot = rt.hot({ id: "staff_" + def.id, x: st.rec.p.obj.position.x, z: st.rec.p.obj.position.z, r: 1.15, who: def.id,
            enabled: () => !st.busy && st.rec.p.obj.visible && !st.cur.off,
            label: () => `💬 ${def.name}`,
            action: r => { st.talk = true; ST.stats.talks++; return talk(r, st, slotOf(def)); } });
        place(rt, st);
        ST.people[def.id] = st;
        ST.stats.built++;
    }
}
/** Borrow a person for a scene (work.js): they stop their routine until `release`. */
export function borrow(id) { const st = ST.people[id]; if (st) st.busy = true; return st || null; }
export function release(id) { const st = ST.people[id]; if (!st) return; st.busy = false; const rt = current(); if (rt && !rt.disposed) place(rt, st); }
on("interior:leave", () => { ST.people = {}; });
export { ROOM_ID, CUR };
