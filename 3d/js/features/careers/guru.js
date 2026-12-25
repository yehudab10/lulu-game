// features/careers/guru.js — ✨ THE KVELL METHOD™'s seminar room + the seminar itself (plan §6.9; the role: roles/guru.js).
//
// The room: careers claims a FOR LEASE front in Lakewood (fronts.js) and dresses storefronts' shop room as THE KVELL
// METHOD™ — Coach Brendan Fishbaum at the counter (the desk careers wraps), the Essential Schmaltz™ table. Only where THE
// 18+ SWITCH is on (ctx.adult; decision 9), never in Dina's mode, US only.
// A SEMINAR (her shift, INDOORS — engine.js › INDOOR): folding chairs come out in two rows facing the counter, the
// attendees file in and sit (seeded looks), she takes the front in her blazer + headset, Brendan sits off to the side
// with his clipboard. Each moment of the seminar is one attendee speaking (the dialogue box shows their face); her
// picked line → the room answers: they CLAP (well), nod (okay), fold their arms / look at the door (bad). Then she's
// paid inside the career cap (the smallest bands of any role: the money flows up), the chairs go, the room is a shop
// again. Not now = the seminar wraps early, paid for what was done.
// THE ENDING (rank 4, Diamond): the State Attorney's letter at Brendan's counter, asked once — keep climbing (FRAUD
// (A LITTLE) on file, the role ends) or have an awakening (refund her recruits — a sink —, the block trusts her, the
// role ends) — asked whenever she comes to the counter until she decides. Either way she can buy in again later: the
// fee is paid once, kept on her record.
// Other players (golden rule 11): her blazer + headset are her outfit. 👥 A FRIEND IN HER AUDIENCE (ci/careers-world): the
// Kvell front is a shared room (only this front) and her seminar rides ONE room pose bit; a friend's client puts the same
// chairs out and the friend may ✋ take a seat (another bit) — on her screen that attendee steps out for the friend.
import * as THREE from "three";
import { ctx, on, emit, hook } from "../../core/ctx.js";
import { wallet, saveSoon } from "../../core/save.js";
import { ensureModels } from "../../models.js";
import { ROLES } from "./roles/index.js";
import * as R from "./rules.js";
import { S, K, live, endShift, pushResult, quit, INDOOR, ENDINGS, adultNow } from "./engine.js";
import { claimFront, ROOM_ID } from "./fronts.js";
import { current } from "../interiors/engine.js";
import { SHARED } from "../together/rooms.js";
import { input } from "../../input.js";

const G = ROLES.guru;
const on_ = () => live("guru") && adultNow();
export const GU = { stats: { seminars: 0, claps: 0, folds: 0 }, force: {}, cur: null };
const wait = (rt, s) => new Promise(res => { let t = 0; const id = setInterval(() => { t += 0.05; if (t >= s || rt.disposed) { clearInterval(id); res(); } }, 50); });

export const ROW = {
    sign: ["THE KVELL METHOD™", "seminars · wednesdays · free bagels"], emoji: "✨",
    who: { key: "npcMan", name: "Coach Brendan", colors: { Top: "#546E7A", Bottom: "#37474F", Hair: "#8D6E63" } },
    pal: ["#e0f2f1", "#80cbc4", "#00897b"],
    hi: ["Are you THRIVING? You look like you're almost thriving.", "Every no is just a yes that hasn't kvelled yet.", "My upline's upline has a boat. A BOAT. That could be you. Well. Your upline."],
    act: { label: "🧴 Sniff the Essential Schmaltz™", lines: ["It smells exactly like a Friday afternoon kitchen. That's the whole product. Brendan sighs happily.",
        "\"Notes of onion, a hint of chicken, a finish of Bubbe.\" Brendan reads it off the label with feeling.",
        "She sniffs. She's hungry now. \"That's the schmaltz WORKING,\" says Brendan."] },
};
const FR = claimFront({ id: "kvell", town: "lakewood", label: "✨ THE KVELL METHOD™", row: ROW, on: on_, role: G, style: { bg: "#4A148C", fg: ["#FFD54F", "#F3E5F5"] } });

