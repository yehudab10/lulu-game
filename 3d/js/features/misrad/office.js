// features/misrad/office.js — 🪟 WHAT HAPPENS IN THE OFFICE (roadmap 107): the line that only rules.js can see, the people in it, the two windows, Geula, the
// potato, and what's missing at the very end. She is never asked to wait: while the line moves she can learn how Geula takes her tea, fill in the form, find
// a pen, stop somebody who "only has a question", take a place, cut a potato. The line stands still while somebody is talking to her.
import * as THREE from "three";
import { ctx, emit } from "../../core/ctx.js";
import * as H from "../../hud.js";
import { tone, noise } from "../interiors/fx.js";
import { Beat, ringOf, Lens, up as tall } from "../bigjobs/room.js";
import { Bag, board, words } from "../works/parts.js";
import { mates } from "../together/rooms.js";
import * as R from "./rules.js";
import * as M from "./state.js";
import { PAPERS as OWN } from "./data.js";
import { CAST, LAST, DUDI, BELLA, GEULA, TEA, TALK, PLACE, ROOM as RL, EXTRA, POTATO } from "./lines.js";

/** The paper a file is about: one of hers, or what somebody hired her for. */
const PAPERS = new Proxy(OWN, { get: (o, k) => (k === "errand" ? { name: (M.S.errand || {}).what || "somebody's paper", row: (M.S.errand || {}).what ? `For ${M.S.errand.first}: ${M.S.errand.what}` : "", fee: 0, ask: "And you are…? No, you're not. But it says here that you are." } : o[k]) });
const pick = M.pick, she = d => d.key === "npcWoman", cap = s => s[0].toUpperCase() + s.slice(1), LULU = R.LULU;
const O = d => ({ emoji: d.emoji || "🪑", color: d.color || (d.colors && d.colors.Top) || "#6D4C41" });
/** tests + pictures: auto = 0…1 how well the hand games go · speed = how fast the line moves · cut = false: nobody tries it */
export const OX = { auto: null, speed: 1, cut: true, office: null };

export class Office {
    constructor(rt, o) {
        Object.assign(this, o); this.rt = rt; OX.office = this; this.q = {}; this.t = 0; this.lens = new Lens(rt); this.ring = ringOf(rt, 0.34); this.ring.g.rotation.y = Math.PI; this.ring.g.visible = false; rt.add(this.ring.g);
        // (online: the same for everybody who walks in. Dice of their own, and each person made on dice of theirs — Room.fixed)
        rt.fixed("office", () => this.deal()); this.idleT = 9;
        this.spots(); this.card();
    }
    /** Who is here, on which chair, in what order; what each knows. A phone on LOW shows two people fewer: they only sit, the line is the same. */
    deal() {
        const all = R.shuffle(Math.random, CAST.map(c => c.id)), cast = all.slice(0, 8), more = all.slice(8, this.cast), n = R.int(Math.random, M.S.file ? R.TUNE.again : R.TUNE.first);
        this.line = new R.Line(Math.random, cast, Math.max(3, n)); this.away0 = this.line.away;
        // everybody who is in sits wherever there was a chair
        const seats = R.shuffle(Math.random, this.SEATS), in8 = R.shuffle(Math.random, [...this.line.order, ...this.line.rest]); this.free = seats.slice(); for (const id of [...in8, ...more]) this.rt.fixed("sit:" + id, () => this.sit(id, this.free.pop())); this.line.rest.push(...more);
        this.win = { st: "gap", t: 5, id: null }; this.cuts = R.int(Math.random, R.TUNE.cuts); this.cutT = R.between(Math.random, R.TUNE.gap); this.cutter = null; this.cup = null; this.pen = 0; this.potato = 0; this.persona = null;
        // who knows what: her tea (three people, a part each), a pen, a place for somebody
        this.tea = { herb: pick(Object.keys(TEA.herb)), sugar: pick(Object.keys(TEA.sugar)), glass: pick(Object.keys(TEA.glass)) }; this.told = {};
        const who = R.shuffle(Math.random, in8); this.knows = {}; ["herb", "sugar", "glass"].forEach((k, i) => { this.knows[who[i]] = k; }); this.penBy = who[3]; this.placeBy = this.line.order[Math.min(1, this.line.order.length - 1)];
    }
    get file() { return M.S.file; }
    get busy() { return !!(this.rt.mode || this.rt.asking || ctx.dialogOpen || this.hold); }
    // ── the people ──
    sit(id, seat) { this.q[id] = this.put(id, seat); this.hotOf(id); }
    hotOf(id) { const q = this.q[id], rt = this.rt; q.hot = rt.hot({ id: "p_" + id, x: q.seat.x, z: q.seat.z, r: 1.5, who: "c_" + id, track: true, label: () => (this.cutter && this.cutter.c.id === id && !this.cutter.said ? "Say something" : `💬 ${q.def.name}`), enabled: () => !!this.q[id] && !q.mv, action: () => this.talk(id) }); }
    /** Gone out of the door. */
    drop(id) { const q = this.q[id], rt = this.rt; if (!q) return; q.p.obj.removeFromParent(); rt.people = rt.people.filter(x => x !== q); delete rt.byId["c_" + id]; rt.hots = rt.hots.filter(h => h !== q.hot); if (q.seat && !q.seat.stand) this.free.push(q.seat); delete this.q[id]; }
    walk(q, pts, then, sp = 1.9) { q.pose = { walk: sp }; q.collide = false; q.mv = { pts: pts.slice(), sp, then }; }
    /** From where they are to window n (off: how far to the side they stand). */
    toWin(q, n, off, then) { const x = this.WIN[n] + off, o = q.p.obj.position, a = q.seat && !q.seat.stand ? [q.seat.out] : [], s = o.x >= 0 ? 3.4 : -3.4; if (o.z < 0.4 && Math.abs(o.x) < 3.4) a.push([s, Math.min(-2.2, o.z)], [s, 1.2]); else if (o.z < 0.4) a.push([Math.sign(o.x) * 3.6, 1.2]); a.push([x, 3.25]); this.walk(q, a, then); }
    toDoor(q, then) { const s = q.p.obj.position.x >= 0 ? 3.4 : -3.4; this.walk(q, [[s, 1.6], [s, -2.6], [0, -this.RM.D / 2 + 0.3]], then, 2.1); }
    toSeat(q, then) { const e = q.seat, s = e.x >= 0 ? 3.4 : -3.4, a = e.z < -1 && Math.abs(e.x) < 3 ? [[s, 1.2], [s, -2.2]] : []; a.push(e.out); this.walk(q, a, () => { q.p.obj.position.set(e.x, 0, e.z); q.p.obj.rotation.y = e.ry; q.pose = { sit: true }; if (then) then(); }); }
    say(id, t, s) { const q = this.q[id]; if (q && t) this.rt.bubble(t, q.p.obj, s || Math.max(2.4, t.length / 17), { hold: true }); }
    clerk(id, t, s) { const q = this.rt.byId[id]; if (q) this.rt.bubble(t, q.p.obj, s || Math.max(2, t.length / 17)); }
    room(t) { const near = Object.values(this.q).filter(q => !q.mv && !(this.cutter && this.cutter.c.id === q.def.id)); const q = near.length ? pick(near) : null; if (q) { this.rt.bubble(t, q.p.obj, Math.max(2.6, t.length / 17), { hold: true }); q.p.act(pick(["shrug", "point", "no"])); } }
    me(t, s) { this.rt.bubble(t, this.rt.lulu.obj, s || Math.max(2.4, t.length / 17)); }
    look(x, z) { for (const q of Object.values(this.q)) if (!q.mv) q.p.lookAt(x, z, 3); }

