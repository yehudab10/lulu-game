// features/athome/lobby.js — 1.3 THE LOBBY AND THE ELEVATOR (chapter 1, docs/next/home/key.md): storymode.html?storymode=1&athome=lobby · &from=street | desk | lift | hall · &floor=9 (press that one for me)
// The regular game's own house (apartments/parts.js: lobby, cab, hall), nobody from its services. The apartment is asked for while Kaminer writes (fivemin/flat.js › ask): what's on the tag is what she's got, in both worlds.
// THE HANDS   the stick walks her · ✋ the coin · the elevator's buttons: a finger, or stick and ✋ · ✋ the key in a door. Whoever does nothing: she walks by herself, Mrs. Adler reads the tag and presses, and up there Lulu goes past her own door and comes back.
// THE COIN    one, real, once: flat.js takes it out of the purse (or doesn't, if there's none, or if she has the key already). Nothing here gives anything back.
import * as THREE from "three";
import { makeSet } from "../../core/sets.js";
import { gfx } from "../../core/quality.js";
import { ctx } from "../../core/ctx.js";
import { SKINS } from "../../car.js";
import { rumble } from "../../input.js";
import { ensureModels } from "../../models.js";
import { buildLobby, buildHall, buildCab, SHAFT, CLOSET } from "../apartments/parts.js";
import { floorList, parse, LOBBYF, PENTHOUSE } from "../apartments/data.js";
import * as PP from "../fivemin/people.js";
import * as NB from "../fivemin/neighbors.js";
import { trolley, trumpet } from "../fivemin/homethings.js";
import { Rail } from "../fivemin/drrail.js";
import { lobbyears } from "./homeears.js";
import * as FLAT from "../fivemin/flat.js";
import { balance, ledger } from "../fivemin/purse.js";
import { BUTTON } from "../fivemin/adler.js";
import { Front, H } from "./front.js";
import { isWide } from "./still.js";
import { Scene, V3, PI, cl, lerp, soft, tau, wrap } from "./walkin.js";
import { pot, coin, receipt, key, papers, Buttons } from "./lobbythings.js";
const Q = new URLSearchParams(typeof location !== "undefined" ? location.search : ""), _v = new V3(), _w = new V3();
/** Seconds. rolls: the car, till it stands · writes: he takes at least this long over one coin · idle: so long nobody touches anything, then she goes by herself · reads: then Mrs. Adler presses · waits: she does so, too, when somebody only wipes about on them for so long · asks: before a hand is put out without the player */
export const T = { street: 7.6, rolls: 6.4, writes: 4.2, idle: 4, reads: 9, waits: 26, asks: 7, ride: 3.6 };
/** Lulu at the desk, Kaminer behind it, what lies on it; in the cab: she, Mrs. Adler, her cart, the buttons */
const AT = { L: [4.52, -0.98], K: [4.6, -2.33], paper: [4.52, 1.128, -1.93], key: [4.57, 1.128, -1.60], pot: [5.42, 1.126, -1.36], papers: [-1.72, 1.58, -3.965], cabL: [-0.62, -4.92], cabA: [0.66, -5.22], cart: [-0.70, 0, -5.66], buttons: [1.085, 0.98, -4.70] };
export const need = () => Promise.all([ensureModels(["homesKit", "lulu"]), PP.ready("lulu", "kaminer", "adler", "bathrobe", "homeThings"), FLAT.warm()]);
export async function open(o = {}) { await need(); return new Lobby(o); }

export class Lobby extends Scene {
    constructor(o) {
        super(o); this.from = o.from || Q.get("from") || "street"; const h = FLAT.hers(), was = ledger().home; this.has = balance() >= 1 || !!(h && h.real && !(was && was.paid === 0));          // (the scene once more: the coin she gave is the coin she gave)
        this.L = null; this.E = lobbyears(); if (this.from === "street") this.street(); this.inside(); this.shots(); if (this.from !== "street") this.use(this.room, this.walls); this.go(() => this.plays());
    }

