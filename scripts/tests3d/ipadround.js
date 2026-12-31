// 🍏 A PLAYER'S ROUND ON AN iPad (ci/ipad-smooth): the drive of scripts/perfroute.js › the "ipad" leg, on a machine of its own.
const { spawn } = require("child_process"), path = require("path"), ROOT = path.resolve(__dirname, "../..");
module.exports = {
  name: "ipadround", fast: false, query: "", viewport: { width: 320, height: 200 },
  async run(t) {
    await t.page.goto("about:blank").catch(() => { });
    const out = await new Promise(res => { let s = ""; const c = spawn(process.execPath, ["scripts/perfroute.js"], { cwd: ROOT, env: Object.assign({ PERFROUTE_PR: "0.3", PERFROUTE_ROUNDS: "2" }, process.env, { PERFROUTE_LEGS: "ipad", PERFROUTE_SHOTS: path.join(ROOT, "smoke-shots", "ipadround"), PERFROUTE_OUT: path.join(ROOT, "smoke-shots", "ipadround.json") }) });
      for (const p of [c.stdout, c.stderr]) p.on("data", d => { s += d; process.stdout.write(d); }); c.on("close", () => res(s)); });
    t.check("the whole round is played", /LONGEST FRAMES/.test(out) && !/SKIPPED/.test(out), (out.match(/SKIPPED[\s\S]*/) || [""])[0].slice(0, 600));
  },
};
