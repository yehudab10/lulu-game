// features/artblock — the town's own crowd, in the new bodies, while they're on the block. features/homes decides who's out, where they
// walk, who waves, talks or sits, exactly as today; this only steps in front of its figure pools (C.rigs[look]): a person inside the block
// is drawn by Folk, everybody else goes on to the old pool. Nothing in features/homes is changed.
import * as THREE from "three";
import { ctx } from "../../core/ctx.js";
import { C } from "../homes/crowd.js";
import { outfit } from "./people.js";
const LOOKS = { man: "man", woman: "woman", kid: "kid", bochur: "bochur" };
const hex = c => "#" + c.getHexString(), TALL = { man: 1, woman: 1, kid: 0.62, bochur: 1 };
/** folk: the block's Folk · inside(x, z in the world) → on the block? · base: world → the block's own frame (a Matrix4 inverse) */
export function takeCrowd(folk, inside, toFrame) {
    const mine = new Map(), undo = [], arm = new THREE.Matrix4(), inv = new THREE.Matrix4(), v = new THREE.Vector3(); let frame = 0, on = true, dt = 0.016;
    for (const [look, kind] of Object.entries(LOOKS)) {
        const rig = C.rigs[look]; if (!rig || rig.abWas) continue; const was = { add: rig.add, posePerson: rig.posePerson, pose: rig.pose, begin: rig.begin }; rig.abWas = was; const held = new Map();
        rig.begin = function () { held.clear(); return was.begin.call(this); };
        rig.add = function (owner, colors, far = false) {
            if (on && inside(owner.x == null ? 1e9 : owner.x, owner.z) && !owner.spin) {
                let m = mine.get(owner); if (!m) { const r = ((owner.id * 2654435761) >>> 0) % 9973 / 9973, o = outfit(kind, r, colors ? { top: hex(colors.top), bottom: hex(colors.bot), hair: hex(colors.hair) } : {}); o.seed = r; const s = folk.spawn(o); if (s) { m = { s, x: owner.x, z: owner.z, seen: frame, idle: ["idleA", "idleB", "idleFold"][Math.floor(r * 2.99)], walk: kind === "woman" ? "walkW" : kind === "kid" || r > 0.7 ? "walkY" : "walkM", text: r > 0.9 && kind === "man" }; mine.set(owner, m); } }
                if (m) { m.seen = frame; const i = 1000 + held.size; held.set(i, { m, owner, far }); return i; }
            }
            return was.add.call(this, owner, colors, far);
        };
        const go = function (i, root, a) {
            const h = held.get(i); if (!h) return null; const { m, owner: p } = h, s = m.s, e = root.elements; v.set(e[12], e[13], e[14]).applyMatrix4(toFrame); const moved = m.at ? Math.hypot(v.x - m.at.x, v.z - m.at.z) : 0; (m.at || (m.at = new THREE.Vector3())).copy(v); s.pos.copy(v); s.h = Math.atan2(e[8], e[10]) + toFrame.userYaw;
            const step = moved > 1.2 ? 0 : moved, sp = step / Math.max(dt, 1e-3); m.sp = (m.sp || 0) + (sp - (m.sp || 0)) * Math.min(1, dt * 8);
            const talking = p.talkT > 0 || p.chat || (p.chatT > 0 && Math.sin(s.t * 1.3) > -0.2), P = s.pose;
            if (p.sit) P.play(talking ? "sitTalk" : "sit", 0.4); else if (m.sp > 2.6) P.play("jog", 0.2); else if (m.sp > 0.12) P.play(p.type === "stroller" ? "walkM" : m.walk, 0.25); else P.play(p.chat || talking ? "talk" : m.idle, 0.45);
            P.over(p.waveT > 0 ? "wave" : p.pointT > 0 ? "insult" : m.sp > 0.12 && m.text ? "walkText" : null, 0.25); P.hands = p.type === "stroller" ? { L: [0.20, 0.95, 0.40], R: [-0.20, 0.95, 0.40] } : null;
            const L = ctx.foot && ctx.foot.active && ctx.foot.pos ? ctx.foot.pos : null; let y = 0; if (L && p.dist < 9) { const w = Math.atan2(L.x - e[12], L.z - e[14]) - Math.atan2(e[8], e[10]); const q = Math.atan2(Math.sin(w), Math.cos(w)); if (Math.abs(q) < 1.5) y = Math.max(-0.9, Math.min(0.9, q)); } P.lookT = y;
            s.tick(dt, step, { far: p.dist > 13, talk: talking, mood: p.waveT > 0 || p.hopT > 0 ? "laugh" : talking ? null : y ? "smile" : null });
            return s.boneMatrix("armR", arm);
        };
        rig.posePerson = function (i, root, a) { return i >= 1000 ? go(i, root, a) : was.posePerson.call(this, i, root, a); };
        rig.pose = function (i, part, root, q, d) { if (i < 1000) return was.pose.call(this, i, part, root, q, d); return part === "Body" ? go(i, root) : part === "Arm_R" ? arm : null; };
        undo.push(() => { Object.assign(rig, was); for (const k of ["add", "posePerson", "pose", "begin"]) if (Object.getPrototypeOf(rig)[k] === was[k]) delete rig[k]; delete rig.abWas; });
    }
    return {
        mine, get count() { return mine.size; },
        /** before the crowd's own tick next frame: who's gone lets go of their slot */
        frame(d) { dt = Math.min(0.1, d || 0.016); for (const [o, m] of mine) { m.s.visible = on && m.seen === frame; if (m.seen < frame - 40) { folk.drop(m.s); mine.delete(o); } } frame++; },
        set(v) { on = v; if (!v) for (const m of mine.values()) m.s.visible = false; },
        undo() { for (const f of undo) f(); mine.clear(); },
    };
}
