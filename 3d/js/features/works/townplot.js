// features/works/townplot.js — 🏗️ one empty lot in Midwood or Lakewood, and what an idea makes of it: a sign that says it's to let →
// the hole, the scaffold, the crane (site.js, a town's size) → the ribbon → the thing itself (building.js) with people at it, and
// somebody at the door — or, for the ones with a room (room.js), a door she walks through. The way in is the Big Idea's own screen, opened AT the lot. The town leaves the ground free
// (town/build.js › clearings). Frame: the lot's middle, +z out to the street.
import * as THREE from "three";
import { ctx, pick } from "../../core/ctx.js";
import { rumble } from "../../input.js";
import { spawnPerson } from "../../core/people.js";
import { choose, say as dlgSay } from "../../core/dialog.js";
import { confetti } from "../play/fx.js";
import * as K from "../coneypark/kit.js";
import * as B from "./books.js";
import { Bag, board, words } from "./parts.js";
import { buildSite } from "./site.js";
import { buildThing, LOT as SZ, ZF } from "./building.js";
import { answering, free } from "./crowd.js";
import { papers, fall as wreck } from "./papers.js";
import { hasRoom, dress, warm, ROOM_ID } from "./room.js";
import { FOLK, KEEPER, keeperOf, USE, L, T, TOWN, ROOM, PAPER } from "./lines.js";

