// features/trade/data.js — 🧳 THE SUITCASE TRADE (roadmap 79 A, ci/trade): every number + line. Maths: rules.js (pure).
// She buys in one place what the other lacks and sells it there. The WORLD limits it, never a counter: what fits in her
// bags (each bag's check-in fee doubles), how much each buyer wants (every next unit pays less, and a flood is
// remembered for played days), the calendar, spoilage + breakage, the ticket, duty, the play it takes.
// Parody goods only — food, a dish, a vase. Nothing holy is merchandise. Never from another player's wallet.

export const SWITCH = { on: true };

/** A played day = a real day she played (the same clock as highlife / power / realestate). */
// ── 🛒 THE GOODS (Israel → home) ──
//   kg: how much of a bag it takes · buy: Kilo & Sons' price for the first one today · supply: how fast his price climbs
//   when she buys a lot (×e^(n/supply)) · spoil: played days before it goes off (0 = never) · brk: chance it breaks a leg
export const GOODS = {
    halva:  { icon: "🍯", name: "a 4-kilo brick of Halva Brothers' halva", short: "halva brick", kg: 4, buy: 60, supply: 14, spoil: 0, brk: 0 },
    puff:   { icon: "🥜", name: "a carton of Pufflach (24 bags)", short: "Pufflach carton", kg: 3, buy: 45, supply: 14, spoil: 0, brk: 0 },
    zaatar: { icon: "🌿", name: "a 2-kilo sack of Spice Hill za'atar", short: "za'atar sack", kg: 2, buy: 40, supply: 12, spoil: 0, brk: 0 },
    dates:  { icon: "🌴", name: "a crate of Shmedjool dates", short: "date crate", kg: 4, buy: 70, supply: 10, spoil: 5, brk: 0 },
    silver: { icon: "🥈", name: "a silver-plate candy dish by Ezra Kesef, silversmith", short: "Kesef candy dish", kg: 1, buy: 220, supply: 6, spoil: 0, brk: 0 },
    glass:  { icon: "🏺", name: "a hand-painted vase from Hadar's kiln", short: "Hadar vase", kg: 2, buy: 110, supply: 7, spoil: 0, brk: 0.07 },
    // (🧂 ci/il-sea: sold by Gershon at the Dead Sea's kiosk, never by Kilo — `sea: true`)
    mud:    { icon: "🏺", name: "a crate of Dead-ish Sea mud (24 jars)", short: "mud crate", kg: 6, buy: 65, supply: 10, spoil: 0, brk: 0, sea: true },
    // ── home → Israel (slice 2): what the cousins ask for — sold at Glatt Mahal ("if it's not here, you don't need it") ──
    cereal: { icon: "🥣", name: "a case of Frosted Shmakes (12 boxes)", short: "Frosted Shmakes case", kg: 3, buy: 30, supply: 16, spoil: 0, brk: 0, us: true },
    vits:   { icon: "💊", name: "a family jar of Gummy-Vits (the big one)", short: "Gummy-Vits jar", kg: 1, buy: 26, supply: 12, spoil: 0, brk: 0, us: true },
    sneaks: { icon: "👟", name: "a pair of Air Shlepp sneakers", short: "Air Shlepps", kg: 2, buy: 115, supply: 7, spoil: 0, brk: 0, us: true },
};

// ── 🧳 THE BAGS ──
//   a trade bag is a Shlepper (bought once at Kilo & Sons, kept): 23 kg. Each one rides as a checked bag: the fee is
//   `fee` for the first trade bag on a leg and doubles for each more (her own pink suitcase is purpose's and rides free).
export const BAGS = { kg: 23, price: 60, fee: 75, step: 10, name: "the Shlepper", icon: "👝" };

