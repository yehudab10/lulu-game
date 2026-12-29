// features/highlife/data.js — 💸 THE HIGH LIFE (roadmap 77 C, ci/highlife): every number + line lives here.
// Pure data (Node-importable: scripts/tests3d/highliferules.js proves the money paths with a long sim).

import { restWord } from "../seasons/restword.js";
/** THE SWITCH (`?highlife=0` turns it off for a page; tests: `&enable=…highlife`). */
export const SWITCH = { on: true };

/** A played day / week (the same clock as power: a real day she played). */
export const WEEK = 7;

// ══ ✈️ ABOARD — who asked for a lift on her jet ═════════════════════════════════════════════════════════════════════
/** On a flight (her own or a charter) the chance somebody is aboard, and who (weights). Seeded per flight. */
export const ABOARD = {
    chance: 0.7,
    who: [["fund", 0.4], ["council", 0.3], ["family", 0.3]],
    camZ: 0.45,                                                 // the cabin's upright lens slides this far toward her (power's jetcabin › cam)
    seat: { x: -0.05, z: 0.8, ry: Math.PI - 0.45, y: -0.2 },    // the couch along the far wall, turned to her across the aisle (the club seats hide a guest from the lens)
};

export const GUESTS = {
    fund: { name: "Mrs. Rosenzweig", key: "npcWoman", emoji: "💼", color: "#1B5E20",
        colors: { Top: "#263238", Bottom: "#263238", Hair: "#5D4037" },
        firm: "Kugel Capital Partners" },
    council: { name: "Councilman Feffer", key: "npcMan", emoji: "🏛️", color: "#4E342E",
        colors: { Top: "#5D4037", Bottom: "#3E2723", Hair: "#9E9E9E" } },
    family: { name: "Benny Shpilkis", key: "npcMan", emoji: "🧳", color: "#212121",
        colors: { Top: "#212121", Bottom: "#212121", Hair: "#212121" } },
};

// 💼 THE FUND — a stake settles a played week later. A RATE on capital over played time (never per press), real downside.
//   normal quarter: r = mid ± spread (uniform) · a bad one: `bad.r` (p `bad.p`) · the fund folds: `fold.r` (p `fold.p`)
//   money past the fund's ROOM earns half of a gain (losses in full): depth, not a cap.
//   THE SIDE POCKET (crooked): `side.edge` more in a normal quarter, and the Fairness Commission reads the tape —
//   p(caught) = side.p0 + side.dp × heat (heat +1 a use, −1 every `side.fade` played days); caught = every gain clawed
//   back, a fine of `side.fine` × the stake, INSIDER TRADING on law's file.
export const FUND = {
    sizes: [1000, 5000, 25000, 100000],
    fee: 0.01,                     // taken as she hands it over
    mid: 0.055, spread: 0.05,
    bad: { p: 0.10, r: -0.20 },
    fold: { p: 0.012, r: -0.85 },
    room: 30000,
    settle: 7,                     // played days
    side: { edge: 0.07, p0: 0.12, dp: 0.08, fade: 7, fine: 0.3, charge: "INSIDER TRADING" },
};

// 🏛️ THE QUIET WORD — an envelope now, a city contract that pays `pay` `days` played days later. p(found) = p0 + dp × heat
//   (heat +1 a word, −1 every `fade` played days). Found = the contract voided, a fine, the charge, the Shmooze.
export const WORD = { envelope: 2000, pay: 4500, days: 3, p0: 0.18, dp: 0.12, fade: 7, fine: 4000,
    charge: "BRIBING A PUBLIC SERVANT (A CITY CONTRACT)" };

// 🧳 THE CASE — "It's cheese." Pays on landing. p(searched) = p0 + dp × heat (heat +1 a case, −1 every `fade` played days).
//   Searched = the pay gone, a fine, the charge.
export const CASE = { pay: 2500, p0: 0.12, dp: 0.09, fade: 7, fine: 5000, charge: "SMUGGLING (UNDECLARED CHEESE)" };

