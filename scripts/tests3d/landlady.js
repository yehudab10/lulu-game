// 🫱 HER HOUSES HAVE PEOPLE IN THEM (features/landlady — ci/polish-connect, roadmap 92 › rich play), played:
//   • a landlady of six: six different tenants; the next played day one of them (one!) texts her, stands in front of the house and
//     waves; ✋ → "Show me" → the leak is there; the faucet gets her with the water on; off → tight → on = fixed, once, nobody pays her
//   • the other four jobs can be done; a decision costs what it says and moves on; not going is fine; a tenant for life is never away
//   • 💎 Mrs. Luxenbaum: she stands there; an auction can be won at the price shouted (the house is Lulu's) and lost (her sign on the
//     lawn, off the realtor's board); her lease ends it · nothing in Dina's mode
module.exports = {
  name: "landlady",
  viewport: { width: 390, height: 844 },
  hasTouch: true,
  query: "&enable=landlady,connect,talk,discover,interiors,town,foot,world,places,realestate,homes,react,phone,farm,pets,houseitems,playershops,storefronts,careers,corporate",
  save2d: { totalCoins: 180000, cruiseUnlocked: true, cruisePlayed: true, ownedSkins: ["pink"], selectedSkin: "pink" },
  save3d: { settings: { quality: "low" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = t.game, D = "ctx.landlady.debug", coins = () => g(`L3.wallet.coins`);
    await t.L(`import("./js/core/ctx.js").then(m => { window.__done = []; m.on("landlady:done", e => __done.push(e)); return true; })`);
    await t.click(/PLAY/);
    t.check("▶ PLAY → in the world", await t.until(`/^(footRun|playing)$/.test(__lulu3d.state)`, "in the world", 60000));
    await t.frames(30);
    const day = async (n = 1) => { for (let i = 0; i < n; i++) { await g(`(ctx.realestate.debug.CLOCK.offset++, 1)`); await t.frames(30); } };
    await day(2);
    t.check("no houses: nobody waits, nobody texts", await g(`!ctx.landlady.open && !Object.keys(${D}.S.homes).length`));
    await g(`(() => { const D = ctx.realestate.debug; for (const h of ctx.realestate.listings().slice(0, 6)) { D.buyNow(h.id); ctx.realestate.findTenant(h.id); } return 1; })()`);
    await t.frames(4);
    t.check("six homes, six different tenants, and none of them is Mrs. Luxenbaum", await g(`(() => { const L = Object.values(ctx.realestate.debug.S.rent).map(r => r.tenant); return L.length === 6 && new Set(L).size === 6 && !L.includes(9); })()`));

    // ── a tenant's day: their text, the doorstep ──
    await g(`(() => { const S = ${D}.S; ${D}.sync(); const id = Object.keys(S.homes)[0]; ctx.realestate.tenantOut(id); ctx.realestate.findTenant(id, 0); S.homes[id].next = 0; window.__id = id; return 1; })()`);
    await day(2);
    const o = await g(`ctx.landlady.open`);
    t.check("the next day somebody needs her: one of them, not six", !!o && o.kind === "tenant" && o.home === await g(`__id`) && o.id === "drip", JSON.stringify(o));
    const near = async dz => { await g(`(() => { const o = ctx.landlady.open, r = ctx.realestate.home(o.home), f = ctx.foot.pos; f.set(r.ap.x + r.nx * ${dz}, 0.05, r.ap.z + r.nz * ${dz}); ctx.foot.obj.position.copy(f); return 1; })()`); await t.frames(40); };
    await near(3.6);
    t.check("he stands in front of the house", await t.until(`(__lulu3d.ctx.landlady.debug.W.p || []).length === 1`, "he stands there", 20000));
    t.check("✋ is him", /SHMEREL/.test(await g(`${D}.spot.pos() ? ${D}.spot.label() : ""`)));
    t.check("his text says his name once, not his emoji twice", await g(`ctx.phone.inbox.msgs.some(m => /^Shmerel/.test(m.from))`), JSON.stringify(await g(`ctx.phone.inbox.msgs.slice(-2).map(m => m.from)`)));
    // (both of them in the picture while they talk: Lulu's back used to hide whoever it was)
    const faces = () => g(`(() => { const at = o => { const e = ctx.camera.matrixWorldInverse.elements, q = ctx.camera.projectionMatrix.elements, x = o.x, y = o.y + 1.4, z = o.z, X = e[0] * x + e[4] * y + e[8] * z + e[12], Y = e[1] * x + e[5] * y + e[9] * z + e[13], Z = e[2] * x + e[6] * y + e[10] * z + e[14]; return [q[0] * X / -Z, q[5] * Y / -Z]; }; ctx.camera.updateMatrixWorld(); return [at(ctx.foot.pos), at(${D}.W.p[0].p.obj.position)]; })()`);
    await g(`(${D}.talk(), 1)`); await t.frames(45); const F = await faces();
    t.check("both faces are in the picture, side by side", F.every(([x, y]) => Math.abs(x) < 0.95 && Math.abs(y) < 0.95) && Math.abs(F[0][0] - F[1][0]) > 0.3, JSON.stringify(F.map(f => f.map(v => +v.toFixed(2)))));
    await t.shot("door"); await t.click(/Show me/);
    t.check("“Show me” → in his house", await t.until(`__lulu3d.state === "interior" && __interiors.room && __interiors.room.ready && __interiors.room.def.id === "realestateHouse"`, "inside", 40000));
    const hot = async id => { await g(`(() => { const r = __interiors.room, h = r.hots.find(x => x.id === "${id}"); r.lulu.obj.position.x = h.x; r.lulu.obj.position.z = h.z; return 1; })()`); await t.frames(3);
      const l = await g(`(() => { const r = __interiors.room, h = r.hots.find(x => x.id === "${id}"); if (h.enabled && !h.enabled()) return ""; const l = typeof h.label === "function" ? h.label() : h.label; h.action(r, h); return l; })()`); await t.frames(8); return l; };
    const out = async () => { await g(`(__interiors.force.escape = false, ctx.dialogOpen = false, __interiors.room.leave(), 1)`); await t.until(`__lulu3d.state === "footRun"`, "out", 30000); await t.frames(6); };
    const c0 = await coins();
    await hot("ll_tap");
    t.check("the faucet with the water on: she's wet, nothing's fixed", await g(`!!ctx.landlady.open`));
    await t.frames(20); await t.shot("drip");
    await hot("ll_valve"); for (let i = 0; i < 3; i++) await hot("ll_tap"); await hot("ll_valve");
    t.check("water off, tighten, water on: fixed", await g(`!ctx.landlady.open && ${D}.S.homes[__id].ch === 1 && ${D}.S.homes[__id].mood === 3`));
    t.check("…it can't be fixed twice, and nobody pays her for it", (await hot("ll_tap")) === "" && (await coins()) === c0);
    t.check("…the block hears about it", await g(`!!ctx.talk.has("landladyFix")`));
    await out();
    t.check("one a day: nobody else today", await g(`(${D}.newDay(), ctx.landlady.open)`) === null);

    // ── the other jobs ──
    const job = async (w, ch, id) => {
      await g(`(() => { const S = ${D}.S; S.open = null; ctx.realestate.tenantOut(__id); ctx.realestate.findTenant(__id, ${w}); S.homes[__id].ch = ${ch}; S.homes[__id].mood = 2; S.open = { kind: "tenant", home: __id, id: "${id}", at: S.played }; ctx.realestate.goIn(__id, "owner"); return 1; })()`);
      await t.until(`__lulu3d.state === "interior" && __interiors.room && __interiors.room.ready`, "inside", 40000); await t.frames(10);
    };
    const fixed = () => g(`!ctx.landlady.open`);
    await job(1, 0, "fuse");
    const dark = await g(`__interiors.room.set.keyLevel`);
    for (const i of [0, 1, 2]) await hot("ll_sw" + i);
    t.check("the fuse box: one of the three, and there is light", await fixed() && (await g(`__interiors.room.set.keyLevel`)) > dark * 3);
    await out();
    await job(3, 1, "crib");
    await hot("ll_sides");
    t.check("the crib: the sides first and it falls down", await g(`!!ctx.landlady.open`));
    for (const p of ["legs", "sides", "mattress"]) await hot("ll_" + p);
    t.check("…legs, sides, mattress", await fixed()); await t.shot("crib");
    await out();
    await job(3, 0, "paint"); await hot("ll_paint_sage");
    t.check("the walls: painted, and still that color next time", await fixed() && (await g(`${D}.S.homes[__id].paint`)) === "sage"); await out();
    await job(0, 2, "goat"); await hot("ll_carrot"); const held = () => g(`(() => { let n = 0; __interiors.room.lulu.obj.traverse(q => { if (/Carrot/.test(q.name)) n++; }); return n; })()`), h1 = await held();
    await g(`(__interiors.room.data.ll.off(), 1)`); t.check("🥕 Moish does it after all: the carrot leaves her hand", h1 > 0 && await held() === 0, `${h1} → ${await held()}`); await out();
    await job(3, 0, "paint"); t.check("the Kleins LIVE here", /the Kleins live here/i.test(await g(`__interiors.room.def.tagline || ""`)), await g(`__interiors.room.def.tagline`)); await out();
    await job(0, 2, "goat");
    t.check("the goat is really there", await t.until(`!!(__interiors.room.data.ll.animal && __interiors.room.data.ll.animal.drawn)`, "a goat", 30000));
    await hot("ll_goat"); t.check("…and really fast", await g(`!!ctx.landlady.open`));
    await hot("ll_carrot"); await g(`(() => { const r = __interiors.room, d = r.spots.door; r.lulu.obj.position.x = d.x; r.lulu.obj.position.z = d.z; return 1; })()`);
    t.check("…a carrot, and she follows Lulu out of the door", await t.until(`!__lulu3d.ctx.landlady.open`, "the goat's gone", 40000)); await out();

    // ── something to decide ──
    // (a choice types itself out first: pressed until it's taken, the way a thumb does)
    const has = re => t.L(`[...document.querySelectorAll("#dialog button")].some(b => ${re}.test(b.textContent))`);
    const press = async re => { const was = await t.L(`document.querySelector("#dialog").innerText`); for (let i = 0; i < 8 && await has(re); i++) { await t.click(re); await t.frames(8); if (i && await t.L(`document.querySelector("#dialog").innerText`) !== was) break; } };
    const say = async re => { for (let i = 0; i < 16; i++) { if (await has(re)) { await press(re); return true; } if (!(await g(`${D}.W.busy`))) return false; await t.tap(0); await t.frames(8); } return false; };
    const over = async () => { for (let i = 0; i < 16 && await g(`${D}.W.busy`); i++) { await t.tap(0); await t.frames(10); } };
    const answer = async re => { await say(re); await over(); };
    await g(`(() => { const S = ${D}.S; ctx.realestate.tenantOut(__id); ctx.realestate.findTenant(__id, 5); S.homes[__id].ch = 0; S.homes[__id].mood = 2; S.open = { kind: "tenant", home: __id, id: "stop", at: S.played }; return 1; })()`);
    await near(3.6); await t.until(`(__lulu3d.ctx.landlady.debug.W.p || []).length === 1`, "Mr. Fruchter", 20000);
    const c1 = await coins(); await g(`(${D}.talk(), 1)`); await answer(/bench/);
    t.check("a bench for the bus stop: 50 coins, and he's happy", (await coins()) === c1 - 50 && await g(`!ctx.landlady.open && ${D}.S.homes[__id].mood === 4`));
    await g(`(${D}.S.homes[__id].ch = 9, 1)`);
    t.check("…his story told, he's a tenant for life", await g(`ctx.landlady.settled(__id)`));
    await g(`(() => { const S = ${D}.S, id = Object.keys(S.homes).find(k => k !== __id); S.homes[id].mood = 2; window.__id2 = id; S.open = { kind: "tenant", home: id, id: "x", at: S.played - 3 }; ${D}.lapse(); return 1; })()`);
    t.check("not going is fine: they manage, and mind a little", await g(`!ctx.landlady.open && ${D}.S.homes[__id2].mood === 1`));

    // ── 💎 Mrs. Luxenbaum ──
    const auction = async () => { await g(`(${D}.close(), ${D}.openRival("auction"), 1)`); await near(3.6); await t.until(`(__lulu3d.ctx.landlady.debug.W.p || []).length === 2`, "both of them", 20000); return g(`(() => { const o = ctx.landlady.open; return { id: o.home, v: o.value }; })()`); };
    const a = await auction(), c2 = await coins();
    await g(`(${D}.talk(), 1)`); await t.frames(45);
    // (three people: Lulu was half out of an upright picture; and a speaker right at the lens, left out of the frame, was drawn as the wall behind them)
    const three = await g(`(() => { ctx.camera.updateMatrixWorld(); return [ctx.foot.pos, ...${D}.W.p.map(c => c.p.obj.position)].map(o => { const q = ctx.camera.position.clone().set(o.x, 1.3, o.z).project(ctx.camera); return +q.x.toFixed(2); }); })()`);
    t.check("the auction: all three of them are in the picture", three.every(x => Math.abs(x) < 0.9), JSON.stringify(three));
    t.check("a speaker left out at the lens still has a face in their portrait", await t.L(`(async () => { const { portrait } = await import("./js/core/portrait.js"), ctx = __lulu3d.ctx, p = ctx.landlady.debug.W.p[1].p, L = []; p.obj.traverse(m => { if (m.isMesh) L.push([m, m.layers.mask]); });
      const r = ctx.renderer, was = r.render; let drew = false; for (const [m] of L) m.layers.mask = 0; r.render = function (...a) { drew = L.every(([m]) => m.layers.mask === 1); return was.apply(this, a); };
      const pn = performance.now; performance.now = () => pn.call(performance) + 12e4;      // (two minutes on: a picture of them from a moment ago is not used again)
      try { portrait("Somebody", { person: { obj: p.obj, limbs: p.limbs } }); } finally { r.render = was; delete performance.now; } const back = L.every(([m]) => m.layers.mask === 0); for (const [m, k] of L) m.layers.mask = k; return drew && back; })()`));
    let bids = 0; while (bids < 30 && await say(/^\W*Bid/)) { if (!bids) await t.shot("auction"); bids++; }
    await over();
    const paid = c2 - await coins();
    t.check(`the auction: ${bids} bids, and the house is hers for ${paid} (worth ${a.v})`, await g(`ctx.realestate.owns("${a.id}")`) && paid >= a.v * 0.96 && paid < a.v * 1.5);
    const b = await auction(); await g(`(${D}.talk(), 1)`);
    await say(/^\W*Bid/); await say(/Let her/); await over();
    t.check("…or it's Mrs. Luxenbaum's: her sign on the lawn, and nothing the realtor can sell", await g(`ctx.realestate.ownerOf("${b.id}") && ctx.realestate.ownerOf("${b.id}").name === "Mrs. Luxenbaum" && !ctx.realestate.debug.isListed(ctx.realestate.home("${b.id}"))`) && await t.until(`!!(__lulu3d.ctx.landlady.debug.W.sign && __lulu3d.ctx.landlady.debug.W.sign.children.length === 2)`, "her sign", 8000));
    await t.frames(20); await t.shot("sign");
    await g(`(ctx.realestate.tenantOut(__id2), ${D}.close(), ${D}.S.rival.warm = 9, ${D}.openRival(), 1)`); await near(3.6);
    await t.until(`(__lulu3d.ctx.landlady.debug.W.p || []).length === 1`, "tired", 20000); await g(`(${D}.talk(), 1)`); await answer(/Welcome home/);
    t.check("it ends: she rents from Lulu, and her signs are gone", await g(`ctx.landlady.peace === "tenant" && Object.values(ctx.realestate.debug.S.rent).some(r => r.tenant === 9) && ctx.realestate.ownerOf("${b.id}") === null`) && await t.until(`!__lulu3d.ctx.landlady.debug.W.sign`, "no signs", 8000));
    // ── 🧾 not only tenants (posts.js): a shop brings Pinny, and he leans on what else she owns ──
    t.check("no shop, no Pinny", await g(`!Object.keys(${D}.posts()).length`));
    await g(`(() => { const P = ctx.playershops.debug, f = P.fronts().find(x => x.town === "midwood"); P.open(f, "kugel", { how: "buy", price: 18000 }); const S = ${D}.S; S.open = null; ${D}.posts(); for (const k in S.homes) S.homes[k].next = 1e6; S.posts["@pinny"].next = 0; S.posts["@pinny"].ch = 3; return 1; })()`);
    await day(1);
    t.check("a shop of her own: the next day somebody with a broom", await g(`(ctx.landlady.open || {}).home === "@pinny"`), JSON.stringify(await g(`ctx.landlady.open`)));
    await g(`(() => { const r = ${D}.postRec("@pinny"), f = ctx.foot.pos; f.set(r.ap.x + r.nx * 2.2, 0.05, r.ap.z + r.nz * 2.2); ctx.foot.obj.position.copy(f); return 1; })()`);
    await t.until(`(__lulu3d.ctx.landlady.debug.W.p || []).length === 1`, "Pinny", 20000);
    await g(`(${D}.talk(), 1)`); await answer(/room in my house/);
    t.check("…he needs a room, and she has a house", await g(`!ctx.landlady.open && ${D}.S.posts["@pinny"].ch === 4 && !!ctx.talk.has("landladyTenant")`)); await t.shot("pinny");
    // ── a company: Shaya waits in front of the office, not at City Hall ──
    await g(`(() => { const c = ctx.careers.debug; if (!ctx.careers.has("corp")) c.hire("corp"); c.S().roles.corp.rank = 5; ctx.corp.debug.SAVE.job = "aba"; return 1; })()`);
    await t.until(`!!__lulu3d.ctx.corp.officeDoor("aba")`, "the office is on the avenue", 20000);
    t.check("a company of hers: Shaya, in front of its own door, facing the street", await g(`(() => { ${D}.posts(); const r = ${D}.postRec("@shaya"), d = ctx.corp.officeDoor("aba"); return !!r && Math.hypot(r.ap.x - d.x, r.ap.z - d.z) < 0.1 && Math.abs(Math.hypot(r.nx, r.nz) - 1) < 0.01; })()`));
    t.check("nothing in Dina's mode", await g(`(() => { const m = ctx.G.mode; ctx.G.mode = "dina"; const r = ctx.landlady.on; ctx.G.mode = m; return !r; })()`));
  },
};