// ── 🛃 CUSTOMS (JFK arrivals) ──
//   duty on what she PAID, over a personal allowance; held at customs (she walked past) → storage a played day
export const CUSTOMS = { allowance: 300, rate: 0.15, storage: 25, line: 4.0, officer: "Officer Plotz", desk: { dx: -2.6, dz: 2.2 } };
// 🟩 THE GREEN LANE (slice 3): "nothing to declare" — a gamble, never a sure loss (golden rule 14):
//   stop = base + perBag × (bags − 1) + file (a file at law) + heat × (1 − e^(−h/heatK)) — heat = Officer Plotz's interest:
//   +1 a walk, it halves every `fade` played days (he says so; the 📱 row shows it). Not stopped → she saved the duty.
//   STOPPED → the load is SEIZED into customs' cage: to get it back she pays the duty + a fine × what she paid for it (+ the
//   cage's storage a played day) — and a charge: `charge` (a town matter), past `federal` (what she paid) `fedCharge`.
export const GREEN = { base: 0.17, perBag: 0.02, file: 0.15, heat: 0.15, heatK: 3, fade: 2, fine: 0.35, federal: 3000,
    charge: "UNDECLARED GOODS (CUSTOMS FINE)", fedCharge: "SMUGGLING (FEDERAL)",   // (fedprison: any string with SMUGGLING is federal — the small one must not say it)
    //   the other ways past: Shimmy "knows a guy" (a cut of what she paid; his guy waves it through — fewer stops, her face
    //   warms up slower) · the mislabeled box (Kilo sells a box marked BOOKS: up to 10 kg in it isn't declared at the red
    //   desk; the rest is — books don't clink: he looks twice) · her jet's own stand (fewer eyes; the hold counts its kilos in Shlepper-loads)
    // 🟩 the walk itself (walk.js, ci/seenplay): × the odds, clean … bad: a walk with a slip or two ≈ 1. press / drop: what a ✋ adds to her pace, what she
    //  loses a second; band: walking like a person; notice: suspicion a second out of it WHILE he looks; reads / looks: s of paper, s of her; most: s till he comes over
    walk: { clean: 0.9, bad: 1.35, press: 0.3, drop: 0.42, band: [0.3, 0.74], notice: 0.85, first: 1.2, reads: [1.3, 2.2], looks: 1.3, most: 22 },
    ways: { broker: { mul: 0.5, cut: 0.08, heat: 0.5 }, box: { mul: 1.3, kg: 10, price: 15 }, jet: { mul: 0.8 },
        // (fedprison's Hershy Tarif: ONE manifest a plan made inside. Rarely stopped; but a forged paper is always the federal charge)
        manifest: { mul: 0.45, fine: 2, federal: true } } };

// ── 🤝 THE BUYERS (home) ──
//   wants: good → what the FIRST one is worth to them today · depth: every next unit pays e^(−1/depth) less of what's over
//   the jobber's floor (JOBBER) · half: what's MISSING of their appetite refills by half every `half` played days AND every
//   flight leg (CLOCK.leg) — they sell while she's in the air · where: the room + the hotspot whose person she talks to
//   (2026-12-21, "more never makes less": prices halved, depth a quarter, appetite refilling — the sim's trips / bags / jet
//   totals all rise; see 3d/docs/next/ci-trade.md › A)
export const BUYERS = {
    pinter: { name: "Mr. Pinter", at: "Glatt Mahal", emoji: "🛒", color: "#2E7D32", room: "market", hot: "manager",
        wants: { halva: 165, puff: 125, zaatar: 115, dates: 190, mud: 130 }, depth: 3, half: 1 },
    chef:   { name: "Chef Baruch", at: "the Gevaldik Grill", emoji: "🥩", color: "#6D4C41", room: "wallstGrill", hot: "maitreTalk",
        wants: { zaatar: 145, dates: 200, halva: 150 }, depth: 2, half: 1 },
    faivel: { name: "Faivel", at: "the Gevaldik Grill", emoji: "🤵", color: "#37474F", room: "wallstGrill", hot: "maitreTalk",
        wants: { silver: 410, glass: 240 }, depth: 1.5, half: 1 },
    // in Israel (slice 2): Shmulik buys what Americans bring — at his own stall, out of her Shleppers
    shmulik: { name: "Shmulik", at: "Kilo & Sons, the shuk", emoji: "📦", color: "#5D4037", il: true,
        wants: { cereal: 70, vits: 48, sneaks: 210 }, depth: 1.75, half: 1 },
};

/** Where she buys the home → Israel goods: Mr. Pinter's back room (his ✋ menu gets the rows once she owns a Shlepper). */
export const HOMESELLER = { who: "pinter", goods: ["cereal", "vits", "sneaks"], half: 1 };
/** ISRAEL'S CUSTOMS (Ben Gurion's passport control, after the stamp): the same red lane; can't pay → they keep goods to the value. */
export const MEKHES = { allowance: 250, rate: 0.17, officer: "the customs officer" };

