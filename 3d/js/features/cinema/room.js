// features/cinema/room.js — 🎟️ INSIDE THE DENT: Zelig and his counter, the doors, her seat, the showing that goes on whether she's there or not (clock.js), the people
// round her, the jam and the way up to it, and the balcony that's "closed". The house: house.js · the picture: film.js + screen.js + films/ · her seat: seat.js.
import * as THREE from "three";
import { ctx, emit, on } from "../../core/ctx.js";
import { saveSoon } from "../../core/save.js";
import { spawnPerson } from "../../core/people.js";
import { defineInterior } from "../interiors/engine.js";
import { SHARED } from "../together/rooms.js";
import { dissolve } from "../../core/transition.js";
import { kit } from "../wallst/kit.js";
import { Bag } from "../broadway/kit.js";
import { WEAR } from "../broadway/wardrobe.js";
import { Caption } from "../broadway/watch.js";
import { hold, pause, skip, shared } from "../broadway/clock.js";
import * as A from "../../audio.js";
import { ROOM, NAME, H, L, PRICE, XS, ROWS, rowZ, floorAt, TALK, LOBBY, DOORS, FIX, SLOT } from "./data.js";
import { showing, dice, force, nowS } from "./clock.js";
import { buildHouse } from "./house.js";
import { Film } from "./film.js";
import { reel } from "./films/index.js";
import { Score, SFX, MORE } from "./score.js";
import * as Star from "./star.js";
import { S } from "./state.js";
import * as Job from "./job.js";
import * as Shoot from "./shoot.js";
import * as F from "./friends.js";
import { seatMode, hintText, eyeOf } from "./seat.js";

kit("dent_kit", -H.z0 * 2); SHARED[ROOM] = () => "dent";
export const R = { rt: null, err: null };
const fail = (w, e) => { if (!R.err) R.err = w + ": " + String((e && e.stack) || e).slice(0, 500); console.error("[cinema]", w, e); };
const mates = () => (ctx.together && ctx.together.mates ? ctx.together.mates() : []), pick = a => a[Math.floor(Math.random() * a.length)], mins = s => (s < 90 ? "a minute" : Math.round(s / 60) + " minutes");
export const upstairs = o => o.phase === "jam" || (o.phase === "pre" && o.t < 16) || (o.phase === "doors" && o.u > DOORS - 5);
const price = o => (o.n % 2 ? PRICE.ticket : PRICE.matinee), mine = o => S.tix === o.n;
const ZEL = { x: H.W / 2 - 0.75, z: -11.9 };

function build(rt) {
    const D = buildHouse(rt), B = rt.data.dent = { D, rt, film: null, fid: null, score: new Score(), cap: new Caption(), seat: null, lastS: null, strikes: 0, said: {}, house: 1, turn: null, sweep: null, corn: () => S.corn }; R.rt = rt; hold(true);
    const z = rt.person("zelig", "npcMan", { x: ZEL.x, z: ZEL.z, ry: -Math.PI / 2 }, { name: L.who, collide: false, colors: { Top: "#F5E6C8", Bottom: "#3E2D22", Hair: "#BDBDBD" } }); B.zelig = z;
    rt.hot({ id: "zelig", x: H.W / 2 - 2.9, z: -11.9, r: 1.7, who: "zelig", label: () => (upstairs(showing()) ? "🔔 Nobody. He's upstairs, being the projector" : "🎟️ Ask Zelig for tickets and popcorn"), action: r => counter(r) });
    rt.hot({ id: "seat", x: 0, z: 0, r: 1.2, label: "💺 Sit here", enabled: r => { const h = r.hots.find(q => q.id === "seat"), s = near(r); B.near = s; if (!s) return false; h.x = s.x > 0 ? 1.3 : -1.3; h.z = s.z; return true; }, action: r => sit(r, B.near) });
    rt.hot({ id: "balcony", x: -H.W / 2 + 0.85, z: -12.5, r: 1.3, label: "🪢 Step over the rope", action: async r => { if (await r.choose("", L.balcony, ["Go up", "Leave it"], { emoji: "🪢" }) === 0) return sit(r, { balcony: true, x: 1.6, z: H.zw + 1.5, r: -1 }); } });
    rt.every(8, 15, r => { const p = r.lulu.obj.position; if (r.busy || p.z > H.zw) return; r.bubble(pick(Job.lobby() || LOBBY), new THREE.Vector3(-3.5, 1.9, -11.1), 3); }, { first: 3 });
    Star.build(rt, B); Job.build(rt, B); booth(rt, B); tick(rt, 0);
}
/** The free seat nearest to her in the aisle (a friend's in it: the next one along). */
function near(rt) { const p = rt.lulu.obj.position; if (p.z < H.zw + 1.6 || Math.abs(p.x) > 1.9) return null; let r = Math.round((p.z + 4.6) / 1.18); r = Math.max(0, Math.min(ROWS - 1, r)); const side = p.x < 0 ? [3, 2, 1, 0] : [4, 5, 6, 7]; for (const i of side) { const x = XS[i], z = rowZ(r); if (!mates().some(m => Math.abs(m.x - x) < 0.4 && Math.abs(m.z - z) < 0.5)) return { x, z, r, i }; } return null; }

