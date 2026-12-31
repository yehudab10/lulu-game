// (measuring, not a test: gone before this lands)
const R = require("../smooth/roundab.js");
module.exports = { name: "roundabtime", fast: false, query: "", viewport: { width: 320, height: 200 }, async run(t) {
  await t.page.goto("about:blank").catch(() => { }); const B = R.base("e505e14343a51c512a9e866d879474c6d9661ca0"), env = { PERFROUTE_ROUNDS: "2" };
  for (const [root, tag] of [[B, "time-main"], [require("path").resolve(__dirname, "../.."), "time-here"]]) { const s = await R.run(root, tag, env); t.check(tag + " played", /LONGEST FRAMES/.test(s) && !/SKIPPED/.test(s), (s.match(/SKIPPED[\s\S]*/) || [s.slice(-500)])[0].slice(0, 500)); }
} };
