// Can she WALK to every ✋ of the room she is in? Flood fill from where she stands (the room's own colliders + people, her radius), then for each
// ✋ that is on: a spot within its reach she gets to, where it is the one offered. → [what's wrong] ([] = all of them). A test presses a ✋ by name
// and never notices a bench that shuts the way to it (a whole career behind a 42 cm gap, ci/bugs-town).
module.exports = t => t.L(`(() => {
  const R = window.__interiors.room, B = R.bounds, st = 0.1, rr = 0.32, p0 = R.lulu.obj.position, W = Math.floor((B.x1 - B.x0) / st) + 1, D = Math.floor((B.z1 - B.z0) / st) + 1;
  const cols = R.cols.filter(c => c.on), ppl = R.people.filter(q => q.collide), X = i => B.x0 + i * st, Z = j => B.z0 + j * st;
  const free = (x, z) => { for (const c of cols) { const cx = Math.max(c.x0, Math.min(c.x1, x)), cz = Math.max(c.z0, Math.min(c.z1, z)); if ((x - cx) ** 2 + (z - cz) ** 2 < (rr - 0.01) ** 2) return false; }
    for (const q of ppl) { const a = q.p.obj.position; if (Math.hypot(x - a.x, z - a.z) < rr + q.r - 0.02) return false; } return true; };
  const seen = new Uint8Array(W * D); let best = null, bd = 1e9; for (let i = 0; i < W; i++) for (let j = 0; j < D; j++) { const d = (X(i) - p0.x) ** 2 + (Z(j) - p0.z) ** 2; if (d < bd && free(X(i), Z(j))) { bd = d; best = [i, j]; } }
  if (!best) return ["nowhere to stand"]; const Q = [best]; seen[best[1] * W + best[0]] = 1;
  while (Q.length) { const [i, j] = Q.pop(); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const x = i + a, y = j + b; if (x < 0 || y < 0 || x >= W || y >= D || seen[y * W + x] || !free(X(x), Z(y))) continue; seen[y * W + x] = 1; Q.push([x, y]); } }
  const H = []; for (const h of R.hots) { let l = ""; try { if (h.enabled && !h.enabled(R)) continue; l = typeof h.label === "function" ? h.label(R) : h.label; } catch (e) { continue; } const w = h.track && R.byId[h.who], o = w && w.p.obj.position; H.push({ h, l, x: o ? o.x : h.x, z: o ? o.z : h.z }); }
  const out = []; for (const q of H) { if (!q.l) continue; let near = false, ok = false; const by = {};
    for (let i = 0; i < W && !ok; i++) for (let j = 0; j < D && !ok; j++) { if (!seen[j * W + i] || Math.hypot(q.x - X(i), q.z - Z(j)) > q.h.r) continue; near = true;
      for (let a = 0; a < 16 && !ok; a++) { const fx = Math.sin(a * Math.PI / 8), fz = Math.cos(a * Math.PI / 8); let b = null, bs = 1e9; for (const k of H) { const dx = k.x - X(i), dz = k.z - Z(j), d = Math.hypot(dx, dz); if (d > k.h.r) continue; const s = d - (d > 0.01 ? (dx * fx + dz * fz) / d : 1) - (k.h.who ? 0.3 : 0) - (k.h.pull || 0); if (s < bs) { bs = s; b = k; } } if (b === q) ok = true; else by[b.h.id] = 1; } }
    if (!ok) out.push(q.h.id + (near ? " always hidden by " + Object.keys(by).join(" + ") : " can't be walked to")); }
  return out; })()`);
