// features/athome/forty.js — FORTY SPOTS (season 2, chapter 2: 2.5; docs/next/home/housewarming.md), place "forty": the street after the column has gone. She walks back along it with the kugel, and nobody's on it but her. By itself: storymode.html?storymode=1&try=forty (&from=party | stroll)
// The stick or the keys, relative to the picture, which looks the way home. Where she stops in a spot she stands in it: two small steps, and it's exactly the middle. Whoever does nothing: the wind has the napkin, and she goes after it. Before the awning it goes on by itself.
import * as THREE from "three";
import { ctx, hook } from "../../core/ctx.js";
import { gfx } from "../../core/quality.js";
import { input, rumble } from "../../input.js";
import * as HUD from "../../hud.js";
import * as A from "../../audio.js";
import { ensureModels } from "../../models.js";
import * as FOLK from "../fivemin/people.js";
import * as stage from "../fivemin/stage.js";
import * as talk from "../fivemin/talk.js";
import * as thumbs from "../fivemin/thumbs.js";
import { waits } from "../fivemin/waits.js";
import { needGuests, guest, dina } from "../fivemin/guests.js";
import { preload as clothes } from "../fivemin/lulu.js";
import { NEEDS, load, free, mouth } from "../fivemin/sound.js";
import { Evening } from "./evetown.js";
import { curb } from "./curb.js";
import { corner } from "./corner.js";
import { beehive } from "./beehive.js";
import { kugel, napkin } from "./towend.js";
import "./towlines.js";
NEEDS.forty = ["step-lulu", "night-out", "leaves", "foil", "sleeve", "room-full", "tow-horn", "gust"];
const PI = Math.PI, V3 = THREE.Vector3, cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k, ease = k => (k = cl(k), k * k * (3 - 2 * k)), wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), tau = (dt, r) => 1 - Math.exp(-dt * r), rnd = (a, b) => a + Math.random() * (b - a);
/** where she begins and where it goes on by itself; how fast; how long she has to stand before it's her spot, and before the wind comes · the lens: behind her, up, how far ahead it looks, field of view (upright, lying down) · where it begins · most: whoever only wanders about: after so long the wind has the napkin all the same, and late: after so long she goes after it, whatever the thumb does (one that never lets go would keep her out here for good) */
export const WALK = { most: 70, late: 90, from: 138, to: 191.5, x: [-236.7, -230.5], v: 2.15, spot: 0.7, idle: [7, 9], lens: [[5.4, 2.75, 5.5, 62], [4.6, 2.1, 6, 46]], high: [[-233.6, 21, 84], [-233.6, 17, 82]], secs: 5.2 };
/** The awning, and who stands there. Who sat beside whom at the end still stands beside them (o.seats) */
export const PARTY = { at: [-227.9, 200.4], up: [[-232.9, 2.3, 195.4], 61], wide: [[-233.4, 1.7, 195.0], 34], who: ["bubbe", "adler", "marisol", "six", "ima", "kaminer", "zaidy", "robe"] };
const TALL = ["bubbe", "adler", "zaidy", "ima", "marisol", "six", "kaminer", "robe"];
let N = null; export const now = () => N;
const Q = () => new URLSearchParams(location.search);
export const need = () => Promise.all([ctx.town.load("midwood"), ensureModels(["town_lamp"]), FOLK.ready("lulu"), needGuests("dina", "lulu"), clothes(), void load("forty")]);
class Forty {
    constructor(W, o) {
        this.o = o; this.eve = new Evening(W, { time: 0.540, bright: { hemi: 1.55, sun: 1.0 } }); const T = this.eve.town, low = this.low = gfx.tier === "low"; this.trash = []; const own = this.own = x => (this.trash.push(x), x), root = this.root = new THREE.Group(); root.name = "smForty"; T.root.add(root); this.Z = waits(); this.t = 0; this.phase = ""; this.M = mouth(); this.C = curb(root, own, low); root.add(corner(own));
        const L = this.L = FOLK.lulu(); root.add(L.obj); this.hive = beehive(L).on(); L.pose("hold", 0); const k = this.kugel = kugel(own); L.carry(k.obj); this.nap = napkin(own); L.B.chest.add(this.nap); this.shade = new THREE.Mesh(own(new THREE.CircleGeometry(0.36, 18).rotateX(-PI / 2)), own(new THREE.MeshBasicMaterial({ color: "#0c0a14", transparent: true, opacity: 0.30, depthWrite: false }))); this.shade.renderOrder = 3; root.add(this.shade);
        this.x = -233.6; this.z = WALK.from; this.y = 0.03; this.h = 0; this.v = 0; this.still = 0; this.moved = 0; this.steps = 0; this.side = 0; this.stood = 0; this.fill = 0; this.key = new THREE.PointLight("#FFD9B0", 0, 14, 1.3); root.add(this.key); this.p = new V3(); this.q = new V3(); this.face = new THREE.Quaternion(); this.w = new V3();
        this.stick = input.stick2d; input.stick2d = true; document.body.classList.add("lulu-interior"); const l = document.querySelector("#stickZone span"); if (l) { this.lbl = l.textContent; l.textContent = ""; } this.eve.car(this);
    }
    // ── on foot ──
    /** The player's own hands; else what somebody else says she does: way = [x, z, how fast, where she looks then] */
    walk(dt) {
        const mx = input.moveX || 0, my = -(input.moveY || 0), l = Math.min(1, Math.hypot(mx, my)); let want = 0, to = this.h, keep = false; const late = this.loose && this.t > WALK.late; if (late && !this.after) { this.after = true; this.in = null; }
        if (l > 0.18 && !late) { want = WALK.v * (0.45 + 0.55 * l); to = Math.atan2(-mx, my); this.mine = true; this.in = null; this.way = null; this.after = false; }
        else if (this.after) { this.way = [lerp(this.nx, -234.1, 0.75), Math.min(this.nz - 2.0, WALK.to + 1), Math.min(2.5, WALK.v * 1.1)]; }
        if (this.way && (late || l <= 0.18)) { const [x, z, v, look] = this.way, dx = x - this.x, dz = z - this.z, d = Math.hypot(dx, dz); if (d > 0.03) { want = Math.min(v, d / Math.max(dt, 0.001), 0.35 + d * 3); if (look == null || d > 0.5) to = Math.atan2(dx, dz); else { to = look; keep = true; } } else { if (look != null) to = look; if (!this.after) this.way = null; } if (keep && d > 0.03) { const s = Math.min(d, want * dt); this.x += dx / d * s; this.z += dz / d * s; this.v += (want - this.v) * tau(dt, 8); this.h += wrap(to - this.h) * tau(dt, 5); return; } }
        if (want) { this.still = 0; this.moved += want * dt; } else this.still += dt; this.v += (want - this.v) * tau(dt, want ? 6 : 11); if (this.v < 0.04) this.v = 0; this.h += wrap(to - this.h) * tau(dt, 8); this.x = cl(this.x + Math.sin(this.h) * this.v * dt, ...WALK.x); this.z = Math.max(WALK.from - 10, this.z + Math.cos(this.h) * this.v * dt);
    }
    /** She has stopped: is that one of them? Then the middle of it, as one parks: a little back, a little forward */
    parks(dt) {
        const S = this.C.near(this.x, this.z); if (!S || this.v > 0.05 || this.after) { if (this.v > 0.6) this.in = null; this.stood = Math.max(0, this.stood - dt * 2); return; }
        if (this.in !== S) { if (this.still < WALK.spot) return; this.in = S; this.n = 0; this.says(); } if (this.way) return; const T = [[S.x, S.z - 0.30, 0.75, 0], [S.x, S.z + 0.10, 0.45, 0], [S.x, S.z, 0.3, 0]][this.n]; if (T) { this.n++; this.way = T; } else { this.stood += dt; this.middle = Math.hypot(this.x - S.x, this.z - S.z); }
    }
    says() { if (this.said) return; this.said = true; void talk.say("theresaspot"); }
    /** Nobody at the stick: the wind takes the napkin out of her collar, along the empty street */
    wind(dt) {
        const n = this.nap; if (!this.loose) { if (this.t < WALK.secs + 1.5 || this.still < (this.in ? WALK.idle[1] : WALK.idle[0]) && this.t < WALK.most || talk.speaking()) return; this.loose = true; this.M.play("gust", { vol: 0.35 }); this.M.play("sleeve", { vol: 0.5, rate: 1.3 }); this.root.attach(n); n.scale.setScalar(1.35); this.nx = n.position.x; this.nz = n.position.z; this.ny = n.position.y; this.nt = 0; this.L.look(n); }
        this.nt += dt; const t = this.nt; if (t > 0.9 && !this.left) { this.left = true; if (this.still > 1) { this.after = true; this.in = null; this.L.feel && this.L.feel("gasp"); } }
        const v = cl(t / 0.8) * (this.after ? cl(2.6 + (this.z + 3.4 - this.nz) * 1.1, 0.4, 4) : 3.4); this.nz += v * dt; this.nx += (0.9 * Math.sin(t * 1.3) + (-232.2 - this.nx) * 0.5) * dt; const y = 0.95 + 0.42 * Math.sin(t * 2.1) + 0.2 * Math.sin(t * 3.7); this.ny += (Math.max(0.12, y + 0.7 * Math.exp(-t)) - this.ny) * tau(dt, 4); n.position.set(this.nx, this.ny, this.nz); n.rotation.set(t * 2.3, 1.2 * Math.sin(t * 1.7), 0.9 * Math.sin(t * 2.9)); if (this.nz > WALK.to + 14) n.visible = false;
    }
    // ── once a frame ──
    tick(dt) {
        this.t += dt; if (!stage.world.run) talk.tick(dt); this.eve.quiet(); this.Z.tick(dt); thumbs.pedals(false); thumbs.stick(this.phase === "walk" ? "on" : "off"); const L = this.L, k = this.phase;
        if (k === "walk") { this.walk(dt); this.parks(dt); this.wind(dt); if (this.z > lerp(WALK.from, WALK.to, 0.42) && !this.said) this.says(); L.obj.position.set(this.x, this.y, this.z); L.obj.rotation.y = this.h; }
        else if (this.way) { const [x, z, v] = this.way, dx = x - this.x, dz = z - this.z, d = Math.hypot(dx, dz), s = Math.min(d, v * dt); if (d < 0.05) { this.way = null; this.v = 0; } else { this.v = v; this.x += dx / d * s; this.z += dz / d * s; this.h += wrap(Math.atan2(dx, dz) - this.h) * tau(dt, 7); } L.obj.position.set(this.x, this.y, this.z); L.obj.rotation.y = this.h; }
        L.update(dt, { walk: this.v, talk: talk.speaking() === "lulu", mood: this.mood || "calm" }); this.kugel.tick(dt, this.t); this.shade.position.set(this.x, this.y + 0.02, this.z); if (this.live) this.live(dt);
        // what one hears: next to nothing. Her steps; from far off, plates and everybody at once
        this.steps += this.v * dt; if (this.steps > 0.66) { this.steps = 0; this.M.play("step-lulu", { vol: 0.62, rate: rnd(0.94, 1.06), pan: 0.06 * (this.foot = -(this.foot || 1)) }); } const d = Math.max(0, PARTY.at[1] - this.z), near = k === "walk" ? 0.02 + 0.5 / (1 + (d / 9) ** 2) : k === "party" ? 0.75 : this.far ?? 0.3; this.M.to("room-full", near, { tc: 0.4, hz: k === "party" ? 9000 : 700 + 5000 * near }); this.M.to("night-out", 0.30, { tc: 1 }); this.M.tick(); this.eve.car(this); ctx.car.obj.visible = false; A.updateEngine(0, 0, 0, 0, false, false);
    }
    look(dt, cam) {
        const w = innerWidth > innerHeight, v = this.p, q = this.q; let f; if (this.phase === "walk") {
            // behind her, a little under eye level of a third floor at first; whoever stands in a spot is looked at, slowly, from the side
            const [back, up, on, fov] = WALK.lens[+w]; this.side += ((this.in && this.stood > 0.5 ? cl((this.stood - 0.5) / 3) : 0) - this.side) * tau(dt, this.v > 0.3 ? 2.2 : 0.8); this.cx = (this.cx ?? this.x) + (lerp(-233.6, this.x, 0.75) - (this.cx ?? this.x)) * tau(dt, 4); this.cz = (this.cz ?? this.z) + (this.z - (this.cz ?? this.z)) * tau(dt, 6); const a = 2.4 * this.side * (this.x < -233.5 ? -1 : 1), r = back * (1 - 0.30 * this.side), k = 1 - ease(this.t / WALK.secs), H = WALK.high[+w];
            v.set(this.cx - Math.sin(a) * r, lerp(up, 1.75, this.side), this.cz - Math.cos(a) * r); q.set(this.cx + Math.sin(a) * on, lerp(1.0, 0.95, this.side), this.cz + Math.cos(a) * on); if (k > 0) { v.x = lerp(v.x, H[0], k); v.y = lerp(v.y, H[1], k); v.z = lerp(v.z, H[2], k); q.z += 6 * k; } f = fov;
        } else if (this.shot) { const [a, b, c] = this.shot(w); v.set(...a); q.set(...b); f = c; } else return;
        this.root.localToWorld(v); this.root.localToWorld(q); cam.up.set(0, 1, 0); cam.position.copy(v); cam.lookAt(q); if (Math.abs(cam.fov - f) > 0.02) { cam.fov = f; cam.updateProjectionMatrix(); } cam.updateMatrixWorld(); this.root.getWorldQuaternion(this.face).invert().multiply(cam.quaternion); this.C.tick(this.face, this.x, this.z, this.phase === "party" ? 0.5 : 1); if (this.lit) { this.C.real.position.set(...this.lit); this.C.real.intensity = 24; } if (this.keyAt) this.key.position.set(...this.keyAt); else { this.key.position.copy(cam.position); this.root.worldToLocal(this.key.position); } this.key.intensity = this.phase === "walk" ? 4 : this.fill;
        this.min = Math.min(this.min ?? 99, this.L.B.head.getWorldPosition(this.w).distanceTo(cam.position) - 0.24);
    }
    dispose() {
        this.M.stop(0.6); free("forty"); for (const g of this.G || []) g.dispose ? g.dispose() : g.p.own && g.p.own.dispose(); this.L.carry(null); this.hive.free(); if (this.L.free) this.L.free(); for (const x of this.trash) x.dispose(); this.root.removeFromParent(); this.eve.free(); input.stick2d = this.stick; document.body.classList.remove("lulu-interior"); const l = document.querySelector("#stickZone span"); if (l && this.lbl != null) l.textContent = this.lbl; HUD.prompt("");
    }
}
hook("prerender", (dt, cam) => { if (N && ctx.state === "playing") N.look(ctx.paused ? 0 : dt, cam || ctx.camera); }, 50);
// ── what happens ──
const wait = s => N.Z.wait(s), when = (f, m) => N.Z.when(f, m);
/** The whole party, out here, plates in hand, eating; all of them talk at once */
function comes() {
    const names = (N.o.seats || []).filter(n => PARTY.who.includes(n)), who = [...names, ...PARTY.who.filter(n => !names.includes(n))], w = innerWidth > innerHeight, per = w ? 4 : 3, rows = []; if (!w) who.sort((a, b) => TALL.indexOf(a) - TALL.indexOf(b)); /* (upright there are three rows: the small ones in front, or one sees only half of them) */ for (let i = 0; i < who.length; i += per) rows.push(who.slice(i, i + per)); const high = r => r.reduce((s, n) => s + TALL.indexOf(n), 0) / r.length; rows.sort((a, b) => high(a) - high(b)); { const r = rows.find(q => q.includes("zaidy")), i = r ? r.indexOf("zaidy") : 0, f = rows[0]; if (w && r && r !== f) { const k = Math.max(1, Math.min(i, f.length - 1)); [r[i], f[k]] = [f[k], r[i]]; } } /* (he has something to see: not from the second row) */ const [cx, cz] = PARTY.at, [lx, , lz] = (w ? PARTY.wide : PARTY.up)[0], a = Math.atan2(lx - cx, lz - cz), s = Math.sin(a), k = Math.cos(a), gap = w ? 1.0 : 0.94; N.G = []; N.by = {}; rows.forEach((row, r) => row.forEach((n, i) => {
        const g = guest(n), u = (i - (row.length - 1) / 2) * gap + (r % 2 ? 0.27 : -0.23) * gap - (w ? 0 : r === 2 ? 0.55 : 0.10) /* (the last two look out between the others, over the small ones) */, b = -r * 0.92 - 0.10 * (i % 2); N.root.add(g.obj); if (g.p.own) N.own(g.p.own); g.obj.position.set(cx + u * k + b * s, 0.12, cz - u * s + b * k); g.obj.rotation.y = a + (i < row.length / 2 ? 0.55 : -0.55) * (0.6 + 0.4 * (i % 2)); g.brings(null); if (n === "adler") g.puts(); g.carries(true); g.does((i + r) % 2 ? "eat" : "chat", 0); g.turn_ = 1.3 + 0.7 * ((i * 5 + r * 3) % 4); N.G.push(g); N.by[n] = g; }));
    N.G.forEach((g, i) => { const m = N.G[i % 2 ? i - 1 : Math.min(i + 1, N.G.length - 1)]; if (m !== g) g.look(m); }); N.chats = true; N.live = dt => { for (const g of N.G) { if (N.chats && g.turn_ && (g.turn_ -= dt) < 0) { g.turn_ = rnd(1.8, 3.4); g.does(g.now === "chat" ? "eat" : "chat"); } if (g.go) g.go(dt); g.update(dt); } };
    return a;
}
async function party() {
    const L = N.L; N.phase = "party"; N.after = N.way = N.in = null; N.v = 0; N.nap.visible = false; N.fill = 14; const a = comes(), s = Math.sin(a), k = Math.cos(a), w = innerWidth > innerHeight; N.keyAt = [-231.6, 3.6, 197.0]; N.shot = w => { const [v, f] = w ? PARTY.wide : PARTY.up; return [v, [PARTY.at[0] - 0.2 * s + (w ? 0 : 0.18 * k), w ? 1.12 : 1.02, PARTY.at[1] - 0.2 * k - (w ? 0 : 0.18 * s)], f]; };
    // she comes in beside the lens, from the street
    const u = w ? 2.1 : 1.0, b = w ? 2.6 : 2.0, x = PARTY.at[0] + u * k + b * s, z = PARTY.at[1] - u * s + b * k; N.y = 0.03; N.x = x + 1.5 * s; N.z = z + 1.5 * k; N.h = a + PI; N.way = [x, z, 1.7]; const G = N.by; L.look(G.ima.p.socket("head")); await wait(1.5); N.h = a + PI + (w ? 0.45 : 0.25); L.obj.rotation.y = N.h;
    for (const n of ["zaidy", "ima", "bubbe"]) G[n].look(L.B.head); await wait(0.5); G.ima.turn_ = 0; G.ima.does("tell"); await talk.say("wellwalk"); G.ima.does("sit");
    // Zaidy sees what she has on her head. Only he does, once
    const up = L.B.head.getWorldPosition(new V3()); up.y += 1.25; G.zaidy.turn_ = 0; G.zaidy.does("sit"); G.zaidy.look(up); N.up1 = true; await wait(1.8); G.zaidy.look(G.ima); await wait(0.35); await talk.say("isitfar"); await wait(0.45);
}
/** From behind: off they go under the trees. The trumpet is at the corner already, Dina has the curb to herself */
export const STROLL = { up: [[-229.25, 1.72, 202.8], [-229.0, 1.02, 213], 56], wide: [[-231.3, 1.5, 203.6], [-228.2, 1.2, 214], 40], robe: [-229.5, 216.6], lamp: [-230.2, 4.6, 213.6], she: { up: [-228.42, 207.0], wide: [-227.1, 207.2] }, door: [-226.2, 202.4], go: [[-228.95, 209.0, 0.55], [-228.3, 209.3, 0.55], [-228.6, 211.7, 0.62], [-227.9, 211.4, 0.62], [-228.9, 214.2, 0.68], [-228.2, 214.6, 0.68], [-227.5, 216.6, 0.74]] };
async function stroll() {
    const G = N.G.filter(g => g.name !== "robe").sort((a, b) => TALL.indexOf(a.name) - TALL.indexOf(b.name)), R = N.by.robe, L = N.L, T = STROLL; N.phase = "stroll"; N.chats = false; N.shot = w => T[w ? "wide" : "up"]; N.keyAt = [-229.6, 4.6, 206.2]; N.fill = 13;
    G.forEach((g, i) => { const [x, z, v] = T.go[i], o = g.obj.position; o.set(x, 0.12, z); g.obj.rotation.y = 0; g.does(i % 3 ? "eat" : "chat", 0); g.look(G[i ^ 1] || null); g.walks(v); g.go = dt => { o.z += v * dt; o.x += 0.05 * Math.sin(N.t * 0.6 + i) * dt; }; });
    R.carries(false); R.obj.position.set(T.robe[0], 0.12, T.robe[1]); R.obj.rotation.y = PI + 0.35; R.look(null); R.does("play", 0); const D = dina(); if (D.p.own) N.own(D.p.own); N.root.add(D.obj); D.walks(0.5); D.balances(); D.obj.position.set(-230.12, 0.13, 207.6); D.obj.rotation.y = 0; D.p.feel("smile"); let dz = 0; D.go = dt => { dz = lerp(dz, 0.42 + 0.22 * Math.sin(N.t * 1.9), tau(dt, 4)); D.walks(dz); D.obj.position.z += dz * dt; }; N.G.push(D);
    N.y = 0.12; const at = T.she[innerWidth > innerHeight ? "wide" : "up"]; N.x = at[0]; N.z = at[1]; N.lit = T.lamp; N.h = -0.15; N.v = 0; N.way = null; L.obj.position.set(N.x, N.y, N.z); L.obj.rotation.y = N.h; L.look(N.by.ima.p.socket("head")); let bar = 0, c = 0.1; const live = N.live; N.far = 0.5; N.live = dt => { live(dt); N.far = Math.max(0.08, N.far - dt * 0.05); if ((c -= dt) < 0 && bar < 9) { c += 8 * 0.3 / 1.26; bar++; N.M.play("tow-horn", { take: 1 + (bar - 1) % 4, rate: 1.26, vol: 0.34, pan: 0.12, hz: 4200 }); } };
    await wait(4.6); void talk.say("andthepot"); await wait(1.0); N.mood = "smile"; await wait(1.3); L.look(null); N.way = [...T.door, 1.25]; await wait(1.9);
}
async function plays(from) {
    const n = N; if (from !== "party" && from !== "stroll") { N.phase = "walk"; await when(() => N.z >= WALK.to); if (!N.said) N.says(); await when(() => !talk.speaking(), 3); await stage.fade(1, 0.22); } if (N !== n) return; if (from !== "stroll") { const p = party(); stage.fade(0, 0.25); await p; } else comes(); if (N !== n) return; await stroll(); await stage.fade(1, 1.1); if (N !== n) return; n.done = true; if (n.o.then) n.o.then(); else if (n.o.empty) { n.o.empty(); stage.fade(0, 0.8); } void rumble;
}
export const PLACES = { forty: { need, make(W) { N = new Forty(W, make.o || {}); void plays(make.o.from ?? (make.o.then ? "" : Q().get("from") || "")); return { T: N, tick: dt => N && N.tick(dt), controls(ctl) { Object.assign(ctl, { throttle: 0, brake: 1, hold: true, steer: 0, boost: false }); ctx.car.vx = ctx.car.vz = 0; }, dispose() { const n = N; N = null; if (n) n.dispose(); } }; } } }, make = { o: {} };
/** what the place opens with next: { then: when it's over (the picture is black, whoever comes next brings it back), from: where in it, seats: who sat beside whom } */
export const opens = (o = {}) => { make.o = o; };
export async function enter(o = {}) { opens(o); stage.extend({ PLACES }); await stage.setup({ place: "forty", mirel: "none" }); ctx.forty = { get now() { return N; }, input }; }
