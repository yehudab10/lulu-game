// Story Mode, chapter 3, four hundred at the bench (features/fivemin/ringbench.js; docs section 5, G). `FIVE=alone|with` runs one part.
// `alone`: she has brought them · `with`: Mirel came up the mall with them (cut short after the first lines, the rest is the same).
module.exports = {
  name: "fivechain", save2d: { totalCoins: 777, ownedSkins: ["pink", "blue"], selectedSkin: "pink" }, save3d: { settings: { quality: process.env.FIVE_LOOK || "low" } }, hasTouch: true, viewport: { width: 390, height: 844 },
  async run(t) {
    const only = process.env.FIVE || "", want = k => !only || only.split(",").includes(k), origin = new URL(t.page.url()).origin, F = "ctx.five", X = "__lulu3d.ctx.five", g = c => t.game(c), N = "window.__G.now()", said = id => `${X}.talk.log.includes("${id}")`, log = () => g(`${F}.talk.log`);
    await t.page.goto(origin + "/3d/storymode.html?test&storymode=1"); if (!await t.until(`window.__lulu3d && __lulu3d.state === "title" && __lulu3d.ctx.five`, "the story's page", 120000)) return;
    await t.page.evaluate(async () => { window.__G = await import("/3d/js/features/fivemin/ringbench.js"); window.__seen = 0; setInterval(() => { const e = document.getElementById("smCard"), on = !!e && /MINUTES/.test(e.textContent); if (on && !window.__on) window.__seen++; window.__on = on; }, 40); });
    await t.L(`(window.dispatchEvent(new Event("touchstart")), 0)`);
    const start = async (came, what) => { await g(`(${F}.talk.log.length = 0, ${F}.begin(3), Object.assign(${F}.facts(), { came: "${came}", alone: 0 }), ${F}.play("chain"))`); return t.until(`!!${N} && ${N}.t > 1 && __lulu3d.state === "playing"`, what, 150000); };
    if (want("with") && await start("with", "she came with them")) { await t.until(said("comecome"), "she sits, and somebody holds out her hands", 90000); const l = await log(); t.check("She has to sit.", l.join(" ") === "havetosit comecome", l.join(" ")); }
    if (!want("alone") || !await start("", "four hundred round one bench")) return;
    const seen = await t.L(`(() => { const d = ${N}.d, q = d.map(p => Math.hypot(p.x + 240.25, p.z - 102.6)); return [d.length, Math.min(...q), Math.max(...q)]; })()`); t.check("everybody has a place, nobody on the bench", seen[0] >= 195 && seen[1] > 3.2 && seen[2] < 20, JSON.stringify(seen));
    if (!await t.until(`!!${N}.dance`, "she dances", 90000)) return; t.check("and Lulu holds the bag", await t.L(`!!(${N}.bag && ${N}.bag.parent)`)); if (!await t.until(said("wheremother"), "she sits down; the first of them goes", 90000)) return;
    if (!await t.until(said("yourbag"), "the last of them has gone", 150000)) return; const left = await t.L(`[${N}.d.filter(d => !d.gone).length, ${N}.d.filter(d => !d.out && Math.hypot(d.x + 240.25, d.z - 102.6) < 14).length, ${N}.away]`); t.check("nobody has stayed, and one doesn't hear them any more", left[0] === 0 && left[1] === 0 && left[2] > 0.9, JSON.stringify(left));
    if (!await t.until(said("cityhallplease"), "the title, and City Hall", 120000)) return; const l = await log(), all = ["broughtpeople", "ibrought", "comecome", "holdmybag", "wheremother", "cuttingcake", "payinside", "comebackfor", "yourbag", "usedtothink", "nicepeople", "theysaidfive", "cityhallplease"]; t.check("the lines", l.join(" ") === all.join(" "), l.join(" ")); t.check("the title once", await t.L("window.__seen") === 1); t.check("she's in the car, with her bag", await t.L(`${N} ? ${N}.phase === "car" : true`)); t.check("written down: she came back", await g(`${F}.facts().came`) === "back");
  },
};
