// features/athome/fein.js — MRS. FEIN AND HER LUNCH (3.1 lunch.js, 3.2 switchboard.js): sits behind her desk, eats an egg salad sandwich as if somebody might take it away, headphones on.
//     await needFein();  const F = new Fein(own)     F.obj · F.at("eats" | "holds" | "offers" | "writes" | "whispers") · F.look(point | Object3D | null) · F.says = true while she's talking · F.update(dt)
//     F.hears(k): 1 the headphones are on her · 0 they aren't (F.phones: a pair of them, for somebody else) · F.plug: what's in her right hand · F.tip(v): where that is, in the world
import * as THREE from "three";
import * as PP from "../fivemin/people.js";
import { Bag } from "../fivemin/guests.js";
import { hand, REST } from "../fivemin/upstairs.js";
const V = THREE.Vector3, PI = Math.PI, { sin } = Math;
export const needFein = () => PP.ready("guest");
/** a pair of headphones: a band, two cups, a bit of wire for the mouth. Its middle is the middle of a head */
export function phones(own, r = 0.168, up = 1) { const b = new Bag(), band = new THREE.TorusGeometry(r, 0.011, 8, 26, PI); band.scale(1, up, 1.6); b.add(band, "#2A2320", 0, 0, 0); for (const s of [-1, 1]) b.cyl(0.042, 0.042, 0.034, "#2A2320", s * r, -0.004, 0, 0, 0, PI / 2, 18).cyl(0.034, 0.034, 0.040, "#7A2F2A", s * (r - 0.004), -0.004, 0, 0, 0, PI / 2, 16); b.rod([r, -0.02, 0.01], [r * 0.86, -0.085, 0.10], 0.0036, "#B08A3E", 6).ball(0.012, 0.012, 0.012, "#2A2320", r * 0.84, -0.088, 0.105, 8); const m = b.done("Phones"); own(m.geometry); return m; }
/** a plug on its cord */
export function plug(own) { const b = new Bag(); b.cyl(0.0105, 0.0135, 0.050, "#2A2320", 0, 0, 0.030, PI / 2, 0, 0, 12).cyl(0.0052, 0.0052, 0.030, "#D9B45A", 0, 0, 0.068, PI / 2, 0, 0, 10).ball(0.0060, 0.0060, 0.0060, "#D9B45A", 0, 0, 0.084, 8).cyl(0.0060, 0.0060, 0.03, "#B5483C", 0, 0, -0.008, PI / 2, 0, 0, 8); const m = b.done("Plug"); own(m.geometry); return m; }
export class Fein {
    constructor(own, { seat = 0.48 } = {}) {
        const p = this.p = PP.guest(5, { a: "#00897B", hair: "#212121" }).wear({ collar: true, pearls: true }), k = this.k = p.obj.scale.y, D = p.def.poses, me = this; p.looks(2); this.obj = p.obj; this.own = own; this.says = false; this.t = 0; this.props = [];
        const sat = { sit: true, hips: [0, (seat + 0.085) / k - p.at0.hips.y, 0], fL: [0.085, 0, 0.34, 0.14, 0], fR: [-0.085, 0, 0.31, -0.14, 0], spine: [0.04, 0, 0], chest: [0.05, 0, 0], neck: [0.02, 0, 0], head: [-0.04, 0, 0] };
        // (her left hand has the sandwich, and it's never far from her)
        const LUNCH = (s, y = 1.10) => hand(k, 1, [0.115 - 0.055 * s, y + 0.055 * s, 0.27 - 0.03 * s], [1, -0.7, -0.2], [-0.62, 0.42, 0.45], [-0.45, 0.25, -0.75], { g: 0.55, ix: 0.45, th: 0.7 }), bite = t => { const u = t % 5.4, e = u < 0.5 ? u / 0.5 : u < 0.95 ? 1 : 1 - (u - 0.95) / 0.6, q = Math.min(1, Math.max(0, e)); return q * q * (3 - 2 * q); }, mouth = (p.at0.head.y + sat.hips[1]) * k + 0.055;
        const eat = (S, q) => { const s = bite(me.t); S.L = LUNCH(s, mouth - 0.20); S.head[0] += 0.07 * s; if (s < 0.05 && me.t % 5.4 < 4) S.head[2] += 0.012 * sin(me.t * 11); };
        D.eats = { ...sat, R: REST(k, -1, 0.20, 0.80, 0.34), L: LUNCH(0, mouth - 0.20), live(S, t, q) { if (q === p) eat(S, q); } }; D.holds = { ...sat, chest: [0.0, 0.05, 0], R: REST(k, -1, 0.20, 0.80, 0.34), L: LUNCH(0.18, mouth - 0.20) };
        D.offers = { ...sat, chest: [0.07, 0.14, 0], R: hand(k, -1, [0.075, 1.05, 0.48], [1, -0.7, -0.2], [0.10, 0.35, 0.90], [0.85, 0.30, 0.20], { g: 0.75, ix: 0.7, th: 0.8 }), L: LUNCH(0.10, mouth - 0.20) };
        D.writes = { ...sat, spine: [0.10, 0, 0], chest: [0.13, 0, 0], head: [-0.30, 0, 0], R: hand(k, -1, [0.02, 0.86, 0.38], [1, -0.6, -0.4], [-0.30, -0.35, 0.90], [0.5, -0.8, 0.2], { g: 0.8, ix: 0.7, th: 0.8 }), L: REST(k, 1, 0.24, 0.80, 0.34), live(S, t, q) { if (q === p) S.head[1] += 0.03 * sin(me.t * 3); } }; D.whispers = { ...sat, hips: [0, sat.hips[1], 0.05], spine: [0.20, 0, 0], chest: [0.26, 0.10, 0], neck: [-0.06, 0, 0], head: [-0.34, 0, 0], R: REST(k, -1, 0.20, 0.80, 0.38), L: hand(k, 1, [0.13, 1.12, 0.34], [1, -0.5, -0.2], [-0.35, 0.90, 0.10], [-0.75, 0.05, -0.60], { g: 0.15, ix: 0.1, th: 0.3 }) };
        p.pose("eats", 0); this.name = "eats";
        // white bread, egg salad, and a bite out of it
        { const b = new Bag(), sh = new THREE.Shape(); sh.moveTo(-0.070, -0.045); sh.lineTo(0.070, -0.045); sh.lineTo(0.034, 0.030); sh.quadraticCurveTo(0.016, 0.018, 0.004, 0.036); sh.quadraticCurveTo(-0.010, 0.026, -0.020, 0.040); sh.lineTo(-0.070, -0.045); for (const [z, h, c] of [[0.012, 0.016, "#F3E3C2"], [-0.028, 0.016, "#F3E3C2"], [-0.013, 0.025, "#F2D564"]]) b.add(new THREE.ExtrudeGeometry(sh, { depth: h, bevelEnabled: false }), c, 0, 0, z); b.box(0.142, 0.004, 0.058, "#B9793F", 0, -0.047, 0); for (let i = 0; i < 8; i++) b.ball(0.008, 0.007, 0.008, i % 3 ? "#FBF6E6" : "#7FA84A", -0.05 + i * 0.015, -0.043 + 0.008 * (i % 2), (i % 2 ? 1 : -1) * 0.013, 5);
          const m = this.lunch = b.done("Sandwich"); own(m.geometry); p.obj.add(m); m.scale.setScalar(1 / k); this.props.push(() => { const q = p.world().propL; m.position.copy(q.p).add(_a.set(-0.030 / k, 0.028 / k, 0.012 / k)); m.rotation.set(-0.10, 0.10, 0.42); }); }
        // a paper napkin in her collar, a pencil in her hair
        { const b = new Bag(), c = p.at0.chest; b.box(0.13, 0.15, 0.004, "#FFF6E0", 0, -0.075, 0, 0.10).box(0.10, 0.006, 0.006, "#EAD9B4", 0, -0.004, 0.001); const m = b.done("Napkin"); own(m.geometry); p.B.chest.add(m); m.position.set(0, (p.at0.head.y - 0.045) - c.y, 0.128 - c.z); }
        { const h = p.B.head, c = p.at0.head, m = this.mine = phones(own, 0.178, 1.42); h.add(m); m.position.set(0, 0.115, -0.005); void c; }
        const w = this.plug = plug(own); p.obj.add(w); w.scale.setScalar(1.35 / k); w.visible = false; this.props.push(() => { const q = p.world().propR; w.position.copy(q.p); w.rotation.set(-1.05, 0.25, 0); });
    }
    at(n, s = 0.35) { if (n === this.name) return this; this.lunch.visible = !(n === "writes" || n === "whispers"); this.name = n; this.p.pose(n, s); this.plug.visible = n === "offers"; return this; }
    feel(m) { this.p.feel(m); return this; }
    look(o) { this.p.look(o); return this; }
    tip(v = new V()) { return this.plug.getWorldPosition(v); }
    hears(k) { this.mine.visible = !!k; return this; }
    update(dt) { this.t += dt; this.p.update(dt, this.says); this.obj.updateMatrixWorld(true); for (const f of this.props) f(); return this; }
    free() { this.obj.removeFromParent(); }
}
const _a = new V();
