// features/space/moon/jar.js: 🫙 a message in a jar, up there: something shines half in the dust, she picks it up, turns the lid, and somebody she has never met says hello. And her own: an empty pickle jar by the tablecloth, a small thing, a few
// words she types herself, the lid on, and she carries it to wherever somebody might look.
//  Called by there.js through its `more` (all.js puts this there): start · step · words · stop · clear. Whose jar it is and what may be written is the relay's business (jar-net.js, server/moonjars.mjs); without it (its switch is 0, no signal, no player
//  name) there are only the site people's own, one a trip (jar-site.js), and no empty jar stands there. What is hers is in the save the moment it is hers (jar-keep.js), so a page that goes away takes nothing with it.
import * as THREE from "three";
import { ctx, emit } from "../../../core/ctx.js";
import { rumble } from "../../../input.js";
import * as H from "../../../hud.js";
import { lulu, press, tall } from "../orbit/trip.js";
import * as Hum from "../after/sound.js";
import { calm } from "../orbit/lens.js";
import { SPOT } from "./moon-data.js";
import { jarSpot, nearest } from "./jar-data.js";
import { NOTE } from "./jar-names.js";
import { Glint, HIGH, Jar } from "./jar-look.js";
import * as K from "./jar-keep.js";
import * as N from "./jar-net.js";
import * as Paper from "./jar-paper.js";
import { JL, SHORTJ, SITE_JARS } from "./jar-site.js";
import { keep } from "./ways.js";
import { rules, tools as U } from "./there.js";

const V3 = THREE.Vector3, _a = new V3(), _b = new V3(), clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), mix = (a, b, k) => a + (b - a) * k, sm = u => { u = clamp(u); return u * u * (3 - 2 * u); }, wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), near = (dt, k) => 1 - Math.exp(-dt * k), D = K.D, one = l => (Array.isArray(l) ? l[Math.floor(Math.random() * l.length)] : l);
const T = U.T, DEG = Math.PI / 180, P0 = SPOT.picnic, EY = [Math.sin(128 * DEG), Math.cos(128 * DEG)], SD = [Math.sin(38 * DEG), Math.cos(38 * DEG)];
/** Where the empty one stands: beside the tablecloth, on the side nobody sits */
export const STAND = { x: P0.x + SD[0] * 1.95 + EY[0] * 0.35, z: P0.z + SD[1] * 1.95 + EY[1] * 0.35 };
/** What stands there now. there = { i | s, x, z, jar, open } the one to be found · own = the one of hers (empty, or filled) · out = hers from other times, still waiting · J.net = what the relay said: { mine, shut } | null */
export const J = { r: null, G: null, there: null, own: null, out: [], glint: null, net: null, asked: 0, t: 0, arm: false, seen: false, say: 0 };
Object.assign(U.MAKE, { jar0: G => new Jar(G), jar1: G => new Jar(G), jarglint: G => new Glint(G) }); Object.assign(U.SHORT, SHORTJ);

