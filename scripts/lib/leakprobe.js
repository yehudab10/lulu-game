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
  E.addEventListener = function (type) { if (type === "dispose") { const k = kindOf(this); if (k && !K.up.has(this.uuid)) K.up.set(this.uuid, { k, ref: new WeakRef(this), made: K.made.get(this) || "", at: "", is: k === "tex" ? " " + this.constructor.name + size(this) + (this.isRenderTargetTexture ? " target" : "") + " " + (this.name || "") + " " + (this.image && this.image.data ? this.image.data.constructor.name : "") : "" }); } return add.apply(this, arguments); };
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
    // (a townsperson who is in the game now shows ONE of their three levels of detail: the other two are theirs, not left behind)
    const theirs = new Set(), N = __lulu3d.ctx.lulu && __lulu3d.ctx.lulu.npc; if (N) for (const p of N.live) if (p.bake) for (const k of ["geo", "mid", "far"]) if (p.bake[k]) theirs.add(p.bake[k]);
    for (const k of ["geo", "tex", "mat"]) out[k] = { all: 0, kb: 0, sceneKb: 0, scene: 0, held: 0, lost: 0, kept: {}, keptKb: {}, rows: {}, inScene: {} };
    for (const [u, e] of K.up) { const r = out[e.k], b = bytes(e.ref.deref()) / 1024; r.all++; r.kb += b; if (live.has(u)) { r.scene++; r.sceneKb += b; const sk = (e.at || "?").replace(/\\d{3,}/g, "#") + "|" + e.made; r.inScene[sk] = (r.inScene[sk] || 0) + 1; continue; }
      const x = e.ref.deref(), kept = x && (theirs.has(x) ? "figures" : K.keptAs(x)); if (kept) { r.kept[kept] = (r.kept[kept] || 0) + 1; r.keptKb[kept] = Math.round((r.keptKb[kept] || 0) + b); continue; }
      const w = x ? "held" : "lost"; r[w]++; const key = [w, (e.at || "(never seen in the scene)" + e.is).replace(/\\d{3,}/g, "#"), e.made].join("|"); const q = r.rows[key] || (r.rows[key] = [0, 0]); q[0]++; q[1] += b; }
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

// ── what a cache may keep (3d/js/core/kept.js): geometries / textures by its name, and MB for the model library ──
// A ceiling here is the cache's own limit in the code, never "what it happened to be": a cache without one is a leak.
const CEILING = {
  people: 48,       // lulu/npc.js IDLE_MAX 16 baked figures × 3 levels of detail
  figures: 288,     // the levels of detail of people in the game right now: ≤ 96 of them (NPC.cap) × 3
  far: 80,          // lod.js FAR_IDLE 24 far copies nobody shows + one a car waiting in traffic's pools
  shadow: 128,      // lod.js 64 layouts × ≤ 2 sides
  seated: 900,      // core/lap.js 25 models in a skirt × 6 steps of a sit × ≤ 6 parts (the plain five-limb rig only; a few KB each)
  wheels: 60,       // core/onedraw.js › oneWheels: one a wheel of each model that drives by (≤ 2 a model)
  pieces: 180,      // interiors/pieces.js MOST 90 pieces × ≤ 2 meshes
  kits: 6,          // dealers/models.js one of each part
  feet: 3,          // core/feet.js one shape, one paint, one picture for everybody (LOW)
  ahead: 24,        // interiors/worldkit.js: one of each shader a feature wrote itself, so that it isn't built a second time (core/ahead.js › needs)
  nearcars: 6,      // town/nearcars.js two a town, as many towns as ever stood at once (≤ 3)
  billboards: 3, neon: 4, ads: 7,      // roadevents/roadside.js, journey/env.js, banter/billboards.js MAX_FACES
  shared: 40,       // a feature's one kit for good (its materials, its picture)
};
const MODELS_MB = 54;           // (every .glb of the game: 3d/assets)
/** Checks on one snapshot. `held`: how many geometries / textures may be out of the scene without a cache's name on them
 *  (one-off kits a feature made for itself: one each, however long she plays — the growth check is what proves that). */
module.exports.judge = (t, s, label, held = { geo: 60, tex: 60 }) => {
  for (const [k, word] of [["geo", "geometries"], ["tex", "textures"]]) {
    const S = s[k], rows = w => S.rows.filter(r => r[1] === w).slice(0, 8).map(r => `${r[0]}× ${r[2]} ← ${r[3].split(" < ").slice(0, 2).join(" < ")}`).join(" ;; ");
    t.check(`${label}: no ${word} lost (nobody has them, never disposed)`, S.lost === 0, S.lost ? `${S.lost}: ${rows("lost")}` : "0");
    t.check(`${label}: ≤ ${held[k]} ${word} out of the scene without a cache's name`, S.held <= held[k], S.held > held[k] ? `${S.held}: ${rows("held")}` : String(S.held));
    const over = Object.entries(S.kept).filter(([n, c]) => n === "models" ? S.keptKb[n] / 1024 > MODELS_MB : !(c <= CEILING[n]));
    t.check(`${label}: every cache of ${word} within its ceiling`, !over.length, JSON.stringify(over.length ? over : S.kept));
  }
};
/** From one snapshot to a much later one: nothing that isn't a named cache piles up. */
module.exports.flat = (t, a, b, label, more = { geo: 15, tex: 8 }) => {
  const seen = k => new Map(a[k].rows.map(r => [r.slice(1, 4).join("|"), r[0]]));
  for (const [k, word] of [["geo", "geometries"], ["tex", "textures"]]) {
    const A = a[k].held + a[k].lost, B = b[k].held + b[k].lost, S = seen(k);
    const grew = b[k].rows.map(r => [r[0] - (S.get(r.slice(1, 4).join("|")) || 0), r]).filter(e => e[0] > 0).sort((p, q) => q[0] - p[0]);
    t.check(`${label}: no more than ${more[k]} more ${word} left behind (${A} → ${B})`, B - A <= more[k], grew.slice(0, 8).map(([n, r]) => `+${n} ${r[2]} ← ${r[3].split(" < ").slice(0, 2).join(" < ")}`).join(" ;; "));
    // (one more of the SAME thing each time she comes back is a leak however small)
    const worst = grew.filter(([n]) => n > 4);
    t.check(`${label}: …and no single thing piles up`, !worst.length, worst.map(([n, r]) => `+${n} ${r[2]} ← ${r[3].split(" < ")[0]}`).join(" ;; "));
  }
};
