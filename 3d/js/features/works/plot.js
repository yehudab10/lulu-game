// features/works/plot.js — 🚧 Coney Island's empty plot ("SOMETHING LOUD IS COMING"), and what she makes of it: Mr. Fink with the
// plans, the hole, the crew, the ribbon, then her own ride: people on it, a queue, a man at the lever, a box with coins in
// it, a sandwich on a pole when it's stuck. Riding it is a foot script, as coneypark's rides are; where the ride is comes from
// the clock (coneypark/kit.js › now), so a friend who sees the same ride can sit next to her with nothing sent.
import * as THREE from "three";
import { ctx, pick } from "../../core/ctx.js";
import { input, rumble } from "../../input.js";
import { spawnPerson } from "../../core/people.js";
import { choose, say as dlgSay } from "../../core/dialog.js";
import { save3d } from "../../core/save.js";
import { confetti } from "../play/fx.js";
import * as K from "../coneypark/kit.js";
import { makeLot } from "../coneypark/lot.js";
import * as R from "./ride.js";
import * as B from "./books.js";
import { Bag } from "./parts.js";
import { answering, free } from "./crowd.js";
import { buildSite } from "./site.js";
import { FINK, NEPHEW, FOLK, L, SIGNS, T, POWER, PAPER } from "./lines.js";
import { papers, fall as wreck } from "./papers.js";

