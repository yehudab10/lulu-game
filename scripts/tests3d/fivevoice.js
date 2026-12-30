// Story Mode's lines, spoken (features/fivemin/voice.js). A line without a voice, a voice that still says the old words, a line no scene fetches, and two scenes played with the voices on: one paused, switched off, and with the files gone; the other (2.5) with its broken-off sentences and its silence.
const fs = require("fs"), path = require("path"), ROOT = path.resolve(__dirname, "../.."), DIR = path.join(ROOT, "3d/assets/fivemin/voice");
const AGAIN = "make them: python 3d/docs/story/sound/make/five-voice.py make (its README)";
// (which chapters are spoken by now; what is said in each stands under its headings in lines.js, "// 2.4 two doors")
const DONE = [1, 2, 3, 4, 5, 6], ids = n => { let sec = ""; const out = []; for (const l of fs.readFileSync(path.join(ROOT, "3d/js/features/fivemin/lines.js"), "utf8").split("\n")) { const h = l.match(/^    \/\/ (\d)\.\d+/), i = l.match(/^    ([a-z0-9]+): \[/); if (h) sec = h[1]; if (i && sec === String(n)) out.push(i[1]); } return out; };
// (scenes that stand, but whose lines aren't recorded yet)
const YET = ["6.1", "6.3", "6.4", "6.7", "6.8", "6.9", "6.10"], yet = (() => { let on = false; const out = []; for (const l of fs.readFileSync(path.join(ROOT, "3d/js/features/fivemin/lines.js"), "utf8").split("\n")) { const h = l.match(/^    \/\/ (\d\.\d+)/), i = l.match(/^    ([a-z0-9]+): \[/); if (h) on = YET.includes(h[1]); if (i && on) out.push(i[1]); } return out; })();
// (written and spoken, but no scene says it yet: 3.2, with Mirel along)
const UNSAID = ["crooked"];
// (chapter 4's windows play these two as sounds, by the hundred: sound.js)
const WINDOWS = ["tapefive", "imbackhere"];
// (fast: "real": the voices play in real time, so the game has to as well, as it does for a player)
module.exports = {
  name: "fivevoice", fast: "real", viewport: { width: 844, height: 390 }, save2d: { totalCoins: 5, ownedSkins: ["pink"], selectedSkin: "pink" }, save3d: { settings: { quality: "low" } },
  async run(t) {
    const p = t.page, origin = new URL(p.url()).origin, g = c => t.game(c);
    // ── the list and the files ──
    const all = await p.evaluate(async ({ done, ids, windows, yet }) => {
      const D = "/3d/js/features/fivemin/", { VOICES } = await import(D + "voices.js"), K = await import(D + "spoken.js"), CH = await (async () => { await import(D + "index.js"); const o = []; for (const n of done) o.push((await import(`${D}ch${n}.js`))["CH" + n]); return o; })(), one = new Set(CH.flatMap(c => c.beats).flatMap(K.linesOf)), L = K.spoken();
      const src = (await Promise.all(["night", "dish", "garage", "stage", "tower", "day", "townout", "eighth", "kitchen", "puddle", "oldstreet", "drying", "doors", "second", "parking", "bench", "drive", "run", "ringhall", "ringstreet", "late", "back", "uptown", "strings", "windows", "closet", "thirtyeight", "resting", "earring", "couch", "trail", "east", "ride", "write", "above", "hold", "them", "promise", "over", "rope", "everybody", "behind", "lastrise", "bigwater", "bagel", "schlepin", "landfall", "soup", "whohas", "whodrive", "thirtynine", "avenuek", "comein"].map(n => fetch(D + n + ".js").then(r => r.text())))).join("\n"), called = [...src.matchAll(/(?:talk\.(?:say|aside)|\bsays)\("([a-z0-9]+)"/g)].map(m => m[1]);
      return { voices: VOICES, none: L.filter(l => (one.has(l.id) || ids.includes(l.id)) && !VOICES[l.key] && !windows.includes(l.id) && !yet.includes(l.id)).map(l => l.key), nowhere: ids.filter(id => !one.has(id) && L.some(l => l.id === id)), old: L.filter(l => VOICES[l.key] && VOICES[l.key][0] !== K.mark(l.text)).map(l => l.key), later: L.filter(l => !one.has(l.id) && !VOICES[l.key]).length, lost: called.filter(id => !one.has(id)), gone: Object.keys(VOICES).filter(k => !L.some(l => l.key === k)) };
    }, { done: DONE, ids: DONE.flatMap(ids).filter(id => !UNSAID.includes(id) && !yet.includes(id)), windows: WINDOWS, yet });
    t.check("no line without a voice, as far as it's recorded (chapters " + DONE.join(", ") + "; not yet: " + YET.join(", ") + ")", !all.none.length, `${all.none.join(" ")} · ${AGAIN}`); t.check("no voice says old words", !all.old.length, `${all.old.join(" ")} · ${AGAIN}`); if (all.later) console.log(`    (${all.later} lines of later chapters have no voice yet)`);
    t.check("no voice without a line, and every line a scene's own file says is fetched with it", !all.gone.length && !all.lost.length && !all.nowhere.length, JSON.stringify([all.gone, all.lost, all.nowhere]));
    const files = fs.readdirSync(DIR).filter(f => f.endsWith(".mp3")), names = new Set(files.map(f => f.slice(0, -4))), kb = files.reduce((s, f) => s + fs.statSync(path.join(DIR, f)).size, 0) / 1024, keys = Object.keys(all.voices);
    t.check("the list and the folder are the same, and small", keys.every(k => names.has(k)) && files.length === keys.length && kb < 20 * keys.length, `${files.length} files, ${Math.round(kb)} KB, ${keys.filter(k => !names.has(k))}`);
    // ── a scene: she stops for somebody at the side of the road (nobody presses anything) ──
    const open = async () => {
      await p.goto(origin + "/3d/storymode.html?test&storymode=1"); await t.until(`window.__lulu3d && __lulu3d.state === "title" && __lulu3d.ctx.five`, "Story Mode's page", 120000);
      await p.evaluate(async () => { const V = window.__V = await import("/3d/js/features/fivemin/voice.js"); V.io.log = []; const ac = window.__ac = new AudioContext(), out = ac.createGain(); out.gain.value = 0; out.connect(ac.destination); await Promise.race([ac.resume(), new Promise(r => setTimeout(r, 1500))]); V.io.get = () => (window.__mute ? null : { ac, out }); window.__get = V.io.fetch; });
    };
    // (looks at every frame: is the voice's own line on the strip as long as it sounds? does it stop with the pause?)
    const watch = () => p.evaluate(() => { const V = window.__V, W = window.__W = { bad: [], seen: {}, open: 0, shut: 0, paused: 0 }; const f = () => { if (window.__W !== W) return; const k = V.now(), el = document.getElementById("smTalk"), l = V.level(); if (k && l !== null) { const s = V.sounding(); if (s) { W.seen[k] = 1; if (!el.classList.contains("on")) W.bad.push(k + ": no line"); if (ctxPaused()) W.paused++; l > 0.12 ? W.open++ : W.shut++; } } requestAnimationFrame(f); }; let was = 0; const ctxPaused = () => { const y = __lulu3d.ctx.paused; const r = y && was > 2; was = y ? was + 1 : 0; return r; }; f(); });
    const play = b => g(`(ctx.five.begin(1), ctx.five.talk.log.length = 0, ctx.five.play("${b}"))`), log = () => g(`ctx.five.talk.log.join(" ")`);
    await open(); await watch(); await play("hitch"); const four = "okay walking inthis dropit";
    await t.until(`__lulu3d.ctx.five.talk.log.length >= 1 && window.__V.sounding()`, "the first line is spoken", 90000);
    await g(`(ctx.paused = true, 1)`); await t.frames(12); const quiet = await p.evaluate(() => [window.__V.sounding(), window.__V.now()]); await t.frames(20); await g(`(ctx.paused = false, 1)`); await t.frames(4); const back = await p.evaluate(() => window.__V.sounding() || window.__V.now() !== "okay");
    t.check("a pause holds the voice, and then it goes on", !quiet[0] && quiet[1] === "okay" && back, JSON.stringify([quiet, back]));
    await t.until(`__lulu3d.ctx.five.talk.log.includes("dropit") && __lulu3d.ctx.five.talk.idle()`, "they talk", 90000); const w = await p.evaluate(() => ({ ...window.__W, log: window.__V.io.log }));
    t.check("every one of the four lines is spoken once, in order", w.log.slice(0, 4).join(" ") === four, w.log.join(" ")); t.check("the line is on the screen as long as somebody says it", !w.bad.length && !w.paused, JSON.stringify([w.bad.slice(0, 5), w.paused])); t.check("the mouth opens and shuts with the voice", w.open > 3 && w.shut > 0, JSON.stringify([w.open, w.shut]));
    // ── the switch ──
    const sw = await g(`(ctx.five.S.voices = false, 1)`); await p.evaluate(() => { window.__V.io.log.length = 0; }); await play("hitch"); await t.until(`__lulu3d.ctx.five.talk.log.join(" ").startsWith("${four}")`, "with the voices off the lines come as before", 90000); t.check("voices off: nobody speaks", sw === 1 && !(await p.evaluate(() => window.__V.io.log.length)));
    await g(`(ctx.five.S.voices = true, 1)`); await p.evaluate(() => { window.__mute = true; }); await play("hitch"); await t.until(`__lulu3d.ctx.five.talk.log.join(" ").startsWith("${four}")`, "the game muted: the same", 90000); t.check("muted: nobody speaks", !(await p.evaluate(() => window.__V.io.log.length)));
    // ── 2.5: "she—" breaks off, and the window is shut in silence ──
    await open(); await p.evaluate(() => { const V = window.__V, T = window.__T = []; let was = null; const f = () => { const k = V.sounding() ? V.now() : null, t = performance.now(); if (k !== was) { if (was) T.push([was, "end", t]); if (k) T.push([k, "go", t]); was = k; } requestAnimationFrame(f); }; f(); }); await g(`(ctx.five.begin(2), ctx.five.talk.log.length = 0, ctx.five.play("second"))`);
    await t.until(`__lulu3d.ctx.five.talk.log.includes("myearrings") && __lulu3d.ctx.five.talk.idle()`, "2.5 is played to its last line", 180000); const T2 = await p.evaluate(() => ({ T: window.__T, log: window.__V.io.log })), seen = T2.log.join(" "), at = (k, w) => (T2.T.find(q => q[0] === k && q[1] === w) || [0, 0, NaN])[2];
    t.check("every line of it is spoken, once and in order", seen.endsWith("makeleft bubbeshouse iknowit howknow fromsweater catchagain helloettie thismirel dontknow myearrings"), seen);
    t.check("nobody speaks between \"she—\", \"I don't know this woman.\" and \"She's wearing my earrings.\"", at("dontknow", "go") - at("thismirel", "end") > 150 && at("myearrings", "go") - at("dontknow", "end") > 150, JSON.stringify([at("dontknow", "go") - at("thismirel", "end"), at("myearrings", "go") - at("dontknow", "end")]));
    // ── the files are gone ──
    await open(); await p.evaluate(() => { window.__V.io.fetch = async () => null; }); await play("hitch"); await t.until(`__lulu3d.ctx.five.talk.log.join(" ").startsWith("${four}")`, "no recording comes: the lines come as before", 90000); t.check("…and nothing is spoken, nothing breaks", !(await p.evaluate(() => window.__V.io.log.length)) && (await log()).startsWith(four));
  },
};