// ── the seminar ──
const TOPS = ["#AD1457", "#3949AB", "#00838F", "#EF6C00", "#2E7D32", "#6A1B9A", "#5D4037", "#C62828"];
const BOTTOMS = ["#37474F", "#4E342E", "#283593", "#3F7A55", "#6A4C93"];
const HAIRS = ["#3E2723", "#5D4037", "#212121", "#8D6E63", "#BF8F54", "#9E9E9E"];
function chairs(rt, spots) {
    const g = new THREE.Group(); g.name = "KvellChairs";
    const seat = new THREE.MeshStandardMaterial({ color: "#B0BEC5", roughness: 0.6, metalness: 0.3 }), leg = new THREE.MeshStandardMaterial({ color: "#546E7A", metalness: 0.5, roughness: 0.4 });
    for (const s of spots) {
        const c = new THREE.Group(); c.position.set(s.x, 0, s.z); c.rotation.y = s.ry;
        const st = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.04, 0.44), seat); st.position.y = 0.46; c.add(st);
        const bk = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.4, 0.04), seat); bk.position.set(0, 0.68, -0.21); c.add(bk);
        for (const [x, z] of [[-0.2, -0.19], [0.2, -0.19], [-0.2, 0.19], [0.2, 0.19]]) { const l = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.46, 0.03), leg); l.position.set(x, 0.23, z); c.add(l); }
        g.add(c);
    }
    rt.add(g);
    return g;
}
/** The whiteboard behind her: the triangle she pretends isn't a pyramid. */
function board(rt, x, z, ry) {
    const c = document.createElement("canvas"); c.width = 256; c.height = 160;
    const q = c.getContext("2d");
    q.fillStyle = "#FAFAFA"; q.fillRect(0, 0, 256, 160); q.strokeStyle = "#90A4AE"; q.lineWidth = 8; q.strokeRect(4, 4, 248, 152);
    q.strokeStyle = "#00897B"; q.lineWidth = 5; q.beginPath(); q.moveTo(128, 28); q.lineTo(44, 132); q.lineTo(212, 132); q.closePath(); q.stroke();
    for (let r = 0; r < 4; r++) for (let k = 0; k <= r; k++) { q.fillStyle = r === 0 ? "#FFB300" : "#26A69A"; q.beginPath(); q.arc(128 - r * 18 + k * 36, 46 + r * 24, 6, 0, 7); q.fill(); }
    q.fillStyle = "#C62828"; q.font = "700 18px Fredoka, Arial"; q.textAlign = "center"; q.fillText("KVELL!", 128, 152);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 0.82), new THREE.MeshBasicMaterial({ map: t }));
    m.position.set(x, 1.55, z); m.rotation.y = ry; m.name = "KvellBoard";
    rt.add(m);
    return m;
}

/** The seminar's floor plan from the room itself (Brendan at his counter, the door) — the same on every screen, so a
 *  friend's client puts its chairs where hers are: two rows of three facing the front. */
export function seatsOf(rt) {
    const own = rt.byId.owner, door = rt.spots.door || { x: 0, z: -2.9 };
    const front = own ? { x: own.p.obj.position.x, z: own.p.obj.position.z } : { x: 0, z: 2.1 };
    const dir = Math.sign(door.z - front.z) || -1;                    // (from the counter toward the door)
    const stage = { x: front.x, z: front.z + dir * 1.55 }, face = Math.atan2(0, dir), seats = [];
    for (let row = 0; row < 2; row++) for (let k = 0; k < 3; k++) seats.push({ x: (k - 1) * 1.15, z: stage.z + dir * (1.35 + row * 1.0), ry: face + Math.PI });
    return { own, front, dir, stage, face, seats };
}