async function counter(rt) {
    const o = showing(), who = L.who, person = rt.byId.zelig, T = reel(o.film).title; if (upstairs(o)) return rt.bubble("*thump thump thump* COMING! …No I'm not!", new THREE.Vector3(ZEL.x, 2.6, ZEL.z), 2.6);
    const have = mine(o), own = Job.plaque(), p = S.free > 0 || own ? 0 : price(o), rows = [have ? "What's this one about?" : own ? "A ticket (you're a letter: it's free)" : S.free > 0 ? "A ticket (he owes you one)" : `A ticket · ${p} 💰`, `Popcorn · ${PRICE.corn} 💰`, `The loud candy · ${PRICE.candy} 💰`, "Something else…", "Not now"], left = o.left, when = left > 20 ? `Starts in ${mins(left)}.` : o.phase === "out" ? "This one's over; the next is coming." : "It started. So you missed a car. There's another car.", i = await rt.choose(who, have ? L.have : L.hi(T, when), rows, { emoji: "🎟️", person });
    if (i === 0 && have) return rt.say(who, { heshy: "A boy, a school, a soup. I cried. I was also cutting onions, for the soup.", hungry: "Twenty-four people and one brisket. It's a documentary.", meir: "A man wants the moon for a kneidel. I don't want to spoil it. It's too big." }[o.film], { emoji: "🎬", person });
    if (i === 3) return Job.ask(rt, rt.data.dent, person); if (i === 0) { const n = o.phase === "out" ? o.n + 1 : o.n; if (p && !rt.pay(p)) return rt.say(who, L.poor, { emoji: "🎟️", person }); if (!p && !own) S.free--; S.tix = n; saveSoon(); SFX.pop(); emit("stat", { id: "movieTickets", n: 1 }); return rt.say(who, L.ticket, { emoji: "🎟️", person }); }
    if (i === 1) { if (!rt.pay(PRICE.corn)) return rt.say(who, L.poor, { emoji: "🍿", person }); S.corn += 12; saveSoon(); SFX.crinkle(); return rt.say(who, L.corn, { emoji: "🍿", person }); }
    if (i === 2) { if (!rt.pay(PRICE.candy)) return rt.say(who, L.poor, { emoji: "🍬", person }); S.candy += 4; saveSoon(); SFX.crinkle(); return rt.say(who, L.candy, { emoji: "🍬", person }); }
}
// ── the tall man (hers alone: whoever sits behind him) ──
function tallMan(rt, B, seat, n) { if (seat.balcony || seat.r > ROWS - 2 || !(B.forceTall || dice(n, "tall" + seat.r) < 0.5)) return null; const p = spawnPerson("npcMan", { colors: { Top: "#4E342E", Bottom: "#2A2A34", Hair: "#5A3A22" }, outfit: false, plain: true }), b = new Bag(); WEAR.tophat[1](b, "#1B1622", "#C62828"); const hat = b.mesh((...x) => rt.own(...x)); p.limbs.Body.add(hat); p.obj.position.set(seat.x * 0.97, floorAt(0, rowZ(seat.r + 1)) + 0.1, rowZ(seat.r + 1) + 0.02); p.idleOn = false; p.update(0, { sit: true }); rt.add(p.obj); return { p, hat, z: rowZ(seat.r + 1), x: seat.x, off: false, asked: 0 }; }