// ══ 🧾 THE BILLS — what the high life costs to keep ═══════════════════════════════════════════════════════════════════
/** Her own jet, on top of power's hangar (power/data.js › JET.upkeep a played day). */
export const UPKEEP = {
    fuel: 1200,                    // a leg on her own jet
    crew: 1500,                    // a played week (Captain Bracha + the crew)
    // falling behind: statements she couldn't cover in a row → what people do
    crewWalks: 2,
    repo: 3,
};

export const ACCOUNTANT = { finds: 20000,                 // an accountant finds anyone holding this much (a 📞 contact appears)
    name: "Mr. Zeitlin", tag: "your accountant", emoji: "🧮", color: "#37474F", thread: "Mr. Zeitlin" };

export const LINES = {
    // aboard
    captainGuest: { fund: "Mrs. Rosenzweig asked for a lift. She brought her own cushion.",
        council: "Councilman Feffer asked for a lift. He says it's official business. He took two rugelach.",
        family: "Benny Shpilkis asked for a lift. He brought a case. He won't put it down." },
    hello: { fund: ["Mrs. Rosenzweig. Kugel Capital. I don't do small talk, I do small print.", "At this altitude, money talks quieter. I like that."],
        council: ["Feffer. City council. Off the record, everything's off the record up here.", "Nice jet. The city could use one. Purely for inspections."],
        family: ["The Don says hello. The Don says a lot of things. Mostly hello.", "Don't mind the case. The case is shy."] },
    ask: { fund: "A stake in the fund? It settles in a week. Up or down — that's a fund.",
        council: "There's a city contract. Sidewalk benches, very boring. Somebody's company gets it. Could be yours.",
        family: "Carry this home for us. It's cheese. Very good cheese. Don't open it. Customs doesn't need to know about cheese." },
    rows: {
        stake: n => `Put ${n.toLocaleString("en-US")} in the fund`,
        side: "Ask about the side pocket",
        word: n => `Hand over ${n.toLocaleString("en-US")} for the contract`,
        carry: n => `Carry the case · ${n.toLocaleString("en-US")} on landing`,
        nah: "Not now",
    },
    stakeTook: (n, firm) => `Done. ${n.toLocaleString("en-US")} with ${firm}. You'll get a letter in a week.`,
    sideAsk: "The side pocket is for news I hear a day early. It earns a little more. It's also against the law, and the Fairness Commission checks. Your call.",
    sideOpts: ["Put it in the side pocket", "The regular fund", "Not now"],
    sideRisk: p => `They catch it about ${Math.round(p * 100)} times in 100`,
    wordTook: "Feffer pockets it without looking. \"Benches. You'll love benches.\"",
    wordRisk: p => `About ${Math.round(p * 100)} in 100 the paper finds out`,
    caseTook: "Benny slides the case under your seat. It smells like a Tuesday.",
    caseRisk: p => `About ${Math.round(p * 100)} in 100 customs opens it`,
    broke: n => `That's ${n.toLocaleString("en-US")} coins. Up here they don't take IOUs.`,
    done: "We already talked. Enjoy the flight.",
    // letters
    fundLetter: (firm, n, back) => back >= n ? `${firm}: your quarter. In ${n.toLocaleString("en-US")}, back ${back.toLocaleString("en-US")}. Mazel tov, modestly.`
        : back > 0 ? `${firm}: your quarter. In ${n.toLocaleString("en-US")}, back ${back.toLocaleString("en-US")}. The market had a feeling.`
        : `${firm}: the fund has… closed. Mrs. Rosenzweig is "traveling". Back: 0.`,
    sideCaught: (fine) => `The Fairness Commission read the side pocket's tape. Everything it made is gone, a ${fine.toLocaleString("en-US")} fine, and Courtroom 2B wants to hear about it.`,
    wordPaid: n => `Councilman Feffer: "The benches are in. Your company's invoice cleared." ${n.toLocaleString("en-US")} in.`,
    wordCaught: (fine) => `The Midwood Shmooze: BENCHES FOR BUCKS — a councilman's contract went to a jet passenger. The contract's void, a ${fine.toLocaleString("en-US")} fine, and a charge for the court.`,
    casePaid: n => `Benny: "The cheese arrived. The Don is very happy. The cheese is very happy." ${n.toLocaleString("en-US")} in.`,
    caseCaught: (fine) => `Customs opened the case at the private terminal. Forty wheels of undeclared cheese. A ${fine.toLocaleString("en-US")} fine and a charge for the court. Benny has never met you.`,
    // the bills
    statement: (sum, paid) => paid ? `This week's high life: ${sum.toLocaleString("en-US")} coins. Paid. You're welcome.`
        : `This week's high life: ${sum.toLocaleString("en-US")} coins. You don't have it. I have a pencil, not a miracle.`,
    behind1: "One week behind. People notice. Pilots notice first.",
    crewWalked: "The crew walked. Captain Bracha says it was an honor, but rent is rent. Pay what's owed and they're back.",
    crewWhy: "Captain Bracha: \"The crew walked — they weren't paid. Mr. Zeitlin has the bill. Or TKA flies, they have pretzels.\"",
    crewBack: "Paid in full. The crew is back. Captain Bracha already ironed the little towels.",
    repo: "The leasing company came to the apron with a tug and a clipboard. N-LULU is theirs again. Mr. Zeitlin is very quiet.",
    card: "What the high life costs, a week at a time.",
    nothing: "You don't keep anything expensive. Very sensible. Very boring.",
    owe: n => `Pay what's owed · ${n.toLocaleString("en-US")}`,
    paid: "Paid. The pencil rests.",
    shabbos: "Mr. Zeitlin doesn't do numbers on Shabbos.",
};