export const SEATN = 6;          // six seats a ride, and the same six with her hands up (index.js: which numbers)
const _m = new THREE.Matrix4(), _m2 = new THREE.Matrix4(), _p = new THREE.Vector3(), _q = new THREE.Quaternion(), _s = new THREE.Vector3(), _v = new THREE.Vector3(), _look = new THREE.Vector3(), _u = new THREE.Vector3(), _f = new THREE.Vector3(), _x = new THREE.Vector3(), _e = new THREE.Euler(), _q2 = new THREE.Quaternion();
const G = { x: R.GX, z: 12.6 }, BOOTH = { x: R.BX, z: 13.6 };
export const solids = [...[...Array(15)].map((_, i) => [-14 + i * 2, 12.3, 1.05]), ...[-1, 1].flatMap(s => [...Array(7)].map((_, i) => [s * 15.4, 10 - i * 4, 2.1])), [BOOTH.x, BOOTH.z, 1.15]];
/** One lot. LOT: its id · SEAT0: its first seat number · CLK: its ride's clock · W: index.js's hands. */
export function makePlot({ LOT, SEAT0, CLK, W, n = 0 }) {
    const empty = makeLot(SIGNS[n]), S = { group: null, kit: null, mode: "", ride: null, B: null, site: null, folk: [], riding: null, ui: null, unseat: null, spawned: [] };
    const answer = answering(S, W, LOT, (d, i) => person(d, 6.4 + i * 1.9, 15.7 + (i & 1) * 0.5, (i - 2) * -0.12));
    const paper = papers(S, W, LOT, (d, x, z, ry) => person(d, x, z, ry), () => (S.mode === "site" ? { paper: [9.4, 1.25, 13.05], man: [7.2, 14.5, 0.35] } : { paper: [G.x, 1.5, 13.15], man: [G.x + 2.9, 14.9, 0.1] }));
    const yaw = () => { _e.setFromRotationMatrix(S.group.matrixWorld, "YXZ"); return _e.y; };
    const world = (x, y, z, o = _p) => o.set(x, y, z).applyMatrix4(S.group.matrixWorld);
    const taken = i => K.taken(SEAT0 + i);
    const now = () => K.now(CLK);

    function person(d, x, z, ry, y = 0) { const p = spawnPerson(d.key, { colors: d.colors, scale: d.scale || 1 }); p.obj.position.set(x, y, z); p.obj.rotation.y = ry; p.home = { x, z, ry }; S.group.add(p.obj); S.spawned.push(p); return p; }

    // ── what stands there ──
    /** The row (or null) → what to show. shown: somebody else's ride can stand here too (index.js decides). */
    function build(group, kit) {
        K.hookSeats(); S.group = group; S.kit = kit; S.spawned = []; S.folk = []; S.row = W.shown(LOT); const row = S.row; group.updateMatrixWorld(true);
        S.mode = !row ? "empty" : row.openAt ? "open" : W.pct(row) >= 1 ? "ready" : "site";
        if (S.mode === "empty") { empty.build(group); S.fink = person(FINK, 1.6, 14.9, 0.15); standRide(null); return; }
        const r = R.clean(row.r); standRide(r);
        if (S.mode === "site") {
            S.site = buildSite({ name: row.name, tall: S.B.M.tall, pal: S.B.pal, permit: row.permit !== "none", matte: K.matte, spawn: c => { const p = spawnPerson("npcMan", { colors: { Shirt: c, Pants: "#37474F" } }); S.spawned.push(p); return p; } });
            group.add(S.site.group); S.fink = person(FINK, 4.6, 14.4, 0.2); S.B.rise(0);
        } else {
            S.op = person(NEPHEW, BOOTH.x + 0.1, BOOTH.z - 0.1, 0); S.folk = (K.lowTier() && S.mode === "open" ? FOLK.slice(0, 2) : FOLK).map((d, i) => person(d, G.x + (i & 1 ? 0.6 : -0.5), 14.2 + i * 1.05, Math.PI + (i & 1 ? 0.2 : -0.15)));
            if (S.mode === "ready") { ribbon(); S.fink = person(FINK, -2.9, 14.8, -0.5); S.folk.forEach((p, i) => { p.obj.position.set(G.x - 3.5 + i * 2.1, 0, 17.2 + (i & 1)); p.obj.rotation.y = Math.PI + (1.5 - i) * 0.25; }); }
        }
    }
    function standRide(r) {
        if (S.B) { S.group.remove(S.B.group); free(S.B.group); S.B = null; } if (!r) return;
        S.thin = -1; S.B = R.buildRide(r, { matte: K.matte, dye: K.shirts, low: K.lowTier(), site: S.mode === "site" }); S.wayOff = false; S.group.add(S.B.group); S.group.updateMatrixWorld(true); S.B.update(0, { still: true });
        if (S.unseat) S.unseat(); const u = K.seats(SEAT0, SEATN * 2, id => friendSeat(id % SEATN, id >= SEATN)); S.unseat = u;
        K.clock(CLK, R.period(r), () => !!S.riding, S.group, 45);
        if (!S.lunch) { const k = new Bag(); k.cyl(0.03, 0.03, 9, "#C9A27A", 0, -4.6, 0, {}, 6); k.cyl(0.36, 0.26, 0.26, "#C99B68", 0, 0, 0, {}, 12); k.torus(0.3, 0.03, "#8D5A33", 0, 0.14, 0, {}, Math.PI, 12); k.box(0.34, 0.16, 0.2, "#E0AE6C", -0.06, 0.17, 0, { ry: 0.4 }); k.box(0.36, 0.05, 0.22, "#C2475A", -0.06, 0.18, 0, { ry: 0.4 }); k.ball(0.07, "#5E8C31", 0.18, 0.18, 0.08, { sx: 1.8 }, 7); k.cyl(0.05, 0.05, 0.3, "#4DD0E1", 0.14, 0.25, -0.1, {}, 8); S.lunch = K.matte(k.build("works_lunch")); S.lunch.visible = false; S.group.add(S.lunch); }
    }
    function ribbon() { const k = new Bag(); k.box(7.7, 0.26, 0.05, "#E53935", G.x, 1.1, 12.95); for (const s of [-1, 1]) { k.torus(0.3, 0.1, "#EF5350", G.x + s * 0.32, 1.22, 13.0, { rz: s * 0.5, sy: 0.7 }, Math.PI * 2, 12); k.box(0.2, 0.8, 0.05, "#C62828", G.x + s * 0.24, 0.75, 12.99, { rz: s * 0.25 }); } k.ball(0.15, "#C62828", G.x, 1.16, 13.05, {}, 8); S.ribbon = K.matte(k.build("works_ribbon")); S.group.add(S.ribbon); }

    const _seat = { x: 0, y: 0, z: 0, h: 0, q: new THREE.Quaternion(), abs: true, cheer: false };
    function seatWorld(i, u, pos, quat) { S.B.seat(i, u, _m2); _m2.premultiply(S.group.matrixWorld).decompose(pos, quat, _s); }
    function friendSeat(i, up) { if (!S.group || !S.B || S.mode !== "open") return null; seatWorld(i, R.at(S.B.r, now(), {}).u, _v, _seat.q); _seat.x = _v.x; _seat.y = _v.y; _seat.z = _v.z; _e.setFromQuaternion(_seat.q, "YXZ"); _seat.h = _e.y; _seat.cheer = up; return _seat; }

    const takenBy = i => (S.riding && S.riding.seat >= 0 && (S.riding.seat === i)) || (i < SEATN && taken(i));
    function update(dt, t, kit) {
        if (!S.group) return; const near = K.crowd(kit, S.spawned) || !!S.riding, nt = K.isNight(), row = S.row;
        if (S.mode === "empty") empty.update();
        if (S.B) {
            if (S.mode === "site") { const p = W.pct(row); if (p >= 1) return void W.changed(LOT); S.site.update(dt, t, p, !kit.shut()); const k = Math.max(0, Math.min(1, (p - 0.3) / 0.64)); if (Math.abs(k - (S.rose ?? -1)) > 0.004) { S.rose = k; S.B.rise(k * 0.999); S.B.group.visible = k > 0; S.B.update(0, { still: true, empty: true }); } }
            else {
                const run = S.mode === "open" && !kit.shut() && !(row.full && !row.id),          // (a full box stops her own town's ride; everybody's goes on)
                    far = kit.dist > (K.lowTier() ? 90 : 170); takenBy.key = S.riding ? "r" + S.riding.seat : K.others().length ? "o" + Math.floor(t * 4) : "";
                const thin = !S.riding && !S.ui && kit.dist > (K.lowTier() ? 40 : 110), tk = (thin ? 2 : 0) + (nt ? 1 : 0); if (tk !== S.thin) { S.thin = tk; S.B.thin(thin, nt); } const way = thin && kit.dist > (K.lowTier() ? 95 : 230); if (way !== S.wayOff) { S.wayOff = way; S.B.way(way); }
                if (!far || (S.skip = (S.skip | 0) + 1) % 3 === 0 || S.riding) { const A = S.B.update(run || S.riding || S.ui ? now() : 0, { night: nt, taken: takenBy, empty: S.mode !== "open" || (!run && !S.riding), few: kit.dist > 60 ? 0.5 : 0.66 }); S.A = A; lunch(A, dt); if (near && !S.riding && S.mode === "open") bystand(A); }
            }
        }
        if (S.fell) { if (!S.fell.tick(dt)) { const f = S.fell; S.fell = null; f.done(); } return; }
        if (S.mode !== "empty" && S.mode !== "plan") paper.tick(dt); if (!near) return; answer(dt); if (S.pin) S.pin.update(dt, { talk: S.talking === S.pin, point: Math.sin(t * 0.5) > 0.9 });
        const her = ctx.foot && ctx.foot.pos; let hx = 0, hz = 99; if (her) { world(0, 0, 0); _v.set(her.x, 0, her.z); S.group.worldToLocal(_v); hx = _v.x; hz = _v.z; }
        for (const p of [S.fink, S.op]) if (p) { if (p.lookAt && Math.hypot(hx - p.obj.position.x, hz - p.obj.position.z) < 9) p.lookAt(hx, hz, 0.4); p.update(dt, { talk: S.talking === p, wave: S.waveT > 0 && p === S.op, cheer: S.cheerT > 0 }); }
        if (S.cheerT > 0) S.cheerT -= dt; if (S.waveT > 0) S.waveT -= dt;
        for (const p of S.pk || []) p.update(dt, { cheer: p.yes && Math.sin(t * 0.8 + p.home.x) > 0.5, talk: !p.yes && Math.sin(t * 0.6 + p.home.x) > 0.2 });
        S.folk.forEach((p, i) => p.update(dt, { cheer: S.cheerT > 0 || (S.mode === "open" && S.A && S.A.riding && i === 1 && Math.sin(t * 0.7) > 0.6), talk: i === 2 && Math.sin(t * 0.4) > 0.3 }));
    }
    /** The queue moves up while it loads, looks up while it runs. */
    function bystand(A) { if (S.lastTrip !== A.n) { S.lastTrip = A.n; S.said = false; } if (A.stuck > 0.12 && !S.said && S.kit.dist < 30) { S.said = true; K.say(S.op && S.op.obj, pick(L.stuck), 3.2); K.tone(180, 0.5, "sawtooth", 0.04, 90); } }
    /** A basket on a pole: it finds her car if she's aboard, else the first one. */
    function lunch(A, dt) {
        if (!S.lunch) return; const on = A.stuck > 0.14 && A.stuck < 0.86; S.lunch.visible = on; if (!on) return;
        S.B.seat(S.riding && S.riding.seat >= 0 ? S.riding.seat : 0, A.u, _m2); _m2.decompose(_v, _q, _s); _f.set(0, 0, 1).applyQuaternion(_q); const k = K.ease((A.stuck - 0.14) / 0.16) * (1 - K.ease((A.stuck - 0.72) / 0.14)); S.lunch.position.set(_v.x + _f.x * 0.95, _v.y - 5 + k * 5.95 + Math.sin(ctx.time * 2) * 0.05, _v.z + _f.z * 0.95);
    }

    // ── Mr. Fink and the plans: the ride itself stands there while she's choosing (that's what a plan is for) ──
    const WORDS = { size: ["Small", "A good size", "Enormous"], speed: ["Careful", "Quick", "Much too fast"], safety: ["As little as possible", "The usual", "Spare no expense"] };
    /** over: somebody else's time on this lot is up, and she wants it. */
    async function plans(over = false) {
        if (S.ui || S.riding || S.talking || S.mode !== (over ? "open" : "empty")) return; if (!over && !W.free(LOT) && !W.tour()) return void K.say(S.fink && S.fink.obj, T.one, 4); const F = ctx.foot.debug.F, me = ctx.foot.person; if (!me) return;
        let seed = (Math.random() * 60000) | 0, dice = () => R.clean({ move: pick(R.MOVE_IDS), theme: pick(R.THEME_IDS), size: 1, speed: 1, safety: 1, seed: seed = (seed * 7 + 131) % 60000 }), r = dice(), built = null, how = "own";
        const tour = W.tour(); if (tour) { S.talking = S.fink; const c = await choose(FINK.name, T.tour(tour.name), [tour.n ? `Empty the box · ${tour.n} coin${tour.n === 1 ? "" : "s"}` : "Is it behaving?", "Good"], { emoji: "🎢", person: S.fink }); if (c === 0) K.say(S.fink && S.fink.obj, pick(W.tourBox() ? L.box : L.empty), 3); S.talking = null; return; }
        if (over) { S.fink = person(FINK, 1.6, 15.4, 0.15); for (const p of [...S.folk, ...(S.pk || []), S.op]) if (p) p.obj.position.y = -60; S.mode = "plan"; }
        S.ui = { t: 0, a: 0 }; const home = F.pos.clone(), show = () => { S.mode = "plan"; standRide(r); empty.hide(true); };
        const ok = ctx.foot.script({ noPickups: true, update(dt) { F.pos.copy(home); me.update(dt, {}); return !!S.ui; }, camera(dt) { return planCam(dt); }, abort() { S.ui = null; } });
        if (!ok) { S.ui = null; return; } document.body.classList.add("cp-busy"); show(); S.talking = S.fink; let text = pick(L.hello);
        const fk = S.fink, ask = (t, o, x = {}) => choose(FINK.name, t, o, Object.assign({ emoji: "🎢", person: fk }, x));
        try {
            for (let f = 0; S.ui; ) {
                const price = W.priceOf(r, how), ways = W.ways(LOT), way = ways.find(q => q.id === how); K.off(CLK, R.LOAD + S.B.M.dur * 0.2);
                const c = await ask(text || `${R.nameOf(r)}. ${line(r)}${how !== "own" && way.with ? " " + way.with : ""}${W.foes(r, LOT, how)}`, [`Build it · ${price} coins`, `It ${what(r)}`, `It's about ${R.THEMES[r.theme].name}`, `Size: ${WORDS.size[r.size].toLowerCase()}`, `Speed: ${WORDS.speed[r.speed].toLowerCase()}`, `Safety: ${WORDS.safety[r.safety].toLowerCase()}`, POWER.ways[how], "Surprise me", "Not today"], { focus: f });
                text = ""; f = Math.max(0, c); if (!S.ui) break;
                if (c < 0 || c === 8) { text = pick(L.bye); break; }
                if (c === 0) { if (K.coins() < price) { text = pick(L.broke); continue; } built = r; break; }
                if (c === 7) { r = dice(); show(); continue; }
                if (c === 6) { const a = await ask(POWER.askWay, ways.map(q => `${POWER.ways[q.id]} · ${W.priceOf(r, q.id)} coins`), { focus: ways.findIndex(q => q.id === how) }); if (a >= 0) how = ways[a].id; continue; }
                if (c === 1) { const m = await sheet(ask, "What does it do?", R.MOVE_IDS, id => cap(R.MOVES[id].name)); if (m) r = R.clean(Object.assign({}, r, { move: m })); }
                if (c === 2) { const m = await sheet(ask, "What's it about?", R.THEME_IDS, id => cap(R.THEMES[id].name)); if (m) r = R.clean(Object.assign({}, r, { theme: m })); }
                for (const [i, k] of [[3, "size"], [4, "speed"], [5, "safety"]]) if (c === i) { const q = [0, 1, 2].map(v => R.clean(Object.assign({}, r, { [k]: v }))); const a = await ask({ size: "How big?", speed: "How fast?", safety: "How much goes on safety? My cousin asks me to ask." }[k], q.map((x, v) => `${WORDS[k][v]} · ${B.cost(x)} coins`), { focus: r[k] }); if (a >= 0) r = q[a]; }
                if (S.ui) show();
            }
        } finally {
            const live = !!S.ui; S.ui = null; S.talking = null; document.body.classList.remove("cp-busy"); if (ctx.cam) ctx.cam.snap();
            if (S.group && S.mode === "plan") { if (!over) { standRide(null); empty.hide(false); S.mode = "empty"; } const said = t => { if (S.fink) K.say(S.fink.obj, t, 5); }; if (built && live) { S.talking = S.fink; W.start(LOT, built, how).then(why => { S.talking = null; if (over && why) W.again(LOT); said(why ? (why === "broke" ? pick(L.broke) : why === "taken" ? pick(T.taken) : T[why] || (why === "again" ? T.one : T.other)) : pick(L.sold)); }); } else { if (over) W.again(LOT); if (text) said(text); } }
        }
    }
    const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
    const what = r => { const n = R.MOVES[r.move].name; return /^(a |eight|round)/.test(n) ? "is " + n : n.toLowerCase().replace(". comes down.", " and comes down"); };
    const line = r => ["It holds. Mostly it holds.", "It's inspected. The inspector waved.", "You could put your bubbe on it. She'd complain it's boring."][r.safety];
    async function sheet(ask, q, ids, name) { for (let p = 0; ; p = p + 6 >= ids.length ? 0 : p + 6) { const a = ids.slice(p, p + 6), c = await ask(q, [...a.map(name), "Something else"]); if (c < 0) return null; if (c < a.length) return a[c]; } }
    function planCam(dt) { const cam = ctx.camera, tall = cam.aspect < 1, h = Math.max(7, S.B ? S.B.M.tall : 8); S.ui.t += dt; const a = Math.sin(S.ui.t * 0.16) * 0.42, d = (tall ? 30 : 20) + h * (tall ? 1.6 : 1.15); world(Math.sin(a) * d, 4 + h * 0.42, Math.cos(a) * d, _v); world(0, h * (tall ? 0.18 : 0.24), 0, _look); const clip = ctx.cam.carClip; ctx.cam.carClip = null; ctx.cam.cinematic(_v, _look, dt, 2.2, tall ? 62 : 52); ctx.cam.carClip = clip; return true; }      // (the wall rule off: her own fence would pull the lens inside a low ride)

    // ── the ribbon, the box, the paint ──
    async function cut() {
        if (S.talking || S.mode !== "ready") return; if (paper.up()) { K.say(ctx.foot.person && ctx.foot.person.obj, pick(PAPER.locked), 3.5); return void (S.pin && paper.talk(ride)); } S.talking = S.fink; try { await dlgSay(FINK.name, pick(L.ribbon), { person: S.fink }); } finally { S.talking = null; } if (!S.group || S.mode !== "ready") return;
        if (S.ribbon) { S.ribbon.visible = false; } S.cheerT = 5; for (const x of [-4, 0, 4]) { world(G.x + x, 3.2, 14, _v); confetti(_v.x, _v.y, _v.z, 60); } K.noise(0.12, 0.2, 5200); K.sfxWin(true); rumble(0.4, 0.6, 250);
        K.say(S.fink && S.fink.obj, pick(L.cut), 3.5); if (ctx.foot.person) K.say(ctx.foot.person.obj, pick(L.lulu), 3); W.open(LOT); S.mode = "open"; S.row = W.shown(LOT);
    }
    async function talkOp() {
        if (S.talking || S.riding) return; S.talking = S.op; const row = S.row, mine = W.mine(LOT);
        try {
            if (!mine) return void await theirs(row);
            for (; ;) {
                const box = Math.floor(row.box || 0), p = B.paint(row.r), worn = W.worn(row) < 0.93, o = [["Ride it", "ride"], [box ? `Empty the box · ${box} coin${box === 1 ? "" : "s"}` : "What's in the box?", "box"]]; const rent = W.rent(LOT); if (rent) o.push([`Pay the ground rent · ${rent} coins`, "rent"]); if (worn) o.push([`Paint it · ${p} coins`, "paint"]); o.push(["Tear it down", "down"], ["Not now", ""]);
                const c = await choose(NEPHEW.name, row.full ? "The box is full, so I shut the gate. I don't know where else to put it." : pick(L.nephew), o.map(q => q[0]), { emoji: "🎢", person: S.op }), a = c < 0 ? "" : o[c][1];
                if (!a) return; if (a === "ride") { ride(); return; }
                if (a === "box") { const n = W.take(LOT); await dlgSay(NEPHEW.name, n ? pick(L.box) : pick(L.empty), { person: S.op }); if (n) K.sfxWin(false); continue; }
                if (a === "paint") { if (!W.paint(LOT)) { await dlgSay(NEPHEW.name, "Paint costs coins. Coins she says she'll bring later.", { person: S.op }); continue; } K.sfxWin(false); await dlgSay(NEPHEW.name, pick(L.paint), { person: S.op }); return; }
                if (a === "rent") { const no = await W.keep(LOT); await dlgSay(NEPHEW.name, no === "broke" ? "Ground rent is coins, mameleh. The ground was very clear." : no ? T.off : pick(T.rent), { person: S.op }); if (!no) return; continue; }
                if (a === "down") { const y = await choose(NEPHEW.name, `The whole thing? You'd get ${W.scrap(row)} coins for the metal.`, ["Keep it", "Tear it down"], { person: S.op }); if (y !== 1) continue; S.talking = null; W.down(LOT); return; }
            }
        } finally { S.talking = null; }
    }
    /** Somebody else's: ride it, say yes or no to it (once: it counts), pass a word on. */
    async function theirs(row) {
        const w = W.word(LOT), fare = W.fare(row), o = [[`Ride it · ${fare} coins`, "ride"]]; if (w && !w.said) o.push(["I love it. Write that down", "yes"], ["Sign me up against it", "no"]); if (W.over(LOT)) o.push(["Her time's up. I want this lot", "over"]); if (w) o.push(["Report it", "report"]); o.push(["Not now", ""]);
        const c = await choose(NEPHEW.name, `${row.by ? `${row.by} built it. ` : ""}${pick(T.theirs)}${w && w.yes + w.no ? ` So far: ${w.yes} for, ${w.no} against.` : ""}`, o.map(q => q[0]), { emoji: "🎢", person: S.op }), a = c < 0 ? "" : o[c][1];
        if (a === "over") { S.talking = null; plans(true); } else if (a === "ride") ride(); else if (a === "yes" || a === "no") { const ok = await W.answer(LOT, a === "yes"); if (S.op) K.say(S.op.obj, ok ? pick(T[a]) : T.off, 4); } else if (a === "report") { const ok = await W.report(LOT); if (S.op) K.say(S.op.obj, ok ? T.report : T.off, 4); }
    }
    async function talkSite() {
        if (S.talking) return; S.talking = S.fink; const row = S.row; try {
            if (!W.mine(LOT)) return void K.say(S.fink.obj, pick(L.site), 3); const n = W.rushCost(row), left = Math.max(1, Math.ceil((1 - W.pct(row)) * row.mins));
            const c = await choose(FINK.name, pick(L.site) + ` ${left === 1 ? "A minute" : left + " minutes"}, they say.`, [`Pay overtime · ${n} coins`, "Call it off", "Let them work"], { emoji: "🏗️", person: S.fink });
            if (c === 0) { const no = await W.rush(LOT); if (S.fink) K.say(S.fink.obj, !no ? pick(L.rush) : no === "broke" ? "Overtime costs coins. That's why they call it that." : T.off, 3); }
            if (c === 1 && (await choose(FINK.name, `Fill it in again? You'd get ${W.scrap(row)} coins back.`, ["Keep digging", "Fill it in"], { person: S.fink })) === 1) { S.talking = null; W.down(LOT); }
        } finally { S.talking = null; }
    }

    // ── riding it ──
    function ride() {
        const me = ctx.foot.person, F = ctx.foot.debug && ctx.foot.debug.F; if (!me || !S.B || !(S.mode === "open" || (S.mode === "ready" && S.pin)) || S.riding) return false; if (!W.mine(LOT) && !K.pay(W.fare(S.row))) { K.say(S.op && S.op.obj, "It's a few coins, mameleh. I don't make the rules. She does.", 3); return false; }
        const Q = S.riding = { phase: "walk", leg: 0, t: 0, seat: -1, view: save3d.settings.cpView | 0, yaw: 0, pitch: 0, hands: 0, said: {}, from: new THREE.Vector3(), fq: new THREE.Quaternion(), home: F.pos.clone(), old: new THREE.Vector3(), v: 0 };
        const ok = ctx.foot.script({ noPickups: true, update: (dt, P) => step(Q, dt, P || {}, me, F), camera: dt => camera(Q, dt, me), abort: () => finish(Q, me, F, true) }); if (!ok) { S.riding = null; return false; }
        S.back = null; const back = new Promise(f => { S.back = f; }); if (S.pin) S.pin.aboard = true;
        me.idleOn = false; K.busy("wait"); K.how({ touch: "Tap ✕ to change your mind", pad: "{back} change your mind", keys: "Backspace: change your mind" }); return back;
    }
    function walkTo(me, x, y, z, dt, sp = 2.8) { world(x, y, z); const o = me.obj.position, d = Math.hypot(_p.x - o.x, _p.z - o.z), k = Math.min(1, sp * dt / Math.max(0.001, d)); o.x += (_p.x - o.x) * k; o.z += (_p.z - o.z) * k; o.y += (_p.y - o.y) * Math.min(1, dt * 8); if (d > 0.08) me.face(_p.x, _p.z, dt, 10); me.update(dt, { walk: d > 0.08 ? sp : 0 }); return d < 0.12; }
    const once = (Q, id, on, fn) => { if (on && !Q.said[id]) { Q.said[id] = true; fn(); } };
    function step(Q, dt, P, me, F) {
        Q.t += dt; F.pos.set(Q.home.x, 0, Q.home.z); const r = S.B.r, T = now(), A = R.at(r, T, Q.A = Q.A || {}), M = S.B.M;
        if (P.camera) { Q.view = (Q.view + 1) % 3; save3d.settings.cpView = Q.view; Q.snap = true; K.tone(660, 0.05, "square", 0.04); }
        if (Q.phase === "walk") {
            if (P.back && Q.t > 0.4) { finish(Q, me, F); return false; }
            if (Q.leg === 0) { if (walkTo(me, G.x, 0, G.z + 1.4, dt)) Q.leg = 1; } else if (Q.leg === 1) { if (walkTo(me, G.x * 0.8, 0.05, G.z - 2.2, dt)) Q.leg = 2; }
            else { const j = [0, 1, 2, 3, 4, 5].find(i => i < M.n * 2 && !taken(i)); S.B.seat(j ?? 0, 0, _m2); _m2.decompose(_v, _q, _s); _f.set(0, 0, 1).applyQuaternion(_q); const zf = Math.max(_v.z + 1.6, 3); const there = walkTo(me, _v.x + (j & 1 ? -0.2 : 0.2), 0.05, Math.min(zf, G.z - 1.2), dt);
                if (there && !Q.hur) { const w = A.riding ? R.period(r) - (T % R.period(r)) : 0; Q.hur = K.hurry(CLK, w > 1 ? w : 0) || !K.alone(CLK) || w <= 1; }
                if (there && !A.riding && A.load > 2.2 && j != null) { Q.seat = j; Q.trip = A.u > 0 ? A.n + 1 : A.n; Q.phase = "sit"; Q.t = 0; Q.from.copy(me.obj.position); Q.fq.copy(me.obj.quaternion); ctx.foot.pose(11, { prop: SEAT0 + j }); K.busy("works"); K.tone(520, 0.1, "triangle", 0.06); } }
            return true;
        }
        const riding = A.riding, k = K.ease(Q.t / 0.9); if (riding && A.n === Q.trip) Q.out = true;
        if ((Q.out && (!riding || A.n !== Q.trip)) || Math.abs(A.n - Q.trip) > 2) { finish(Q, me, F); return false; }
        if (P.back && !Q.out && A.load > 1.5) { finish(Q, me, F); return false; }
        if (!riding && k >= 1 && !Q.hur2 && A.load > 4) { Q.hur2 = true; K.hurry(CLK, A.load - 4); }
        if (!riding && k >= 1 && taken(Q.seat) && K.yields(K.sitter(SEAT0 + Q.seat))) { const j = [0, 1, 2, 3, 4, 5].find(i => i < M.n * 2 && !taken(i)); if (j != null) { Q.seat = j; Q.t = 0; Q.from.copy(me.obj.position); Q.fq.copy(me.obj.quaternion); ctx.foot.pose(11, { prop: SEAT0 + j }); } }
        seatWorld(Q.seat, A.u, Q.sp = Q.sp || new THREE.Vector3(), Q.sq = Q.sq || new THREE.Quaternion());
        if (k < 1) { me.obj.position.lerpVectors(Q.from, Q.sp, k); me.obj.position.y += Math.sin(k * Math.PI) * 0.4; me.obj.quaternion.slerpQuaternions(Q.fq, Q.sq, k); } else { me.obj.rotation.order = "XYZ"; me.obj.position.copy(Q.sp); me.obj.quaternion.copy(Q.sq); }
        if (dt > 0) { const v = Q.old.distanceTo(Q.sp) / dt; Q.v += (Math.min(25, k < 1 ? 0 : v) - Q.v) * Math.min(1, dt * 6); } Q.old.copy(Q.sp);
        if (S.pin && S.pin.aboard) { const o = S.pin.obj; S.B.seat(Q.seat ^ 1, A.u, _m2); _m2.decompose(o.position, o.quaternion, _s); S.pin.update(dt, { sit: true, cheer: riding && Q.v > 4 }); }
        const hold = riding && (input.interactHeld || input.jumpHeld || input.handbrake), up = !!hold; Q.hands += ((up ? 1 : 0) - Q.hands) * Math.min(1, dt * 9); if (up !== Q.up) { Q.up = up; ctx.foot.pose(11, { prop: SEAT0 + (up ? SEATN : 0) + Q.seat }); }
        me.update(dt, { sit: k > 0.5, cheer: Q.hands > 0.4 || (A.stuck > 0.4 && A.stuck < 0.5) });
        if (P.honk && riding && !(Q.sc > ctx.time)) yell(Q, me, pick(L.go));
        const x = A.u / M.dur, fast = Q.v > 5; K.rush(riding ? K.clamp((Q.v - 3) / 12, 0, 1) : 0, 300 + Q.v * 50); if (riding && fast && (Q.rt = (Q.rt || 0) - dt) <= 0) { Q.rt = 0.17; rumble(0.1 + Q.v / 40, 0.2 + Q.v / 30, 170); }
        once(Q, "off", riding, () => { K.tone(300, 0.08, "square", 0.08); K.noise(0.12, 0.14, 1600); rumble(0.4, 0.3, 90); S.waveT = 2; });
        const lazy = r.move === "slow" || r.move === "wheel" || r.move === "float"; if (lazy) { for (const q of [0.2, 0.62]) once(Q, "z" + q, x > q, () => K.say(me.obj, pick(L.slow), 3)); } else { once(Q, "g", fast && x > 0.15, () => yell(Q, me, pick(L.go))); once(Q, "g2", fast && x > 0.6, () => yell(Q, me, pick(L.go))); }
        if (A.stuck >= 0) { once(Q, "s0", true, () => { K.noise(0.5, 0.2, 700); K.tone(160, 0.8, "sawtooth", 0.05, 60); rumble(0.7, 0.4, 350); K.say(S.op && S.op.obj, pick(L.stuck), 3); }); once(Q, "s1", A.stuck > 0.08, () => K.say(me.obj, pick(L.stuck.slice(2)), 2.6)); once(Q, "s2", A.stuck > 0.34, () => { K.say(me.obj, pick(L.lunch), 3.2); K.tone(880, 0.12, "triangle", 0.06); }); }
        if (Q.t > 0.8) K.how(!riding ? { touch: "Drag to look around", pad: "Right stick: look around", keys: "Mouse: look around · C: another view" } : { touch: "Hold HANDS UP · tap SCREAM · tap VIEW", pad: "Hold {interact} hands up · {honk} scream · {camera} view", keys: "Hold Space: hands up · H: scream · C: view" });
        return true;
    }
    function yell(Q, me, t) { Q.sc = ctx.time + 0.8; K.say(me.obj, t, 1.4); const f = 620 + Math.random() * 120; K.tone(f, 0.7, "sawtooth", 0.05, f * 1.5); K.tone(f * 1.5, 0.7, "triangle", 0.05, f * 1.9); }
    function finish(Q, me, F, cutIt = false) {
        if (Q.done) return; Q.done = true; if (Q.out && W.rode) W.rode(LOT); if (S.pin && S.pin.aboard) { S.pin.aboard = false; S.pin.obj.position.set(S.pin.home.x, 0, S.pin.home.z); S.pin.obj.rotation.set(0, S.pin.home.ry, 0); } if (S.back) { S.back(!!Q.out && !cutIt); S.back = null; } S.riding = null; me.idleOn = true; K.rushOff(); ctx.foot.pose(0); K.busy(""); me.obj.rotation.order = "XYZ"; me.obj.quaternion.identity(); me.obj.rotation.set(0, S.group ? yaw() : 0, 0);
        if (cutIt || !S.group) { me.obj.position.y = 0; return; }
        world(G.x, 0, G.z + 5.2); me.obj.position.copy(_p); F.pos.set(_p.x, 0, _p.z); const y = yaw(); if (F.h != null) F.h = y; if (ctx.cam.free) ctx.cam.free.reset(y + 2.6); ctx.cam.snap(); if (Q.out) { K.say(S.op && S.op.obj, pick(L.off), 3); }
    }
    function camera(Q, dt, me) {
        const cam = ctx.camera, tall = cam.aspect < 1, M = S.B.M; if (Q.phase === "walk") { world(G.x + 10, 4.2, 23, _v); world(-2, 3.0, 4, _look); ctx.cam.cinematic(_v, _look, dt, 2.2, tall ? 70 : 54); return true; }
        const calm = K.calm(); Q.yaw = K.clamp(Q.yaw + (input.lookDX || 0) - (input.lookX || 0) * dt * 2.2, -2.4, 2.4); Q.pitch = K.clamp(Q.pitch + (input.lookDY || 0) - (input.lookY || 0) * dt * 1.6, -0.9, 0.9); if (!input.lookDrag && Math.abs(input.lookX || 0) + Math.abs(input.lookY || 0) < 0.1) { Q.yaw *= 1 - Math.min(1, dt * 0.9); Q.pitch *= 1 - Math.min(1, dt * 0.9); }
        if (!Q.sp) return true; _f.set(0, 0, 1).applyQuaternion(Q.sq); _u.set(0, 1, 0).applyQuaternion(Q.sq); _x.set(1, 0, 0).applyQuaternion(Q.sq); const side = Q.seat & 1 ? 1 : -1; let fov = tall ? 78 : 66;
        if (Q.view === 0) { _v.copy(Q.sp).addScaledVector(_u, 1.92).addScaledVector(_f, 0.12).addScaledVector(_x, side * 0.16); _q2.setFromAxisAngle(calm ? _s.set(0, 1, 0) : _u, Q.yaw); _look.copy(_f).applyQuaternion(_q2).addScaledVector(_u, -0.2 - Q.pitch).normalize(); fov += K.clamp((Q.v - 6) * 0.8, 0, 8); }
        else if (Q.view === 1) { const a = 0.38 * side + Q.yaw * 0.7, d = M.row ? 1.72 : tall ? 4.2 : 3.4; _v.copy(Q.sp).addScaledVector(_f, Math.cos(a) * d).addScaledVector(_x, Math.sin(a) * d).addScaledVector(_u, 1.75 + Q.pitch); _look.copy(Q.sp).addScaledVector(_u, 0.95).sub(_v).normalize(); fov = M.row ? (tall ? 84 : 72) : tall ? 66 : 54; }
        else { const h = Math.max(7, M.tall), a = Q.yaw * 0.6 + 0.5, d0 = 17.5 + h * 0.25; world(Math.sin(a) * d0, 3.4 + h * 0.2 + Q.pitch * 6, Math.cos(a) * d0, _v); _look.copy(Q.sp); _look.y += 0.7; const d = _v.distanceTo(_look); _look.sub(_v).normalize(); fov = K.clamp(2 * Math.atan((tall ? 8 : 5.2) / d) * 57.3, 16, 60); }
        if (!Q.aim || Q.snap) { Q.aim = _look.clone(); Q.cp = _v.clone(); Q.up3 = new THREE.Vector3(0, 1, 0); } else { Q.aim.lerp(_look, Math.min(1, dt * (Q.view === 0 ? (calm ? 5 : 14) : 9))).normalize(); if (Q.view === 2) Q.cp.lerp(_v, Math.min(1, dt * 6)); else Q.cp.copy(_v); }
        cam.position.copy(Q.cp); if (calm || Q.view === 2) cam.up.set(0, 1, 0); else cam.up.copy(Q.up3.lerp(_s.set(0, 1, 0).lerp(_u, 0.7), Math.min(1, dt * 9))).normalize(); cam.lookAt(_look.copy(Q.cp).add(Q.aim)); if (Q.snap) cam.fov = fov; Q.snap = false; cam.fov += (fov - cam.fov) * Math.min(1, dt * 4); cam.updateProjectionMatrix(); cam.up.set(0, 1, 0); ctx.cam.snap(); return true;
    }
    const actions = [
        { id: "worksPlans", x: 1.6, z: 15.8, r: 3.2, short: "PLANS", can: () => S.mode === "empty" && !S.ui && !S.talking, label: () => "BUILD SOMETHING LOUD", act: () => plans() },
        { id: "worksSite", x: 4.6, z: 15.4, r: 3, short: "TALK", can: () => S.mode === "site", label: () => S.row && S.row.by && !W.mine(LOT) ? `${S.row.by} IS BUILDING THIS` : "HOW'S IT GOING, MR. FINK?", act: talkSite },
        { id: "worksCut", x: G.x, z: 14.6, r: 3.4, short: "CUT", can: () => S.mode === "ready" && W.mine(LOT), label: () => (paper.up() ? PAPER.gate : "CUT THE RIBBON"), act: cut },
        { id: "worksPaper", get x() { const p = paper.spot(); return p ? p[0] : 0; }, get z() { const p = paper.spot(); return p ? p[1] : -99; }, r: 2.2, short: "TALK", can: () => !!S.pin && !S.riding, label: () => "TALK TO THE INSPECTOR", act: () => paper.talk(ride) },
        { id: "worksRide", x: BOOTH.x, z: 15.6, r: 3.2, short: "RIDE", can: () => S.mode === "open" && !S.riding, label: () => W.mine(LOT) ? (S.row.full ? "THE BOX IS FULL" : S.row.name) : `RIDE ${S.row.name} · ${W.fare(S.row)} coins`, act: talkOp },
        { id: "worksGate", x: G.x, z: 15.2, r: 2.6, short: "RIDE", can: () => S.mode === "open" && !S.riding, label: () => `RIDE ${S.row.name}` + (W.mine(LOT) ? "" : ` · ${W.fare(S.row)} coins`), act: ride },
    ];
    /** It's not theirs any more, and she's there: it comes down in front of her. done() after. → false: nobody's watching */
    function fall(done) { if (!S.group || !S.B || S.fell || S.kit.dist > 70 || !["site", "ready", "open"].includes(S.mode)) return false; const site = S.site; if (site) site.group.visible = false; for (const o of S.sheet || []) o.visible = false; S.B.group.visible = true; S.fell = wreck(S, k => S.B.rise(k), S.B.M.tall, 12.6); S.fell.done = done; for (const p of S.folk) { p.obj.position.set(G.x - 1 + S.folk.indexOf(p) * 2, 0, 17.6); p.obj.rotation.y = Math.PI; } return true; }
    /** Shabbos and Yom Tov: nobody works, nothing moves (coney offers no ✋ either). */
    function dispose() {
        const Q = S.riding; if (Q && ctx.foot && ctx.foot.person) finish(Q, ctx.foot.person, ctx.foot.debug.F, true); if (S.ui) { S.ui = null; document.body.classList.remove("cp-busy"); } if (S.unseat) S.unseat(); if (S.mode === "empty" || S.mode === "plan") empty.dispose();
        paper.clear(); Object.assign(S, { fell: null, group: null, B: null, site: null, folk: [], fink: null, op: null, riding: null, unseat: null, spawned: [], lunch: null, ribbon: null, pk: [], pkKey: "", moodT: 1, sayT: 6, mode: "", rose: null, A: null, row: null, talking: null, cheerT: 0 });
    }
    return { LOT, build, update, fall, paper, plans, cut, talkOp, talkSite, ride, actions, dispose, debug: { S, R, B, K, now, empty } };
}
