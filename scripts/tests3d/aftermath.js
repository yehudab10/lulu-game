// 🗣️ What people say after court (features/law/aftermath.js): a verdict, a sentence, a jailbreak leave a mark on what the
// town thinks of her, and for a few days people talk about THAT case — each line once, one at a time, never while she's
// chased; an old case is forgotten; nothing pays or costs.
module.exports = {
  name: "aftermath",
  query: "&enable=law,react,town,life,foot&react=1",
  save2d: { totalCoins: 500, cruiseUnlocked: true, cruisePlayed: true, ownedSkins: ["pink"], selectedSkin: "pink" },
  async run(t) {
    const G = c => t.game(c);
    await G(`(L3.startRun({ mode: "cruise", quick: true }), true)`);
    if (!await t.until(`["playing", "footRun"].includes(__lulu3d.state)`, "a run starts")) return;
    await t.L(`(async () => { window.AF = (await import("/3d/js/features/law/aftermath.js")); window.EV = (await import("/3d/js/core/ctx.js")).emit; return true; })()`);
    const r = await t.L(`(() => { const D = AF.debug, W = D.W, out = {}, coins = __lulu3d.ctx.react.view().coins; W.kind = ""; W.at = 0;
      out.none = D.nextLine();
      EV("law:verdict", { verdict: "jail", charges: ["SPEEDING", "BANK HEIST (WITH A BANANA)"], fine: 0, paid: 0 });
      out.kind = W.kind; out.end = W.end; out.lines = []; let l; while ((l = D.nextLine()) && out.lines.length < 20) { W.said.push(l); out.lines.push(l); }
      W.said = []; W.at = Date.now() - 4 * 86400000; out.old = D.nextLine();
      EV("law:verdict", { verdict: "dismissed", charges: ["RECKLESS DRIVING"], fine: 0, paid: 0 }); out.dis = [W.kind, W.end, D.nextLine()];
      EV("law:release", { how: "escape" }); out.esc = [W.end, W.said.length];
      out.kinds = ["GRAND THEFT AUTO", "ROBBERY (CARTOON)", "HIT AND RUN", "BURGLARY (BREAKING & ENTERING)", "JAYWALKING"].map(c => D.kindOf([c]));
      out.paid = __lulu3d.ctx.react.view().coins - coins; return out; })()`);
    t.check("before any case nobody says anything", r.none === null);
    t.check("a bank job, guilty: they talk about the bank and the cell, each line once", r.kind === "bank" && r.end === "jail" && r.lines.length === 5 && new Set(r.lines).size === 5, JSON.stringify(r.lines));
    t.check("four days later it's forgotten", r.old === null);
    t.check("a dismissal has its own lines; a jailbreak starts the talk over", r.dis[0] === "drive" && r.dis[1] === "dismissed" && !!r.dis[2] && r.esc[0] === "escape" && r.esc[1] === 0, JSON.stringify([r.dis, r.esc]));
    t.check("every kind of charge is told apart", r.kinds.join() === "car,rob,crash,rob,any", r.kinds.join());
    t.check("nothing pays or costs", r.paid === 0);
    const deeds = await G(`ctx.react.debug.S.deeds.map(d => d.k)`);
    t.check("the town knows: guilty, cleared, out the wall", ["lawGuilty", "lawCleared", "lawEscape"].every(k => deeds.includes(k)), JSON.stringify(deeds));

    // in town, on foot: the first one is said by somebody walking by, soon
    await G(`(ctx.town.load("midwood"), true)`);
    if (!await t.until(`__lulu3d.ctx.town.loaded("midwood")`, "Midwood's models load", 90000)) return;
    await G(`(ctx.town.enter({ town: "midwood", speed: 0 }), true)`);
    if (!await t.until(`__lulu3d.ctx.town.active && __lulu3d.ctx.town.id === "midwood"`, "into Midwood", 8000)) return;
    if (await G(`L3.state !== "footRun"`)) await G(`(ctx.foot.start("droveOff"), true)`);
    if (!await t.until(`__lulu3d.state === "footRun" && __lulu3d.ctx.foot.debug.F && __lulu3d.ctx.foot.debug.F.phase === "walk"`, "on foot", 30000)) return;
    await G(`(ctx.law.hold(9999), ctx.atmos && ctx.atmos.debug.time("noon"), true)`);
    await G(`(window.SAID = [], ctx.foot.__say = ctx.foot.say, ctx.foot.say = (o, l, ...a) => { SAID.push(l); return ctx.foot.__say(o, l, ...a); }, true)`);
    await t.L(`(() => { EV("law:release", { how: "bail" }); AF.debug.T.t = 0.5; return true; })()`);
    // (she's standing still: put her beside whoever is out on the street, as a walk would)
    await t.L(`(async () => { const L = (await import("/3d/js/features/town/life.js")).LIFE; window.__by = () => { const o = (L.people || []).map(r => r.p && r.p.obj).find(o => o && o.visible); if (o) { const p = __lulu3d.ctx.foot.pos; p.x = o.position.x + 3; p.z = o.position.z + 1; } return !!o; }; return true; })()`);
    if (!await t.until(`window.__by()`, "somebody is out on the street", 60000)) return;
    const got = await t.until(`window.AF.debug.W.said.length > 0`, "somebody passing says something about it", 60000);
    if (got) t.check("…about how she got out", await t.L(`AF.ENDS.bail.includes(AF.debug.W.said[0]) && SAID.includes(AF.debug.W.said[0])`), await t.L(`AF.debug.W.said[0]`));
    // …and the next takes its turn in the street's own line-up, once
    const turn = await t.L(`(() => { AF.debug.T.t = -1; const L = __lulu3d.ctx.react.lines(); const own = Object.values(AF.TALK).concat(Object.values(AF.ENDS)).flat(); const row = L.find(l => { const d = Object.getOwnPropertyDescriptor(l, "line"); return d && d.get && l.when && l.when() && own.includes(l.line); }); if (!row) return null; return [row.line === row.line, AF.debug.W.said.length]; })()`);
    t.check("the others wait their turn among the street's lines", !!turn && turn[0] && turn[1] === 2, JSON.stringify(turn));
  },
};
