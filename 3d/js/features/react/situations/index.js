// features/react/situations/index.js — every situation file, as one list. A chain is a story in beats (rows with the same
// `chain`; a `thread` is one storyline inside it): a first beat, a consequence beat ≥ 1 played day later (`F.since(id)`),
// and END STATES the world shows (WORLD: ctx.connect rows — a person's line, an offer that is a thing; LINES: what the
// block says as she walks by; + the group's line in 📱 › 🤝 Who knows you).
//
// ADD A SITUATION from your own feature: ctx.react.add(row) (+ ctx.react.addWorld / addLine) — the shape is in drinks.js.
import * as drinks from "./drinks.js";
import * as power from "./power.js";
import * as law from "./law.js";
import * as money from "./money.js";
import * as block from "./block.js";
import * as social from "./social.js";

const ALL = [drinks, power, law, money, block, social];
/** Rows that come back (once: false) and are about whoever the view points at — not a chain with ends. */
export const RECURRING = ["hushAsk", "secretAsk", "callIn", "argue"];
export { ARGUE } from "./social.js";
export const ROWS = ALL.flatMap(m => m.ROWS);
export const WORLD = ALL.flatMap(m => m.WORLD || []);
export const LINES = ALL.flatMap(m => m.LINES || []);

/** Every chain's threads and the ends each can reach (the reactrules test proves each one is reachable). */
export const CHAINS = {
    drinks: { name: "Drinks", threads: { sol: ["regular", "forgiven", "seltzer", "square", "tab"], chaim: ["mensch", "clean", "known", "owned"] } },
    power: { name: "Power", threads: { mayor: ["pocket", "scandal", "whistle", "straight", "thawed"], plaque: ["friends", "letter", "cold"] } },
    cop: { name: "The cop she paid", threads: { knish: ["straight", "payroll", "done", "sour"] } },
    money: { name: "Money", threads: { rent: ["kugel", "family", "mattress"], wallet: ["slice", "away", "caught", "square"] } },
    kid: { name: "The block", threads: { yanky: ["supper", "truth", "bird", "busted"] } },
    match: { name: "The introduction", threads: { match: ["pair", "single"] } },
};