const get = k => { const x = U.made(J.G, k); if (!x.g.parent) J.G.obj.add(x.g); return x; };
const box = () => { const s = SITE_JARS.filter(q => !D().seen.includes(q.s)); return s.length ? s[0] : null; };
const clear1 = (x, z) => { const G = J.G; for (const b of G.near(x, z, 1.4, [])) if (Math.hypot(x - b.x, z - b.z) < b.r + 0.32) return false; return Math.max(...[0, 1, 2, 3].map(i => Math.abs(G.h(x + Math.sin(i * 1.57) * 0.3, z + Math.cos(i * 1.57) * 0.3) - G.h(x, z)))) < 0.13; };
/** May she put one down here? */
export const may = (x, z) => jarSpot(x, z) && clear1(x, z) && ![J.there, ...J.out.map(j => j.g.position)].some(q => q && Math.hypot(q.x - x, q.z - z) < 1.2) && (() => { try { return rules.free(x, z); } catch (e) { return true; } })();
/** Down in the dust: `deep` metres of it are under, and it leans */
function stand(j, x, z, deep = 0.15, yaw = 0.7) { const g = j.g; g.visible = true; g.position.set(x, J.G.h(x, z) - deep, z); g.rotation.set(deep > 0.05 ? 0.16 : 0, yaw, deep > 0.05 ? 0.20 : 0, "YXZ"); J.G.obj.add(g); J.G.cast(g, "still"); J.G.changed(); }
function lay(q) { if (J.there || !J.G || !J.r) return; const p = nearest(q.x, q.z, clear1); if (!p) return; const j = get("jar0"); j.set({ th: -1, note: 1, lid: 1, dust: 1 }); J.there = Object.assign({ jar: j }, q, p); stand(j, p.x, p.z); }
/** One of the site's: when there is nobody else's */
function site() { const s = !U.did("jar") && box(); if (s) lay({ i: 0, s: s.s, x: s.at[0], z: s.at[1] }); }
async function ask() {
    if (!N.online() || !N.named()) { J.net = null; site(); return; } const r = J.r; if (D().rep.length) K.sendReports().catch(() => {}); const q = await N.look(); if (J.r !== r) return; J.net = q ? { mine: q.mine, shut: q.shut } : null; if (q) { D().out = q.mine ? D().out.slice(-q.mine) : []; K.save(); if (q.news.length) K.tell(q.news).catch(() => {}); } if (q && q.jar) lay({ i: q.jar.i, s: 0, x: q.jar.x, z: q.jar.z }); else site(); outside();
}
/** Hers that nobody has found yet */
function outside() { for (const j of J.out) j.dispose(); J.out = []; if (!J.net) return; for (const q of D().out) { if (J.there && Math.hypot(q.x - J.there.x, q.z - J.there.z) < 1) continue; const j = new Jar(J.G); j.set({ th: -1, note: 1, lid: 1 }); stand(j, q.x, q.z, 0.05, q.x); j.id = q.i; J.out.push(j); } }

export function start(r) {
    clear(); J.r = r; J.G = r.moon.G; J.t = J.say = 0; J.net = null; J.asked = 0; J.arm = !!D().hand && U.did("jararm"); J.glint = get("jarglint"); J.glint.g.visible = false; J.seen = U.did("jar");
}
export function stop(r) { if (J.r !== r) return; if (D().hand && J.arm) lulu(r, JL.home, 3); if (J.own && J.arm) J.own.g.visible = false; J.arm = false; }
export function clear() { for (const j of [J.there && J.there.jar, J.own, J.glint, ...J.out]) if (j) j.dispose(); J.there = J.own = J.glint = J.net = J.r = J.G = null; J.out = []; J.arm = false; }

/** The one by the tablecloth: there from when lunch lies there, if she can leave one at all; hers, closed, if she has one from before */
function own() {
    const r = J.r, want = T.cloth && !T.act && (!!D().hand || N.online()) && !(T.box && T.box.held); if (!want || J.own) return; const j = J.own = get("jar1"), h = D().hand; j.set(h ? { th: h.th, note: h.t ? 1 : 0, lid: 1 } : { th: -1, note: 0, lid: 0 }); if (!J.arm) stand(j, STAND.x, STAND.z, 0, 0.9); else J.G.cast(j.g, "live"); void r;
}
/** In her left arm, against her: the other hand is free for a flag */
function carried() { const r = J.r, g = J.own.g, m = r.moon.me; if (!T.act) r.act.add = Object.assign(r.act.add || {}, { UpperArmL: [-0.62, 0.02], ForeArmL: [-1.15, -0.34] }); U.hand(r, _a, true); g.visible = true; g.position.copy(_a); const f = [Math.sin(m.yaw), Math.cos(m.yaw)]; g.position.x += f[0] * 0.10 - f[1] * 0.05; g.position.z += f[1] * 0.10 + f[0] * 0.05; g.position.y -= HIGH * 0.42; g.rotation.set(0.05, m.yaw, 0.04, "YXZ"); }