async function sit(rt, seat) {
    const B = rt.data.dent, p = rt.lulu.obj; if (!seat || B.seated) return; const o0 = showing(), n0 = o0.n, paid = mine(o0) || (o0.phase === "out" && S.tix === n0 + 1); rt.busy = true; B.seat = seat; B.strikes = 0; B.said = {}; B.stolen = !paid; B.why = null; B.withWho = ""; const from = p.position.clone(), y = seat.balcony ? 5.9 : floorAt(0, seat.z);
    if (seat.balcony) { SFX.creak(); await new Promise(res => dissolve(() => { p.position.set(seat.x, y, seat.z); res(); })); } else { let k = 0; const d = Math.max(0.5, Math.abs(seat.x - from.x) / 1.7); B.slide = dt => { k = Math.min(1, k + dt / d); p.position.set(from.x + (seat.x - from.x) * k, y, from.z + (seat.z - from.z) * k); p.rotation.y *= 0.9; return k >= 1; }; } p.rotation.y = 0;
    const cols = rt.cols.map(c => c.on); for (const c of rt.cols) if (/^(seats|bst|dl|dr|gate)/.test(c.id)) c.on = false; B.seated = true; B.tall = tallMan(rt, B, seat, n0); let seenT = 0, hint = 0, left = false, spring = false; emit("cinema:seat", { seat, film: o0.film });
    if (!S.hint) { S.hint = 1; saveSoon(); const h = hintText(); if (h) { ctx.G.hint = h; hint = 9; document.body.classList.add("bw-hint"); } }
    // (her own evening, nobody else's: she may shut her eyes till it starts)
    if (!force.s && !shared() && o0.phase === "doors" && o0.u < DOORS - 9) skip(DOORS - 7 - o0.u); else if (o0.phase === "out" && !shared() && !force.s) skip(SLOT - o0.u + DOORS - 7);
    if (seat.r === 3 && seat.i === 5) spring = true;
    await rt.runMode(seatMode(rt, { get seat() { return B.seat || seat; }, cap: B.cap, film: () => (B.pic ? B.film : null), has: id => has(rt, B, id), busy: () => !!B.two, two: cam => !!B.two && F.twoCam(rt, B, cam), hot: () => (B.sweep && !rt.data.seatS.duck ? "duck" : F.can.take(B) ? "take" : B.jamNow && has(rt, B, "help") ? "help" : null), act: (id, s) => behave(rt, B, id, s), leave: () => { left = true; return true; },
        tick: dt => { const o = showing(); if (hint > 0 && (hint -= dt) <= 0) { ctx.G.hint = ""; document.body.classList.remove("bw-hint"); } if (spring) { spring = false; MORE.boing(); B.cap.say("", TALK.spring, 2.4); } document.body.classList.toggle("bw-dark", o.phase === "film"); if (o.phase === "film" && o.n === B.n0) seenT += dt; if (B.n0 == null || (o.n !== B.n0 && seenT < 1)) B.n0 = o.n; if (B.why) return true; if (B.go) return true; return o.phase === "out" && seenT > 1 && o.after > 9; } }));
    if (hint) ctx.G.hint = ""; document.body.classList.remove("bw-hint"); B.seated = false; B.slide = null; rt.cols.forEach((c, i) => { if (cols[i] != null) c.on = cols[i]; }); if (B.tall) { B.tall.p.obj.removeFromParent(); B.tall = null; } const o = showing(), fid = o0.film; B.sweep = null;
    if (seenT > 90) { const f = B.fid && B.fid !== "pre" ? B.fid : fid, s = S.seen[f] || (S.seen[f] = 0); S.seen[f] = s + 1; S.nights++; saveSoon(); emit("cinema:seen", { film: f, n: S.seen[f], seat, with: B.withWho || "", at: Date.now() }); emit("stat", { id: "moviesSeen", n: 1 }); } B.n0 = null;
    const back = seat.balcony ? [-4.6, 0, -12.6, Math.PI / 2] : [seat.x < 0 ? -0.9 : 0.9, floorAt(0, seat.z), seat.z, Math.PI]; await new Promise(res => { if (seat.balcony || B.why) dissolve(() => { p.position.set(...back.slice(0, 3)); res(); }); else { p.position.set(...back.slice(0, 3)); res(); } }); p.rotation.y = back[3]; if (ctx.cam && ctx.cam.free) ctx.cam.free.yaw = back[3];
    if (B.why) { const w = B.why; B.why = null; S.out++; S.tix = -1; saveSoon(); p.position.set(0, 0, H.z0 + 2.2); const bill = w === "caught"; const ok = bill ? rt.pay(PRICE.bill) : true; await rt.say(L.who, bill ? (ok ? L.caught : L.caught0) : "Popcorn is for EATING! I sweep that! Me! Also me! Out!", { emoji: "🔦" }); }
    else if (B.go) { B.go = false; await fix(rt, B); } else if (left && o.phase === "film" && seenT > 5) rt.bubble(L.leave, new THREE.Vector3(p.position.x, p.position.y + 2.2, p.position.z - 2), 2.6);
    B.stolen = false;
}
const chatter = B => B.talkT > 0 && B.talkWho;
function has(rt, B, id) { const o = showing(), b = B.seat && B.seat.balcony; return id === "laugh" || id === "clap" ? true : id === "eat" ? S.corn > 0 || S.candy > 0 : id === "throw" ? S.corn > 0 : id === "shush" ? !b && !!chatter(B) : id === "hat" ? !!(B.tall && !B.tall.off) : id === "help" ? B.jamNow && o.jam < FIX - 10 && !B.tried && !b : id === "share" ? F.can.share(B, S.corn) : id === "take" ? F.can.take(B) : id === "duck" ? !!(B.sweep || (rt.data.seatS && rt.data.seatS.duck)) : false; }
function behave(rt, B, id, s) {
    const quiet = B.pic && B.film && B.film.mood.laugh < 0.1, me = rt.lulu.obj.position, turn = (k, d = 2.4) => { B.turn = { t: 0, d, k, x: me.x, z: me.z }; };
    if (id === "share" || id === "take" || id === "laugh") { F.act(rt, B, id, S); saveSoon(); }
    if (id === "eat") { if (S.corn > 0) { S.corn--; SFX.chomp(); } else { S.candy--; SFX.crinkle(); if (quiet) { turn(1); SFX.shh(); B.cap.say("Everybody", pick(TALK.candy), 2, "#FFC58A"); } } saveSoon(); }
    if (id === "throw") { S.corn--; saveSoon(); const T = B.D.people.filter(p => p.s.z > me.z + 0.8 && p.s.z < me.z + 6), h = T.length ? pick(T).s : { x: 0, z: me.z + 3 }, a = eyeOf(B.seat, new THREE.Vector3()), b = new THREE.Vector3(h.x, floorAt(0, h.z) + 1.25, h.z); B.D.throws.push({ a, b, t: 0, d: 0.75 }); SFX.whoosh(); setTimeout(() => { if (rt.disposed || !B.seated) return; SFX.pop(); B.turn = { t: 0, d: 2.4, k: 1.2, x: me.x, z: me.z }; B.cap.say("Somebody down there", pick(TALK.thrown), 2.2, "#FFC58A"); if (++B.strikes >= 5) B.why = "corn"; }, 760); }
    if (id === "shush" && chatter(B)) { const w = B.talkWho; SFX.shh(); B.talkT = 0; B.hush = (B.hush || 0) + 1; B.cap.say(w, pick(TALK.shushed), 1.9, "#C5E3A0"); }
    if (id === "hat" && B.tall) { const T = B.tall; T.asked++; if (T.asked === 1) { B.cap.say("Lulu", TALK.hat[0], 1.6, "#FF8AC4"); babble2("Your hat! I can't see!"); setTimeout(() => { if (!rt.disposed && B.tall === T) { B.cap.say(TALK.hatName, TALK.hat[1], 2.4, "#C5E3A0"); T.p.act("facepalm", 1.2); setTimeout(() => { T.hat.visible = false; T.off = true; SFX.pop(); }, 700); } }, 1500); } }
    if (id === "help") { B.tried = true; B.go = true; }
}
const babble2 = t => { for (let i = 0; i < 5; i++) setTimeout(() => SFX.tap && SFX.tap(), i * 90); void t; };

