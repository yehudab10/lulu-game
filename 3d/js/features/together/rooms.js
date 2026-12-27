// features/together — FRIENDS IN THE SAME BUILDING SEE EACH OTHER.
//
// Every walk-in place runs on the interiors engine (interiors/engine.js: a Room with its own little scene), so this
// is ONE layer over all of them — no per-building netcode:
//   • me: while I'm inside a SHARED room in a 🎉 party, my spot in that room rides in my snapshot extras:
//         d.x.in = [room id, instance, x×100, z×100, facing×100, pose bits]   (~7 Hz, ~40 bytes; lying or up high: + height, tilt x, tilt z, ×100)
//     (instance: which one — a house's "town:house:door", whose home for Lulu's house; "" = the door I came in by,
//      d.x.dr, tells two bars apart)
//   • friends: anyone in my party whose d.x.in is MY room is drawn in my room's scene: their Lulu (hair, jumpsuit),
//     walking where they walk (eased ~220 ms behind, like the street), their pose (sitting, dancing, crouching,
//     talking), their emotes (d.x.e — the same 8 gestures + phrase bubbles) and their nametag. They come in at the
//     door and walk out through it.
// What stays each screen's own: the room's people and their scripts (the bartender, the residents and their
// view cones, the cholent), every reward and every bill. A friend can't spend my coins, get me spotted, arrested
// or locked in — nothing they do reaches my room's logic: on my screen they're a visitor nobody reacts to.
// Strangers are never inside with you (only party members ever publish / match d.x.in).
// Cost: a friend inside is one Person rig (a handful of draw calls) + one nametag sprite; nothing when alone.
import * as THREE from "three";
import { ctx, on, emit } from "../../core/ctx.js";
import { models, ensureModels } from "../../models.js";
import { spawnPerson } from "../../core/people.js";
import { current, setShareInst } from "../interiors/engine.js";
import { tone } from "../interiors/fx.js";
import { EMOTES } from "../party/emotes.js";
import { personKey } from "../party/remote.js";
import { friends, friendHex, zoneOf } from "./where.js";
import { SKINS } from "../../car.js";

/** A friend's outfit, compact (features/clothes: d.x.ot) — "" for none / an old client. */
const otOf = p => (p && p.x && typeof p.x.ot === "string" ? p.x.ot.slice(0, 160) : "");

/** Another player (multiplayer's EVERYONE peer) seen the way the room's Mate reads a friend: her hair, outfit, spot. */
const mpView = p => ({ hc: p.hc || "", hs: p.hs || null, x: { in: p.in, ot: p.ot || "", e: null, dm: p.dm || null } });
const skinHexOf = sk => (SKINS[sk] || SKINS.pink).body;
/** Which rooms friends share, and how two copies of a room are told apart. */
export const SHARED = {
    home: () => (ctx.homes && ctx.homes.house ? ctx.homes.house.key : null),       // a house in town: its door
    bar: () => "", school: () => "", hospital: () => "", police: () => "", beach: () => "",       // the roadside doors: by the door (d.x.dr)
    courthouse: () => "",                                       // (places: the town's precinct / hospital reuse police / hospital — the door tells them apart)
    yeshiva: () => "",                                          // (features/yeshiva: the big yeshiva — one in town, the door tells copies apart)
    shul: () => "",                                             // (features/shul: the town's shul — the door tells two copies apart)
    bank: () => (ctx.town && ctx.town.active ? ctx.town.id || "" : null),     // the town's bank (heist): one lobby per town
    shopsPizza: () => (ctx.town && ctx.town.active ? ctx.town.id || "" : null), shopsBakery: () => (ctx.town && ctx.town.active ? ctx.town.id || "" : null),   // (features/shops: the walk-in shops, one per town)
    terminal: () => "jfk",                                      // ✈️ the JFK terminal (features/airport): one hall
    clothesShop: () => (ctx.clothes && ctx.clothes.shopNow ? ctx.clothes.shopNow() : null),   // 👗 features/clothes: one per town (+ JFK's luxury house)
    lanes: () => "midwood",                                     // 🎳 features/lanes: East Midwood Lanes (one alley — its games are shared, net.js)
    arcade: () => "midwood",                                    // 🕹️ features/arcade: Dovid & Bubbe's (one arcade; her card, tickets + prizes stay hers)
    casino: () => "jfk",                                        // 🎰 features/casino: Resorts Whirled by JFK (one casino floor; bets stay personal)
    phonestore: () => "midwood",                                // 📱 features/phonestore: Kumquat on Kings Hwy (one store; what she buys stays hers)
    petstore: () => (ctx.town && ctx.town.active ? ctx.town.id || "" : null),      // 🐾 features/pets/store: Kvetch & Fetch, one per town (what she adopts + buys stays hers)
    kollege: () => (ctx.town && ctx.town.active ? ctx.town.id || "" : null),       // 🎓 features/careers/kollege: the Kollege's hall, one per town (her classes, sessions and tuition stay hers)
    hotelLobby: () => "jfk", hotelPlane: () => "jfk",                                    // 🛎️ features/hotel: the TKA Hotel's lobby (one hotel, by JFK)
};
// (🌍 ci/sharedrooms: the interiors engine runs a shared room's people on the world clock — it asks here which copy it is)
setShareInst(id => { const f = SHARED[id]; if (!f) return null; try { const v = f(); return v == null ? null : String(v); } catch (e) { return null; } });
/** (ci/highlife) another feature's shared room — e.g. Gelt Street's residences: the instance is whose home it is. */
export const addShared = (id, fn, opts = null) => { if (id && typeof fn === "function") { SHARED[id] = fn; if (opts && typeof opts.zone === "string" && /^[a-z0-9_]{1,16}$/.test(opts.zone)) ZONED[id] = opts.zone; } };
/** (ci/fedprison) ONE PLACE FOR EVERYONE, wherever they came from: a room whose players are on a fixed zone on the wire
 *  (`addShared(id, fn, { zone })` — the federal camp: every prisoner, arrested in any town or on the highway, is in place
 *  room "WT" + ZONE). Friends + strangers match by the instance alone (no town, no door). → zone string, or undefined. */