    // ═══ THE LINE ═══
    tick(dt) {
        const rt = this.rt; this.t += dt;
        for (const q of Object.values(this.q)) this.step(q, dt);
        if (this.glass) this.glass.tick(dt);
        if (this.busy || rt.leaving) return;
        const L = this.line, W = this.win, d = dt * OX.speed; W.t -= d; this.idleT -= dt;
        if (W.st === "gap" && W.t <= 0) this.next();
        else if (W.st === "serve" && W.t <= 0) { const q = this.q[W.id]; W.id = null; if (q) this.toDoor(q, () => this.drop(q.def.id)); this.gap(1.6); }
        else if (W.st === "hers") {
            const n = W.t0 - W.t; if (n > 4.5 && !W.nu) { W.nu = 1; this.clerk("dudi", pick(DUDI.nu)); this.look(rt.lulu.obj.position.x, rt.lulu.obj.position.z); const b = CAST.find(c => c.id === L.behind); if (b) this.room(pick(RL.yours).replace("{who}", b.who)); }
            if (W.t <= 0) { const id = L.slept(); emit("misrad:slept", {}); if (id && this.q[id]) { this.say(id, pick(RL.slept)); this.serve(id); } else { this.clerk("dudi", pick(DUDI.nu)); W.t = W.t0; } }
        }
        // somebody gets up who shouldn't (or should)
        if (this.cutter) { const C = this.cutter; if (C.there && !C.said && (C.t -= dt) <= 0) this.settle(false); }
        else if (OX.cut && this.cuts > 0 && L.in && W.st === "serve" && W.t > 4 && (this.cutT -= d) <= 0) { this.cutT = R.between(Math.random, R.TUNE.gap); const c = L.cut(); if (c) { this.cuts--; this.cut(c); } }
        // he calls when she's next: there is no worse moment
        if (L.in && L.order[0] === LULU && W.st === "serve" && !this.rang && ctx.guys && ctx.guys.waiting) { const id = ctx.guys.waiting(true); if (id) { this.rang = 1; this.hold = 1; this.me(pick(["Not NOW…", "Of course. NOW."]), 2); rt.wait(1.4).then(() => ctx.guys.ring(id)).then(w => { if (w === "coming") this.me("My PLACE. I'm giving up my PLACE.", 3); }).catch(e => console.error(e)).finally(() => { this.hold = 0; }); } }
        if (this.idleT <= 0) { this.idleT = 11 + Math.random() * 9; const ids = Object.values(this.q).filter(q => !q.mv && q.pose.sit); if (ids.length && !this.cutter) { const q = pick(ids); rt.bubble(Math.random() < 0.5 ? pick(q.def.chat) : pick(RL.idle), q.p.obj, 3.4); } }
    }
    gap(t) { this.win.st = "gap"; this.win.t = t; this.win.id = null; this.win.nu = 0; }
    step(q, dt) {
        const m = q.mv; if (!m) return; const o = q.p.obj.position, p = m.pts[0]; if (!p) { q.mv = null; q.pose = {}; if (m.then) m.then(); return; }
        const dx = p[0] - o.x, dz = p[1] - o.z, l = Math.hypot(dx, dz), s = m.sp * dt * Math.max(1, OX.speed); if (l <= s) { o.x = p[0]; o.z = p[1]; m.pts.shift(); return; }
        o.x += dx / l * s; o.z += dz / l * s; q.p.face(p[0], p[1], dt, 9);
    }
    next() {
        const id = this.line.call(); if (id == null) { this.win.st = "gap"; this.win.t = 7; if (Math.random() < 0.4) this.clerk("dudi", "Next! …Nobody? In THIS city?"); return; }
        this.clerk("dudi", pick(DUDI.next)); tone(620, 0.12, "triangle", 0.07, 820);
        if (id === LULU) { const friend = mates().length ? 1.8 : 1; this.win = { st: "hers", t: R.TUNE.answer * friend, t0: R.TUNE.answer * friend, id: null, nu: 0 }; emit("misrad:hers", {}); return; }
        this.serve(id);
    }
    serve(id) { const q = this.q[id], W = this.win; if (!q) { this.line.serve(id); return this.gap(0.5); } this.line.serve(id); W.st = "walk"; W.id = id; W.t = 99; this.say(id, q.def.up, 2.6); this.toWin(q, 4, 0, () => { q.p.obj.rotation.y = 0; q.pose = { talk: true }; if (W.id !== id) return; W.st = "serve"; W.t = R.between(Math.random, R.TUNE.serve); }); }
    /** Whoever is at the window makes room for her. */
    clear() { const id = this.win.id, q = id && this.q[id]; this.win.id = null; if (q) this.rt.wait(0.8).then(() => { if (this.q[id]) this.toDoor(q, () => this.drop(id)); }); }
    /** Somebody goes up out of turn: a second to remember who they are, and to open her mouth. */
    cut(c) {
        const d = CAST.find(x => x.id === c.id), C = this.cutter = { c, t: R.TUNE.speak, there: false, said: false };
        if (!this.q[c.id]) { this.q[c.id] = this.put(c.id, { x: 0, z: -this.RM.D / 2 + 0.4, ry: 0, out: [0, -4.6], stand: true }); this.hotOf(c.id); }
        const q = this.q[c.id]; emit("misrad:cut", { id: c.id, kind: c.kind, fair: c.fair }); this.toWin(q, 4, 1.05, () => { q.p.obj.rotation.y = -0.6; C.there = true; this.say(c.id, c.kind === "back" ? d.back : d.question, 4); tone(420, 0.1, "sine", 0.06, 380); this.look(q.p.obj.position.x, q.p.obj.position.z); });
    }
    settle(spoke) {
        const C = this.cutter; if (!C || C.said) return; C.said = true; const c = C.c, q = this.q[c.id], what = this.line.settle(c, spoke), S_ = q && she(q.def); this.cutter = null; emit("misrad:settle", { what, fair: c.fair });
        const say = { sent: RL.sent, shame: S_ ? RL.shameShe : RL.shame, through: S_ ? RL.throughShe : RL.through, alone: RL.alone, fine: RL.fine }[what]; this.room(pick(say)); if (!q) return;
        if (what === "sent") { this.say(c.id, q.def.sent); q.p.act("shrug"); const e = q.seat.stand ? this.free.pop() || this.SEATS[0] : q.seat; q.seat = e; this.rt.wait(1.2).then(() => { if (this.q[c.id]) this.toSeat(q); }); tone(740, 0.16, "triangle", 0.08, 980); }
        else if (what === "shame") { tone(200, 0.4, "sawtooth", 0.06, 120); this.rt.lulu.act("facepalm"); }
    }
    // ── "Who's last?" ──
    async ask() {
        const rt = this.rt, L = this.line; if (L.in) return this.room(pick(LAST.again)); this.me(LAST.lulu, 2); rt.lulu.act("wave"); await rt.wait(0.9); if (rt.disposed) return;
        const a = L.join(); if (!a.last) { this.room(LAST.none); return; } const q = this.q[a.last], d = q.def, aw = a.away && CAST.find(c => c.id === a.away); q.p.act("wave"); this.look(q.p.obj.position.x, q.p.obj.position.z);
        await rt.say(cap(d.who), pick(LAST.me) + (aw ? " " + pick(she(aw) ? LAST.awayShe : LAST.away).replace("{away}", aw.who) : ""), Object.assign(O(d), { person: q })); if (rt.disposed) return; this.me(pick(LAST.noted), 3.4); emit("misrad:joined", { behind: a.last, away: a.away });
    }

