// 🚫 NO LIST FROM IMA (the owner, 2026-12-23: "remove the imas list task … not sure it's what I want new players to see right away").
// The game as players have it (`&daylist=0`: features/day › LIST_ON): the first minutes, the phone and the way home without it.
module.exports = {
  name: "nolist",
  query: "&enable=all&daylist=0&firststart=1&randomCalls=0",
  save2d: null, save3d: { settings: { quality: "low" } },
  async run(t) {
    const g = t.game, clean = () => t.L(`(() => { const c = __lulu3d.ctx, txt = document.body.innerText || ""; return { chip: !!document.querySelector(".day-chip:not(.park-chip)"), beam: !!(c.scene.getObjectByName("DayBeacon") || {}).visible, active: c.day.active, list: c.day.list().length, line: c.day.imaLine(true), next: c.day.next(), words: /Ima.s list|Not today, Ima/i.test(txt) }; })()`);
    const ok = r => !r.chip && !r.beam && !r.active && !r.list && (!r.line || /^Good (Shabbos|Yom Tov)/.test(r.line)) && !r.next && !r.words;
    await t.click(/PLAY/);
    if (!await t.until(`__lulu3d.state === "footRun"`, "at her door", 90000)) return;
    const said = new Set(); for (let k = 0; k < 14; k++) { await t.frames(45); { const x = await t.L(`((__lulu3d.ctx.places.home.depart() || {}).line) || ""`); if (x) said.add(x); } if (k === 4) await t.shot("door"); }
    const a = await clean(); t.check("at the door: no line, no light column, no errands", ok(a), JSON.stringify(a));
    t.check("Ima sees her off and doesn't read out errands", said.size > 0 && ![...said].some(x => /while you're out|What's left|^Lulu! Today/i.test(x)), JSON.stringify([...said]).slice(0, 300));
    await t.L(`import("./js/core/ctx.js").then(m => { m.emit("stat", { id: "footChats", n: 2 }); m.emit("stat", { id: "pets", n: 1 }); return 1; })`); await t.frames(10);
    const b = await clean(); t.check("saying hi and petting a dog tick nothing off", ok(b), JSON.stringify(b));
    await t.L(`(__lulu3d.ctx.phone.openPhone("messages"), 1)`); await t.frames(30);
    const m = await t.L(`(document.querySelector("#lpApp") || document.body).innerText`); t.check("the phone's Messages: no list row", !/Ima.s list/i.test(m), m.slice(0, 200)); await t.shot("phone");
    await t.L(`(__lulu3d.ctx.phone.openPhone("map"), 1)`); await t.frames(30); await t.L(`(__lulu3d.ctx.phone.closePhone(), 1)`); await t.frames(20);
    const c = await clean(); t.check("still none after the phone", ok(c), JSON.stringify(c));
  },
};