    // ── what there is ──
    /** The Parkway in the afternoon: not one free spot, and one */
    street() {
        const low = gfx.tier === "low", s = this.out = makeSet({ light: "day", shadows: gfx.T.shadows }), own = x => { s.own(x); return x; }, cam = s.camera; cam.near = 0.3; cam.far = 260; s.keyLevel = 0; s.hemi.color.set("#E4ECF6"); s.hemi.groundColor.set("#9A8872"); s.hemi.intensity = 1.25; s.sun.color.set("#FFE9C4"); s.sun.intensity = 3.2; Object.assign(s.sun.shadow.camera, { left: -17, right: 17, top: 17, bottom: -17, near: 5, far: 120 }); s.sun.shadow.camera.updateProjectionMatrix(); s.sun.shadow.bias = -0.0009; s.sun.shadow.normalBias = 0.04; s.sun.position.set(-20, 34, 44); s.sun.target.position.set(0, 2, 6); s.sun.target.updateMatrixWorld();
        const F = this.front = new Front(own, s, { low }); F.panes(F.WIN.filter(w => w.scene || w.next).flatMap((w, i) => (w.w > 2 ? [-1, 0, 1].map(q => [w.x + q * w.w / 3, w.y, w.w / 3, w.h, (i * 3 + q + 6) % 5]) : [[w.x, w.y, w.w, w.h, i % 5]]))); if (F.pink) { const sk = SKINS[(ctx.car && ctx.car.skinKey) || "pink"] || SKINS.pink; F.pink.traverse(q => { if (!q.isMesh) return; const k = { Body: "body", BodyLight: "light", BodyDark: "dark" }[q.material.name]; if (k) { q.material = own(q.material.clone()); q.material.color.set(sk[k]); } if (/^Driver/.test(q.name) || /^Driver/.test(q.parent.name)) q.visible = true; }); F.pink.traverse(q => { if (/^(Driver|Hair_sheitel)/.test(q.name || "")) q.visible = true; }); }
        // along the row, past the gap, and back into it: in one go
        this.rail = new Rail([[-13, 13.7], [-6, 13.5], [0, 13.3], [5.6, 13.2, 1], [3.0, 12.4], [0.9, 10.75], [0, H.cars]], PI / 2, PI / 2); this.way = 0; this.use(s, null);
    }
    inside() {
        const s = this.room = makeSet({ light: "indoor", shadows: gfx.T.shadows, sky: "#1c1512" }), own = this.own = x => { s.own(x); return x; }; s.keyLevel = 0.42; s.hemi.color.set("#FFF3DE"); s.hemi.groundColor.set("#8A7460"); s.hemi.intensity = 1.35; s.sun.color.set("#FFEBC8"); s.sun.intensity = 1.0; s.sun.position.set(-3, 9, 7); s.sun.target.position.set(1, 0, -2); s.sun.target.updateMatrixWorld(); Object.assign(s.sun.shadow.camera, { left: -13, right: 13, top: 8, bottom: -8, near: 1, far: 26 }); s.sun.shadow.camera.updateProjectionMatrix();
        this.lamp = new THREE.PointLight("#FFE2B8", 7, 15, 1.4); this.lamp.position.set(0, 2.4, -1.6); this.warm = new THREE.PointLight("#FFD6A0", 2.6, 6, 1.5); this.warm.position.set(5.4, 1.75, -1.4); s.scene.add(this.lamp, this.warm); this.junk = []; this.place = null; this.cab = buildCab(own); s.add(this.cab.g);
        const add = o => { s.scene.add(o); return o; }; this.pot = pot(own); this.coin = add(coin(own)); this.coin.visible = false; this.slip = add(receipt(own)); this.slip.rotation.set(-PI / 2, 0, 0.12); this.slip.position.set(...AT.paper); this.slip.visible = false;
        this.L = this.person("lulu", NB.lulu(), s); this.K = this.person("kaminer", PP.kaminer(), s); this.A = this.person("adler", PP.adler(), s); this.B = this.person("robe", PP.bathrobe(), s); this.B.f.soaked(false); this.B.f.obj.visible = false; this.A.f.obj.visible = false; this.holds(true); this.cart = add(trolley()); this.cart.visible = false; this.brass = trumpet(); this.folk.forEach(p => p.f.obj.traverse(q => { if (q.isMesh) q.castShadow = true; }));
        this.L.steps = () => this.E.step(this.place === LOBBYF); this.swap(LOBBYF); this.L.put(0, 4.45, PI); this.K.put(...AT.K, 0); this.K.pose("desk", 0); this.K.f.feel("flat"); this.cab.num("L");
    }
    /** The pot on her left arm; the right hand is free */
    holds(on) { const p = this.pot; if (on) { this.L.f.obj.add(p); p.position.set(0.045, 1.015, 0.255); p.rotation.set(0, 0.3, 0); this.L.pose("coatarm", 0.3); } else { this.room.scene.add(p); p.position.set(...AT.pot); p.rotation.set(0, 0.5, 0); this.L.pose("stand", 0.35); } this.arm = on; }
    /** What stands before the elevator's doors: the lobby, or a floor */
    swap(f) {
        if (this.place === f) return; if (this.hall) { this.hall.g.removeFromParent(); for (const x of this.junk) x.dispose(); this.junk = []; } const own = x => { this.junk.push(x); return x; }, lob = f === LOBBYF, h = this.hall = lob ? buildLobby(own) : buildHall(own, f); this.place = f; this.room.add(h.g); this.bounds = h.bounds; this.solid = [...h.cols.map(c => ({ ...c })), { id: "back", x0: -2, x1: 2, z0: -9, z1: SHAFT.z1 + 0.02 }]; if (lob) { const d = h.cols.find(c => c.id === "desk"); this.solid.push({ id: "his", x0: d.x0, x1: 99, z0: -9, z1: d.z0 + 0.1 }); }          // (behind the desk is his)
        this.K.f.obj.visible = lob; this.K.set = lob; this.lamp.intensity = lob ? 7 : 6; this.lamp.position.set(0, lob ? 2.4 : 2.05, lob ? -1.6 : -1.9); this.warm.intensity = lob ? 2.6 : 0; if (lob) { const p = papers(own); p.position.set(...AT.papers); h.g.add(p); } else if (typeof f === "number") this.under(own, h, f);
    }
    /** Somebody's home: light under every door. (Under hers it's the evening sun) */
    under(own, h, f) {
        const g = own(new THREE.PlaneGeometry(0.80, 0.030)), warm = own(new THREE.MeshBasicMaterial({ color: "#FFCF87" })), sun = own(new THREE.MeshBasicMaterial({ color: "#FFE3A6" })), dark = own(new THREE.MeshBasicMaterial({ color: "#2A1C12" })), fg = own(new THREE.PlaneGeometry(0.11, 0.032)); this.lit = {}; const a = this.apt; for (const d of h.doors) { const hers = a && a.floor === f && a.unit === d.unit, o = new THREE.Mesh(g, hers ? sun : warm); o.position.set(d.x, 0.027, d.z - d.side * 0.052); o.rotation.y = d.side > 0 ? PI : 0; const feet = new THREE.Group(); for (const s of [-1, 1]) { const q = new THREE.Mesh(fg, dark); q.position.set(s * 0.09, 0, 0.004); feet.add(q); } feet.visible = false; feet.position.x = -0.6; o.add(feet); h.g.add(o); this.lit[d.unit] = { feet, t: 0 }; }
    }
    walls = L => { const h = this.hall, lob = this.place === LOBBYF; if (L.z < SHAFT.z1 + 0.1) return null; return lob ? { x0: -6.2, x1: 6.2, z0: -3.8, z1: 4.75 } : { x0: -11.8, x1: 11.8, z0: -3.86, z1: -1.24 }; void h; };