// ── 📝 ORDERS WITH A NAME ON THEM (slice 2): somebody asks — a 📱 text; while it's open, the first `n` she sells that buyer pay
//   × mul; after `days` played days they bought it elsewhere (a line, nothing lost). A new ask comes each played day she owns
//   a Shlepper (the next one in this list) — the asks are people, so they come one a day, never a pile.
export const ORDERS = [
    { who: "Mr. Pinter", buyer: "pinter", good: "halva", n: 4, mul: 1.35, days: 5, ask: "Mr. Pinter: \"Four bricks of the Israeli halva. People ask me. Bring them, I pay properly.\"" },
    { who: "Cousin Yitzi", buyer: "shmulik", good: "cereal", n: 3, mul: 1.6, days: 4, ask: "Cousin Yitzi: \"Bring Frosted Shmakes!! Three cases!! Shmulik will hold them for me. MY MOTHER SAYS PLEASE.\"" },
    { who: "Chef Baruch", buyer: "chef", good: "zaatar", n: 3, mul: 1.4, days: 4, ask: "Chef Baruch: \"The real za'atar. Three sacks. The stuff here tastes like a lawn.\"" },
    { who: "Dodah Ruchie", buyer: "shmulik", good: "vits", n: 4, mul: 1.5, days: 5, ask: "Dodah Ruchie: \"Four jars of Gummy-Vits for the grandchildren. Leave them with Shmulik. And EAT something.\"" },
    { who: "Faivel", buyer: "faivel", good: "silver", n: 2, mul: 1.3, days: 6, ask: "Faivel: \"Two Kesef dishes for the corner booths. The ones with the little handles.\"" },
    { who: "Shmulik", buyer: "shmulik", good: "sneaks", n: 2, mul: 1.4, days: 5, ask: "Shmulik: \"My nephew wants Air Shlepps. Two pairs. Don't ask me why two. He has two feet, he says.\"" },
];

// ── 📅 THE CALENDAR (features/seasons' day ids) → a price multiplier per good (the buyers' side) ──
export const SEASONS = [
    { when: ["purim", "purimPrep"], mul: { puff: 1.35, halva: 1.25, dates: 1.15 }, line: "Purim baskets — everybody wants a little something to put in them." },
    { when: ["chanukah"], mul: { silver: 1.3, glass: 1.2 }, line: "Chanukah — gifts. Everybody's buying a gift for somebody who has everything." },
    { when: ["pesachPrep", "erevPesach"], mul: { puff: 0.6, halva: 0.7, silver: 1.15 }, line: "Before Pesach nobody wants a carton of anything that crunches. A dish for the table, maybe." },
    { when: ["roshHashana", "rhPrep", "elul"], mul: { dates: 1.35, glass: 1.1 }, line: "Rosh Hashanah — dates on every table. Ask anyone's Bubbe." },
];

// ── 🧮 THE SIM (test traderules): what a played trip costs in play ──
export const SIMTIME = { economy: 45, jet: 25, sell: 10 };       // minutes: a round trip by TKA / her jet, + the selling round

