// 🧍 THE FIRST ROOM IS AS LIGHT AS THE SECOND (features/lulu/npc.js): the budget of one-draw people is about who's DRAWN. Fifty people of the town who are put away till she comes near must not
// make the guests of a room today's people (16 draws each); fifty who stand in the picture still do: the cap itself holds.
module.exports = {
  name: "npcbudget", viewport: { width: 480, height: 222 }, query: "&enable=town,foot,interiors,lulu", save2d: { totalCoins: 300, ownedSkins: ["pink"], selectedSkin: "pink" }, save3d: { settings: { quality: "low" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = t.game; await g(`L3.startRun({ mode: "cruise", quick: true })`); if (!await t.until(`__lulu3d.state === "playing"`, "cruise starts", 60000)) return;
    await t.L(`Promise.all([import("./js/features/lulu/npc.js"), import("./js/core/people.js"), import("./js/models.js")]).then(async ([N, P, M]) => { await M.ensureModels(["npcMan"]); window.__nb = { N, P, L: [] }; return true; })`);
    const cap = await g(`__nb.N.NPC.cap[ctx.gfx.tier]`), kind = () => g(`(() => { const p = __nb.P.spawnPerson("npcMan"), k = p.constructor.name; __nb.N.NPC.live.delete(p); return k; })()`);
    t.check("a guest is one draw", await kind() === "NpcPerson", String(cap));
    await g(`(() => { const c = ctx.camera.position; for (let i = 0; i < ${cap} + 10; i++) { const p = __nb.P.spawnPerson("npcMan"); p.obj.position.set(c.x + (i % 10), 0, c.z + 8 + (i / 10 | 0)); p.obj.visible = false; ctx.scene.add(p.obj); __nb.L.push(p); } return 1; })()`); await t.frames(6);
    const n = await g(`__nb.N.NPC.live.size`); t.check(`${n} live, all of them put away: the next guest is still one draw`, n > cap && await kind() === "NpcPerson", `cap ${cap}`);
    await g(`(__nb.L.forEach(p => { p.obj.visible = true; }), 1)`); t.check("the same people in the picture: the cap holds", await kind() === "Person");
    await g(`(__nb.L.forEach(p => p.obj.removeFromParent()), 1)`); await t.frames(3); t.check("they left: room again", await kind() === "NpcPerson");
  },
};
