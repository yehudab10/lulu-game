// 🧹 THE LEAK PROBE — what does the graphics card still hold, and who still needs it? (scripts/tests3d/perf.js, leaks.js)
//
// three.js puts a "dispose" listener on a geometry / texture / material the moment it first uploads it, and only dispose()
// ever frees it: the listeners ARE the list of what the card holds. Each entry on that list is, at a snapshot (after a
// forced garbage collection), one of
//   scene   in the game's scene (or the room / set on screen) right now
//   kept    left the scene, kept on purpose and says so: `keep(x, "<cache's name>")` (3d/js/core/kept.js)
//   held    left the scene, some code still has it (a pool, the model library, a cache that doesn't say so)
//   lost    nobody has it any more and it was never disposed: nothing can ever free it. Always a leak.
//
//   const P = await leakProbe(t);            // after the title is up
//   const s = await P.snap();                // { geo|tex|mat: { all, scene, held, lost, kept: {name: n}, rows: [[n, "held|lost", where it was, who made it]…] } }
const INSTALL = stacks => `Promise.all([import("three"), import("./js/core/kept.js")]).then(([THREE, { keptAs }]) => { if (window.__leak) return true;
  const K = window.__leak = { up: new Map(), made: new WeakMap(), keptAs };
  const kindOf = x => x.isBufferGeometry ? "geo" : x.isTexture ? "tex" : x.isMaterial ? "mat" : null;
  // who made it: the game's own frames of the first call that filled it in
  const stack = () => { const l = Error.stackTraceLimit; Error.stackTraceLimit = 24; const s = new Error().stack; Error.stackTraceLimit = l;
    return s.split("\\n").filter(l => /\\/3d\\/js\\//.test(l)).slice(0, 5).map(l => l.replace(/^\\s*at /, "").replace(/https?:\\/\\/[^/]*\\/3d\\/js\\//, "").replace(/\\?[^:]*/, "")).join(" < "); };
  if (${!!stacks}) {
    const wrap = (P, f) => { const o = P[f]; P[f] = function () { if (!K.made.has(this)) K.made.set(this, stack()); return o.apply(this, arguments); }; };
    wrap(THREE.BufferGeometry.prototype, "setAttribute"); wrap(THREE.Material.prototype, "setValues"); wrap(THREE.Material.prototype, "copy"); wrap(THREE.Texture.prototype, "copy");
    const d = Object.getOwnPropertyDescriptor(THREE.Texture.prototype, "needsUpdate");
    Object.defineProperty(THREE.Texture.prototype, "needsUpdate", { configurable: true, get: d.get, set(v) { if (!K.made.has(this)) K.made.set(this, stack()); d.set.call(this, v); } });
  }
  const E = THREE.EventDispatcher.prototype, add = E.addEventListener, fire = E.dispatchEvent;
  E.addEventListener = function (type) { if (type === "dispose") { const k = kindOf(this); if (k && !K.up.has(this.uuid)) K.up.set(this.uuid, { k, ref: new WeakRef(this), made: K.made.get(this) || "", at: "" }); } return add.apply(this, arguments); };
  E.dispatchEvent = function (e) { if (e && e.type === "dispose" && this.uuid) K.up.delete(this.uuid); return fire.apply(this, arguments); };
  const size = x => { const im = x && x.image; return im && im.width ? " " + im.width + "×" + im.height : ""; };
  const bytes = x => { if (!x) return 0; if (x.isBufferGeometry) { let n = x.index ? x.index.array.byteLength : 0; for (const k in x.attributes) { const a = x.attributes[k]; n += (a.isInterleavedBufferAttribute ? a.data.array : a.array).byteLength; } return n; }
    if (x.isTexture) { const im = x.image || {}; return Math.round((im.width || 0) * (im.height || 0) * 4 * (x.generateMipmaps ? 1.33 : 1)); } return 0; };
  const place = o => { const p = []; for (let a = o; a && p.length < 4; a = a.parent) if (a.name) p.push(a.name); return p.reverse().join("/") || o.type; };
  K.walk = (root, live) => root.traverse(o => { const see = (x, more) => { if (!x || !x.uuid) return; live.add(x.uuid); const e = K.up.get(x.uuid); if (e && !e.at) e.at = place(o) + " · " + (x.name || x.type || "") + (more || ""); };
    if (o.geometry) see(o.geometry);
    for (const m of [].concat(o.material || [], o.customDepthMaterial || [])) { see(m, size(m.map)); for (const k in m) { const v = m[k]; if (v && v.isTexture) see(v, size(v)); } } });
  K.scan = () => { const live = new Set(), C = __lulu3d.ctx; K.walk(C.scene, live); if (C.view && C.view.scene) K.walk(C.view.scene, live); return live; };
  K.snap = () => { const live = K.scan(), out = {};
    for (const k of ["geo", "tex", "mat"]) out[k] = { all: 0, kb: 0, sceneKb: 0, scene: 0, held: 0, lost: 0, kept: {}, keptKb: {}, rows: {}, inScene: {} };
    for (const [u, e] of K.up) { const r = out[e.k], b = bytes(e.ref.deref()) / 1024; r.all++; r.kb += b; if (live.has(u)) { r.scene++; r.sceneKb += b; const sk = (e.at || "?").replace(/\\d{3,}/g, "#") + "|" + e.made; r.inScene[sk] = (r.inScene[sk] || 0) + 1; continue; }
      const x = e.ref.deref(), kept = x && K.keptAs(x); if (kept) { r.kept[kept] = (r.kept[kept] || 0) + 1; r.keptKb[kept] = Math.round((r.keptKb[kept] || 0) + b); continue; }
      const w = x ? "held" : "lost"; r[w]++; const key = [w, (e.at || "(never seen in the scene)").replace(/\\d{3,}/g, "#"), e.made].join("|"); const q = r.rows[key] || (r.rows[key] = [0, 0]); q[0]++; q[1] += b; }
    for (const k in out) out[k].rows = Object.entries(out[k].rows).map(([a, [n, kb]]) => [n, ...a.split("|"), Math.round(kb)]).sort((a, b) => b[0] - a[0]);
    return out; };
  setInterval(() => K.scan(), 700);
  return true; })`;

module.exports = async function leakProbe(t, { stacks = true } = {}) {
  await t.L(INSTALL(stacks));
  const cdp = await t.page.context().newCDPSession(t.page);
  await cdp.send("HeapProfiler.enable").catch(() => { });
  return {
    async snap() {
      await t.L(`(__leak.scan(), true)`);
      for (let i = 0; i < 3; i++) { await cdp.send("HeapProfiler.collectGarbage").catch(() => { }); await t.frames(2); }
      return t.L(`__leak.snap()`);
    },
    line: s => ["geo", "tex", "mat"].map(k => `${k} ${s[k].all}${k === "mat" ? "" : ` ${(s[k].kb / 1024).toFixed(1)} MB`} (scene ${s[k].scene}, held ${s[k].held}, lost ${s[k].lost}${Object.keys(s[k].kept).length ? ", kept " + JSON.stringify(s[k].kept) : ""})`).join(" · "),
  };
};