// ── 🗣️ THE LINES ──
export const STALL = {
    id: "shuk_kilo", x: -100, s: 1, boardText: ["סיטונאות", "WHOLESALE"], crates: ["#8D6E63", "#A1887F", "#C9A66B"], title: "📦 Kilo & Sons — Wholesale", label: "📦 KILO & SONS — WHOLESALE",
    cap: 1.05,   // his price climbs toward × this as she clears him (his cousin's warehouse always has more); restocked every flight
    key: "npcMan", colors: { Top: "#5D4037", Bottom: "#212121", Hair: "#9E9E9E" }, who: "Shmulik of Kilo & Sons", half: 1,
    hello: ["Kilo & Sons! By the carton, by the crate, by the kilo! Not by the slab — the slab is next door.", "You're a trader? You have a trader's face. Worried, but hungry."],
    buy: ["Good choice. Tell them in America Shmulik sent you. They won't know who that is. Tell them anyway.", "Wrap it twice. The baggage men in New York are not gentle people."],
    poor: ["The money first, motek. Then the halva. That's the whole system."],
};
export const L = {
    walk: { back: "TURN BACK", step: "Walk", slow: "Don't stop now. Walk", good: "Walk normal", fast: "Too fast. Walk NORMAL",
        up: ["*looks up*", "Mm.", "Good evening."], ask: ["Long flight?", "Heavy bags?", "Late, no?"],
        // (what she says, what it adds to his interest, what he says)
        answers: [["\"Very. Good night.\"", -0.08, "Good night."], ["\"Just socks. So many socks.\"", 0.14, "…Socks."], ["\"What bags? Oh, THESE bags. Funny story!\"", 0.32, "I like stories."]],
        changed: "Actually… I do have something to declare." },
    stallQ: (kg, cap) => cap ? `By the carton. Your bags: ${kg} of ${cap} kg. What do you want?` : "By the carton. …And you'll carry it in what, your pockets? A Shlepper — 23 kilos, unbreakable, almost.",
    bag: n => n ? `👝 Another Shlepper · ${BAGS.price} 💰 (the airline charges a little more for each one)` : `👝 A Shlepper bag · ${BAGS.price} 💰`,
    row: (g, p) => `${g.icon} ${g.short} · ${p} 💰 · ${g.kg} kg`,
    newBag: (n, fee) => `That one starts bag number ${n}, motek. At the airport that bag is ${fee} 💰 — the buyers in New York had better be hungry.`,
    full: "No room, motek. Your bags are full — another Shlepper, or less halva. Less halva is never the answer.",
    closed: "Kilo & Sons is shuttered. Night, Shabbos or a holiday: even Shmulik goes home.",
    done: "‹ That's all",
    bought: (g, p) => `${g.icon} ${g.short} — ${p} 💰. Into the Shlepper.`,
    // check-in (Ben Gurion, home)
    weigh: (n, kg, fee) => `${n} trade bag${n > 1 ? "s" : ""}, ${kg} kilos. Checked bags: ${fee} 💰. Every extra bag costs a little more than the one before — the airline isn't in the charity business.`,
    pay: fee => `💳 Pay ${fee} 💰`,
    leave: "🧳 Leave them here till next time",
    paid: "Tagged. They'll see you in New York. Probably on the carousel. Possibly on another carousel.",
    left: "We'll keep them behind the counter. Come back for them — we're not a storage unit. (We are, a little.)",
    broke: "Your card says no. The bags stay with us till next time — safe, behind the counter. Shalom!",
    // customs (JFK)
    custQ: (n, v) => `Welcome home. ${n} trade bag${n > 1 ? "s" : ""}. Anything to declare? You paid ${v} 💰 for what's in there?`,
    red: duty => duty > 0 ? `🟥 Declare it all · duty ${duty} 💰` : "🟥 Declare it all · under the allowance, no duty",
    later: "‹ Not now (they stay here)",
    dutyPaid: d => d > 0 ? `${d} in duty. Stamped. Next! …Not you. You can go. Welcome home.` : "Under the allowance. Stamped. Welcome home.",
    dutyBroke: "You can't cover the duty. The bags stay in the cage till you can. We have a whole cage. It's a nice cage.",
    held: (n, owe) => `🛃 ${n} bag${n > 1 ? "s" : ""} held at JFK customs — ${owe} 💰 in duty + storage. The desk in the arrivals hall.`,
    walkedPast: "She walked past customs with her trade bags — they're held in the cage at JFK arrivals.",
    broken: (g) => `The ${g.short} came off the carousel in pieces. Hadar warned her.`,
    spoiled: (g) => `The ${g.short} went off. Dates wait for nobody.`,
    // buyers
    sellQ: (b, list) => list ? `${b.name}: "Nu, what did you bring me?"` : `${b.name}: "Nothing I want today. Bring me something from Israel and we'll talk."`,
    sellRow: (g, n, p) => `${g.icon} ${g.short} ×${n} · ${p} 💰 for one`,
    sellAll: (g, n, p) => `${g.icon} all ${n} · ${p} 💰`,
    talk: "💬 Just talk",
    sold: (b, g, n, p) => `${b.name} takes ${n > 1 ? n + " × " : ""}${g.short} for ${p} 💰.`,
    flooded: b => `${b.name}: "Again? I still have the last ones. I'll take it — for less."`,
    jobber: b => `${b.name}: "My shelves are full. I'll take it at Feldman's price — his van takes it to Lakewood."`,
    season: "",
    // slice 2
    buyHome: (g, p) => `📦 To take: ${g.short} · ${p} 💰 · ${g.kg} kg`,
    noBag: "A Shlepper? Those they sell in the shuk. Here we have everything except that.",
    packed: (g) => `${g.icon} ${g.short} — into the Shlepper. Packed for Israel.`,
    mekhesQ: (v, d) => `Anything to declare? You brought ${v} 💰 of goods${d > 0 ? ` — that's ${d} in duty` : " — under the allowance"}.`,
    mekhesRed: d => d > 0 ? `🟥 Declare · duty ${d} 💰` : "🟥 Declare · nothing to pay",
    mekhesPaid: "Stamped. B'hatzlacha with the cousins.",
    mekhesKept: (n) => `No money for the duty? We keep ${n} of them instead. It's a system. Welcome to Israel.`,
    order: o => `${o.ask} (${o.n} · open ${o.days} ${+o.days === 1 ? "day" : "days"})`,
    orderGone: o => `${o.who} bought it somewhere else. "You took too long, motek."`,
    orderRow: (o, left) => ` · 📝 ${o.who}'s order (${left} more)`,
    orderDone: o => `${o.who}'s order — done. "THIS is a person who delivers."`,
    // 🟩 slice 3: the green lane, Shimmy, the box marked BOOKS, her jet's hold (the exact player-facing words — store review)
    green: "🟩 Nothing to declare (the green lane)",
    manifestRow: "📦 Hand him Hershy's manifest (nobody reads page four)",
    manifestRead: "*turns to page four* …\"One (1) crate of nothing, assorted.\" *takes off his glasses* I've been waiting thirty years to read a page four.",
    boxRow: d => `📦 Declare it — the box is books · duty ${d} 💰`,
    plotz: ["", "Officer Plotz looks at you a second longer than he needs to.", "Officer Plotz: \"You again. Nice bags. Heavy bags.\"",
        "Officer Plotz: \"Every day this week? I'm starting a little file on you. With a sticker.\""],
    waved: saved => `Officer Plotz waves you through.${saved > 0 ? ` (${saved} 💰 of duty you didn't pay.)` : ""} He'll remember your face.`,
    stopped: (duty, fine) => `"Just a moment, please." Officer Plotz opens the Shleppers. Undeclared — into the cage. To get them out: ${duty} 💰 duty + ${fine} 💰 fine.`,
    charged: fed => fed ? "A big load: that's federal — SMUGGLING. It goes on your sheet." : "A customs fine goes on your sheet: UNDECLARED GOODS.",
    heatSub: "👀 Officer Plotz remembers your face",
    broker: { name: "Shimmy", tag: "knows a guy", emoji: "🤝", color: "#6A1B9A", dx: 2.2, dz: 1.2,
        idle: "Shimmy: \"Nice day. Nothing to carry? Then nothing to discuss.\"",
        ask: cut => `Shimmy: "Long line, heavy bags. My guy works the staff door. ${cut} 💰 and your Shleppers walk out with the cleaning cart. Mostly."`,
        deal: cut => `🤝 Deal · ${cut} 💰`, no: "‹ No thanks",
        ok: "Shimmy: \"Pleasure.\" …Your Shleppers come out with the cleaning cart. Nobody looks at the cleaning cart.",
        bust: "Shimmy's guy is on his break. Officer Plotz isn't." },
    boxBuy: `📦 A box marked BOOKS · 15 💰 (10 kg of it isn't declared)`,
    boxGot: "Shmulik: \"A box. It says BOOKS. What's in it is your business. I sell boxes.\"",
    boxHave: "📦 Your box marked BOOKS is packed",
    holyShut: "Closed — Shabbos / Yom Tov. No business today. (Your bags wait, no storage charged.)",
    jetHold: "Captain Bracha's crew loads the Shleppers into N-LULU's hold. No bag fees on your own plane.",
    ilGreen: "🟩 Nothing to declare",
    ilWaved: "The officer waves you through. Welcome to Israel.",
    ilStopped: (owe) => `Stopped. Undeclared goods — the duty and a fine, ${owe} 💰, on the spot.`,
    ilPaid: "Paid. \"Next time, the red lane. It's shorter than this conversation.\"",
    pin: "🧳 Trade", pinSub: (kg, v, held) => held ? `held at JFK customs · ${held} 💰 owed` : v ? `${kg} kg · paid ${v} 💰` : "nothing in stock",
};
// ── ✈️ HER JET'S HOLD (slice 3: power's jet / highlife's bills — fuel a leg, the crew a played week): no baggage fees ──
export const JETHOLD = { kg: 400 };
// ── ⏱️ THE MARKET'S CLOCK: floods fade with played days AND with her flights — while she's in the air, Kilo's truck comes
//   in from the moshav and the buyers sell what they took. A leg ages the market `leg` of a played day, so the next trip
//   finds the market a little recovered: more trips never make less (golden rule 14), each adds a little less. ──
export const CLOCK = { leg: 1 };
// ── 🚚 THE JOBBER: a flooded buyer still takes it — at Feldman's price — and passes it on (Mr. Feldman's van does every
//   grocery in Lakewood from Feldman's depot). The floor = Kilo's / Pinter's dearest (STALL.cap × the first price) + the duty on that side + `kg` a
//   kilo: one more carton never loses, but a hold full of cartons at the floor never pays its fuel or its bag fees. ──
export const JOBBER = { kg: 1, name: "Mr. Feldman" };
