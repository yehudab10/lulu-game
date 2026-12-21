// 🚪 ci/doors, round 2 — THE RESIDENCES ON GELT STREET she holds (features/highlife): each of the four, bought or leased,
// through its own man at the door → the elevator → her room → out by the room's own exit → on foot at that door, still in
// Manhattan (runner: scripts/lib/doorsweep.js). The visit (a friend's loft) is doorsweep-friends.
const S = require("../lib/doorsweep.js");
module.exports = {
  name: "doorsweep-homes",
  viewport: { width: 844, height: 390 },
  hasTouch: true,
  query: "&enable=world,foot,town,homes,atmos,manhattan,interiors,perks,together,banter,unstuck,wallst,highlife,finance,stocks,heist,law,phone,community,power",
  save2d: { totalCoins: 5000, cruiseUnlocked: true },
  save3d: { f: { meta: { tutorialDone: true } }, settings: { quality: "low" } },
  async run(t) {
    const g = t.game, HD = "ctx.highlife.debug", PH = "ctx.highlife.penthouse";
    await g(`L3.startRun({ mode: "cruise", quick: true })`);
    if (!await t.until(`__lulu3d.state === "playing"`, "cruise starts", 60000)) return;
    await g(S.CALM);
    await g(`(${HD}.reset(), ${HD}.FORCE.holy = false, ${PH}.PX.force.quiet = true, ${PH}.PX.force.board = 0, ${HD}.coins(9000000), true)`);
    await g(`(window.__mhIn = null, ctx.manhattan.debug.go({ x: 66, z: -100, h: Math.PI / 2 }, 0).then(r => (window.__mhIn = r)), true)`);
    if (!await t.until(`window.__mhIn === true`, "in Manhattan", 120000)) return;
    if (!await S.onFoot(t)) return;
    const miss = []; let done = 0;
    for (const [id, how] of [["penthouse", "buy"], ["resShaft", "lease"], ["resLoft", "buy"], ["resCrown", "lease"]]) {
      const yes = await g(`${PH}.apply("${how}", "${id}").yes`);
      const D = await g(`(() => { const d = ctx.wallst.debug.out.OUT.S.doors.find(d => d.id === "${id}"), p = ctx.manhattan.toWorld(d.x, d.z); return { x: p.x, z: p.z, nx: d.fx, nz: d.fz, name: d.name, room: ctx.wallst.room("${id}") }; })()`);
      t.check(`${D.name}: hers (${how})`, yes && await g(`${PH}.kept("${id}")`));
      await S.standAt(t, D.x + D.nx, D.z + D.nz, -D.nx, -D.nz);
      const doors = (await S.spotsHere(t, /ENTER/)).sort((a, b) => Math.hypot(a.at.x - D.x, a.at.z - D.z) - Math.hypot(b.at.x - D.x, b.at.z - D.z)).slice(0, 1);
      if (!doors.length) { miss.push(`${D.name}: no ✋`); continue; }
      const R = await S.sweep(t, { world: "Gelt Street, a resident", doors, near: 3.5 });
      done += R.done.length; miss.push(...R.unreached);
      if (R.done.length) t.check(`${D.name}: that door led to her own rooms (${D.room})`, R.done[0].endsWith(`[${D.room}]`), R.done[0]);
    }
    t.check(`all four residences: in as a resident, out at the door (${done})`, done === 4 && !miss.length, miss.join(" | "));
  },
};
