// 🎲 The Dent takes ONE block face and nothing else (ci/cinema): every other house in Midwood stands where it stood with the Dent off (players own them by their place: `town:lx:lz`).
module.exports = {
  name: "cinemadice", query: "&enable=town,foot,interiors,cinema,homes", save2d: {}, save3d: { settings: { quality: "low" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const list = () => t.page.evaluate(async () => { const until = f => new Promise(res => { const i = setInterval(() => { try { if (f()) { clearInterval(i); res(); } } catch (e) { /* not yet */ } }, 100); }); await until(() => window.__lulu3d.ctx.town.load); const c = window.__lulu3d.ctx; await until(() => c.state && c.state !== "boot"); c.town.load("midwood"); await until(() => c.town.loaded("midwood")); c.town.enter({ town: "midwood", speed: 0 }); await until(() => c.town.active); const H = c.town.homes || [], S = c.town.stores || [], f = L => [...(typeof L === "function" ? L() : L)].map(h => `${h.key || ""}:${Math.round(h.x)}:${Math.round(h.z)}`); return { homes: f(H), stores: f(S), dent: c.town.spot("dent") }; });
    const url = t.page.url(), a = await list(); await t.page.goto(url + "&cinema=0"); await t.page.waitForTimeout(500); const b = await list();
    const diff = (x, y) => { const s = new Set(y); return x.filter(q => !s.has(q)); }, D = a.dent, onFace = q => { const [, x, z] = q.split(":").map(Number); return D && Math.abs(x - D.cx) < 20 && Math.abs(z - D.cz) < 16; };
    const gone = diff(b.homes, a.homes).filter(q => !onFace(q)), extra = diff(a.homes, b.homes).filter(q => !onFace(q)), st = diff(b.stores, a.stores);
    console.log("homes", a.homes.length, "without the Dent", b.homes.length, "moved elsewhere", gone.length, extra.length, "stores gone", st.length, "on the face", diff(b.homes, a.homes).filter(onFace).length);
    t.check("the lists are real, the Dent is in one of them", a.homes.length > 40 && b.homes.length > 40 && !!a.dent && !b.dent, [a.homes.length, b.homes.length]);
    t.check("no other house moved, no store went", !gone.length && !extra.length && !st.length, [gone.slice(0, 5), extra.slice(0, 5), st.slice(0, 5)]);
  },
};