    // ── the pictures ──
    shots() {
        const eye = p => p.f.B.head.getWorldPosition(new V3()), S = this.SHOTS = {
            street: { up: [-5.5, 6.2, 32, 0.4, 3.6, 7, 48], wide: [-8, 4.6, 29, 0.6, 2.9, 7, 34], to: { up: [-2.6, 4.2, 26, 0.0, 3.0, 7, 44], wide: [-4.2, 3.4, 25, 0.0, 2.7, 7, 31] }, sec: T.street },
            // in by the street door, straight toward the lens
            comes: { up: [1.35, 1.62, -1.9, 0.0, 1.32, 3.4, 44], wide: [1.6, 1.6, -0.9, 0.35, 1.35, 3.4, 40], about: ["L"] },
            desk: { up: [5.52, 1.80, 0.40, 4.60, 1.28, -1.95, 45], wide: [6.05, 1.70, 0.10, 4.50, 1.30, -1.75, 38], about: ["K", "L"] },
            kaminer: { up: [4.92, 1.74, -0.84, 4.58, 1.47, -2.33, 38], wide: [5.10, 1.70, -0.62, 4.42, 1.46, -2.33, 31], about: ["K"] },
            lulu: { up: [3.78, 1.62, -3.05, 4.56, 1.42, -0.95, 31], wide: [3.75, 1.60, -3.05, 4.80, 1.42, -0.98, 25], about: ["L"] },
            coin: { up: [3.58, 1.92, -0.92, 4.52, 1.38, -1.63, 54], wide: [3.42, 1.74, -1.60, 4.55, 1.38, -1.62, 35], about: ["K", "L"] },
            writes: { up: [3.72, 1.98, -0.98, 4.56, 1.22, -2.06, 44], wide: [3.42, 1.86, -1.12, 4.60, 1.28, -2.10, 31], to: { up: [3.80, 1.90, -1.08, 4.56, 1.21, -2.06, 41], wide: [3.55, 1.78, -1.20, 4.60, 1.26, -2.10, 29] }, sec: 5, about: ["K"] },
            tag: { up: [4.542, 1.64, -1.24, 4.540, 1.12, -1.598, 38], wide: [4.540, 1.56, -1.30, 4.540, 1.12, -1.598, 24], to: { up: [4.542, 1.60, -1.27, 4.543, 1.12, -1.600, 33], wide: [4.542, 1.52, -1.33, 4.543, 1.12, -1.600, 21] }, sec: 2.6 },
            opens: { up: [2.0, 1.62, 0.0, 0.22, 1.10, -4.9, 40], wide: [2.7, 1.62, -0.2, 0.25, 1.20, -4.7, 32], about: ["A"] },
            reads: { up: [-0.98, 1.42, -4.98, 0.70, 1.06, -5.16, 40], wide: [-1.35, 1.40, -5.00, 0.66, 1.10, -5.24, 32], about: ["A"] },
            // in the cab, through its left wall: the buttons, and beside them somebody who isn't nosy
            buttons: { up: [-1.12, 1.20, -4.92, 1.08, 1.06, -4.92, 49], wide: [-1.42, 1.28, -4.92, 1.08, 1.16, -4.95, 25], about: ["A"] },
            adler: { up: [-0.98, 1.52, -4.98, 0.66, 1.30, -5.20, 32], wide: [-1.35, 1.48, -5.00, 0.66, 1.28, -5.24, 27], about: ["A"] },
            both: { up: [0.0, 1.62, -9.05, 0.0, 1.28, -4.0, 46], wide: [0.0, 1.62, -8.65, 0.0, 1.36, -4.0, 36] },
            out: { up: [0.0, 1.58, -8.4, 0.0, 1.22, -3.3, 38], wide: [0.0, 1.55, -7.9, 0.0, 1.25, -3.3, 30] },
            presses: { up: () => this.atPress(0.62, 0.30, 50), wide: () => this.atPress(0.74, 0.30, 34), about: ["A"] },
            arrives: { up: [0.65, 1.62, -1.32, -0.05, 1.18, -5.0, 48], wide: [1.6, 1.58, -1.35, -0.1, 1.2, -4.9, 38], about: ["L"] },
            lock: { up: () => this.atLock(0.95, 46), wide: () => this.atLock(1.15, 36) },
        }; void eye; void S;
        this.on.whatfloor = () => { this.A.f.act("board"); }; this.on.thatsnotyou = () => this.A.f.feel("nosy"); this.on.nicefloor = () => { this.A.f.feel("sleeper"); this.A.f.act("sleeper"); }; this.on.leavecoin = () => this.K.f.feel("exact"); this.on.onthekey = () => this.K.f.feel("seen"); this.on.youoweme = () => this.K.f.feel("looks"); this.on.gotthepaper = () => this.K.f.feel("doubts");
    }
    /** From the side, at the height of the lock: her hand, the key, the letter over it */
    atLock(far, fov) { const d = this.door || { x: 0, z: -1.1, side: 1 }, s = d.side; return [d.x - s * far, 1.50, d.z - s * 1.15, d.x + 0.36 * s, 1.20, d.z - s * 0.26, fov]; }