export const ZONED = {};
/** A home (a house, or a room that says `def.privateHome` — the residences): friends only, never the public room. */
const priv = R => R.id === "home" || !!(R.rt && R.rt.def && R.rt.def.privateHome);
/** …and the ones that stay personal for now (with why) — ARCHITECTURE › the party parity table. */
export const NOT_SHARED = {
    luluHome: "Ima's house is family only (roadmap 23, ci/moveout): everyone has her own copy, friends get a refusal at the door",
};

const DOOR_MATCH = 25;          // two friends' doors this close (m) = the same building
const LAG = 220;                // draw friends this far in the past (ms) — the same idea as the street's interpolation
const M = { rt: null, id: "", inst: "", mates: new Map(), sendT: 0, sent: null, myDoor: null };
const _a = [0, 0, 0, 0, 0, 0];

/** My room right now: { rt, id, inst } — a shared room in a party — or null. */
export function myRoom() {
    if (!ctx.party || !ctx.party.active) return null;
    return roomNow();
}
/** The shared room I'm in right now (party or not), or null. */
function roomNow() {
    if (ctx.state !== "interior") return null;
    const rt = current();
    if (!rt || !rt.ready || rt.disposed || !rt.set) return null;
    const f = SHARED[rt.def.id];
    if (!f) return null;
    const inst = f();
    if (inst == null) return null;
    return { rt, id: rt.def.id, inst: String(inst) };
}
export const setMyDoor = d => { M.myDoor = d; };
/** Stage 3 ("no ghosts"): the PUBLIC room I'm in — any shared room but a house (other players see me inside it, not just
 *  friends; multiplayer sends it as d.in) — or null. Houses stay friends-only; Ima's isn't shared at all. */
export function publicRoom() {
    const R = roomNow();
    if (!R || priv(R)) return null;
    const o = R.rt.lulu.obj;
    return { id: R.id, inst: R.inst, zone: ZONED[R.id] || null, x: Math.round(o.position.x * 100), z: Math.round(o.position.z * 100), h: Math.round(wrap(o.rotation.y) * 100), bits: myBits(R.rt), rc: castNow(R.rt) };
}
/** The people of the scene I'm in right now (`def.shareCast`), checked — or null. Friends get it as d.x.rc, everyone else
 *  in the same public room as d.ic (multiplayer/net.js): strangers see her scene too (golden rule 11). */
function castNow(rt) {
    if (!rt.def.shareCast) return null;
    let rc = null;
    try { rc = validCast(rt.def.shareCast(rt)); } catch (e) { rc = null; }
    return rc && rc.length ? rc : null;
}

