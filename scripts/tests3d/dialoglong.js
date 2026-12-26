// 💬 A LONG QUESTION AND LONG ANSWERS ON A PHONE (ci/bugs-touch): the line stopped at its fourth row, so what she was ASKED was never on the screen (upright, any
// phone), and an answer of three rows was squashed to one row's height with its words hanging out above and below.
const TEXT = "So you're the one with the pink car. Sit, sit. My nephew the dentist also has a car. Beige. Reliable. Nobody writes songs about it. What do you want to do about the matter of the herring?";
const OPTS = ["Yes. Take the whole thing, and the box it came in, please", "How much did you say that was again? (45 💰)", "Tell me about your nephew the dentist", "Something else…", "I'll think about it and come back", "Not now"];
module.exports = {
  name: "dialoglong", hasTouch: true, viewport: { width: 390, height: 844 }, query: "&enable=town,foot,world",
  save2d: { totalCoins: 500, ownedSkins: ["pink"], selectedSkin: "pink" }, save3d: { settings: { quality: "low" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = t.game; await g(`L3.startRun({ mode: "cruise", quick: true })`); if (!await t.until(`__lulu3d.state === "playing"`, "driving")) return;
    await g(`(ctx.foot.active || ctx.foot.start("droveOff", { noIntro: true, drivable: true }), true)`); await t.until(`__lulu3d.ctx.foot.active && __lulu3d.ctx.foot.phase === "walk"`, "on foot"); await t.page.touchscreen.tap(190, 250); await t.frames(4);
    // (TV mode on a phone: the answers had no height at all under the question — no way out)
    for (const [w, h, tv] of [[390, 844], [320, 568], [360, 740], [844, 390], [568, 320], [844, 390, 1], [568, 320, 1], [390, 844, 1], [1280, 720, 1]]) {
      await t.L(`(document.body.classList.toggle("tv", ${!!tv}), true)`); await t.page.setViewportSize({ width: w, height: h }); await t.frames(10);
      await t.L(`(import("./js/core/dialog.js").then(d => { window.__dl = null; d.choose("Mrs. Rabinowitz-Teitelbaum", ${JSON.stringify(TEXT)}, ${JSON.stringify(OPTS)}, { emoji: "👵" }).then(r => { window.__dl = r; }); }), true)`);
      await t.until(`[...document.querySelectorAll("#dialog.open .opt")].length === 6 && [...document.querySelectorAll("#dialog .opt")].every(e => e.style.visibility === "visible")`, "the answers are there", 20000); await t.frames(14);
      const r = await t.L(`(() => { const T = document.querySelector("#dialog .text"), O = document.querySelector("#dialog .opts"), a = T.getBoundingClientRect(), o = O.getBoundingClientRect(), W = document.createTreeWalker(T, 4); let last = null; while (W.nextNode()) if (W.currentNode.data.trim()) last = W.currentNode;
        const R = document.createRange(); R.setStart(last, Math.max(0, last.length - 8)); R.setEnd(last, last.length); const q = R.getBoundingClientRect(), k = [...O.children].map(b => { const l = b.querySelector(".dl-l"); return [b.offsetHeight, l.offsetHeight]; }), f = O.children[0].getBoundingClientRect();
        return { room: O.clientHeight, word: last.data.slice(-8), under: Math.round(q.bottom - a.bottom), over: Math.round(a.top - q.top), k, first: Math.round(f.top - o.top) }; })()`);
      t.check(`${w}×${h}: the end of the line, the question, can be read beside the answers`, /herring/.test(r.word) && r.under <= 2 && r.over <= 2, JSON.stringify(r));
      t.check(`${w}×${h}: every answer's words fit inside its button, the first one starts in view`, r.k.every(([b, l]) => l <= b) && r.first >= 0, JSON.stringify(r));
      t.check(`${w}×${h}${tv ? " in TV mode" : ""}: there is an answer to press`, r.room >= 44, JSON.stringify(r)); const up = await t.L(`(() => { const T = document.querySelector("#dialog .text"); if (T.scrollHeight <= T.clientHeight + 3) return true; T.scrollTop = 0; return T.scrollTop === 0; })()`); t.check(`${w}×${h}: a finger can pull the beginning back`, up);
      await t.L(`(import("./js/core/dialog.js").then(d => d.closeDialog()), true)`); await t.frames(6);
    }
    // the phone turned while the question is up: its end still to be read ("…thick books get audited" was hidden, with nothing to say so)
    await t.L(`(document.body.classList.remove("tv"), true)`); await t.page.setViewportSize({ width: 844, height: 390 }); await t.frames(10);
    await t.L(`(import("./js/core/dialog.js").then(d => { d.choose("Mrs. Rabinowitz-Teitelbaum", ${JSON.stringify("My sister, she should be well, asked me the very same thing on Tuesday, by the pickles. " + TEXT)}, ["Deal", "Not for me"], { emoji: "👵" }); }), true)`);
    await t.until(`[...document.querySelectorAll("#dialog.open .opt")].length === 2 && [...document.querySelectorAll("#dialog .opt")].every(e => e.style.visibility === "visible")`, "the answers are there", 20000); await t.frames(10);
    for (const [w, h] of [[390, 844], [844, 390], [320, 568]]) {
      await t.page.setViewportSize({ width: w, height: h }); await t.frames(16);
      const e = await t.L(`(() => { const T = document.querySelector("#dialog .text"); return { left: Math.round(T.scrollHeight - T.clientHeight - T.scrollTop), full: T.scrollHeight, seen: T.clientHeight }; })()`); t.check(`the phone turned to ${w}×${h} with the question up: its end is in view`, e.left <= 3, JSON.stringify(e));
    }
    await t.L(`(import("./js/core/dialog.js").then(d => d.closeDialog()), true)`); await t.frames(6);
    // B on a controller takes the way out, however it is worded; it never picks an answer that decides something
    for (const [opts, want] of [[["What's for sale?", "💬 Just saying hi"], 1], [["Work here", "Not yet"], 1], [["A coffee", "Tea", "Nothing, thanks"], 2], [["Just saying hi", "What's for sale?"], null], [["Tell him", "Tell nobody"], null], [["Play a hand", "Stand up"], 1], [["Take him along", "Leave him there"], null]]) {
      await t.L(`(import("./js/core/dialog.js").then(d => { window.__dl = null; d.choose("Malka", "Nu?", ${JSON.stringify(opts)}).then(r => { window.__dl = r; }); }), true)`);
      await t.until(`document.querySelectorAll("#dialog.open .opt").length === ${opts.length} && [...document.querySelectorAll("#dialog .opt")].every(e => e.style.visibility === "visible")`, "the answers are there", 20000); await t.frames(4); await t.tap(1); await t.frames(12);
      const got = await t.L("window.__dl"); t.check(`B at "${opts.join(" / ")}": ${want == null ? "she still chooses" : opts[want]}`, got === want, String(got));
      await t.L(`(import("./js/core/dialog.js").then(d => d.closeDialog()), true)`); await t.frames(6);
    }
  },
};