const SITE = 0.74, _v = new THREE.Vector3();          // (the building site is drawn for Coney's 30 m: here it's 22)
const VISIT = [[-5.4, 7.6, 2.6], [3.6, 7.9, -2.7], [-1.6, 8.3, 2.9], [6.6, 7.4, -2.4]];
export function makeTownPlot({ LOT, spot, W, n = 0 }) {
    const S = { group: null, mode: "", row: null, folk: [], spawned: [], kit: { dist: 1e9 }, pk: [], pkKey: "", solids: [], rm: null };
    const answer = answering(S, W, LOT, (d, i) => person(d, -7.6 + i * 1.8, ZF + 0.5 + (i & 1) * 0.45, (i - 2) * -0.1));
    const paper = papers(S, W, LOT, (d, x, z, ry) => person(d, x, z, ry), () => (S.mode === "site" ? { paper: [7.0, 1.0, ZF + 0.15], man: [4.2, ZF + 1.0, 0.3] } : { paper: [-3.4, 1.35, ZF + 0.12], man: [-1.6, ZF + 0.9, 0.1] }));
    const world = (x, y, z, o = _v) => o.set(x, y, z).applyMatrix4(S.group.matrixWorld);
    function person(d, x, z, ry) { const p = spawnPerson(d.key, { colors: d.colors, scale: d.scale || 1 }); p.obj.position.set(x, 0, z); p.obj.rotation.y = ry; p.home = { x, z, ry }; S.group.add(p.obj); S.spawned.push(p); return p; }
    const solid = (x, z, r) => { const p = world(x, 0, z), c = ctx.town.addCollider({ x: p.x, z: p.z, r, kind: "house" }); if (c) S.solids.push(c); };

    /** She's in the town: what stands here now. */
    function build() {
        drop(); const sp = ctx.town && ctx.town.active && ctx.town.spot(spot); if (!sp) return; const row = S.row = W.shown(LOT);
        const g = S.group = new THREE.Group(); g.name = "Works_" + LOT; g.position.set(sp.x, 0, sp.z); g.rotation.y = Math.atan2(sp.nx, sp.nz); ctx.scene.add(g); g.updateMatrixWorld(true); K.keepShared();
        S.mode = !row ? "empty" : row.openAt ? "open" : W.pct(row) >= 1 ? "ready" : "site"; const who = keeperOf(row && row.i ? row.i.what : "any");
        if (S.mode === "empty") { emptyLot(g); return; }
        S.B = buildThing(row.i, { matte: K.matte, low: K.lowTier() }); g.add(S.B.group);
        if (S.mode === "site") {
            const q = S.site = buildSite({ name: row.name, tall: S.B.tall / SITE, pal: ["#2F6DB5", "#F2A33A", "#D63A34"], permit: row.permit !== "none", matte: K.matte, spawn: c => { const p = spawnPerson("npcMan", { colors: { Shirt: c, Pants: "#37474F" }, scale: 1 / SITE }); S.spawned.push(p); return p; } });
            q.group.scale.setScalar(SITE); q.group.position.z = 0.1; g.add(q.group); S.op = person(KEEPER.any, 5.6, ZF + 0.6, 0.2); S.B.rise(0); for (let x = -10; x <= 10; x += 2) solid(x, 9.2, 1.1); return;
        }
        const d = S.B.door || { x: 2.4, z: ZF - 1.4 }; S.in = S.mode === "open" && hasRoom(row.i.what); S.at = { x: d.x, z: d.z - 0.9 }; if (!S.in) S.op = person(who, d.x + 1.1, Math.max(d.z, 5.2), 0); for (const r of S.B.solid) for (let x = r[0]; x <= r[2] + 0.01; x += Math.max(0.1, Math.min(1.6, (r[2] - r[0]) || 9))) for (let z = r[1]; z <= r[3] + 0.01; z += Math.max(0.1, Math.min(1.6, (r[3] - r[1]) || 9))) if (x - r[0] < 0.1 || r[2] - x < 1.7 || z - r[1] < 0.1 || r[3] - z < 1.7) solid(x, z, 0.9);
        S.folk = (K.lowTier() ? FOLK.slice(0, 2) : FOLK).map((p, i) => person(p, ...VISIT[i])); if (S.mode === "ready") ribbon(g);
    }
    function emptyLot(g) {
        const k = new Bag(); k.box(SZ.w, 0.06, SZ.d, "#A98F6B", 0, 0.03, 0); for (let i = 0; i < 26; i++) { const x = Math.sin(i * 12.9) * 10, z = Math.cos(i * 7.7) * 8.6; k.cone(0.16, 0.5 + (i % 3) * 0.2, ["#7FA650", "#94B55E", "#6E9445"][i % 3], x, 0.28, z, { rz: (i % 5 - 2) * 0.12 }, 5); } k.fence(-SZ.w / 2, ZF - 0.4, -1.8, ZF - 0.4, "#B0896A", "#8D6E53", 0.95, 1.1); k.fence(1.8, ZF - 0.4, SZ.w / 2, ZF - 0.4, "#B0896A", "#8D6E53", 0.95, 1.1);
        k.torus(0.42, 0.15, "#37474F", -6.8, 0.2, 3, { rx: Math.PI / 2 }, Math.PI * 2, 14); k.box(1.3, 0.5, 0.7, "#8FA7B3", 5.8, 0.28, -4.4, { ry: 0.5 }); for (let i = 0; i < 4; i++) k.box(2.6, 0.12, 0.3, i % 2 ? "#C9A27A" : "#DDBB90", 6.4, 0.1 + i * 0.13, 2.4, { ry: 0.3 + i * 0.05 }); for (const x of [2.4, 7.2]) k.box(0.18, 3.6, 0.18, "#6D4C41", x, 1.8, 6.9);
        k.box(5.4, 2.1, 0.1, "#6D4C41", 4.8, 2.7, 6.92); g.add(K.matte(k.build("works_empty"))); const b = board(5.2, 1.9, 512, (q, w, h) => { q.fillStyle = "#FFF8E7"; q.fillRect(0, 0, w, h); q.strokeStyle = "#2F6DB5"; q.lineWidth = 8; q.strokeRect(8, 8, w - 16, h - 16); words(q, TOWN.sign[n % TOWN.sign.length][0], w / 2, h * 0.34, h * 0.27, "#2F6DB5", w * 0.88); words(q, TOWN.sign[n % TOWN.sign.length][1], w / 2, h * 0.7, h * 0.13, "#2B1B2E", w * 0.86); }); b.position.set(4.8, 2.7, 6.99); g.add(b);
    }
    function ribbon(g) { const k = new Bag(); k.box(8, 0.24, 0.05, "#E53935", 0, 1.1, ZF + 0.1); for (const s of [-1, 1]) { k.box(0.1, 1.3, 0.1, "#FFD54F", s * 4, 0.65, ZF + 0.1); k.torus(0.3, 0.1, "#EF5350", s * 0.32, 1.2, ZF + 0.15, { rz: s * 0.5, sy: 0.7 }, Math.PI * 2, 12); k.box(0.2, 0.8, 0.05, "#C62828", s * 0.24, 0.72, ZF + 0.14, { rz: s * 0.25 }); } S.ribbon = K.matte(k.build("works_ribbon")); g.add(S.ribbon); }
    function drop() {
        if (S.group) { ctx.scene.remove(S.group); if (S.B) S.B.dispose(); free(S.group); S.group.traverse(o => { if (o.geometry && /^works_/.test(o.parent && o.parent.name || "")) o.geometry.dispose(); }); }
        for (const c of S.solids) c.r = 0; paper.clear(); Object.assign(S, { fell: null, in: false, near: false, group: null, B: null, site: null, op: null, ribbon: null, folk: [], spawned: [], pk: [], pkKey: "", solids: [], mode: "", row: null, talking: null, cheerT: 0, rose: null });
    }
    function update(dt, t) {
        if (!S.group) return; if (S.mode === "site" && W.pct(S.row) >= 1) return void W.changed(LOT); const f = (ctx.foot && ctx.foot.active && ctx.foot.pos) || (ctx.car && ctx.car.pos); S.kit.dist = f ? Math.max(0, Math.hypot(f.x - S.group.position.x, f.z - S.group.position.z) - 11) : 1e9; S.group.visible = S.kit.dist < 260; if (!S.group.visible) return;
        const near = K.crowd(S.kit, S.spawned), shut = W.shut(), row = S.row; if (S.B) S.B.update(t, K.isNight());
        if (S.mode === "site") { const p = W.pct(row); S.site.update(dt, t, p, !shut); const k = Math.max(0, Math.min(1, (p - 0.3) / 0.64)); if (Math.abs(k - (S.rose ?? -1)) > 0.004) { S.rose = k; S.B.rise(k * 0.999); S.B.group.visible = k > 0; } }
        if (S.fell) { if (!S.fell.tick(dt)) { const f = S.fell; S.fell = null; f.done(); } return; } if (S.mode !== "empty") paper.tick(dt);
        if (!near) return; answer(dt); if (S.cheerT > 0) S.cheerT -= dt; let hx = 0, hz = 99; if (f) { _v.set(f.x, 0, f.z); S.group.worldToLocal(_v); hx = _v.x; hz = _v.z; }
        if (S.in && f) { const w = Math.hypot(hx - S.at.x, hz - S.at.z) < 24; if (w && !S.near) warm(); S.near = w; } const goer = S.in && S.folk[0] ? goes(S.folk[0], dt, !shut) : null;
        for (const p of S.spawned) { if (p === goer) continue; if (S.site && S.site.men.includes(p)) continue; const i = S.spawned.indexOf(p); if (p === S.op && p.lookAt && Math.hypot(hx - p.home.x, hz - p.home.z) < 8) p.lookAt(hx, hz, 0.4); p.update(dt, { talk: S.talking === p || (i % 2 && Math.sin(t * 0.5 + i) > 0.4), cheer: S.cheerT > 0 || (p.yes && Math.sin(t * 0.8 + i) > 0.5), point: i % 3 === 0 && Math.sin(t * 0.3 + i * 2) > 0.85 }); }
    }

    /** One of them goes in, has a look, and comes out again (by the world's clock: the same on every screen). → him while he's at it */
    function goes(p, dt, on) {
        const T0 = 46, t = ((ctx.worldClock && ctx.worldClock.now ? ctx.worldClock.now() : Date.now()) / 1000 + n * 17) % T0, h = p.home, D = S.at, d = Math.hypot(D.x - h.x, D.z - h.z), leg = d / 1.5, u = !on ? 0 : t < 14 ? 0 : t < 14 + leg ? (t - 14) / leg : t < 34 ? 1 : t < 34 + leg ? 1 - (t - 34) / leg : 0;
        p.obj.visible = u < 0.97; if (u <= 0 || u >= 1) { if (u <= 0) p.obj.position.set(h.x, 0, h.z); return u >= 1 ? p : null; } const back = t >= 34; p.obj.position.set(h.x + (D.x - h.x) * u, 0, h.z + (D.z - h.z) * u); p.obj.rotation.y = Math.atan2((D.x - h.x) * (back ? -1 : 1), (D.z - h.z) * (back ? -1 : 1)); p.update(dt, { walk: 1.5 }); return p;
    }
    /** Her way in: the room is this lot's, for everybody. */
    function doorway() { const w = world(S.at.x, 0, S.at.z, new THREE.Vector3()), r = S.group.rotation.y; return { x: w.x, z: w.z, nx: Math.sin(r), nz: Math.cos(r), ux: Math.cos(r), uz: -Math.sin(r) }; }
    function goIn() {
        if (!S.in || !ctx.foot.handoff) return false; const row = S.row, at = doorway(), r = ctx.world.road.nearest(at.x, at.z, ctx.car.s, {});
        dress({ id: row.id || LOT, idea: row.i, name: row.name, by: W.mine(LOT) ? "" : row.by || "", menu, mine: () => W.mine(LOT) }); return ctx.foot.handoff(ROOM_ID, { id: ROOM_ID, s: r.s, d: r.d, side: Math.sign(r.d) || 1 });
    }

    // ── ✋ ──
    async function cut() {
        if (S.talking || S.mode !== "ready") return; if (paper.up() && !W.brave(LOT)) { if (ctx.foot.person) K.say(ctx.foot.person.obj, pick(PAPER.locked), 3.5); return void paper.talk(null); } if (S.ribbon) S.ribbon.visible = false; S.cheerT = 5; for (const x of [-4, 0, 4]) { world(x, 3, ZF); confetti(_v.x, _v.y, _v.z, 60); } K.noise(0.12, 0.2, 5200); K.sfxWin(true); rumble(0.4, 0.6, 250);
        if (S.op) K.say(S.op.obj, pick(TOWN.cut), 3.5); if (ctx.foot.person) K.say(ctx.foot.person.obj, pick(TOWN.lulu), 3); W.open(LOT); S.mode = "open"; S.row = W.shown(LOT); setTimeout(() => { if (S.group && S.mode === "open" && hasRoom(S.row.i.what)) W.again(LOT); }, 6000);          /* (then the keeper goes in, and the door is open) */
    }
    /** At the door of a thing with no room. */
    async function talk() {
        if (S.talking || !S.op) return; S.talking = S.op; const say = (t, s = 4) => { if (S.op) K.say(S.op.obj, t, s); }, U = USE[S.row.i.what] || USE.any;
        try { await menu({ say, choose: (a, t, o) => choose(a, t, o, { emoji: "🏗️", person: S.op }), tell: (a, t) => dlgSay(a, t, { person: S.op }), leave: () => { S.talking = null; }, use() { if (!W.mine(LOT) && !K.pay(U.coins || 0)) return say(ROOM.poor); K.sfxWin(false); S.cheerT = 1.5; if (ctx.foot.person) K.say(ctx.foot.person.obj, pick(U.did), 3.4); } }); } finally { S.talking = null; }
    }
    /** What the keeper has to say, at the door or behind the counter: use it; hers: the box, the rent, tear it down; somebody else's: for, against, report. */
    async function menu(io) {
        for (; ;) {
            const row = S.row || W.shown(LOT); if (!row || !row.i) return io.say("It's not here any more. Neither am I, officially."); const mine = W.mine(LOT), w = W.word(LOT), U = USE[row.i.what] || USE.any, who = U.who || "Shprintza", say = io.say;
            const box = Math.floor(row.box || 0), o = [[U.ask + (U.coins && !mine ? ` · ${U.coins} coins` : ""), "use"]]; if (mine) { if (W.earns(row)) o.push([box ? `Empty the box · ${box} coins` : "What's in the box?", "box"]); const rent = W.rent(LOT); if (rent) o.push([`Pay the ground rent · ${rent} coins`, "rent"]); o.push(["Tear it down", "down"]); } else if (w) { if (!w.said) o.push(["I love it. Write that down", "yes"], ["Sign me up against it", "no"]); o.push(["Report it", "report"]); } o.push(["Not now", ""]);
            const c = await io.choose(who, `${!mine && row.by ? `${row.by} built it. ` : ""}${pick(U.hello || USE.any.hello)}${w && w.yes + w.no ? ` So far: ${w.yes} for, ${w.no} against.` : ""}`, o.map(q => q[0])), a = c < 0 ? "" : o[c][1];
            if (!a) return; if (a === "use") return io.use();
            if (a === "box") { const n = W.take(LOT); await io.tell(who, n ? "Every coin's there. I licked my finger and counted." : "Nothing yet. They're still reading the sign."); if (n) K.sfxWin(false); continue; }
            if (a === "rent") { const no = await W.keep(LOT); say(no === "broke" ? "Ground rent is coins. The ground was very clear." : no ? T.off : "Two more weeks. I'm writing it on my hand."); return; }
            if (a === "down") { const y = await io.choose(who, `The whole thing? You'd get ${W.scrap(row)} coins for the bricks.`, ["Keep it", "Tear it down"]); if (y !== 1) continue; await io.leave(); if (io.inside) await new Promise(f => setTimeout(f, 900)); W.down(LOT); return; }
            if (a === "yes" || a === "no") { const ok = await W.answer(LOT, a === "yes"); say(ok ? pick(TOWN[a]) : T.off); return; } if (a === "report") { say((await W.report(LOT)) ? T.report : T.off); return; }
        }
    }
    async function talkSite() {
        if (S.talking) return; if (!W.mine(LOT)) return void K.say(S.op.obj, pick(L.site), 3); S.talking = S.op; const row = S.row; try {
            const n = W.rushCost(row), left = Math.max(1, Math.ceil((1 - W.pct(row)) * row.mins)), c = await choose("The foreman", pick(TOWN.site) + ` ${left === 1 ? "A minute" : left + " minutes"}, they say.`, [`Pay overtime · ${n} coins`, "Call it off", "Let them work"], { emoji: "🏗️", person: S.op });
            if (c === 0) { const no = await W.rush(LOT); if (S.op) K.say(S.op.obj, !no ? pick(L.rush) : no === "broke" ? "Overtime costs coins. That's why they call it that." : T.off, 3); }
            if (c === 1 && (await choose("The foreman", `Fill it in again? You'd get ${W.scrap(row)} coins back.`, ["Keep digging", "Fill it in"], { person: S.op })) === 1) { S.talking = null; W.down(LOT); }
        } finally { S.talking = null; }
    }
    const spotDef = {
        id: "works:" + LOT, r: 3.4, get door() { return S.in; }, get walkIn() { return S.in && !W.shut() ? { id: ROOM_ID, n: 0.75, at: doorway } : null; }, pos() { if (!S.group || S.talking || W.shut() || !(ctx.foot && ctx.foot.active)) return null; if (S.mode === "empty" && !(ctx.bigidea && ctx.bigidea.on)) return null; const p = S.mode === "empty" ? [4.8, ZF + 0.6] : S.mode === "ready" ? [0, ZF + 1.2] : S.in ? [S.at.x, S.at.z + 1.2] : S.op ? [S.op.home.x, Math.max(S.op.home.z + 1.2, S.mode === "site" ? ZF + 1.4 : 0)] : [0, ZF]; const w = world(p[0], 0, p[1]); return { x: w.x, z: w.z }; },
        label: () => S.mode === "empty" ? (W.free(LOT) ? "HAVE AN IDEA FOR THIS LOT" : "AN EMPTY LOT") : S.mode === "ready" ? (W.mine(LOT) ? (paper.up() && !W.brave(LOT) ? PAPER.gate : "CUT THE RIBBON") : `${(S.row.by || S.row.name).toUpperCase()} CUTS THE RIBBON SOON`) : S.mode === "site" ? (S.row.by && !W.mine(LOT) ? `${S.row.by} IS BUILDING THIS` : "HOW'S IT GOING?") : (S.in ? "GO IN: " : "") + S.row.name.toUpperCase(),
        act() { if (S.mode === "empty") { if (W.free(LOT)) ctx.bigidea.open({ where: LOT, do: "build" }); else K.say(ctx.foot.person && ctx.foot.person.obj, "One lot at a time. I've only got two hands.", 3); } else if (S.mode === "ready") { if (W.mine(LOT)) cut(); } else if (S.mode === "site") talkSite(); else if (S.in) goIn(); else talk(); },
    };
    /** It comes down in front of her. → false: she isn't there */
    function fall(done) { if (!S.group || !S.B || S.fell || S.kit.dist > 60 || !["site", "ready", "open"].includes(S.mode) || !(ctx.foot && ctx.foot.active)) return false; if (S.site) S.site.group.visible = false; for (const o of S.sheet || []) o.visible = false; S.B.group.visible = true; S.fell = wreck(S, k => S.B.rise(k), S.B.tall, ZF); S.fell.done = done; return true; }
    /** ✋ the inspector, while his paper hangs there. */
    const paperSpot = { id: "worksPaper:" + LOT, r: 2.6, first: true, pos() { const p = S.group && !S.talking && !W.shut() && ctx.foot && ctx.foot.active && paper.spot(); if (!p) return null; const w = world(p[0], 0, p[1]); return { x: w.x, z: w.z }; }, label: () => "TALK TO THE INSPECTOR", act: () => paper.talk(null) };
    return { LOT, build, update, fall, paper, paperSpot, drop, cut, talk, menu, goIn, talkSite, spotDef, debug: { S, K, room: hasRoom } };
}