/** The charges' own lines (law.addCharge) — the court hears them. */
export const CHARGES = [
    { key: WORD.charge, name: WORD.charge, weight: 2,
        cop: ["Benches. Forty of them. And one envelope.", "The councilman remembers you. Vividly. For a reduced sentence."],
        lulu: ["I LIKE benches!", "It was a donation to sitting down!"],
        defense: "Your Honor, my client merely supported public seating. Generously. In cash.",
        court: [
            { who: "PROSECUTOR", p: "prosecutor", text: "Exhibit A: a bench. Exhibit B: an envelope, found under Exhibit A." },
            { who: "JUDGE", p: "judge", text: "The court will stand. Not on a bench. Order." },
        ] },
    { key: CASE.charge, name: CASE.charge, weight: 2,
        cop: ["Forty wheels. On a private jet. That's not a snack.", "Customs wants a word. The cheese has several."],
        lulu: ["It was a GIFT!", "I didn't know it was cheese! I thought it was… very heavy socks!"],
        defense: "Your Honor, my client was carrying a case for a man she had never met. Several times.",
        court: [
            { who: "BAILIFF", p: "bailiff", text: "Exhibit A: the cheese. *the gallery holds its nose*" },
            { who: "JUDGE", p: "judge", text: "Open a window. Then, order." },
        ] },
];

// ══ 🏨 LANDING 2 — the suite as a home (a standing booking at the TKA, through ctx.hotel's comps) ═══════════════════════
//   Billed every played night it's kept, on THE BILLS (Zeitlin's statement) — whether she sleeps there or not; the desk
//   always has her suite waiting (a comp `from: "standing"`). Behind `UPKEEP.crewWalks` weeks → the booking is dropped and
//   the manager says so at the door the next time she walks in.
export const SUITE = { night: 600, from: "standing", manager: "Mr. Plotkin", emoji: "🛎️", color: "#B71C1C",
    rowKeep: n => `Keep the TKA suite · ${n.toLocaleString("en-US")} a night`, rowDrop: "Let the suite go",
    kept: "The TKA's top suite is yours every night. Doris has your key. Mr. Plotkin has your bill.",
    let: "The suite goes back to the hotel. Doris will miss you. Mr. Plotkin less.",
    dropped: "The TKA dropped your standing booking: two weeks unpaid. Your things are with the bell captain.",
    door: ["Ms. Lulu. A word. The suite is… no longer yours. Your bags are at the bell stand. We folded the robe.",
           "Mr. Plotkin, the manager. Two weeks, no payment. The suite went to a dentist from Ohio. He loves it."],
    sub: "billed every night, slept in or not" };

