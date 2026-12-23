// 🔎 WHO STILL HOLDS IT? An object that should be gone and isn't: every way the heap reaches it, one line each (a heap snapshot, the
// shortest path from the page's root, that last step cut, again, until nothing holds it). leakstown.js prints this when it fails.
//   mark the object first — obj.name = "DEADTOWN" — and let nothing in the test hold it (no variable, no WeakRef just read).
//   const lines = await holders(t, "DEADTOWN");      // ["__lulu3d.ctx.artblock.jobT.root  <Object>", …]
module.exports = async function holders(t, mark, most = 12) {
  const out = [], cdp = await t.page.context().newCDPSession(t.page); await cdp.send("HeapProfiler.enable"); await cdp.send("HeapProfiler.collectGarbage");
  const chunks = []; cdp.on("HeapProfiler.addHeapSnapshotChunk", e => chunks.push(e.chunk)); await cdp.send("HeapProfiler.takeHeapSnapshot", { reportProgress: false });
  const h = JSON.parse(chunks.join("")), M = h.snapshot.meta, nf = M.node_fields.length, ef = M.edge_fields.length, N = h.nodes, E = h.edges, st = h.strings, et = M.edge_types[0], n = N.length / nf, first = new Uint32Array(n + 1);
  let e = 0; for (let i = 0; i < n; i++) { first[i] = e; e += N[i * nf + 4]; } first[n] = e;
  const type = k => et[E[k * ef]], named = k => ["element", "hidden"].includes(type(k)) ? "[" + E[k * ef + 1] + "]" : st[E[k * ef + 1]], to = k => E[k * ef + 2] / nf;
  const has = (x, nm) => { for (let k = first[x]; k < first[x + 1]; k++) if (type(k) === "property" && st[E[k * ef + 1]] === nm) return true; return false; };
  const si = st.indexOf(mark); let tgt = -1; for (let i = 0; i < n && tgt < 0; i++) for (let k = first[i]; k < first[i + 1]; k++) if (N[E[k * ef + 2] + 1] === si && type(k) === "property" && st[E[k * ef + 1]] === "name") { tgt = i; break; }
  const blocked = new Set();
  for (let r = 0; r < most && tgt >= 0; r++) { const par = new Int32Array(n).fill(-1), pe = new Int32Array(n).fill(-1), q = [0]; par[0] = 0;
    for (let a = 0; a < q.length; a++) { const i = q[a]; for (let k = first[i]; k < first[i + 1]; k++) { if (blocked.has(k) || type(k) === "weak" || type(k) === "shortcut") continue; const j = to(k); if (par[j] < 0) { par[j] = i; pe[j] = k; q.push(j); } } }
    if (par[tgt] < 0) { break; }
    const P = []; let x = tgt; while (x > 0) { P.unshift(x); x = par[x]; } const o = P.findIndex(y => has(y, "clusters") || has(y, "matrixWorld")), cut = o < 0 ? P.length - 1 : o;
    out.push(P.slice(0, cut + 3).map(y => named(pe[y])).join(".").replace(/^.*global_object\./, "") + "  <" + st[N[P[cut] * nf + 1]] + ">"); blocked.add(pe[P[cut]]); }
  return out;
};
