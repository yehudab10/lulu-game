// 🕹️ Dovid & Bubbe's (features/arcade), STAGE 2: the two-player machines and friends in the arcade.
//   • the rules, pure: the hockey table (goals, the paddle stays in its half), the kart (off the road it crawls, laps count),
//     the dance chart on the song's measured beat + the judge (perfect / good / miss)
//   • 🏒 Schmear Hockey alone (against the house): the arrows move her paddle, the house plays back, ○ steps away → tickets
//   • 🏎️ Carpool Karts alone: the arrows steer, ↓ brakes; across the line after three laps → her place → its tickets
//   • 💃 Simcha Steps alone: the arrow keys on the beat → the score = danceJudge(her steps)
//   • money: still only the card; nothing pays coins
//   • TWO PAGES in a group, both in the arcade: the host's Roll-a-Latke is replayed on the guest's screen (the same balls →
//     the same score), the host's best is on the guest's board ("today's best"); the host CHALLENGES the guest at the
//     hockey table, the guest's machine says so and she says yes there → both at the table (opposite ends), the paddles and
//     the puck pass between the screens
const { startRelay, guestPage, hostPage, setWallCap } = require("../lib/party3d.js");
const W = require("../lib/qawatch.js");
let relay = null;
const PORT = 27100 + (process.pid % 20000);
const MP = `&mpurl=${encodeURIComponent(`ws://127.0.0.1:${PORT}`)}`;

