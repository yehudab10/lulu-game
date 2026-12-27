// features/pingpong/play.js — 🏓 A GAME AT THE TABLE. She runs to the ball by herself; when, where to and how hard is the player's:
//   📱 swipe at the ball as the ring closes on it (its direction = where to, its speed = how hard, downwards = a drop); a tap = an easy one to where you tapped
//   🎮 ✕ / ⌨️ Space as the ring closes · the stick / the arrows aim · held up = a smash, held down = a drop · ○ / Esc steps away
// The other end is somebody with a temper (people.js) or a friend in the room: she walks up, ✋, and has the next game (net.js). Everybody else in the room sees it.
import * as THREE from "three";
import { ctx, css, emit } from "../../core/ctx.js";
import { saveSoon } from "../../core/save.js";
import { input, glyph, rumble } from "../../input.js";
import { bindPointer } from "../arcade/controls.js";
import { tone, noise } from "../interiors/fx.js";
import { Match, think, ballAt, stretchTo, fromWire, T, TO, WIN } from "./rules.js";
import { TOP, boxes } from "./index.js";
import * as N from "./net.js";

css("pingpong", `
#ppTop { position: fixed; left: 50%; top: calc(8px + env(safe-area-inset-top, 0px)); transform: translateX(-50%); z-index: 42; pointer-events: none; font-family: var(--font); display: flex; flex-direction: column; align-items: center; gap: 6px; max-width: calc(100vw - 24px); }
#ppTop .sc { display: flex; align-items: center; gap: 10px; background: #FFF8EE; color: #2B1B2E; border-radius: 14px; padding: 4px 14px 5px; box-shadow: 0 3px 0 rgba(43,27,46,.35); }
#ppTop .sc i { font-style: normal; font-weight: 700; font-size: 14px; max-width: 110px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; } #ppTop .sc b { font-size: 28px; font-weight: 800; line-height: 1; min-width: 20px; text-align: center; font-variant-numeric: tabular-nums; }
#ppTop .sc b.up { animation: ppUp .45s ease-out; } @keyframes ppUp { 0% { transform: scale(1); } 35% { transform: scale(1.6); color: #F0388A; } 100% { transform: scale(1); } }
#ppTop .sc u { text-decoration: none; width: 7px; height: 7px; border-radius: 50%; background: #F0388A; visibility: hidden; } #ppTop .sc u.on { visibility: visible; }
#ppTop .how { background: rgba(43,27,46,.86); color: #FFF8EE; border-radius: 999px; padding: 4px 14px; font-weight: 700; font-size: 14px; text-align: center; transition: opacity .6s; } #ppTop .how.gone { opacity: 0; }
#ppSay { position: fixed; left: 50%; top: 27%; transform: translate(-50%, -50%); z-index: 42; pointer-events: none; font: 900 40px var(--font); color: #FFF8EE; text-shadow: 0 2px 0 #2B1B2E, 0 0 12px rgba(43,27,46,.8); opacity: 0; white-space: nowrap; }
#ppSay.go { animation: ppSay 1s ease-out both; } @keyframes ppSay { 0% { opacity: 0; transform: translate(-50%, -30%) scale(.7); } 16% { opacity: 1; transform: translate(-50%, -50%) scale(1.12); } 72% { opacity: 1; transform: translate(-50%, -62%) scale(1); } 100% { opacity: 0; transform: translate(-50%, -80%) scale(.96); } }
@media (max-aspect-ratio: 1/1) { #ppTop { top: calc(62px + env(safe-area-inset-top, 0px)); } #ppTop .how { border-radius: 14px; } }
body.pp-play #tripLabel, body.pp-play #roomSign { visibility: hidden !important; } body.pp-play .int-meter { visibility: hidden; }
body.pp-play #stickZone, body.pp-play #footPad, body.pp-play #touch .pedals, body.pp-play .prompt, body.pp-play #prompt, body.pp-play #padHint, body.pp-play #touchExtra > button:not(#tx_intUp) { display: none !important; }
body.pp-play #touchExtra { bottom: auto !important; top: calc(64px + env(safe-area-inset-top, 0px)) !important; right: calc(10px + env(safe-area-inset-right, 0px)) !important; }
`);
const SLOW = 0.86, HOLD = 0.8, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), pick = a => a[Math.floor(Math.random() * a.length)];
export const PLAY = { now: null };
export const wireNow = () => (PLAY.now ? N.wireOf(PLAY.now, true) : null);
const V = new THREE.Vector3(), V2 = new THREE.Vector3();