// ── ✋ THE JAM: the end of the film swings; press when it's over the gate. Three times and it's threaded. ──
const BY = 30;
function booth(rt, B) {
    const g = B.booth = new THREE.Group(), b = new Bag(), own = (...x) => rt.own(...x); b.box("#4A3A44", -4, 4, -0.1, 0, -3, 3).box("#5E4A58", -4, 4, 0, 4, 1.6, 1.8).box("#3E2E3A", -0.6, 0.6, 0, 1.0, -0.4, 0.5).box("#5F6B75", -0.75, 0.75, 1.0, 1.9, -0.45, 0.5).box("#44505A", -1.5, -0.75, 1.2, 1.7, -0.25, 0.3).cyl("#D9A93A", -1.65, 1.45, 0, 0.2, 0.35, { rz: Math.PI / 2, r2: 0.15, seg: 14 }).box("#8E1626", 0.1, 0.6, 1.9, 2.0, -0.2, 0.2).box("#2A2A34", -0.16, 0.16, 0.92, 1.02, -0.62, -0.44); for (let k = 0; k < 6; k++) b.cyl(["#B0BEC5", "#90A4AE"][k % 2], 2.6, 0.12 + k * 0.17, 0.9, 0.5, 0.14, { seg: 18 }); b.box("#E9D9B8", -3.4, -2.2, 1.6, 2.6, 1.56, 1.6).box("#FFF3D0", 2, 2.6, 2, 2.5, 1.55, 1.6); g.add(b.mesh(own));
    B.reels = [-0.55, 0.6].map((x, i) => { const r = new Bag(); r.ring("#CFD8DC", 0, 0, 0, 0.52, 0.04, { seg: 26 }).cyl("#1B1418", 0, 0, 0, i ? 0.22 : 0.42, 0.06, { rx: Math.PI / 2, seg: 22 }).cyl("#CFD8DC", 0, 0, 0.02, 0.1, 0.1, { rx: Math.PI / 2, seg: 12 }); for (let k = 0; k < 5; k++) r.slab("#CFD8DC", Math.sin(k * 1.257) * 0.28, Math.cos(k * 1.257) * 0.28, 0.04, 0.05, 0.5, 0.03, 0, 0, -k * 1.257); const m = r.mesh(own); m.position.set(x, 2.45, -0.5); g.add(m); return m; });
    const gate = B.gate = new THREE.Mesh(own(new THREE.BoxGeometry(0.34, 0.12, 0.05)), own(new THREE.MeshBasicMaterial({ color: "#FFD54F", toneMapped: false }))); gate.position.set(0, 1.42, -0.52); g.add(gate); const tail = new Bag(); for (let k = 0; k < 7; k++) tail.slab(k % 2 ? "#3A2A20" : "#5A4030", 0, -0.09 - k * 0.13, 0, 0.17, 0.12, 0.012).slab("#FFE9A8", 0, -0.09 - k * 0.13, -0.008, 0.09, 0.07, 0.004); B.tail = new THREE.Group(); B.tail.add(tail.mesh(own)); B.tail.position.set(0, 2.42, -0.6); g.add(B.tail); g.position.set(0, BY, 0); g.visible = false; const l = new THREE.PointLight("#FFD9A0", 9, 9); l.position.set(-1, 3.2, -2.4); g.add(l); rt.add(g);
}
/** Up in the booth: thread it. going() false = too late. → did she? */
async function thread(rt, B, going) {
    const p = rt.lulu.obj, was = p.position.clone(); let hits = 0, ph = 0, over = 0, done = false; B.fixing = true; B.floor = BY; const cols = rt.cols.filter(c => c.on); for (const c of cols) c.on = false; rt.busy = true; await new Promise(res => dissolve(() => { p.position.set(1.5, BY, -0.5); p.rotation.y = -1.7; B.booth.visible = true; res(); })); B.cap.say("Zelig", pick(L.jam), 2.6, "#FFE082");
    rt.camFn = rt2 => { const c = rt2.set.camera, a = innerWidth / innerHeight; c.fov = a < 1 ? 58 : 40; c.updateProjectionMatrix(); c.position.set(0.3, BY + 2.1, -4.6); c.lookAt(0.25, BY + 1.6, 0); return true; }; const tap = { n: 0 }, down = e => { if (!(e.target && e.target.closest && e.target.closest("button"))) tap.n++; }; window.addEventListener("pointerdown", down);
    await rt.runMode({ up: "LEAVE IT", update(r, dt, P) { const o = showing(), sp = 2.1 + hits * 0.7; ph += dt * sp; const a = 0.62 * Math.sin(ph); B.tail.rotation.z = a; const inn = Math.abs(a) < 0.17; B.gate.material.color.set(over > 0 ? "#69F0AE" : inn ? "#FFF59D" : "#C98F2A"); B.reels.forEach((q, i) => (q.rotation.z += dt * (hits >= 3 ? 7 : 0.4) * (i ? 1 : -1))); B.cap.show(null, {}, 0, dt); const press = P.interact || P.confirm || tap.n > 0; tap.n = 0; if (P.back) return true; if (over > 0 && (over -= dt) <= 0 && hits >= 3) { done = true; return true; } if (press && over <= 0) { if (inn) { hits++; over = hits >= 3 ? 1.1 : 0.3; (hits >= 3 ? SFX.gong : SFX.pop)(); r.lulu.act("reachOut", 0.5); } else { SFX.creak(); r.lulu.act("shrug", 0.5); } } return !going(o, dt) && over <= 0; }, stop(r) { r.camFn = null; B.cap.clear(); } });
    window.removeEventListener("pointerdown", down); await new Promise(res => dissolve(() => { p.position.copy(was); B.floor = null; for (const c of cols) c.on = true; B.booth.visible = false; res(); })); B.fixing = false; return done;
}
async function fix(rt, B) {
    const s = B.seat, done = await thread(rt, B, o => o.phase === "jam"); if (done) { S.free++; S.fixed++; saveSoon(); emit("cinema:fixed", { n: S.fixed }); } await rt.say(L.who, done ? L.helped : L.helpedNot, { emoji: "🎞️" }); if (!rt.disposed && s) return sit(rt, s);
}