module.exports = {
  name: "arcade2",
  viewport: { width: 1280, height: 720 },
  query: "&enable=town,law,atmos,world,day,party,foot,homes,openworld,interiors,decor,clothes,pets" + MP,
  save2d: { totalCoins: 500, ownedSkins: ["pink"], selectedSkin: "pink", mpName: "Kugel Kid" },
  async run(t) {
    const guests = [];
    try { await this.body(t, guests); }
    catch (e) { t.check("arcade2 threw", false, String(e && e.stack || e).slice(0, 600)); }
    finally {
      for (const p of guests) { t.check(`${p.label}: no page errors`, p.errors.length === 0, p.errors.slice(0, 3).map(s => s.slice(0, 300)).join(" | ")); try { await p.page.close(); } catch (e) { } }
      if (relay) relay.kill();
      W.dropRelayErrors(t);
    }
  },
  async body(t, guests) {
    const g = t.game, D = `ctx.arcade.debug`;
    const R2 = `import("./js/features/arcade/rules2.js")`;
    const coins = () => t.L(`import("./js/core/save.js").then(m => m.wallet.coins)`);
    const inArcade = `__lulu3d.state === "interior" && window.__interiors.room && __interiors.room.ready && __interiors.room.def.id === "arcade"`;
    // ── the rules, pure ──
    t.check("hockey: a puck into the far goal scores for the near side; a paddle can't cross the middle", await t.L(`${R2}.then(R => { const s = R.hockeyNew(); s.puck = { x: 0, z: -0.8, vx: 0, vz: -3 }; s.pad[1].x = 0.4; let e = ""; for (let i = 0; i < 120 && !e.startsWith("goal"); i++) e = R.hockeyStep(s, 1 / 120); R.hockeyMove(s, 0, 0, -0.5, 1); return e === "goal0" && s.score[0] === 1 && s.pad[0].z > 0; })`));
    t.check("hockey: the house's player scores and saves (it isn't a wall, it isn't a sieve)", await t.L(`${R2}.then(R => { const s = R.hockeyNew(); s.puck.vx = 1; s.puck.vz = -2; for (let i = 0; i < 120 * 90 && !R.hockeyOver(s); i++) { for (const k of [0, 1]) { const a = R.hockeyAI(s, k, k ? 0.4 : 0.7); R.hockeyMove(s, k, a.x, a.z, 1 / 120); } R.hockeyStep(s, 1 / 120); } return s.score[0] + s.score[1] >= 4; })`));
    t.check("the kart: on the road it's quick, off it it crawls; three laps by the house's driver", await t.L(`${R2}.then(R => { const k = R.kartNew(0); for (let i = 0; i < 30 * 200 && !k.done; i++) R.kartStep(k, R.raceAI(k, 0.6), 1 / 30); const o = R.kartNew(0); o.x = 50; o.y = 30; const p = R.project(50, 30), q = R.TRACK.pts[p.i]; o.h = Math.atan2(30 - q[1], 50 - q[0]); for (let i = 0; i < 20; i++) R.kartStep(o, { steer: 0 }, 1 / 30); return k.done && k.lap === 3 && o.off && o.v <= R.KART.offTop + 0.01; })`));
    t.check("the dance chart sits on the song's beat; perfect steps score 3 each, nothing scores 0", await t.L(`Promise.all([${R2}, import("./js/features/arcade/data.js")]).then(([R, D]) => { const s = D.SONGS2[0], c = R.danceChart(s, 5), beat = 60 / s.bpm; const onBeat = c.every(a => { const k = (a.t - s.offset) / (beat / 2); return Math.abs(k - Math.round(k)) < 0.01; }); const j = R.danceJudge(c, c.map(a => ({ t: a.t + 0.02, dir: a.dir }))); return onBeat && j.score === c.length * 3 && R.danceJudge(c, []).score === 0 && R.danceJudge(c, c.map(a => ({ t: a.t + 999, dir: a.dir }))).score === 0 && R.danceJudge(c, [{ t: c[0].t + 0.13, dir: c[0].dir }]).score === 1; })`));

    // ── in, a card ──
    await g(`(${D}.A.force.open = true, true)`);
    await g(`ctx.arcade.enter({ exit: () => L3.setState("footRun", { resume: "interior" }) })`);
    if (!await t.until(inArcade, "inside", 60000)) return;
    await t.frames(10);
    await g(`(${D}.loadCard(2), true)`);
    const c0 = await coins();
    const calls = await g(`(() => { const rt = __interiors.room, skip = new Set([rt.lulu.obj, ...rt.people.map(q => q.p.obj)]); let n = 0; const walk = o => { if (skip.has(o) || !o.visible) return; if (o.isMesh || o.isSprite) n++; for (const c of o.children) walk(c); }; walk(rt.set.scene); return n; })()`);
    t.check(`perf: with every machine the room is still ≤ 50 draws without the people (${calls})`, calls <= 50, String(calls));
    await t.shot("room2");

    // ── 🏒 hockey alone: the arrows move her paddle ──
    await g(`(${D}.use("hockey0"), true)`);
    if (await t.until(`!!__interiors.room.mode && !!__lulu3d.ctx.arcade.debug.V.cabs.hockey0.game`, "at the hockey table", 20000)) {
      await t.until(`__lulu3d.ctx.arcade.debug.V.cabs.hockey0.game.count <= 0`, "the countdown", 20000);
      const p0 = JSON.parse(await g(`JSON.stringify(${D}.V.cabs.hockey0.st.pad[0])`));
      await t.page.keyboard.down("ArrowLeft"); await t.frames(10); await t.page.keyboard.up("ArrowLeft");
      await t.page.keyboard.down("ArrowUp"); await t.frames(8); await t.page.keyboard.up("ArrowUp");
      const p1 = JSON.parse(await g(`JSON.stringify(${D}.V.cabs.hockey0.st.pad[0])`));
      t.check(`←: her paddle goes left, ↑: toward the middle (${p0.x.toFixed(2)},${p0.z.toFixed(2)} → ${p1.x.toFixed(2)},${p1.z.toFixed(2)})`, p1.x < p0.x - 0.05 && p1.z < p0.z - 0.05 && p1.z > 0);
      await t.frames(90);
      await t.shot("hockey");
      t.check("the house plays back (its paddle moves, the puck moves)", await g(`(() => { const s = ${D}.V.cabs.hockey0.st; return Math.hypot(s.pad[1].x, s.pad[1].z + 0.686) > 0.02 && Math.hypot(s.puck.x, s.puck.z + 0.343) > 0.02; })()`));
      const l0 = await g(`${D}.S.tickets`);
      await t.page.keyboard.press("Backspace");
      await t.until(`!__interiors.room.mode && !__lulu3d.ctx.arcade.debug.A.busy`, "stepped away from the table", 40000);
      t.check("stepping away: a few tickets, never coins", await g(`${D}.S.tickets`) >= l0 + 1 && await coins() === c0);
    }

    // ── 🏎️ the kart alone: steer, brake, finish ──
    await g(`(${D}.use("race0"), true)`);
    if (await t.until(`!!__interiors.room.mode && !!__lulu3d.ctx.arcade.debug.V.cabs.race0.race`, "in the kart's seat", 20000)) {
      await t.until(`__lulu3d.ctx.arcade.debug.V.cabs.race0.race.count <= 0`, "GO!", 20000);
      await t.frames(30);
      const h0 = await g(`${D}.V.cabs.race0.race.karts[0].h`);
      await t.page.keyboard.down("ArrowRight"); await t.frames(15); await t.page.keyboard.up("ArrowRight");
      const h1 = await g(`${D}.V.cabs.race0.race.karts[0].h`);
      t.check(`→ steers her kart (heading ${h0.toFixed(2)} → ${h1.toFixed(2)})`, h1 > h0 + 0.1);
      const v0 = await g(`${D}.V.cabs.race0.race.karts[0].v`);
      await t.page.keyboard.down("ArrowDown"); await t.frames(10); await t.page.keyboard.up("ArrowDown");
      t.check("↓ brakes", await g(`${D}.V.cabs.race0.race.karts[0].v`) < v0);
      await t.shot("race");
      // (the last stretch of lap 3: put her on the road just before the line, pointing at it — the line is hers to cross)
      await g(`(() => { const R = ${D}.V.cabs.race0.race, k = R.karts[0]; import("./js/features/arcade/rules2.js").then(M => { const P = M.TRACK.pts, n = P.length, a = P[n - 4], b = P[n - 3]; k.x = a[0]; k.y = a[1]; k.h = Math.atan2(b[1] - a[1], b[0] - a[0]); k.v = 20; k.lap = M.TRACK.laps - 1; k.i = n - 4; k.s = M.TRACK.cum[n - 4]; }); return true; })()`);
      await t.until(`__lulu3d.ctx.arcade.debug.V.cabs.race0.race && __lulu3d.ctx.arcade.debug.V.cabs.race0.race.karts[0].done`, "across the line", 30000);
      const place = await g(`${D}.V.cabs.race0.race.place`);
      const l0 = await g(`${D}.S.tickets`);
      await t.until(`!__interiors.room.mode && !__lulu3d.ctx.arcade.debug.A.busy`, "the race ends", 40000);
      const want = await t.L(`import("./js/features/arcade/data.js").then(D => D.TICKETS2.race(${place}))`);
      t.check(`her place (${place}) pays its tickets (${want})`, await g(`${D}.S.tickets`) === l0 + want);
    }

    // ── 💃 the dance pad alone: the arrow keys on the beat ──
    await g(`(${D}.use("dance0"), true)`);
    if (await t.until(`!!__interiors.room.mode && !!__lulu3d.ctx.arcade.debug.V.cabs.dance0.game`, "on the dance pad", 20000)) {
      const KEYS = ["ArrowLeft", "ArrowDown", "ArrowUp", "ArrowRight"];
      let pressed = 0;
      for (let i = 0; i < 10; i++) {
        const nx = JSON.parse(await g(`(() => { const G = ${D}.V.cabs.dance0.game; if (!G) return "null"; const a = G.chart.find((c, j) => !G.hit.has(j) && c.t > G.t + 0.05); return a ? JSON.stringify({ wait: a.t - G.t, dir: a.dir }) : "null"; })()`));
        if (!nx) break;
        await t.frames(Math.max(0, Math.round(nx.wait * 30)));
        await t.page.keyboard.press(KEYS[nx.dir]); pressed++;
        await t.frames(1);
      }
      await t.shot("dance");
      const G = JSON.parse(await g(`(() => { const G = ${D}.V.cabs.dance0.game; return G ? JSON.stringify({ score: G.score, presses: G.presses, seed: G.seed, song: ${D}.V.cabs.dance0.game.song.bpm }) : "null"; })()`));
      t.check(`steps on the beat score (${G && G.score} from ${pressed} steps)`, !!G && G.score >= pressed);
      if (G) {
        const re = await t.L(`Promise.all([${R2}, import("./js/features/arcade/data.js")]).then(([R, D]) => R.danceJudge(R.danceChart(D.SONGS2.find(s => s.bpm === ${G.song}), ${G.seed}), ${JSON.stringify(G.presses)}).score)`);
        t.check(`…exactly danceJudge(her steps) (${G.score} = ${re})`, G.score === re);
      }
      await t.until(`!__interiors.room.mode && !__lulu3d.ctx.arcade.debug.A.busy`, "the song ends", 120000);
    }
    t.check("three stage-2 games: not one coin came back", await coins() === c0);
    await g(`(__interiors.room.leave(), true)`);
    await t.until(`__lulu3d.state !== "interior"`, "out", 20000);

    // ── two pages in a group ──
    await twoPages(t, guests);
  },
};