    // ── what happens ──
    async plays() {
        if (this.from === "street") { this.cut("street"); await this.wait(T.street); this.outside(); this.use(this.room, this.walls); }
        if (this.from === "street" || this.from === "lobby") await this.comesIn(); if (["street", "lobby", "desk"].includes(this.from)) await this.atDesk(); else await this.asked(); if (this.from !== "hall") await this.elevator(); else this.arrivesAt(this.apt.floor); await this.onTheHall(); this.over = 0; this.end();
    }
    outside() { const s = this.out; this.out = null; if (s) this.Z.wait(0.3).then(() => s.dispose()); this.front = null; }
    async comesIn() {
        this.cut("comes"); this.E.play("glass-door", { take: 1, vol: 0.9 }); this.K.f.look(this.L.f.B.head); this.L.f.look(new V3(1.5, 2.4, -2)); await this.L.go([[0, 1.9]], 1.15); this.L.f.look(null); this.follow({ yaw: PI - 0.12, over: 0.01 });
        const near = () => Math.hypot(this.L.x - AT.L[0], this.L.z - AT.L[1]) < 1.15; await this.reach(near, () => [[2.6, 0.1], [...AT.L]]);
    }
    /** The player walks until it's so; whoever does nothing is walked */
    async reach(ok, path, v = 1.35, max = 240) { this.free = true; this.idle = 0; await this.when(() => { if (ok()) return true; if (this.idle > T.idle && !this.L.way.length) this.L.go(path(), v); return false; }, max); this.free = false; this.L.stop(); }
    async asked() { const g = await FLAT.ask(); this.apt = { ...parse(g.id), label: g.label }; if (!this.key) { this.key = key(this.own, g.label); this.room.scene.add(this.key); this.key.visible = false; } return g; }

