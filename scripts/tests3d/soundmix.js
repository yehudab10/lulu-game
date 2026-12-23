// 🔊 THE SOUND MIX (scripts/soundmix.js, audio.js › sharedAudio): every synthesized sound of the game rendered and measured on one scale.
//   • each sits in its band: only the few big moments are loud, nothing meant to be heard is a whisper, nothing clips
//   • the whole game sounds through ONE AudioContext (23 features had their own: an iPhone gives a page only a few)
//   • …so an ad's hold really holds everything, a feature that wakes the sound up included, and Sound off mutes them all
const { spawn } = require("child_process"), path = require("path"), fs = require("fs");
module.exports = { name: "soundmix", async run(t) {
  const r = await new Promise(ok => { const p = spawn(process.execPath, [path.join(__dirname, "../soundmix.js")], { stdio: ["ignore", "pipe", "pipe"] }); let o = "", e = ""; p.stdout.on("data", d => { o += d; }); p.stderr.on("data", d => { e += d; }); p.on("close", c => ok({ c, o, e })); });
  t.check("every sound is in its band", r.c === 0 && r.o.split("\n").length > 200, r.e.slice(0, 600));
  const own = []; (function walk(d) { for (const f of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, f.name); if (f.isDirectory()) walk(p); else if (p.endsWith(".js") && !/3d\/js\/audio\.js$/.test(p) && /new \(?(window\.)?(webkit)?AudioContext|new AC\(/.test(fs.readFileSync(p, "utf8"))) own.push(p.replace(/.*3d\/js\//, "")); } })(path.join(__dirname, "../../3d/js"));
  t.check("no file opens an AudioContext of its own (audio.js › sharedAudio)", !own.length, own.join());
  await t.page.mouse.click(5, 5); await t.frames(4);
  const s = await t.page.evaluate(async () => { const A = await import("./js/audio.js"), nap = ms => new Promise(r => { const c = new MessageChannel(), t0 = performance.now(); c.port1.onmessage = () => (performance.now() - t0 > ms ? r() : c.port2.postMessage(0)); c.port2.postMessage(0); });
    const ac = A.sharedAudio(); if (!ac) return null; await nap(200); const a = ac.state; A.holdAll(true); await nap(200); ac.resume(); await nap(200); const b = ac.state; A.holdAll(false); await nap(300); return { a, b, c: ac.state, out: !!A.sharedOut() }; });
  t.check("an ad on screen: silent, even if a feature tries to wake the sound; then it goes on", !!s && s.a === "running" && s.b === "suspended" && s.c === "running" && s.out, JSON.stringify(s));
} };