export function step(r, dt) {
    if (J.r !== r) return; J.t += dt; const m = r.moon.me, low = J.G.tier === "low"; if (!J.asked && J.t > 1.2) { J.asked = 1; J.next = 0; ask().catch(e => console.warn("[moon jars] look", e)); } own(); if (J.own && J.arm && !(T.act && T.act.jar)) carried();
    const q = J.there; if (q && !q.held) { const d = Math.hypot(q.x - m.x, q.z - m.z); q.jar.d = d; _a.set(q.x, q.jar.g.position.y + HIGH * 0.92, q.z); J.glint.step(dt, _a, d, ctx.camera, calm()); if (low && T.cloth && Math.hypot(P0.x - m.x, P0.z - m.z) < 6) J.glint.g.visible = false; /* (the laid table is the most a small phone draws up there) */ if (!q.told && d < 17 && !T.act && U.quiet() && !m.air) { q.told = 1; U.talk(["L", one(JL.see)]); } } else if (J.glint) J.glint.g.visible = false;
    if (J.own) J.own.d = J.arm || (T.act && T.act.jar) ? -1 : Math.hypot(STAND.x - m.x, STAND.z - m.z);
    // (hers from other times: the nearest is drawn, or two, the others are lids somewhere in the dust)
    if (J.out.length) { for (const j of J.out) j.d = Math.hypot(j.g.position.x - m.x, j.g.position.z - m.z); J.out.sort((a, b) => a.d - b.d); J.out.forEach((j, i) => { j.g.visible = i < (J.G.tier === "high" ? 2 : 1) && j.d < 40; }); }
    // (glass and label only on the nearest, two of them on HIGH: that's two draws each)
    let k = J.G.tier === "high" ? 2 : 1; if (q && q.held) k--; NEAR.length = 0; if (q && !q.held) NEAR.push(q.jar); if (J.own) NEAR.push(J.own); for (const j of J.out) if (j.g.visible) NEAR.push(j); NEAR.sort((a, b) => a.d - b.d); for (const j of NEAR) j.near(j.d < (low ? 5 : 16) && k-- > 0);
}
const NEAR = [];
/** One word at a time, as everything there */
export function words(r, d) {
    const q = J.there, m = r.moon.me; if (q && !q.held && d(q) < 1.45) return [JL.open, () => { T.act = new Open(r, q); }];
    if (J.own && !J.arm && d(STAND) < 1.35) { if (D().hand) return [JL.mineAgain, () => { J.arm = true; keep({ jararm: 1 }); J.G.cast(J.own.g, "live"); J.G.changed(); Hum.pop(0.03); }]; return [D().draft && D().draft.t ? JL.go : JL.take, () => begin(r)]; }
    if (J.arm && J.own && T.still > 0.45) return [JL.leave, () => { const x = m.x + Math.sin(m.yaw) * 0.5, z = m.z + Math.cos(m.yaw) * 0.5; if (!may(x, z)) { U.talk(["L", JL.spot]); return; } T.act = new Leave(r, x, z); }]; return null;
}
/** What stands in the way of leaving one is said by somebody, before she has written a word */
function begin(r) { const no = !N.named() ? JL.noname : !J.net ? JL.nonet : J.net.mine >= NOTE.waiting ? JL.full : null; if (no) { U.talk(["L", no]); if (no === JL.nonet) J.asked = J.t = 0; return; } T.act = new Fill(r); }

