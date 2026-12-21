// features/stocks/data.js — 📈 THE MARKET (roadmap 74 (C), ci/stocks): every name, line and number (tune here).
// Plan + the API contract: 3d/docs/next/ci-stocks.md. Play money of made-up companies of THIS game only — no real company,
// exchange, index, ticker or price (every ticker is 6 letters: no real US listing has one), never real investment advice.
//
// THE SWITCH (ON since 2026-12-21, stage 1: the sim + the played test green): `?stocks=1` turns it on for a page, `?stocks=0` off; a test page (?test) follows `&enable=…stocks…`.
const Q = typeof location !== "undefined" ? location.search : "";
const QS = (Q.match(/[?&]stocks=([^&]*)/) || [])[1];
export const SWITCH = { on: true };
if (QS === "1" || QS === "on") SWITCH.on = true;
if (QS === "0" || QS === "off") SWITCH.on = false;
if (/[?&]test\b/.test(Q) && QS == null) SWITCH.on = /[?&]enable=[^&]*\bstocks\b/.test(Q);

export const NAME = "the Gelt Street Exchange";
/** The market's own index (a number of our own, no real index). */
export const INDEX = { name: "Kvetch-30", base: 1000 };

/** THE LISTINGS. t = ticker; co = ctx.corp's id (or null); p0 = the price at the tape's start (coins); beta = how much the
 *  whole market moves it; vol = its own yearly swing; mark = a drawn mark the game already has. */
export const LIST = [
    { t: "STICKR", co: "aba", name: "Gold Star Behavioral Group", short: "Gold Star", mark: "⭐", color: "#F2B705", sector: "care", p0: 24, beta: 0.6, vol: 0.20,
      what: "Every small win counts. They count them twice — once for the kid, once for the insurance." },
    { t: "NEBECH", co: "nebech", name: "Nebech Mutual Insurance", short: "Nebech Mutual", mark: "☂️", color: "#26A69A", sector: "insurance", p0: 41, beta: 0.8, vol: 0.18,
      what: "Covers almost everything. Read page 40." },
    { t: "SHTARK", co: "shtark", name: "Shtark Holdings", short: "Shtark", mark: "🏬", color: "#6D4C41", sector: "holding", p0: 88, beta: 1.1, vol: 0.24,
      what: "Owns a little of everything. Nobody's sure what. Including them." },
    { t: "ASFALT", co: "paving", name: "Feldstein Paving & Sons", short: "Feldstein Paving", mark: "🚧", color: "#F57C00", sector: "builders", p0: 17, beta: 1.0, vol: 0.26,
      what: "Every pothole in Midwood is a business plan." },
    { t: "KUMQAT", co: "kumquat", name: "Kumquat", short: "Kumquat", mark: "🍊", color: "#FB8C00", sector: "phones", p0: 120, beta: 1.3, vol: 0.22,
      // 🎤 the keynote (features/campus/keynote.js: a show every 2 h of the shared clock, 9 min long): at each show's bow the
      // price jumps — up or down, nobody knows which (a seeded walk by show number: a fair coin, part of the SHARED tape)
      key: { every: 7200000, at: 540000, sig: 0.006 },
      what: "The phone with the fruit on it. The keynote is in the dome." },
    { t: "MAHALL", co: null, name: "Glatt Mahal", short: "Glatt Mahal", mark: "🛒", color: "#2E7D32", sector: "food", p0: 33, beta: 0.5, vol: 0.15,
      what: "The supermarket. Twelve kinds of herring. Eleven are out." },
    { t: "KUGAIR", co: null, name: "Kugel Air", short: "Kugel Air", mark: "✈️", color: "#1565C0", sector: "travel", p0: 12, beta: 1.2, vol: 0.32,
      what: "Flies to Tel Aviv. The kugel is extra. The legroom is a legend." },
    { t: "TRAILZ", co: null, name: "Mazel Trails", short: "Mazel Trails", mark: "🚌", color: "#00838F", sector: "travel", p0: 8, beta: 0.9, vol: 0.22,
      what: "The coach to Lakewood. On time, mostly, with a Tehillim." },
    { t: "SLICES", co: null, name: "Slice of Sinai", short: "Slice of Sinai", mark: "🍕", color: "#C62828", sector: "food", p0: 15, beta: 0.7, vol: 0.20,
      what: "Pizza. The line is longer than the menu." },
];

/** THE TAPE (rules.js): one step every TICK real ms from EPOCH, LEVELS deep (2^22 steps ≈ 80 years). mvol = the whole
 *  market's yearly swing. */
export const TAPE = { EPOCH: Date.UTC(2026, 0, 1), TICK: 600000, LEVELS: 22, mvol: 0.15, perYear: 365 * 144 };