const ui = { top: null, say: null, key: "" };
function show(on) {
    document.body.classList.toggle("pp-play", on); if (!on) { if (ui.top) { ui.top.remove(); ui.say.remove(); ui.top = null; } return; }
    if (ui.top) return; ui.key = ""; ui.top = document.createElement("div"); ui.top.id = "ppTop"; ui.top.innerHTML = `<div class="sc"><u></u><i></i><b>0</b><span>:</span><b>0</b><i></i><u></u></div><div class="how gone"></div>`; ui.say = document.createElement("div"); ui.say.id = "ppSay"; document.body.append(ui.top, ui.say);
}
function board(a, b, na, nb, serve) {
    const k = [a, b, na, nb, serve].join("|"); if (!ui.top || k === ui.key) return; ui.key = k; const [u0, i0, b0, , b1, i1, u1] = ui.top.firstChild.children;
    for (const [e, v] of [[b0, a], [b1, b]]) if (e.textContent !== String(v)) { e.textContent = v; e.classList.remove("up"); void e.offsetWidth; if (v) e.classList.add("up"); }
    i0.textContent = na; i1.textContent = nb; u0.classList.toggle("on", serve === 0); u1.classList.toggle("on", serve === 1);
}
const word = (t, c = "#FFF8EE") => { if (!ui.say) return; ui.say.textContent = t; ui.say.style.color = c; ui.say.classList.remove("go"); void ui.say.offsetWidth; ui.say.classList.add("go"); };
const how = t => { if (!ui.top) return; const e = ui.top.lastChild; if (t) e.innerHTML = t; e.classList.toggle("gone", !t); };

export class Table {
    constructor(rt, B, S) {
        this.rt = rt; this.B = B; this.S = S; this.t = 0; this.at = rt.t; this.M = null; this.side = -1; this.vs = ""; this.mid = 0; this.plan = null; this.wait = 0; this.sw = [9, 9]; this.x = [0, 0]; this.seen = null; this.fed = null; this.over = null;
        const own = rt.own.bind(rt);
        this.ball = new THREE.Mesh(own(new THREE.SphereGeometry(0.028, 12, 8)), own(new THREE.MeshBasicMaterial({ color: "#FF9F1C", toneMapped: false })));
        this.shade = new THREE.Mesh(own(new THREE.CircleGeometry(0.036, 14)), own(new THREE.MeshBasicMaterial({ color: "#0B1622", transparent: true, opacity: 0.45, depthWrite: false }))); this.shade.rotation.x = -Math.PI / 2;
        this.ring = new THREE.Mesh(own(new THREE.RingGeometry(0.86, 1, 36)), own(new THREE.MeshBasicMaterial({ color: "#FFFFFF", transparent: true, opacity: 0.9, depthWrite: false, depthTest: false, toneMapped: false }))); this.ring.renderOrder = 12;
        this.bats = [0, 1].map(k => { const g = new THREE.Group(), b = boxes(rt, "#8D6E63", [[0.028, 0.11, 0.024, 0, -0.11, 0]]), f = new THREE.Mesh(own(new THREE.CylinderGeometry(0.082, 0.082, 0.016, 18)), own(new THREE.MeshStandardMaterial({ color: k ? "#263238" : "#D81B60", roughness: 0.6 }))); f.rotation.x = Math.PI / 2; g.add(b, f); rt.add(g); return g; });
        for (const o of [this.ball, this.shade, this.ring]) { o.visible = false; rt.add(o); }
        rt.onGone(() => this.up(true)); this.rest();
    }
    /** Nobody plays: the paddles and the ball lie on the table. */
    rest() { this.bats.forEach((b, k) => { const w = this.B.w(k ? -0.42 : 0.42, k ? -0.85 : 0.85); b.position.set(w.x, TOP + 0.012, w.z); b.rotation.set(-Math.PI / 2, 0, this.B.ry + (k ? 2.4 : 0.6)); b.visible = true; }); const w = this.B.w(0.2, 0.9); this.ball.position.set(w.x, TOP + 0.028, w.z); this.ball.visible = true; this.shade.visible = this.ring.visible = false; const n = this.B.npc; if (n && n.pp) { n.pp = false; n.pose = {}; n.p.hand = null; n.p.idleOn = true; n.collide = true; const h = this.B.home; n.p.obj.position.set(h.x, 0, h.z); n.p.obj.rotation.y = this.B.ry; } }
    get f() { return this.B.F; }
    get me() { return PLAY.now === this; }
    /** ✋'s words. */
    label() { const h = N.at(this.B.D.id).find(q => q.side === 0 && !q.vs); if (h) return `🏓 Play ${N.nameOf(h.uid)}`; if (N.at(this.B.D.id).length || (this.fed && !this.me)) return "🏓 Wait for a turn"; return this.f ? `🏓 Play ${this.f.name.split(" ")[0]}` : "🏓 Play table tennis"; }

