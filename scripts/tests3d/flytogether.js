// 👯✈️ FLYING TOGETHER (features/abroad/fly.js; owner 2026-12-27: "2 min boarding and seating … allow friends to go together"): two pages, the local relay.
// A has a ticket, B stands by on the same flight. A's plane waits for B; side by side; one take-off, one landing (asleep only when both are); the
// group is still the group in Israel. Home: A tells them to go without B, and the group parts. FT_PART=out,home.
const F = require("../lib/doorfriends.js"), S = F.S, PORT = 34000 + ((process.pid + 11) % 20000);
const Q = `&enable=${S.ENABLE},airport,abroad&abroad=1&randomCalls=0&mpurl=${encodeURIComponent(`ws://127.0.0.1:${PORT}`)}`;
const R = `window.__interiors.room`, D = `window.__abroad.debug`;
module.exports = {
  name: "flytogether", viewport: { width: 640, height: 360 }, query: Q, save2d: Object.assign({}, F.SAVE, { totalCoins: 9000, mpName: "Kugel Kid" }), save3d: F.S3,
  run: t => F.run(t, PORT, Q, async (A, B) => {
    const both = [A, B], room = id => `ctx.state === "interior" && ${R} && ${R}.ready && ${R}.def.id === "${id}"`;
    const talk = async (P, done, label, re = null, max = 140) => {
      for (let i = 0; i < max; i++) {
        if (await P.game(done)) return true;
        const did = await P.game(`(() => { const o = [...document.querySelectorAll("#dialog .opt")].filter(b => b.style.visibility !== "hidden"); if (o.length) { const b = ${re ? `o.find(x => ${re}.test(x.textContent))` : "null"}; if (b) { b.click(); return 1; } return 0; } const d = document.getElementById("dialog"); if (ctx.dialogOpen && d) { d.click(); return 1; } return 0; })()`);
        await P.frames(did ? 6 : 10);
      }
      t.check(label, false, "never: " + done + " · " + await P.game(`(document.getElementById("dialog") || {}).textContent || ""`)); return false;
    };
    const use = (P, id) => P.game(`(() => { const r = ${R}, h = r.hots.find(h => h.id === "${id}"), o = r.lulu.obj; o.position.x = h.x; o.position.z = h.z; r.use(h); return true; })()`);
    const tube = async (P, next, label) => {          // (she walks it behind the passengers ahead: a step at a time)
      if (!await P.until(room("tkaBridge"), `${label}: in the tube`, 90000)) return false;
      await P.frames(20);
      for (let i = 0; i < 260; i++) { if (!await P.game(`${room("tkaBridge")}`)) break; await P.game(`(() => { const r = ${R}, o = r.lulu.obj.position; o.z += r.data.on ? -0.35 : 0.35; return true; })()`); await P.frames(6); }
      return P.until(room(next), `${label}: → ${next}`, 90000);
    };
    const sync = async (sec, who = both) => { for (const P of who) await P.game(`(${D}.skip(ctx.abroad.status().left - ${sec}), true)`); };
    const cab = P => P.game(`(() => { const d = ${R}.data, p = ${R}.lulu.obj.position; return { ph: d.phase, t: d.t, x: p.x, z: p.z, seat: ctx.abroad.status().seat, pals: ${D}.FLY.pals(d.f.k, d.dir).length, mates: ctx.together.debug.room().mates }; })()`);

    for (const P of both) { await P.game(`L3.startRun({ mode: "cruise", quick: true })`); if (!await P.until(`ctx.state === "footRun" || ctx.state === "playing"`, `${P.label}: out`, 90000)) return; await P.game(S.CALM); }
    const h = await F.host(t, A); if (!h) return;
    await B.game(`(ctx.party.join(${JSON.stringify(h.code)}, { with: ${JSON.stringify(h.uid)} }), true)`);
    for (const P of both) if (!await P.until(`ctx.party.players.length === 2 && ctx.party.activity.k === "roam" && !ctx.party.joining`, `${P.label}: a group of two`, 60000)) return;
    for (const P of both) { await P.game(`(${D}.reset(), ${D}.passport(), true)`); await P.game(`(ctx.airport.terminal.enter(), true)`); if (!await P.until(room("terminal"), `${P.label}: at JFK`, 90000)) return; await P.frames(30); }
    const k = await A.game(`ctx.abroad.onSale("out")[0].k`), kb = await B.game(`ctx.abroad.onSale("out")[0].k`);
    t.check("the same departures on both screens", k === kb, `${k} ${kb}`);
    t.check("A buys", await A.game(`ctx.abroad.buy(${k}, "economy").ok`));
    t.check("B sees that A is on it", await B.until(`${D}.FLY.pals(${k}, "out").length === 1`, "B: A's flight", 20000) && /Kugel Kid/.test(await B.game(`${D}.FLY.names(${D}.FLY.pals(${k}, "out"))`)));
    // A: stamped, at the gate. B: missed the one before, on standby for this one
    await A.game(`(${D}.TK.advance("passport", ${D}.TK.seatFor(${k}, "economy")), ${R}.data.side = "air", true)`);
    await B.game(`(ctx.abroad.buy(${k}, "economy"), ${D}.TK.advance("passport"), Object.assign(${D}.S.ticket.out, { standby: true, group: 4, seat: "SBY" }), ${R}.lulu.obj.position.set(${R}.hots.find(h => h.id === "gateDesk").x, 0, ${R}.hots.find(h => h.id === "gateDesk").z), ${R}.data.side = "air", true)`);
    await sync(300, [A]); await A.frames(20);          // (B's clock stands back: A's walk down the tube takes real minutes on a slow machine)
    await use(A, "gateDesk"); if (!await talk(A, room("tkaBridge"), "A: boards")) return;
    if (!await tube(A, "tkaCabin", "A boards")) return; await A.frames(60);
    let a = await cab(A);
    t.check("A sits: the door stays open for B, the plane hasn't gone", a.ph === "boarding" && a.t === 0, JSON.stringify(a));
    t.check("…and her ✋ says who they wait for", /Boarding · waiting for /.test(await A.game(`(h => typeof h.label === "function" ? h.label() : h.label)(${R}.hots.find(h => h.id === "flight"))`)));
    await use(A, "flight"); await A.until(`document.querySelectorAll("#dialog .opt").length > 1`, "A: the menu", 10000); await A.frames(20);
    t.check("…with a way to go without her", await A.game(`[...document.querySelectorAll("#dialog .opt")].some(o => /Go without/.test(o.textContent))`)); await talk(A, `!ctx.dialogOpen`, "A: just sits", "/Just sit/");
    await sync(178);
    if (!await B.until(`ctx.dialogOpen && /doors close in \\d:\\d\\d/i.test(document.getElementById("dialog").textContent)`, "B: called", 30000)) return;
    t.check("B is called two minutes before the doors close", /doors close in [12]:\d\d/i.test(await B.game(`document.getElementById("dialog").textContent`)), await B.game(`document.getElementById("dialog").textContent`));
    await talk(B, `!ctx.dialogOpen`, "B: read"); await use(B, "gateDesk"); if (!await talk(B, room("tkaBridge"), "B: walks on")) return;
    if (!await tube(B, "tkaCabin", "B boards")) return;
    for (const P of both) if (!await P.until(`${R}.data.phase === "seat" && ${R}.data.t > 0.5`, `${P.label}: off they go`, 30000)) return;
    await A.frames(40); a = await cab(A); let b = await cab(B);
    t.check("one take-off: as far on both screens", Math.abs(a.t - b.t) < 3, `${a.t.toFixed(1)} ${b.t.toFixed(1)}`);
    t.check(`side by side (${a.seat} · ${b.seat})`, a.x === b.x && Math.abs(Math.abs(a.z - b.z) - 0.5) < 0.02 && parseInt(a.seat, 10) === parseInt(b.seat, 10) && a.seat !== b.seat, JSON.stringify([a, b]));
    for (const P of both) await P.game(`(${R}.data.t = Math.max(${R}.data.t, 14), true)`); await A.frames(60); await B.frames(30);
    a = await cab(A); b = await cab(B);
    t.check("each sees the other in the seat beside her", [[a, b], [b, a]].every(([me, o]) => me.mates.length === 1 && Math.abs(me.mates[0].x - o.x) < 0.05 && Math.abs(me.mates[0].z - o.z) < 0.05), JSON.stringify([a.mates, b.mates, a.z, b.z]));
    await t.shot("cabin-A"); if (process.env.FT_SHOT) await B.page.screenshot({ path: process.env.FT_SHOT });
    // asleep one by one: it lands when both are
    await use(A, "flight"); await talk(A, `${R}.data.napping === true`, "A: sleeps", "/Sleep/"); await A.frames(60);
    t.check("A sleeps, B is awake: the plane flies on", await A.game(room("tkaCabin")) && (await cab(A)).ph === "seat");
    await use(B, "flight"); await talk(B, `!(${room("tkaCabin")})`, "B: sleeps too", "/Sleep/");
    if (!await A.until(`!(${room("tkaCabin")})`, "A: landed with her", 20000)) return;
    const [ta, tb] = await Promise.all([tube(A, "benGurion", "A lands"), tube(B, "benGurion", "B lands")]); if (!ta || !tb) return;
    for (const P of both) { t.check(`${P.label}: in Israel, in the same group`, await P.until(`ctx.region.abroad && ctx.party.active && ctx.party.code === ${JSON.stringify(h.code)} && ctx.party.players.length === 2 && ctx.party.activity.k === "roam" && !ctx.party.joining`, `${P.label}: the group goes on`, 60000)); }
    await A.frames(120); await B.frames(60);
    for (const P of both) t.check(`${P.label}: nobody was carried off (still in the hall)`, await P.game(room("benGurion")));
    t.check("exactly one leads", await A.game(`ctx.party.isHost`) !== await B.game(`ctx.party.isHost`));
    // home: A flies, B only bought: A goes without her, and the group stays on its side
    const kh = await A.game(`ctx.abroad.onSale("back")[0].k`);
    for (const P of both) await P.game(`(${D}.TK.pickBack(${kh}), true)`);
    await A.game(`(${D}.TK.advance("passport", ${D}.TK.seatFor(${kh}, "economy")), true)`); await sync(300); await A.frames(20);
    await use(A, "bgGate"); if (!await talk(A, room("tkaBridge"), "A: home")) return; if (!await tube(A, "tkaCabin", "A home")) return; await A.frames(40);
    t.check("home: the plane waits for B", (await cab(A)).ph === "boarding");
    await use(A, "flight"); await talk(A, `${R}.data.phase === "seat" && !ctx.dialogOpen`, "A: go without her", "/Go without/");
    await A.game(`(${R}.data.t = 20, true)`); await use(A, "flight"); await talk(A, `!(${room("tkaCabin")})`, "A: sleeps, alone on the plane", "/Sleep/");
    if (!await tube(A, "terminal", "A at JFK")) return;
    t.check("A is home, on her own again (B stayed over there)", await A.until(`!ctx.region.abroad && !ctx.party.active`, "A: out of the group", 20000));
  }),
};