async function twoPages(t, guests) {
  relay = await startRelay(PORT);
  setWallCap(8 * 60000);
  const g = t.game, Hp = hostPage(t), D = `ctx.arcade.debug`;
  await g(`(ctx.town && ctx.town.active && ctx.town.leave("reset"), true)`); await t.frames(10);
  await g(`L3.startRun({ mode: "cruise", quick: true })`);
  await t.until(`["playing", "footRun"].includes(__lulu3d.ctx.state)`, "▶ PLAY", 120000);
  await g(`(ctx.party.hostRoam(), true)`);
  if (!await Hp.until(`ctx.state === "playing" && ctx.party.activity && ctx.party.activity.k === "roam"`, "host: Free Roam", 120000)) return t.check("host: a group", false);
  const code = await g(`ctx.party.code`), hostUid = await g(`ctx.party.uid`);
  const A = await guestPage(t, "guest", { totalCoins: 300, ownedSkins: ["pink", "blue"], selectedSkin: "blue", mpName: "Latke Legend" }, `${module.exports.query}&party=${code}&with=${hostUid}`);
  guests.push(A);
  if (!await A.until(`ctx.party.connected && ctx.party.activity && ctx.party.activity.k === "roam" && ctx.state === "playing"`, "guest joins", 240000)) return t.check("guest: joined", false);
  const guestUid = await A.game(`ctx.party.uid`);
  for (const P of [Hp, A]) {
    await P.game(`(ctx.law && ctx.law.hold && ctx.law.hold(99999), ${D}.A.force.open = true, ${D}.S.credits = 100, true)`);
    await P.game(`ctx.arcade.enter({ exit: () => L3.setState("footRun", { resume: "interior" }) })`);
    if (!await P.until(`ctx.state === "interior" && window.__interiors.room && window.__interiors.room.ready && window.__interiors.room.def.id === "arcade"`, `${P.label}: into the arcade`, 60000)) return t.check(`${P.label}: in the arcade`, false);
  }
  t.check("both in the arcade: each sees the other", await Hp.until(`ctx.arcade.debug.net.peersHere().some(q => q.uid === ${JSON.stringify(guestUid)})`, "host sees the guest", 30000)
    && await A.until(`ctx.arcade.debug.net.peersHere().some(q => q.uid === ${JSON.stringify(hostUid)})`, "guest sees the host", 30000));
  // the host rolls a few on lane 1; the guest's lane 1 replays them
  await Hp.game(`(${D}.use("roller0"), true)`);
  if (await Hp.until(`!!window.__interiors.room.mode && !!ctx.arcade.debug.V.cabs.roller0.game`, "host: at the roller", 20000)) {
    for (let i = 0; i < 3; i++) { await Hp.game(`(() => { const m = ctx.arcade.debug.V.cabs.roller0; return true; })()`); await t.page.keyboard.down("Space"); await Hp.frames(14 + i); await t.page.keyboard.up("Space"); await Hp.frames(6); await Hp.until(`ctx.arcade.debug.V.cabs.roller0.idle`, "host: the ball lands", 20000); }
    const hs = await Hp.game(`ctx.arcade.debug.V.cabs.roller0.game.score`), hr = await Hp.game(`ctx.arcade.debug.V.cabs.roller0.game.rolled`);
    const rep = await A.until(`(() => { const m = ctx.arcade.debug.V.cabs.roller0; return m.game && m.game.who === ${JSON.stringify(hostUid)} && m.game.score === ${hs} && m.game.rolled === ${hr} && ${hr} >= 2; })()`, "guest: the replay", 30000);
    t.check(`the guest's screen replays the host's balls on the same lane: the same balls (${hr}), the same score (${hs})`, rep, rep ? "" : await A.game(`JSON.stringify((() => { const m = ctx.arcade.debug.V.cabs.roller0; return { g: m.game && { who: m.game.who, score: m.game.score, rolled: m.game.rolled, landed: m.game.landed }, flying: m.flying && m.flying.length }; })())`));
    await t.page.keyboard.press("Backspace");
    await Hp.until(`!window.__interiors.room.mode && !ctx.arcade.debug.A.busy`, "host: done", 40000);
    t.check("the host's best is on the guest's board (today's best)", await A.until(`ctx.arcade.debug.boardTop("roller").length > 0`, "guest: the board", 20000));
  }
  // the host challenges the guest at the hockey table
  await Hp.game(`(${D}.use("hockey0"), true)`);
  await Hp.until(`ctx.dialogOpen`, "host: alone or a friend?", 10000);
  await Hp.frames(20);
  await t.click(/Challenge/); await Hp.frames(3); if (await Hp.game(`ctx.dialogOpen`)) await t.click(/Challenge/);
  t.check("the host waits at her end: the challenge is out", await Hp.until(`!!ctx.arcade.debug.net.N.inv`, "host: invite", 15000));
  t.check("the guest's arcade knows (the table's ✋ says Play)", await A.until(`ctx.arcade.debug.net.challengeForMe() && /play/i.test(window.__interiors.room.hots.find(h => h.id === "hockey0").label())`, "guest: challenged", 30000));
  await A.game(`(${D}.use("hockey0"), true)`);
  await A.until(`ctx.dialogOpen`, "guest: the table asks", 10000);
  await A.frames(20);
  await A.game(`(() => { const b = [...document.querySelectorAll("#dialog button")].find(b => /Play/.test(b.textContent)); if (b) b.click(); return !!b; })()`); await A.frames(3);
  if (await A.game(`ctx.dialogOpen`)) await A.game(`(() => { const b = [...document.querySelectorAll("#dialog button")].find(b => /Play/.test(b.textContent)); if (b) b.click(); return true; })()`);
  const both = await Hp.until(`ctx.arcade.debug.V.cabs.hockey0.game && ctx.arcade.debug.V.cabs.hockey0.game.vs === ${JSON.stringify(guestUid)}`, "host: the game", 30000)
    && await A.until(`ctx.arcade.debug.V.cabs.hockey0.game && ctx.arcade.debug.V.cabs.hockey0.game.side === 1`, "guest: at the far end", 30000);
  t.check("head to head: the host at the near end, the guest at the far one", both);
  if (both) {
    await A.until(`ctx.arcade.debug.V.cabs.hockey0.game.count <= 0`, "guest: GO", 20000);
    // (the guest's own keys: at the far end ← is +x on the table)
    await A.page.keyboard.down("ArrowLeft"); await A.frames(24); await A.page.keyboard.up("ArrowLeft");
    const gx = await A.game(`ctx.arcade.debug.V.cabs.hockey0.st.pad[1].x`);
    t.check(`the guest's ← moves her paddle (far end: +x) (${gx.toFixed(2)})`, gx > 0.2);
    t.check("the guest's paddle shows up on the host's table", await Hp.until(`(() => { const G = ctx.arcade.debug.V.cabs.hockey0.game; return G && G.peerPad && G.peerPad.x > 0.2; })()`, "host: the guest's paddle", 20000));
    t.check("one puck: the host's and the guest's tables agree where it is (within a few cm, the update's lag)", await (async () => { for (let i = 0; i < 20; i++) { const a = JSON.parse(await Hp.game(`JSON.stringify(ctx.arcade.debug.V.cabs.hockey0.st.puck)`)), b = JSON.parse(await A.game(`JSON.stringify(ctx.arcade.debug.V.cabs.hockey0.st.puck)`)); if (Math.hypot(a.x - b.x, a.z - b.z) < 0.12) return true; await Hp.frames(5); } return false; })());
    await t.shot("h2h-host");
    // both step away
    await A.game(`(window.__interiors.room.mode && (window.__interiors.room.mode.update = () => true), true)`);
    await Hp.game(`(window.__interiors.room.mode && (window.__interiors.room.mode.update = () => true), true)`);
    await Hp.until(`!window.__interiors.room.mode && !ctx.arcade.debug.A.busy`, "host: off the table", 30000);
    await A.until(`!window.__interiors.room.mode && !ctx.arcade.debug.A.busy`, "guest: off the table", 30000);
    t.check("after: no challenge left hanging", await Hp.game(`!ctx.arcade.debug.net.N.inv && !ctx.arcade.debug.net.N.live`) && await A.game(`!ctx.arcade.debug.net.N.acc`));
  }
}
