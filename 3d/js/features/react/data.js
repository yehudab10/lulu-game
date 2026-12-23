// features/react/data.js — 🌍 THE WORLD REACTS (roadmap 61, ci/react): every number and every line that isn't a situation.
// The owner, 2026-12-06: "Shouldn't there be more open world possibilities based on dialogue and based on drinks and drugs?
// Maybe with ethics also … we need more immersion". Tone: affectionate, cartoon, jokes about people; nobody lectures.

/** THE SWITCH — ON since 2026-12-07 (it landed off; the coordinator looked, then switched it on). `?react=0` off for a page,
 *  `?react=1` on; a test page only with `&enable=…react…`. Rows marked `adult` also need THE 18+ SWITCH — and, inside the
 *  iPhone app, substances on there too (index.js › adultOk); Dina's mode gets none of it. */
export const SWITCH = { on: true };
export const ID = "react";

/** The facts (≤ 6). A level 0–3 per GROUP and per PERSON; `is(fact)` = level ≥ TUNE.isAt. */
export const FACTS = ["generous", "crooked", "wild", "feared", "trusted"];
/** The groups people belong to (cast.js › group). A town id reads as its street. */
export const GROUPS = {
    street: { name: "The block", icon: "🏘️" },
    law: { name: "The precinct", icon: "🚓" },
    bar: { name: "The bar crowd", icon: "🍸" },
    hall: { name: "City Hall", icon: "🏛️" },
    trade: { name: "The shops", icon: "🛍️" },
};

/** Where each fact comes from in what the game ALREADY counts: [counter, points each, the group it's known in ("*" =
 *  everywhere)]. Counters: the shared save's stats (by id) + a few read from services (index.js › counters). A group-tagged
 *  counter counts in full in its group and half elsewhere ("word gets around", slowly). */
export const SOURCES = {
    generous: [["communityChesed", 1, "street"], ["communityHelped", 1, "street"], ["crimePackagesBack", 2, "street"], ["homesLemonade", 0.5, "street"]],
    crooked: [["uwBribes", 3, "law"], ["homesBreakIns", 2, "street"], ["crimePackagesKept", 2, "street"], ["powerFavours", 2, "hall"], ["powerDeals", 3, "hall"]],
    wild: [["drinks", 1, "bar"], ["escapes", 2, "law"], ["jailbreaks", 3, "law"], ["crimeJaywalkSprees", 1, "street"]],
    feared: [["notoriety", 3, "*"], ["carjacks", 2, "street"]],
    trusted: [["camPaid", 1, "law"], ["cityhallPaid", 1, "hall"], ["heistFoils", 2, "street"], ["crimeReports", 1, "street"]],
};

export const TUNE = {
    levels: [3, 7, 14],      // points → level 1 / 2 / 3
    isAt: 2,                 // is(fact) = level ≥ this
    tick: 2,                 // s between picker checks (game time, while she's free)
    gap: 540,                // s of play between two situations offered (whatever she answered): ≥ 9 minutes — a living town, not a nag
    perDay: 5,               // at most this many offered in a PLAYED day (the coordinator: "~5 a played day")
    roomNear: 4.5,           // m: in a room, the person speaks only once she's this close (so she SEES them)
    firstGap: 180,           // s of play in a run before the first
    waitStreet: 45,          // s a passer-by waits with ✋ TALK before walking on (= "not now")
    waitRoom: 60,            // s the person in a room waits
    waitText: 1800,          // s a 📱 "wants a word" waits (real time) before it lapses
    walkAway: 30,            // m: walk this far from the passer-by and they give up (= "not now")
    streetNear: 16,          // m: a passer-by this close can walk up
    cooldown: 30,            // real minutes before a row is offered again after "not now" / ignored (a row can say more)
    streetLine: [80, 150],   // s between two "how the block sees her" lines on foot (inside the shared speech turn)
    deeds: 60,               // the deeds log's cap
    sayFor: 3.4,             // s a walk-up line stays up
};

/** Who she is to each group, one line in 📱 › 🤝 Who knows you: the strongest fact at level ≥ 2 (ties: this order). */
export const SEEN = {
    street: { generous: "the girl who helps — they wave first", crooked: "they lock the car when she parks", wild: "the one with the stories", feared: "people cross the street. Politely.", trusted: "they'd leave her the keys" },
    law: { generous: "the one who brings donuts", crooked: "a cop expects a \"thank you\" every time", wild: "they know her car by the sound", feared: "they call for backup when she's in", trusted: "pays on time — a rare bird" },
    bar: { generous: "buys the room a round", crooked: "her tab is a work of fiction", wild: "a legend. Not a good one.", feared: "Big Schlomo steps aside", trusted: "Sol saves her stool" },
    hall: { generous: "on every donor list", crooked: "the mayor's friend (wink)", wild: "the clerks have a nickname for her", feared: "the clerks stamp faster", trusted: "her forms are always right" },
    trade: { generous: "tips the guy who carries it out", crooked: "they count the change twice", wild: "the shops know her laugh", feared: "they don't haggle with her", trusted: "they let her pay next time" },
};
export const SEEN_NONE = "doesn't know you yet";

/** "Not now" — the one word the dialog always offers (golden rule 13). */
export const NOT_NOW = "‹ Not now";
export const NOT_NOW_REPLY = ["Another time.", "Sure, sure. I'll catch you.", "No rush. It'll keep.", "Go, go."];

