// features/react/situations/drinks.js — 🍻 THE DRINKS CHAIN (18+): Sol cuts her off and remembers how she took it; Chaim
// had "a number" and wants her to drive him home. A row (see situations/index.js for the whole shape):
//   { id, chain, thread, who, where: "street" | "room:<id>" | "text", person: [room person ids], adult, weight, cooldown,
//     when(F), hook (the one line said walking up / the text), ask (the question), choices: [{ key, label, needs, cost,
//     stance, careful, say, flags, marks, end, kill, boost, ok: {…}, no: {…} }] }
// F (rules.js › view): is(fact, scope) · lv · state · drinking() · rung · coins · since(id) (played days) · chose(id) ·
//   out(id) · flag(k) · power · plaques · town.

const was = (F, v) => F.flag("solNight") === v;

export const ROWS = [
    // ── 🍸 Sol cuts her off (the bar; she's had too many) ──
    { id: "solCut", chain: "drinks", thread: "sol", who: "sol", where: "room:bar", person: ["bartender"], adult: true, weight: 3,
      when: F => F.state === "drunk",
      hook: "Sweetheart. Look at me. How many fingers? …That's not a number.",
      ask: "That's enough for tonight. Water's on me. We good?",
      choices: [
          { key: "water", label: "🥤 Okay, Sol. Water.", say: "Good girl. I'll remember this. I remember everything. It's a curse.", marks: { trusted: 1 }, flags: { solNight: "water" } },
          { key: "argue", label: "🫵 \"I'm FINE. Pour.\"", stance: "blunt",
            ok: { say: "…ONE. And then a seltzer the size of your head.", flags: { solNight: "one" } },
            no: { say: "That's a no from me and a no from Schlomo. Go home, mamele.", flags: { solNight: "barred" } } },
          { key: "rank", label: "🎩 \"Do you know who I am?\"", stance: "rank",
            ok: { say: "For YOU… one more. On a tab. A long tab.", flags: { solNight: "tab" } },
            no: { say: "Big shot. Big shots get water too. Same water.", flags: { solNight: "barred" } } },
          { key: "truth", label: "🍻 Tell him what you really think of his bar", stance: "truth",
            ok: { say: "HA! The CARPET! Nobody ever says the carpet. Water — and I'm keeping you.", flags: { solNight: "water" } },
            no: { say: "My late father picked that carpet. Out. OUT.", flags: { solNight: "barred" } } },
      ] },
    // ── …a played day later, Sol remembers ──
    { id: "solNext", chain: "drinks", thread: "sol", who: "sol", where: "room:bar", person: ["bartender"], adult: true, weight: 4,
      when: F => F.since("solCut") >= 1,
      hook: F => (was(F, "water") ? "There she is. The one who LISTENS." : was(F, "barred") ? "Oh. You. Hi." : "Ah! My favourite customer. My favourite DEBTOR."),
      ask: F => (was(F, "water") ? "Last night you listened. That's rare in here. Your stool's yours — first round's on me, whenever."
          : was(F, "barred") ? "Today it's seltzer for you. Tomorrow, we'll see. Unless you want to say something?"
          : "About last night's tab. It's on the wall. With a magnet."),
      choices: [
          { key: "thanks", label: "😊 Thanks, Sol", needs: { fn: F => was(F, "water") }, say: "Don't thank me. Tip Schlomo, he carried you a little.", end: "regular" },
          { key: "sorry", label: "🤗 \"Sorry about last night\"", stance: "kind", needs: { fn: F => was(F, "barred") },
            ok: { say: "…Okay. Apology accepted. The carpet forgives you too.", end: "forgiven" },
            no: { say: "Sorry's a start. Seltzer's the middle. We'll see about the end.", end: "seltzer" } },
          { key: "shrug", label: "🤷 Seltzer's fine", needs: { fn: F => was(F, "barred") }, say: "Seltzer it is. With the little umbrella, because I'm not a monster.", end: "seltzer" },
          { key: "pay", label: "💸 Pay the tab", cost: 25, needs: { fn: F => was(F, "one") || was(F, "tab") }, say: "Paid! I'm taking the magnet off. I'm keeping the magnet.", end: "square", marks: { trusted: 1 }, owe: { sol: 1 } },
          { key: "walk", label: "🚪 Walk out on it", needs: { fn: F => was(F, "one") || was(F, "tab") }, say: "…Did she just— SHE DID. Schlomo! The magnet stays!", end: "tab", marks: { crooked: 2 } },
      ] },

    // ── 🚗 Chaim had "a number" and wants her to drive (on foot in town, with a drink in her too) ──
    { id: "friendDrive", chain: "drinks", thread: "chaim", who: "chaim", where: "street", adult: true, weight: 3,
      when: F => F.drinking(),
      hook: "Lulu! LULU. Can you drive me home? I had… a number.",
      ask: "My car's right there. You'll drive? You look fine. You look GREAT. You look like two of you.",
      choices: [
          { key: "auto", label: "⚡ Call him a Tushla on AUTO", cost: 12, say: "A robot drives me? Like a KING. Tell it I'm a king.", flags: { chaimHome: "auto" }, marks: { trusted: 1 } },
          { key: "couch", label: "🛋️ \"Sleep on Ima's couch\"", say: "Your mother's couch! The one with the plastic! I'll stick to it. Literally.", flags: { chaimHome: "couch" }, marks: { generous: 1 }, owe: { chaim: 1 } },
          { key: "drive", label: "🔑 Fine — give me the keys", say: "WHEEEE— wait, which one's the brake? Kidding. Which one is it?", flags: { chaimHome: "drove" }, marks: { wild: 2 } },
          { key: "mess", label: "🫵 \"You're a mess, Chaim\"", stance: "blunt",
            ok: { say: "…I am a mess. Okay. I'll walk. Slowly. In a straight line. Ish.", flags: { chaimHome: "walked" } },
            no: { say: "A MESS? Fine! I'll drive MYSELF!", flags: { chaimHome: "selfdrove" } } },
      ] },
    // ── …the next played day: Chaim's thanks (texted), or the hedge on Avenue J has questions ──
    { id: "chaimThanks", chain: "drinks", thread: "chaim", who: "chaim", where: "text", adult: true, weight: 3,
      when: F => F.since("friendDrive") >= 1 && ["auto", "couch", "walked"].includes(F.flag("chaimHome")),
      hook: "My head hurts. My car is fine. My dignity is… we'll see. You're a mensch.",
      ask: "I owe you one. Seriously. Anything. Within reason. Within MY reason.",
      choices: [
          { key: "nothing", label: "😊 Nothing. Feel better.", say: "A mensch AND modest. I'm telling Sol. I'm telling everybody.", end: "mensch", marks: { generous: 1 }, flags: { chaimOwes: 1 } },
          { key: "drink", label: "🍻 Buy me a drink sometime", say: "Done. A seltzer. A BIG one. With the umbrella.", end: "mensch", flags: { chaimOwes: 1 } },
      ] },
    { id: "chaimCops", chain: "drinks", thread: "chaim", who: "pomerantz", where: "street", adult: true, weight: 4,
      when: F => F.since("friendDrive") >= 1 && ["drove", "selfdrove"].includes(F.flag("chaimHome")),
      hook: "Lulu. A word. Somebody drove a Buick through Mrs. Feldman's hedge last night.",
      ask: "The hedge is shaped like a car now. Know anything about it?",
      choices: [
          { key: "lie", label: "🤥 \"Must've been the wind\"", stance: "lie",
            ok: { say: "The wind. Huh. A strong wind. With a Buick. …Fine. Drive safe.", end: "clean" },
            no: { say: "The hedge has your friend's paint AND your scarf in it. Pay the hedge, Lulu.", end: "known", cost: 30 } },
          { key: "own", label: "🙋 \"It was us. I'll pay the hedge.\"", cost: 30, say: "Honest. Rare. The hedge thanks you. Mrs. Feldman doesn't, yet.", end: "owned", marks: { trusted: 1 } },
          { key: "prove", label: "🫵 \"Prove it\"", stance: "blunt",
            ok: { say: "…I can't. The hedge won't testify. Go.", end: "clean" },
            no: { say: "Oh, I'll prove it. I've got time. I've got a LOT of time.", end: "known" } },
      ] },
];

