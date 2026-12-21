// ⚖️ PLAYER LAW's RULES, pure (features/careers/plaw.js — roadmap 64 stage 5, plan §8 + §19.2), run in Node: fast.
//   • the setting: a change waits 10 minutes BOTH ways, never lands mid-chase / mid-arrest, picking the one in force cancels
//   • where it's off whatever the setting: Dina, abroad, a lobby activity, any room, the casino, Shabbos, jail, offline
//   • the mark: only with a ★ the game gave, only to an official, "friends" only to a friend
//   • THE TARGET'S DECISION on her own device: every combination of setting × friend × blocked × ★ × place × the relay's
//     answer (off · refused · paused · the wrong name · the wrong kind) × "already today by this player" — allowed ONLY when
//     every protection holds
//   • the official's side: on shift, a cop for an arrest, paused, ≤ 3 a day (the relay's count), never the same player twice
//   • the run: STOP = cuffed; 12 m within the window = away; no answer = the same as running; nothing decided early
//   • rule 5: a player arrest pays service points (≤ 1 a real day from players) and NEVER coins; pvp.js never touches the wallet
module.exports = {
  name: "careersplawrules",
  viewport: { width: 640, height: 400 },
  query: "",
  async run(t) {
    const path = require("path"), url = require("url"), fs = require("fs");
    const base = path.join(__dirname, "..", "..", "3d", "js", "features", "careers");
    const P = await import(url.pathToFileURL(path.join(base, "plaw.js")).href);
    const R = await import(url.pathToFileURL(path.join(base, "rules.js")).href);
    const D = await import(url.pathToFileURL(path.join(base, "data.js")).href);
    const { PL } = P;
    const t0 = new Date(2027, 0, 4, 12).getTime(), MIN = 60000;

    t.check("stage 5's switch is in the source (dark until the relay's WORLD.plaw)", D.SWITCH.plaw === true);
    // ════ the setting ════
    {
      const S = { pl: "off" };
      t.check("a fresh save: Off", P.effective(S, t0, false) === "off");
      P.choose(S, "all", t0);
      t.check("turning it ON waits 10 minutes (no baiting a cop and switching)", P.effective(S, t0 + 9 * MIN, false) === "off" && S.plNext === "all");
      t.check("…and lands after them", P.effective(S, t0 + 10 * MIN, false) === "all" && !S.plNext);
      P.choose(S, "off", t0 + 20 * MIN);
      t.check("turning it OFF waits 10 minutes too", P.effective(S, t0 + 25 * MIN, false) === "all");
      t.check("never mid-chase: a due change waits for the chase to end", P.effective(S, t0 + 40 * MIN, true) === "all" && S.plNext === "off");
      t.check("…then lands", P.effective(S, t0 + 41 * MIN, false) === "off");
      P.choose(S, "friends", t0 + 50 * MIN); P.choose(S, "off", t0 + 51 * MIN);
      t.check("picking the setting in force cancels the pending change", !S.plNext && P.effective(S, t0 + 70 * MIN, false) === "off");
      t.check("the row's cycle: Off → Friends → Everyone → Off", P.nextSetting("off") === "friends" && P.nextSetting("friends") === "all" && P.nextSetting("all") === "off");
      t.check("a junk value is ignored", P.choose({ pl: "off" }, "evil", t0).plNext === undefined && P.effective({ pl: "evil" }, t0, false) === "off");
      const c = R.clean({ v: 1, pl: "friends", plNext: "all", plAt: t0 + 5 * MIN, plLed: { day: "2027-1-4", by: ["Zz", 3] }, plSp: "2027-1-4", plRep: [{ aid: "ABCDEFGHIJKL", name: "Zz", kind: "arrest", at: t0 }, { aid: "bad", name: "x" }] });
      t.check("the save keeps the pending change, the ledger, the SP day and good 🚩 rows only", c.pl === "friends" && c.plNext === "all" && c.plAt === t0 + 5 * MIN && c.plLed.by.length === 1 && c.plSp === "2027-1-4" && c.plRep.length === 1);
      t.check("an old save: Off, nothing pending", R.clean({ v: 1 }).pl === "off" && !R.clean({ v: 1 }).plNext);
    }
    // ════ where it's off whatever the setting ════
    {
      const ok = { careersOn: true, online: true, region: "us" };
      t.check("in town, online, at home in the US: possible", P.placeWhy(ok) === "");
      const off = { dina: "dina", careersOn: false, online: false, region: "il", lobby: true, room: true, casino: true, shabbos: true, jailed: true };
      let bad = 0;
      for (const k of Object.keys(off)) { const f = Object.assign({}, ok, { [k]: off[k] }); if (P.placeWhy(f) === "") { bad++; t.check(`off: ${k}`, false); } }
      t.check(`each of Dina · switch · offline · abroad · a lobby activity · any room · the casino · Shabbos · jail turns it off (${bad} missed)`, bad === 0);
    }
    // ════ the mark ════
    t.check("the mark: only with a ★ the game gave", P.markOf("all", 0, "") === "" && P.markOf("all", 1, "") === "a" && P.markOf("friends", 2, "") === "f" && P.markOf("off", 3, "") === "");
    t.check("the mark: never where it's off", P.markOf("all", 2, "room") === "");
    t.check("the mark shows only to an official; friends' only to a friend", !P.markShows("a", true, false) && P.markShows("a", false, true) && !P.markShows("f", false, true) && P.markShows("f", true, true) && !P.markShows("", true, true));
    // ════ THE TARGET'S DECISION (on her own device) ════
    {
      const ask = { kind: "arrest", fromName: "Officer Zz" };
      const srvs = { good: { ok: true, kind: "arrest", name: "Officer Zz", paused: 0 }, off: { off: 1 }, none: null, refused: { ok: false, why: "used" }, paused: { ok: true, kind: "arrest", name: "Officer Zz", paused: 1 }, wrongName: { ok: true, kind: "arrest", name: "Somebody Else", paused: 0 }, wrongKind: { ok: true, kind: "judge", name: "Officer Zz", paused: 0 } };
      let n = 0, wrong = 0, allowed = 0;
      for (const setting of ["off", "friends", "all"]) for (const friend of [false, true]) for (const blocked of [false, true]) for (const stars of [0, 1, 3])
        for (const place of ["", "room"]) for (const sk of Object.keys(srvs)) for (const again of [false, true]) {
          n++;
          const led = again ? P.note(null, "Officer Zz", t0) : null;
          const got = P.targetWhy({ setting, friend, blocked, stars, placeReason: place }, ask, srvs[sk], led, t0);
          const should = !place && sk === "good" && !blocked && stars >= 1 && !again && (setting === "all" || (setting === "friends" && friend));
          if ((got === "") !== should) { wrong++; if (wrong < 4) t.check(`target: ${JSON.stringify({ setting, friend, blocked, stars, place, sk, again })} → ${got}`, false); }
          if (got === "") allowed++;
        }
      t.check(`targetWhy: ${n} combinations of setting × friend × blocked × ★ × place × the relay's answer × already today — ${wrong} wrong, ${allowed} allowed`, wrong === 0 && n === 1008 && allowed === 6);
      t.check("no relay's word = nothing heavy (switch off / unreachable)", P.targetWhy({ setting: "all", stars: 2 }, ask, { off: 1 }, null, t0) === "noRelay" && P.targetWhy({ setting: "all", stars: 2 }, ask, null, null, t0) === "noRelay");
      t.check("the name over the figure must be the account that asked", P.targetWhy({ setting: "all", stars: 2 }, { kind: "arrest", fromName: null }, srvs.good, null, t0) === "who");
      t.check("her ledger is per real day: tomorrow the same officer may ask again", P.targetWhy({ setting: "all", stars: 2 }, ask, srvs.good, P.note(null, "Officer Zz", t0), t0 + 86400000) === "");
      t.check("the ledger keeps names, no more than 20", P.note({ day: P.DAYKEY(t0), by: Array.from({ length: 30 }, (_, i) => "p" + i) }, "x", t0).by.length <= 21);
    }
    // ════ the official's side ════
    {
      const o = { onShift: true, role: "cop", paused: false, today: 0, per: 3, didToday: [] };
      t.check("a cop on shift may ask", P.officialWhy(o, "Kugel") === "");
      t.check("off shift: no", P.officialWhy(Object.assign({}, o, { onShift: false }), "Kugel") === "offShift");
      t.check("an arrest is a cop's", P.officialWhy(Object.assign({}, o, { role: "nurse" }), "Kugel") === "role");
      t.check("paused by reports: no", P.officialWhy(Object.assign({}, o, { paused: true }), "Kugel") === "paused");
      t.check("three today (the relay's count): no", P.officialWhy(Object.assign({}, o, { today: 3 }), "Kugel") === "limit");
      t.check("the same player twice a real day: no", P.officialWhy(Object.assign({}, o, { didToday: ["Kugel"] }), "Kugel") === "again");
    }
    // ════ the run ════
    t.check("STOP = cuffed", P.runOutcome([[1, 3]], true) === "cuffed");
    t.check("nothing decided early", P.runOutcome([[2, 4], [6, 6]], false) === "");
    t.check("12 m away inside the window = away", P.runOutcome([[2, 4], [7, 12.5]], false) === "ran");
    t.check("still close when the window ends = cuffed", P.runOutcome([[2, 4], [13, 6]], false) === "cuffed");
    t.check("no answer and standing still = the same as running (cuffed if she stays)", P.runOutcome([[0, 3], [PL.chipS + PL.runS, 3]], false) === "cuffed");

    // ════ slice 3 — the DA / a judge versus a player ════
    {
      const LD = await import(url.pathToFileURL(path.join(__dirname, "..", "..", "3d", "js", "features", "law", "data.js")).href).catch(() => null);
      const POOL = LD && LD.DEFENSE_POOL;
      t.check("law's plea pool is readable", Array.isArray(POOL) && POOL.length >= 5);
      const B = P.bandsFrom(POOL);
      const jail = o => (o.find(x => x[0] === "jail") || [0, 0])[1], dis = o => (o.find(x => x[0] === "dismissed") || [0, 0])[1];
      const plain = POOL.filter(o => !o.bribe);
      t.check("three bands: lenient ≤ standard ≤ strict in jail odds", B && jail(B.lenient) <= jail(B.standard) && jail(B.standard) <= jail(B.strict));
      t.check("STRICT is never above the NPC maximum (the harshest plain plea's jail odds)", jail(B.strict) === Math.max(...plain.map(o => jail(o.outcomes))));
      t.check("LENIENT is never kinder than the kindest plain plea", jail(B.lenient) === Math.min(...plain.map(o => jail(o.outcomes))));
      t.check("every band is inside what the game's own judge could give", P.COURT.bands.every(b => P.withinNpc(B[b], POOL)));
      t.check("a made-up harsher ruling is refused by the check", !P.withinNpc([["dismissed", 0.1], ["fine", 0.3], ["jail", 0.6]], POOL) && !P.withinNpc([["dismissed", 0.9], ["fine", 0.1], ["jail", 0]], POOL));
      t.check("a bribe never makes a band", !P.bandsFrom([{ bribe: true, outcomes: [["dismissed", 1]] }]));
      // the DA's picks = law's own court mechanics
      t.check("DA go easy: the lightest count leaves — only with two or more", P.daEffect("lenient", 2).drop === 1 && !P.daEffect("lenient", 1).drop);
      t.check("DA press: the annoyed nudge (what a surprise witness does); standard: nothing", P.daEffect("strict", 3).nudge === "hurt" && Object.keys(P.daEffect("standard", 3)).length === 0);
      // the docket
      const dk = { charges: ["SPEEDING"], at: t0 };
      t.check("the docket is open from the game's booking …", P.docketOpen(dk, t0 + MIN));
      t.check("… closed at the verdict / after a while / empty", !P.docketOpen(Object.assign({}, dk, { closed: true }), t0) && !P.docketOpen(dk, t0 + P.COURT.docketMs + 1) && !P.docketOpen({ charges: [], at: t0 }, t0));
      t.check("the docket's mark follows her setting (off → none; friends → f; everyone → a)", P.docketMark("off", dk, "", t0) === "" && P.docketMark("friends", dk, "", t0) === "f" && P.docketMark("all", dk, "", t0) === "a");
      t.check("no docket → no mark even with Everyone", P.docketMark("all", null, "", t0) === "");
      // places: the courthouse is where it happens; serving a sentence is not
      const cf = { careersOn: true, online: true, region: "us" };
      t.check("court places: a room / the booking is fine", P.courtPlaceWhy(Object.assign({ room: true, jailed: true }, cf)) === "");
      for (const [k, v, why] of [["dina", true, "dina"], ["online", false, "offline"], ["region", "il", "abroad"], ["lobby", true, "lobby"], ["shabbos", true, "shabbos"], ["serving", true, "jailed"], ["casino", true, "room"]])
        t.check(`court places: ${k} → ${why}`, P.courtPlaceWhy(Object.assign({}, cf, { [k]: v })) === why);
      // her decision for court kinds: every protection holds
      const srvOk = k => ({ ok: true, kind: k, name: "Zz", paused: 0 });
      for (const kind of P.COURT.kinds) {
        const base = { setting: "all", friend: false, blocked: false, stars: 1, placeReason: "" };
        t.check(`${kind}: all protections hold → allowed`, P.targetWhy(base, { kind, fromName: "Zz" }, srvOk(kind), null, t0) === "");
        t.check(`${kind}: her setting Off → refused`, P.targetWhy(Object.assign({}, base, { setting: "off" }), { kind, fromName: "Zz" }, srvOk(kind), null, t0) === "setting");
        t.check(`${kind}: Friends and a stranger → refused`, P.targetWhy(Object.assign({}, base, { setting: "friends" }), { kind, fromName: "Zz" }, srvOk(kind), null, t0) === "setting");
        t.check(`${kind}: blocked → refused`, P.targetWhy(Object.assign({}, base, { blocked: true }), { kind, fromName: "Zz" }, srvOk(kind), null, t0) === "blocked");
        t.check(`${kind}: no relay → refused`, P.targetWhy(base, { kind, fromName: "Zz" }, { off: 1 }, null, t0) === "noRelay");
        t.check(`${kind}: a paused official → refused`, P.targetWhy(base, { kind, fromName: "Zz" }, Object.assign(srvOk(kind), { paused: 1 }), null, t0) === "paused");
        t.check(`${kind}: the relay's ticket says another kind → refused`, P.targetWhy(base, { kind, fromName: "Zz" }, srvOk("arrest"), null, t0) === "kind");
        t.check(`${kind}: the same official twice a real day → refused`, P.targetWhy(base, { kind, fromName: "Zz" }, srvOk(kind), P.note(null, "Zz", t0), t0) === "again");
        t.check(`${kind}: no sheet → refused`, P.targetWhy(Object.assign({}, base, { stars: 0 }), { kind, fromName: "Zz" }, srvOk(kind), null, t0) === "noStar");
        t.check(`${kind}: the wrong place → refused`, P.targetWhy(Object.assign({}, base, { placeReason: "shabbos" }), { kind, fromName: "Zz" }, srvOk(kind), null, t0) === "place");
      }
      t.check("a friend judging a friend: only when she picked her (plan §8.5) — the judge kind recuses", P.targetWhy({ setting: "friends", friend: true, blocked: false, stars: 1, placeReason: "" }, { kind: "judge", fromName: "Zz" }, srvOk("judge"), null, t0) === "recuse");
      // the official's side
      t.check("only a DA prosecutes, only a judge judges", P.officialWhy({ onShift: true, role: "da" }, "x", "prosecute") === "" && P.officialWhy({ onShift: true, role: "cop" }, "x", "prosecute") === "role"
        && P.officialWhy({ onShift: true, role: "judge" }, "x", "judge") === "" && P.officialWhy({ onShift: true, role: "da" }, "x", "judge") === "role");
      t.check("≤ 3 heavy a day across every kind (the relay's count)", P.officialWhy({ onShift: true, role: "judge", today: 3, per: 3 }, "x", "judge") === "limit");
      // the pick, checked on HER device
      const c = { aid: "A", kind: "judge", name: "Zz", at: t0 };
      t.check("the pick: the right case + official + a real band → kept", P.pickWhy(c, "A", "Zz", "strict", t0 + 5000) === "");
      t.check("…another aid / another official / a made-up band / too late → refused", P.pickWhy(c, "B", "Zz", "strict", t0) === "case" && P.pickWhy(c, "A", "Yy", "strict", t0) === "who"
        && P.pickWhy(c, "A", "Zz", "death", t0) === "band" && P.pickWhy(c, "A", "Zz", "strict", t0 + P.COURT.caseS * 1000 + 1) === "late");
      const court = fs.readFileSync(path.join(__dirname, "..", "..", "3d", "js", "features", "law", "court.js"), "utf8");
      t.check("law's court: the appeal runs BEFORE anything is levied or counted", court.indexOf("opt.appeal") > 0 && court.indexOf("opt.appeal") < court.indexOf('bump("convictions", 1)') && court.indexOf("opt.appeal") < court.indexOf("levyCoins(fine)"));
    }
    // ════ rule 5 ════
    t.check("a player arrest: 1 service point a real day, then 0 the same day", P.spFor(null, t0) === 1 && P.spFor(P.DAYKEY(t0), t0) === 0 && P.spFor(P.DAYKEY(t0), t0 + 86400000) === 1);
    t.check("…and never coins", P.coinsFor() === 0 && R.paysCoins({ player: true }) === false);
    const pvp = fs.readFileSync(path.join(base, "pvp.js"), "utf8"), plaw = fs.readFileSync(path.join(base, "plaw.js"), "utf8");
    t.check("pvp.js never touches the wallet (no addCoins / wallet / payCareer)", !/addCoins|wallet|payCareer|spend\(/.test(pvp));
    t.check("plaw.js is pure (imports only rules.js; no ctx, no clock of its own)", /^import \{ canAct \} from "\.\/rules\.js";$/m.test(plaw) && !/from "..\/..\/core/.test(plaw) && !/Date\.now\(\)/.test(plaw));
    t.check("the arrest on her device is law's own (ctx.law.arrest with HER warrant file)", /ctx\.law\.arrest\(/.test(pvp) && /LAWS\.wanted/.test(pvp));
  },
};
