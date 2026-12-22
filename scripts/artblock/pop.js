// Puts the town's own walkers on the block, the same ones in the same places for every run (before | after compare like with like).
exports.pop = (n = 16) => `import("/3d/js/features/homes/crowd.js").then(h => { const PL = __lulu3d.ctx.town.debug.PL, st = PL.STREETS.find(s => s.name === "Avenue J"); let k = 0; h.crowdSeed(7);
  const want = ["woman","man","bochur","kid","woman","man","woman","bochur","man","kid","woman","man","woman","woman","man","bochur"], used = new Set();
  for (let i = 0; i < ${n}; i++) { const p = h.C.peds.find(p => p.kind === "walker" && p.look === want[i % 16] && !used.has(p) && !p.show); if (!p) continue; used.add(p); p.pop = 1; p.blk = null; p.tour = null; p.flee = null; p.st = st; p.side = i % 3 === 0 ? 1 : -1; p.lat = p.want = 6.5 + (i * 7 % 5) * 0.4; p.dir = i % 2 ? 1 : -1; p.lastNode = null; p.speed = p.look === "bochur" ? 1.55 : p.look === "kid" ? 1.1 : 1.15 + (i % 4) * 0.08;
    p.along = -72 + (i * 13.7) % 68; p.h = 0; k++; } return k; })`;