/** Pose bits of my Lulu in the room (what friends need to draw her like I see her). Bits 1–32 are the engine's; a room
 *  may add its OWN from 64 up (`def.shareBits(rt)` — features/market: 64 = she's pushing a cart) and draw them on the
 *  others with `def.mate(rt, person, bits, dt)` (called after each friend's pose). An older client ignores the extra bits. */
const ROOM_BITS = 0x3fc0;
function myBits(rt) {
    const p = rt.luluPose || {}, o = rt.lulu.obj;
    let own = 0;
    if (rt.def && rt.def.shareBits) { try { own = (rt.def.shareBits(rt) | 0) & ROOM_BITS; } catch (e) { own = 0; } }
    // (the pose she is really in, core/people.js › poseKey: 1 sit · 2 dance · 4 cheer · 16 point. A room that seats her itself — the Kugel's booth — never told
    //  rt.luluPose, and her friends saw her stand on the bench. Hidden, for a close look at something: what the room says)
    const k = o.visible && rt.lulu.from && rt.lulu.from.key >= 0 ? rt.lulu.from.key : (p.sit ? 1 : 0) | (p.dance ? 2 : 0) | (p.cheer ? 4 : 0) | (p.point ? 16 : 0);
    return (k & 1 ? 1 : 0) | (k & 2 ? 2 : 0) | (k & 16 ? 4 : 0) | (k & 4 ? 8 : 0) | (o.scale.y < 0.88 ? 16 : 0) | (ctx.dialogOpen ? 32 : 0) | own;
}
/** She isn't simply standing on the floor: lying in a bed, up on a balcony, in the water → [height × 100, tilt x × 100, tilt z × 100], else null.
 *  (Friends saw her standing upright in the mattress. Three more numbers in d.x.in, only then; an older client ignores them.) */
function offFloor(rt) {
    const o = rt.lulu.obj, dy = o.position.y - rt.groundAt(o.position.x, o.position.z), tilt = Math.max(Math.abs(o.rotation.x), Math.abs(o.rotation.z)) > 0.15;
    return tilt || Math.abs(dy) > 0.28 ? [Math.round(dy * 100), Math.round(o.rotation.x * 100), Math.round(o.rotation.z * 100)] : null;       // (0.28: the hop of an emote is under it, and the friend's own figure hops)
}
function poseOf(bits, walk) {
    return { walk, sit: !!(bits & 1), dance: !!(bits & 2), point: !!(bits & 4), cheer: !!(bits & 8), talk: !!(bits & 32) };
}

/** Is friend p in my room? */
function inMine(p, R) {
    const a = p && p.x && Array.isArray(p.x.in) ? p.x.in : null;
    if (!a || a[0] !== R.id || p.m !== 7) return false;
    if (ZONED[R.id]) return String(a[1] || "") === R.inst;        // (one place for everyone: the instance alone)
    if (zoneOf(p) !== (ctx.town && ctx.town.active ? ctx.town.id || "" : "")) return false;
    const d = p.x.dr, m = M.myDoor;
    // (a town can stand at more than one interchange: the same house / bank key in another copy is another room.
    //  Off the towns (the airport's one terminal) there is only one copy: the instance key alone decides.)
    const far = !!zoneOf(p) && Array.isArray(d) && !!m && Math.hypot(d[0] / 10 - m[0] / 10, d[1] / 10 - m[1] / 10) > 80;
    if (R.inst || a[1]) return String(a[1] || "") === R.inst && !far;
    return Array.isArray(d) && !!m && Math.hypot(d[0] / 10 - m[0] / 10, d[1] / 10 - m[1] / 10) < DOOR_MATCH;
}

