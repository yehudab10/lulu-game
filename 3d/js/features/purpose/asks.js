// features/purpose/asks.js — 🙋 STAGE 2c: PEOPLE ASK HER FOR THINGS THAT SEND HER SOMEWHERE (ci/purpose; plan
// 3d/docs/next/ci-purpose.md › 2c). Three of the block's own people (react's cast) walk up to her in Midwood with an
// errand at a real place — react situations, the same shape as react/situations/drinks.js, added through ctx.react.add:
//   🛒 Mrs. Fruchter's car is at Tuvia's: her Thursday shop at Glatt Mahal (any till)
//   🍫 Mrs. Birnbaum's daughter is coming for Shabbos: a chocolate babka from the bakery
//   🎉 Ezzy wants to go to the cousin's simcha at the Avenue M Ballroom, and needs a grown-up to take him
// Say yes and the place is pinned on the 📱 Map (a 7 Pro and up, like Ima's list); do it and a played day later they come
// back with a thing (🍽️ Fed, a mark on how the block sees her); forget it and they say so, once. Never coins.
//
// PURE (no ctx, no DOM): the test imports this file in Node with react/rules.js and proves every end is reachable.
// `P` is what the game knows about her errands: P.state(id) → "open" | "done" | "missed" (errands.js), P.ahead() → a
// simcha is still ahead this week and she hasn't been.

/** The errands, by id: the icon + words a pin shows, the town spot it pins, the row that asks it and its "yes" key. */
export const ERRANDS = {
    shop:   { icon: "🛒", text: "Mrs. Fruchter's shopping at Glatt Mahal", place: "market", row: "askShop", yes: "yes" },
    babka:  { icon: "🍫", text: "A chocolate babka for Mrs. Birnbaum (the bakery)", place: "bakery", row: "askBabka", yes: "yes" },
    simcha: { icon: "🎉", text: "Take Ezzy to the simcha (the Avenue M Ballroom)", place: "simchaHall", row: "askSimcha", yes: "yes" },
    // (stage 3c: it rides OUT in her suitcase — no town spot; it's done in the sem's dorm, in Jerusalem)
    package: { icon: "📦", text: "Mrs. Birnbaum's package for Bracha (the sem dorm, Jerusalem)", place: null, row: "askPackage", yes: "yes" },
};
/** Played days a yes waits before "you forgot" (shop + babka; the simcha's is its own day passing). */
export const LATE = 3;

/** The chain's threads + the ends each can reach (the test proves every one). */
export const ASK_CHAINS = {
    errands: { name: "Errands", threads: { shop: ["supper", "thanks", "bus", "late"], babka: ["babka", "kind", "baked", "city"], simcha: ["danced", "home", "forgot"], package: ["called", "kind", "mail", "carried"] } },
};

