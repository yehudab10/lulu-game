// WHERE THE PICTURE CHANGES ALL AT ONCE: a chapter plays by itself, nobody touches anything, and every frame is asked what it wants of the graphics card (scripts/lib/frameprobe.js). `(name, ch, part, of, look)`
// Prints, scene by scene, the worst frame of each kind: seen (the picture is up) and dark (the story's black lies over it: a hitch there holds the black a moment longer, nothing stands still). Counts, not times: they're the same on every machine.
// A scene that doesn't end by itself in so long is stepped over, and says so.
const { HOOK } = require("../../lib/frameprobe.js"), PATIENCE = 240000, WHOLE = 15 * 60000;
module.exports = (name, ch, part = 1, of = 1, look = "medium") => ({
  name, save2d: { totalCoins: 777, ownedSkins: ["pink", "blue"], selectedSkin: "pink" }, save3d: { settings: { quality: look } }, hasTouch: true, viewport: { width: 195, height: 422 },
  async run(t) {
    const p = t.page, origin = new URL(p.url()).origin, t0 = Date.now(); await p.addInitScript(HOOK); await p.goto(origin + "/3d/storymode.html?test&storymode=1"); if (!await t.until(`window.__lulu3d && __lulu3d.state === "title" && __lulu3d.ctx.five`, "the story's page", 120000)) return;
    const ids = await p.evaluate(async n => { const m = await import(`/3d/js/features/fivemin/ch${n}.js`); return m["CH" + n].beats.map(b => b.id); }, ch), only = Array.isArray(part) && part, a = only ? ids.indexOf(only[0]) : Math.floor(ids.length * (part - 1) / of), z = only ? ids.indexOf(only[1] || only[0]) + 1 : Math.floor(ids.length * part / of), mine = ids.slice(a, z);
    await p.evaluate(() => { const F = __fp; F.on = true; F.best = {}; F.tag = () => { const S = __lulu3d.ctx.five.S, v = document.getElementById("smVeil"), o = v ? +getComputedStyle(v).opacity : 0; return `${S.ch}:${S.beat}|${o > 0.85 ? "dark" : "seen"}|${__lulu3d.state} veil ${o.toFixed(2)}`; };
      F.sum = () => { const L = F.frames; F.frames = []; for (const f of L) { const k = f.tag.split("|").slice(0, 2).join("|"), B = F.best[k] = F.best[k] || { n: 0, top: {} }, nth = B.n++, mb = +(f.tex + f.buf).toFixed(2), own = Math.round(f.ms - f.wait); for (const [q, v] of [["prog", f.prog], ["first", f.first], ["mb", mb], ["rt", f.rt], ["own", own]]) if (!B.top[q] || v > B.top[q].v) B.top[q] = { v, nth, prog: f.prog, first: f.first, mb, rt: f.rt, own, d: f.d, state: f.tag.split("|")[2], names: f.names.slice(0, 7).join(", ").slice(0, 200) }; } return F.best; }; setInterval(F.sum, 500); });
    await t.game(`(ctx.five.open = ${ch}, ctx.five.begin(${ch}), ctx.five.play(${JSON.stringify(mine[0])}), 0)`);
    let at = 0, since = Date.now(), last = "", skipped = [], ran = new Set(); const next = ids[z];
    while (Date.now() - t0 < WHOLE) {
      await new Promise(r => setTimeout(r, 1000)); const S = await p.evaluate(n => { const S = __lulu3d.ctx.five.S; return { ch: S.ch, beat: S.beat, done: S.done.includes(n) }; }, ch); if (S.ch === ch && S.beat) ran.add(S.beat);
      if (S.ch !== ch || S.done || next && S.beat === next) break; if (S.beat !== last) { last = S.beat; since = Date.now(); continue; }
      if (Date.now() - since > PATIENCE) { const i = ids.indexOf(last); skipped.push(last); if (i < 0 || i + 1 >= z) break; last = ids[i + 1]; since = Date.now(); await t.game(`(ctx.five.play(${JSON.stringify(last)}), 0)`); }
    }
    const B = await p.evaluate(() => __fp.sum()), all = Object.entries(B).filter(([k]) => k.startsWith(ch + ":") && !k.startsWith(ch + ":|")), row = (q, x) => `${q} ${x.v} [#${x.nth} ${x.state} · built ${x.prog} first ${x.first} mb ${x.mb} rt ${x.rt} own ${x.own}ms draws ${x.d}] ${x.names}`;
    for (const [k, b] of all) { const T = b.top; console.log(`BIG ${look} ${k} frames ${b.n} · built ${T.prog.v} · first ${T.first.v} · mb ${T.mb.v} · rt ${T.rt.v} · own ${T.own.v}`); for (const q of ["prog", "first", "mb", "own"]) if (T[q].v >= { prog: 3, first: 4, mb: 2, own: 60 }[q]) console.log("  BIG·    " + row(q, T[q])); }
    console.log("BIG stepped over:", skipped.join(" ") || "-", "· not reached:", mine.filter(b => !ran.has(b)).join(" ") || "-", "· wall", Math.round((Date.now() - t0) / 1000)); t.check("it was measured", all.length > 0, String(all.length)); t.check("no page errors", !t.errors.length, t.errors.slice(0, 3).join(" | "));
  },
});