// ══ what they share: she turns to it, dips, has it in both hands ══
class Act {
    constructor(r, x, z, what) { this.r = r; this.jar = true; this.t = 0; this.x = x; this.z = z; U.free(r); const p = r.her.obj.position; let a = Math.atan2(x - p.x, z - p.z); this.yaw = a; this.at = { x: x - Math.sin(a) * 0.52, z: z - Math.cos(a) * 0.52 }; this.go0 = { x: p.x, z: p.z }; this.what = what; U.take(r, what, U.shot(r, a / DEG + 72, 2.7, 1.05, { x: mix(x, p.x, 0.4), z: mix(z, p.z, 0.4) }, 0.72, 46)); this.cam0 = r.moon.hold.cam; U.how(r, ""); }
    /** k 0…1: from where she stood to in front of it */
    come(dt, k) { const o = this.r.her.obj, p = o.position; k = sm(k); p.x = mix(this.go0.x, this.at.x, k); p.z = mix(this.go0.z, this.at.z, k); o.rotation.y += wrap(this.yaw - o.rotation.y) * near(dt, 8); }
    dip(k) { const p = this.r.her.obj.position; p.y = this.r.moon.G.h(p.x, p.z) - 0.10 * sm(k); }
    /** The jar between her hands */
    held(g, up = 0) { U.hands(this.r, _b); g.position.copy(_b); g.position.y += up - HIGH * 0.32; g.position.x += Math.sin(this.yaw) * 0.05; g.position.z += Math.cos(this.yaw) * 0.05; g.rotation.set(0, this.yaw + 0.75, 0); }
    /** What the camera looks at: her and the jar; on a tall screen, which is narrow, more of the jar */
    mid(k = tall() ? 0.42 : 0.15) { return { x: this.at.x + Math.sin(this.yaw) * k, z: this.at.z + Math.cos(this.yaw) * k }; }
    /** Nearer: her hands and what is in them */
    close(dist = 1.75, side = 38) { this.r.moon.hold.cam = U.shot(this.r, this.yaw / DEG + side, dist * (tall() ? 1.12 : 1), 1.42, this.mid(), 1.16, 40); }
    fin(l) { T.act = null; const r = this.r; r.act.add = {}; U.give(r); J.G.changed(); if (l) U.talk(["L", one(l)]); }
    off_() { if (Paper.up()) H.hideScreen(); }
    sheet(P) { Paper.step(P); }
}