// ══ 🌃 LANDING 3 — ONE EVENING: dinner → the table → the party → the morning → the bill ════════════════════════════════
//   Who gets invited (a person sends the letter — never a hidden gate): a bonus week (finance:bonus), the boiler room's
//   dinner (finance:party), holding `invite.coins`, or power's rung ≥ `invite.rung`. Anyone else can still slip Mr. Faivel
//   something (the crooked road: he may keep it and stay full). Every money path is a gamble drawn when the coins leave.
export const EVE = {
    invite: { coins: 40000, rung: 3, bonusDays: 7, every: 3 },     // an invitation at most every `every` played days (a person's patience, not a cap: he invites when there's a dinner)
    car: 120,                                                      // 🚗 the town car to Gelt Street (a sink; the firm pays after the boiler room's dinner)
    slip: { n: 300, keep: 0.25 },                                  // 🤵 a slip for Mr. Faivel: p(he pockets it and stays "full")
    // 🍽️ the investors' dinner — three people pitch (each "Not now" too)
    cousin: { sizes: [2000, 10000], days: 5, odds: [[0.60, 0], [0.25, 1.8], [0.12, 3.0], [0.03, 8.0]] },   // EV ≈ 1.05 — a coin flip with a tail
    place: { sizes: [5000, 25000], days: 7, mid: 0.02, spread: 0.10, bad: { p: 0.05, r: -0.40 } },         // the CEO's private placement: about flat
    merger: { n: 25000, days: 4, approve: 0.5, up: 1.25, down: 0.85,                                       // City Hall signs (or not)
        envelope: 3000, approveBought: 0.85, p0: 0.20, dp: 0.12, fade: 7, fine: 6000, charge: "BRIBING A PUBLIC SERVANT (A MERGER)" },
    // 🧾 the cheque — who pays it is the game
    cheque: { n: 3600, look: 0.15, account: 0.05, reach: { p0: 0.2, rep: 0.1, rung: 0.08, max: 0.8 },
        expense: { p0: 0.15, dp: 0.10, fade: 7, x: 2, days: 2, charge: "EXPENSE FRAUD (A STEAK DINNER)" } },
};
// 🎩 THE PRIVATE TABLE at Resorts Whirled (the casino's recorded wager exception: through ITS purse + ledger, a real edge).
//   High card against the house: higher wins even money, a tie gives half back, lower loses → return 162.5 / 169 ≈ 96.2 %.
//   Lenny keeps it for people who can show `min` at the cage (a price she can see). Between hands, THE QUIET WORD: a man
//   at the table "hears things first" — money on his word settles the next played day; the Commission reads the tape.
export const TABLE = { bets: [1000, 5000, 25000], min: 10000, host: "Lenny (the host)",
    tip: { sizes: [5000, 20000], days: 1, right: 0.6, up: 1.3, down: 0.8, p0: 0.12, dp: 0.08, fade: 7, fine: 0.3, charge: "INSIDER TRADING" },
    tipper: "Mr. Gelbfish (at the private table)" };
// 🥂 THE AFTER-PARTY in her suite + THE MORNING AFTER. The party's bill goes on Zeitlin's statement (room service + the
//   damage, drawn now); ctx.buzz's made-up items only (a guest offers; "No thanks" always); a NAPKIN DEAL she can sign —
//   while she's had something she can't read the odds. In the morning: a hangover, the bill, the deal as a letter, the Shmooze.
export const PARTY = { bill: 2500, damage: { p: 0.3, lo: 1000, hi: 4000 },
    napkin: { cost: 5000, good: 0.35, goodBack: 9000, badBack: 1500 },
    deals: ["a share in a racehorse called Cholent", "a quarter of a kosher food truck in Boca", "a timeshare in the Catskills (the third week of March)", "a stake in a pickle-of-the-month club"],
    hangover: 40 };
