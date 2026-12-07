// features/react/situations/block.js — 🏘️ PLAIN NEIGHBOURHOOD LIFE: Ezzy broke his mother's window and wants a cover
// story (a big bird). Some situations have no clean answer. Row shape: situations/drinks.js.

const kd = (F, ...v) => v.includes(F.flag("kid"));

export const ROWS = [
    { id: "coverKid", chain: "kid", thread: "yanky", who: "yanky", where: "street", town: "midwood", weight: 2,
      when: () => true,
      hook: "Lulu! Lulu! It's an EMERGENCY!",
      ask: "I broke my mother's window. With a ball. A small ball! Can you say it was a bird? A big bird? A really big one?",
      choices: [
          { key: "cover", label: "🐦 \"A big bird. Got it.\"", say: "THE BEST. You're the best. Flap your arms when you say it. For realism.", flags: { kid: "covered" } },
          { key: "own", label: "🤗 \"Tell her yourself. I'll come with.\"", stance: "kind",
            ok: { say: "…Okay. You'll hold my hand? Not in front of anybody.", flags: { kid: "told" }, marks: { trusted: 1 } },
            no: { say: "NO WAY. I'm running away. To the porch. Forever.", flags: { kid: "ran" } } },
          { key: "snitch", label: "🫵 \"I'm telling her\"", careful: true, say: "TRAITOR! …Okay it's fair. It's a little fair.", flags: { kid: "snitched" }, witness: ["gold"] },
      ] },
    { id: "kidNext", chain: "kid", thread: "yanky", who: F => (kd(F, "snitched") ? "yanky" : "gold"), where: "street", town: "midwood", weight: 3,
      when: F => F.since("coverKid") >= 1,
      hook: F => (kd(F, "told") ? "Lulu! He told me himself!" : kd(F, "snitched") ? "You told. I'm not mad. I'm a LITTLE mad." : "Lulu. A word. About a bird."),
      ask: F => (kd(F, "told") ? "Who taught him to own up like that? You? Come for supper Tuesday. I'm making the chicken."
          : kd(F, "snitched") ? "I'm grounded till I'm forty. But Ima says you're \"a straight shooter\". What's that?"
          : "A BIRD broke my window. A bird that wears sneakers, size two. Lulu — look me in the eye."),
      choices: [
          { key: "supper", label: "🍗 \"Tuesday. I'll be there.\"", needs: { fn: F => kd(F, "told") }, say: "Seven o'clock. Bring nothing. Bring dessert.", end: "supper", boost: "fed" },
          { key: "shoot", label: "😊 \"It means I don't lie to your mother\"", needs: { fn: F => kd(F, "snitched") }, say: "…That's a weird superpower. Okay.", end: "truth" },
          { key: "bird", label: "🐦 \"It was a BIG bird\"", stance: "lie", needs: { fn: F => kd(F, "covered", "ran") },
            ok: { say: "…A big bird. Fine. I'll call the bird people. Ezzy, you're helping me sweep.", end: "bird" },
            no: { say: "Lulu. You flapped your arms. NOBODY flaps their arms. I'm telling the block you lie like a rug. A nice rug.", end: "busted" } },
          { key: "truth", label: "🙋 \"It was Ezzy. He's sorry.\"", needs: { fn: F => kd(F, "covered", "ran") }, say: "I KNEW it. Thank you. Ezzy — inside. NOW.", end: "truth", marks: { trusted: 1 } },
      ] },
];

export const WORLD = [];
export const LINES = [
    { end: ["yanky", "bird"], line: "Ezzy waves at you like you're a rock star. A rock star who saw a big bird." },
    { end: ["yanky", "busted"], line: "Mrs. Fruchter says you lie like a rug. A NICE rug. Still a rug." },
    { end: ["yanky", "supper"], line: "Mrs. Fruchter's chicken! You got invited for the chicken? Nobody gets the chicken." },
];