// ── A SCENE'S CAST, SHARED (golden rule 11; features/careers: a class's professor, a session's child + family) ──
// A room that stages a scene with people of its own says who is in it right now: `def.shareCast(rt)` → up to 8 rows
// [who, x×10, z×10, y×10, facing×10, bits] (bits: 1 sit · 2 a hand up · 4 both arms up · 8 walking) — it rides in my
// extras as d.x.rc. On a friend's screen each row is a puppet in THEIR copy of the room: `def.castOf(who)` → { key,
// colors, scale } resolves the id locally (ids, not looks or lines, go over the wire). Nothing a puppet does reaches
// the friend's own room logic.
const CAST_MAX = 8;
const validCast = rc => (Array.isArray(rc) ? rc.filter(r => Array.isArray(r) && typeof r[0] === "string" && r[0].length <= 24 && [1, 2, 3, 4, 5].every(k => Number.isFinite(r[k]))).slice(0, CAST_MAX) : []);
class Mate {
    constructor(uid, rt, p, look) {
        this.uid = uid; this.rt = rt; this.buf = []; this.leaving = 0; this.gone = false; this.emKey = ""; this.em = null; this.key = "";
        const colors = p.hc ? { Hair: p.hc } : null;
        this.ot = otOf(p);
        this.pk = personKey(p.hs);                          // (her salon hairdo: its own walking model)
        this.person = spawnPerson(this.pk, { colors, outfit: this.ot && ctx.clothes ? ctx.clothes.decode(this.ot) : false });
        this.person.obj.traverse(o => { if (o.isMesh) o.castShadow = true; });
        rt.set.add(this.person.obj);
        const NT = ctx.party && ctx.party.visuals && ctx.party.visuals.NameTag;
        this.tag = NT ? new NT() : null;
        this.name = look ? look.name : (ctx.party && ctx.party.displayName ? ctx.party.displayName(uid) : "");
        if (this.tag) { this.tag.set(this.name, look ? look.hex : friendHex(uid), {}); rt.set.add(this.tag.sp); }
        this.vx = 0; this.vz = 0;
    }
    push(a) {
        if (!(Number.isFinite(a[2]) && Number.isFinite(a[3]) && Number.isFinite(a[4]))) return;
        if (Math.abs(a[2]) > 10000 || Math.abs(a[3]) > 10000) return;        // (a room is ±30 m: anything else is junk)
        const n = (v, m) => (Number.isFinite(v) ? Math.max(-m, Math.min(m, v / 100)) : 0), dy = n(a[6], 12), rx = n(a[7], 3.2), rz = n(a[8], 3.2);
        const k = a[2] + "," + a[3] + "," + a[4] + "," + a[5] + "," + dy + "," + rx + "," + rz;
        if (k === this.key && this.buf.length) { this.buf[this.buf.length - 1].t2 = performance.now(); return; }
        this.key = k;
        this.buf.push({ t: performance.now(), x: a[2] / 100, z: a[3] / 100, ry: a[4] / 100, bits: a[5] | 0, dy, rx, rz });
        if (this.buf.length > 12) this.buf.shift();
    }
    update(dt, p) {
        // (a new hairdo — or its model just finished loading: the same Lulu, rebuilt in place)
        const pk = personKey(p && p.hs);
        if (pk !== this.pk) {
            const old = this.person.obj, q = spawnPerson(pk, { colors: p && p.hc ? { Hair: p.hc } : null, outfit: this.ot && ctx.clothes ? ctx.clothes.decode(this.ot) : false });
            q.obj.position.copy(old.position); q.obj.rotation.copy(old.rotation); q.obj.scale.copy(old.scale);
            q.obj.traverse(o => { if (o.isMesh) o.castShadow = true; });
            old.removeFromParent();
            this.rt.set.add(q.obj);
            this.person = q; this.pk = pk;
        }
        const o = this.person.obj, rt = this.rt;
        if (ctx.voice && this.tag && this.uid) { const talk = ctx.voice.talking(this.uid); if (talk !== !!this.tk) { this.tk = talk; this.tag.set(this.name, this.tag.col, { talk }); } }
        // (she changed in the fitting room while I watched: her new outfit, in place)
        const ot = otOf(p);
        if (ot !== this.ot && ctx.clothes) { this.ot = ot; const put = () => ctx.clothes.dress(this.person.obj, this.ot ? ctx.clothes.decode(this.ot) : {}); if (!(this.placed && !this.leaving && rt.def && rt.def.mateChange && rt.def.mateChange(rt, this, put))) put(); }          // (mateChange: the clothes shop's spin)
        let walk = 0, bits = 0;
        if (this.leaving > 0) {
            // out through the door: walk to it, then gone
            const d = rt.spots.door || { x: o.position.x, z: o.position.z };
            const dx = d.x - o.position.x, dz = d.z - o.position.z, dist = Math.hypot(dx, dz);
            this.leaving -= dt;
            if (dist > 0.2 && this.leaving > 0) { const k = Math.min(dist, 3.2 * dt) / dist; o.position.x += dx * k; o.position.z += dz * k; turn(o, Math.atan2(dx, dz), dt); walk = 3.2; }
            else { this.gone = true; return; }
        } else if (this.buf.length) {
            const T = performance.now() - LAG, B = this.buf;
            let i = B.length - 1;
            while (i > 0 && B[i].t > T) i--;
            const s0 = B[i], s1 = B[Math.min(B.length - 1, i + 1)];
            const u = s1 === s0 ? 1 : Math.max(0, Math.min(1, (T - s0.t) / Math.max(1, s1.t - s0.t)));
            const x = s0.x + (s1.x - s0.x) * u, z = s0.z + (s1.z - s0.z) * u;
            const px = o.position.x, pz = o.position.z;
            if (!this.placed) { o.position.set(x, rt.groundAt(x, z) + s1.dy, z); o.rotation.y = s0.ry; this.placed = true; }
            else { o.position.x = x; o.position.z = z; o.position.y += (rt.groundAt(x, z) + s1.dy - o.position.y) * Math.min(1, dt * 12); }
            o.rotation.x += (s1.rx - o.rotation.x) * Math.min(1, dt * 12); o.rotation.z += (s1.rz - o.rotation.z) * Math.min(1, dt * 12);
            const sp = dt > 0 ? Math.hypot(o.position.x - px, o.position.z - pz) / dt : 0;
            this.sp = (this.sp || 0) + (sp - (this.sp || 0)) * Math.min(1, dt * 8);
            walk = this.sp > 0.25 ? this.sp : 0;
            turn(o, s0.ry + wrap(s1.ry - s0.ry) * u, dt, walk > 0.3 ? 12 : 8);
            bits = s1.bits;
        }
        // crouching (sneaking in a house): the same squash my own Lulu does
        o.scale.y += ((bits & 16 ? 0.74 : 1) - o.scale.y) * Math.min(1, dt * 9);
        // an emote (the party's 8 gestures)
        const e = p && p.x && Array.isArray(p.x.e) ? p.x.e : null, ek = e ? (e[0] | 0) + ":" + (e[1] | 0) : "";
        if (ek && ek !== this.emKey) {
            this.emKey = ek;
            const E = EMOTES[e[0] | 0];
            if (E) { this.em = { E, t: 0 }; if (rt.bubbles) rt.bubbles.say(E.say === E.e ? E.e : `${E.e} ${E.say}`, o, 2.4); emit("party:emote", { uid: this.uid, i: e[0] | 0, id: E.id, me: false, room: true }); }
        } else if (!ek) this.emKey = "";
        if (this.em) { this.em.t += dt; if (this.em.t > (this.em.E.dur || 2.6) || walk > 0.6) this.em = null; }
        const pose = this.em ? Object.assign({ walk }, this.em.E.pose) : poseOf(bits, walk);
        this.person.update(dt, pose);
        // (the room's own extras on her — features/market: her cart in front, her hands on it)
        if (rt.def && rt.def.mate) { try { this.hc = p && p.hc; rt.def.mate(rt, this.person, bits & ROOM_BITS, dt, this); } catch (e) { /* a room's extra never breaks the friend */ } }
        if (this.em && this.em.E.hop) o.position.y += Math.abs(Math.sin(this.em.t * 7)) * this.em.E.hop;
        // the nametag: over her head, readable from the room's camera, out of the way when the camera's close
        if (this.tag) {
            const cam = rt.set.camera.position, dist = Math.hypot(o.position.x - cam.x, o.position.z - cam.z);
            // (∝ distance: the same size on screen at any range — with a floor, a friend standing by the lens put her
            //  name across a phone in giant letters; right on top of the camera it's hidden)
            const k = Math.min(1.2, dist / 9);
            this.tag.sp.position.set(o.position.x, o.position.y + 2.25 * o.scale.y, o.position.z);
            this.tag.sp.scale.set(this.tag.base * k * 0.62, this.tag.base * this.tag.aspect * k * 0.62, 1);
            this.tag.sp.visible = dist > 1.6 && o.position.y > -1 && !(this.lens && this.lens.camA < 0.6) && !(rt.bubbles && rt.bubbles.list && rt.bubbles.list.some(b => b.at === o));
        }
    }
    /** The people of the scene my friend is in (d.x.rc), as puppets in my copy of the room. */
    syncCast(rc, dt) {
        const rt = this.rt, rows = this.leaving > 0 ? [] : validCast(rc), C = this.castMap || (this.castMap = new Map()), seen = new Set();
        if (!rt.def || !rt.def.castOf) return;
        for (const r of rows) {
            const who = r[0]; seen.add(who);
            let q = C.get(who);
            if (!q) {
                let d = null; try { d = rt.def.castOf(who); } catch (e) { d = null; }
                if (!d || !d.key || !models[d.key]) continue;
                const person = spawnPerson(d.key, { colors: d.colors || null, scale: d.scale || 1 });
                person.obj.position.set(r[1] / 10, r[3] / 10, r[2] / 10); person.obj.rotation.y = r[4] / 10;
                rt.set.add(person.obj);
                q = { person }; C.set(who, q); STATS.cast++;
            }
            const o = q.person.obj, k = Math.min(1, dt * 9), px = o.position.x, pz = o.position.z;
            o.position.x += (r[1] / 10 - o.position.x) * k; o.position.z += (r[2] / 10 - o.position.z) * k; o.position.y += (r[3] / 10 - o.position.y) * k;
            turn(o, r[4] / 10, dt, 9);
            const sp = dt > 0 ? Math.hypot(o.position.x - px, o.position.z - pz) / dt : 0, b = r[5] | 0;
            q.person.update(dt, { walk: (b & 8) || sp > 0.4 ? Math.max(1.2, Math.min(3, sp)) : 0, sit: !!(b & 1), wave: !!(b & 2), cheer: !!(b & 4) });
        }
        for (const [who, q] of C) if (!seen.has(who)) { q.person.obj.removeFromParent(); C.delete(who); }
    }
    dispose() { this.person.obj.removeFromParent(); if (this.tag) this.tag.dispose(); if (this.castMap) { for (const q of this.castMap.values()) q.person.obj.removeFromParent(); this.castMap.clear(); } }
}
export const STATS = { cast: 0, sentCast: 0 };
const wrap = a => { while (a > Math.PI) a -= Math.PI * 2; while (a < -Math.PI) a += Math.PI * 2; return a; };
function turn(o, want, dt, rate = 10) { o.rotation.y += wrap(want - o.rotation.y) * Math.min(1, dt * rate); }

