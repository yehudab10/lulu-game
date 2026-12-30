// features/fivemin/carry.js — SOMEBODY WHO HAS SOMETHING WITH THEM, wherever they are and whatever they do (season 2): a trumpet, a ladder. It goes from one place on them to the next by itself, from pose to pose.
//   class X extends carrying(Folk, { rest, mid }): x.takes(thing) (an Object3D; if it stands somewhere in the picture, it comes from there) · x.puts(parent, secs) (it stays where it is, and belongs to `parent`) · x.has: that thing, or null
//   A pose says where it is: `has: { on: a bone, at: [x, y, z] (as they stand in the file), u: where its +z points, v: where its +y points, by: which point of the thing is there }`, or `has: { hand: "R", u, v, by }`: in that hand's
//   socket, where +z is the thumb's side. A pose that says nothing: rest. mid: the point of the thing it turns about on the way
import * as THREE from "three";
const V = THREE.Vector3, Q = THREE.Quaternion, ease = k => (k = Math.min(1, Math.max(0, k)), k * k * (3 - 2 * k)), _x = new V(), _y = new V(), _z = new V(), _m = new THREE.Matrix4(), _q = new Q(), _p = new V();
/** the turn that takes +z to u and +y to v (or as near as it gets) */
export const facing = (out, u, v) => { _z.set(...u).normalize(); _y.set(...v); _y.addScaledVector(_z, -_y.dot(_z)).normalize(); _x.crossVectors(_y, _z); return out.setFromRotationMatrix(_m.makeBasis(_x, _y, _z)); };
/** where a point p of the thing is, in a pose's own metres, when it lies as `h` says: for the hands that hold it */
export const onIt = (h, p) => { facing(_q, h.u, h.v); _p.set(...(h.by || [0, 0, 0])).applyQuaternion(_q); return new V(...p).applyQuaternion(_q).sub(_p).add(_x.set(...h.at)).toArray(); };
export const carrying = (Base, { rest, mid = [0, 0, 0] }) => class extends Base {
    takes(o, secs = 0.6) {
        if (!o) { if (this.has) this.has.removeFromParent(); this.has = null; return this; } if (this.has && this.has !== o) this.has.removeFromParent(); const from = !!o.parent && secs > 0; if (from) { this.obj.updateWorldMatrix(true, false); this.obj.attach(o); } else this.obj.add(o);
        this.has = o; this.p0 = o.position.clone(); this.q0 = o.quaternion.clone(); this.way = from ? 0 : 1; this.time = secs; this.carry(0); return this;
    }
    puts(parent) { const o = this.has; this.has = null; if (o && parent) { this.obj.updateWorldMatrix(true, true); parent.attach(o); } else if (o) o.removeFromParent(); return o; }
    pose(name, secs = 0.45) { const was = this.cur && this.cur.name; super.pose(name, secs); if (this.has && was !== this.cur.name) { this.p0.copy(this.has.position); this.q0.copy(this.has.quaternion); this.way = secs > 0 ? 0 : 1; this.time = secs * 1.1; } return this; }
    carry(dt) {
        const o = this.has; if (!o || o.parent !== this.obj) return; const h = this.cur.has || (this.lies ? this.lies() : rest), w = this.world()[h.hand ? "prop" + h.hand : h.on], q = o.quaternion, p = o.position; facing(q, h.u, h.v); q.premultiply(w.q); if (h.hand) p.copy(w.p); else p.set(...h.at).sub(this.at0[h.on]).applyQuaternion(w.q).add(w.p); if (h.by) p.sub(_p.set(...h.by).applyQuaternion(q));
        if (this.way < 1) { this.way = Math.min(1, this.way + dt / this.time); const k = ease(this.way), a = new V(...mid).applyQuaternion(this.q0).add(this.p0), b = _p.set(...mid).applyQuaternion(q).add(p); a.lerp(b, k); q.copy(_q.copy(this.q0).slerp(q, k)); p.copy(a).sub(_p.set(...mid).applyQuaternion(q)); }
    }
    update(dt, o) { super.update(dt, o); if (this.has) this.carry(dt); }
};