/** The leasing company's man at the apron (landing 4): the repo waits for her there `wait` played days, then it's a letter. */
export const LEASE = { name: "Mr. Klotz (Shlep Leasing)", wait: 3, emoji: "📋", color: "#455A64" };

export const EVE_LINES = {
    invite: { founder: "Mr. Faivel, personally: a founder eats at the round table. The one with the candle. Any night you like — I'll tell the kitchen you're coming, every night, just in case.",
        bonus: "Mazel tov on the bonus. Tonight: the round table at the Gevaldik Grill. Three people who'd like to meet you. Wear the good shoes.",
        party: "The floor's dinner is at the Gevaldik Grill tonight — the round table's yours, the car's on Shtick & Sons.",
        rich: "Somebody told somebody you're somebody. The round table at the Gevaldik Grill, tonight. There's always a check.",
        rung: "A table at the Gevaldik Grill has your name on the little card. People are very curious about you." },
    carRow: n => `🚗 Send a town car to the Gevaldik Grill · ${n}`, carFree: "🚗 Send a town car to the Gevaldik Grill · the firm's",
    carSays: "A long black car at the curb. The driver says nothing. The seats say \"money\".",
    faivelIn: "Mr. Faivel: \"Your party is waiting. The round table. With the candle.\"",
    faivelSlipAsk: n => `"We are full." He looks at your hand. He looks at the ceiling. (Put ${n} in it?)`,
    faivelSlipRows: n => [`Put ${n} in his hand`, "Not now"],
    faivelSlipOk: "The slip disappears like a magic trick. \"Ah — a table just opened up. The round one. With the candle.\"",
    faivelSlipNo: "The slip disappears like a magic trick. \"Still full. But thank you for your… interest.\" He keeps it.",
    table: "🍽️ Sit down at the round table",
    pitch: {
        cousin: ["Cousin Shloimy", "Ice cubes. KOSHER ice cubes. By subscription. Every home in Lakewood, every week. Don't laugh — the freezers are already there."],
        place: (co) => ["the CEO of " + co, `Buy a piece of ${co}, quietly. Before the board meeting. Not after. After is for other people.`],
        merger: (mayor) => ["Mr. Bupkis (Bupkis Holdings)", `I want to buy the company that makes the city's pickle barrels. City Hall has to sign. ${mayor}'s office decides. Or… an envelope decides faster.`],
    },
    rows: { stake: n => `Put in ${n.toLocaleString("en-US")}`, merger: n => `Put money in · ${n.toLocaleString("en-US")}`, envelope: (n, e) => `Put money in + an envelope for the aide · ${(n + e).toLocaleString("en-US")}`, nah: "Not now" },
    took: { cousin: "Shloimy hugs you over the bread basket. \"You'll see. Ice. Is. Forever.\"", place: "The CEO slides a paper across. \"Sign here. And here. And never mention here.\"", merger: "Mr. Bupkis toasts with seltzer. \"To pickles. And to friends at City Hall.\"" },
    chequeArrives: n => `The check arrives in a leather folder. ${n.toLocaleString("en-US")} coins. Nobody looks at it. Everybody looks at it.`,
    chequeRows: (n, acct) => [`💳 Pay for everybody · ${n.toLocaleString("en-US")}`, "🤲 Reach for it… slowly", `🧮 Pay later, through Mr. Zeitlin · ${acct.toLocaleString("en-US")}`, "🧾 Say it was for work: the firm pays", "Not now"],
    reachP: p => `Reach slowly, and somebody else pays about ${Math.round(p * 100)} times in 100`,
    expenseP: p => `If the firm pays, they notice about ${Math.round(p * 100)} times in 100`,
    paid: "You pick it up without looking. Everybody looked. Shloimy will tell this story at three weddings.",
    beaten: "Mr. Bupkis snatches it. \"Please. Next time, you.\" (There's always a next time.)",
    stuck: n => `Nobody reaches. Not even a little. You pay — ${n.toLocaleString("en-US")} with the tip the waiter's face asked for.`,
    onAccount: "\"Put it on Zeitlin.\" Mr. Faivel writes it in a little book. Mr. Zeitlin will write it in a bigger one.",
    expensed: "\"Client dinner.\" You write it on the receipt. The receipt doesn't believe you, but it's paper.",
    noFirm: "Which firm? You'd need a job with an expense account first. The check waits.",
    after: "Mr. Bupkis, on the way out: \"Lenny at Resorts Whirled keeps a private table tonight. And somebody's having a party in the TKA's top suite after.\"",
    expenseCaught: n => `Your firm's auditor: one steak dinner, "client: unclear". Pay it back twice — ${n.toLocaleString("en-US")} — and a word with the court.`,
    cousinLetter: (n, back) => back > n ? `Cousin Shloimy: "ICE IS FOREVER! I told you!" In ${n.toLocaleString("en-US")}, back ${back.toLocaleString("en-US")}.` : `Cousin Shloimy: "The ice… melted. It's a seasonal business, it turns out." In ${n.toLocaleString("en-US")}, back 0.`,
    placeLetter: (co, n, back) => `${co}: your private placement. In ${n.toLocaleString("en-US")}, back ${back.toLocaleString("en-US")}. ${back >= n ? "The board meeting went well." : "The board meeting went… long."}`,
    mergerLetter: (ok, n, back) => ok ? `Bupkis Holdings: City Hall signed! The pickles are merged. In ${n.toLocaleString("en-US")}, back ${back.toLocaleString("en-US")}.` : `Bupkis Holdings: City Hall said no. Something about the barrels. In ${n.toLocaleString("en-US")}, back ${back.toLocaleString("en-US")} after the lawyers.`,
    mergerCaught: f => `The Midwood Shmooze: PICKLE-GATE — an envelope, a merger, a mayor's aide who "doesn't recall". The deal's void, a ${f.toLocaleString("en-US")} fine, and a charge for the court.`,
    // the private table
    tableRow: "🎩 Sit at the private table (Lenny)",
    tableShort: n => `The private table plays big. Come back with ${n.toLocaleString("en-US")} coins and the velvet rope opens. Until then, the slots love you.`,
    tableHi: "Lenny lifts the velvet rope. \"High card against the house. Higher wins, a tie gives you half back. No pressure. Some pressure.\"",
    tableRows: bets => bets.map(b => `Play a hand · ${b.toLocaleString("en-US")}`).concat(["Stand up"]),
    hand: (me, them, res) => `You: ${me}. The house: ${them}. ${res}`,
    tipAsk: "Between hands, Mr. Gelbfish leans over. \"Kugel Air. Tomorrow. Up. I hear things before the things happen.\"",
    tipRows: sizes => sizes.map(n => `Put ${n.toLocaleString("en-US")} on his word`).concat(["Not now"]),
    tipRisk: p => `The Commission finds out about ${Math.round(p * 100)} times in 100`,
    tipTook: "Gelbfish taps his nose. \"You didn't hear it from me. You didn't hear it at all. What were we talking about?\"",
    tipLetter: (n, back) => back >= n ? `Mr. Gelbfish was right. In ${n.toLocaleString("en-US")}, back ${back.toLocaleString("en-US")}. He sends a fruit basket. It's mostly pears.` : `Mr. Gelbfish was wrong. In ${n.toLocaleString("en-US")}, back ${back.toLocaleString("en-US")}. He's "in Florida".`,
    tipCaught: f => `The Fairness Commission read the tape: money on a table tip, the day before the news. The gains are gone, a ${f.toLocaleString("en-US")} fine, and INSIDER TRADING for the court.`,
    // the party + the morning
    partyHello: ["*the music's loud enough to feel* Somebody brought a chocolate fountain. Somebody else brought a second one, out of spite.", "The suite is FULL. Half the floor from Shtick & Sons, a man in a cape, and Mr. Bupkis doing a speech to a lamp."],
    partyGuests: ["Whose suite is this? Yours? Mazel tov! Where's the seltzer?", "I'm not dancing, I'm REBALANCING.", "Shhh — the lamp is listening.", "Tomorrow I'm rich. Tonight I'm EXTRA rich."],
    offer: "a guest in sunglasses (indoors)",
    offerAsk: "\"You look tired. Shvitz? Makes the night longer. Makes the morning… also longer.\"",
    offerRows: ["Take a Shvitz", "Just a seltzer", "No thanks"],
    napkinAsk: (deal, p) => `Mr. Bupkis, a napkin, a pen: "${deal} — sign here, I'll fill in the rest." ${p}`,
    napkinRisk: (p, fuzzy) => fuzzy ? "(The napkin is… swimming. The numbers won't hold still.)" : `About ${Math.round(p * 100)} in 100 it's any good.`,
    napkinRows: ["Sign the napkin", "Not now"],
    signed: "You sign. With a flourish. Possibly with a breadstick.",
    morning: "The morning after. Bright. Very bright. Somebody left a shoe in the ice bucket.",
    napkinGood: (deal, back) => `About last night: you own ${deal}. It's… actually good? A check for ${back.toLocaleString("en-US")} (Mr. Zeitlin is speechless).`,
    napkinBad: (deal, back) => `About last night: you own ${deal}. It's worth about ${back.toLocaleString("en-US")}. Mr. Zeitlin has questions. Mostly "why".`,
    shmooze: ["THE MIDWOOD SHMOOZE: SEEN — a party in the TKA's top suite till 4. A lamp gave an interview.", "THE MIDWOOD SHMOOZE: ROOM 1 AT THE TKA — neighbors report 'a chocolate fountain and a man in a cape'. Management 'is aware'."],
    billLine: "The party (room service + the damage)",
};

