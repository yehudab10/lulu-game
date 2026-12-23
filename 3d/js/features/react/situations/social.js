// features/react/situations/social.js — 🗣️ THE CAST BETWEEN THEMSELVES (landings 4–6): hush · secrets · call-ins · a corner
// argument · an introduction. Row shape: situations/drinks.js, plus these branch fields (index.js › run applies them):
//   owe: n (with the row's person: + they owe her, − she owes them) | { id: n }
//   hush: true (the one who saw her deed won't pass it on) · loud: true (they tell the whole group tomorrow)
//   secret: "kept" | "told" | "warned" | "used" (what she did with the secret about someone)
//   settle: true (a call-in answered) · cold: true (a call-in refused: their favours close FAVOUR.cold days)
//   side: 0 | 1 (she took a side in an argument) · peace: true (the feud is over: the relation goes) · rel: { "a|b": kind }
// The person is decided by the view (F.hush() / F.secret() / F.callIn() / F.argue()) — index.js holds what they point at
// for the length of the talk. None of these pays her a coin; a few cost her some (a sink).
import { CALLIN } from "../favours.js";
import { person } from "../cast.js";

const N = id => person(id).name;
const n_ = id => N(id).replace(/^The /, "the ");
const callOf = F => CALLIN[F.callIn()] || CALLIN.default;

/** The arguments on the corner (both people present, a feud between them). */
export const ARGUE = [
    { a: "feldman", b: "grossman", topic: "whose leaves are on whose sidewalk", aSays: "HIS tree. MY sidewalk. Simple.", bSays: "The WIND, Lulu. Tell her about the wind." },
    { a: "kvetchman", b: "pincus", topic: "the bench", aSays: "It's a PUBLIC bench. I'm the public.", bSays: "Forty years I sit here. Forty! The bench knows me." },
    { a: "pomerantz", b: "knish", topic: "the last donut at the precinct", aSays: "It had my NAME on it. On a sticky note.", bSays: "Sticky notes aren't evidence, Pomerantz." },
];