/** A stranger's scene people, within the room's budget: the nearest strangers' scenes first, ≤ STRANGER_CAST puppets in
 *  all (a full hall of strangers in class never costs more than a class or two). Recounted every frame from M.mates order. */
const STRANGER_CAST = 10;
function strangerCast(m, uid) {
    const rows = validCast(m.mpCast);
    if (!rows.length || m.leaving > 0) return null;
    let used = 0;
    for (const [k, o] of M.mates) { if (k === uid) break; if (o.mpView && o.castMap) used += o.castMap.size; }
    return rows.slice(0, Math.max(0, STRANGER_CAST - used));
}
function clearMates() { if (M.rt) M.rt.others = null; for (const m of M.mates.values()) m.dispose(); M.mates.clear(); }

/** Per frame (features/together's rAF). */
import { shareVisit } from "../homes/sharedVisit.js";
export function tick(dt) {
    const R = roomNow(), party = !!(ctx.party && ctx.party.active);
    // ── publish my spot (or stop) ──
    if (R && party) {
        M.sendT -= dt;
        if (M.sendT <= 0) {
            M.sendT = 0.1;
            const o = R.rt.lulu.obj;
            _a[0] = R.id; _a[1] = R.inst; _a[2] = Math.round(o.position.x * 100); _a[3] = Math.round(o.position.z * 100);
            _a[4] = Math.round(wrap(o.rotation.y) * 100); _a[5] = myBits(R.rt); _a.length = 6;
            const up = offFloor(R.rt); if (up) _a.push(...up);
            const k = _a.join("|");
            if (k !== M.sent) { M.sent = k; ctx.party.setX("in", _a.slice()); }
            // (…and the cast of the scene I'm in, if this room stages one)
            const rc = castNow(R.rt), ck = rc ? JSON.stringify(rc) : "";
            if (ck !== (M.sentCast || "")) { M.sentCast = ck; ctx.party.setX("rc", ck ? rc : null); if (ck) STATS.sentCast++; }
        }
    } else if (M.sent) { M.sent = null; M.sentCast = ""; if (ctx.party && ctx.party.setX) { ctx.party.setX("in", null); ctx.party.setX("rc", null); } }
    // ── a new room (or none): drop the old visitors ──
    const rt = R ? R.rt : null;
    if (rt !== M.rt) { clearMates(); M.rt = rt; M.id = R ? R.id : ""; M.inst = R ? R.inst : ""; M.t = 0; }
    if (R?.id !== "home" && party) ctx.party.setX("hv", null);
    if (!R) return;
    M.t = (M.t || 0) + dt;
    if (!models.luluPerson) { ensureModels(["luluPerson"]).catch(() => { }); return; }
    const here = new Set();
    // other players in this PUBLIC room (multiplayer's d.in: everyone online, not only friends — stage 3)
    if (R.id !== "home" && ctx.mp && ctx.mp.peersIn) {
        const Z = ZONED[R.id] || (ctx.town && ctx.town.active ? ctx.town.id || "" : "");
        for (const p of ctx.mp.peersIn(R.id, R.inst, Z)) {
            const key = "mp:" + p.id, view = mpView(p);
            here.add(key);
            let m = M.mates.get(key);
            if (!m || m.leaving > 0) {
                if (m) m.dispose();
                m = new Mate(key, rt, view, { name: p.name || "Player", hex: skinHexOf(p.sk) });
                M.mates.set(key, m);
            }
            m.push(p.in);
            m.mpView = view;
            m.mpCast = p.ic || null;
        }
    }
    if (party) for (const uid of friends()) {
        const p = ctx.party.peer(uid);
        if (!p || !ctx.party.fresh(p, 8000) || !inMine(p, R)) continue;
        here.add(uid);
        let m = M.mates.get(uid);
        if (!m || m.leaving > 0) {
            if (m) { m.dispose(); }
            m = new Mate(uid, rt, p);
            M.mates.set(uid, m);
            if (M.t > 1.2) { tone(330, 0.08, "triangle", 0.08, 440); emit("together:in", { uid, room: R.id }); }       // (a friend walks in — not the ones already here when I did)
        }
        m.push(p.x.in);
    }
    if (R.id === "home" && (party || rt.data.V?.wasShared)) {
        rt.data.V.wasShared = party;
        shareVisit(rt, ctx.party, here, M.mates, dt);
    }
    for (const [uid, m] of M.mates) {
        if (!here.has(uid) && !m.leaving) { m.leaving = 1.6; emit("together:out", { uid, room: R.id }); }
        m.update(dt, m.mpView || (ctx.party && ctx.party.peer(uid)));
        // (the people of the scene she's in: a friend's from the party extras, a stranger's from d.ic — capped per room)
        const pp = m.mpView ? null : ctx.party && ctx.party.peer(uid), rc = m.mpView ? strangerCast(m, uid) : pp && pp.x ? pp.x.rc : null;
        try { m.syncCast(rc, dt); } catch (e) { /* another player's scene never breaks my room */ }
        if (m.gone) { m.dispose(); M.mates.delete(uid); }
    }
    rt.others = [...M.mates.values()].map(m => { const q = m.lens || (m.lens = {}); q.p = m.person; return q; });       // (whoever of them stands between the lens and her is faded as the room's own people are: engine.js › fadePeople)
}
/** A friend inside room `id` / instance `inst` right now (in my zone) → their name, or null (homes' door menu asks). */
export function friendIn(id, inst) {
    if (!ctx.party || !ctx.party.active) return null;
    const Z = ctx.town && ctx.town.active ? ctx.town.id || "" : "";
    for (const uid of friends()) {
        const p = ctx.party.peer(uid), a = p && p.x && Array.isArray(p.x.in) ? p.x.in : null;
        if (!a || p.m !== 7 || !ctx.party.fresh(p, 6000) || a[0] !== id || String(a[1] || "") !== String(inst) || zoneOf(p) !== Z) continue;
        const d = p.x.dr, me = ctx.foot && ctx.foot.pos;
        if (Array.isArray(d) && me && Math.hypot(d[0] / 10 - me.x, d[1] / 10 - me.z) > 80) continue;     // (another copy of this town)
        return ctx.party.displayName(uid);
    }
    return null;
}
// ── 🌍 ONE ROOM FOR EVERYONE (ci/sharedrooms): what one player does to a person in a public room, the others in it see ──
// She talks to / is served by someone (the engine's interiors:served, a hotspot with a person): ONE room event ("rx": room,
// instance, who) — ≤ 1 every 2 s. Everyone else in the same room sees that person turn to her (the nearest player drawn to
// them) and talk for a few seconds, with a small "• • •" speech bubble. The dialogue, the choice and the coins stay hers.
const RX = { sentAt: 0, sent: 0, got: 0 };
export const TALK_MARK = "• • •";
on("interiors:served", ({ rt, who } = {}) => {
    const R = roomNow();
    if (!R || R.rt !== rt || priv(R) || !who || !ctx.mp || !ctx.mp.event || !ctx.mp.connected) return;
    const t = performance.now();
    if (t - RX.sentAt < 2000) return;
    RX.sentAt = t; RX.sent++;
    try { ctx.mp.event("rx", { r: R.id, i: R.inst, w: String(who).slice(0, 24) }); } catch (e) { console.error("[together] rx", e); }
});
on("mp:event", e => {
    if (!e || e.k !== "rx" || e.late || !e.d) return;
    const R = roomNow();
    if (!R || priv(R) || e.d.r !== R.id || String(e.d.i || "") !== R.inst || typeof e.d.w !== "string") return;
    const q = R.rt.byId && R.rt.byId[e.d.w];
    if (!q || q.rxT > 1) return;
    // (who did it: the player drawn nearest that person — she walked up to them)
    let at = null, bd = 9;
    for (const m of M.mates.values()) { const o = m.person && m.person.obj; if (!o || !o.visible) continue; const d = Math.hypot(o.position.x - q.p.obj.position.x, o.position.z - q.p.obj.position.z); if (d < bd) { bd = d; at = o; } }
    q.rxT = 3; q.rxAt = at; RX.got++;
    // (golden rule 12: drawn, not an emoji — the room's own speech bubble with three dots, the "they're talking" mark)
    if (R.rt.bubble) R.rt.bubble(TALK_MARK, q.p.obj, 1.6, { hideOff: true, size: 0.5 });     // (over their head, or hidden while they're off screen)
});
export const rxDebug = RX;
/** My own emote inside a shared room (party/emotes.js asks): her phrase bubble · her pose on top of the room's. */
export function roomSay(text) { const R = myRoom(); if (R && R.rt.bubbles) R.rt.bubbles.say(text, R.rt.lulu.obj, 2.4); }
export function roomPose(E, t) {
    const R = myRoom();
    if (!R) return;
    const l = R.rt.lulu;
    l.over = E.pose;          // (her next update eases into it — core/people.js)
    if (E.hop) l.obj.position.y = R.rt.groundAt(l.obj.position.x, l.obj.position.z) + Math.abs(Math.sin(t * 7)) * E.hop;
}
/** (ci/fedprison) The other players drawn in my room right now, read-only: [{ uid, name, x, z, sit }] — a room's own
 *  lines can notice them ("walking the lap with …"); nothing here reaches them or their game. */