// ── landing 4: the story as the neighbourhood tells it (social.js) ──
/** What a deed IS, in a few words: by deed kind ("<row>:<choice>" or "stance:<id>"; a prefix matches), else by its
 *  biggest mark. Cartoon; about what she did, never about anything holy. */
export const TELL = {
    kinds: {
        "wallet:back": "gave a lost wallet back, every dollar", "wallet:keep": "kept a wallet she found", "wallet:cops": "walked a lost wallet to the precinct",
        "copAsks:pay": "paid off Officer Knish", "copAsks:report": "reported Officer Knish", "copAsks:no": "told Officer Knish no",
        "solCut:argue": "argued with Sol over the last drink", "solCut:truth": "told Sol EXACTLY what she thinks of his bar", "solCut:water": "took the seltzer like a mensch",
        "friendDrive:drive": "drove after a few, with Lipa in the car", "friendDrive:couch": "put Lipa on a couch instead of behind a wheel", "friendDrive:auto": "took Lipa's keys",
        "rentShort:lend": "covered Mrs. Birnbaum's rent", "rentShort:broke": "said no to Mrs. Birnbaum",
        "mayorAsk:yes": "did the mayor a little favour", "mayorAsk:bribe": "did the mayor a favour with an envelope in it", "mayorPaper:spill": "told the paper everything",
        "coverKid:cover": "covered for Ezzy", "coverKid:snitch": "told on Ezzy",
        "plaqueGripe:share": "shared the plaque with Mr. Pincus", "plaqueGripe:lean": "leaned on Mr. Pincus",
        "powerExposed": "got caught in a deal — it's in the Shmooze", "argue:": "stepped into an argument on the corner", "introduce:yes": "introduced Lipa and Blimi", "hush:pay": "paid somebody to keep quiet",
        "secret:tell": "spilled somebody's secret", "secret:use": "has something on somebody", "callIn:no": "wouldn't return a favour",
        "stance:bribe": "slipped somebody an envelope", "stance:threaten": "leaned on somebody", "stance:rank": "pulled rank — \"do you know who I am?\"",
    },
    marks: { "+generous": "did something nice for somebody", "+crooked": "did something a little crooked", "+wild": "made a scene", "+feared": "scared somebody",
        "+trusted": "kept her word", "-trusted": "got caught in a fib", "-generous": "was stingy", any: "did a thing" },
};
/** Words other features use for a mark → the fact it means (before ci/polish-connect these counted for nothing). */
export const ALIAS = { kind: "generous", sneaky: "crooked", flashy: "wild" };
/** Deeds other features record without saying who saw: [kind (or its prefix), who saw it, what it was]. No row = nobody saw
 *  (a secret stays one). The words go into TELL, the people into the deed (index.js › did). */
export const SAW = [
    ["subwaySeat", ["feldman"], "gave up her seat on the Q"], ["subwayKind", ["feldman"], "was good to somebody on the Q"], ["subwayBag", ["yossi"], "brought back a bag from the subway"],
    ["fareHop", ["grossman"], "hopped the turnstile"], ["cutline", ["gold"], "cut a line. A LINE."], ["animalsHome", ["pincus", "moti"], "walked somebody's animal home"], ["shokoHome", ["pincus"], "brought Shoko home"],
    ["raccoonCans", ["grossman"], "was seen with the raccoon. By the cans."], ["goatPaper", ["teitelbaum"], "let a goat eat a government form"], ["petShow", ["gold"], "took a pet to the pet show"], ["catMouse", ["moti"], "lent a shop her cat"],
    ["israelGift", ["feldman"], "brought presents back from Israel"], ["ruckus:belt", ["pincus", "schlomo"], "won the belt at Pincus's"], ["ruckus:peace", ["sol"], "broke up a fight at the bar"], ["ruckus:rescue", ["yossi"], "chased off a thief for somebody"], ["ruckus:ran", ["pincus"], "ran from a fight"],
    ["ipoListed", ["sal", "kvetchman"], "took her company public"], ["secretary:met", ["teitelbaum"], "got in to see the mayor through the secretary"], ["careers:awakening", ["kvetchman"], "told a full room the truth"],
    ["careers:mayor:clean", ["teitelbaum"], "turned down an envelope"], ["careers:election:fraud", ["kvetchman"], "did something funny with the ballots"], ["showCheat", ["gold"], "cheated at the PET SHOW"],
];
for (const [k, , words] of SAW) TELL.kinds[k] = words;
/** How each nature tells a story (the teller's FIRST nature): {what} = the story, {from} = who told them. */
export const VOICE = {
    nosy: "Did you HEAR? Lulu {what}. ({from} told me, I'm just saying.)",
    soft: "Poor thing — Lulu {what}. Somebody should bring her a kugel.",
    proud: "Not that I'd repeat it, but Lulu {what}.",
    strict: "For the record: Lulu {what}. {from} confirms.",
    greedy: "Lulu {what}. Interesting. VERY interesting.",
    tough: "Lulu {what}. Good for her.",
};
/** The weekly paper (its line lives in the chat — ci/hud took the Kvetch out of the phone). */
export const PAPER = { who: "kvetchman", line: "🗞️ THE MIDWOOD SHMOOZE, this week: local girl {what}. Details nobody asked for, page 6." };
/** Landing 5: favours. A person owes her at most `owe` (and she them); a refused call-in closes their favours `cold` days. */
export const FAVOUR = { owe: 2, cold: 7, callAfter: 2, callCost: 30 };
