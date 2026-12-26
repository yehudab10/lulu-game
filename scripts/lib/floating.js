// scripts/lib/floating.js — WHAT HANGS IN THE AIR: cut the still geometry of a scene into its connected pieces, draw their surfaces into small
// cells, join pieces whose cells touch, and list the ones that touch nothing (a bench without legs, flags without their rope, a brace beside its pole).
// Bounding boxes can't tell: a room's shell holds everything. People, sprites, glass and faded walls are left out; so is anything by the walls and
// up at the ceiling of a room (`room`), because the walls themselves may be faded for the camera.
//   const floating = require("../lib/floating.js");
//   await floating(t, { room: true, ignore: "Scratch" })                       → the room she is in: ["Name 1.6×0.05×0.5 at 1,0.47,2", …]
//   await floating(t, { room: true, below: 1 })                                → only what begins under 1 m: chairs, benches, tables
//   await floating(t, { at: [x, y, z], r: 8 })                                 → the world around a point (r metres each way)
const code = o => `(() => {
    const O = ${JSON.stringify(o)}, L = window.__lulu3d.ctx, rm = O.room ? window.__interiors.room : null, root = rm ? rm.set.scene : L.world.scene;
    const c0 = O.at || (() => { const p = rm.lulu.obj.position; return [p.x, 0, p.z]; })(), r = O.r || 13, H = O.cell || 0.06, y0 = c0[1] - 1, up = O.up || 6;
    const R = [c0[0] - r, y0, c0[2] - r, c0[0] + r, c0[1] + up, c0[2] + r], NX = Math.ceil(2 * r / H) + 2, NY = Math.ceil((up + 1) / H) + 2, ign = O.ignore ? new RegExp(O.ignore) : null;
    const piece = [], cell = new Map(), link = [];
    const skip = o => { for (let p = o; p; p = p.parent) if (!p.visible || p.isSkinnedMesh || (ign && ign.test(p.name || "")) || /npc|lulu|bubble|blob|shadow|cloud|bird/i.test(p.name || "")) return true; return false; };
    const fill = (a, b, c, id, d) => {
        for (let k = 0; k < 3; k++) if (Math.max(a[k], b[k], c[k]) < R[k] || Math.min(a[k], b[k], c[k]) > R[k + 3]) return;
        const l = [[a, b, c], [b, c, a], [c, a, b]].map(([p, q, s]) => ({ p, q, s, n: Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]) })).sort((u, v) => v.n - u.n)[0];
        if (l.n > H * 0.9 && d < 26) { const m = [0, 1, 2].map(k => (l.p[k] + l.q[k]) / 2); fill(l.p, m, l.s, id, d + 1); fill(m, l.q, l.s, id, d + 1); return; }
        const q = [0, 1, 2].map(k => (a[k] + b[k] + c[k]) / 3); for (let k = 0; k < 3; k++) if (q[k] < R[k] || q[k] > R[k + 3]) return;
        const key = Math.floor((q[0] - R[0]) / H) + NX * (Math.floor((q[1] - R[1]) / H) + NY * Math.floor((q[2] - R[2]) / H)), w = cell.get(key);
        piece[id].seen = true; if (w == null) cell.set(key, id); else if (w !== id) link.push(w, id);
    };
    root.updateMatrixWorld(true);
    root.traverse(o => {
        if (!o.isMesh || !o.geometry || !o.geometry.attributes.position || skip(o)) return;
        const mt = Array.isArray(o.material) ? o.material[0] : o.material; if (!mt || mt.visible === false || (mt.transparent && (mt.opacity < 0.35 || !mt.depthWrite))) return;
        const P = o.geometry.attributes.position, I = o.geometry.index, n = I ? I.count : P.count, ix = i => (I ? I.getX(i) : i), ids = new Map(), par = [], find = i => { while (par[i] !== i) i = par[i] = par[par[i]]; return i; };
        const vid = Array.from({ length: P.count }, (_, i) => { const k = [P.getX(i), P.getY(i), P.getZ(i)].map(v => Math.round(v * 500)).join(); let v = ids.get(k); if (v == null) { v = par.length; par.push(v); ids.set(k, v); } return v; });
        for (let i = 0; i < n; i += 3) { par[find(vid[ix(i + 1)])] = find(vid[ix(i)]); par[find(vid[ix(i + 2)])] = find(vid[ix(i)]); }
        for (let q = 0; q < (o.isInstancedMesh ? Math.min(600, o.count) : 1); q++) {
            const M = o.matrixWorld.clone(); if (o.isInstancedMesh) { const T = M.clone(); o.getMatrixAt(q, T); M.multiply(T); }
            const v = o.position.clone(), W = Array.from({ length: P.count }, (_, i) => { v.set(P.getX(i), P.getY(i), P.getZ(i)).applyMatrix4(M); return [v.x, v.y, v.z]; }), mine = new Map();
            for (let i = 0; i < n; i += 3) {
                const k = find(vid[ix(i)]); let id = mine.get(k); if (id == null) { id = piece.length; piece.push({ b: [1e9, 1e9, 1e9, -1e9, -1e9, -1e9], o, seen: false }); mine.set(k, id); }
                const T = [W[ix(i)], W[ix(i + 1)], W[ix(i + 2)]], b = piece[id].b; for (const p of T) for (let j = 0; j < 3; j++) { b[j] = Math.min(b[j], p[j]); b[j + 3] = Math.max(b[j + 3], p[j]); }
                fill(T[0], T[1], T[2], id, 0);
            }
        }
    });
    const par = piece.map((_, i) => i), find = i => { while (par[i] !== i) i = par[i] = par[par[i]]; return i; };
    for (let i = 0; i < link.length; i += 2) par[find(link[i])] = find(link[i + 1]);
    const q = O.gap || 2; for (const [k, id] of cell) for (let z = -q; z <= q; z++) for (let y = -q; y <= q; y++) for (let x = -q; x <= q; x++) { const w = cell.get(k + x + NX * (y + NY * z)); if (w != null && w !== id) par[find(w)] = find(id); }
    const all = new Map(); piece.forEach((p, i) => { if (!p.seen) return; const f = find(i), g = all.get(f); if (!g) all.set(f, { b: p.b.slice(), n: 1, o: p.o }); else { g.n++; for (let k = 0; k < 3; k++) { g.b[k] = Math.min(g.b[k], p.b[k]); g.b[k + 3] = Math.max(g.b[k + 3], p.b[k + 3]); } } });
    const L2 = [...all.values()].sort((a, b) => b.n - a.n), m = L2[0].b, name = o => { for (let p = o; p; p = p.parent) if (p.name) return p.name; return "?"; };
    return L2.slice(1).filter(({ b }) => b[1] > c0[1] + 0.12 && b[1] < c0[1] + (O.below || 99) && b[3] - b[0] + b[4] - b[1] + b[5] - b[2] > 0.3
        && (rm ? b[0] > m[0] + 0.7 && b[3] < m[3] - 0.7 && b[2] > m[2] + 0.7 && b[4] < m[4] - 0.6 : [0, 2].every(k => b[k] > R[k] + 1 && b[k + 3] < R[k + 3] - 1) && b[4] < R[4] - 1))
        .map(({ b, o }) => name(o) + " " + [0, 1, 2].map(k => (b[k + 3] - b[k]).toFixed(2)).join("×") + " at " + [0, 1, 2].map(k => ((b[k] + b[k + 3]) / 2).toFixed(2)).join());
})()`;
module.exports = (t, o = {}) => t.L(code(o));