export function mates() {
    const out = [];
    for (const [uid, m] of M.mates) {
        if (m.leaving > 0 || !m.person || !m.person.obj.visible) continue;
        const o = m.person.obj, b = m.buf[m.buf.length - 1];
        out.push({ uid, name: m.name || "", x: o.position.x, z: o.position.z, sit: !!(b && b.bits & 1), dm: m.mpView ? m.mpView.x.dm : null });          // (dm: the clay face she has on, features/drlulu/mine.js. Plain values only: a test sends this list over the wire; her figure is mateFigure(uid))
    }
    return out;
}
/** The figure drawn for another player in my room (uid: a friend's · "mp:" + her id: anybody's), or null: features/hands puts it at its corner. */
export const mateFigure = key => { const m = M.mates.get(key); return m && !(m.leaving > 0) && m.person && m.person.obj.visible ? m.person : null; };
/** Tests: who this screen draws in my room, and where (room coordinates). */
export function debug() {
    const out = [];
    for (const [uid, m] of M.mates) { const o = m.person.obj; out.push({ uid, x: +o.position.x.toFixed(2), z: +o.position.z.toFixed(2), leaving: m.leaving > 0, visible: o.visible && !!o.parent, tag: !!(m.tag && m.tag.sp.parent) }); }
    return { room: M.id, inst: M.inst, mates: out, sent: M.sent };
}
on("party:status", e => { if (e && e.want === false) { clearMates(); M.rt = null; M.sent = null; M.sentCast = ""; ctx.party.setX("in", null); ctx.party.setX("rc", null); } });
