// 🔊 features/space/after/sound.js, without ears: every sound of a trip rendered offline through the game's own graph and measured (scripts/space/sound.js): the fires big, everything else small, nothing clips, and true silence after the cut.
const { spawn } = require("child_process"), path = require("path");
module.exports = { name: "spacesound", async run(t) {
  const r = await new Promise(ok => { const p = spawn(process.execPath, [path.join(__dirname, "../space/sound.js")], { stdio: ["ignore", "pipe", "pipe"] }); let o = ""; p.stdout.on("data", d => { o += d; }); p.stderr.on("data", d => { o += d; }); p.on("close", c => ok({ c, o })); });
  t.check("every sound of a trip is in its band", r.c === 0 && r.o.split("\n").length > 30, r.o.split("\n").filter(x => !x.startsWith("✓")).join(" | ").slice(0, 700)); t.check("the cut is silent", /✓ after the cut: nothing at all/.test(r.o));
} };
