// features/react/data.js — 🌍 THE WORLD REACTS (roadmap 61, ci/react): every number and every line that isn't a situation.
// The owner, 2026-12-06: "Shouldn't there be more open world possibilities based on dialogue and based on drinks and drugs?
// Maybe with ethics also … we need more immersion". Tone: affectionate, cartoon, jokes about people; nobody lectures.

/** THE SWITCH — lands OFF (the coordinator looks, then switches it on). `?react=1` on for a page; a test page only with
 *  `&enable=…react…`. Rows marked `adult` also need ctx.adult; Dina's mode gets none of it. */
export const SWITCH = { on: false };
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
    gap: 240,                // s of play between two situations offered (whatever she answered)
    firstGap: 90,            // s of play in a run before the first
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
