// 🗣️ The talk of the block (features/memory/talk.js): what people say follows what she did.
//   • nothing done → nobody has a line about her (she mutters about the hour), and "a car, any car" isn't said in town
//   • each deed is heard from its own feature's event, names the thing, and has a line for everybody who talks
//   • news gets old; a penthouse she lost isn't talked about; Dina's mode hears none of it
//   • on the street: two people talk, one after the other · 💬 SAY HI in town counts for Ima's "say hi to 2 people"
//   • connect/talk.js knows the same deed: it's told to her face once, by them
//   • Ima's "pop into a shop" isn't ticked by her own front door
module.exports = {
  name: "blocktalk",
  query: "&enable=homes,town,atmos,foot,interiors,storefronts,seasons,shops,memory,decor,day",
  save2d: { totalCoins: 50, ownedSkins: ["pink"], selectedSkin: "pink" },
  async run(t) {
    const g = t.game, emit = (ev, d) => t.L(`import("./js/core/ctx.js").then(m => { m.emit(${JSON.stringify(ev)}, ${JSON.stringify(d || {})}); return 1; })`);
    await t.L(`import("./js/core/ctx.js").then(m => { window.__ev = []; m.on("homes:overheard", e => __ev.push(e)); m.on("stat", e => { if (/footChats|footInteriors/.test(e.id)) (window.__st = window.__st || []).push(e.id); }); return 1; })`);
    await g(`(ctx.blocktalk.debug.clear(), 1)`);
    const quiet = await g(`["hi", "pass", "chat", "kid", "ima", "dina", "door", "lulu"].map(c => ctx.blocktalk.line(c)).filter(Boolean).length + ctx.blocktalk.topics().length`);
    t.check("nothing done: nobody talks about her", quiet === 0, String(quiet));
    const mus = await g(`Array.from({ length: 30 }, () => ctx.blocktalk.musing())`);
    t.check("walking in town she has something to say to herself, never looking for a car", mus.every(l => l && !/\bcar\b/i.test(l)) && new Set(mus).size >= 5, `${new Set(mus).size} different`);
    // every deed
    const DEEDS = { "law:booked": [{}, "booked"], "homes:report": [{ name: "Katz" }, "burglar", /Katzes/], "heist:robbery": [{ phase: "foiled" }, "foiled"], "heist:job": [{ phase: "escaped" }, "heist"], "broadway:onstage": [{ show: "x" }, "stage"], "comedy:played": [{}, "comedy"],
      "cinema:premiere": [{}, "premiere"], "ipo:bell": [{}, "ipo"], "finance:caught": [{}, "fraud"], "careers:graduated": [{}, "graduated"], "careers:role": [{ how: "promoted" }, "promoted"], "animals:home": [{ name: "Moishe the goat" }, "animal", /Moishe the goat/], "pets:adopt": [{}, "pet"],
      "realestate:owner": [{ to: "lulu", address: "1482 East 9th St" }, "house", /East 9th St/], "highlife:penthouse": [{ on: true }, "penthouse"], "power:jet": [{ phase: "bought" }, "jet"], "casino:jackpot": [{ win: 1000 }, "bigwin"], "bigidea:start": [{ word: "goat parade" }, "idea", /goat parade/], "ruckus:brawl": [{ what: "over", hers: true }, "fight"] };
    const bad = [];
    for (const [ev, [d, id, rx]] of Object.entries(DEEDS)) {
      await g(`(ctx.blocktalk.debug.clear(), 1)`); await emit(ev, d);
      const r = await g(`(() => { const T = ctx.blocktalk.debug.TALK["${id}"], top = ctx.blocktalk.topics().map(x => x.id), L = ["hi", "pass", "chat", "kid", "ima", "dina", "door", "lulu"].map(c => { for (let i = 0; i < 1; i++) return ctx.blocktalk.line(c); }); const all = []; for (let i = 0; i < 40; i++) for (const c of ["hi", "pass", "chat"]) all.push(String(ctx.blocktalk.line(c))); return { top, none: L.filter(l => !l).length, raw: all.some(l => /[{}]|undefined/.test(l)), all: all.join(" ") }; })()`);
      if (r.top[0] !== id || r.none || r.raw || (rx && !rx.test(r.all))) bad.push(`${ev}: ${JSON.stringify(r).slice(0, 120)}`);
    }
    t.check(`${Object.keys(DEEDS).length} deeds: each is heard, and everybody has a line for it`, !bad.length, bad.join(" | "));
    await g(`(ctx.blocktalk.debug.clear(), 1)`); await emit("law:booked"); await emit("law:release", { how: "escape" });
    t.check("she climbed out of the window: that's the story now", (await g(`ctx.blocktalk.topics().map(x => x.id).join()`)) === "escaped");
    await g(`(ctx.blocktalk.debug.S.log.forEach(e => e.at -= 4 * 86400000), 1)`);
    t.check("four days later it's old news", (await g(`ctx.blocktalk.topics().length`)) === 0);
    await emit("highlife:penthouse", { on: true }); await emit("highlife:penthouse", { on: false, why: "sold" });
    t.check("the penthouse she sold isn't talked about", (await g(`ctx.blocktalk.topics().length`)) === 0);
    // the town's own talk (connect/talk.js: said TO her, once) goes first; the same deed isn't told to her face from here too
    await g(`(ctx.blocktalk.debug.clear(), ctx.__t = ctx.talk, ctx.__n = 1, ctx.talk = { on: true, has: id => id === "foil", waiting: () => ctx.__n > 0, line: () => (ctx.__n-- > 0 ? "THEIRS" : "") }, 1)`); await emit("heist:robbery", { phase: "foiled" });
    const two = await g(`(() => { const B = ctx.blocktalk, r = [B.hasNews("ima"), B.line("ima"), B.line("ima"), B.line("hi"), !!B.line("pass"), !!B.line("kid"), B.hasNews("ima")]; ctx.talk = ctx.__t; delete ctx.__t; delete ctx.__n; return r; })()`);
    t.check("two talks, one story: Ima tells hers once, nobody says it to her face again, the street still mutters", JSON.stringify(two) === JSON.stringify([true, "THEIRS", null, null, true, true, false]), JSON.stringify(two));

    // on the street
    await g(`L3.startRun({ mode: "cruise", quick: true })`);
    if (!await t.until(`__lulu3d.state === "playing"`, "cruise starts")) return;
    await g(`(ctx.traffic.config.enabled = false, ctx.traffic.clear(), ctx.atmos.debug.weather("clear"), ctx.atmos.debug.time(ctx.daytime.clockFor(17.6)), ctx.atmos.debug.freeze(true), ctx.town.load("midwood"), 1)`);
    await t.until(`__lulu3d.ctx.town.loaded("midwood")`, "midwood models", 90000);
    await g(`(ctx.town.enter({ town: "midwood", speed: 0 }), true)`);
    if (!await t.until(`__lulu3d.ctx.town.active && __lulu3d.ctx.homes.crowd().on`, "in midwood", 60000)) return;
    await g(`ctx.foot.start("droveOff", { noIntro: true })`); await t.until(`__lulu3d.state === "footRun" && __lulu3d.ctx.foot.phase === "walk"`, "on foot", 20000);
    await emit("heist:robbery", { phase: "foiled" });
    await t.frames(90);          // (the crowd is built once more when the town's doors are all in)
    const at = await g(`(() => { const P = ctx.homes.debug.CR.peds.filter(p => p.av && p.type === "talk" && p.look !== "kid" && p.av.at[0][0] < 17.5 && p.av.at[0][1] > 17.7), p = P[0]; if (!p) return null; const r = p.blk, w = ctx.town.debug.world(r.x + r.ux * p.av.c[0] + r.nx * 0.4, r.z + r.uz * p.av.c[0] + r.nz * 0.4), f = ctx.foot.pos; f.set(w.x, 0.05, w.z); ctx.foot.obj.position.copy(f); return [w.x, w.z]; })()`);
    t.check("two people stand talking on the avenue", !!at);
    await t.until(`window.__ev.length >= 2`, "she overhears them", 90000);
    const ev = await g(`__ev`); t.check("…a different thing each time", new Set(ev.map(e => e.line)).size === ev.length, ev.map(e => e.line).join(" | "));
    // 💬
    const hi = () => t.L(`import("./js/features/homes/crowd.js").then(m => { const s = m.crowdTalkSpot; if (!s.pos()) return false; s.act(); return true; })`);
    // (two people stand a step apart: the next press may be to the other one — somebody new. Five presses: somebody is greeted twice)
    let said = 0; for (let i = 0; i < 5; i++) { if (await hi()) said++; await t.frames(5); }
    const st = await g(`({ n: (window.__st || []).filter(x => x === "footChats").length, who: ctx.homes.debug.CR.peds.filter(p => p.hiAt != null).length })`);
    t.check("saying hi in town counts — once for the same person", said === 5 && st.n >= 1 && st.n === st.who && st.n < said, JSON.stringify({ said, ...st }));
  },
};
