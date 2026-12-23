// 🧭 PURPOSE, stage 3c — HESHY'S ALIBI in court (features/purpose/gifts.js × features/law/court.js › EVENT_HOOKS):
//   • the hook answers only when he OWES her one, none was used in the last 7 real days, and the hearing is her own, alone
//   • in a real hearing with two counts: Heshy takes the stand, the LIGHTEST count leaves the sheet, the judge says which,
//     the fine is law's own sum on what's left; then it's spent
//   • with ONE count nothing is dropped (it can never empty a sheet); a partners' / party hearing: no alibi
// (→ smoke-shots/3d-purpose3court-*.png with --shots; the looked-at ones are copied to 3d/docs/qa/purpose3-*.png)
const D = `ctx.law._dbg`;
module.exports = {
  name: "purpose3court",
  viewport: { width: 390, height: 844 },
  query: "&enable=law,interiors,foot,purpose,perks,phone",
  save2d: { totalCoins: 5000, cruiseUnlocked: true, cruisePlayed: true, convictions: 0, wanted: [] },
  save3d: { settings: { quality: "low" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = c => t.game(c);
    const GD = `ctx.purpose.debug.GIFTS`;
    const CELL = `__lulu3d.state === "lawJail" && !!document.querySelector("#lawCourtBtn")`;
    const seen = [];
    async function talk(untilCode, label, pickRe = null, max = 400) {
      for (let i = 0; i < max; i++) {
        if (await t.L(untilCode)) return true;
        const txt = await t.L(`(document.querySelector("#dialog.open") || { textContent: "" }).textContent.slice(0, 160)`);
        if (txt && seen[seen.length - 1] !== txt) seen.push(txt);
        if (/HESHY/.test(txt) && !seen.shot) { seen.shot = true; await t.frames(30); for (const [w, h] of [[390, 844], [844, 390]]) { await t.page.setViewportSize({ width: w, height: h }); await t.frames(10); await t.shot(`ha-heshy-on-the-stand-${w}x${h}`); } await t.page.setViewportSize({ width: 390, height: 844 }); await t.frames(4); }
        const opts = await t.L(`[...document.querySelectorAll("#dialog .opt")].filter(b => b.style.visibility !== "hidden").map(b => b.textContent)`);
        if (opts.length) { const idx = pickRe ? Math.max(0, opts.findIndex(o => pickRe.test(o))) : 0; await t.L(`[...document.querySelectorAll("#dialog .opt")].filter(b => b.style.visibility !== "hidden")[${idx}].click()`); }
        else await t.tap(0);
        await t.frames(4);
      }
      t.check(label, false, "never got there"); return false;
    }
    await t.until(`__lulu3d.state === "title"`, "title", 90000);
    t.check("stage 3c on", await g(`ctx.purpose.stage(3) && ctx.purpose.stage("3c")`));
    // ── the hook, by itself ──
    const hook = (charges, solo) => g(`(() => { const evs = ${GD}.EVENT_HOOKS.map(h => h({ charges: ${JSON.stringify(charges)} }, { solo: ${solo} })), ev = evs.find(e => e && e.id === "heshy"); return ev ? { id: ev.id, drop: ev.drop, n: ev.lines.length } : null; })()`);
    await g(`(${GD}.G.heshy = 0, ${GD}.G.heshyUsed = 0, true)`);
    t.check("he owes her nothing: no alibi", (await hook(["A", "B"], true)) === null);
    await g(`(${GD}.G.heshy = 1, true)`);
    const ev = await hook(["A", "B"], true);
    t.check("he owes her one, her own hearing: Heshy's event, dropping one count", !!ev && ev.id === "heshy" && ev.drop === 1 && ev.n === 3, JSON.stringify(ev));
    t.check("…not in a shared hearing (co-defendants / a party)", (await hook(["A", "B"], false)) === null);
    await g(`(${GD}.G.heshyUsed = Date.now() - 3 * 86400000, true)`);
    t.check("…not within 7 real days of the last one", (await hook(["A", "B"], true)) === null);
    await g(`(${GD}.G.heshyUsed = Date.now() - 8 * 86400000, true)`);
    t.check("…after 7 days: yes again", !!(await hook(["A", "B"], true)));
    // ── a real hearing: two counts ──
    await g(`(L3.startRun({ mode: "cruise", quick: true }), true)`);
    await t.until(`__lulu3d.state === "playing"`, "a run", 60000);
    const w = await t.L(`import("./js/features/law/rules.js").then(m => ({ gta: m.chargeWeight("GRAND THEFT AUTO"), joy: m.chargeWeight("JOYRIDING"), both: m.bountyFor(["GRAND THEFT AUTO", "JOYRIDING"]), one: m.bountyFor([m.chargeWeight("GRAND THEFT AUTO") >= m.chargeWeight("JOYRIDING") ? "GRAND THEFT AUTO" : "JOYRIDING"]) }))`);
    const light = w.gta >= w.joy ? "JOYRIDING" : "GRAND THEFT AUTO";
    await g(`(${D}.FORCE.quietCourt = true, ${D}.FORCE.verdict = "fine", ctx.law.arrest(["GRAND THEFT AUTO", "JOYRIDING"], { skipCinematic: true }), true)`);
    await talk(CELL, "booked");
    await g(`(document.querySelector("#lawCourtBtn").click(), true)`);
    await t.until(`__lulu3d.state === "lawCourt"`, "to court", 30000);
    await talk(`["lawExit", "intro", "playing", "interior", "footRun"].includes(__lulu3d.state)`, "the hearing ends", /Not guilty|not guilty|Innocent|innocent/);
    const v = (await g(`${D}.log.filter(e => e.ev === "law:verdict")`)).slice(-1)[0] || {};
    const said = seen.join(" | ");
    t.check("Heshy took the stand (a quiet court still hears him)", /floatie/.test(said), said.slice(-400));
    const named = (said.match(/One count — (.+?) — is reduced to a WARNING/) || [])[1] || "";
    const sums = await t.L(`import("./js/features/law/rules.js").then(m => ({ left: m.bountyFor(${JSON.stringify(v.charges || [])}, 0), withIt: m.bountyFor(${JSON.stringify((v.charges || []).concat(named ? [named] : []))}, 0), wN: m.chargeWeight(${JSON.stringify(named)}), wMin: Math.min(...${JSON.stringify(v.charges || ["x"])}.map(c => m.chargeWeight(c))) }))`);
    t.check(`one count left the sheet and the judge said which ("${named}"); it was the lightest; the sheet isn't empty`, !!named && Array.isArray(v.charges) && v.charges.length >= 1 && !v.charges.includes(named) && sums.wN <= sums.wMin, JSON.stringify({ v, sums }));
    t.check(`the fine is law's own sum on what's left (${v.fine} = ${sums.left}; with the dropped count it would be ${sums.withIt})`, v.verdict === "fine" && v.fine === sums.left && sums.left <= sums.withIt);
    void light; void w;
    t.check("with ONE count on the sheet law drops nothing (the rule is in law/court.js: ≥ 2)", await t.L(`fetch("./js/features/law/court.js").then(r => r.text()).then(src => /ev\\.drop && court\\.charges\\.length >= 2/.test(src))`));
    t.check("spent: he doesn't owe her any more", await g(`${GD}.G.heshy === 0 && ${GD}.G.heshyUsed > Date.now() - 600000 && !ctx.purpose.gifts.alibi()`));
  },
};