    async atDesk() {
        const { L, K } = this; this.free = false; if (this.from === "desk") { L.put(...AT.L, PI); this.cut("desk"); } await L.go([[...AT.L]], 1.2, PI); this.cut("desk"); L.put(...AT.L, PI); this.holds(false); L.f.look(K.f.B.head); K.f.look(L.f.B.head);
        await this.wait(0.35); await this.say("gotthepaper"); this.cut("kaminer"); await this.say("leavecoin");
        // one coin
        K.f.desk = { z: 0.46 }; K.pose("palm", 0.45); this.cut("coin"); L.pose("stand", 0.3); L.hand = { x: 4.60, y: 1.24, z: -1.42, w: 0.95, left: false }; const palm = () => _v.copy(this.palm()).setY(this.palm().y + 0.15);
        if (this.has) { this.coin.visible = true; this.inHand = this.coin; } await this.hand(palm, T.asks); await this.drops();
        if (!this.has) { this.cut("kaminer"); K.f.look(this.palm()); await this.wait(0.5); K.f.look(L.f.B.head); await this.say("youoweme"); }
        // he writes, and in the meantime somebody looks which one is free
        this.cut("writes"); K.f.desk = null; L.hand = null; K.f.look(null); K.pose("write", 0.5); K.f.feel("exact"); this.slip.visible = true; const t0 = this.t; let g = null; this.asked().then(q => { g = q; }); this.scribes = { t: 0 }; await this.when(() => g && this.t - t0 > T.writes, 20); this.scribes = null; this.slip.write(1); if (!g) await this.asked();
        K.f.act("tear"); this.E.play("paper-off", { vol: 0.8 }); await this.wait(0.35); K.f.gives(this.slip); this.slip.position.set(0, -0.10, 0.03); this.slip.rotation.set(0, 0, 0); this.cut("desk"); L.hand = { x: 4.42, y: 1.22, z: -1.40, w: 1, left: false }; await this.wait(0.8); this.slip.visible = false; K.f.gives(null); L.hand = null; K.f.look(L.f.B.head);
        // the key
        K.f.act("key"); await this.wait(0.45); this.key.visible = true; this.key.position.set(AT.key[0], AT.key[1], AT.key[2] - 0.14); this.pushes = { t: 0 }; this.E.play("key-hand", { vol: 1.3 }); await this.wait(1.1); this.pushes = null; this.key.position.set(...AT.key); K.pose("desk", 0.5); L.f.look(this.key);
        this.cut("lulu"); await this.wait(0.3); await this.say("whichisit"); this.cut("kaminer"); await this.say("onthekey"); this.cut("tag"); this.E.play("key-hand", { vol: 0.35, rate: 1.15 }); await this.wait(2.5);
    }
    /** Into his hand, and his fingers shut */
    async drops() {
        const L = this.L; if (!this.has) { this.L.f.feel("doubt"); L.hand = { x: 4.56, y: 1.30, z: -1.46, w: 1, left: false }; await this.wait(0.8); L.hand = null; return; } const h = { ...L.hand }, q = this.palm(); await this.Z.over(0.45, k => { const u = soft(k); L.hand = { x: lerp(h.x, q.x + 0.03, u), y: lerp(h.y, q.y + 0.10, u), z: lerp(h.z, q.z + 0.20, u), w: 1, left: false }; L.bow = 0.10 * u; }); this.inHand = null; const a = this.coin.position.clone(), b = q; await this.Z.over(0.22, k => { this.coin.position.lerpVectors(a, b, k); this.coin.position.y += Math.sin(k * PI) * 0.03; this.coin.rotation.set(k * 3, 0, 0.1); });
        this.E.play("coin", { vol: 0.8 }); rumble(0.2, 0.2, 60); this.coin.rotation.set(0, 0, 0.1); const c = { ...L.hand }; await this.Z.over(0.55, k => { L.hand = { ...c, z: c.z + 0.35 * k, y: c.y - 0.2 * k, w: 1 - 0.6 * k }; L.bow = 0.10 * (1 - k); }); this.coin.visible = false; this.paid = true;
    }
    /** his open hand, over the desk */
    palm() { const h = this.K.f.B.handR; h.updateWorldMatrix(true, false); return h.getWorldPosition(new V3()).add(new V3(0.015, 0.040, 0.075)); }