export const ROWS = [
    // ── 🤐 someone saw what she did — and wants something ──
    { id: "hushAsk", chain: "hush", who: F => F.hush().who, where: "text", weight: 4, once: false, cooldown: 60,
      when: F => !!F.hush(),
      hook: "I saw what you did. Just so you know that I know.",
      ask: F => `I could forget it. People forget things. ${F.hush().who === "kvetchman" ? "Editors especially." : "With a little help."}`,
      choices: [
          { key: "keep", label: "🤗 \"Keep it between us?\"", stance: "kind",
            ok: { say: "Between us. But you owe me one. I'll remember which one.", hush: true, owe: -1 },
            no: { say: "Between us? Sweetheart, there IS no \"between us\" on this block.", loud: true } },
          { key: "pay", label: "💸 \"For your trouble\" (30)", cost: 30, say: "Trouble? What trouble? I didn't see a thing. I'm blind as a bat.", hush: true, marks: { crooked: 1 } },
          { key: "lean", label: "😠 Lean on them", stance: "threaten",
            ok: { say: "…Fine. FINE. I saw nothing. Nothing!", hush: true },
            no: { say: "Oh, you're THREATENING me now? Wait till the block hears THIS.", loud: true } },
          { key: "shrug", label: "🫵 \"Tell whoever you want\"", say: "Your funeral. I'm calling my sister.", marks: { trusted: 1 } },
      ] },

    // ── 🤫 she heard something about someone; the one who'd want it asks ──
    // (the answers SAY what she knows and about whom: overheard once in passing, "Tell them" meant nothing by the time somebody asked)
    { id: "secretAsk", chain: "secrets", who: F => F.secret().wants, where: "text", weight: 3, once: false, cooldown: 60,
      when: F => !!F.secret(),
      hook: F => `Psst. Got a minute? It's about ${n_(F.secret().about)}.`,
      ask: F => `You heard something about ${n_(F.secret().about)}. Don't make the face — I can tell. Spill.`,
      choices: [
          { key: "kept", label: "🤐 \"Heard nothing\"", say: "Nothing. Sure. Nothing is my favorite thing to hear. (It isn't.)", secret: "kept", owe: { $from: 1 } },
          { key: "tell", label: F => `🗣️ Tell: ${F.secret().short}`, say: F => `NO. ${n_(F.secret().about)}? Oh, I'm going to enjoy this.`, secret: "told", marks: { wild: 1, trusted: -1 } },
          { key: "warn", label: F => `🤗 Go warn ${n_(F.secret().about)}`, say: "Warn them? What are you, a saint? Fine, fine. Keep your secrets.", secret: "warned", owe: { $about: 1 }, marks: { trusted: 1 }, witness: ["$about"] },
          { key: "use", label: F => `😏 Tell only ${n_(F.secret().about)}: "I know"`, say: "Ooh. You're a dangerous one. I like you. I'm scared of you, but I like you.", secret: "used", owe: { $about: 1 }, marks: { crooked: 1, feared: 1 }, witness: ["$about"] },
      ] },

    // ── 🤝 she owes them one, and they call it in (saying no costs) ──
    { id: "callIn", chain: "favours", who: F => F.callIn(), where: "text", weight: 3, once: false, cooldown: 120,
      when: F => !!F.callIn(),
      hook: "About that favor…",
      ask: F => callOf(F).ask,
      choices: [
          { key: "yes", label: F => "🤝 " + callOf(F).yes + (callOf(F).cost ? ` (${callOf(F).cost})` : ""), cost: F => callOf(F).cost | 0, say: "THAT'S what I like to hear. We're square.", settle: true, marks: { trusted: 1 } },
          { key: "no", label: "🙅 \"Not this time\"", say: "Not this time. Okay. I'll remember \"not this time\".", settle: true, cold: true, marks: { trusted: -2 } },
      ] },

    // ── 🗯️ two of the cast arguing on the corner — step in, or don't ──
    { id: "argue", chain: "corner", who: F => F.argue().a, where: "street", town: "midwood", weight: 1, once: false, cooldown: 180,
      when: F => !!F.argue(),
      hook: F => `Lulu! LULU! Settle this! ${F.argue().aSays}`,
      ask: F => `${N(F.argue().b)}: "${F.argue().bSays}" — it's about ${F.argue().topic}. Whose side are you on?`,
      choices: [
          { key: "a", label: F => `👉 Side with ${n_(F.argue().a)}`, say: "HA! You hear that? Even Lulu says!", side: 0, witness: ["$b"] },
          { key: "b", label: F => `👉 Side with ${n_(F.argue().b)}`, say: "Fine. FINE. Everybody's against me. I'm used to it.", side: 1, witness: ["$b"] },
          { key: "peace", label: "🤗 \"Shake hands. Both of you.\"", stance: "kind", witness: ["$b"],
            ok: { say: "…Fine. A handshake. A SMALL one. (They shake. The block is stunned.)", peace: true, marks: { generous: 1 } },
            no: { say: "Shake hands? With HIM? I'd rather shake hands with the sweeper." } },
          { key: "out", label: "🚶 Stay out of it", say: "Coward. …Smart, but coward." },
      ] },

    // ── 💞 an introduction (Lipa, at the end of the bar, + Blimi, Mrs. Fruchter's niece) ──
    { id: "introduce", chain: "match", thread: "match", who: "chaim", where: "text", weight: 1,
      when: F => F.day >= 1 && (F.lv("trusted", "chaim") >= 1 || F.lv("generous", "street") >= 1),
      hook: "Random question. Do you know Blimi? Mrs. Fruchter's niece? Asking for a friend. The friend is me.",
      ask: "She reads at the library steps. I can't just WALK UP. Could you… mention me? Nicely? Leave out the bar.",
      choices: [
          { key: "yes", label: "💞 Put in a good word", say: "You're the best. If this works I'm naming a sandwich after you.", flags: { match: "set" }, marks: { generous: 1 }, witness: ["malka"] },
          { key: "blunt", label: "🫵 \"Ask her yourself\"", stance: "blunt",
            ok: { say: "…Myself. Like a grown-up. Okay. OKAY. I'm doing it. (He isn't, yet.)", flags: { match: "self" } },
            no: { say: "Myself? Have you MET me?", flags: { match: "no" }, end: "single" } },
      ] },
    { id: "introduceNext", chain: "match", thread: "match", who: "malka", where: "street", town: "midwood", weight: 3,
      when: F => F.since("introduce") >= 2 && (F.flag("match") === "set" || F.flag("match") === "self"),
      hook: F => (F.flag("match") === "set" ? "You! The one who talked up Lipa!" : "Do you know a Lipa? He keeps walking past the library. Eleven times."),
      ask: F => (F.flag("match") === "set" ? "We had coffee. Twice. He talks about soup a lot. Is that normal?" : "Eleven times. With a book upside down. Should I say hello?"),
      choices: [
          { key: "normal", label: "🤗 \"Very normal. Marry him.\"", say: "MARRY — I've had TWO coffees! …Maybe three.", end: "pair", rel: { "chaim|malka": "friend" }, marks: { generous: 1 } },
          { key: "hello", label: "🫵 \"Say hello, he'll faint\"", say: "Then I'll catch him. I did first aid at camp.", end: "pair", rel: { "chaim|malka": "friend" } },
          { key: "warn", label: "😬 \"Run.\"", say: "…Run? Oh. Oh no. Okay. Thank you. I think.", end: "single", marks: { wild: 1 } },
      ] },
];

/** The marks the street keeps (lines a passer-by says): `end` like the other files. */
export const LINES = [
    { end: ["match", "pair"], line: "Lipa and Blimi, on the bench, sharing a knish. Your doing, the block says." },
    { end: ["match", "single"], line: "Poor Lipa. Still walking past the library." },
];
export const WORLD = [];
