// EVERY SCENE OF STORY MODE COMES UP OUT OF THE BLACK, WITH THE CURTAIN ON (core/curtain.js). On the tests' fast clock the curtain is off unless the address says so, and a player always has it: here every scene of every chapter is opened once the way
// she has it, on LOW, upright, one after the other on the same page, so each of them also takes over from one that's still playing. Nobody touches anything.
// `(name, k, n, { quality, viewport })`: the k-th of n shares of the whole list (and the way another device has it: storydarkp1 … 4 are an iPad). The list is read from the chapters themselves (ch1.js, ch2.js … as long as there is another one): a new scene or a new chapter is in it by itself.
//   ONLY=<beat>,<beat>: just these · SHOTS=1: a picture of each · ARGS=…: added to the address
// For each: the black goes · what's got ready behind it is done in time (CURTAIN.late; if not, it says which one and by how much) · the game isn't held any more · a second later there's something in the picture · no error
const WALL = 9.5 * 60000;
/** How light the picture on the canvas is: [on average, the share of it that isn't black, in %]. (Not a picture of the page: the buttons are light, too) */
const LOOK = `(() => { const c = ctx.renderer.domElement, d = document.createElement("canvas"); d.width = d.height = 32; ctx.repaint(); const x = d.getContext("2d"); x.drawImage(c, 0, 0, 32, 32); const a = x.getImageData(0, 0, 32, 32).data; let s = 0, n = 0; for (let i = 0; i < a.length; i += 4) { const v = (a[i] + a[i + 1] + a[i + 2]) / 3; s += v; if (v > 7) n++; } return [+(s / 1024).toFixed(1), Math.round(n / 10.24)]; })()`;
const veil = `(+((document.getElementById("smVeil") || {}).style || {}).opacity || 0)`, X = "__lulu3d.ctx.five";
/** The scenes: [chapter, beat]. (One that only leads on to another has no picture; what's called …dark is the black at the end.) */
const LIST = async () => { const out = []; for (let n = 1; ; n++) { let M; try { M = await import(`/3d/js/features/fivemin/ch${n}.js`); } catch (e) { if (n < 14) throw e; break; } for (const b of M["CH" + n].beats) if (!/^h.dark$/.test(b.id) && b.steps.some(s => s[0] !== "beat")) out.push([n, b.id]); } return out; };
async function open(t, more = "") {
  const origin = new URL(t.page.url()).origin; await t.page.goto(`${origin}/3d/storymode.html?test&storymode=1&curtain=1${more}${process.env.ARGS || ""}`); if (!await t.until(`window.__lulu3d && __lulu3d.state === "title" && ${X}`, "the story's page", 150000)) return false;
  await t.page.evaluate(async () => { window.__cu = await import("/3d/js/core/curtain.js"); const look = () => { const v = document.getElementById("smVeil"); if (v && +v.style.opacity >= 0.99) window.__black = true; requestAnimationFrame(look); }; look(); }); return true;
}
/** It has been black, the black has gone, and the game goes on */
const UP = `window.__black && !["title", "smBetween"].includes(__lulu3d.state) && ${veil} < 0.02 && !__lulu3d.ctx.hold && __cu.doing() === ""`;
const begin = (ch, id) => `(window.__black = false, ctx.five.open = ${ch}, ctx.five.begin(${ch}), ctx.five.play(${JSON.stringify(id)}), 0)`;
module.exports = (name, k, n, how = {}) => ({
  name, save2d: { totalCoins: 777, ownedSkins: ["pink", "blue"], selectedSkin: "pink" }, save3d: { settings: { quality: process.env.TIER || how.quality || "low" } }, hasTouch: true, viewport: how.viewport || { width: 390, height: 844 },
  async run(t) {
    const p = t.page, t0 = Date.now(); if (!await open(t)) return; const all = await p.evaluate(LIST), only = process.env.ONLY && process.env.ONLY.split(","), mine = only ? all.filter(b => only.includes(b[1])) : all.slice(Math.round((k - 1) * all.length / n), Math.round(k * all.length / n)), black = [], late = [], held = [], dim = [], left = []; let worst = 0;
    console.log(`    ${all.length} scenes in all, here ${mine.length} · ${await t.game("[ctx.gfx && ctx.gfx.tier, innerWidth, innerHeight, devicePixelRatio].join()")}`); t.check("there's something to open", mine.length > 0);
    for (const [ch, id] of mine) {
      if (Date.now() - t0 > WALL) { left.push(id); continue; } const e0 = t.errors.length, r0 = Date.now(); await t.game(`(window.__c0 = [__cu.CURTAIN.log.length, __cu.CURTAIN.late], ${begin(ch, id)})`);
      await p.waitForTimeout(0); const up = await t.until(`${X}.S.ch === ${ch} && ${X}.S.t >= 0 && ${X}.run && ${X}.run.beat && ${UP}`, `${ch}:${id} comes up out of the black`, 120000);
      if (!up) { black.push(`${id}: ${await t.L(`[__lulu3d.state, ${X}.S.beat, ${veil}, __cu.doing(), !!__lulu3d.ctx.hold].join()`)}`); if (!await open(t)) return; continue; }
      const now = await t.L(`${X}.S.beat`); await t.frames(30); const on = await t.L(`[${X}.S.ch, ${X}.S.beat, __lulu3d.state, ${veil}, !!__lulu3d.ctx.hold, __cu.doing()]`), still = on[3] < 0.02 && on[2] !== "title" && on[2] !== "smBetween", lum = still ? await t.game(LOOK) : null, c = await t.L("({ log: __cu.CURTAIN.log.slice(-Math.max(1, __cu.CURTAIN.log.length - __c0[0])), late: __cu.CURTAIN.late - __c0[1] })"), ms = c.log.map(l => l.ms); worst = Math.max(worst, ...ms);
      if (c.late) late.push(`${id} (${ms.join(" + ")} ms)`); if (on[4] && !on[5]) held.push(id); if (lum && (lum[0] < 2 || lum[1] < 3)) dim.push(`${id} ${lum}`); if (process.env.SHOTS) await t.shot(`${ch}-${id}`);
      console.log(`    DARK ${ch}:${id}${now !== id ? " → " + now : ""} up after ${Date.now() - r0} ms · got ready in ${c.log.map(l => `${l.ms} ms, ${l.shaders} shaders, ${l.draws} draws, ${l.frames} frames (the longest step ${l.worst})${l.left ? ", left" : ""}`).join(" + ") || "-"} · ${lum ? `light ${lum[0]}, ${lum[1]} % of it` : "on its way into the next one: " + on.slice(0, 4).join()}${t.errors.length > e0 ? " · ERRORS " + t.errors.slice(e0, e0 + 2).join(" | ").slice(0, 300) : ""}`);
    }
    t.check("every scene comes up out of the black", !black.length, black.join(" ¦ ")); t.check("what's got ready behind the black is done in time", !late.length, late.join(", ")); t.check("the game isn't held any more", !held.length, held.join(" ")); t.check("a second later there's something in the picture", !dim.length, dim.join(" ¦ "));
    t.check("no page errors on the way", !t.errors.length, t.errors.slice(0, 4).join(" | ").slice(0, 900)); t.check("there was time for all of them", !left.length, left.join(" ")); console.log(`    ${mine.length - left.length} scenes in ${Math.round((Date.now() - t0) / 1000)} s, the longest got ready in ${worst} ms`);
  },
});
Object.assign(module.exports, { open, begin, UP, LOOK, LIST, veil, X });
