// features/wallst/data.js — 💹 GELT STREET's numbers + lines (roadmap 74 B, ci/wallst). THE SWITCH, the market's hours on the
// world's clock, the rooms' names, the carts' menu, what people say. Parody names + our own looks ONLY: no real exchange,
// company, index, bank, paper, logo or person; no real prices; nothing here is investment advice (the signs say so).

import { restWord } from "../seasons/restword.js";
/** THE SWITCH (`?wallst=0` turns it off for a page). Behind ci/tunnel's `ctx.manhattan.on` too: no Manhattan, no street. */
export const SWITCH = { on: new URLSearchParams(typeof location !== "undefined" ? location.search : "").get("wallst") !== "0", app: true };

export const NAME = "Gelt Street";
/** The rooms (interior ids) — ctx.wallst.room(key) → the id. */
export const ROOMS = { exchange: "wallstExchange", broker: "wallstBroker", fund: "wallstFund", fundFloor: "wallstFundFloor", regulator: "wallstRegulator", bank: "wallstBank" };
export const NAMES = {
    exchange: "the Gelt Street Exchange", broker: "Nickel & Dime Brokerage", fund: "Chutzpah Capital",
    fundFloor: "Chutzpah Capital — the floor", regulator: "the Fairness Commission", bank: "the First Minivan Tower", boiler: "Shtick & Sons Securities",
};

/** The market's day on the WORLD's hour (ci/stocks' hours: 9 – 5; its open() decides when it's on) (the sky's clock; online every friend has the same one → the same bell). */
export const MKT = { open: 9, close: 17, ring: 0.1, rush: [7.5, 9.5], lunch: [12, 13.5], drift: [16, 19], lights: [6.5, 21], force: {} };

/** The traders' jackets (exchange floor): each booth its own colour. */
export const JACKETS = ["#1e88e5", "#e53935", "#fdd835", "#43a047", "#8e24aa", "#fb8c00", "#00acc1"];

/** The kerb carts (coin SINKS: never coins back) — the shop kit's buy + a small perk where it fits. */
export const CARTS = [
    { id: "knish", stand: "knish", label: "🥔 A potato knish", price: 4, perk: "fed", line: "Hot knish, a napkin, a little mustard. The traders eat three before the open." },
    { id: "coffee", stand: "coffee", label: "☕ A coffee, regular", price: 3, perk: "coffee", line: "Coffee, regular. Nobody on Gelt Street knows what regular means. It means sweet." },
    { id: "pretzel", stand: "coffee", label: "🥨 A soft pretzel", price: 3, perk: null, line: "A soft pretzel the size of her head. Salt everywhere. On her. On the pigeon." },
    { id: "shine", stand: "shine", label: "👞 A shoe shine", price: 5, perk: null, line: "Buff, buff, snap. Her shoes shine like a bonus nobody earned." },
    { id: "paper", stand: "news", label: "🗞️ The Shmooze", price: 2, perk: null, line: "" },
];

export const L = {
    notAdvice: "NOTHING ON THIS FLOOR IS ADVICE. NOT EVEN THE COFFEE.",
    shut: "Locked. A brass sign: CLOSED FOR SHABBOS / YOM TOV. The money is resting too.",
    night: "Locked. A sign: THE MARKET IS ASLEEP. SO SHOULD YOU BE.",
    bellMan: "Mr. Klinger (the bell)",
    guide: "Mrs. Edelstein (the gallery)",
    shouts: ["BUY! No — SELL! No — LUNCH!", "Who's got Kugel Air? I need Kugel Air!", "Up a nickel! UP A NICKEL!", "My mother says HOLD!", "Somebody sold my sandwich!",
        "Feldstein's paving everything! Buy the gravel!", "I'm not shouting, this is my FLOOR voice!", "Ten at forty! TEN AT FORTY!", "Don't look at me, look at the BOARD!"],
    lunch: ["*chewing* …still up.", "Lunch is a position too.", "If the knish goes down, I'm out."],
    after: ["Who left all this paper?", "Another day, another kvetch.", "My voice. Where's my voice."],
    gallery: [
        "Welcome to the gallery! Down there, three hundred people are shouting numbers. Up here, we whisper them.",
        "See the board? Green means up. Red means somebody's mother is calling.",
        "The bell rings at the open and the close. Between the bells, nobody hears anything.",
        "We are NOT giving advice. We are giving a tour. The tour is free. The advice would cost you.",
    ],
    get galleryShut() { return restWord("The gallery's shut. Even I don't come in on Shabbos, and I come in on EVERYTHING."); },
    paper: ["A trade slip: 'SELL 40 KUGL' — scribbled over: 'NO WAIT'.", "A trade slip with a phone number on it. And 'call your bubbe'.", "Somebody's lunch order. Two knishes, no mustard, URGENT."],
    regulatorPoster: "SEE SOMETHING FISHY? TELL THE FAIRNESS COMMISSION. 1-800-NU-SHOYN",
};