const _eye = new THREE.Vector3(), _st = { eye: _eye };
/** She's up there now, or about to be: nobody talks into it. */
const onHer = (f, t) => f.hers.length > 0 && f.F.shots.some(s => /^her/.test(s.who || "") && t > s.t - 3.4 && t < s.t + 2.2);
/** What the people round her say this showing: rolled per showing, each once. */
function gossip(B, o, dt) { if (B.talkT > 0) B.talkT -= dt; if (o.phase !== "film" || !B.seated || B.seat.balcony || B.film.line && B.film.mood.laugh < 0.2 && B.cap.aside) return; if (onHer(B.film, o.t)) return; const K = Object.keys(TALK).slice(0, 4); for (let i = 0; i < 6; i++) { const at = 18 + i * (o.len - 40) / 6 + dice(o.n, "g" + i) * 12, key = o.n + ":" + i; if (o.t < at || o.t > at + 6 || B.said[key]) continue; const L_ = B.film.line; if (L_ && o.t < at + 5.5) continue; B.said[key] = 1; const k = K[Math.floor(dice(o.n, "k" + i) * K.length)]; if (k === "explain" && B.hush > 1) continue; const T = TALK[k], q = T[Math.floor(dice(o.n, "q" + i) * T.length)]; B.cap.say(q[0], q[1], 2.7, "#C5E3A0"); B.talkT = 3.6; B.talkWho = q[0]; } }
function tick(rt, dt) {
    const B = rt.data.dent; if (!B) return; const D = B.D, o = showing(), pos = rt.lulu.obj.position, inHall = B.seated || pos.z > H.zw + 0.2, lookIn = inHall || (pos.z > H.zw - 4.5), Z = B.zelig; if (B.slide && B.slide(dt)) B.slide = null; else if (B.seated && !B.slide) { pos.x = B.seat.x; pos.z = B.seat.z; pos.y = B.seat.balcony ? 5.9 : floorAt(0, B.seat.z); }
    { const g0 = B.gave; F.tick(rt, B, dt, S); if (B.gave !== g0) saveSoon(); if (B.seated) { const q = F.squashed(B, dt, mates()); if (q) { const x0 = pos.x, z0 = pos.z; let k = 0; B.seat = q; B.slide = d => { k = Math.min(1, k + d / 0.7); pos.set(x0 + (q.x - x0) * k, floorAt(0, q.z), z0 + (q.z - z0) * k); return k >= 1; }; } } }
    // the film in the machine: trailers, then the picture (loaded only for somebody who can see it)
    const want = o.phase === "pre" ? "pre" : o.phase === "doors" ? (o.u > DOORS - 12 ? "pre" : null) : o.film; if (want !== B.fid && lookIn) { B.score.stop(); if (B.film) B.film.dispose(); B.film = null; B.fid = want; if (want) { B.film = new Film(reel(want)); B.score.hook(B.film); const F = B.film.F, c = B.names = Object.assign({}, F.cast); for (const k in F.names || {}) c[k] = { name: F.names[k][0], ink: F.names[k][1] }; } }
    Star.tick(rt, B, o, dt);
    const run = o.phase === "pre" || o.phase === "film" || o.phase === "jam", pic = B.pic = run && !!B.film && B.fid === want, U = D.screen.u; D.hall.visible = lookIn && !B.fixing; D.lobby.visible = !B.seated && !B.fixing; D.seated = B.seated;
    if (pic && lookIn) { D.screen.show(B.film, o.t, dt); if (o.phase !== "jam") B.score.tick(o.t); B.score.vol = inHall ? 1 : 0.3; }
    // the jam: it burns through, the light goes white, Zelig runs, it catches again
    const j = o.phase === "jam" ? o.jam : -1; B.jamNow = j >= 0; U.burn.value = j < 0 ? 0 : j < 3 ? Math.max(0, j / 2.2) : 0; U.snow.value = j < 0 ? 0 : j < 3 ? 0 : j < FIX - 1.5 ? 1 : 0; U.jump.value = j > FIX - 1.5 ? Math.sin(j * 9) * 0.25 : (o.phase === "film" && dice(o.n, "jmp" + Math.floor(o.t / 9)) < 0.12 && o.t % 9 < 0.5 ? 0.5 * Math.sin((o.t % 9) * 12.5) * 0.06 : 0); U.dark.value = run ? 1 : 0; U.blur.value = o.phase === "pre" && o.t < 2.4 ? 0.012 * (1 - o.t / 2.4) : j > FIX - 1.5 ? 0.01 : 0; if (!run) U.t.value += dt; else if (!pic) U.dark.value = 0;
    if (j >= 0 && !B.jamSaid && inHall) { B.jamSaid = true; B.tried = false; SFX.whoosh(); A.duckMusic(0.2); setTimeout(() => { if (!rt.disposed) { B.cap.say("Everybody", L.jamCrowd[o.n % 4], 2.4, "#FFC58A"); MORE.plop(); } }, 1500); setTimeout(() => { if (!rt.disposed) B.cap.say("Zelig", pick(L.jam), 3, "#FFE082"); }, 4300); } if (j < 0) B.jamSaid = false; B.wasRun = run;
    const wantH = o.phase === "doors" ? 1 - Math.max(0, o.u - DOORS + 6) / 7 : o.phase === "out" ? Math.min(1, (o.after || 0) / 3) : j > 2.5 && j < FIX - 2 ? 0.55 : 0.07; B.house += (wantH - B.house) * (dt ? 1 - Math.exp(-dt * 2.2) : 1); D.lights(B.fixing ? 1 : B.house, run ? 0.8 + 0.2 * (B.film && B.film.mood.laugh || 0) : 0, inHall || B.fixing); D.beamU.t.value += dt; if (!B.two) D.spill.position.set(0, 3, 4.6);
    if (run !== B.quiet) { B.quiet = run; if (run && inHall) A.setMusic(null); else if (!run) { A.setMusic("../story-relax.mp3"); A.duckMusic(0.25); } }
    // Zelig: at the counter, or up the stairs
    const up = upstairs(o) && !B.job; Z.p.obj.visible = !up; if (!B.job) { let w = false; for (const [q, m] of F.M) if (m.work && q.obj.parent) w = true; Z.p.obj.position.z += (ZEL.z + (w ? 1.75 : 0) - Z.p.obj.position.z) * Math.min(1, (dt || 1) * 4); } const ok = mine(o) || S.tix === o.n + 1; if (!B.gate2) { rt.cols.push(B.gate2 = { id: "gate", x0: -1.25, x1: 1.25, z0: H.zw - 0.3, z1: H.zw + 0.1, on: false }); } if (!B.seated) { B.gate2.on = !inHall && !ok && !up; if (B.gate2.on && pos.z > H.zw - 1.3 && Math.abs(pos.x) < 1.6 && !B.toldT) { B.toldT = 9; rt.bubble(L.no, Z.p.obj, 3); } } if (B.toldT > 0 && (B.toldT -= dt) <= 0) B.toldT = 0;
    const key = o.film + o.phase + Math.ceil(o.left / 60); if (key !== B.nowKey) { B.nowKey = key; D.setNow(reel(o.film).title, o.phase === "doors" ? "starts in " + mins(o.left) : o.phase === "out" ? "that was it" : "showing now, go in quietly"); }
    // people
    if (B.film) gossip(B, o, dt); if (B.turn && (B.turn.t += dt) > B.turn.d) B.turn = null; _eye.copy(rt.set.camera.position); B.fr = (B.fr || 0) + 1; const every = ctx.gfx && ctx.gfx.tier === "low" ? 3 : 2; if (!B.fixing && (B.fr % every === 0 || B.fr < 4)) { const m = pic && B.film.mood || {}, s = rt.data.seatS; _st.fill = o.phase === "doors" ? 0.25 + 0.75 * o.u / DOORS : o.phase === "out" ? Math.max(0.1, 1 - (o.after || 0) / 24) : 1; _st.t = o.u; _st.laugh = Math.max(m.laugh || 0, s && s.laughT < 1.2 ? 0.25 : 0); _st.clap = Math.max(m.clap || 0, s && s.clapT < 0.9 && o.phase !== "film" ? 0.4 : 0); _st.gasp = m.gasp || 0; _st.rip = B.rip; _st.lobby = !B.seated && !B.job; _st.her = pos; _st.angry = B.turn ? { x: B.turn.x, z: B.turn.z, k: B.turn.k * Math.sin(B.turn.t / B.turn.d * Math.PI) } : null; _st.skip = (x, z) => (B.seat && B.seated && Math.abs(x - B.seat.x) < 0.4 && Math.abs(z - B.seat.z) < 0.4) || (B.tall && Math.abs(x - B.tall.x) < 0.4 && Math.abs(z - B.tall.z) < 0.4) || mates().some(q => Math.abs(q.x - x) < 0.45 && Math.abs(q.z - z) < 0.6); D.audience(_st); } if (B.tall) { B.tall.p.update(dt, { sit: true, idle: false }); B.tall.p.obj.visible = !B.two; } if (B.seated || B.arm) F.hands(rt, B, dt);
    D.tickCorn(o.u, dt, !B.seated && !inHall); if (B.seated) B.cap.show(pic ? B.film.line : null, B.names || {}, o.t, dt); else if (inHall && pic) B.cap.show(B.film.line, B.names, o.t, dt); else if (!B.fixing && B.cap.cur) B.cap.clear();
    // 🔦 no ticket: he comes round with the light. Down, or out.
    if (B.seated && B.stolen && o.phase === "film") { const T0 = 34, c = Math.floor(o.t / T0), a = 14 + dice(o.n, "sw" + c) * 12, u = o.t - c * T0 - a; if (u > 0 && u < 5) { if (!B.sweep) { B.sweep = { c }; SFX.creak(); B.cap.say("Zelig", "Hello? Is somebody up there? Down there? Anywhere?", 2, "#FFE082"); } light(rt, B, u); const s = rt.data.seatS; if (u > 2.4 && u < 4.2 && s && !s.duck) B.why = "caught"; } else if (B.sweep) { B.sweep = null; B.torch.visible = false; const s = rt.data.seatS; if (s) s.duck = false; } } else if (B.torch) B.torch.visible = false;
}
function light(rt, B, u) { if (!B.torch) { B.torch = new THREE.Mesh(rt.own(new THREE.PlaneGeometry(5, 5)), rt.own(new THREE.MeshBasicMaterial({ map: B.D.glow(), color: "#FFE9A8", transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthTest: false, depthWrite: false, toneMapped: false }))); B.torch.renderOrder = 9; rt.add(B.torch); } const c = rt.set.camera; B.torch.visible = true; B.torch.quaternion.copy(c.quaternion); B.torch.position.set(0, 0, -5).applyQuaternion(c.quaternion).add(c.position); B.torch.translateX((u / 5 - 0.65) * 11); B.torch.translateY(-0.8 + 0.4 * Math.sin(u * 3)); }

