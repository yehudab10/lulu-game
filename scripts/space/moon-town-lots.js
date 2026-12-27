#!/usr/bin/env node
// scripts/space/moon-town-lots.js: 🏘️ which lots of the moon town can't be used (a stone, a rim, a hole, the night side of a hill, somebody's landing place)? Prints town-rules.js › NOT and a map. `--check`: exit 1 when a lot in use is a bad one.
"use strict";
(async () => {
    const { formSteps } = await import("../../3d/js/features/space/moon/ground-form.js"), R = await import("../../3d/js/features/space/moon/town-rules.js"), S = await import("../../3d/js/features/space/moon/shared-rules.js"), M = await import("../../3d/js/features/space/moon/moon-data.js");
    const g = formSteps({ tier: "medium", quick: true }); let r; while (!(r = g.next()).done); const F = r.value, B = Array.from({ length: 12 }, (_, i) => S.berth(i));
    const deg = (x, z, e) => Math.acos(F.slope(x, z, undefined, e).y) * 57.3;
    const why = (l, k) => (Math.hypot(l.x, l.z) > M.GROUND.turn - 2 ? "far" : B.some(b => Math.hypot(b.x - l.x, b.z - l.z) < 7.5) ? "ship" : F.near(l.x, l.z, 3, []).some(b => Math.hypot(b.x - l.x, b.z - l.z) < b.r + 0.7 * k) ? "stone" : deg(l.x, l.z, 0.7) > 11 / k ? "steep" : F.lit(l.x, F.h(l.x, l.z) + 0.6, l.z) < 0.3 * k ? "dark" : "");
    if (process.argv.includes("--check")) { const bad = R.LOTS.filter(l => why(l, 0.8)); console.log(R.LOTS.length + " lots, bad ones in use: " + bad.length); process.exit(bad.length ? 1 : 0); }
    const P = R.plan(), no = [], n = {}; P.forEach((l, i) => { const w = why(l, 1); if (w) { no.push(i); n[w] = (n[w] || 0) + 1; } });
    console.log("export const NOT = new Set([" + no.join(", ") + "]);"); console.log(P.length + " planned, " + (P.length - no.length) + " good", n, "per street", R.PLAN.streets.map((_, s) => P.filter((l, i) => l.st === s && !no.includes(i)).length).join(" "), "steepest square", Math.max(...P.slice(0, 8).map(l => deg(l.x, l.z, 0.7))).toFixed(1), "middle", deg(M.SPOT.town.x, M.SPOT.town.z, 1.5).toFixed(1));
    if (process.argv.includes("--map")) for (let v = 28; v >= -28; v -= 1.6) { let s = ""; for (let u = -27; u <= 27; u += 0.9) { const p = R.at(u, v), i = P.findIndex(l => Math.hypot(l.u - u, l.v - v) < 0.72), d = deg(p.x, p.z, 0.7); s += i >= 0 ? (no.includes(i) ? "x" : "■") : F.near(p.x, p.z, 1.5, []).some(b => Math.hypot(b.x - p.x, b.z - p.z) < b.r) ? "@" : d < 7 ? "." : d < 11 ? "-" : "#"; } console.log(s); }
})();