// ══ 🫙 somebody's ══
class Open extends Act {
    constructor(r, q) { super(r, q.x, q.z, "reach"); this.q = q; this.p = "dip"; q.held = 1; this.p0 = q.jar.g.position.clone(); this.r0 = q.jar.g.rotation.clone(); this.turns = 0; this.lk = 0; J.G.cast(q.jar.g, "live"); q.jar.near(true); this.ask(); }
    /** What is in it (from here on it is nobody else's). The site's own needs nobody */
    ask() { const q = this.q; if (q.s) { const s = SITE_JARS.find(x => x.s === q.s); this.got = { th: s.th, t: s.t, u: s.u, i: 0, s: s.s }; this.fill(); return; } N.open(q.i).then(async a => { if (!a) { this.got = "no"; return; } if (a === "gone") { this.got = "gone"; return; } let t = a.t, wet = a.wet; if (t) try { const R = await import("./jar-rules.js"); if (R.noteWhy(t)) { t = ""; wet = true; } } catch (e) { t = ""; wet = true; } this.got = { i: q.i, s: 0, th: a.th, t, u: a.u, wet }; this.fill(); }).catch(() => { this.got = "no"; }); }
    fill() { const g = this.got; this.entry = K.book({ i: g.i, s: g.s, th: g.th, t: g.t, u: g.u }); keep({ jar: 1 }); this.set = 1; emit("space:moon", { step: "jar" }); }
    to(p) { this.p = p; this.t = 0; }
    step(dt, P) {
        const r = this.r, A = r.act, j = this.q.jar, g = j.g; this.t += dt; const quick = T.quick ? 4 : 1, t = this.t * quick;
        if (this.p === "dip") { this.come(dt, t / 0.7); A.set(t < 1.0 ? "moonDip" : "moonHold", 0.2, 20); this.dip(t < 1 ? t * 1.6 : 2.6 - t * 1.6); if (t > 0.75) { if (!this.up) { this.up = 1; J.G.dust(this.x, this.z, 0.3, null); Hum.touch(0.3); rumble(0.25, 0.2, 90); if (this.set) j.set({ th: this.got.th, note: 1, lid: 1 }); } this.held(g); const k = sm((t - 0.75) / 0.6); g.position.lerpVectors(this.p0, g.position, k); g.rotation.set(this.r0.x * (1 - k), mix(this.r0.y, this.r0.y + wrap(this.yaw + 0.75 - this.r0.y), k), this.r0.z * (1 - k), "YXZ"); } if (t > 1.7) { this.close(); U.talk(["L", one(JL.got)]); this.to("lid"); } }
        else if (this.p === "lid") {
            A.set("moonHold", 0.25, 14); this.held(g); if (this.got && this.set === 1) { this.set = 2; j.set({ th: this.got.th, note: this.got.t || this.got.wet ? 1 : 0, lid: 1 }); } if (this.got === "no" || this.got === "gone") { if (this.t > 0.8) { this.to("none"); return; } }
            const auto = T.bot != null && this.t > 0.5; if (this.turns < 3) press(r, JL.lid); if ((P.interact || auto) && this.t > 0.35 && this.turns < 3) { this.turns++; this.t = 0.2; this.tw = 1; Hum.turn(0.9 + this.turns * 0.15); rumble(0.3, 0.5, 80); if (this.turns === 1) U.talk(["L", JL.stuck]); } this.tw = mix(this.tw || 0, 0, near(dt, 5)); g.rotation.y += Math.sin((this.tw || 0) * 9) * 0.16 * (this.tw || 0); A.add = { ForeArmR: [-0.10 * (this.tw || 0), 0.3 * (this.tw || 0)] };
            if (this.turns >= 3 && this.got && this.set === 2) { press(r, ""); this.to("pop"); j.set({ th: -1, note: this.got.t || this.got.wet ? 1 : 0, lid: 0 }); j.top.visible = true; this.th = j.thing(this.got.th); Hum.pop(0.08); Hum.whoosh(0.03, 0.5); rumble(0.5, 0.4, 130); A.add = {}; r.moon.hold.cam = U.shot(r, this.yaw / DEG + 40, tall() ? 2.2 : 2.0, 1.55, this.mid(), 1.38, 44); }
        } else if (this.p === "pop") {      // the lid goes up and takes its time; the small thing follows it, and she catches that
            this.held(g); const k = t; j.top.position.set(0.04 * k + 0.05 * k * k, 0.545 + 0.62 * k - 0.10 * k * k, 0.02 * k); j.top.rotation.set(k * 0.9, k * 1.6, k * 0.7); const v = this.th, u = clamp((k - 0.35) / 2.1); v.visible = u > 0; v.position.set(-0.17 * sm(u), 0.06 + 1.42 * u - 0.86 * u * u, 0.17 * sm(u)); v.rotation.set(0.5 * Math.sin(k * 1.1), k * 1.1, 0.25 * Math.sin(k * 0.9)); A.look.x = mix(A.look.x, -0.35 * Math.sin(Math.min(1, k / 2.4) * Math.PI), near(dt, 5)); if (k > 2.6) { Hum.touch(0.2); this.to("read"); j.top.visible = false; this.paper(); }
        } else if (this.p === "read") { this.held(g); A.set("moonHold", 0.3, 14); this.th.position.set(-0.17, 0.62, 0.17); this.sheet(P); }
        else if (this.p === "none") { const no = this.got === "no"; if (this.t < dt * 1.5) U.talk(["L", no ? JL.nonet : JL.gone]); this.held(g); if (this.t * quick > 1.6) { if (no) { this.q.held = 0; stand(j, this.x, this.z); this.fin(); this.q.wait = 1; } else { this.leave(); this.fin(); } } }
        else if (this.p === "end") { A.set("moonHug", 0.3, 12); this.held(g, -0.02); if (this.t * quick > 1.3) { this.leave(); const mineToo = N.online() && !D().n; this.fin(JL.mine); if (mineToo) U.later(3.2, () => U.talk(["R", JL.tookR], ["L", one(JL.took)])); } }
    }
    paper() { const b = this.entry, w = this.got; this.r.moon.hold.card = true; const v = { th: b.th, t: b.t, by: K.signed(b), none: w.wet ? JL.wet : JL.bare, flag: !!b.i, report: () => { K.report(b.i).catch(() => {}); } }; Paper.read(v).then(() => { if (T.act !== this) return; if (this.r.moon.hold) this.r.moon.hold.card = false; this.r.moon.hold.cam = this.cam0; this.to("end"); }); }
    /** The jar is hers too (she doesn't throw one out): it's just gone from there */
    leave() { J.G.cast(this.q.jar.g, false); this.q.jar.dispose(); J.there = null; J.G.changed(); }
}

