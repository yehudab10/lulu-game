// 🧾 ci/freedom (golden rule 14) — the points class's "come back in N days" (features/dmv): Mrs. Glick says it, and Mendy in
// the waiting row sells a laminated "certificate" (exactly its price): the points come off — until a hearing spots it
// (law/court.js › EVENT_HOOKS): the points go back on + FORGERY waits on her file. The first option waits (nothing spent).
// Shabbos: Mrs. Glick's line only. FREEDOM_PICS=1 → 3d/docs/qa/freedom-dmv-cert-<side>.png
const path = require("path");
module.exports = {
  name: "dmvcert",
  viewport: { width: 844, height: 390 },
  query: "&enable=town,law,atmos,cityhall,cameras,phone,places,foot,parking,dmv,react",
  save2d: { totalCoins: 500, cruiseUnlocked: true, ownedSkins: ["pink"], selectedSkin: "pink", convictions: 0, offenses: 0, wanted: [] },
  save3d: { settings: { quality: "low" } },
  async run(t) {
    const g = t.game, D = `ctx.dmv.debug`;
    const coins = () => t.L(`import("./js/core/save.js").then(m => m.wallet.coins)`);
    const emit = (ev, d) => t.L(`import("./js/core/ctx.js").then(m => (m.emit(${JSON.stringify(ev)}, ${JSON.stringify(d)}), true))`);
    const date = d => t.L(`import("./js/features/seasons/calendar.js").then(m => (m.setDate(${JSON.stringify(d)}), true))`);
    await date("2026-11-24T11:00");
    await g(`L3.startRun({ mode: "cruise", quick: true })`);
    await t.until(`__lulu3d.state === "playing"`, "a run", 30000);
    await g(`(ctx.town.load("midwood"), true)`);
    if (!await t.until(`__lulu3d.ctx.town.loaded("midwood")`, "Midwood loads", 90000)) return;
    await g(`ctx.town.enter({ town: "midwood", speed: 0 })`);
    await t.until(`__lulu3d.ctx.town.active`, "into Midwood", 8000);
    await g(`(ctx.foot.start("parked", { noIntro: true }), true)`);
    await t.until(`__lulu3d.state === "footRun"`, "on foot", 8000);
    await g(`(ctx.cameras.debug.S.tickets = [], ${D}.S.recs = [], ${D}.S.spent = {}, ${D}.S.forged = {}, ${D}.S.certs = 0, ${D}.S.susp = null, true)`);
    await emit("law:verdict", { verdict: "fine", charges: ["SPEEDING"] });
    await emit("law:verdict", { verdict: "fine", charges: ["SPEEDING"] });
    const pts = () => g(`ctx.dmv.points()`);
    const p0 = await pts();
    t.check(`two speeding fines: ${p0} points`, p0 === 6);
    await g(`(${D}.S.classAt = ${D}.LC.today(), true)`);     // (she sat the class today)
    await g(`ctx.dmv.enter()`);
    if (!await t.until(`__lulu3d.state === "interior" && window.__interiors && __interiors.room && __interiors.room.ready && __interiors.room.def.id === "dmv"`, "inside the DMV", 60000)) return;
    await t.frames(20);
    const R = `window.__interiors.room`;
    const opts = () => t.L(`document.querySelector("#dialog.open") ? [...document.querySelectorAll("#dialog.open .opt")].filter(b => b.style.visibility !== "hidden").map(b => b.textContent) : []`);
    const pickOpt = k => t.L(`(b => b && b.click())([...document.querySelectorAll("#dialog.open .opt")].filter(b => b.style.visibility !== "hidden")[${k}])`);
    const drain = async () => { for (let i = 0; i < 40 && await g(`ctx.dialogOpen`); i++) { if ((await opts()).length) return; await t.tap(0); await t.frames(3); } };
    const waitOpts = async () => { for (let i = 0; i < 60; i++) { const o = await opts(); if (o.length) return o; await t.frames(3); } return []; };
    const klass = () => g(`(${D}.OF.klass(${R}, { emoji: "🪪", color: "#37474F", person: ${R}.byId.clerk }), true)`);
    // 1. the first option waits
    const c0 = await coins();
    await klass();
    const o = await waitOpts();
    t.check(`"come back in N days" is Mrs. Glick's — with a way round (${o.join(" · ")})`, /next week/.test(o[0] || "") && /certificate/.test(o[1] || "") && /25/.test(o[1] || ""));
    if (process.env.FREEDOM_PICS === "1") { const DIR = path.join(__dirname, "..", "..", "3d", "docs", "qa"); await g(`(${R}.lulu.obj.position.set(-1.5, 0, 1.2), ${R}.updateCamera(0, true), true)`); for (const [w, h, side] of [[844, 390, "844x390"], [390, 844, "390x844"]]) { await t.page.setViewportSize({ width: w, height: h }); await t.frames(12); await t.page.screenshot({ path: path.join(DIR, `freedom-dmv-cert-${side}.png`) }); } await t.page.setViewportSize({ width: 844, height: 390 }); }
    await pickOpt(0); await drain();
    t.check("‹ wait: nothing spent, the points stay", await coins() === c0 && await pts() === p0);
    // 2. the certificate
    await klass(); await waitOpts(); await pickOpt(1);
    // (paid = done: walking out or a reload while Mendy is still whispering must not eat her 25 coins)
    await t.until(`document.querySelector("#dialog.open") && /laminated/i.test(document.querySelector("#dialog").textContent)`, "Mendy's whisper", 8000);
    t.check("🧾 while he's still whispering: paid AND already on her file", await coins() === c0 - 25 && await pts() < p0);
    await drain();
    const p1 = await pts();
    t.check(`🧾 a certificate: exactly 25, the points come off (${p0} → ${p1})`, await coins() === c0 - 25 && p1 < p0 && await g(`${D}.LC.forgedNow()`));
    t.check("…the real class's week is untouched", await g(`${D}.LC.classIn() > 0`));
    // 3. a hearing spots it
    await g(`(${D}.CERT.force = true, true)`);
    const hit = await t.L(`import("./js/features/law/court.js").then(m => { for (const h of m.EVENT_HOOKS) { const e = h({}, { solo: true }); if (e && e.id === "dmvCert") { e.played(); return e.lines.map(l => l.text).join(" "); } } return ""; })`);
    t.check(`⚖️ a hearing spots the laminated certificate ("${hit.slice(0, 70)}")`, /laminated/i.test(hit));
    t.check("…the points go back on", await pts() === p0 && !await g(`${D}.LC.forgedNow()`));
    t.check("…and FORGERY waits on her file", await g(`ctx.law.warrants.some(c => /FORGERY/.test(c))`));
    await g(`(${D}.CERT.force = false, true)`);
    t.check("a hearing that doesn't spot it brings nothing", await t.L(`import("./js/features/law/court.js").then(m => !m.EVENT_HOOKS.some(h => { const e = h({}, { solo: true }); return e && e.id === "dmvCert"; }))`));
    // 4. Shabbos
    await date("2026-11-28T11:00");
    await klass(); await t.frames(10);
    const o2 = await opts();
    t.check("Shabbos: Mrs. Glick's line, no certificate on offer", !o2.some(x => /certificate/.test(x)));
    await drain();
    await date("2026-11-24T11:00");
    t.check("never a coin out", await coins() <= c0);
  },
};