    // ═══ TALKING TO SOMEBODY IN IT ═══
    async talk(id) {
        const rt = this.rt, q = this.q[id]; if (!q) return; const d = q.def, o = Object.assign(O(d), { person: q }), L = this.line;
        if (this.cutter && this.cutter.c.id === id && !this.cutter.said) { this.me(pick(RL.lulu), 1.8); rt.lulu.act("point"); await rt.wait(0.7); return this.settle(true); }
        if (this.persona == null && id === this.placeBy && L.order.includes(id) && !this.placeAsked) { this.placeAsked = 1; return this.place(id, o); }
        const f = this.file, keys = ["before", "why"]; if (Object.keys(this.told).length < 3) keys.push("tea"); if (f && f.extra === "pen" && !this.pen) keys.push("pen"); if (this.pen === 2 && id === this.penBy) keys.push("pen"); keys.push("swap", "bye");
        const i = await rt.choose(d.name, pick(TALK.ask), keys.map(k => TALK.opts[k]), o), k = keys[i]; if (rt.disposed || !k || k === "bye") return;
        if (k === "before") return rt.say(d.name, pick(!L.in ? TALK.beforeNone : L.order.indexOf(id) >= 0 && L.order.indexOf(id) < L.order.indexOf(LULU) ? TALK.beforeYes : TALK.beforeNo), o);
        if (k === "why") { await rt.say(d.name, d.why, o); if (!rt.disposed) this.say(id, pick(d.chat), 3.6); return; }
        if (k === "tea") { const p = this.knows[id]; if (!p) return rt.say(d.name, pick(TALK.dunno), o); this.told[p] = 1; const x = TEA[p][this.tea[p]]; return rt.say(d.name, pick(TEA.know[p]).replace("{x}", x).replace("{X}", cap(x)), o); }
        if (k === "pen") { if (this.pen === 2) { this.pen = 3; return rt.say(d.name, EXTRA.pen.back, o); } if (id !== this.penBy && this.q[this.penBy]) return rt.say(d.name, pick(TALK.penNo) + ` Ask ${CAST.find(c => c.id === this.penBy).who}.`, o); this.penBy = id; this.pen = 1; return rt.say(d.name, pick(TALK.penYes), o); }
        return rt.say(d.name, pick(PLACE.no), o);
    }
    async place(id, o) {
        const rt = this.rt, d = this.q[id].def, P = { full: `${d.name} ${pick(PLACE.families)}`, mother: pick(PLACE.mothers), street: pick(PLACE.streets) }, fill = t => t.replace(/\{(full|mother|street)\}/g, (m, k) => P[k]);
        const i = await rt.choose(d.name, fill(PLACE.offer), PLACE.opts, o); if (rt.disposed || i !== 0) return; if (!this.line.swap(id)) return; this.persona = P; this.placed = 1;
        const q = this.q[id]; await rt.say(d.name, fill(PLACE.got), o); if (!rt.disposed && q) this.toDoor(q, () => this.drop(id)); emit("misrad:place", { id });
    }