    // ── the elevator ──
    async elevator() {
        if (this.o.at) this.o.at("lift"); const { L, A, B, K } = this, floors = [LOBBYF, ...floorList(Math.max(floorList().slice(-1)[0], this.apt.floor)), PENTHOUSE.label], list = floors.length > 18 ? [LOBBYF, ...floors.slice(-17)] : floors; this.key.visible = true; this.inHand = null; this.keyIn = true; this.holds(true); if (this.from === "lift") L.put(2.2, -1.2, -2.4); else L.put(...AT.L, PI);
        A.put(0.30, -5.52, 0); A.f.brings("trolley"); A.f.obj.visible = true; this.cab.num("L"); this.cut("opens"); K.f.look(L.f.B.head); this.E.ding(); await this.doors(1); A.f.look(L.f.B.head); await this.wait(0.7);
        this.follow({ yaw: -2.4 }); await this.reach(() => Math.hypot(L.x, L.z + 3.3) < 0.95, () => [[1.6, -1.6], [0, -3.35]]); this.solid = []; this.free = false;
        // in
        this.cut("both"); const c = this.buttons = new Buttons(this.own, list.map(f => [f, f === LOBBYF ? "L" : String(f)])); c.g.rotation.y = -PI / 2; this.room.scene.add(c.g); this.lays(); c.at = 0; A.f.brings(null); A.put(AT.cabA[0], isWide() ? -5.50 : AT.cabA[1], -0.75); this.cart.visible = true; this.cart.position.set(...AT.cart); this.cart.rotation.y = 0.5; A.f.look(L.f.B.head); await L.go([[0, -3.9], [...AT.cabL]], 1.2, 1.15);
        this.cut("buttons"); A.f.look(L.f.B.head); let said = false; this.say("whatfloor").then(() => { said = true; }); const own = c.index(this.apt.floor), forced = Q.get("floor"); let i = await this.pick(forced == null ? null : c.index(isNaN(forced) ? forced : +forced)), by = "lulu";
        if (i < 0) { by = "adler"; await this.when(() => said, 9); this.cut("reads"); A.f.look(null); A.f.act("reads"); await this.wait(1.5); A.f.look(L.f.B.head); i = own; await this.herPress(own); } else { c.light(i); this.click(); await this.wait(0.35); }
        await this.when(() => said, 9); if (i !== own) {
            // somebody's home, and it isn't hers
            const f = list[i]; this.cut("both"); if (f !== LOBBYF) { await this.ride(f, 2.2); this.place !== f && this.swap(f); B.put(0.08, -2.95, PI); B.f.wear({ kippah: false }); B.f.takes(this.brass); B.pose("door", 0); B.f.feel("seen"); B.f.obj.visible = true; B.set = true; B.f.look(L.f.B.head); L.h = 0; L.turn = 0; A.turn = -0.35; L.f.look(B.f.B.head); A.f.look(B.f.B.head); this.lens(0); } else this.cut("both"); this.cut("out"); this.E.ding(); await this.doors(1); await this.wait(f === LOBBYF ? 0.9 : 2.0); await this.doors(0); B.f.obj.visible = false; B.set = false; c.dark(i); L.turn = 1.15; A.turn = -0.75; L.f.look(A.f.B.head); A.f.look(L.f.B.head); this.cut("adler"); await this.say("thatsnotyou"); await this.herPress(own); this.wrong = f;
        }
        // the right one
        this.cut("both"); L.f.look(A.f.B.head); A.f.look(L.f.B.head); const up = this.ride(this.apt.floor, T.ride); await this.wait(0.9); this.cut("adler"); await this.say("nicefloor"); await up; this.cut("arrives"); this.arrivesAt(this.apt.floor, true); this.E.ding(); await this.doors(1);
    }
    lays() { const c = this.buttons, w = isWide(), [x, y, z] = AT.buttons; if (!c) return; c.lay(w ? 6 : 3); c.g.position.set(x, w ? 1.06 : y, w ? -4.76 : z); }
    click() { this.E.button(); rumble(0.25, 0.1, 40); }
    /** Her finger, on somebody else's button */
    /** her finger on it, seen from her right: from behind, her own head is in the way */
    atPress(far, side, fov) { const w = this.pressed; return [w.x - far, w.y + 0.20, Math.min(w.z + side, -4.26), w.x - 0.10, w.y + 0.02, w.z - 0.07, fov]; }
    async herPress(i) {
        // her pose points at one place (BUTTON, in her own metres): she stands where that is the button, and what's missing in height comes out of her back, her knees and her toes
        const me = this, c = this.buttons, A = this.A, w = this.pressed = c.where(i, new V3()), side = !isWide() ? 0.02 : w.y > 1.13 ? 0.02 : 0.13, to = [w.x - BUTTON[2] + 0.005, w.z + BUTTON[0] - side], dy = w.y - BUTTON[1], up = Math.max(0, dy), low = Math.max(0, -dy); this.cut("presses");
        if (Math.hypot(A.x - to[0], A.z - to[1]) > 0.4) A.put(to[0] - 0.16, to[1] - 0.14, 1.2); A.f.look(w.clone()); await A.go([to], 0.9, PI / 2); await this.wait(0.3);
        A.f.bend = S => { const k = soft(me.leans); S.R.h[0] -= side * k; S.R.h[1] += dy * k; S.hips[1] += (Math.min(0.05, up) - low * 0.18) * k; S.spine[0] += low * 0.5 * k; }; this.leans = 0; A.f.act("press"); await this.Z.over(0.46, k => { this.leans = k; }); c.light(i); this.click(); await this.wait(0.26); await this.Z.over(0.4, k => { this.leans = 1 - k; }); delete A.f.bend;
        void A.go([[AT.cabA[0], isWide() ? -5.50 : AT.cabA[1]]], 0.7, -0.75);
    }
    /** All the buttons. → which one, -1: nobody pressed any */
    async pick(forced) {
        const c = this.buttons, el = document.getElementById("scene"), ray = new THREE.Raycaster(), q = new THREE.Vector2(); let got = null; const down = e => { const r = el.getBoundingClientRect(); q.set((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2); ray.setFromCamera(q, this.set.camera); const i = c.hit(ray); if (i >= 0) { c.at = i; got = i; } }; el.addEventListener("pointerdown", down); this.unpick = () => el.removeEventListener("pointerdown", down);
        this.picks = { nav: 0, i: () => { got = c.at; } }; this.idle = 0; await this.when(() => got != null || (forced != null && this.st > 1 && ((got = forced), true)) || this.idle > T.reads || this.st > T.waits); this.unpick(); this.unpick = null; this.picks = null; this.used = true; return got == null ? -1 : got;
    }
    async doors(to) { const a = this.cab.k; this.E.doors(to > a); await this.Z.over(0.8, k => this.cab.open(lerp(a, to, k))); this.cab.open(to); }
    async ride(f, sec) { const c = this.cab, L0 = this.place === LOBBYF ? 0 : +this.place || 17, n = f === PENTHOUSE.label ? 17 : +f; if (c.k > 0) await this.doors(0); this.rides = 1; const dir = n >= L0 ? 1 : -1; let was = -1; await this.Z.over(sec, (k, t) => { const u = (t * 2.2) % 1; c.pass(dir > 0 ? u : 1 - u); c.g.position.y = Math.sin(t * 31) * 0.003; const i = Math.round(lerp(L0 || 1, n, k)); if (i !== was) { was = i; c.num(i <= 1 ? "L" : i === 13 ? 12 : i, dir); } if (sec - t < 0.35) this.rides = 0; }); this.rides = 0; c.pass(-1); c.g.position.y = 0; c.num(f === LOBBYF ? "L" : f, 0); this.swap(f); }
    arrivesAt(f, opens = false) { const { L, A } = this; this.swap(f); this.cab.num(f); if (!opens) { this.cab.open(1); this.keyIn = true; this.key.visible = true; this.holds(true); } L.put(opens ? AT.cabL[0] + 0.3 : 0, opens ? -4.9 : -3.0, 0); L.f.look(null); if (opens) { A.put(0.62, -5.3, -0.3); A.f.look(L.f.B.head); } }

    // ── the hall ──
    async onTheHall() {
        const { L, A } = this, a = this.apt, D = this.hall.doors, mine = D.find(d => d.unit === a.unit), s = Math.sign(mine.x) || 1; if (L.z < -4) { await L.go([[0, -3.95]], 1.2); void L.go([[0, -2.75]], 1.2); L.f.look(null); this.Z.wait(0.4).then(() => this.doors(0)).then(() => { A.f.obj.visible = false; this.cart.visible = false; }); }
        this.solid = this.hall.cols.map(c => ({ ...c })).concat([{ x0: -2, x1: 2, z0: -9, z1: -3.98 }]); this.hallway = true; this.follow({ yaw: s * (PI / 2 - 0.25), d: 2.7, h: 1.92, look: 1.22, fov: [60, 46], ahead: 1.3 }); this.tries = {}; this.free = true; this.idle = 0; let past = 0;
        // (nobody does anything: past her own door, two doors on, a look at the tag, and back)
        const front = d => [d.x, d.z - d.side * 0.62], mid = -2.55; await this.when(() => { if (this.opened) return true; if (this.idle > T.idle && !L.way.length && !this.busy) { if (!past) { past = 1; L.go([[cl(mine.x + s * 3.2, -11, 11), mid]], 1.35).then(ok => { if (ok) past = 2; }); } else if (past === 2) { past = 3; L.f.look(this.key); this.Z.wait(1.1).then(() => { L.f.look(null); if (this.idle > T.idle) L.go([[mine.x, mid], front(mine)], 1.35, mine.side > 0 ? 0 : PI).then(ok => { if (ok) this.tryKey(mine); else past = 0; }); else past = 0; }); } } else if (this.idle < 0.1) past = 0; return false; });
        this.free = false; this.hallway = false;
    }
    /** The key in a lock: hers turns; at anybody else's somebody comes to the door and listens */
    async tryKey(d) {
        if (this.busy || this.opened) return; this.busy = true; this.free = false; const { L } = this, s = d.side, mine = d.unit === this.apt.unit; this.door = d; await L.go([[d.x + 0.50 * s, d.z - s * 0.52]], 1.1, s > 0 ? 0 : PI); const lock = new V3(d.x + 0.34 * s, 0.98, d.z - s * 0.11); this.cut("lock"); L.f.look(lock); L.hand = { x: lock.x, y: lock.y + 0.02, z: lock.z - s * 0.13, w: 0, left: false }; await this.Z.over(0.45, k => { L.hand.w = k; });
        if (mine) { this.E.scratch(); await this.wait(0.35); this.E.play("lock-hand", { vol: 1.7, rate: 0.8 }); rumble(0.4, 0.2, 80); this.turned = { t: 0 }; await this.wait(0.55); this.opened = true; }
        else { for (let i = 0; i < 3; i++) { this.E.scratch(i); this.jig = 1; await this.wait(0.17); } const q = this.lit[d.unit]; this.tries[d.unit] = (this.tries[d.unit] || 0) + 1; if (q) q.on = 3.2; this.E.down(); await this.wait(0.95); L.hand = null; L.f.look(null); this.follow({ yaw: this.yaw, over: 0.5, d: 2.7, h: 1.92, look: 1.22, fov: [60, 46], ahead: 1.3 }); }
        this.busy = false;
    }
    end() { this.done = true; if (this.o.then) this.o.then(this); }

    every(dt, use, P) {
        const L = this.L; if (this.out && this.front) { this.way += dt; const r = this.rail, k = this.way / T.rolls, u = k < 0.5 ? (1 - (1 - k * 2) ** 1.35) * 0.76 : k < 0.58 ? 0.76 : 0.76 + 0.24 * soft((k - 0.58) / 0.42), p = r.at(cl(u) * r.len), c = this.front.pink; if (c) { c.position.set(p.x, -0.19, p.z); c.rotation.y = p.h; }
            const v = Math.hypot(p.x - (this.px ?? p.x), p.z - (this.pz ?? p.z)) / Math.max(dt, 1e-3); this.px = p.x; this.pz = p.z; this.v = lerp(this.v || 0, cl(v / 7), tau(dt, 6)); for (const [at, name, o] of [[0.46, "brake-soft", { vol: 0.35 }], [0.97, "brake-soft", { vol: 0.2, rate: 0.9 }], [1.03, "engine-off", { vol: 0.9 }], [1.08, "door-open", { vol: 0.35 }], [1.155, "door-shut", { vol: 0.45 }]]) if (k >= at && !((this.heard = this.heard || {})[at])) { this.heard[at] = 1; this.E.play(name, o); } }
        let near = 0, pan = 0; if (this.hallway) for (const q of this.hall.doors) if (q.unit !== this.apt.unit) { const d = Math.hypot(L.x - q.x, L.z - q.z), n = cl(1.25 - d / 2.6); if (n > near) { near = n; pan = cl(Math.sin(this.yaw - Math.atan2(q.x - L.x, q.z - L.z)), -0.7, 0.7); } }
        this.E.update(dt, { car: this.out && this.front ? this.v || 0 : null, on: this.way < T.rolls * 1.03, lob: this.place === LOBBYF, ride: this.rides, radio: near, pan });
        if (this.scribes) { this.scribes.t += dt; this.slip.write(cl(this.scribes.t / 5)); if ((this.sn = (this.sn || 0) - dt) < 0) { this.sn = 0.13 + Math.random() * 0.1; this.E.pen(); } } if (this.pushes) { this.pushes.t += dt; this.key.position.z = AT.key[2] - 0.14 * (1 - soft(this.pushes.t / 0.5)); }
        if (this.picks) { const c = this.buttons, x = (P && P.right ? 1 : 0) - (P && P.left ? 1 : 0), y = (P && P.up ? 1 : 0) - (P && P.down ? 1 : 0); if (x || y) c.move(-x * -1, y); if (use) this.picks.i(); } if (this.buttons) this.lays(), this.buttons.tick(dt, !!this.picks);
        // the papers by the elevator: nobody points at them. Whoever stops there and looks can read them: the lens goes to beside her head
        if (this.F && this.place === LOBBYF) { const [x, y, z] = AT.papers, F = this.F, near = this.free && L.v < 0.15 && Math.abs(L.x - x) < 0.8 && L.z < -2.3 && Math.abs(wrap(L.h - PI)) < 0.9; this.stops = near ? (this.stops || 0) + dt : 0; if (this.stops > 0.6) { const s = L.x > x + 0.25 ? -1 : 1; F.eye = [L.x + s * 0.62, 1.66, Math.max(-2.85, L.z + 0.12)]; F.to = [x + s * 0.03, y - 0.02, z]; F.eyes = [42, 30]; } else F.eye = null; }
        // the hall: which door is she at
        this.spot = null; if (this.hallway && !this.busy) { this.lamp.position.x += (L.x - this.lamp.position.x) * tau(dt, 3); let d = null; for (const q of this.hall.doors) if (!(this.tries[q.unit] > 1) /* (twice, and she knows) */ && Math.abs(L.x - q.x) < 0.72 && Math.abs(L.z - q.z) < 1.25) d = q; const mop = Math.hypot(L.x - CLOSET.x, L.z - CLOSET.z) < 1.5; if (d) { this.spot = _w.set(d.x, 1.15, d.z - d.side * 0.1).clone(); if (use) void this.tryKey(d); } else if (mop && !this.mopped) { this.spot = new V3(CLOSET.x + 0.1, 1.15, CLOSET.z); if (use && !this.mopped) { this.mopped = true; this.say("mops"); } } if (mop && !this.mopped && this.idle < 1 && Math.abs(L.x - CLOSET.x) < 0.85) { this.mopped = true; this.say("mops"); } }
        for (const u in this.lit || {}) { const q = this.lit[u]; if (q.on > 0) q.on -= dt; const on = q.on > 0; q.t = cl(q.t + (on ? dt : -dt) * 2.2); q.feet.visible = q.t > 0.01; q.feet.position.x = -0.62 * (1 - soft(q.t)); } if (this.jig > 0) this.jig = Math.max(0, this.jig - dt * 6);
    }
    /** after everybody has moved: what's in a hand */
    late() {
        const L = this.L.f, h = L.B.handR, at = (o, x, y, z) => { h.updateWorldMatrix(true, false); o.position.set(x, y, z).applyMatrix4(h.matrixWorld); h.getWorldQuaternion(o.quaternion); }; if (this.inHand) at(this.inHand, -0.052, -0.068, 0.030);
        if (this.keyIn && this.key) { const d = this.door, lock = L.hand && d && this.busy; if (lock) { this.key.position.set(d.x + 0.34 * d.side, 0.98 + (this.jig || 0) * 0.006, d.z - d.side * 0.20); this.key.rotation.set(0, d.side > 0 ? PI / 2 : -PI / 2, 0); this.key.rotateX(this.turned ? 1.45 * soft((this.turned.t += 1 / 60) / 0.3) : (this.jig || 0) * 0.35); } else { at(this.key, -0.050, -0.088, 0.02); this.key.rotateZ(-1.3); } }
    }
    away() { this.E.stop(); if (this.unpick) this.unpick(); if (this.A.f.thing) this.A.f.brings(null); for (const x of this.junk) x.dispose(); if (this.out) this.out.dispose(); this.room.dispose(); void wrap; }
}