export function makeRows(P) {
    return ROWS(P).map(r => {
        // (a row's `kill` goes on every branch of it — react's apply reads a branch's kill: once one beat of a thread
        //  has come, its other ending can't come after it)
        if (r.kill) for (const c of r.choices) for (const b of c.stance ? [c.ok, c.no] : [c]) b.kill = r.kill;
        return r;
    });
}
function ROWS(P) {
    const yes = (F, k) => F.flag("ask:" + k) === "yes";
    const st = k => P.state(k);
    return [
        // ── 🛒 Mrs. Fruchter's Thursday shop ──
        { id: "askShop", chain: "errands", thread: "shop", who: "gold", where: "street", town: "midwood", weight: 2,
          when: () => true,
          hook: "Lulu! You have a car, yes? I have a problem.",
          ask: "Tuvia has my car. AGAIN. The shopping at Glatt Mahal — the list is long and the bus is longer. Can you do a shop for us? Any till.",
          choices: [
              { key: "yes", label: "🛒 \"I'll do your shop\"", say: "Glatt Mahal. The list is what's on the shelf. Don't let Ezzy talk you into Bamba.", flags: { "ask:shop": "yes" } },
              { key: "no", label: "🙅 \"Not this week\"", say: "Fine. The bus. With the chicken. The chicken and I will manage.", end: "bus" },
          ] },
        { id: "shopDone", chain: "errands", thread: "shop", who: "gold", where: "street", town: "midwood", weight: 4,
          when: F => yes(F, "shop") && F.since("askShop") >= 1 && st("shop") === "done",
          hook: "Lulu! The SHOPPING!",
          ask: "Everything. Even the onions — nobody picks good onions. Who taught you? …Your mother. Of course. Come for supper, I'm making the chicken.",
          choices: [
              { key: "supper", label: "🍗 \"I'll be there\"", say: "Seven. Bring nothing. Bring dessert.", end: "supper", boost: "fed", marks: { trusted: 1 } },
              { key: "fine", label: "😊 \"Anytime, Mrs. Fruchter\"", say: "Anytime! I'm writing that down. In pen.", end: "thanks", marks: { generous: 1 } },
          ], kill: ["shopLate"] },
        { id: "shopLate", chain: "errands", thread: "shop", who: "gold", where: "street", town: "midwood", weight: 3,
          when: F => yes(F, "shop") && F.since("askShop") >= LATE && st("shop") !== "done",
          hook: "Lulu. The shopping.",
          ask: "I took the bus. With the chicken. Next time, mamele, say no. No is also an answer.",
          choices: [
              { key: "sorry", label: "🙏 \"I'm sorry, Mrs. Fruchter\"", say: "Sorry I accept. The chicken doesn't.", end: "late" },
              { key: "lie", label: "🤥 \"Glatt Mahal was closed\"", stance: "lie",
                ok: { say: "Closed? On a weekday? …Fine. The world is strange.", end: "late" },
                no: { say: "Closed. I was THERE. On the bus. With the chicken.", end: "late" } },
          ], kill: ["shopDone"] },

        // ── 🍫 Mrs. Birnbaum's babka ──
        { id: "askBabka", chain: "errands", thread: "babka", who: "feldman", where: "street", town: "midwood", weight: 2,
          when: () => true,
          hook: "Lulu, mamele! A favour. A small one. Chocolate.",
          ask: "My daughter's coming for Shabbos — the one who says I never buy anything nice. A chocolate babka from the bakery? I'll pay you back. In kugel.",
          choices: [
              { key: "yes", label: "🍫 \"One babka, coming up\"", say: "The CHOCOLATE. Not the cinnamon. Cinnamon is for people who give up.", flags: { "ask:babka": "yes" } },
              { key: "no", label: "🙅 \"Can't today\"", say: "So I'll bake. From scratch. At my age. It's fine. It's FINE.", end: "baked" },
          ] },
        { id: "babkaDone", chain: "errands", thread: "babka", who: "feldman", where: "street", town: "midwood", weight: 4,
          when: F => yes(F, "babka") && F.since("askBabka") >= 1 && st("babka") === "done",
          hook: "The BABKA!",
          ask: "My daughter said, 'Ma, since when do you buy babka?' I said, since I have a Lulu. Take a kugel. Don't argue.",
          choices: [
              { key: "kugel", label: "😋 Take the kugel", say: "Warm it at 350. NOT the microwave. I'll know.", end: "babka", boost: "fed" },
              { key: "kind", label: "🤗 \"It was nothing\"", say: "Nothing! A babka is never nothing.", end: "kind", marks: { generous: 1 } },
          ], kill: ["babkaLate"] },
        { id: "babkaLate", chain: "errands", thread: "babka", who: "feldman", where: "street", town: "midwood", weight: 3,
          when: F => yes(F, "babka") && F.since("askBabka") >= LATE && st("babka") !== "done",
          hook: "No babka. My daughter brought one. From the CITY.",
          ask: "A city babka. With a ribbon. She looked at me like I'm a museum. …I'll live.",
          choices: [
              { key: "sorry", label: "🙏 \"Sorry, Mrs. Birnbaum\"", say: "Sorry. Sorry is free. Babka costs.", end: "city" },
              { key: "truth", label: "🫵 \"City babka is better anyway\"", stance: "blunt",
                ok: { say: "…It IS better. Don't tell ANYONE.", end: "city" },
                no: { say: "Better?! Go. Go before I say something.", end: "city" } },
          ], kill: ["babkaDone"] },

        // ── 🎉 Ezzy and the simcha ──
        { id: "askSimcha", chain: "errands", thread: "simcha", who: "yanky", where: "street", town: "midwood", weight: 2,
          when: () => P.ahead(),
          hook: "Lulu! LULU! Are you going to the party at the ballroom?",
          ask: "Ima says my cousin's cousin is YOUR cousin, so I'm invited! But only if a grown-up takes me. You're a grown-up! Mostly!",
          choices: [
              { key: "yes", label: "🎉 \"You're coming with me\"", say: "YES! I'm wearing my good shoes. The ones that squeak.", flags: { "ask:simcha": "yes" } },
              { key: "no", label: "🙅 \"Not this time, Ezzy\"", say: "Okay. I'll dance in the kitchen. Alone. Like a sad cousin.", end: "home" },
          ] },
        { id: "simchaDone", chain: "errands", thread: "simcha", who: "gold", where: "street", town: "midwood", weight: 4,
          when: F => yes(F, "simcha") && F.since("askSimcha") >= 1 && st("simcha") === "done",
          hook: "Lulu. What did you DO to him?",
          ask: "He came home from the ballroom and hasn't stopped dancing. The kitchen. The stairs. The BATH. Thank you — I think.",
          choices: [
              { key: "natural", label: "💃 \"He's a natural\"", say: "A natural. Wonderful. My floors are not.", end: "danced", marks: { trusted: 1 } },
              { key: "again", label: "😅 \"I'll take him again\"", say: "You will. Next time, YOU hold the squeaky shoes.", end: "danced", marks: { generous: 1 } },
          ], kill: ["simchaMissed"] },
        // ── 📦 Mrs. Birnbaum's package for her Bracha in sem (asked only while her suitcase is out for a flight: P.flying) ──
        { id: "askPackage", chain: "errands", thread: "package", who: "feldman", where: "street", town: "midwood", weight: 5,
          when: () => (P.flying ? P.flying() : true),
          hook: "Lulu! I heard. You're FLYING. Don't deny it, the whole block knows.",
          ask: "My Bracha is in sem in Jerusalem. Second year. She never calls. One small package — it fits in your suitcase. It weighs nothing. It weighs a little.",
          choices: [
              { key: "yes", label: "📦 \"It goes in the suitcase\"", say: "A sweater, rugelach, and a note. Don't read the note. …It says CALL YOUR MOTHER.", flags: { "ask:package": "yes" } },
              { key: "no", label: "🙅 \"My suitcase is full\"", say: "Full. With WHAT? …Fine. I'll mail it. It'll get there for Pesach.", end: "mail" },
          ] },
        { id: "packageDone", chain: "errands", thread: "package", who: "feldman", where: "street", town: "midwood", weight: 4,
          when: F => yes(F, "package") && F.since("askPackage") >= 1 && st("package") === "done",
          hook: "She CALLED!",
          ask: "Bracha called. For eleven minutes! She said the rugelach arrived whole and a girl named Lulu snores less than she does. Take a kugel. TAKE it.",
          choices: [
              { key: "kugel", label: "😋 Take the kugel", say: "Eleven minutes. I timed it. Warm it at 350.", end: "called", boost: "fed" },
              { key: "kind", label: "🤗 \"She misses you\"", say: "…She said that? Don't make me cry on Avenue J.", end: "kind", marks: { generous: 1 } },
          ], kill: ["packageLate"] },
        { id: "packageLate", chain: "errands", thread: "package", who: "feldman", where: "street", town: "midwood", weight: 3,
          when: F => yes(F, "package") && F.since("askPackage") >= 1 && st("package") === "missed",
          hook: "The package came BACK?",
          ask: "To Jerusalem and home again. The best-travelled rugelach in Brooklyn. And my Bracha still didn't call.",
          choices: [
              { key: "sorry", label: "🙏 \"I'm so sorry, Mrs. Birnbaum\"", say: "Sorry. I'll mail it. Pesach, it'll get there.", end: "carried" },
              { key: "next", label: "🤞 \"Next flight. I promise.\"", say: "Next flight. I'm writing it down. In pen.", end: "carried" },
          ], kill: ["packageDone"] },
        { id: "simchaMissed", chain: "errands", thread: "simcha", who: "yanky", where: "street", town: "midwood", weight: 3,
          when: F => yes(F, "simcha") && F.since("askSimcha") >= 1 && st("simcha") === "missed",
          hook: "You FORGOT me.",
          ask: "I wore the squeaky shoes ALL DAY. Squeak. Squeak. For nothing.",
          choices: [
              { key: "sorry", label: "🙏 \"I'm so sorry, Ezzy\"", say: "…Okay. But you owe me a dance. A LONG one.", end: "forgot" },
              { key: "next", label: "🤞 \"Next one. Promise.\"", say: "PROMISE promise? Pinky. …Okay.", end: "forgot" },
          ], kill: ["simchaDone"] },
    ];
}

/** What the block says as she walks by, once a thread has ended (react's LINES). */
export const ASK_LINES = [
    { end: ["shop", "supper"], line: "Mrs. Fruchter says you pick onions like a professional. High praise. From HER." },
    { end: ["babka", "babka"], line: "Mrs. Birnbaum told the whole block about the babka. The WHOLE block." },
    { end: ["package", "called"], line: "Bracha Birnbaum CALLED her mother. Eleven minutes. They say it was you." },
    { end: ["simcha", "danced"], line: "Ezzy's still dancing. On the stoop. He says you taught him. Did you?" },
    { end: ["simcha", "forgot"], line: "Ezzy squeaks past in his good shoes and doesn't look at you. On purpose." },
];
