// 📏 THE MONEY BENCHMARK's rules, pure (scripts/money-benchmark.mjs — every earner's coins per played hour, from the game's
// own data / rules modules and the features' own sims), run in Node: no browser work. Golden rules 5 and 14 on ONE yardstick:
//   • no earner's LAZY line out-earns earn's DECENT honest hour (the bar: a decent player's 2nd hour of jobs, no one-offs)
//   • more never makes less: on every curve the benchmark walks (houses 1…10, machines 1…12, trips, bags, a grinder's day
//     hour by hour…) total(n+1) ≥ total(n)
//   • no faucet: every "floor" line (a job / shift / safe / foil / spree at its slope's floor) at the FASTEST pace ≤ the bar
// A violation here is a feature's to fix (its own builder) — the benchmark never retunes anything.
module.exports = {
  name: "moneybench",
  viewport: { width: 640, height: 400 },
  query: "",
  async run(t) {
    const path = require("path"), url = require("url");
    const M = await import(url.pathToFileURL(path.join(__dirname, "..", "money-benchmark.mjs")).href);
    const B = await M.bench();
    const groups = new Set(B.rows.map(r => r.group));
    t.check(`the benchmark covers every earner (${[...groups].join(", ")}) — ${B.rows.length} lines, every one a number`,
      ["earn", "careers", "realestate", "route", "trade", "farm", "playershops", "safes", "heist", "crime", "robbery"].every(g => groups.has(g)) && B.rows.every(r => Number.isFinite(r.perHour)));
    t.check(`the bar (earn's decent honest hour) is a real hour of honest work: ${B.bar} (a decent day by hour: ${B.earnDecent.join(", ")})`, B.bar > 0 && B.earnDecent.length === 4);
    const v = M.violations(B), by = rule => v.filter(x => x.rule === rule).map(x => `${x.line}: ${x.n} vs ${x.bar}`);
    const lazy = B.rows.filter(r => r.who === "lazy" && r.group !== "earn");
    t.check(`no LAZY line out-earns earn's decent hour (${B.bar}) — ${lazy.map(r => `${r.group} ${r.perHour}`).join(", ")}${by("lazy > earn decent").length ? " ✗ " + by("lazy > earn decent").join(" · ") : ""}`, !by("lazy > earn decent").length);
    t.check(`MORE NEVER MAKES LESS on all ${B.curves.length} curves${by("total(n+1) < total(n)").length ? " ✗ " + by("total(n+1) < total(n)").join(" · ") : ""}`, !by("total(n+1) < total(n)").length && B.curves.length >= 8);
    t.check(`NO FAUCET: every floor at the fastest pace ≤ the bar (${B.floors.map(f => `${f.line.split(" › ")[1]} ${f.perHour}`).join(", ")})${by("floor at the fastest pace > earn decent").length ? " ✗ " + by("floor at the fastest pace > earn decent").join(" · ") : ""}`, !by("floor at the fastest pace > earn decent").length);
    // the knob: another SLOPE.keep moves earn's later hours (the whole day pays less; which jobs fit into hour 1 may shift a few coins between hours), and the game's own SLOPE is put back
    const E = await import(url.pathToFileURL(path.join(__dirname, "..", "..", "3d", "js", "features", "earn", "data.js")).href);
    const k0 = E.SLOPE.keep, B2 = await M.bench({ keep: 0.6, floor: E.SLOPE.floor });
    t.check(`the knob: keep 0.6 thins a grinder's later hours (earn hour 4, decent: ${B.earnDecent[3]} → ${B2.earnDecent[3]}) and leaves the game's SLOPE as it was (${E.SLOPE.keep})`, B2.earnDecent[3] < B.earnDecent[3] && B2.earnDecent.reduce((x, y) => x + y) < B.earnDecent.reduce((x, y) => x + y) && E.SLOPE.keep === k0);
    // 🦹 the crooked lines (ci/crimepay): every crooked job against the bar — and every feature's own BAR is the measured one
    const C = B.crooked || [];
    t.check(`the crooked lines: ${C.length} jobs (${C.map(c => `${c.group} › ${c.job} ${c.size}: clean ${c.clean} · EV once ${c.once} · farm ${c.farm}`).join(" | ")})`, C.length >= 8 && C.every(c => [c.clean, c.once].every(Number.isFinite) && (c.farm === null || Number.isFinite(c.farm))));
    t.check(`CROOKED BANDS: small < bar/6 clean, middle ≤ bar, big 2–4 bars ONCE, one careful EV > 0 and under the honest coins of its time, farming < 0${by("crooked band").length ? " ✗ " + by("crooked band").join(" · ") : ""}`, !by("crooked band").length && C.some(c => c.size === "big"));
    const bars = [];
    for (const f of ["robbery/data.js", "secrets/data.js", "campus/labrules.js", "heist/data.js"]) { const D = await import(url.pathToFileURL(path.join(__dirname, "..", "..", "3d", "js", "features", ...f.split("/"))).href); bars.push([f.split("/")[0], D.BAR.hour]); }
    t.check(`every crooked feature's BAR is the measured bar ±10 % (${B.bar}: ${bars.map(([f, n]) => `${f} ${n}`).join(", ")})`, bars.every(([, n]) => Math.abs(n - B.bar) <= 0.1 * B.bar));
    const sc = B.rows.filter(r => r.group === "scandal");
    t.check(`📰 scandal: dirt's lines sit below the bar (${sc.map(r => `${r.who} ${r.perHour}`).join(", ")}) — the first hush a month pays, hush on every find loses`, sc.length >= 3 && sc.every(r => r.perHour < B.bar) && sc.some(r => r.who === "crooked" && r.perHour > 0) && sc.some(r => r.who === "crooked" && r.perHour < 0));
    const H = M.homes(B);
    t.check(`hours to the Gelt Street homes are printed for ${H.length} honest lines (e.g. ${H[0].line}: ${H[0].hours.map(x => x.h).join(" / ")} h)`, H.length >= 6 && H.every(h => h.hours.length === 4 && h.hours.every((x, i) => i === 0 || x.h > h.hours[i - 1].h)));
  },
};