/** Market hours on the WORLD's clock (storefronts/hours.js format: Sun–Fri 9–17); Shabbos / Yom Tov shut it. */
export const HOURS = "0-5 9-17";

/** 🪙 the house's take on every trade (golden rule 5: the market's recorded exception). */
export const FEES = { rate: 0.01, min: 1, spread: 0.0075 };
/** NO HARD LIMITS (golden rule 14 › No hard limits either, the owner 2026-12-21: "world limited naturally"). What limits her
 *  is how a market WORKS: each ticker's DEPTH (coins of shares on offer near the price — a small made-up company is thin);
 *  her own buying walks the price up against her (impact a × pressure / depth), past the float it climbs much faster
 *  (b more per depth past it: "nobody's selling any more Kugel Air near this price today" — Mendy, with a worse price as the way
 *  round), selling walks it down the same way; her pressure fades (half-life `half`); the spread widens on a wild day.
 *  Golden rule 5 holds by ECONOMICS (stocksrules: no public strategy nets > 0 at any size; a whale's take is bounded). */
export const DEPTH = { STICKR: 1500, NEBECH: 2500, SHTARK: 4000, ASFALT: 1200, KUMQAT: 6000, MAHALL: 2500, KUGAIR: 1200, TRAILZ: 600, SLICES: 1000 };
export const IMPACT = { a: 0.02, b: 0.2, half: 3600000, wild: 10, wildMax: 3, chunks: 120 };
/** move(): one jump ≤ move, a ticker's jumps a real day ≤ day, everything she did to a ticker squashed into ±total. */
export const CAP = { move: 0.08, day: 0.15, total: 0.35, self: 0.015, fadeMax: 30 };
/** The practice account (paper shares, no coins): what the broker hands her. */
export const PRACTICE = { cash: 1000 };
/** Her own records kept: trades, marks, events a ticker. */
export const KEEP = { trades: 200, marks: 60, events: 40 };
/** A `know` mark counts as fresh for this long (ms) — D's window. */
export const FRESH = 3 * 86400000;

/** The broker (a person: B gives him a desk; until then he answers the phone). */
export const BROKER = {
    name: "Mendy Gelbart", firm: "Gelbart & Gelbart (it's just Mendy)", emoji: "📈", color: "#1B5E20",
    hello: "Mendy Gelbart. Your broker. Not your adviser — my lawyer is very clear on that.",
    explain: [
        "A share is a slice of a company. If the company does well, your slice is worth more. If not, less.",
        "The price moves all day — on news, on nothing, on Kumquat's keynote. Nobody knows tomorrow. Anybody who says he does is selling something.",
        "I take a little every time you buy or sell. That's how I eat. My kids eat too. Kugel, mostly.",
    ],
    notAdvice: "This is not advice. Nothing I say is advice. My wife says that too.",
    closed: { night: "Bell's at nine. Go home, sleep, the market'll still be confusing in the morning.", shabbos: "It's Shabbos. The market's closed, I'm closed, the phone is in a drawer.", yomtov: "Yom Tov! Closed. Go eat something.", sunday: "Closed today.", off: "The exchange isn't open yet." },
};
/** Mendy's opinions (seeded by the day: often wrong, and he says so). {s} = the company's short name. */
export const OPINION = {
    up: ["{s}? I like {s}. I have a feeling. I also had a feeling about my cholent and look what happened.", "{s} is going up. Probably. My brother-in-law says so, and he's wrong a lot, so — hm.", "{s}. Strong company. Strong coffee in the lobby too, which is not how you pick a stock, but here we are."],
    down: ["{s}, I'm nervous. Something about the logo. I'm nervous about everything, honestly.", "{s} looks tired. I look tired too. Doesn't mean anything.", "I wouldn't touch {s} today. I wouldn't touch most things today. It's a Tuesday kind of feeling."],
};
/** What a no sounds like (buy / sell's `why`). */
/** Past the float (a fill's `deep`): Mendy says so, and the worse price is the way round. {s} = the company. */
export const DEEP = { buy: "Nobody's selling any more {s} near this price today. I can get you more — at a worse price. Every share costs more than the last.", sell: "Nobody's buying that much {s} today. I can sell it — every share for a little less than the last." };
export const WHY = {
    off: "The exchange isn't open yet.", closed: "Market's closed. I can take the order when the bell rings — tomorrow.", account: "You need an account first. Two minutes. One form. I have a pen.",
    adult: "Real coins, real trades — not for everyone. A practice account is the same market with paper shares.", coins: "That's more than you have. I checked. Gently.",
    shares: "You don't have that many to sell. I wish you did.", size: "Whole shares, please. I don't cut them. I'm a broker, not a deli.", ticker: "Never heard of it.", dina: "",
};
