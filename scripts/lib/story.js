// What the story*.js tests share: the story's page from the harness's own (its fake controller is in every page), stepped by hand (window.__story.step: no clock of its own in ?test), and a
// player who walks with the stick, reads, answers and presses the one button. See 3d/docs/story/ENGINE.md › Tests.
module.exports = t => {
  const p = t.page, L = c => p.evaluate(c), base = () => new URL(p.url()).origin, K = { L };
  // (a test's page counts as touched already; &untouched = as it is for a player; the test tool's own calls would count as a touch)
  const ready = p.addInitScript(() => { if (/story\.html/.test(location.pathname)) Object.defineProperty(navigator, "userActivation", { configurable: true, value: { hasBeenActive: !/[?&]untouched\b/.test(location.search) } }); });
  const BOT = () => { window.__bot = { pick: 0, hide: null, want: null, log: [], pressed: 0,
    async run(n, until) { const S = window.__story, B = this; if (B.want && !B.want.length) B.want = null; let k = 0; for (; k < n; k++) { if (until && (0, eval)(until)) break; const G = S.G; let go = null; __pad.axes[0] = __pad.axes[1] = 0; __btn(0, 0);
      const t = S.talk; if (S.menu.open) { if (B.menu === false) break; __btn(0, k % 4 === 0 ? 1 : 0); } else if (t.asking) { if (k % 14 === 0) { const a = typeof B.pick === "object" ? B.pick[t.text] ?? 0 : B.pick, i = Math.min(a, t.answers.length - 1); B.log.push([S.at, "?", t.text, t.answers[i]]); t.pick(i); } } else if (t.open) { if (B.last !== t.text) { B.last = t.text; B.log.push([S.at, t.text]); } __btn(0, k % 3 === 0 ? 1 : 0); }
      else if (G) { const o = G.offered; if (o && o !== "Your hands are full" && o !== "Come out" && o !== B.avoid && !(B.want && /^Take the /.test(o) && !B.want.some(x => o.includes(x))) && (o !== "Go" || !B.want || !B.want.length) && !/^Put back/.test(o)) { if (k % 3 === 0) { B.log.push([S.at, "press", o]); __btn(0, 1); if (B.want) B.want = B.want.filter(x => !o.includes(x)); } }
        if (G.walking) { if (B.want && B.want.length) { const T = [...G.things.values()].find(x => S.cur && G.chapter.script.things[x.id].name.includes(B.want[0])); if (T && T.at) go = G.at(T.at); else B.want.shift(); } else if (G.mark) go = G.mark; else if (B.hide && B.hide in G.spots) go = G.at(B.hide); }
        if (go) { const y = G.camera.yaw - Math.atan2(go[0] - G.her.x, go[1] - G.her.z); let w = 0; if (B.stuck > 12) w = B.stuck % 60 < 30 ? 1.3 : -1.3; __pad.axes[0] = Math.sin(y + w); __pad.axes[1] = -Math.cos(y + w); const q = Math.hypot(G.her.x - (B.x || 0), G.her.z - (B.z || 0)); B.x = G.her.x; B.z = G.her.z; B.stuck = q < 0.015 ? (B.stuck || 0) + 1 : Math.max(0, (B.stuck || 0) - 0.5); } else B.stuck = 0; }
      await S.step(1, -1); } __pad.axes[0] = __pad.axes[1] = 0; __btn(0, 0); return k; } }; };
  /** The story's page. q: more of the address ("&map=graya"). save: its drawer | null = empty | undefined = as it is. */
  K.open = async (q = "", save) => { await ready; if (save !== undefined) await L(`(() => { ${save ? `localStorage.lulu3dStory = ${JSON.stringify(JSON.stringify(save))}` : `localStorage.removeItem("lulu3dStory")`}; })()`); await p.goto(`${base()}/3d/story.html?test&story=1${q}`); await p.waitForFunction(() => window.__story, null, { timeout: 30000 }); await p.evaluate(BOT); };
  K.step = (n, every = 0) => L(`__story.step(${n}, ${every})`);
  /** Play on until `cond` (in the page), at most `secs` of its own time. */
  K.play = async (cond, label, secs = 240, o = {}) => { await L(`Object.assign(__bot, ${JSON.stringify(o)})`); for (let n = 0; n < secs * 30; n += 90) { await L(`__bot.run(90, ${JSON.stringify(cond)})`); if (await L(`!!(${cond})`)) return true; } t.check(label, false, `stood at ${await L(`JSON.stringify([__story.at, __story.talk.text, __story.menu.rows, __story.T.trouble, __story.G && [__story.G.her.x, __story.G.her.z, __story.G.offered, __story.G.mark], __bot.log.slice(-4)])`)}`); return false; };
  K.until = async (cond, label, secs = 30) => { if (await L(`(async () => { for (let n = 0; n < ${secs * 30}; n += 3) { if (${cond}) return true; await __story.step(3, -1); if (n % 90 === 0) await new Promise(r => setTimeout(r, 1)); } return false; })()`)) return true; return t.check(label, false, await L(`JSON.stringify([__story.at, __story.fade, __story.T.trouble])`)); };
  K.shot = async n => { if (!process.argv.includes("--shots")) return; await K.step(1); await p.evaluate(() => __story.cur && __story.cur.draw()); await t.shot(n); };
  K.saved = () => L(`JSON.parse(localStorage.lulu3dStory || "null")`);
  return K;
};
