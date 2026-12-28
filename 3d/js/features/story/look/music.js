// HOW THE LEVI'IM PLAY (facts/people-on-the-mount.md, 3; the instruments: things/mount.things). They stand.
//   const m = play(levi, things, "kinnor" | "nevel" | "chalil" | "cymbal" | "trumpet", { tempo: 96 });  m.tempo = 120;  m.on = false (he holds it and listens);  m.hit() one stroke now, for whoever counts the music;  m.out()
import * as THREE from "three";
const v = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), TAU = Math.PI * 2, ease = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
export function play(a, things, kind = "kinnor", { tempo = 92, on = true } = {}) {
    const k = a.k, two = kind === "cymbal", X = [things.make(kind, a)], H = { L: v(), R: v() }, P = v(), q = new THREE.Quaternion(), q2 = new THREE.Quaternion(), e = new THREE.Euler(), S = { L: { grip: .4 }, R: { grip: .4 } }; if (two) X.push(things.make(kind, a)); for (const x of X) { x.scale.setScalar(k); a.obj.parent.add(x); }
    let b = a.s % 4, last = 0, w = 0, kick = 0; const hold = (s, el, f, p, o = {}) => a.arm(s, "own", { slow: .7, at: H[s], elbow: el, q: a.handTurn(s, f, p), ...o });
    const put = (m, x, y, z, rx = 0, ry = 0, rz = 0) => { a.obj.updateMatrixWorld(); m.position.copy(a.obj.localToWorld(P.set(x * k, y * k, z * k))); a.obj.getWorldQuaternion(q); m.quaternion.copy(q).multiply(q2.setFromEuler(e.set(rx, ry, rz, "YXZ"))); };
    const lyre = kind === "nevel" ? { y: 1.030, z: .250, dx: .150, big: 1 } : { y: 1.085, z: .225, dx: .145, big: 0 };
    if (kind === "kinnor" || kind === "nevel") { hold("L", [.95, -.75, -.1], [-.30, .92, .20], [-.10, -.12, 1], { grip: .22, thumb: .1 }); hold("R", [-.9, -.8, -.15], [.88, .20, -.12], [.05, -.35, -1], { grip: .48, thumb: .75 }); a.lookAt = null; a.tilt = -.07; }
    else if (kind === "chalil") { hold("L", [.85, -.7, -.1], [-.55, .42, .40], [-.30, -.55, -.75], { grip: .5, thumb: .55 }); hold("R", [-.85, -.7, -.1], [.55, .42, .40], [.30, -.55, -.75], { grip: .5, thumb: .55 }); }
    else if (two) { hold("L", [.9, -.5, -.2], [.05, .35, .94], [-1, .05, .05], { grip: .75, thumb: .7 }); hold("R", [-.9, -.5, -.2], [-.05, .35, .94], [1, .05, .05], { grip: .75, thumb: .7 }); }
    else { hold("R", [-.8, -.6, .1], [.35, .55, .60], [.60, -.55, .1], { grip: .72, thumb: .75 }); hold("L", [.8, -.6, .1], [-.35, .55, .60], [-.60, -.55, .1], { grip: .72, thumb: .75 }); }
    const mouth = v(), dir = v(); const stop0 = a.onUpdate, me = { tempo, on, things: X, hit() { kick = 1; }, out() { me.dead = true; if (a.onUpdate === tick) a.onUpdate = stop0; X.forEach(x => x.removeFromParent()); a.arm("both", "hang"); a.tilt = 0; a.heave = 0; } };
    function tick(dt) {
        if (stop0) stop0.call(a, dt); if (me.dead) return; w += ((me.on ? 1 : 0) - w) * (1 - Math.exp(-dt * 3)); b += dt * me.tempo / 60 * (.25 + .75 * w); kick = Math.max(0, kick - dt * 3.2); const f = b % 1, i = Math.floor(b), acc = i % 4 === 0 ? 1 : .55; a.heave = -.006 * w * (1 - Math.cos(b * TAU)); last = i;
        if (kind === "kinnor" || kind === "nevel") {
            const n = .012 * Math.sin(b * TAU / 4) * w; put(X[0], lyre.dx, lyre.y, lyre.z + n, -.16, -.30, -.10 - .02 * Math.sin(b * TAU / 4) * w);
            /* the right hand strikes across the strings and comes back in the air; the left one lies behind them and lets some of them sound */ const st = f < .38 ? ease(f / .38) : 1 - ease((f - .38) / .62), up = f < .38 ? 0 : Math.sin((f - .38) / .62 * Math.PI), wide = (.035 + .075 * acc) * w + .10 * kick; H.R.set((lyre.dx - .075 - wide * .55 + wide * 1.5 * st) * k, (lyre.y - .015 + .05 * lyre.big + .03 * up * w) * k, (lyre.z + .125 + .055 * up * w + .03 * lyre.big) * k); H.L.set((lyre.dx + .055) * k, (lyre.y - .045 + .05 * lyre.big + .012 * Math.sin(b * TAU / 2)) * k, (lyre.z - .075) * k);
            const g = (o, m) => .16 + .20 * Math.max(0, Math.sin(b * TAU * m + o)) * w; a.arms.L.each = [g(0, 1), g(1.7, .5), g(3.1, 1), g(4.4, .5)]; if (lyre.big) { a.arms.R.each = [g(0, 1) + .25, g(1.4, 1) + .25, g(2.8, 1) + .25, .5]; }
        } else if (kind === "chalil") {
            const B = a.rig.B.head; B.localToWorld(mouth.set(0, -.004 * k, .108 * k)); a.obj.worldToLocal(mouth).divideScalar(k); const dn = .80 + .07 * Math.sin(b * TAU / 8) * w; put(X[0], mouth.x, mouth.y, mouth.z, -(Math.PI / 2 - dn), 0, 0); dir.set(0, -Math.sin(dn), Math.cos(dn)); for (const [s, g] of [["L", 1], ["R", -1]]) { const d = s === "L" ? .20 : .255; H[s].set((mouth.x + g * (d * .13 + .046)) * k, (mouth.y + dir.y * d - .066) * k, (mouth.z + dir.z * d - .052) * k); const h = (o, m) => .40 + .16 * (Math.sin(b * TAU * m + o + g) > .1 ? 1 : 0) * w; a.arms[s].each = [h(0, 1), h(1.9, .5), h(3.7, 1), h(5., .25)]; }
            a.lean = .02 + .03 * Math.sin(b * TAU / 8) * w;
        } else if (two) {
            const c = f < .16 ? 1 - ease(f / .16) : ease((f - .16) / .5) * (f > .78 ? 1 - .25 * ease((f - .78) / .22) : 1), open = .032 + (.10 + .10 * acc) * c * w + .06 * (1 - w), y = 1.15 + .05 * c * w; for (const [s, g] of [["L", 1], ["R", -1]]) { const ry = y + g * .035 * (1 - c) * w; H[s].set(g * (open + .055) * k, (ry - .028) * k, .245 * k); put(X[g > 0 ? 0 : 1], g * (open + .028), ry + .006, .33, 0, 0, g * Math.PI / 2 - g * .10 * c); }
        } else {
            const B = a.rig.B.head; B.localToWorld(mouth.set(0, -.004 * k, .110 * k)); a.obj.worldToLocal(mouth).divideScalar(k); const up = .10 + .10 * w; put(X[0], mouth.x, mouth.y, mouth.z, -up, 0, 0); H.R.set((mouth.x - .040) * k, (mouth.y + Math.sin(up) * .16 - .060) * k, (mouth.z + .125) * k); H.L.set((mouth.x + .040) * k, (mouth.y + Math.sin(up) * .30 - .060) * k, (mouth.z + .265) * k); a.lean = -.05 * w;
        }
    }
    a.onUpdate = tick; tick(0); return me;
}
