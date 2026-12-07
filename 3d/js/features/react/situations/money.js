// features/react/situations/money.js — 💰 MONEY ON THE BLOCK (Midwood, on foot): Mrs. Birnbaum is short on rent; Ezzy finds a
// wallet. Nothing here PAYS her coins (golden rule 5): she can lend / pay (a sink), and what comes back is a thing —
// a kugel (🍽️ fed), a slice on the house (one waiting offer), a word on the block. Row shape: situations/drinks.js.

const r = (F, ...v) => v.includes(F.flag("rent"));
const w = (F, v) => F.flag("wallet") === v;

import { ROOMS } from "../../shops/data.js";      // (Shloimy's shop by its own name — the name audit)
export const ROWS = [
    { id: "rentShort", chain: "money", thread: "rent", who: "feldman", where: "street", town: "midwood", weight: 2,
      when: () => true,
      hook: "Lulu, mamele, come here a second. Just a second. Maybe two.",
      ask: "The rent's due and my pension check is late. Sixty coins — I'll pay you back Thursday. Which Thursday, I can't promise.",
      choices: [
          { key: "lend", label: "💸 Lend her 60", cost: 60, say: "An ANGEL. I'm telling your mother. I'm telling HER mother.", flags: { rent: "lent" }, marks: { generous: 2 }, owe: 1 },
          { key: "half", label: "💸 \"I can do 30\"", cost: 30, say: "Thirty! Thirty is half an angel. Still an angel.", flags: { rent: "half" }, marks: { generous: 1 }, owe: 1 },
          { key: "broke", label: "🤥 \"I'm broke too\"", stance: "lie",
            ok: { say: "Oy, you too? This economy. Go, eat something.", flags: { rent: "no" } },
            no: { say: "Broke? With those shoes? …Fine. Fine. I'll manage. I always manage.", flags: { rent: "no" } } },
          { key: "chaim", label: "🫵 \"Ask Lipa — he's family\"", stance: "blunt",
            ok: { say: "Lipa! My nephew! He owes ME! You're right. Smart girl.", flags: { rent: "chaim" } },
            no: { say: "Lipa? Lipa can't pay for his own SOUP.", flags: { rent: "no" } } },
      ] },
    { id: "rentNext", chain: "money", thread: "rent", who: "feldman", where: "street", town: "midwood", weight: 3,
      when: F => F.since("rentShort") >= 2,
      hook: F => (r(F, "lent", "half") ? "Thursday came! The pension didn't. But the KUGEL did." : r(F, "chaim") ? "Lipa paid! You were right!" : "I found it! Under the mattress!"),
      ask: F => (r(F, "lent", "half") ? "Take it. Don't argue. The money comes when it comes — and I told the WHOLE block what you did."
          : r(F, "chaim") ? "He paid. He says you sent him. He also says you owe him a drink. I don't ask."
          : "Sixty coins under the mattress! I should check the mattress more. Who needs a bank?"),
      choices: [
          { key: "kugel", label: "😋 Take the kugel", needs: { fn: F => r(F, "lent", "half") }, say: "Warm it at 350. NOT the microwave. I'll know.", end: "kugel", boost: "fed" },
          { key: "forget", label: "🤗 \"Forget the money, Mrs. Birnbaum\"", needs: { fn: F => r(F, "lent", "half") }, say: "…Forget? Nobody forgets. But I'll remember you said it.", end: "kugel", boost: "fed", marks: { generous: 1 } },
          { key: "good", label: "😊 \"Good for you\"", needs: { fn: F => r(F, "chaim", "no") }, say: "Good for ME. Now go, you're blocking my sun.", end: F => (r(F, "chaim") ? "family" : "mattress") },
      ] },

    // ── 👛 the wallet Ezzy found (Mr. Grossman's) ──
    { id: "wallet", chain: "money", thread: "wallet", who: "yanky", where: "street", town: "midwood", weight: 2, witness: ["yanky"],
      when: () => true,
      hook: "Lulu! LULU! Look what I found! On the sidewalk!",
      ask: "A wallet! A gift card for Kosher Kingdom and a picture of a REALLY ugly baby. Whose is it?",
      choices: [
          { key: "back", label: "🏠 Bring it to Mr. Grossman", say: "That's what Mr. Grossman's baby looks like?! Poor baby.", flags: { wallet: "back" }, marks: { trusted: 1, generous: 1 } },
          { key: "keep", label: "🛒 Keep the gift card", careful: true, say: "…Can I have a lollipop from Kosher Kingdom? For not telling? I'm KIDDING. Mostly.", flags: { wallet: "kept" }, marks: { crooked: 2 }, boost: "fed" },
          { key: "cops", label: "🚓 Hand it in at the precinct", say: "The POLICE? Can I come? Do they have a siren I can push?", flags: { wallet: "cops" }, marks: { trusted: 1 } },
      ] },
    { id: "walletNext", chain: "money", thread: "wallet", who: "grossman", where: "street", town: "midwood", weight: 3,
      when: F => F.since("wallet") >= 1,
      hook: F => (w(F, "kept") ? "Somebody used my Kosher Kingdom card…" : "YOU! The wallet!"),
      ask: F => (w(F, "kept") ? "Bought rugelach. Forty rugelach. Ezzy says he saw a pink car near Kosher Kingdom. Know anything?"
          : "That ugly baby is my GRANDSON. I told Shloimy at Slice of Sinai — your next slice, he puts on my account."),
      choices: [
          { key: "thanks", label: "😊 \"Glad it found you\"", needs: { fn: F => !w(F, "kept") }, say: "Found me! Like a song. Go — Shloimy's waiting with the slice.", end: "slice", owe: 1 },
          { key: "lie", label: "🤥 \"Pink cars are everywhere\"", stance: "lie", needs: { fn: F => w(F, "kept") },
            ok: { say: "True. Everywhere. It's a pink time. …Never mind.", end: "away" },
            no: { say: "Pink cars are everywhere. Your SCARF isn't. I'll be counting my pockets when you walk by.", end: "caught" } },
          { key: "own", label: "🙋 \"It was me. Here's for the card.\"", cost: 25, needs: { fn: F => w(F, "kept") }, say: "…Honest, at least. Late, but honest. Keep a rugelach.", end: "square", marks: { trusted: 1 } },
      ] },
];

export const WORLD = [
    { id: "reactMotiSlice", who: "pizza", where: "shopsPizza", place: ROOMS.pizza.midwood.name, person: ["server"], cap: { days: 7 }, offer: true, end: ["wallet", "slice"],
      line: "Grossman's grandson's picture is on my wall now — next to the menu. Your slice is on his account.",
      effect: (c, A) => A.offer({ kind: "waive", where: "shopsPizza", max: 20, say: "🍕 on Grossman's account", wait: "a slice, on Mr. Grossman", place: ROOMS.pizza.midwood.name }),
      knows: "a slice on Mr. Grossman — you returned his wallet" },
];
export const LINES = [
    { end: ["rent", "kugel"], line: "Mrs. Birnbaum's telling everyone about the sixty coins. Everyone. The MAILMAN." },
    { end: ["wallet", "caught"], line: "Grossman checks his pockets when you walk by. Both pockets." },
    { end: ["wallet", "slice"], line: "That's the girl who brought back Grossman's wallet! Ugly baby and all!" },
];