    // ── her game ──
    async play() {
        const rt = this.rt; if (PLAY.now || rt.mode || rt.disposed) return; const L = N.at(this.B.D.id), host = L.find(q => q.side === 0 && !q.vs);
        if (!host && (L.length || this.fed)) return rt.bubble("Next game's mine!", rt.lulu.obj, 2.2);
        PLAY.now = this; this.fed = null; this.side = host ? 1 : 0; this.vs = host ? host.uid : ""; this.mid = host ? -1 : 1 + ((Math.random() * 9e4) | 0); this.guest = !!host; const o = rt.lulu.obj, from = { x: o.position.x, z: o.position.z };
        this.start(0); if (this.f && !host) { const r = this.S.vs[this.B.foe], n = this.B.npc; rt.bubble(r && r[0] + r[1] ? this.f.again : pick(this.f.hi), n.p.obj, 3.2); }
        let off = null, fin = null; const H = () => window.innerHeight, small = () => Math.min(window.innerWidth, H());
        const fire = (x, y, vx, vy, t) => { const v = Math.hypot(vx, vy) / small(), a = clamp(Math.atan2(vx, Math.max(1e-3, Math.abs(vy))) / 0.75, -1, 1); this.swing({ aim: a, power: vy > 0 ? 0.04 : clamp(0.2 + (v - 0.9) / 6, 0.2, 1) }, t); };
        const cols = rt.cols.filter(c => c.id === "pp_" + this.B.D.id);
        await rt.runMode({
            up: "STEP AWAY", finger: true,
            start: () => {
                show(true); rt.vel.set(0, 0, 0); rt.faceTo = null; rt.luluPose = {}; for (const c of cols) c.on = false;
                off = bindPointer({ active: () => PLAY.now === this,
                    down: e => { fin = { x: e.clientX, y: e.clientY, t: this.t, L: [[e.clientX, e.clientY, performance.now()]], done: false }; },
                    move: e => { if (!fin || fin.done) return; const n = performance.now(); fin.L.push([e.clientX, e.clientY, n]); while (fin.L.length > 2 && n - fin.L[0][2] > 90) fin.L.shift(); const a = fin.L[0], d = Math.hypot(e.clientX - fin.x, e.clientY - fin.y); if (d < Math.max(18, small() * 0.05)) return; const dt = Math.max(8, n - a[2]) / 1000; fin.done = true; fire(e.clientX, e.clientY, (e.clientX - a[0]) / dt, (e.clientY - a[1]) / dt, this.t); },
                    up: () => { if (fin && !fin.done) this.swing({ aim: clamp((fin.x / window.innerWidth - 0.5) * 2.4, -1, 1), power: 0.36 }, fin.t); fin = null; } });
                rt.fadePeople(0, true); rt.clearFades();          // (whoever the walking camera had made see-through is solid again)
                rt.camFn = (r, dt, snap) => this.camera(r, dt, snap);
            },
            update: (r, dt, P) => {
                if (r.disposed || ctx.dialogOpen || P.back) return true;
                if (P.interact || P.confirm) { const y = input.moveY; this.swing({ aim: clamp(input.moveX * 1.15, -1, 1), power: y < -0.5 ? 1 : y > 0.5 ? 0.04 : 0.5 }, this.t); }
                this.hint(); return false;
            },
            stop: () => { if (off) off(); this.up(); if (rt.disposed) return; rt.camFn = null; for (const c of cols) c.on = true; o.position.x = from.x; o.position.z = from.z; rt.lulu.hand = null; rt.luluPose = {}; },
        });
    }
    /** She's done (or taken out of the room). */
    up(gone = false) { if (PLAY.now !== this) return; PLAY.now = null; show(false); this.M = null; this.side = -1; this.vs = ""; this.plan = null; this.over = null; N.publish(null); if (!gone) this.rest(); saveSoon(); }
    start(first) { this.M = new Match(first); this.wait = 1.1; this.plan = null; this.over = null; this.seen = null; this.serveT = 0; }
    /** Who is at side k: "me" | "mate" | "npc" */
    who(k) { return k === this.side ? "me" : this.vs ? "mate" : "npc"; }
    name(k) { const w = this.who(k); return w === "me" ? "YOU" : w === "mate" ? N.nameOf(this.vs) : this.f ? this.f.name.split(" ")[0] : ""; }
    hint() {
        if ((this.S.n | 0) > 0 || !this.M || this.M.score[0] + this.M.score[1] > 3) return how("");
        const mine = this.M.phase === "serve" && this.M.server === this.side, d = input.device;
        how(d === "touch" ? (mine ? "Swipe up to serve" : "Swipe at the ball when the ring closes. Tap: an easy one") : `${d === "gamepad" ? glyph("confirm") : "Space"} ${mine ? "to serve" : "when the ring closes"} · ${d === "gamepad" ? glyph("move") : "arrows"} aim, up smash, down drop`);
    }
    swing(o, t) {
        const M = this.M, k = this.side; if (!M || this.over && this.over.t < 1.6 || k < 0) return; this.pressed = this.t;
        if (this.over) { if (!this.vs || !this.guest) this.start(1 - this.over.won); return; }
        if (M.phase === "serve") { if (M.server !== k || this.wait > 0.35 || this.mid < 0) return; this.sw[k] = 0; M.serve(k, this.t, { aim: o.aim, power: clamp(o.power, 0.1, 0.9) }); this.fired(); return; }
        const r = M.swing(k, t, o); this.sw[k] = 0; if (!r) return; if (r.early) { this.whiff = this.t; tone(300, 0.08, "sine", 0.03, 200); return; } if (r.far) { word("Too far!"); return; }
        this.fired(); const late = Math.abs(r.err); if (o.power > 0.85 && late < 0.12) word("SMASH!", "#FFC83D"); else if (o.power < 0.12 && late < 0.12) word("Drop", "#8BE0FF"); else if (late > 0.13) word(r.err < 0 ? "Early" : "Late", "#FFB199"); if (input.device === "gamepad") rumble(0.1 + o.power * 0.5, 0.2, 60);
    }
    /** A ball has just left somebody's bat. */
    fired() {
        const M = this.M, S = M.shot, p = S.w[5] / 1000; this.sw[S.by] = 0; this.b = 0; tone(p < 0.42 ? 1050 : 820, 0.05, "triangle", 0.16, 500); tone(2300, 0.015, "square", 0.02);
        this.plan = M.to !== this.side && !this.vs && S.end === "in" ? think(M, M.to, this.f, Math.random) : null; if (this.me) N.publish(this);
        if (M.rally === 8 || (M.rally > 8 && M.rally % 6 === 0)) word(`Rally ${M.rally}!`, "#B6F5A2");
    }
    point(e) {
        const mine = e.point === this.side, W = e.why === "miss" ? (mine ? "Point!" : "Missed") : e.why === "net" ? "Net" : "Out"; word(W, mine ? "#B6F5A2" : "#FFB199"); this.wait = 1.5; this.serveT = 0; this.plan = null;
        if (mine) { tone(660, 0.09, "triangle", 0.07); tone(990, 0.14, "triangle", 0.07, 0, 0.08); } else tone(330, 0.16, "triangle", 0.06, 250);
        this.S.rally = Math.max(this.S.rally | 0, e.rally | 0); const n = this.B.npc;
        if (!this.vs && n && !e.over && Math.random() < 0.45) this.rt.bubble(pick(mine ? this.f.won : this.f.lost), n.p.obj, 2.2);
        if (!this.vs && n && !e.over) n.p.act(mine ? pick(["shrug", "sigh", "facepalm"]) : pick(["nod", "hop"]));
        if (e.over) {
            this.over = { won: e.point, t: 0 }; const w = e.point === this.side; this.S.n = (this.S.n | 0) + 1; word(w ? "You win!" : "Good game!", w ? "#FFC83D" : "#FFF8EE"); this.rt.lulu.act(w ? "hop" : "shrug");
            if (this.vs) { if (w) this.S.pals = (this.S.pals | 0) + 1; } else { const r = this.S.vs[this.B.foe] || (this.S.vs[this.B.foe] = [0, 0]); r[w ? 0 : 1]++; this.rt.wait(1.2).then(() => { if (this.rt.disposed || !n) return; n.p.act(w ? "clap" : "hop"); this.rt.bubble(w ? this.f.beat : this.f.beats, n.p.obj, 3.4); if (!w) this.rt.wait(3.8).then(() => { if (!this.rt.disposed) this.rt.bubble(this.f.hint, n.p.obj, 3.8); }); }); }
            if (w) this.rt.burst({ x: this.B.D.x, y: TOP + 0.5, z: this.B.D.z }); saveSoon(); emit("pingpong:over", { foe: this.vs ? null : this.B.foe, pal: this.vs || null, won: w, score: this.M.score.slice(), rally: this.S.rally });
        }
        if (this.me) N.publish(this);
    }