INDOOR.guru = async function seminar(rt, r, o) {
    const sh = S().shift;
    if (!sh || sh.role !== "guru") return;
    const me = rt.lulu.obj, was = { x: me.position.x, z: me.position.z, ry: me.rotation.y };
    const { own, front, dir, stage, face, seats } = seatsOf(rt);
    K.indoor = true; rt.lock = true;
    try { await ensureModels(["npcMan", "npcWoman"]); } catch (e) { /* */ }
    const people = [], dice = R.rng((sh.seed ^ 0x51ed27) >>> 0);
    let ch = null, wb = null, brendanWas = null;
    try {
        ch = chairs(rt, seats);
        wb = board(rt, stage.x - 1.6, front.z + dir * 0.35, face);
        // Brendan sits off to the side with his clipboard
        if (own) { brendanWas = { x: own.p.obj.position.x, z: own.p.obj.position.z, ry: own.p.obj.rotation.y }; own.p.obj.position.set(stage.x + 2.3, 0, stage.z + dir * 0.4); own.p.obj.rotation.y = face - 0.9 * dir; }
        seats.forEach((s, k) => {
            const cast = k % 2 ? "man" : "woman";
            const colors = { Top: TOPS[Math.floor(dice() * TOPS.length)], Bottom: BOTTOMS[Math.floor(dice() * BOTTOMS.length)], Hair: HAIRS[Math.floor(dice() * HAIRS.length)] };
            try { people.push(rt.person("kvell" + k, cast === "man" ? "npcMan" : "npcWoman", { x: s.x, z: s.z, ry: s.ry }, { name: "Attendee", colors, pose: { sit: true }, collide: false, faceLulu: false, y: 0.06 })); } catch (e) { people.push(null); }
        });
        me.position.set(stage.x, 0, stage.z); me.rotation.y = face;
        GU.cur = { rt, people, seats, ch, wb };
        await rt.say(o.name || r.home.who, r.L.behind, o);
        GU.stats.seminars++;
        while (sh.i < sh.calls.length && !rt.disposed) {
            const def = r.calls.find(x => x.id === sh.calls[sh.i].id);
            if (!def) { pushResult("okay"); continue; }
            const who = people[(sh.i * 2 + (def.stage.cast === "man" ? 1 : 0)) % people.length];
            const order = def.opts.map((_, k) => k);
            for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(dice() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
            const D = { person: who || null, emoji: def.emoji, color: r.color };
            if (who) try { who.p.act((def.stage.idle || ["look"])[0]); } catch (e) { /* */ }
            const f = GU.force.pick;
            const pick = f ? order.findIndex(k => def.opts[k].q === f) : await rt.choose(def.who, def.ask, order.map(k => def.opts[k].t).concat(["Not now"]), D);
            if (rt.disposed) break;
            if (pick == null || pick < 0 || pick >= order.length) { if (!f) await rt.say(o.name || r.home.who, r.L.early, o); break; }
            const opt = def.opts[order[pick]];
            try { const gst = def.stage.lulu && def.stage.lulu[opt.q]; if (gst) rt.lulu.act(gst); } catch (e) { /* */ }
            await wait(rt, f ? 0.05 : 0.5);
            // the room answers
            for (const p of people) if (p) try { p.p.act(opt.q === "well" ? "clap" : opt.q === "bad" ? (dice() < 0.5 ? "facepalm" : "shrug") : "nod"); } catch (e) { /* */ }
            if (opt.q === "well") GU.stats.claps++; else if (opt.q === "bad") GU.stats.folds++;
            if (!f) await rt.say(def.who, opt.say, D);
            pushResult(opt.q);
        }
    } catch (e) { console.error("[careers] seminar", e); }
    finally {
        GU.cur = null; K.indoor = false; for (const p of people) if (p && p.p && p.p.obj) p.p.obj.visible = true; AUD.hidden.clear();
        if (ch) ch.removeFromParent();
        if (wb) wb.removeFromParent();
        for (const p of people) if (p && p.p && p.p.obj) p.p.obj.removeFromParent();
        if (own && brendanWas && !rt.disposed) { own.p.obj.position.set(brendanWas.x, 0, brendanWas.z); own.p.obj.rotation.y = brendanWas.ry; }
        if (!rt.disposed) { me.position.set(was.x, 0, was.z); me.rotation.y = was.ry; rt.lock = false; }
        const s2 = S().shift;
        if (s2 && s2.role === "guru") endShift(s2.back ? "done" : "walked");
    }
};

// ── the ending she chooses (Diamond: the State Attorney's letter) — asked at Brendan's counter before anything else ──
ENDINGS.guru = async (rt, r, rec, o) => {
    if (rec.rank < 4) return false;
    const who = (o && o.name) || r.home.who;
    const i = await rt.choose(who, r.L.ending, [r.L.endClimb, r.L.endWake, "Not now"], o);
    if (i === 0) {
        if (ctx.law && ctx.law.addWarrant) try { ctx.law.addWarrant(["FRAUD (A LITTLE)"]); } catch (e) { /* */ }
        quit("guru");
        emit("careers:role", { role: "guru", rank: 0, how: "fraud" });
        await rt.say(who, r.L.endClimbSaid, o);
        return true;
    }
    if (i === 1) {
        const n = Math.min(r.L.refund, wallet.coins | 0);
        if (n > 0) { wallet.spend(n); saveSoon(); }
        if (ctx.react && ctx.react.did) try { ctx.react.did("careers:awakening", { trusted: 2 }, [], "block"); } catch (e) { /* */ }
        quit("guru");
        emit("careers:role", { role: "guru", rank: 0, how: "awakening" });
        emit("stat", { id: "careersAwakening", n: 1 });
        await rt.say(who, r.L.endWakeSaid, o);
        return true;
    }
    return true;          // ("Not now": nothing else at the counter until she decides — the letter is on the table)
};

// ── 👥 A FRIEND IN HER AUDIENCE (golden rule 11; ci/careers-world) ──
// The Kvell front is a SHARED room: together/rooms.js › SHARED.storefront, wrapped here for this front only ("kvell:<town>";
// any other front keeps whatever it had — today: not shared). Two of the room's own pose bits ride d.x.in (ROOM_BITS — no
// new field, the relay passes d.x unchanged): HOST = her seminar is on · SEAT = I'm sitting in an attendee's chair.
//   • a friend's client seeing HOST puts the same folding chairs out (seatsOf — the room's own geometry) + ✋ Take a seat:
//     the friend walks to a free chair and SITS (SEAT on); the stick = up again. Her chairs gone = the friend's go too.
//   • on her screen, the attendee in the chair a SEAT friend sits in steps out — the friend's own Lulu is in it.
// Nothing is paid, nothing is said for anyone, nothing acts on her: a visitor in a chair (the seminar stays hers).
export const AUD = { bit: { host: 0x400, seat: 0x800 }, rt: null, ch: null, hotRt: null, seat: null, seen: 0, mates: new Map(), hidden: new Map(), stats: { built: 0, sat: 0, hid: 0 } };
{ const prev = SHARED.storefront; SHARED.storefront = () => (FR.inside && FR.town ? "kvell:" + FR.town : prev ? prev() : null); }
const nowMs = () => (typeof performance !== "undefined" ? performance.now() : Date.now());
/** Up out of the chair (the stick, her chairs put away, the room left). */
function standUp(rt) {
    const s = AUD.seat;
    if (!s) return;
    AUD.seat = null;
    if (rt && !rt.disposed) { rt.luluPose = null; rt.lulu.obj.position.set(s.x, 0, s.z + s.back * 0.8); try { rt.vel.set(0, 0, 0); } catch (e) { /* */ } }
}
function putAway() {
    standUp(AUD.rt);
    if (AUD.ch) AUD.ch.removeFromParent();
    AUD.ch = null;
}
/** A friend's figure in this room, with their pose bits (together/rooms.js calls it after each friend's pose). */
function mate(rt, person, bits) {
    const o = person && person.obj;
    if (!o) return;
    AUD.mates.set(person, { x: o.position.x, z: o.position.z, t: nowMs() });
    // MY seminar, a friend in a chair: that attendee steps out (the friend sits there)
    if (GU.cur && GU.cur.rt === rt) {
        if (bits & AUD.bit.seat) {
            let k = -1, best = 0.9;
            GU.cur.seats.forEach((s, i) => { const d = Math.hypot(s.x - o.position.x, s.z - o.position.z); if (d < best) { best = d; k = i; } });
            const p = k >= 0 ? GU.cur.people[k] : null;
            if (p && p.p && p.p.obj) { if (p.p.obj.visible) AUD.stats.hid++; p.p.obj.visible = false; AUD.hidden.set(k, nowMs()); }
        }
        return;
    }
    // HER seminar on a friend's screen: the chairs come out here too
    if (!(bits & AUD.bit.host)) return;
    AUD.seen = nowMs();
    if (AUD.rt !== rt) { putAway(); AUD.rt = rt; }
    if (!AUD.ch) { AUD.ch = chairs(rt, seatsOf(rt).seats); AUD.ch.name = "KvellChairsMate"; AUD.stats.built++; }
    if (AUD.hotRt !== rt) {
        AUD.hotRt = rt;
        const G0 = seatsOf(rt), back = G0.seats[4];
        rt.hot({ id: "kvellSeat", x: back.x, z: back.z + G0.dir * 0.9, r: 1.6, label: () => "🪑 Take a seat · the seminar",
            enabled: () => !!AUD.ch && !AUD.seat && AUD.rt === rt,
            action: rt2 => takeSeat(rt2) });
    }
}
/** ✋ Take a seat: the free chair nearest the back (not one a friend is in), walked to, sat in. */
export async function takeSeat(rt) {
    if (!AUD.ch || AUD.seat) return false;
    const G0 = seatsOf(rt), t = nowMs(), order = [4, 3, 5, 1, 0, 2];
    const taken = i => [...AUD.mates.values()].some(m => t - m.t < 1500 && Math.hypot(m.x - G0.seats[i].x, m.z - G0.seats[i].z) < 0.6);
    const k = order.find(i => !taken(i));
    if (k == null) return false;
    const s = G0.seats[k];
    try { await rt.walkTo(s.x, s.z + G0.dir * 0.7, 2.5); } catch (e) { /* */ }
    if (rt.disposed || !AUD.ch) return false;
    AUD.seat = { k, x: s.x, z: s.z, ry: s.ry, back: G0.dir };
    rt.luluPose = { sit: true };
    AUD.stats.sat++;
    return true;
}
function patch(def) {
    if (!def || def._kvellAud) return;
    def._kvellAud = true;
    const sb = def.shareBits, mt = def.mate, lp = def.luluPost;
    def.shareBits = rt => ((sb ? sb(rt) | 0 : 0) | (GU.cur && GU.cur.rt === rt ? AUD.bit.host : 0) | (AUD.seat && AUD.rt === rt ? AUD.bit.seat : 0));
    def.mate = (rt, person, bits, dt) => { if (mt) mt(rt, person, bits, dt); try { mate(rt, person, bits); } catch (e) { /* never breaks a friend */ } };
    def.luluPost = (rt, dt) => {
        if (lp) lp(rt, dt);
        const s = AUD.seat;
        if (!s || AUD.rt !== rt) return;
        if (Math.hypot(input.moveX || 0, input.moveY || 0) > 0.4 && !rt.busy && !ctx.dialogOpen) { standUp(rt); return; }
        rt.lulu.obj.position.set(s.x, 0, s.z); rt.lulu.obj.rotation.y = s.ry;
        try { rt.vel.set(0, 0, 0); } catch (e) { /* */ }
    };
}
on("interior:enter", e => { if (e && e.id === ROOM_ID) { const rt = current(); if (rt) patch(rt.def); } });
on("interior:leave", () => { AUD.seat = null; AUD.ch = null; AUD.rt = null; AUD.hotRt = null; AUD.mates.clear(); });
// (each frame: her seminar's chairs gone from the friend's screen → ours go; a friend up out of a chair → the attendee back)
hook("hud", () => {
    const t = nowMs();
    if (AUD.ch && (t - AUD.seen > 2500 || current() !== AUD.rt || (AUD.rt && AUD.rt.disposed))) putAway();
    if (AUD.hidden.size && GU.cur) for (const [k, at] of AUD.hidden) if (t - at > 600) { const p = GU.cur.people[k]; if (p && p.p && p.p.obj) p.p.obj.visible = true; AUD.hidden.delete(k); }
});

export const guruDebug = { GU, ROW, FR, AUD, seatsOf, takeSeat, mate };
