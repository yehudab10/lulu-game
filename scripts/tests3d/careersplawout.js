// ⚖️ PLAYER LAW — NOBODY GETS STUCK IN COURT (ci/partnerfix): one page, no relay. careersplawcourt checks what a player judge
// may do; this one PLAYS the hearing to the end, through law's own courtroom, and must be back in the world every time:
//   gone     a player judge took her case and went offline (never picks) → her hearing doesn't wait: the ordinary plea → out
//   appeal   a player judge's ruling picked at the plea → a guilty verdict → the free appeal to Judge Pfeffer → out
//   accept   …the same, the ruling accepted → out
//   leave    she leaves in the middle of the appeal question (☰ → another state): the trial ends there — no verdict, no strike
module.exports = {
  name: "careersplawout",
  viewport: { width: 640, height: 360 },
  query: "&enable=foot,town,atmos,homes,interiors,clothes,careers,places,law,phone,earn,world",
  save2d: { totalCoins: 5000, ownedSkins: ["pink"], selectedSkin: "pink", cruiseUnlocked: true, cruisePlayed: true, convictions: 0, wanted: [] },
  save3d: { settings: { quality: "low" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = t.game, LD = `ctx.law._dbg`, PVD = `ctx.careers.debug.pvp`, PV = `${PVD}.PV`;
    const CELL = `${LD}.jail && ${LD}.jail() && ${LD}.jail().phase === "cell" && !!document.querySelector("#lawCourtBtn")`;
    const OUT = `ctx.state === "playing" || (ctx.state === "footRun" && ctx.foot.phase === "walk")`;
    const opts = () => t.L(`[...document.querySelectorAll("#dialog.open .opt")].filter(b => b.style.visibility !== "hidden").map(b => b.textContent)`);
    const pick = i => t.L(`[...document.querySelectorAll("#dialog.open .opt")].filter(b => b.style.visibility !== "hidden")[${i}].click()`);
    /** Play on until `untilCode`: `want` (a regex list, in order of liking) answers the questions. */
    const press = async (untilCode, label, want = [], max = 900) => {
      for (let i = 0; i < max; i++) {
        if (await g(untilCode)) return true;
        const o = await opts();
        if (o.length) {
          let k = -1;
          for (const re of want) if (k < 0) k = o.findIndex(x => re.test(x));
          if (k < 0) k = o.findIndex(x => !/💰|[Pp]lea|[Bb]ribe|costs/.test(x));
          await pick(Math.max(0, k)); await t.frames(3); continue;
        }
        if (await g(`ctx.state === "lawJail" && ${CELL}`)) { await t.frames(3); continue; }      // (never into the cell's card)
        await t.tap(0);
      }
      t.check(label, false, "never reached · state " + await g(`ctx.state`) + " · " + JSON.stringify(await opts()));
      return false;
    };
    const booked = async label => {
      await g(`(() => { if (ctx.foot.active) ctx.foot.end("test"); if (ctx.state !== "playing") L3.setState("playing"); return true; })()`); await t.frames(6);
      await g(`ctx.law.arrest(["SPEEDING", "JAYWALKING"])`);
      if (!await press(CELL, `${label}: the cell`)) return false;
      t.check(`${label}: her docket is open`, await g(`!!${PV}.docket && !${PV}.docket.closed`));
      await g(`(${LD}.jail().courtT = 600, true)`);
      return true;
    };
    const toCourt = label => t.L(`document.querySelector("#lawCourtBtn").click()`).then(() => t.until(`__lulu3d.state === "lawCourt"`, `${label}: to court`, 30000));
    const strikes = () => t.L(`import("./js/features/law/rules.js").then(m => m.S.convictions)`);
    // (two strikes on file = the roll is always "jail": the appeal always comes up, and the longest way out is walked too)
    const twoStrikes = () => t.L(`import("./js/core/save.js").then(m => (m.shared.update(s => { s.convictions = 2; }), m.shared.get().convictions === 2))`);
    const ruling = () => g(`${PVD}.hookCourt().then(ok => { ${PV}.bench.judge = { name: "Zzjudge", band: "strict", aid: "AAAAAAAAAAAA" }; return ok; })`);

    await g(`L3.startRun({ mode: "cruise", quick: true })`);
    if (!await t.until(`["playing", "footRun"].includes(__lulu3d.state)`, "her run starts", 120000)) return;
    await g(`(${LD}.FORCE.quietCourt = true, ctx.careers.debug.K.force.shabbos = false, ctx.careers.debug.S().pl = "all", true)`);

    // gone: the judge asked, got her sheet, and never answers
    if (!await booked("gone")) return;
    await g(`(${PV}.case = { aid: "BBBBBBBBBBBB", kind: "judge", name: "Zzgone", at: Date.now(), peer: { id: "nobody", name: "Zzgone" } }, ${PVD}.hookCourt().then(() => true))`);
    if (!await toCourt("gone")) return;
    if (!await press(OUT, "gone: the hearing goes on without the judge, back in the world")) return;
    t.check("a player judge who never answers: her hearing didn't wait, back in the world, the case closed", await g(`${PV}.case === null && ${PV}.docket.closed === true`));

    // appeal / accept: the ruling, played through
    for (const [id, want, took] of [["appeal", /Let Judge Pfeffer/, true], ["accept", /Accept the ruling/, false]]) {
      if (!await booked(id)) return;
      t.check(`${id}: two strikes on file, a player judge's ruling waiting`, await twoStrikes() && await ruling());
      if (!await toCourt(id)) return;
      if (!await press(OUT, `${id}: through the ruling and the question, back in the world`, [want, /Let Judge (?!Pfeffer)/])) return;
      const log = await g(`(() => { const l = ${PV}.log; return l.slice(l.map(x => x.ev).lastIndexOf("docket")); })()`);      // (this case only: from its docket on)
      t.check(`${id}: her pick at the plea was the player judge's ruling, the question came once, back in the world`,
        log.filter(l => l.ev === "benchPicked").length === 1 && log.filter(l => l.ev === "appeal" && l.took === took).length === 1, JSON.stringify(log));
      t.check(`${id}: the docket is closed, no warrant left`, await g(`${PV}.docket.closed === true && ctx.law.warrants.length === 0`));
    }

    // leave: out of the state in the middle of the question
    if (!await booked("leave")) return;
    t.check(`leave: two strikes on file, a player judge's ruling waiting`, await twoStrikes() && await ruling());
    await t.L(`(window.__v = 0, import("./js/core/ctx.js").then(m => (m.on("law:verdict", () => window.__v++), true)))`);
    if (!await toCourt("leave")) return;
    const asked = `[...document.querySelectorAll("#dialog.open .opt")].some(b => b.style.visibility !== "hidden" && /Let Judge Pfeffer/.test(b.textContent))`;
    if (!await press(asked, "leave: the appeal question", [/Let Judge (?!Pfeffer)/])) return;
    await g(`(L3.setState("playing"), true)`); await t.frames(30);
    t.check("left mid-question: no verdict, no strike, the question gone, in control", await g(`ctx.state === "playing" && !ctx.dialogOpen`) && (await t.L(`window.__v`)) === 0 && (await strikes()) === 2,
      JSON.stringify({ state: await g(`ctx.state`), v: await t.L(`window.__v`), strikes: await strikes() }));
  },
};
