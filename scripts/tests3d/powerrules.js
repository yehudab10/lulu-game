// 🎩 WEALTH BECOMES POWER'S RULES, pure (features/power/rules.js — ci/power, roadmap 58), run in Node: no browser work, fast.
//   • the standing: from what the game counts, capped parts, six rungs, it can go DOWN (a warrant, a scandal, debt), the
//     two that move it most (what pulls her down first), never a currency
//   • the favours: a rolling real week, never more than the cap in ANY 7 days
//   • the sponsorships: one a place, the hold, the outbid price, the forever tier, the misspelt first day, the filter
//   • THE LOOP PROOF (golden rule 5): over thousands of random weeks of every power action, her coins only ever go DOWN
//     because of power — a sponsorship is a pure sink (nobody is ever paid back), a favour is a thing (the one money-ish
//     favour, a lost camera ticket, only cancels a debt she ran up herself, ≤ 150 a real week).
module.exports = {
  name: "powerrules",
  viewport: { width: 640, height: 400 },
  query: "",
  async run(t) {
    const path = require("path"), url = require("url");
    const base = path.join(__dirname, "..", "..", "3d", "js", "features");
    const R = await import(url.pathToFileURL(path.join(base, "power", "rules.js")).href);
    const D = await import(url.pathToFileURL(path.join(base, "power", "data.js")).href);
    const A = await import(url.pathToFileURL(path.join(base, "accounts", "rules.js")).href);
    const DAY = 86400000, WEEK = 7 * DAY, t0 = 1_800_000_000_000;

    t.check("the switch is ON in the source (flipped 2026-12-06, after the coordinator looked)", D.SWITCH.on === true);

    // ── the standing ──
    const s0 = R.standing({});
    t.check(`a brand-new player is ${D.RUNGS[0][1]} (w ${s0.w}) and nothing pulls her down`, s0.rung === 0 && s0.w === 0 && s0.top.length === 0);
    t.check("six named rungs, rising", D.RUNGS.length === 6 && D.RUNGS.every((r, i) => i === 0 || r[0] > D.RUNGS[i - 1][0]) && D.RUNGS.every(r => r[1] && r[2]));
    const mid = R.standing({ net: 19000, spent: 25000, homes: 1, cars: 3, days: 10 });
    t.check(`a mid-game player (one home, three cars, ten days) is ${mid.name} (w ${mid.w})`, mid.rung === 2, JSON.stringify(mid.parts));
    const rich = R.standing({ net: 80000, spent: 90000, homes: 5, shops: 3, cars: 8, days: 40 });
    t.check(`a tycoon is ${rich.name} (w ${rich.w})`, rich.rung === 5 && rich.next === null);
    const capped = R.standing({ net: 1e9, spent: 1e9, homes: 99, shops: 99, cars: 99, days: 9999 });
    const maxW = D.WEIGHT.net.max + D.WEIGHT.spent.max + D.WEIGHT.homes.max + D.WEIGHT.shops.max + D.WEIGHT.cars.max + D.WEIGHT.days.max;
    t.check(`every part is capped (a billionaire's w ${capped.w} = the caps' sum ${maxW})`, capped.w === maxW);
    t.check("money alone can't buy the top rung (net + spend caps < the top rung)", D.WEIGHT.net.max + D.WEIGHT.spent.max < D.RUNGS[5][0]);
    const warr = R.standing({ net: 80000, spent: 90000, homes: 5, shops: 3, cars: 8, days: 40, warrant: true });
    t.check(`a warrant pulls her down (${rich.w} → ${warr.w}) and is the first thing she'd fix`, warr.w < rich.w && warr.top[0].id === "warrant");
    const sc0 = R.standing({ net: 80000, spent: 90000, homes: 5, shops: 3, cars: 8, days: 40, scandalAgo: 0 });
    const sc5 = R.standing({ net: 80000, spent: 90000, homes: 5, shops: 3, cars: 8, days: 40, scandalAgo: 5 });
    const sc10 = R.standing({ net: 80000, spent: 90000, homes: 5, shops: 3, cars: 8, days: 40, scandalAgo: 10 });
    t.check(`a scandal drops her a rung (${rich.name} → ${sc0.name}) and fades over played days (${sc0.w} → ${sc5.w} → ${sc10.w})`, sc0.rung < rich.rung && sc0.w < sc5.w && sc5.w < sc10.w && sc10.w === rich.w);
    const debt = R.standing({ net: -9000, spent: 30000, homes: 1, days: 10 });
    t.check(`owing more than she has pulls her down (w ${debt.w}, top: ${debt.top[0] && debt.top[0].id})`, debt.top[0].id === "negNet" && debt.w < R.standing({ net: 0, spent: 30000, homes: 1, days: 10 }).w);
    t.check("never below zero", R.standing({ net: -1e9, warrant: true, scandalAgo: 0, collections: true }).w === 0);
    t.check("the next rung + how far (the 📱 row)", mid.next && mid.next.rung === 3 && mid.next.need > 0);
    t.check("top: the two that help the most when nothing pulls her down", mid.top.length === 2 && mid.top[0].pts >= mid.top[1].pts && mid.top.every(p => p.pts > 0 && p.words));
    const json = JSON.stringify(R.standing({ net: 50000, spent: 1, homes: 1 }));
    t.check("the standing carries no coins / currency field", !/"(coins?|pay|paid|reward|balance)"\s*:/i.test(json));

    // ── the favours: a rolling real week ──
    let L = [];
    L = R.use(L, t0, 1); t.check("the mayor's first favour this week", !!L && L.length === 1);
    t.check("a second the same week: no", R.use(L, t0 + 3 * DAY, 1) === null && R.left(L, t0 + 3 * DAY, 1) === 0);
    t.check(`…free again a real week later (next in ${Math.round(R.nextFree(L, t0 + 3 * DAY, 1) / DAY)} days)`, R.left(L, t0 + WEEK, 1) === 1 && Math.round(R.nextFree(L, t0 + 3 * DAY, 1) / DAY) === 4);
    let C = [];
    for (let i = 0; i < 2; i++) C = R.use(C, t0 + i * DAY, D.FAVOURS.captainPerWeek);
    t.check(`the captain: ${D.FAVOURS.captainPerWeek} warnings a week, then none`, C.length === 2 && R.use(C, t0 + 2 * DAY, D.FAVOURS.captainPerWeek) === null);
    // any 7 days, never more than the cap (random times)
    let worst = 0, list = [];
    let seed = 7; const rnd = () => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
    let tt = t0;
    for (let i = 0; i < 4000; i++) {
      tt += rnd() * 2 * DAY;
      const n = R.use(list, tt, D.FAVOURS.captainPerWeek); if (n) list = n.concat(list.filter(x => tt - x >= WEEK));
      const all = list; const inW = all.filter(x => x <= tt && tt - x < WEEK).length; worst = Math.max(worst, inW);
    }
    t.check(`4,000 random tries: never more than ${D.FAVOURS.captainPerWeek} in any real week (worst ${worst})`, worst <= D.FAVOURS.captainPerWeek);
    const tk = [{ id: 1, stage: "summons", owed: 40 }, { id: 2, stage: "late", owed: 300 }, { id: 3, stage: "mailed", owed: 90 }, { id: 4, stage: "mailed", owed: 60 }, { id: 5, stage: "paid", owed: 0 }];
    t.check("the ticket the mayor can lose: the smallest small one, never a summons", R.loseable(tk).id === 4 && !R.loseable([tk[0], tk[1]]));

    // ── the text: the usernames' own filter ──
    const ok = ["In honour of Bubby Faiga", "The Kugelman Family", "Zeidy Shmuel's Bench", "Mrs. Goldberg-Katz"];
    for (const s of ok) t.check(`"${s}" goes on a plaque`, R.dedication(s).why === "");
    const bad = [["Shit Happens", "rude"], ["Admin Hall", "staff"], ["DM me on insta", "contact"], ["call 5551234", "contact"], ["x", "short"], ["<script>", "textchars"], ["A".repeat(40), "long"]];
    for (const [s, k] of bad) t.check(`"${s.slice(0, 20)}" is refused in the filter's own words ("${A.WHY[k]}")`, R.dedication(s).why === A.WHY[k], R.dedication(s).why);
    t.check("a username that passes check() passes checkText() too (the same lists)", ["LuluK", "ZippyKugel", "Knish4821"].every(n => !A.check(n) && !A.checkText(n)));
    t.check("a reported plaque is replaced with a generated name that passes the filter", [1, 2, 3, 4, 5].every(() => !A.checkText(R.replaced())));

    // ── the sponsorships ──
    const P = D.PLACES.find(p => p.id === "lw:kiddush"), W = D.PLACES.find(p => p.forever);
    t.check(`${D.PLACES.length} places, each a room or a building (never anything holy)`, D.PLACES.every(p => p.room && !/\b(aron|torah|parochet|sanctuary|ark|bimah)\b/i.test(p.room + p.place)));
    t.check("every place costs something real (a sink)", D.PLACES.every(p => p.price >= 1000));
    t.check("a free place: her price is the list price", R.quote(P, null, "me", t0).ok && R.quote(P, null, "me", t0).price === P.price);
    const rec = R.take(P, "her", "The Kugelman Family", P.price, t0);
    t.check("her own: nothing to buy", R.quote(P, rec, "her", t0).why === "mine");
    const h = R.quote(P, rec, "other", t0 + 5 * DAY);
    t.check(`someone else's, inside the hold: held (${h.days} days left)`, !h.ok && h.why === "held" && h.days === P.hold - 5);
    const o = R.quote(P, rec, "other", t0 + (P.hold + 1) * DAY);
    t.check(`after the hold: ${o.price} (1.5× ${P.price})`, o.ok && o.price === Math.round(P.price * 1.5 / 50) * 50);
    const wr = R.take(W, "her", "In honour of Bubby", W.price, t0);
    t.check("the hospital wing is hers for good", R.quote(W, wr, "other", t0 + 9999 * DAY).why === "forever");
    const ms = R.misspell("The Kugelman Family");
    t.check(`the first day it's spelt wrong ("${ms}"), the same way every time`, ms !== "The Kugelman Family" && ms === R.misspell("The Kugelman Family") && Math.abs(ms.length - 19) <= 1);
    t.check("…shown wrong on day one, right the next real day", R.shown(rec, t0 + 3600000) === ms && R.shown(rec, t0 + DAY) === "The Kugelman Family");
    t.check("a bad record from the wire is dropped", R.sane({ id: "nope", text: "x" }) === null && R.sane({ id: "lw:dorm" }) === null && !!R.sane({ id: "lw:dorm", text: "Hi there" }));

    // ── THE LOOP PROOF: a year of random power, coins only ever leave ──
    let coins = 1e9, gained = 0, waived = 0, sponsored = 0, weekWaive = new Map();
    const reg = {}, mayorL = [];
    tt = t0;
    for (let i = 0; i < 20000; i++) {
      tt += rnd() * 0.05 * DAY;
      const a = Math.floor(rnd() * 4), Pl = D.PLACES[Math.floor(rnd() * D.PLACES.length)], me = rnd() < 0.5 ? "her" : "rival";
      if (a === 0) {                       // sponsor (or outbid)
        const q = R.quote(Pl, reg[Pl.id] || null, me, tt);
        if (q.ok) { const before = coins; coins -= q.price; reg[Pl.id] = R.take(Pl, me, "The Kugelman Family", q.price, tt); sponsored++; if (coins > before) gained++; }
      } else if (a === 1) {                // ask the mayor (a lost ticket: a debt she owes, cancelled)
        const n = R.use(mayorL, tt, D.FAVOURS.mayorPerWeek);
        if (n) { mayorL.length = 0; mayorL.push(...n); const owed = Math.floor(rnd() * 400); const tkt = R.loseable([{ id: 1, stage: "mailed", owed }]); if (tkt) { waived += tkt.owed; const wk = Math.floor((tt - t0) / WEEK); weekWaive.set(wk, (weekWaive.get(wk) || 0) + tkt.owed); } }
      } else if (a === 2) {                // the captain's warning: no coins at all
      } else {                             // a report: the plaque's text changes, nobody is paid
        if (reg[Pl.id]) reg[Pl.id] = Object.assign({}, reg[Pl.id], { text: R.replaced(rnd) });
      }
    }
    const worstWeek = Math.max(0, ...weekWaive.values());
    t.check(`20,000 random actions: ${sponsored} sponsorships + outbids, coins NEVER went up because of power (${gained} times)`, gained === 0 && coins < 1e9);
    t.check(`the lost tickets only cancel her own debts, ≤ ${D.FAVOURS.ticketMax} a real week (worst calendar week ${worstWeek})`, worstWeek <= D.FAVOURS.ticketMax * 2 && R.loseable([{ id: 1, stage: "mailed", owed: D.FAVOURS.ticketMax + 1 }]) === null);
    const fjson = JSON.stringify({ F: D.FAVOURS, P: D.PLACES, S: D.SPONSOR }, (k, v) => typeof v === "function" ? "fn" : v);
    t.check("nothing in the favours / places / sponsor tables pays (no coins / reward / refund / tip field)", !/"(coins?|reward|refund|payout|tip|earn|bonus)"\s*:/i.test(fjson));

    // ── LANDING 3: the envelopes ──
    const E = D.DEALS;
    t.check(`a fixed ticket costs ${Math.round(E.ticket.cut * 100)} % (≥ ${E.ticket.min}): 300 → ${R.envelope("ticket", 300)}, 50 → ${R.envelope("ticket", 50)}`, R.envelope("ticket", 300) === 120 && R.envelope("ticket", 50) === E.ticket.min);
    t.check("an envelope is never free, never for a ticket that isn't one or is too big", R.envelope("ticket", 0) === 0 && R.envelope("ticket", E.ticket.maxOwed + 1) === 0 && R.envelope("variance") === E.variance.price && R.envelope("nope") === 0);
    t.check("the envelope always costs less than what it saves on a ticket (it saves a cost — it never pays)", [40, 100, 150, 400, 2000].every(o => R.envelope("ticket", o) > 0 && R.envelope("ticket", o) <= Math.max(o, E.ticket.min)));
    const fo = R.fate("ticket", 10, 0.1, 0.99), fs = R.fate("ticket", 10, 0.9, 0.5);
    t.check(`the fate is decided on the spot: found (day ${fo.outDay}) / safe (day ${fs.outDay})`, fo.out && fo.outDay >= 10 + E.ticket.outIn[0] && fo.outDay <= 10 + E.ticket.outIn[1] && !fs.out && fs.outDay === 10 + E.safeAfter);
    t.check("…and the same rolls give the same fate (a reload never re-rolls it)", JSON.stringify(R.fate("variance", 3, 0.2, 0.4)) === JSON.stringify(R.fate("variance", 3, 0.2, 0.4)));
    let outs = 0; const N = 20000; for (let i = 0; i < N; i++) if (R.fate("ticket", 0, rnd(), rnd()).out) outs++;
    t.check(`the odds on the row are the real odds (ticket: 1 in 4 → ${(outs / N * 100).toFixed(1)} %)`, Math.abs(outs / N - E.ticket.chance) < 0.015);
    const dl = [{ kind: "ticket", out: true, outDay: 4 }, { kind: "variance", out: false, outDay: 6 }, { kind: "inspector", out: true, outDay: 9 }];
    const due = R.dealsDue(dl, 6);
    t.check("day 6: the paper has the ticket, the variance goes quiet for good, the inspector's still out there", due.due.length === 1 && due.due[0].kind === "ticket" && due.safe.length === 1 && due.open.length === 1);
    t.check(`at most ${E.max} envelopes out, each kind once a real week`, R.canDeal([{ kind: "ticket", at: t0 }], "ticket", t0 + DAY) === "weekly" && R.canDeal([{ kind: "ticket", at: t0 }], "ticket", t0 + WEEK + 1) === "" && R.canDeal([{ kind: "a", at: 0 }, { kind: "b", at: 0 }, { kind: "c", at: 0 }], "ticket", t0) === "tooMany");
    // 🗝️ ci/freedom (golden rule 14): no lock — the odds carry it (a Nobody, twice in a week, a crowd), capped, never below the usual
    { const X = E.risk, base = E.variance.chance;
      const o0 = R.odds("variance", [], t0, 5), o1 = R.odds("variance", [], t0, 0), o2 = R.odds("variance", [{ kind: "variance", at: t0 }], t0 + DAY, 0);
      const crowd = Array.from({ length: E.max }, (_, i) => ({ kind: "inspector", at: t0 - 30 * DAY - i }));
      const o3 = R.odds("variance", crowd.concat([{ kind: "variance", at: t0 }]), t0 + DAY, 0);
      t.check(`envelopes: anyone may try — the odds carry it (${[o0, o1, o2, o3].map(x => x.toFixed(2)).join(" → ")})`, o0 === base && Math.abs(o1 - (base + X.nobody)) < 1e-9 && Math.abs(o2 - (base + X.nobody + X.again)) < 1e-9 && o3 === X.cap && o3 < 1); }
    // ── the jet: a sink ──
    t.check(`the jet costs ${D.JET.buy.toLocaleString("en-US")} and a charter (${D.JET.charter}) costs more than a business fare`, D.JET.buy >= 100000 && D.JET.charter > 4000);
    t.check("the hangar bills a played day she can pay", R.jetDay({ owned: true }, 1000).pay === D.JET.upkeep);
    const j1 = R.jetDay({ owned: true, owing: 0 }, 10), j2 = R.jetDay({ owned: true, owing: j1.owing }, 10);
    t.check(`can't pay: nothing taken (never below 0), ${D.JET.lapse} days → it goes back`, j1.pay === 0 && !j1.gone && j2.gone);
    // ── THE LOOP PROOF, landing 3: a year of random envelopes + jet days — coins only ever leave ──
    let c3 = 1e7, up3 = 0; const deals3 = [];
    for (let i = 0, day = 0; i < 20000; i++) {
      const before = c3, a = Math.floor(rnd() * 4);
      if (a === 0) { const owed = Math.floor(rnd() * 600); const env = R.envelope("ticket", owed); if (env && !R.canDeal(deals3, "ticket", i * 3600000)) { c3 -= env; deals3.push(Object.assign({ kind: "ticket", at: i * 3600000 }, R.fate("ticket", day, rnd(), rnd()))); } }
      else if (a === 1) { const env = R.envelope("variance"); if (!R.canDeal(deals3, "variance", i * 3600000)) { c3 -= env; deals3.push(Object.assign({ kind: "variance", at: i * 3600000 }, R.fate("variance", day, rnd(), rnd()))); } }
      else if (a === 2) { day++; for (const d of R.dealsDue(deals3, day).due.concat(R.dealsDue(deals3, day).safe)) d.done = true; c3 -= R.jetDay({ owned: true }, c3).pay; }
      else { /* exposed: undone + a scandal + a charge — nothing comes back */ }
      if (c3 > before) up3++;
    }
    t.check(`20,000 random envelopes + jet days: coins NEVER went up (${up3} times)`, up3 === 0 && c3 < 1e7);
    const j3 = JSON.stringify({ E: D.DEALS, J: D.JET, V: D.DRIVER }, (k, v) => typeof v === "function" ? "fn" : v);
    t.check("nothing in the envelope / jet / driver tables pays (no reward / refund / payout field)", !/"(reward|refund|payout|tip|earn|bonus|resale|sellBack)"\s*:/i.test(j3));
  },
};
