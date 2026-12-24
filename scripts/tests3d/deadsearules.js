// 🧂 The Dead Sea's maths, no picture (roadmap 111, ci/il-sea): the water always wins; six strangers and what they say; modest words.
const path = require("path");
module.exports = {
  name: "deadsearules", viewport: { width: 320, height: 240 }, query: "&enable=deadsea",
  async run(t) {
    const r = await t.L(`(async () => {
      const P = await import("./js/features/deadsea/physics.js"), D = await import("./js/features/deadsea/data.js"), E = __lulu3d.ctx.deadsea.debug, L = await import("./js/features/deadsea/layout.js"), out = {};
      const sim = (f, T = 9, set) => { const B = P.make(0, 0, 0); if (set) set(B); let mx = 0, ev = [], min = 9, up = 0; for (let i = 0; i < T * 60; i++) { const e = P.step(B, 1 / 60, f(i / 60, i, B) || {}); mx = Math.max(mx, Math.abs(B.roll)); if (B.tilt < 0.45) up++; for (const k in e) ev.push(k); } return { mx, ev, B, up: up / 60 }; }, lie = B => { B.tilt = 1.3; };
      let s = sim(() => ({}), 6); out.lift = { tilt: s.B.tilt, ok: Math.abs(s.B.tilt - D.FLOAT.lie) < 0.08 };
      let t0 = 0; { const B = P.make(0, 0, 0); B.vt = 2.6; while (B.tilt < 1 && t0 < 3) { P.step(B, 1 / 60); t0 += 1 / 60; } } out.fast = t0;
      s = sim((t, i) => ({ roll: i === 60 ? 1 : 0 }), 9, lie); out.one = { mx: s.mx, wet: s.ev.includes("wet"), close: s.ev.includes("close") };
      s = sim((t, i) => ({ roll: i === 60 || i === 80 ? 1 : 0 }), 9, lie); out.two = { wet: s.ev.includes("wet") };
      s = sim((t, i) => ({ stand: i === 60 }), 9, lie); out.stand = { up: s.up, wet: s.ev.includes("wet"), back: s.B.tilt };
      s = sim((t, i) => ({ stand: [60, 140, 220].includes(i) }), 9, lie); out.stand3 = { wet: s.ev.includes("wet"), up: s.up };
      s = sim(() => ({ az: 1, fast: true }), 30, lie); out.paddle = { v: Math.hypot(s.B.vx, s.B.vz), wet: s.ev.includes("wet") };
      s = sim((t) => ({ ax: Math.sin(t * 2), az: Math.cos(t * 1.3) }), 60, lie); out.long = { fin: [s.B.x, s.B.z, s.B.roll, s.B.tilt].every(Number.isFinite), wet: s.ev.includes("wet") };
      const A = P.make(0, 0, 0), B = P.make(1, 0, 0); A.vx = 1.2; const v = P.bump(A, B, 1.25); out.bump = { v, b: B.vx, a: A.vx };
      // the voices
      const S = L.SHOWER; out.way = [E.way(S.x, S.z - 10, 0), E.way(S.x, S.z - 10, Math.PI), E.way(S.x - 10, S.z, 0), E.way(S.x + 10, S.z, 0)];
      const V = id => D.VOICES.find(q => q.id === id); out.true = ["left", "right", "on", "back"].every(w => E.call(V("bubby"), w).side === w); out.mirror = E.call(V("guard"), "left").side + E.call(V("guard"), "right").side + E.call(V("guard"), "on").side; out.voices = D.VOICES.length;
      const words = JSON.stringify(D) + JSON.stringify(await import("./js/features/town/towns/deadsea-lines.js").then(m => m.default || Object.assign({}, m))); out.words = (words.match(/chocolate|brown|black|border|jordan|syria|egypt|army|bikini|naked|bet /gi) || []);
      out.clues = D.CLUES.every(c => c.o.length === 3 && c.a >= 0 && c.a < 3); out.voids = D.FLOATERS.every(f => f.day.length >= 5);
      return out; })()`);
    const j = k => JSON.stringify(r[k]);
    t.check("the water lays her down and keeps her there", r.lift.ok, j("lift"));
    t.check(`she's off her feet in under a second (${r.fast.toFixed(2)} s)`, r.fast < 1, j("fast"));
    t.check("one push rocks her nearly over, and she comes back dry", !r.one.wet && r.one.close && r.one.mx > 1.3, j("one"));
    t.check("two pushes in time and her face is in it", r.two.wet, j("two"));
    t.check("she can stand for a moment, never for long, and once is safe", r.stand.up > 0.2 && r.stand.up < 1.2 && !r.stand.wet && r.stand.back > 1, j("stand"));
    t.check("the third try in a row goes in face first", r.stand3.wet, j("stand3"));
    t.check("paddling is slow and safe, straight on and zigzag, for a minute", r.paddle.v > 0.8 && r.paddle.v < 3.4 && !r.paddle.wet && r.long.fin && !r.long.wet, j("paddle") + j("long"));
    t.check("two floaters bump and drift apart", r.bump.v > 0 && r.bump.b > 0.3 && r.bump.a < 0.6, j("bump"));
    t.check("the way to the shower from where she faces", r.way.join() === "on,back,left,right", j("way"));
    t.check("the lady with the hat is always right; the lifeguard means HIS left", r.true && r.mirror === "rightlefton" && r.voices === 6, j("mirror"));
    t.check("words: nothing that doesn't belong here", !r.words.length, j("words"));
    t.check("eight clues with three answers, five days of talk each", r.clues && r.voids);
  },
};
void path;