// ══ 🏙️ THE PENTHOUSE — the top of Chutzpah Tower on Gelt Street (Manhattan; penthouse.js, the room in wallst/penthouse.js) ══
//   A home she can LEASE (every played night on THE BILLS) or BUY (once, then the co-op's maintenance every night + a little
//   more for every other home she owns — real estate's rule). Who says no is a PERSON: Mrs. Pinkas-Ganz, the co-op board's
//   president, interviews her in the lobby (Ruben the doorman fetches her). The board reads her money story: where the
//   coins came from (highlife's heat, warrants on file, what she owes Zeitlin), how much she has, how often she's asked.
//   The crooked road: an envelope for the board's "building fund" — it helps; the Shmooze may find it (growing with use).
//   Nothing here pays coins: the sale returns LESS than she paid (proven in highlifepenthouse).
export const PENT = {
    name: "the Chutzpah Tower penthouse", short: "the penthouse", emoji: "🏙️", color: "#263238",
    night: 2000,                                   // leased: a played night on THE BILLS (the TKA suite is 600)
    price: 900000,                                 // bought: paid on the spot when the board says yes
    maint: 450, tax: 0.1,                          // bought: the co-op's maintenance a night, +10 % of it for every other home (ctx.realestate.count)
    sell: 0.88, forced: 0.7,                       // selling back through the board (transfer tax + broker) · a forced sale
    fee: 750,                                      // the application (the board's lawyer reads it; kept either way)
    board: { p0: 0.55, rich: 0.2, richLease: 60000, heat: 0.1, warrant: 0.35, owing: 0.2, tries: 0.12, triesFade: 4, min: 0.03, max: 0.95 },
    gift: { n: 25000, up: 0.35, p0: 0.12, dp: 0.12, fade: 10, after: 3, fine: 15000, charge: "BRIBING A CO-OP BOARD" },
    evict: 0.2,                                    // a played day with a money crime on file while she lives there: p(the board meets about her)
    crimes: /INSIDER|SECURITIES|FRAUD|SMUGGL|BRIB|LAUNDER|PONZI|EMBEZZL/,
    doorman: "Ruben (the doorman)", president: "Mrs. Pinkas-Ganz (the co-op board)", housekeeper: "Mrs. Shapiro (the housekeeper)",
    hello: ["Good evening. Chutzpah Tower, the residences. Are you… expected?", "Residents only past the lobby. Unless you're a resident. Are you a resident? You have the shoes of a resident."],
    home: ["Welcome home, Ms. Lulu. The elevator's waiting. It's always waiting. It's that kind of elevator.", "Evening, Ms. Lulu. Seventy floors, no stops. I told the other floors to wait."],
    ask: "\"The penthouse? Mrs. Pinkas-Ganz is on the board. She's in the lobby. She's always in the lobby. Shall I?\"",
    rows: { lease: n => `Apply to lease · ${n.toLocaleString("en-US")} a night`, buy: n => `Apply to buy · ${n.toLocaleString("en-US")}`, gift: n => `Slip an envelope for the building fund · ${n.toLocaleString("en-US")}`, not: "Not now" },
    interview: "\"Sit. Where does the money come from? Take your time. Take less time.\"",
    yes: { lease: "\"Approved. Ruben has your key. The rent goes on your accountant's statement. Every night. Even the nights you're not here.\"",
           buy: "\"Approved. It's yours. The maintenance is every night. The board is forever.\"" },
    no: { warrant: "\"No. The board reads the Shmooze. Your name was in the police column. Twice, in bold.\"",
          heat: "\"No. Our lawyer asked where the money came from. You said 'around'. 'Around' is not a bank.\"",
          owing: "\"No. Your accountant's statement came back… unpaid. We like our residents boring.\"",
          broke: n => `"With what? The board would like to see ${n.toLocaleString("en-US")}. In coins. Not in confidence."`,
          tries: "\"Again? The board has met about you. Twice. The board is tired. Come back when the board has slept.\"",
          any: "\"No. The board doesn't give reasons. The board gives looks.\"" },
    get shabbos() { return restWord("\"The board doesn't meet on Shabbos. Come back after. The penthouse isn't going anywhere. It's on the seventieth floor.\""); },
    giftTaken: "She doesn't look at the envelope. The envelope disappears. \"The building fund thanks you. Now — where does the money come from?\"",
    scandal: "THE MIDWOOD SHMOOZE: THE CO-OP BOARD'S \"BUILDING FUND\" — 25,000 in an envelope, and a new resident on seventy. Mrs. Pinkas-Ganz has resigned to spend more time with the lobby.",
    letGo: { lease: "The lease ends tonight. Ruben will miss you. The elevator less.", sold: n => `Sold back through the board: ${n.toLocaleString("en-US")} after the transfer tax and the broker. Mrs. Pinkas-Ganz is already interviewing a dentist.` },
    dropped: "Chutzpah Tower ended your lease: two weeks unpaid. Your things are with Ruben. He folded them. Badly.",
    arrears: "The co-op board: your maintenance is two weeks behind. Pay Mr. Zeitlin, or the board sells it for you. The board does not sell well.",
    foreclosed: n => `The co-op board sold the penthouse to cover what you owed. What was left, ${n.toLocaleString("en-US")}, went to Mr. Zeitlin.`,
    evicted: "The co-op board met about you (your name, the police column, bold). The penthouse is no longer yours. Ruben has your things.",
    door: ["Ms. Lulu. A word, by the door. The board… met. Your things are behind my desk. I'm sorry. I folded the robe.",
           "Ruben, the doorman. The board said no more elevator. I argued. I lost. I'm a doorman."],
    view: ["Seventy floors down, a taxi honks. Up here it sounds like applause.", "The whole of Gelt Street, lit up like a ticker. Somebody's losing money down there. Not tonight, not you.", "You can see the bridge. You can see the tunnel. You can see a man on the ferry waving. You wave back. He was waving at a gull."],
    sofa: ["The sofa is white. Very white. You sit very carefully.", "You sink in. The sofa costs more than the car. It's a better listener."],
    shapiro: ["I dusted the piano. Nobody plays it. It's a very clean silence.", "The fridge has seltzer, kugel, and a cheese nobody ordered. I didn't ask.", "Your accountant called. He sounded… pale. Over the phone, pale."],
    sub: { lease: "every night, even if you sleep somewhere else", buy: "the maintenance, every night" },
};
