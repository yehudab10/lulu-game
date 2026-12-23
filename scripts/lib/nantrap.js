// 🪤 WHO WRITES A BAD NUMBER (ci/polish-away). A traffic car whose place is NaN is taken away by traffic.js; this names the code that broke it.
// On for any test:  SMOKE3D_NANTRAP=1 SMOKE3D_ONLY=<files> node scripts/smoke3d.js   (runlocal.js hands the environment on: SMOKE3D_NANTRAP=1
// node scripts/runlocal.js <files>, then grep NANTRAP in its logs). Prints "NANTRAP" + the first bad writes with their stack; nothing = none.
// Watches every traffic car from the moment it's made (its arguments too), her car and her place on foot. Slows a test a little; never fails one.
const install = () => {
  const out = window.__nan = [];
  const where = () => new Error().stack.split("\n").slice(3, 10).map(s => s.trim().replace(/^at /, "").replace(/http\S*3d\/js\//, "")).join(" < ");
  const say = (what, more) => { if (out.length < 14) out.push(what + " · " + (window.__lulu3d && window.__lulu3d.state) + " · " + (more || "") + " · " + where()); };
  const watch = (o, name, keys) => {
    if (!o || o.__trap) return;
    Object.defineProperty(o, "__trap", { value: 1 });
    for (const k of keys) {
      let v = o[k];
      if (typeof v === "number" && !Number.isFinite(v)) say(name + "." + k + " bad when first seen");
      Object.defineProperty(o, k, { configurable: true, enumerable: true, get() { return v; }, set(w) {
        if (!Number.isFinite(w) && (v === undefined || Number.isFinite(v))) say(name + "." + k + " = " + w, "was " + v + (o.data ? " data " + Object.keys(o.data).join(",") : ""));
        v = w;
      } });
    }
  };
  const CAR = ["x", "z", "s", "d", "h", "speed", "vx", "vz", "spinV", "want", "dTarget"];
  setInterval(() => {
    const L3 = window.__lulu3d, c = L3 && L3.ctx; if (!c || !c.traffic) return;
    const T = c.traffic;
    if (!T.__trapped) {
      Object.defineProperty(T, "__trapped", { value: 1 });
      const add = T.add;
      T.add = function (kind, s, d, dir, speed, opts) {
        if (![s, d, dir, speed].every(Number.isFinite)) say("add(" + [kind, s, d, dir, speed].join(", ") + ")");
        const car = add.call(this, kind, s, d, dir, speed, opts);
        watch(car, "traffic:" + kind, CAR);
        return car;
      };
    }
    for (const q of T.cars) watch(q, "traffic:" + q.kind, CAR);
    if (c.car) { watch(c.car, "her car", ["s", "d", "h", "vx", "vz", "speed"].filter(k => { const p = Object.getOwnPropertyDescriptor(c.car, k); return p && "value" in p; })); watch(c.car.pos, "her car.pos", ["x", "z"]); }
    const F = c.foot && c.foot.debug && c.foot.debug.F;
    if (F) { watch(F.pos, "on foot pos", ["x", "z"]); watch(F.vel, "on foot vel", ["x", "z"]); }
  }, 30);
};
const pages = new Set();
module.exports = {
  on: !!process.env.SMOKE3D_NANTRAP,
  track(page) { page.addInitScript(install); page.on("console", m => { if (/a car without a place/.test(m.text())) console.log("NANTRAP taken away: " + m.text()); }); pages.add(page); return page; },
  async report() {
    for (const p of pages) { const n = p.isClosed() ? null : await p.evaluate(() => window.__nan || []).catch(() => null); for (const x of n || []) console.log("NANTRAP " + x); }
    pages.clear();
  },
};