    // ── every frame (index.js), hers or somebody else's ──
    frame() {
        const rt = this.rt, dt = Math.min(0.1, Math.max(0, rt.t - this.at)); this.at = rt.t; if (!dt) return; this.t += dt * SLOW;
        if (!this.me) { const F = N.feed(this.B.D.id); if (F) this.watch(F); else if (this.fed) { this.fed = null; this.M = null; this.rest(); } if (!this.fed) return; } else { if (this.fed) this.fed = null; N.pair(this); this.rules(dt); }
        this.draw(dt);
    }
    rules(dt) {
        const M = this.M, t = this.t; this.wait -= dt; if (this.over) { this.over.t += dt; if (this.vs && !this.guest && this.over.t > 4.5) { this.mid++; this.start(1 - this.over.won); N.publish(this); } board(M.score[this.side], M.score[1 - this.side], "YOU", this.name(1 - this.side), -1); return; }
        if (M.phase === "serve" && this.wait <= 0 && !this.vs && M.server !== this.side) { M.serve(M.server, t, { aim: (Math.random() - 0.5) * 1.8, power: clamp(this.f.nerve + (Math.random() - 0.5) * 0.4, 0.1, 0.8) }); this.fired(); }
        const S = M.shot;
        if (S && this.plan && t >= this.plan.t && Math.abs(t - S.tc) <= WIN) { const r = M.swing(M.to, t, this.plan); this.plan = null; if (r && r.hit) this.fired(); }
        const e = M.step(t, this.vs ? 1 - this.side : -1); if (e) this.point(e);
        board(M.score[this.side], M.score[1 - this.side], "YOU", this.name(1 - this.side), M.phase === "serve" ? (M.server === this.side ? 0 : 1) : -1);
    }
    /** A game on another screen: its last ball, played here. F: { n, by, w, score } */
    watch(F) {
        if (!this.fed || !this.M || this.fed.key !== F.key) { this.M = new Match(F.first); this.fed = { key: F.key, n: F.n }; this.wait = 1; }
        const M = this.M; M.score = F.score.slice(); if (F.n > this.fed.n && F.w) { this.fed.n = F.n; M.fire(fromWire(F.by, this.t, F.w)); this.sw[F.by] = 0; this.b = 0; tone(900, 0.04, "triangle", 0.05 * clamp(1.3 - Math.hypot(this.rt.lulu.obj.position.x - this.B.D.x, this.rt.lulu.obj.position.z - this.B.D.z) / 9, 0, 1), 500); }
        if (M.shot && this.t > M.shot.tEnd + 0.4) { M.shot = null; M.phase = "serve"; } this.alone = !F.pair;
    }
    draw(dt) {
        const rt = this.rt, B = this.B, M = this.M, S = M && M.shot, t = this.t, q = this.q || (this.q = {}); const npcOn = this.me ? !this.vs : this.alone;
        // the ball. (against a friend it goes over a little slower on this screen than it flies: her answer is still on its way)
        let bt = t; if (S && this.vs && S.by === this.side) bt = S.t0 + (t - S.t0) * HOLD;
        if (S) { ballAt(S, bt, q); const w = B.w(q.x, q.z); this.ball.position.set(w.x, TOP + T.r + q.y, w.z); const over = Math.abs(q.x) < T.W && Math.abs(q.z) < T.L && q.y > -0.02; this.shade.position.set(w.x, over ? TOP + 0.006 : 0.012, w.z); this.shade.visible = true;
            // (each bounce is heard)
            let u = bt - S.t0, k = 0; for (const L of S.legs) { if (u <= L.d) break; u -= L.d; k++; } if (k > (this.b | 0)) { this.b = k; const L = S.legs[k]; if (L) { if (S.end === "net" && k === S.legs.length - 1) noise(0.08, 0.05, 700); else tone(q.y > -0.3 ? 1500 : 500, 0.03, "triangle", this.me ? 0.1 : 0.04, 900); } } }
        else if (M) { const s = M.server, z = s ? -(T.L + 0.22) : T.L + 0.22, h = Math.abs(Math.sin(t * 5)) * 0.16, w = B.w(this.x[s] - (s ? -1 : 1) * 0.12, z); this.ball.position.set(w.x, TOP + 0.2 + h, w.z); this.shade.visible = false; }
        const mine = this.me && S && S.by !== this.side && S.end === "in"; this.ring.visible = !!mine && t < S.tc + 0.1 && t > S.t0 + 0.08; this.ball.material.depthTest = !(this.me && mine); this.ball.renderOrder = mine ? 13 : 0;
        if (this.ring.visible) { const w = B.w(S.hit.x, S.hit.z), left = clamp((S.tc - t) / 0.75, 0, 1), r = 0.05 + left * 0.3; this.ring.position.set(w.x, TOP + T.r + S.hit.y, w.z); this.ring.scale.setScalar(r); this.ring.quaternion.copy(rt.set.camera.quaternion); this.ring.material.color.set(Math.abs(t - S.tc) < 0.09 ? "#7CDB8A" : left < 0.35 ? "#FFC83D" : "#FFFFFF"); this.ring.material.opacity = 0.35 + (1 - left) * 0.6; }
        // the two who play: their feet, their arm, the bat
        for (const k of [0, 1]) {
            const s = k ? -1 : 1, to = S && S.by !== k && S.end === "in" ? S : null, want = to ? to.hit.x : M && M.phase === "serve" ? 0 : this.x[k] * 0.5, was = this.x[k], d = want - was, go = Math.sign(d) * Math.min(Math.abs(d), dt * (to ? 2.6 : 1.5)); this.x[k] += go; this.sw[k] += dt;
            const w = this.me ? this.who(k) : k === 1 && npcOn ? "npc" : "mate", p = w === "me" ? rt.lulu : w === "npc" && B.npc ? B.npc.p : null, bat = this.bats[k], lean = to && to.short && t > to.tc - 0.3 ? 0.42 : 0.12;
            const bx = this.x[k] - s * 0.46, bz = s * (T.L + 0.56), at = B.w(bx, bz);
            // where the bat is: up beside her, out to where the ball will be, through it
            const near = to ? clamp(1 - (to.tc - t) / 0.4, 0, 1) : 0, sw = this.sw[k], hit = sw < 0.34 ? Math.sin(Math.min(1, sw / 0.34) * Math.PI) : 0, hx = to ? to.hit.x : this.x[k], hy = to ? to.hit.y : 0.16, hz = to ? to.hit.z + s * 0.05 : s * (T.L + 0.12);
            const px = this.x[k] + (hx - this.x[k]) * near + s * 0.1 * hit, py = 0.14 + (hy - 0.14) * near + 0.16 * hit, pz = s * (T.L + 0.2) + (hz - s * (T.L + 0.2)) * near - s * 0.26 * hit, c = B.w(px, pz);
            bat.visible = true; bat.position.lerp(V.set(c.x, TOP + py, c.z), Math.min(1, dt * 22)); bat.rotation.set(-0.25 - hit * 0.7, B.ry + (k ? Math.PI : 0) + (hit - near * 0.5) * 0.5, s * 0.5 - near * 0.4 * s);
            if (!p) continue; const o = p.obj; o.position.x += (at.x - o.position.x) * Math.min(1, dt * 14); o.position.z += (at.z - o.position.z) * Math.min(1, dt * 14); let a = B.ry + (k ? 0 : Math.PI) - o.rotation.y; o.rotation.y += Math.atan2(Math.sin(a), Math.cos(a)) * Math.min(1, dt * 12);
            p.hand = p.hand || {}; Object.assign(p.hand, { x: bat.position.x, y: bat.position.y - 0.13, z: bat.position.z, w: this.over ? 0 : 1, lean }); const v = Math.abs(go) / dt;
            if (w === "me") rt.luluPose = v > 0.35 ? { walk: v } : {}; else { B.npc.pp = true; B.npc.collide = false; p.idleOn = false; B.npc.pose = v > 0.35 ? { walk: v } : {}; }
        }
        // (a friend has the other end: he stands aside and watches)
        if (B.npc && !npcOn) { const w = B.w(1.35, -(T.L + 0.2)), o = B.npc.p.obj; o.position.x += (w.x - o.position.x) * Math.min(1, dt * 4); o.position.z += (w.z - o.position.z) * Math.min(1, dt * 4); B.npc.p.hand = null; B.npc.p.idleOn = true; B.npc.pp = true; B.npc.pose = {}; B.npc.p.lookAt(this.ball.position.x, this.ball.position.z, 0.6); o.rotation.y = B.ry - 0.9; }
    }
    camera(r, dt, snap) {
        const c = r.set.camera, k = this.side === 1 ? -1 : 1, tall = window.innerHeight > window.innerWidth, a = snap ? 1 : 1 - Math.exp(-dt * 4), fov = tall ? 74 : 49;
        if (Math.abs(c.fov - fov) > 0.05) { c.fov += (fov - c.fov) * a; c.updateProjectionMatrix(); }
        // (from over her racket shoulder: the table is the picture, her back is at its edge)
        const x = this.x[this.side < 0 ? 0 : this.side] * 0.2 + k * (tall ? 0.16 : 0.34), w = this.B.w(x, k * (T.L + (tall ? 2.0 : 1.72))), l = this.B.w(x * 0.35, -k * (tall ? 0.02 : 0.2)); V.set(w.x, tall ? 3.0 : 2.72, w.z);
        const b = r.bounds; if (b) { V.x = clamp(V.x, b.x0 - 0.2, b.x1 + 0.2); V.z = clamp(V.z, b.z0 - 0.2, b.z1 + 0.2); }
        c.position.lerp(V, a); r.camLook.lerp(V2.set(l.x, TOP + (tall ? 0 : 0.12), l.z), a); c.lookAt(r.camLook); return true;
    }
}
export { N as net, TO };
