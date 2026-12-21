// features/highlife/data.js — 💸 THE HIGH LIFE (roadmap 77 C, ci/highlife): every number + line lives here.
// Pure data (Node-importable: scripts/tests3d/highliferules.js proves the money paths with a long sim).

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
    sideAsk: "The side pocket. I hear things a day early. A little more up, and the Fairness Commission reads everyone's tape. Your call.",
    sideOpts: ["Put it in the side pocket", "The regular fund", "Not now"],
    sideRisk: p => `About ${Math.round(p * 100)} in 100 they read it`,
    wordTook: "Feffer pockets it without looking. \"Benches. You'll love benches.\"",
    wordRisk: p => `About ${Math.round(p * 100)} in 100 the paper finds out`,
    caseTook: "Benny slides the case under your seat. It smells like a Tuesday.",
    caseRisk: p => `About ${Math.round(p * 100)} in 100 customs opens it`,
    broke: n => `That's ${n.toLocaleString("en-US")} coins. Up here they don't take IOUs.`,
    done: "We already talked. Enjoy the flight.",
    // letters
    fundLetter: (firm, n, back) => back >= n ? `${firm}: your quarter. In ${n.toLocaleString("en-US")}, back ${back.toLocaleString("en-US")}. Mazel tov, modestly.`
        : back > 0 ? `${firm}: your quarter. In ${n.toLocaleString("en-US")}, back ${back.toLocaleString("en-US")}. The market had a feeling.`
        : `${firm}: the fund has… closed. Mrs. Rosenzweig is "travelling". Back: 0.`,
    sideCaught: (fine) => `The Fairness Commission read the side pocket's tape. Everything it made is gone, a ${fine.toLocaleString("en-US")} fine, and Courtroom 2B wants to hear about it.`,
    wordPaid: n => `Councilman Feffer: "The benches are in. Your company's invoice cleared." ${n.toLocaleString("en-US")} in.`,
    wordCaught: (fine) => `The Midwood Shmooze: BENCHES FOR BUCKS — a councilman's contract went to a jet passenger. The contract's void, a ${fine.toLocaleString("en-US")} fine, and a charge for the court.`,
    casePaid: n => `Benny: "The cheese arrived. The Don is very happy. The cheese is very happy." ${n.toLocaleString("en-US")} in.`,
    caseCaught: (fine) => `Customs opened the case at the private terminal. Forty wheels of undeclared cheese. A ${fine.toLocaleString("en-US")} fine and a charge for the court. Benny has never met you.`,
    // the bills
    statement: (sum, paid) => paid ? `This week's high life: ${sum.toLocaleString("en-US")} coins. Paid. You're welcome.`
        : `This week's high life: ${sum.toLocaleString("en-US")} coins. You don't have it. I have a pencil, not a miracle.`,
    behind1: "One week behind. People notice. Pilots notice first.",
    crewWalked: "The crew walked. Captain Bracha says it was an honour, but rent is rent. Pay what's owed and they're back.",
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
        defense: "Your Honour, my client merely supported public seating. Generously. In cash.",
        court: [
            { who: "PROSECUTOR", p: "prosecutor", text: "Exhibit A: a bench. Exhibit B: an envelope, found under Exhibit A." },
            { who: "JUDGE", p: "judge", text: "The court will stand. Not on a bench. Order." },
        ] },
    { key: CASE.charge, name: CASE.charge, weight: 2,
        cop: ["Forty wheels. On a private jet. That's not a snack.", "Customs wants a word. The cheese has several."],
        lulu: ["It was a GIFT!", "I didn't know it was cheese! I thought it was… very heavy socks!"],
        defense: "Your Honour, my client was carrying a case for a man she had never met. Several times.",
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
