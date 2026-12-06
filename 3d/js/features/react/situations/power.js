// features/react/situations/power.js — 🎩 THE POWER CHAIN (needs features/power on): the mayor wants a small wrong favour
// back; the plaque with her name gets a complaint from the man whose bench it was. Row shape: situations/drinks.js.
// Fictional mayor, a local paving contract, no real-world politics. A name goes on a bench — nothing holy.

const m = (F, v) => F.flag("mayor") === v;
const p = (F, v) => F.flag("pincus") === v;

export const ROWS = [
    // ── 📞 the mayor's small wrong favour (she's a Macher: he takes her calls, so he makes them too) ──
    { id: "mayorAsk", chain: "power", thread: "mayor", who: "mayor", where: "text", weight: 3,
      when: F => F.power && F.rung >= 3,
      hook: "Lulu! The mayor here. A small thing. Tiny. Call me back — I mean, answer this.",
      ask: "My nephew Shmerel bid on the paving contract. You're on the Board's good side. One word from you? And that parking thing of yours stays… lost.",
      choices: [
          { key: "yes", label: "🤝 \"Consider it done\"", say: "THAT'S my girl. Shmerel paves like an angel. A slow angel.", flags: { mayor: "yes" }, marks: { crooked: 2 } },
          { key: "no", label: "🤗 \"I'd rather not, Your Honour\"", stance: "kind",
            ok: { say: "No hard feelings! (There are feelings. Small ones. Paved over.)", flags: { mayor: "no" } },
            no: { say: "…I'll remember that. I remember EVERYTHING. Ask my wife.", flags: { mayor: "no" } } },
          { key: "bribe", label: "🫵 \"That's a bribe, Your Honour\"", stance: "blunt",
            ok: { say: "A BRIBE? It's a… favour. A favour with a hat on. Forget I called.", flags: { mayor: "no" } },
            no: { say: "Who said bribe? Did you hear bribe? Nobody said bribe. Goodbye.", flags: { mayor: "no" } } },
      ] },
    // ── …two played days later: the Shmooze is on the paving story ──
    { id: "mayorPaper", chain: "power", thread: "mayor", who: "kvetchman", where: "street", weight: 4,
      when: F => m(F, "yes") && F.since("mayorAsk") >= 2,
      hook: "Yenta Kvetchman, the Midwood Shmooze. Two minutes. One minute. A comment!",
      ask: "Shmerel the nephew got the paving contract. Your name's in the Board's minutes. Comment?",
      choices: [
          { key: "lie", label: "🤥 \"Never heard of him\"", stance: "lie",
            ok: { say: "Nothing? Fine. I print NOTHING. In very big letters.", end: "pocket" },
            no: { say: "You danced at his wedding. There's a PHOTO. Page one, Thursday.", end: "scandal", scandal: true } },
          { key: "none", label: "🤐 \"No comment\"", say: "\"No comment.\" The best comment. It means yes.", end: "pocket", marks: { crooked: 1 } },
          { key: "spill", label: "🗣️ \"The mayor asked me to\"", say: "…Say that again, slower, into this. You're brave. Or meshuga. Page one either way.", end: "whistle", marks: { trusted: 2 } },
      ] },
    { id: "mayorCold", chain: "power", thread: "mayor", who: "mayor", where: "text", weight: 3,
      when: F => m(F, "no") && F.since("mayorAsk") >= 2,
      hook: "The mayor's office: the mayor is… very busy this week. Very.",
      ask: "He says the ribbon thing is postponed. Indefinitely. (The Board heard you said no. Between us? They liked it.)",
      choices: [
          { key: "fine", label: "👍 \"Fine by me\"", say: "Fine by you. I'll tell him. He'll sulk. He's good at it.", end: "straight", marks: { trusted: 1 } },
          { key: "basket", label: "🧺 Send him a fruit basket", cost: 20, say: "A fruit basket! With the little pears! He's thawing. I can hear it.", end: "thawed" },
      ] },

    // ── 🪑 her name on Mr. Pincus's bench ──
    { id: "plaqueGripe", chain: "power", thread: "plaque", who: "pincus", where: "street", weight: 3,
      when: F => F.plaques > 0,
      hook: "That plaque. With your name. It's on MY bench.",
      ask: "Forty years I sit on that bench. Now it says your name. Where do I sit? On YOU?",
      choices: [
          { key: "share", label: "🤝 \"I'll get your name on it too\"", say: "AND Pincus? …Spelled right? Then fine. FINE.", flags: { pincus: "share" }, marks: { generous: 1 } },
          { key: "nice", label: "🤗 \"Sit wherever you like, Mr. Pincus\"", stance: "kind",
            ok: { say: "Polite. Fine. I sit on the left. Your name's on the right. Nobody touches.", flags: { pincus: "share" } },
            no: { say: "\"Wherever I like\"! It was ALWAYS wherever I like!", flags: { pincus: "war" } } },
          { key: "lean", label: "😠 \"It's MY bench now\"", stance: "threaten",
            ok: { say: "…I'll sit on the other bench. It's fine. It's a bench. They're all benches.", flags: { pincus: "moved" } },
            no: { say: "Threaten ME? I was in Korea! The restaurant. On Kings Highway. Still!", flags: { pincus: "war" } } },
      ] },
    { id: "plaqueNext", chain: "power", thread: "plaque", who: "pincus", where: "street", weight: 3,
      when: F => F.since("plaqueGripe") >= 1,
      hook: F => (p(F, "share") ? "Look! A sticker: AND PINCUS." : p(F, "moved") ? "I'm on the OTHER bench. Happy?" : "I wrote a letter to the Shmooze. About you."),
      ask: F => (p(F, "share") ? "Spelled right. Unlike yours, the first day. Sit. There's room. On the right."
          : p(F, "moved") ? "The other bench has a pigeon. The pigeon is mean. I hope you sleep well."
          : "Four pages. Both sides. I used the word \"upstart\" nine times."),
      choices: [
          { key: "sit", label: "🪑 Sit with him", needs: { fn: F => p(F, "share") }, say: "You sit like a person. Your grandmother sat like that. A good sitter.", end: "friends", marks: { trusted: 1 } },
          { key: "sorry", label: "🤗 \"I'm sorry, Mr. Pincus\"", stance: "kind", needs: { fn: F => !p(F, "share") },
            ok: { say: "…Sorry. Okay. Come. The left side. Bring the pigeon a cracker.", end: "friends" },
            no: { say: "Sorry doesn't un-write a letter. The Shmooze prints Thursdays.", end: "letter" } },
          { key: "shrug", label: "🤷 \"Enjoy the bench\"", needs: { fn: F => !p(F, "share") }, say: "I will. I'll enjoy it AT you.", end: F => (p(F, "war") ? "letter" : "cold") },
      ] },
];

export const WORLD = [];
export const LINES = [
    { end: ["mayor", "pocket"], line: "Nice paving on the avenue. Shmerel's paving. You know Shmerel?" },
    { end: ["mayor", "scandal"], line: "Did you read the Shmooze? Our Lulu's on page one!" },
    { end: ["mayor", "whistle"], line: "That's the one who told the Shmooze. Brave. Or crazy. Both is allowed." },
    { end: ["plaque", "friends"], line: "Pincus saved you the left half of the bench. He's never saved ANYBODY anything." },
    { end: ["plaque", "cold"], line: "Pincus moved benches because of you. The pigeon is furious." },
    { end: ["plaque", "letter"], line: "Pincus wrote about you in the Shmooze. Four pages. Both sides." },
];