    // ═══ THE WINDOWS ═══
    async window4() {
        const rt = this.rt, L = this.line, W = this.win, q = rt.byId.dudi, o = Object.assign(O(DUDI), { person: q });
        if (this.fetch) return this.finish(o);                      // (he's holding the window for her)
        if (W.st === "hers" || (L.in && L.hers && W.st === "gap")) { L.serve(LULU); L.in = false; return this.mine(o); }
        const opts = ["\"It's my turn.\"", "\"I only have a question.\"", "Say a name", "‹ Sorry"], can = !!(ctx.guys && ctx.guys.on && this.canName()), list = can ? opts : [opts[0], opts[1], opts[3]];
        const i = await rt.choose(DUDI.name, pick(DUDI.line), list, o); if (rt.disposed) return; const w = list[i];
        if (w === opts[0]) { if (!L.in) { await rt.say(DUDI.name, pick(DUDI.sorry), o); return this.room(pick(TALK.beforeNone)); } const r = L.tooEarly(); emit("misrad:early", { r }); tone(180, 0.4, "sawtooth", 0.06, 110); return this.room(pick(r === "laugh" ? RL.laugh : RL.back)); }
        if (w === opts[1]) {                                          // (she's the one with the question now)
            if (M.roll() < 0.2 + 0.15 * L.trust && W.st !== "hers") { L.trust = 0; if (L.in) { const k = L.order.indexOf(LULU); if (k >= 0) L.order.splice(k, 1); L.in = false; } this.room(pick(RL.cheat)); M.S.cheat = (M.S.cheat | 0) + 1; emit("misrad:cheated", {}); await this.mine(o); if (!rt.disposed) this.room(pick(RL.cheated)); return; }
            if (L.in) L.toBack(); L.trust = 0; tone(180, 0.4, "sawtooth", 0.06, 110); return this.room(pick(RL.back));
        }
        if (w === opts[2]) return this.name(o);
    }
    canName() { return ctx.guys.all().some(g => ctx.guys.standing(g.id) !== "never"); }
    async name(o) {
        const rt = this.rt, r = await ctx.guys.drop("window", { name: DUDI.name, emoji: DUDI.emoji, color: DUDI.color, person: rt.byId.dudi }); if (rt.disposed || !r) return; if (!r.ok) { if (this.line.in) this.line.toBack(); return; }
        this.clear(); this.win.st = "gap"; this.win.t = 6; this.room(pick(RL.guy)); if (this.line.in) { const k = this.line.order.indexOf(LULU); if (k >= 0) this.line.order.splice(k, 1); this.line.in = false; } if (!this.file && !await this.form(o)) return; if (rt.disposed) return; await rt.say(DUDI.name, r.id === "zvika" ? pick(DUDI.guy) : "For him? For HIM I have the other stamp in my drawer. Don't tell Bella.", o); if (rt.disposed) return; this.stamp(2); this.stamp(4); this.file.how = "guy"; await this.extra(o);
    }
    /** Which paper is it about? (what somebody sent her for first; the chair is always there) → the file */
    async form(o, who = DUDI.name) {
        const rt = this.rt, E = M.S.errand, keys = Object.keys(PAPERS).filter(p => !M.has(p) && (M.S.wants[p] || p === "chair")); if (E && !E.done) keys.unshift("errand"); if (!keys.length) { await rt.say(who, DUDI.none, o); return null; }
        const i = await rt.choose(who, who === DUDI.name ? pick(DUDI.hello) : "Which form?", keys.map(k => PAPERS[k].row).concat(["‹ Nothing yet"]), o); if (rt.disposed || !(i >= 0 && i < keys.length)) return null; const p = keys[i];
        M.S.file = { paper: p, two: 0, four: 0, fake: 0, q: 1, extra: pick(["form", "photo", "mother", "pen"]), ok: 0, no2: 0, no4: 0, how: "", t: 0 }; M.saveSoon(); await rt.say(who, who === DUDI.name ? PAPERS[p].ask : `${cap(PAPERS[p].name)}. Eleven questions. Nine of them are "why."`, o); this.card(); emit("misrad:file", { paper: p }); return M.S.file;
    }
    stamp(n, fake = false) { const f = this.file; f[n === 2 ? "two" : "four"] = 1; if (fake) f.fake = 1; M.saveSoon(); this.card(n); tone(90, 0.16, "sine", 0.3, 50); noise(0.09, 0.12, 500); }
    /** She's at Window 4, and it's her turn. */
    async mine(o) {
        const rt = this.rt; this.hold = 1; this.clear(); this.win.st = "lulu"; try {
            if (this.persona) { const P = this.persona; this.persona = null; for (const k of ["mother", "street"]) { const all = R.shuffle(Math.random, (k === "mother" ? PLACE.mothers : PLACE.streets).filter(x => x !== P[k])).slice(0, 2).concat([P[k]]).sort(); const i = await rt.choose(DUDI.name, PLACE.ask[k].replace("{full}", P.full), all, o); if (rt.disposed) return; if (all[i] !== P[k]) { await rt.say(DUDI.name, DUDI.wrongName, o); emit("misrad:notyou", {}); return this.away(2, false); } } await rt.say(DUDI.name, DUDI.rightName, o); if (rt.disposed) return; }
            if (!this.file && !await this.form(o)) return; if (rt.disposed) return; const f = this.file;
            if (f.paper === "errand" && !f.who) {                     // (it isn't her paper: who is she today? A wrong answer costs time, and the client hears of it)
                const P = M.S.errand.persona; for (const k of ["mother", "street"]) for (;;) { const all = R.shuffle(Math.random, (k === "mother" ? PLACE.mothers : PLACE.streets).filter(x => x !== P[k])).slice(0, 2).concat([P[k]]).sort(), i = await rt.choose(DUDI.name, PLACE.ask[k].replace("{full}", P.full), all, o); if (rt.disposed) return; if (all[i] === P[k]) break; M.S.errand.wrong++; await rt.say(DUDI.name, "It says something else here. …Think. It's YOU we're talking about.", o); if (rt.disposed) return; }
                f.who = 1; M.saveSoon(); await rt.say(DUDI.name, DUDI.rightName, o); if (rt.disposed) return;
            }
            if (f.two && f.four) { if (f.fake && !await this.lamp(o)) return; return rt.disposed ? null : this.extra(o); }
            if (f.no2) { const i = await rt.choose(DUDI.name, pick(DUDI.again2), [DUDI.together, "‹ I'll go ask her again"], o); if (rt.disposed) return; if (i === 0) { await this.three(o); if (rt.disposed) return; f.how = "together"; return this.extra(o); } return this.away(2); }
            f.no4 = 1; M.saveSoon(); await rt.say(DUDI.name, pick(DUDI.ask2), o); if (!rt.disposed) this.away(3);
        } finally { this.hold = 0; if (this.win.st === "lulu") this.gap(2.4); }
    }
    /** Out of the line again: some who left come back with another form, and she has to ask who's last. */
    away(n, stay = true) { const L = this.line, back = R.shuffle(Math.random, CAST.map(c => c.id).filter(id => !this.q[id] && id !== L.away && id !== L.out)).slice(0, Math.max(0, n + 1 - L.order.length - L.rest.length)); for (const id of back) { const s = this.free.pop(); if (!s) break; this.sit(id, s); } L.leave(n, back.filter(id => this.q[id])); this.cuts = Math.max(this.cuts, stay ? 1 : 0); this.rang = 0; emit("misrad:sent", {}); }
    /** A homemade lion, held up to the light. */
    async lamp(o) {
        const rt = this.rt, f = this.file; await rt.say(DUDI.name, pick(DUDI.lamp), o); if (rt.disposed) return false; const bad = M.roll() < R.caughtP(f.q, 0, false);
        if (!bad) { await rt.say(DUDI.name, DUDI.passed, o); return !rt.disposed; }
        f.two = f.four = f.fake = 0; M.S.forged = 1; M.S.torn++; M.saveSoon(); this.card(); this.potato = 0; tone(160, 0.6, "sawtooth", 0.08, 80); await rt.say(DUDI.name, pick(DUDI.caught), o); if (rt.disposed) return false; await rt.say(GEULA.name, GEULA.scratch, Object.assign(O(GEULA), { person: rt.byId.geula })); this.line.trust = 0; emit("misrad:potato", { how: "caught" }); try { ctx.react && ctx.react.did && ctx.react.did("potatoStamp", { crooked: 1 }, [], "street"); } catch (e) { /* no react */ } if (rt.disposed) return false;
        // (once is a joke; twice in a day and Dudi calls the station: features/iltrouble)
        const d = new Date().toDateString(), n = M.S.spudDay === d ? (M.S.spuds | 0) + 1 : 1; M.S.spudDay = d; M.S.spuds = n; M.saveSoon();
        if (n >= 2 && ctx.abroad && ctx.abroad.trouble) { await rt.say(DUDI.name, DUDI.again, o); if (rt.disposed) return false; emit("misrad:potato", { how: "station" }); if (ctx.abroad.trouble({ what: "a stamp carved from a potato", kind: "paper", who: "Dudi", cost: 90 })) return false; }
        this.away(3); return false;
    }
    /** What's missing at the very end. */
    async extra(o) {
        const rt = this.rt, f = this.file; if (f.ok) return this.finish(o); this.hold = 1; try { await rt.say(DUDI.name, DUDI.extra[f.extra], o); if (rt.disposed) return; if (f.extra === "mother") { await this.ima(o); if (rt.disposed) return; f.ok = 1; return await this.finish(o); } this.clerk("dudi", pick(DUDI.hold), 3); this.fetch = f.extra; this.win.st = "wait"; } finally { this.hold = 0; }
    }
    async ima(o) { const rt = this.rt, E = EXTRA.mother, i = await rt.choose(E.who, E.ask, E.opts, { emoji: "👩", color: "#EC407A" }); if (rt.disposed) return; await rt.say(E.who, E.say[i === 1 ? 1 : 0], { emoji: "👩", color: "#EC407A" }); if (!rt.disposed) await rt.say(DUDI.name, E.ok, o); }
    async finish(o) {
        const rt = this.rt, f = this.file; if (!f) { this.fetch = null; this.win.st = "gap"; this.win.t = 1; return; } if (f.extra === "pen" && this.pen === 1) { this.pen = 2; f.ok = 1; await rt.say(DUDI.name, EXTRA.pen.ok, o); if (rt.disposed) return; } if (!f.ok) return rt.say(DUDI.name, DUDI.extra[f.extra], o);
        this.hold = 1; try {
            const P = PAPERS[f.paper], i = !P.fee ? 0 : await rt.choose(DUDI.name, DUDI.fee.replace(/\{n\}/g, P.fee), [`Pay · ${P.fee} 💰`, "‹ Not now"], o); if (rt.disposed) return; if (P.fee && (i !== 0 || !rt.pay(P.fee))) { await rt.say(DUDI.name, DUDI.broke, o); this.fetch = null; this.gap(1); return; }
            const fake = !!f.fake, how = f.how || (fake ? "potato" : "geula"); if (f.paper === "errand") { Object.assign(M.S.errand, { done: 1, fake: fake ? 1 : 0, q: f.q }); } else M.give(f.paper, fake ? "homemade" : "real", f.q); M.S.file = null; M.S.done++; M.saveSoon(); this.fetch = null; this.card(); for (const k of [0, 0.35]) rt.wait(k).then(() => { tone(90, 0.16, "sine", 0.3, 50); noise(0.09, 0.12, 500); }); rt.byId.dudi.p.act("give");
            await rt.say(DUDI.name, pick(DUDI.done), o); if (rt.disposed) return; const L = rt.lulu.obj.position; rt.burst(new THREE.Vector3(L.x, 1.7, L.z), undefined, 26, 2.6, 0.06); [523, 659, 784, 1047].forEach((n, k) => tone(n, 0.2, "triangle", 0.1, 0, k * 0.1)); rt.lulu.act("show"); for (const q of Object.values(this.q)) if (!q.mv) q.p.act("clap"); this.room(pick(RL.clap)); this.me(f.paper === "errand" ? `One paper for ${M.S.errand.first}. Out, before they find something else.` : fake ? "I have a permit. It's a little bit starchy." : "A real paper. With two stamps. I'm going to frame it. I'm going to frame the FRAME.", 4); emit("misrad:done", { paper: f.paper, fake, how }); this.gap(3);
        } finally { this.hold = 0; if (this.win.st === "wait" && !this.fetch) this.gap(2); }
    }
    async window2() {
        const rt = this.rt, f = this.file, o = Object.assign(O(BELLA), { person: rt.byId.bella }); if (!f) return rt.say(BELLA.name, pick(BELLA.idle), o); if (f.two && f.four) return rt.say(BELLA.name, BELLA.done, o); await rt.say(BELLA.name, pick(f.no2 ? BELLA.again : BELLA.first), o); if (!f.no2) { f.no2 = 1; M.saveSoon(); emit("misrad:bella", {}); }
    }
    /** ONE… TWO… both stamps come down together. */
    async three(o) {
        const rt = this.rt, a = rt.byId.dudi, b = rt.byId.bella, mid = (this.WIN[2] + this.WIN[4]) / 2; let tries = 0, res = "", t = 0, said = 0; const beat = 0.95, at = beat * 3, S = this.stamps || (this.stamps = this.twoStamps());
        const T = tall(); this.lens.set([mid, T ? 2.5 : 2.0, T ? -0.4 : 0.6], [mid, 1.75, 4.6], T ? 76 : 50); this.lens.hold(); this.ring.g.position.set(mid, 1.75, 3.4); rt.lulu.obj.visible = !T; rt.lulu.obj.position.set(mid + 1.6, 0, 2.7); rt.lulu.obj.rotation.y = 0; S.g.visible = true;
        await rt.runMode({ tap: true, prompt: () => (res ? "" : "Three!"), update: (r, dt, P) => {
            if (res) { t += dt; S.set(res === "both" ? 0 : t < 0.2 ? 0 : 1); if (t < 1.5) return false; if (res === "both") return true; res = ""; t = 0; said = 0; return false; }
            t += dt; const n = Math.floor(t / beat); if (n > said && n <= 2) { said = n; rt.bubble(n === 1 ? "ONE…" : "TWO…", (n === 1 ? a : b).p.obj, 0.9, { hold: true }); tone(330 + n * 60, 0.12, "triangle", 0.1); } S.set(1 + Math.sin(t * 6) * 0.03); this.ring.set(Math.min(1, t / at), dt, true);
            const auto = OX.auto != null && t >= at + (1 - OX.auto) * 0.4, press = OX.auto != null ? auto : !!(P.interact || P.confirm);
            if ((press && t > beat * 0.6) || t > at + 0.45) { const good = Math.abs(t - at) < 0.2 + tries * 0.07 && t <= at + 0.45, ok = good || ++tries >= 4; t = 0; res = ok ? "both" : "no"; this.ring.hit(ok); tone(ok ? 90 : 150, 0.25, "sine", 0.3, 50); noise(0.12, 0.14, 500); this.lens.shake = ok ? 1 : 0.3; rt.bubble(good ? pick(DUDI.both) : ok ? DUDI.fine : pick(DUDI.early), a.p.obj, 1.6, { hold: true }); if (!ok) b.p.act("no"); }
            return false; } });
        this.ring.set(0, 0, false); this.close(false); S.g.visible = false; if (!rt.disposed) { this.stamp(2); this.stamp(4); }
    }
    twoStamps() { const g = new THREE.Group(), it = []; for (const [n, c] of [[2, "#6A1B9A"], [4, "#1F2D63"]]) { const b = new Bag(); b.cyl(0.1, 0.13, 0.08, "#5D4037", 0, 0.04, 0, {}, 16); b.cyl(0.115, 0.115, 0.02, c, 0, -0.005, 0, {}, 16); b.cyl(0.035, 0.05, 0.2, "#8D5A33", 0, 0.18, 0); b.ball(0.065, "#D4A92A", 0, 0.3, 0); const o = b.build("Stamp" + n); o.traverse(m => m.isMesh && this.rt.own(m.geometry)); o.position.set(this.WIN[n], 1.12, 3.98); g.add(o); it.push(o); } this.rt.add(g); return { g, set(k) { for (const o of it) o.position.y = 1.13 + 0.42 * k; } }; }

