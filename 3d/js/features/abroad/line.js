// features/abroad/line.js — 🧍 A REAL LINE THAT ISN'T DEAD TIME (the owner: "Waiting on line. Passport control.").
// People ahead of her on an instanced crowd (features/airport/terminal-crowd.js — a few draw calls for all of them); every
// `step` seconds the one at the desk leaves and everyone shuffles up, her too (a short auto-walk, only when she's in her
// place). Between steps she's FREE: ✋ the line-mates (each one somebody: data.js › L.mates), look round, step out — walk
// further than LINES.leave from her place and she's warned once, then she loses it. A line is never more than ~90 s.
//   const q = new Line(rt, crowd, { id, slot(i) → {x, z}, face, ahead, step, mates, onTurn(), onLost() })
//   q.join() · q.tick(dt) (the room's every()) · q.pos · q.done · q.dispose()
import { Vector3 } from "three";
import { pick } from "../interiors/engine.js";
import { L as LINES_L, LINES } from "./data.js";

export class Line {
    constructor(rt, crowd, o) {
        Object.assign(this, { rt, crowd, ahead: 4, step: 8, face: 0, mates: [], onTurn: null, onLost: null, exit: null }, o);
        this.q = []; this.pos = -1; this.t = 0; this.done = false; this.warned = false; this.hots = [];
    }
    /** Fill the line (people ahead + her place at the back) and walk her to it. */
    join() {
        const rt = this.rt, C = this.crowd;
        const mates = this.mates.slice();
        for (let i = 0; i < this.ahead; i++) {
            const s = this.slot(i), m = i >= 1 && mates.length ? mates.shift() : null;
            const a = C.add({ look: m ? m.look : (i % 3 === 2 ? "kid" : i % 2 ? "woman" : "man"), x: s.x, z: s.z, ry: this.face, bag: !m || m.id === "nine", top: m ? m.top : undefined, seed: 0.19 * (i + 1) + 0.07, named: !!m });
            a.mate = m;
            this.q.push(a);
            if (m) {
                const h = rt.hot({ id: `line_${this.id}_${m.id}`, x: s.x, z: s.z, r: 1.0, label: `💬 ${m.name}`, action: async r => {
                    a.talkT = 99; a.faceTo = r.lulu.obj.position;
                    await r.say(m.name, pick(m.lines), { emoji: "🧳", color: "#5D4037" });
                    a.talkT = 0; a.faceTo = null;
                } });
                h.agent = a;
                this.hots.push(h);
            }
        }
        this.pos = this.q.length;
        const me = this.slot(this.pos);
        this.t = this.step;
        return rt.walkTo(me.x, me.z, 4).then(() => { if (!rt.disposed) { rt.lulu.obj.rotation.y = this.face; rt.bubble(LINES_L.lineIn, rt.lulu.obj, 2.6); } });
    }
    /** Her place's spot now. */
    get here() { return this.slot(Math.max(0, this.pos)); }
    /** Every tick (from the room's timer): the hotspots follow their people; a step every `step` s. */
    tick(dt) {
        if (this.done || this.pos < 0) return;
        const rt = this.rt;
        for (const h of this.hots) if (h.agent && !h.agent.gone) { h.x = h.agent.x; h.z = h.agent.z; }
        // out of her place?
        const L = rt.lulu.obj.position, me = this.here, off = Math.hypot(L.x - me.x, L.z - me.z);
        // (not while the game itself is still walking her to her place: she was told off for leaving a line she was only just joining)
        if (off > LINES.leave && !rt.auto) {
            if (!this.warned) { this.warned = true; this.warnT = 6; rt.bubble(LINES_L.lineLeft, rt.lulu.obj, 2.4); }
            else if ((this.warnT -= dt) <= 0) { this.lose(); return; }
        } else if (off < 1.2) this.warned = false;
        // (in her place she looks up the line: the lens stayed in front of it, and for the whole wait she stood hidden behind the people ahead of her)
        const see = off < 1.4 && !rt.auto && !rt.active && !this.done, f0 = this.slot(0);
        if (see && !rt.focusAt) rt.focusAt = this.eye = new Vector3(f0.x, 1.2, f0.z); else if (!see) this.unsee();
        if ((this.t -= dt) > 0) return;
        this.t = this.step;
        // the one at the desk leaves; everyone shuffles up
        const first = this.q.shift();
        if (first) {
            const ex = this.exit || { x: first.x + 2.5, z: first.z + 2.5 };
            this.crowd.walkTo(first, ex.x, ex.z, 1.4).then(() => this.crowd.remove(first));
            const H = this.rt.hots; this.hots = this.hots.filter(h => { if (h.agent !== first) return true; const i = H.indexOf(h); if (i >= 0) H.splice(i, 1); return false; });
        }
        this.q.forEach((a, i) => { const s = this.slot(i); this.crowd.walkTo(a, s.x, s.z, 1.1).then(() => { a.ry = this.face; }); });
        this.pos = this.q.length;
        const s = this.slot(this.pos);
        if (off < 1.4 && !rt.busy && !rt.auto && !rt.active) rt.walkTo(s.x, s.z, 2).then(() => { if (!rt.disposed) rt.lulu.obj.rotation.y = this.face; });
        if (this.pos === 0) { this.done = true; this.cleanup(); if (this.onTurn) this.onTurn(); }
        else if (Math.random() < 0.3) rt.bubble(pick(LINES_L.lineThings), rt.lulu.obj, 2.2);
    }
    lose() {
        this.done = true;
        this.rt.bubble(LINES_L.lineLost, this.rt.lulu.obj, 2.6);
        this.cleanup();
        if (this.onLost) this.onLost();
    }
    unsee() { if (this.eye && this.rt.focusAt === this.eye) this.rt.focusAt = null; this.eye = null; }
    cleanup() { this.unsee(); const H = this.rt.hots; for (const h of this.hots) { const i = H.indexOf(h); if (i >= 0) H.splice(i, 1); } this.hots.length = 0; }
    /** The line's people go (the room is closing / she gave up). */
    dispose() { this.cleanup(); for (const a of this.q) this.crowd.remove(a); this.q.length = 0; this.done = true; }
}
