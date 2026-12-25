// 🎬 The game's own tests (scripts/tests3d/*.js) already know the way to every deep place: play one in the rig up to a named moment
// (the label of one of its own t.shot() calls), then the test stands still and the shot's camera takes over.
//   openOf(file)              → rig.open's options for that test
//   until(s, file, label)     → plays it; resolves when it asks for that picture (label: a string or a RegExp; n = the nth time)
//   node bytest.js <file> …   → a survey: every picture the test asks for, small, into <work>/survey/<file>-<label>.jpg
const path = require("path"), fs = require("fs"), { ROOT, open } = require("./rig.js"), DIR = path.join(ROOT, "scripts/tests3d");
const load = file => require(path.join(DIR, file + ".js"));
function openOf(file, more = {}) {
  const m = load(file), q = (m.query || "").replace(/&?enable=[^&]*/g, "").replace(/&?(shabbosDate|seasonDate|randomCalls)=[^&]*/g, ""), d = /shabbosDate=([\d-]+)T?([\d:]*)/.exec(m.query || "");
  return Object.assign({ query: q, save2: Object.assign({}, m.save2d), f: (m.save3d && m.save3d.f) || {}, len: 8 }, d ? { date: d[1], clock: d[2] || "15:00" } : {}, more);
}
function shim(s, onShot) {
  let last = Date.now(); const EV = +process.env.EVERY || 0, auto = async () => { if (EV && Date.now() - last > EV * 1000) { last = Date.now(); await onShot("auto"); last = Date.now(); } };      // (EVERY=6: a survey of a test that takes no pictures)
  const L = c => s.L(c), log = process.env.BYTEST_LOG ? console.log : () => 0, fr = n => s.rec ? (async () => { for (let i = 0; i < n; i++) await s.rec(); })() : s.frames(n), page = new Proxy(s.page, { get: (o, k) => k === "setViewportSize" ? async () => 0 : k === "screenshot" ? async a => { await onShot(path.basename((a && a.path) || "page").replace(/\.\w+$/, "")); return Buffer.alloc(0); } : typeof o[k] === "function" ? o[k].bind(o) : o[k] });
  const t = {
    page, L, errors: s.errors, check: (l, ok, d = "") => { log(ok ? " ✓" : " ✗", l, d); return ok; }, frames: async n => { if (s.rec) { for (let i = 0; i < (n | 0); i++) await s.rec(); return 0; } await auto(); return (n | 0) > 0 ? s.frames(n | 0) : 0; },
    async until(code, label, ms = 90000) { const max = Math.ceil(ms / 1000 * 30 / 3), t0 = Date.now(); for (let i = 0; i < max || Date.now() - t0 < 4000; i++) { if (await L(`(() => { try { return !!(${code}); } catch (e) { return false; } })()`).catch(() => false)) return true; await auto(); await (s.rec ? s.rec() : s.frames(3)); if (i % 10 === 9) await s.page.waitForTimeout(15); } log(" ✗ never:", label); return false; },
    game: c => L(`(() => { const L3 = window.__lulu3d, ctx = L3.ctx; return (${c}); })()`), async tap(i) { await L(`(__btn(${i}, 1), 1)`); await fr(2); await L(`(__btn(${i}, 0), 1)`); await fr(2); }, hold: (i, v = 1) => L(`(__btn(${i}, ${v}), 1)`), stick: (x, y = 0) => L(`(__pad.axes[0] = ${x}, __pad.axes[1] = ${y}, 1)`),
    async key(k) { await s.page.keyboard.press(k); await fr(2); }, titleItems: () => L(`__lulu3d.titleLabels ? __lulu3d.titleLabels().map(i => i.label) : []`), shot: onShot, boot: async () => true,
    async click(re) { const ok = await L(`(() => { const b = [...document.querySelectorAll("#screenCard button, #dialog button, #screenCard .nav")].find(b => ${re}.test(b.textContent)); if (b) b.click(); return !!b; })()`); await fr(2); return ok; },
  };
  return t;
}
async function until(s, file, label, { n = 1, env = {} } = {}) {
  Object.assign(process.env, env); if (!process.argv.includes("--shots")) process.argv.push("--shots"); const m = load(file); let seen = 0;
  await new Promise((ok, no) => { const t = shim(s, async l => { if (label instanceof RegExp ? label.test(l) : l === label) { if (++seen === n) { ok(); return new Promise(() => 0); } } }); m.run(t).then(() => no(new Error(`${file}: over before "${label}"`)), no); });
}
/** The test is over and the film is not: the game goes on by itself. */
const after = async s => { while (s.stepTest) await s.stepTest(); };
/** The test keeps its hands on the wheel while the camera runs: film from the first of its frames where the game says `when` (code), for as long as the film wants. */
async function driven(s, file, when, { env = {}, hold = false } = {}) {
  Object.assign(process.env, env); if (!process.argv.includes("--shots")) process.argv.push("--shots"); const m = load(file);
  await new Promise((ok, no) => {
    let on = false; s.next = null;      // (rig.film calls s.step() for every picture: it lets the test take exactly one more frame)
    s.rec = async () => { if (!on) { await s.frames(1); if (await s.g(`(() => { try { return !!(${when}); } catch (e) { return false; } })()`)) { on = true; if (hold) { s.rec = null; ok(); await new Promise(() => 0); } ok(); await new Promise(r => { s.go = r; }); } return; } await s.stepTest(); };
    m.run(shim(s, async () => 0)).then(() => on ? after(s) : no(new Error(`${file}: over before ${when}`)), e => on ? 0 : no(e));
  });
}
/** Plays up to a picture of the test's own, like until(), but there the test keeps its hands on the game: every frame the film takes is one the test asked for (lead = it waits that many first). */
async function on(s, file, label, { n = 1, env = {}, lead = 0 } = {}) {
  Object.assign(process.env, env); if (!process.argv.includes("--shots")) process.argv.push("--shots"); const m = load(file); let seen = 0, going = false;
  await new Promise((ok, no) => { m.run(shim(s, async l => { if (going || !(label instanceof RegExp ? label.test(l) : l === label) || ++seen !== n) return; going = true; s.rec = () => s.stepTest(); ok(); await new Promise(r => { s.go = r; }); for (let i = 0; i < lead; i++) await s.stepTest(); })).then(() => going ? after(s) : no(new Error(`${file}: over before "${label}"`)), e => going ? console.log("    (the test:", String(e.message).slice(0, 200) + ")") : no(e)); });
}
module.exports = { openOf, until, driven, on };
if (require.main === module) (async () => {
  const W = path.join(process.env.TRAILER_WORK || path.join(ROOT, ".trailer-work"), "survey"); fs.mkdirSync(W, { recursive: true });
  for (const file of process.argv.slice(2).filter(a => !a.startsWith("--"))) {
    if (!process.argv.includes("--shots")) process.argv.push("--shots"); let s, k = 0; const t0 = Date.now(), cap = (+process.env.CAP || 420) * 1000;
    try { s = await open(openOf(file, { w: 640, h: 360, quality: "medium", bloom: false })); const go = load(file).run(shim(s, async l => { const f = path.join(W, `${file}${process.env.AS || ""}-${String(k++).padStart(2, "0")}-${l}.jpg`); await s.L(`(window.__T && (__T.cam = null), __lulu3d.realFrame(), 1)`); await s.page.screenshot({ path: f, type: "jpeg", quality: 70 }); await s.L(`(__lulu3d.afterShot && __lulu3d.afterShot(), 1)`); })); go.catch(e => console.log(file, "threw", String(e.message).slice(0, 160))); await Promise.race([go.catch(() => 0), new Promise(r => setTimeout(r, cap))]); } catch (e) { console.log(file, "FAILED", String(e.message).slice(0, 200)); }
    console.log(file, k, "pictures", Math.round((Date.now() - t0) / 1000), "s"); if (s) await s.close().catch(() => 0);
  }
  process.exit(0);
})();