// ══ ✍️ hers ══
class Fill extends Act {
    constructor(r) { super(r, STAND.x, STAND.z, "reach"); this.p = "dip"; const g = J.own.g; this.p0 = g.position.clone(); J.G.cast(g, "live"); J.own.near(true); }
    to(p) { this.p = p; this.t = 0; }
    step(dt, P) {
        const r = this.r, A = r.act, j = J.own, g = j.g; this.t += dt; const quick = T.quick ? 4 : 1, t = this.t * quick;
        if (this.p === "dip") { this.come(dt, t / 0.7); A.set(t < 0.8 ? "moonDip" : "moonHold", 0.2, 20); this.dip(t < 0.8 ? t * 1.8 : 2.2 - t * 1.6); if (t > 0.6) { this.held(g); g.position.lerpVectors(this.p0, g.position, sm((t - 0.6) / 0.6)); if (!this.up) { this.up = 1; Hum.touch(0.2); U.talk(["L", D().draft && D().draft.t ? JL.back : one(JL.empty)]); } } if (t > 1.6) { this.close(1.9, 34); this.to("write"); this.paper(); } }
        else if (this.p === "write") { A.set("moonHold", 0.3, 14); this.held(g); this.sheet(P); }
        else if (this.p === "lid") { this.held(g); const k = clamp(t / 1.5), l = j.top; l.visible = !this.shut; l.position.set(0, 0.545 + 0.62 * (1 - k) * (1 - k * 0.3), 0); l.rotation.set(0.25 * (1 - k), k * 5, 0.12 * (1 - k)); if (k >= 1 && !this.shut) { this.shut = 1; l.visible = false; l.rotation.set(0, 0, 0); j.set({ th: this.th, note: this.note, lid: 1 }); Hum.buckle(0.8); rumble(0.4, 0.4, 100); this.tw = 1; } this.tw = mix(this.tw || 0, 0, near(dt, 4)); g.rotation.y += Math.sin((this.tw || 0) * 8) * 0.14 * (this.tw || 0); if (t > 2.5) { this.fin(JL.shutIn); J.arm = true; keep({ jararm: 1 }); } }
        else if (this.p === "down") { A.set("moonDip", 0.3, 16); this.dip(t * 1.6); this.held(g); const k = sm(t / 0.8); _a.set(STAND.x, J.G.h(STAND.x, STAND.z), STAND.z); g.position.lerp(_a, k); if (t > 0.9) { stand(j, STAND.x, STAND.z, 0, 0.9); this.fin(); } }
    }
    async paper() {
        const d = D().draft || { th: -1, t: "" }, hold = this.r.moon.hold; hold.card = true; const by = N.me(), rules = import("./jar-rules.js");
        const v = await Paper.write({ th: d.th, t: d.t, by, shut: J.net && J.net.shut ? JL.shut : "", say: J.why || "", keep: (th, t) => { D().draft = { th, t: [...t].slice(0, NOTE.max).join("") }; K.save(); }, check: async t => { const R = await rules; const w = R.noteWhy(t); return w ? R.say(w) : ""; } });
        J.why = ""; if (T.act !== this) return; hold.card = false; if (!v) { hold.cam = this.cam0; this.to("down"); return; } const R = await rules, t = v.t ? R.tidyNote(v.t) : ""; const k = Array.from(crypto.getRandomValues(new Uint8Array(12)), b => "abcdefghjkmnpqrstuvwxyz23456789"[b % 31]).join("");
        D().hand = { k, th: v.th, t }; D().draft = null; K.save(); this.th = v.th; this.note = t ? 1 : 0; J.own.set({ th: v.th, note: this.note, lid: 0 }); this.close(1.6, 38); this.to("lid"); Hum.pop(0.03);
    }
}
class Leave extends Act {
    constructor(r, x, z) { super(r, x, z, "reach"); this.j = J.own; J.arm = false; this.p = "down"; const h = D().hand; const w = Math.round(x * 2) / 2, v = Math.round(z * 2) / 2; this.ans = undefined; N.leave({ k: h.k, th: h.th, t: h.t, x: may(w, v) ? w : x, z: may(w, v) ? v : z }).then(a => { this.ans = a || { why: "net" }; }).catch(() => { this.ans = { why: "net" }; }); }
    to(p) { this.p = p; this.t = 0; }
    step(dt) {
        const r = this.r, A = r.act, j = this.j, g = j.g; this.t += dt; const quick = T.quick ? 4 : 1, t = this.t * quick;
        if (this.p === "down") { this.come(dt, t / 0.6); A.set(t < 0.4 ? "moonHold" : "moonDip", 0.25, 16); this.dip((t - 0.4) * 1.6); this.held(g); _a.set(this.x, J.G.h(this.x, this.z) - 0.05, this.z); const k = sm((t - 0.4) / 0.9); g.position.lerp(_a, k); g.rotation.z = 0.12 * k; if (k >= 1 && !this.d) { this.d = 1; J.G.dust(this.x, this.z, 0.25, null); Hum.touch(0.3); rumble(0.25, 0.3, 80); } if (t > 1.5 && this.ans !== undefined) { if (this.ans.ok) { const h = D(); h.out.push({ i: this.ans.i, x: this.x, z: this.z, at: Date.now() }); h.out = h.out.slice(-NOTE.waiting); h.hand = null; h.n++; K.save(); if (J.net) J.net.mine++; J.own = null; j.id = this.ans.i; J.out.push(j); stand(j, this.x, this.z, 0.05, this.yaw); keep({ jararm: 0, jarout: 1 }); emit("space:moon", { step: "jarleft" }); this.to("wave"); r.moon.hold.cam = U.shot(r, this.yaw / DEG + 60, 3.4, 1.2, this.at, 0.85, 46); } else this.to("back"); } else if (t > 9 && this.ans === undefined) this.ans = { why: "net" }; }
        else if (this.p === "wave") { A.set("moonHug", 0.3, 12); this.dip(1 - t * 1.5); A.add = { UpperArmR: [-1.5, -0.25], ForeArmR: [-0.6, 0.35 * Math.sin(t * 7)] }; if (t > 2.4) this.fin(JL.bye); }
        else if (this.p === "back") {      // it isn't up there after all: back in her arm, and why
            A.set("moonHold", 0.25, 16); this.dip(1 - t * 1.5); this.held(g); if (t > 1.2) { const w = this.ans.why, h = D(); if (w === "text" || w === "shut") { h.draft = { th: h.hand.th, t: h.hand.t }; h.hand = null; K.save(); import("./jar-rules.js").then(R => { J.why = w === "text" ? R.say(this.ans.w) : ""; }); if (w === "shut" && J.net) J.net.shut = true; J.G.cast(g, false); j.set({ th: -1, note: 0, lid: 0 }); stand(j, STAND.x, STAND.z, 0, 0.9); keep({ jararm: 0 }); this.fin(w === "text" ? JL.no : JL.shut); } else { J.arm = true; this.fin(w === "full" ? JL.full : w === "place" ? JL.spot : JL.nonet); } } }
    }
}
export const jarDebug = { J, K, N, Paper, Open, Fill, Leave, STAND, may, lay, box, ask, own };