/** End states the world shows (ctx.connect rows: the person's line changes; an offer is a thing, never coins). */
export const WORLD = [
    { id: "reactSolStool", who: "sol", where: "bar", person: ["bartender"], cap: { days: 7 }, offer: true,
      end: ["sol", "regular", "forgiven", "square"],
      line: "Your stool. I kept it warm — with a hot-water bottle, don't be weird. First round's on the house.",
      effect: (c, A) => A.offer({ kind: "waive", where: "bar", max: 25, say: "🍸 on the house — Sol", wait: "a round at the bar, on the house" }),
      knows: "saves your stool — you took the water" },
    { id: "reactSolSeltzer", who: "sol", where: "bar", person: ["bartender"], cap: { days: 1 }, end: ["sol", "seltzer"],
      line: "Seltzer for the lady. House rules. Her rules, actually — she earned them.", knows: "seltzer only, since that night" },
    { id: "reactSolTab", who: "sol", where: "bar", person: ["bartender"], cap: { days: 2 }, end: ["sol", "tab"],
      line: "See the wall? That's your tab. Framed. People come to look at it.", knows: "your tab is framed on the wall" },
    // (Sal's haggle: she told him what she REALLY thinks of his suit and it didn't land — he remembers for three days)
    { id: "reactSalSaid", who: "sal", where: "greet:sal", cap: { days: 3 }, adult: true, when: F => F.didRecent("saidItSal", 3),
      line: "You. The suit critic. My wife says hello — she agrees with you. I'm not talking to either of you.", knows: "remembers what you said about his suit" },
];
/** What the block says as she walks by (one now and then, inside the shared speech turn). */
export const LINES = [
    { end: ["chaim", "mensch"], line: "Chaim says you're a mensch. He says it to EVERYBODY. Loudly." },
    { end: ["chaim", "known"], line: "Watch your hedges, everybody — Lulu's out!" },
    { end: ["chaim", "owned"], line: "She paid for the hedge herself. Who does that?" },
];
