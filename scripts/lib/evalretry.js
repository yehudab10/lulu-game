// A page.evaluate that survives ONE "Execution context was destroyed" (CI only, rare).
// On GitHub's machines an evaluate — always one that does `import("./js/core/dialog.js")…` — now and then fails with
// "Execution context was destroyed, most likely because of a navigation", though the page did NOT navigate (party3d's
// navigation log stays empty) and the game carries on where it was. careersbcba, careersnight and careersdashare
// failed on it on main and on branches alike (2026-12-15). The test then lost its place and every later check went red.
// So: that exact error → say so in the log (with how many times the page has loaded, and whether it crashed), wait a
// moment, run the SAME code once more. Any other error, or the same one twice, still fails the test as before.
const LOST = /Execution context was destroyed/;
const sleep = ms => new Promise(r => setTimeout(r, ms));

/** Watch a page for loads + a crash (for the log line); returns the evaluate. `label` names the page in the log. */
function evalRetry(page, label = "") {
  const seen = { loads: 0, crashed: false, retries: 0 };
  page.on("framenavigated", f => { if (f === page.mainFrame()) seen.loads++; });
  page.on("crash", () => { seen.crashed = true; });
  const ev = async (code, arg) => {
    try { return await page.evaluate(code, arg); }
    catch (e) {
      if (!LOST.test(String(e && e.message)) || seen.crashed) throw e;
      seen.retries++;
      console.log(`  · ${label ? label + ": " : ""}the page's script context went away mid-evaluate (page loads so far: ${seen.loads}; not a crash) — trying that once more`);
      await sleep(300);
      return page.evaluate(code, arg);
    }
  };
  ev.seen = seen;
  return ev;
}

module.exports = { evalRetry };