defineInterior({
    id: ROOM, name: NAME, short: "the movies", emoji: "🎬", title: "🎬 THE DENT", tagline: "sixty-four seats · one has a spring", model: "dent_kit", models: ["npcMan", "npcWoman"], music: "../story-relax.mp3", light: "indoor", sky: "#140A10", ceil: 3.6,
    bounds: { x0: -H.W / 2 + 0.4, x1: H.W / 2 - 0.4, z0: H.z0 + 0.5, z1: 5.2 }, ground: (x, z) => { const B = R.rt && R.rt.data.dent; return B && B.floor != null ? B.floor : floorAt(x, z); }, cam: { dist: 5.6, height: 2.9 },
    shareBits: F.shareBits, mate: F.mate,
    build(rt) { try { build(rt); } catch (e) { fail("build", e); } }, tick(rt, dt) { try { tick(rt, dt); } catch (e) { fail("tick", e); } },
    dispose(rt) { const B = rt.data.dent; R.rt = null; hold(false); if (!B) return; B.score.stop(); B.cap.clear(); F.clear(); document.body.classList.remove("bw-seat", "bw-dark");
        // (gone in the middle of a shift or a shoot: its big buttons stayed on the screen, and with them the rule that takes her walking stick away)
        Shoot.uiRoot.classList.remove("on", "job"); document.body.classList.remove("dentshoot"); Shoot.keys(); if (B.film) B.film.dispose(); B.D.dispose(); rt.data.dent = null; },
});
on("pause", ({ paused }) => { if (R.rt && R.rt.data.dent) pause(paused); });
export { sit, near, fix, thread, nowS, S };