    // ═══ GEULA ═══
    async geula() {
        const rt = this.rt, o = Object.assign(O(GEULA), { person: rt.byId.geula }), say = t => rt.say(GEULA.name, t, o), f = this.file, keys = []; if (this.cup) keys.push("tea"); if (f && !(f.two && f.four && !f.fake) && !this.cup) keys.push("stamp"); if (M.S.forged && !this.cup) keys.push("sorry"); keys.push("son", "hi");
        const hi = M.S.forged ? pick(GEULA.cold) : M.S.geula > 0 ? pick(GEULA.warm) : pick(GEULA.hello), i = await rt.choose(GEULA.name, hi, keys.map(k => GEULA.opts[k]), o), k = keys[i]; if (rt.disposed || !k || k === "hi") return;
        if (k === "stamp") return say(pick(GEULA.noTea)); if (k === "sorry") return say(pick(GEULA.sorry));
        if (k === "son") { const p = ["herb", "sugar", "glass"].find(x => !this.told[x]) || "herb"; if (!this.asked) this.asked = 1; this.told[p] = 1; const t = TEA[p][this.tea[p]]; return say(pick(GEULA.son).replace("{t}", t).replace("{T}", cap(t))); }
        const c = this.cup; this.cup = null; rt.luluPose = null; if (this.inHand) { this.inHand.removeFromParent(); this.inHand = null; } const bad = ["herb", "sugar", "glass"].find(x => c[x] !== this.tea[x]); emit("misrad:tea", { right: !bad, bad });
        if (bad) { const L = bad === "glass" ? (c.glass === "top" ? GEULA.wrong.pour[0] : c.glass === "half" ? GEULA.wrong.pour[1] : "*holds it up* This isn't how I hold a glass. Somebody in this room knows how I hold a glass.") : pick(GEULA.wrong[bad]).replace("{got}", TEA[bad][c[bad]]).replace("{Got}", cap(TEA[bad][c[bad]])); rt.byId.geula.p.act("no"); return say(L); }
        rt.byId.geula.p.act("drink"); M.S.geula++; if (M.S.forged) { M.S.forged = 0; M.saveSoon(); await say(GEULA.forgiven); if (rt.disposed) return; } M.saveSoon(); if (!f) return say("*a sip* …Who TOLD you? Come back when you have a paper. I'll stamp it. I'll stamp YOU."); await say(pick(GEULA.right)); if (rt.disposed) return; f.fake = 0; f.how = "geula"; this.stamp(2); await rt.wait(0.35); if (!rt.disposed) { this.stamp(4); this.me("Both! BOTH! Now I just need the window.", 3); }
    }
    // ── the kettle: what goes in, how sweet, and when to stop ──
    async kettle() {
        const rt = this.rt, K = this.AT.kettle; if (this.cup) return this.me(TEA.have); const o = { emoji: "🫖", color: "#00695C", portrait: false }, h = Object.keys(TEA.herb), s = Object.keys(TEA.sugar);
        const a = await rt.choose("The kettle", TEA.ask.herb, h.map(k => cap(TEA.herb[k])), o); if (rt.disposed || a < 0) return; const b = await rt.choose("The kettle", TEA.ask.sugar, s.map(k => cap(TEA.sugar[k])), o); if (rt.disposed || b < 0) return;
        const G = this.glass || (this.glass = this.makeGlass(K)); G.g.visible = true; G.level = 0; G.color(h[a]); const T = tall(); this.lens.set([K.x + (T ? 1.5 : 1.25), 1.5, K.z + 0.2], [K.x + 0.12, 1.24, K.z - 0.02], T ? 42 : 38); this.lens.hold(); this.close(true); let done = 0; const want = { half: 0.5, line: 0.72, top: 0.95 }[this.tea.glass];
        await rt.runMode({ tap: true, prompt: () => (done ? "" : TEA.pour), update: (r, dt, P) => { if (done) return (done += dt) > 0.8; G.level += dt * (0.26 + G.level * 0.12); G.pour(true); if (Math.random() < dt * 9) tone(700 + G.level * 900, 0.05, "sine", 0.03); const stop = OX.auto != null ? G.level >= want : !!(P.interact || P.confirm); if (stop || G.level >= 1.06) { done = 0.01; G.pour(false); if (G.level >= 1.02) { noise(0.3, 0.1, 3000); rt.lulu.act("flinch"); } } return false; } });
        this.close(false); if (rt.disposed) return; const l = G.level; this.cup = { herb: h[a], sugar: s[b], glass: l < 0.62 ? "half" : l < 0.84 ? "line" : "top" }; G.g.visible = false; const c = new Bag(); c.cyl(0.042, 0.032, 0.12, "#DDEFF3", 0, -0.5, 0.06, { m: "glass" }); c.cyl(0.036, 0.03, 0.08, "#C98A3C", 0, -0.51, 0.06); this.inHand = c.build("Tea"); this.inHand.traverse(m => m.isMesh && rt.own(m.geometry)); const arm = rt.lulu.limbs && rt.lulu.limbs.Arm_R; if (arm) arm.add(this.inHand); this.me(TEA.have, 2.8); emit("misrad:poured", this.cup);
    }
    makeGlass(K) {
        const rt = this.rt, g = new THREE.Group(), own = x => rt.own(x), gl = new THREE.Mesh(own(new THREE.CylinderGeometry(0.105, 0.08, 0.3, 20, 1, true)), own(new THREE.MeshStandardMaterial({ color: "#E8F6FA", transparent: true, opacity: 0.32, side: THREE.DoubleSide, depthWrite: false, roughness: 0.05 }))), m = own(new THREE.MeshStandardMaterial({ color: "#C98A3C", roughness: 0.25 })), liq = new THREE.Mesh(own(new THREE.CylinderGeometry(0.094, 0.076, 1, 20)), m), jet = new THREE.Mesh(own(new THREE.CylinderGeometry(0.01, 0.014, 0.34, 8)), own(new THREE.MeshStandardMaterial({ color: "#D8B07A", transparent: true, opacity: 0.85 })));
        const line = new THREE.Mesh(own(new THREE.TorusGeometry(0.099, 0.0035, 6, 24)), own(new THREE.MeshBasicMaterial({ color: "#C9A646" }))); line.rotation.x = Math.PI / 2; line.position.y = 0.215; g.add(gl, liq, jet, line); g.position.set(K.x + 0.16, 0.95, K.z + 0.02); jet.position.y = 0.36;
        const kb = new Bag(); kb.cyl(0.13, 0.17, 0.24, "#B0BEC5", 0, 0, 0, { m: "shiny" }, 18); kb.beam([0, 0.02, 0.13], [0, 0.12, 0.3], 0.045, "#90A4AE"); kb.torus(0.12, 0.014, "#17131B", 0, 0.14, 0, { ry: Math.PI / 2 }, Math.PI, 14); const pot = kb.build("Pour"); pot.traverse(q => q.isMesh && own(q.geometry)); pot.position.set(0, 0.62, -0.24); pot.rotation.x = 0.85; g.add(pot); rt.add(g);
        const C = { mint: "#B9A648", lemon: "#D9A441", verbena: "#A8B35A" }; let on = false; return { g, level: 0, color(k) { m.color.set(C[k]); }, pour(v) { on = v; }, tick() { const l = Math.min(1, this.level) * 0.29; liq.scale.y = Math.max(0.004, l); liq.position.y = l / 2 + 0.004; jet.visible = on; pot.rotation.x += ((on ? 0.85 : 0.2) - pot.rotation.x) * 0.2; } };
    }

