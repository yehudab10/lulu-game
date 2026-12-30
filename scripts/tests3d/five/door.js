// Story Mode, 6.8 to 6.10 (features/fivemin/comein.js), opened by itself (try=door): the walk, the door, the kerb. Three pieces, each in a small file of its own.
const WALK = "mystore,greenhat,stillhaveit", DOOR = "youreup,everynightup,doesntsqueak,squeaksqueak,ifsheknocks,righthere,likeanidiot,ifalight,leftitoff,yougotold,thekneesits,sosayit,hehadkeys,itoldhim,didyouthink,ettieno,walkedhome6,askedwhere,whatbuying,rolls,worthit,yesworth,wellgood,dontforgive,bubbeknows,onlysaying,areyoucold,otherone,itsticks,youpushit,howitopens,leaveitin,theressoup,soupatfour,itshot,fiveminutesin", KERB = "sitdoesnt,comeinsoup,okaylast";
const PARTS = {
  walk: { from: "walk", async run(t, k) {          // nobody touches anything
    await k.until("!N.knot && N.walks", "she unties it, also by herself", 20000); await k.until("N.arm.visible && !N.out", "the coat, over Lulu's arm", 20000); t.check("a good foot of air between the two of them", await k.get("Math.abs(N.M.x - N.U.x) > 0.95")); await k.until("N.shot === 'street'", "round the corner", 30000);
    t.check("nobody says more than that", (await k.get("N.said.join()")) === WALK); t.check("eight coins at the kerb", (await k.get("N.gold.L ? N.gold.L.length : 8")) === 8); await k.until("N.phase === 'door'", "East 15th", 40000); await k.until("N.shot === 'hand'", "she goes up, with the ninth", 25000); t.check("the cart waits behind them", await k.get("Math.abs(N.cz - 51.6) < 1.5"), await k.get("N.cz")); } },
  door: { from: "door", async run(t, k) {          // nobody holds the cart: all of it happens anyway
    await k.until("N.M.f.knocked >= 1", "a knock", 30000); t.check("no light", await k.get("N.lamp === 0")); await k.until("N.said.includes('squeaksqueak')", "they talk", 40000); t.check("it does squeak", await k.get("N.squeaks > 0 && N.answered === true"), await k.get("N.squeaks")); await k.until("N.shoe", "a shining shoe before the wheel", 40000); t.check("and it doesn't get away", await k.get("N.rolls <= 1.2"));
    await k.until("N.hush", "nobody moves", 90000); await k.until("N.shot === 'ear'", "the earring", 120000); await k.until("N.B.f.B && N.said.includes('otherone')", "it's in", 20000); await k.until("N.lampTo", "a light goes on in the kitchen", 90000); t.check("every word, in order", (await k.get("N.said.join()")) === DOOR, await k.get("N.said.join()")); t.check("the door is shut", await k.get("N.door < 0.02")); } },
  held: { from: "door", async run(t, k) {          // somebody holds it
    await k.until("N.shot === 'hand'", "she goes up", 30000); await k.press(); await t.frames(4); const q0 = await k.get("N.squeaks"), end = "N.said.includes('ettieno') && !N.hush && N.shot !== 'far' && N.shot !== 'Bnear'"; for (let i = 0; i < 400 && !(await k.get(end)); i++) { if (await k.get("N.t > N.keep - 1.5")) await k.press(); await t.frames(6); }
    t.check("as long as a hand is on it, it's quiet at that door", await k.get(`N.squeaks === ${q0} && !N.answered && N.said.includes('ettieno')`), await k.get("[N.squeaks, N.touches, N.said.length].join()")); } },
  kerb: { from: "kerb", async run(t, k) {
    await k.until("N.near && N.said.includes('sitdoesnt')", "sit", 30000); await k.press(); await k.until("N.nothing", "nothing happens", 10000); await k.press(); await t.frames(45); t.check("a touch at once doesn't hurry it", await k.get("N.nothing === true")); await k.until("N.t - N.log.at(-1)[0] > 10.5", "ten seconds", 40000); await k.press(); await k.until("!N.nothing", "then the window", 6000); await k.until("N.near", "come in", 20000); await k.press();
    await k.until("N.said.includes('okaylast')", "okay", 10000); await k.until("N.shot === 'alone'", "in they go; we stay outside", 40000); t.check("five of them inside", (await k.get("[N.M, N.B, N.L, N.U, N.Y].filter(p => p.f.obj.visible && p.x < -4.1).length")) === 5); const z = await k.get("N.cz"); await k.until("N.gone > 0.5 && !N.rolling", "it rolls, all by itself, and stands still", 20000); t.check("a little way", (await k.get("N.cz")) - z < 2);
    await k.until("N.sweep && N.sweep.lifts > 0", "he lifts his brush", 40000); const words = "[...document.querySelectorAll('#smLast span')].filter(s => s.style.opacity !== '0').map(s => s.textContent).join(' ')"; await k.until(`document.querySelector('#smLast') && ${words} === 'BACK IN FIVE MINUTES'`, "back in five minutes", 30000); await k.until(`${words} === 'BACK'`, "back", 20000);
    t.check("what was said", (await k.get("N.said.join()")) === KERB); await t.until("window.__lulu3d.state !== 'smCome' || !!document.querySelector('.sm-title') || window.__cm.now()?.done", "over", 20000); } },
};
module.exports = (name, parts, wide) => ({
  name, save2d: { totalCoins: 777, ownedSkins: ["pink"], selectedSkin: "pink" }, save3d: { settings: { quality: "low" } }, hasTouch: true, viewport: wide ? { width: 844, height: 390 } : { width: 390, height: 844 },
  async run(t) {
    const origin = new URL(t.page.url()).origin; for (const p of parts) {
      const P = PARTS[p]; await t.page.goto(`${origin}/3d/storymode.html?test&storymode=1&try=door&from=${P.from}`); if (!await t.until("window.__lulu3d && __lulu3d.state === 'smCome'", p + ": it opens by itself", 120000)) return;
      await t.page.evaluate(async () => {
        const at = "/3d/js/features/fivemin/", M = window.__cm = await import(at + "comein.js"), G = await import(at + "guard.js"), C = await import("/3d/js/core/ctx.js"), W = window.__K = { near: 9, who: "", n: 0 };
        C.hook("prerenderView", (dt, cam) => { const N = M.now(); if (!N || !C.ctx.view) return; W.n++; cam.updateMatrixWorld(); for (const f of G.drawn(C.ctx.view.scene)) { if ((f.gone || 0) > 0.5) continue; f.obj.updateMatrixWorld(true); const d = G.distance(f, cam.position); if (d < W.near) { W.near = d; W.who = f.def.name + " in " + N.shot + " " + N.st.toFixed(2); } } }, -950);          // (after guard.js has had its last word)
      });
      const k = { get: e => t.L(`(() => { const N = window.__cm.now(); return N ? (${e}) : null; })()`), until: (e, n, ms) => t.until(`(() => { const N = window.__cm.now(); return !!(N && (${e})); })()`, p + ": " + n, ms), press: () => t.key("KeyE") };
      await P.run(t, k); const w = await t.L("[window.__K.near, window.__K.who, window.__K.n]"); t.check(p + ": nobody stands in the lens", w[0] > 0.5 && w[2] > 20, JSON.stringify(w));
    }
  },
});
