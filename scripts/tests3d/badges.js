// 🏅 Name badges (features/accounts/badges.js; the owner, 2026-12-04: a QA-tester badge for "Shloims and all similar
// account names", an admin badge for "Yehuda"). A badge hangs on a USERNAME (they only come from the server):
//   • who gets one: Shloims / shloims_2 / TheShloimy (QA) · Yehuda in any spelling the server treats as the same name
//     (admin) — and nobody else: not "Yehuda2", not a made-up label, not "Lulu"
//   • one string everywhere ("Shloims 🧪 QA"); `split` takes the tail off again; `html` is safe + a pill
//   • the name tag over a car draws the pill (its colour is really on the canvas; a plain name has none)
//   • another player's verified name comes out of multiplayer's labelFor with its badge; a stranger's label never does
//   • her own ⚙️ row + name card show her badge and say what it's for
module.exports = {
  name: "badges",
  query: "&enable=multiplayer,party,friends",
  viewport: { width: 640, height: 360 },
  save2d: { totalCoins: 500, cruiseUnlocked: true, cruisePlayed: true },
  save3d: { best: 1000, settings: { quality: "low" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = t.game;
    const ids = await g(`["Shloims", "shloims_2", "TheShloimy", "Sh1oims", "Yehuda", "yehuda", "Y_ehuda", "Yehuda2", "Yehudah", "Lulu", "Kugel Kid #37", "Shloims 🧪 QA", "", null]
      .map(n => { const b = ctx.accounts.badgeOf(n); return b ? b.id : "-"; }).join(",")`);
    t.check("who gets a badge", ids === "qa,qa,qa,qa,admin,admin,admin,-,-,-,-,-,-,-", ids);
    const tag = await g(`[ctx.accounts.tagged("Shloims"), ctx.accounts.tagged("Yehuda"), ctx.accounts.tagged("Lulu"), ctx.accounts.tagged("Pink 56")].join("|")`);
    t.check("one string everywhere", tag === "Shloims 🧪 QA|Yehuda 🛡️ ADMIN|Lulu|Pink 56", tag);
    const sp = await g(`(() => { const a = ctx.accounts.splitBadge("👯 Shloims 🧪 QA"), b = ctx.accounts.splitBadge("Pink 56"), c = ctx.accounts.splitBadge(" 🧪 QA");
      return [a.name, a.badge && a.badge.id, b.name, String(b.badge), String(c.badge)].join("|"); })()`);
    t.check("split takes the tail off (and a bare tail is no badge)", sp === "👯 Shloims|qa|Pink 56|null|null", sp);
    const h = await g(`ctx.accounts.badgeHtml("Yehuda") + "~" + ctx.accounts.badgeHtml("<b>x</b>")`);
    t.check("html: a pill, and safe", /^Yehuda <span class="name-badge"[^>]*>🛡️ ADMIN<\/span>~&lt;b&gt;x&lt;\/b&gt;$/.test(h), h);

    // the name tag over a car: the pill's own colour is on the canvas
    const px = await g(`(async () => { const { NameTag } = await import("./js/features/party/remote.js");
      const count = (name, rgb) => { const nt = new NameTag(); nt.set(name, "#ff4fa3", {}); const d = nt.c.getContext("2d").getImageData(0, 0, 512, 112).data; let n = 0;
        for (let i = 0; i < d.length; i += 4) if (Math.abs(d[i] - rgb[0]) < 12 && Math.abs(d[i + 1] - rgb[1]) < 12 && Math.abs(d[i + 2] - rgb[2]) < 12 && d[i + 3] > 200) n++;
        const out = [n, nt.badge]; nt.dispose(); return out; };
      return [count("Shloims 🧪 QA", [39, 211, 178]), count("Shloims", [39, 211, 178]), count("Yehuda 🛡️ ADMIN", [255, 197, 49]), count("ABCDEFGHIJKLMNOP 🛡️ ADMIN", [255, 197, 49])]; })()`);
    t.check("name tag: a QA pill", px[0][0] > 600 && px[0][1] === "qa", JSON.stringify(px));
    t.check("name tag: a plain name has none", px[1][0] === 0 && px[1][1] === null, JSON.stringify(px));
    t.check("name tag: an ADMIN pill, also beside the longest name", px[2][0] > 1200 && px[2][1] === "admin" && px[3][0] > 1200, JSON.stringify(px));

    // another player's verified name → with its badge; a stranger's label → never
    const lab = await g(`(async () => { const NET = await import("./js/features/multiplayer/net.js"); const real = ctx.accounts.ghostName;
      ctx.accounts.ghostName = (room, rid, t) => (t === "T1" ? "Shloims" : t === "T2" ? "Mendy" : null);
      const out = [NET.labelFor({ id: "a1", un: "T1", sk: "pink" }), NET.labelFor({ id: "a2", un: "T2", sk: "pink" }), NET.labelFor({ id: "a3", un: "T9", sk: "pink", raw: "Yehuda" })];
      ctx.accounts.ghostName = real; return out; })()`);
    t.check("a verified name carries its badge", lab[0] === "Shloims 🧪 QA" && lab[1] === "Mendy", JSON.stringify(lab));
    t.check("a name off the wire never gets one", !/ADMIN|QA|Yehuda/.test(lab[2]), JSON.stringify(lab));

    // her own name: the ⚙️ row + the card
    await g(`(ctx.player.setName("Yehuda"), true)`);
    const card = await g(`(async () => { const U = await import("./js/features/accounts/ui.js"); U.accountCard(() => {}); const c = document.getElementById("screenCard");
      return c ? c.innerHTML : ""; })()`);
    t.check("her own card shows the badge + what it's for", /name-badge[^>]*>🛡️ ADMIN</.test(card) && /Admin: this is your game/.test(card), card.slice(0, 400));
    if (t.shot) await t.shot("card");
    // (a picture of the two tags, for the report)
    await g(`(async () => { const { NameTag } = await import("./js/features/party/remote.js"); const box = document.createElement("div");
      box.id = "badgeShot"; box.style.cssText = "position:fixed;left:0;top:0;z-index:99999;background:#3a6ea5;padding:16px;display:flex;flex-direction:column;gap:8px";
      for (const [n, c] of [["Shloims 🧪 QA", "#3fa9f5"], ["Yehuda 🛡️ ADMIN", "#ff4fa3"], ["Zippy_Latke", "#ffd23f"]]) { const nt = new NameTag(); nt.set(n, c, {}); nt.c.style.width = "384px"; box.appendChild(nt.c); }
      document.body.appendChild(box); return true; })()`);
    if (t.shot) await t.shot("tags");
    await g(`(document.getElementById("badgeShot").remove(), ctx.player.setName(null), true)`);
  },
};