    // ═══ THE TABLE, THE POTATO, THE BOOTH ═══
    async table() {
        const rt = this.rt, o = { emoji: "📋", color: "#5D6D7E", portrait: false }, f = this.file, E = EXTRA.form; if (!f) return this.form(o, "The table of forms");
        if (this.fetch === "form" && !f.ok) { const n = R.shuffle(Math.random, [0, 1, 2]), i = await rt.choose("The table of forms", E.ask, n.map(k => E.opts[k]), o); if (rt.disposed || i < 0) return; if (n[i] !== E.right) return rt.say(DUDI.name, E.no, Object.assign(O(DUDI), { person: rt.byId.dudi })); f.ok = 1; M.saveSoon(); this.card(); noise(0.4, 0.04, 4000); return this.me("It's done. I don't know what I wrote. It's true, though.", 3); }
        if (this.potato === 1) return this.carve(); const job = M.S.errand, more = f && !this.fetch && Object.keys(OWN).concat(job && !job.done ? ["errand"] : []).some(p => p !== f.paper && !M.has(p) && (M.S.wants[p] || p === "chair" || p === "errand"));
        if (more) { const i = await rt.choose("The table of forms", `This one is for ${PAPERS[f.paper].name}.`, ["Keep this one", "Start a different form"], o); if (rt.disposed || i < 0) return; if (i === 1) { M.S.file = null; this.card(); if (!await this.form(o, "The table of forms") && !rt.disposed) { M.S.file = f; this.card(); } M.saveSoon(); return; } }
        return this.me(f.two && f.four ? "It's all filled in. Even the part that says 'leave blank.'" : "Filled in. It wants a 2 and a 4 on it.", 3);
    }
    take() { this.potato = 1; this.me(pick(POTATO.took), 3.4); this.rt.lulu.act("take"); emit("misrad:potato", { how: "took" }); if (Math.random() < 0.5) this.rt.wait(3.6).then(() => { if (!this.rt.disposed) this.clerk("geula", "That's my supper, sweetie. …Take, take. Eat something.", 3); }); }
    async carve() {
        const rt = this.rt, T = this.AT.table, f = this.file, P = this.spud || (this.spud = this.makeSpud(T)); P.g.visible = true; const up = tall(); this.lens.set([T.x - (up ? 1.45 : 1.0), up ? 1.75 : 1.6, T.z], [T.x - 0.05, up ? 0.9 : 1.0, T.z], up ? 40 : 38); this.lens.hold(); this.close(true); rt.lulu.obj.position.set(T.x - 1.9, 0, T.z + 0.6); let n = 0, sum = 0, t = 0, done = 0; const N = 5, x0 = -0.13;
        await rt.runMode({ tap: true, up: "PUT IT DOWN", prompt: () => (done ? "" : "Cut!"), update: (r, dt, I) => { if (done) return (done += dt) > 1.1; if (I.back) return true; t += dt * (1.5 + n * 0.22); const at = x0 + n * 0.065, x = at + Math.sin(t * 2.6) * 0.09, e = Math.abs(x - at); P.knife(x); P.mark(at); const cut = OX.auto != null ? e < 0.004 + (1 - OX.auto) * 0.08 && t > 0.5 : !!(I.interact || I.confirm); if (cut) { sum += Math.max(0, 1 - e / 0.06); P.cut(n, x - at); n++; t = 0; noise(0.09, 0.12, 2400); tone(260 + n * 40, 0.06, "square", 0.04); if (n >= N) done = 0.01; } return false; } });
        this.close(false); P.g.visible = false; if (rt.disposed || n < N) return; f.q = sum / N; this.potato = 2; this.me(pick(f.q > 0.55 ? POTATO.good : POTATO.bad), 2.6); await rt.wait(1.6); if (rt.disposed) return; this.stamp(2, true); await rt.wait(0.35); if (rt.disposed) return; this.stamp(4, true); f.how = "potato"; this.me(POTATO.done, 3.4); emit("misrad:potato", { how: "cut", q: f.q }); rt.wait(5).then(() => { if (!rt.disposed) this.room(POTATO.smell.split(" Is it me")[0]); });
    }
    makeSpud(T) {
        const rt = this.rt, g = new THREE.Group(), b = new Bag(); b.ball(0.19, "#C9A06A", 0, 0, 0, { sx: 1.35, sy: 0.75 }, 18); b.ball(0.176, "#F6E7B4", 0, 0.028, 0, { sx: 1.35, sy: 0.7 }, 18); b.box(0.75, 0.03, 0.5, "#8A6238", 0, -0.16, 0); const o = b.build("Spud"), k = new Bag(); k.box(0.012, 0.16, 0.2, "#CFD8DC", 0, 0.09, 0, { m: "shiny" }); k.box(0.026, 0.05, 0.13, "#3E2723", 0, 0.17, -0.12); const kn = k.build("Knife"), M_ = (c, op = 1) => rt.own(new THREE.MeshBasicMaterial({ color: c, transparent: op < 1, opacity: op })), mk = new THREE.Mesh(rt.own(new THREE.BoxGeometry(0.008, 0.004, 0.26)), M_("#C62828")), cg = rt.own(new THREE.BoxGeometry(0.012, 0.004, 0.2)), cm = M_("#8D6B2E"), cuts = [];
        for (const q of [o, kn]) q.traverse(m => m.isMesh && rt.own(m.geometry)); g.add(o, kn, mk); g.position.set(T.x - 0.1, 1.0, T.z); g.rotation.y = Math.PI / 2; mk.position.y = 0.155; rt.add(g); return { g, knife(x) { kn.position.set(x, 0.15, 0); }, mark(x) { mk.position.x = x; }, cut(n, off) { const c = new THREE.Mesh(cg, cm); c.position.set(-0.13 + n * 0.065 + off, 0.152, 0); c.rotation.y = off * 6; g.add(c); cuts.push(c); } };
    }
    async booth() {
        const rt = this.rt, f = this.file, P = this.AT.booth; if (!(this.fetch === "photo" && f && !f.ok)) return this.me("A picture booth. The last eleven people were not happy. That's the idea.", 3);
        const F = this.faces || (this.faces = this.makeFace(P)); F.m.visible = true; const up = tall(); this.lens.set([P.x - (up ? 2.6 : 2.3), 1.6, P.z - 0.25], [P.x - 0.4, up ? 1.3 : 1.28, P.z], up ? 46 : 42); this.lens.hold(); this.close(true); rt.lulu.obj.position.set(P.x - 1.3, 0, P.z - 1.3); let t = 0, sad = false, sw = 0.8, done = 0, ok = false; F.set(false);
        await rt.runMode({ tap: true, up: "STEP OUT", prompt: () => (done ? "" : "Take it now"), update: (r, dt, I) => { if (done) { done += dt; if (done < 1.3) return false; if (ok) return true; done = 0; t = 0; return false; } if (I.back) return true; t += dt; if (t > sw) { t = 0; sad = !sad; sw = sad ? 0.42 + Math.random() * 0.3 : 0.6 + Math.random() * 0.9; F.set(sad); tone(sad ? 260 : 520, 0.06, "sine", 0.05); } const snap = OX.auto != null ? sad && t > 0.12 : !!(I.interact || I.confirm); if (snap) { ok = sad; done = 0.01; noise(0.08, 0.2, 6000); F.flash(); this.me(ok ? EXTRA.photo.ok : pick(EXTRA.photo.no), 1.9); } return false; } });
        F.m.visible = false; this.close(false); if (rt.disposed || !ok) return; f.ok = 1; M.saveSoon(); this.card();
    }
    makeFace(P) {
        const rt = this.rt, draw = sad => (g, w, h) => { g.fillStyle = "#CFE3EE"; g.fillRect(0, 0, w, h); g.fillStyle = "#3E2723"; g.beginPath(); g.ellipse(w / 2, h * 0.5, w * 0.31, h * 0.36, 0, 0, 7); g.fill(); g.fillRect(w * 0.19, h * 0.5, w * 0.62, h * 0.32); g.fillStyle = "#FF4F9A"; g.beginPath(); g.ellipse(w / 2, h * 1.02, w * 0.38, h * 0.22, 0, 0, 7); g.fill(); g.fillStyle = "#F3C9A6"; g.beginPath(); g.ellipse(w / 2, h * 0.53, w * 0.24, h * 0.28, 0, 0, 7); g.fill(); g.fillStyle = "#2B1B2E"; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(w / 2 + s * w * 0.1, h * 0.5, w * 0.024, h * (sad ? 0.018 : 0.034), 0, 0, 7); g.fill(); } g.strokeStyle = "#2B1B2E"; g.lineWidth = w * 0.02; g.lineCap = "round"; g.beginPath(); if (sad) { g.moveTo(w * 0.42, h * 0.67); g.lineTo(w * 0.58, h * 0.67); } else g.arc(w / 2, h * 0.6, w * 0.1, 0.25, Math.PI - 0.25); g.stroke(); };
        const a = board(0.72, 0.9, 256, draw(false)), b = board(0.72, 0.9, 256, draw(true)), g = new THREE.Group(); for (const m of [a, b]) { rt.own(m.geometry); rt.own(m.material); rt.own(m.material.map); m.userData.lit(0.5); g.add(m); } g.position.set(P.x - 0.5, 1.35, P.z); g.rotation.y = -Math.PI / 2; g.visible = false; rt.add(g); return { m: g, set(s) { a.visible = !s; b.visible = s; }, flash() { for (const m of [a, b]) { m.userData.lit(3); rt.wait(0.16).then(() => m.userData.lit(0.5)); } } };
    }

    // ═══ what she can press, and the paper in the corner ═══
    spots() {
        const rt = this.rt, A = this.AT, W = this.WIN, idle = () => !this.hold;
        rt.hot({ id: "last", x: 0, z: -3.4, r: 2.6, label: LAST.label, enabled: () => idle() && !this.line.in && !this.fetch, action: () => this.ask() });
        rt.hot({ id: "w4", x: W[4], z: 3.1, r: 1.5, who: "dudi", label: () => (this.fetch ? "Back to Window 4" : this.win.st === "hers" ? "It's your turn" : "Window 4"), enabled: idle, action: () => this.window4() });
        rt.hot({ id: "w2", x: W[2], z: 3.1, r: 1.25, who: "bella", label: "Talk to Bella at Window 2", enabled: idle, action: () => this.window2() });
        rt.hot({ id: "w1", x: W[1], z: 3.1, r: 1.1, label: "Read the sign in Window 1", action: () => this.me("'Closed. For information, see Window 1.' …I'm AT Window 1.", 3.4) });
        rt.hot({ id: "w3", x: W[3], z: 3.1, r: 1.1, label: "Look into Window 3", action: () => this.me(pick(["His sandwich is fresh. His jacket has dust on it. I have questions.", "'Back soon.' It's a brass plate. They ENGRAVED it."]), 3.4) });
        rt.hot({ id: "geula", x: A.desk.x + 0.95, z: A.desk.z, r: 1.4, who: "geula", label: () => (this.cup ? "Give Geula the tea" : "💬 Geula"), enabled: idle, action: () => this.geula() });
        rt.hot({ id: "kettle", x: A.kettle.x + 0.9, z: A.kettle.z, r: 1.0, label: TEA.label, enabled: () => idle() && !this.cup, action: () => this.kettle() });
        rt.hot({ id: "basket", x: A.basket.x + 0.7, z: A.basket.z, r: 0.75, label: POTATO.take, enabled: () => idle() && !this.potato && !!this.file && !(this.file.two && this.file.four), action: () => this.take() });
        rt.hot({ id: "table", x: A.table.x - 1.0, z: A.table.z, r: 1.4, label: () => (this.fetch === "form" ? EXTRA.form.label : this.potato === 1 ? POTATO.carve : this.file ? "Look at your form" : "Fill in a form"), enabled: idle, action: () => this.table() });
        rt.hot({ id: "booth", x: A.booth.x - 1.0, z: A.booth.z, r: 1.1, label: () => (this.fetch === "photo" ? EXTRA.photo.label : "Look at the picture booth"), enabled: idle, action: () => this.booth() });
    }
    /** Her form, small, by the hearts: a 2, a 4, and what's missing. No words: a picture of the paper. */
    /** A close-up of what her hands do: she herself would stand in front of the lens. */
    close(on) { this.rt.lulu.obj.visible = !on; if (!on) this.lens.free(); }
    card(hot = 0) {
        const el = this.rt.extraEl; if (!el) return; const f = this.file; if (!f) { el.textContent = ""; return; }
        const s = (n, x, on) => `<g transform="translate(${x} 47) rotate(${n === 2 ? -9 : 7})"${hot === n ? ' class="mis-new"' : ""}><circle r="12" fill="${on ? (f.fake ? "#C62828" : n === 2 ? "#6A1B9A" : "#1F2D63") : "none"}" stroke="${on ? "none" : "#B9AD97"}" stroke-width="2" ${on ? "" : 'stroke-dasharray="4 3"'}/><text y="5" text-anchor="middle" font-family="Fredoka, Arial" font-weight="700" font-size="14" fill="${on ? "#fff" : "#B9AD97"}">${n}</text></g>`;
        el.innerHTML = `<svg class="mis-form" width="78" height="92" viewBox="0 0 72 86" role="img" aria-label="Your form"><path d="M4 3h50l14 14v66H4z" fill="#FFFDF5" stroke="#2b1b2e" stroke-width="2.4" stroke-linejoin="round"/><path d="M54 3v14h14" fill="#E9DFC8" stroke="#2b1b2e" stroke-width="2.4" stroke-linejoin="round"/><path d="M12 13h30M12 21h36" stroke="#B9AD97" stroke-width="3" stroke-linecap="round"/>${s(2, 22, f.two)}${s(4, 50, f.four)}<path d="M12 74h${f.ok ? 48 : 20}" stroke="${f.ok ? "#43c463" : "#B9AD97"}" stroke-width="4" stroke-linecap="round"/></svg>`;
    }
    dispose() { if (OX.office === this) OX.office = null; }
}
