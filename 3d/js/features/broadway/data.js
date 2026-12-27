// features/broadway/data.js — 🎭 THE SCHMALTZ THEATER (roadmap 85 C, ci/broadway): the switch, the timetable, the prices, every line that
// isn't in a show. The plan with the owner's words: 3d/docs/next/ci-timessq.md › C. The shows themselves are data: shows/<id>.js.
//
// THE SWITCH: `?broadway=1` on for a page, `?broadway=0` off; a test page (?test) follows `&enable=…broadway…`. Its door is on Times
// Square-ish, so it is never open to walk into while that (or Manhattan) is off.
import { restWord } from "../seasons/restword.js";
const Q = typeof location !== "undefined" ? location.search : "";
const QS = (Q.match(/[?&]broadway=([^&]*)/) || [])[1];
export const SWITCH = { on: true };
if (QS === "1" || QS === "on") SWITCH.on = true;
if (QS === "0" || QS === "off") SWITCH.on = false;
if (/[?&]test\b/.test(Q) && QS == null) SWITCH.on = /[?&]enable=[^&]*\bbroadway\b/.test(Q);

export const ROOM = "schmaltz";
/** CURTAIN UP, in the game's hours (one shared day is half an hour: core/daytime.js). `doors` = hours of the clock before it that people stream in. */
export const PERFS = [
    { id: "matinee", h: 11, name: "Matinee", at: "11 am" },
    { id: "early", h: 17.5, name: "Early show", at: "5:30 pm" },
    { id: "evening", h: 20, name: "Evening show", at: "8 pm" },
    { id: "late", h: 2, name: "Late show", at: "2 am" },
];
export const DOORS_S = 150;          // real seconds before the curtain the audience starts coming in
export const AFTER_S = 40;           // …and how long it takes to go home

/** THE HOUSE (metres; x across, z toward the stage; the street door at z = z0; y 0 = the lobby's floor). */
export const H = { W: 19, z0: -19.5, zw: -11, rail: 2.7, lip: 4.3, pros: 5.0, back: 14.6, lobbyH: 4.4, houseH: 9.8,
    rake: 1.5, stage: -0.4, open: 5.7, openH: 6.0, aisle: 3.45, box: { x: 8.15, z: 0.1, y: 1.9 } };
/** The floor under (x, z): the lobby is flat, the house slopes down to the pit, the boxes hang on the side walls, the stage is a stage. */
export function floorAt(x, z) {
    if (z > H.lip) return H.stage;
    if (Math.abs(x) > 7.45 && z > H.box.z - 1.3 && z < H.box.z + 1.3) return H.box.y;
    const k = Math.max(0, Math.min(1, (z - (H.zw + 1)) / (H.rail - H.zw - 1)));
    return -H.rake * k;
}
/** THE SEATS: ten rows, the back one first. Each block's seats by x; the ones by an aisle are the ones she can be given. */
export const ROWS = 10, rowZ = r => -9.3 + r * 1.2;
export const XS = [-7.2, -6.56, -5.92, -5.28, -4.64, -2.24, -1.6, -0.96, -0.32, 0.32, 0.96, 1.6, 2.24, 4.64, 5.28, 5.92, 6.56, 7.2];

/** WHERE A TICKET SITS HER: price in coins (a sink), the rows, and what the box office says. */
export const TICKETS = [
    { id: "back", name: "The back", price: 12, rows: [1, 2, 3], say: "Row Q. You'll hear everything. You'll see hats." },
    { id: "front", name: "Up front", price: 60, rows: [7, 8], say: "Row C. If he spits on a P, that's yours. No refunds." },
    { id: "box", name: "A box", price: 180, box: true, say: "A box! It leans a little. So does everybody important." },
];
export const HALF = 0.5;             // the booth on the square, for whatever hasn't sold

export const NAME = "The Schmaltz Theater";
export const L = {
    door: "🎭 The Schmaltz Theater", dark: "🎭 The Schmaltz: dark tonight", get shut() { return restWord("GONE HOME FOR SHABBOS. SO SHOULD YOU."); },
    office: "Pessy (box office)", usher: "Mr. Fein (the usher)",
    officeHi: (show, when) => `${show}, ${when}. Where do you want to sit? Don't say "somewhere good." Everybody says that.`,
    officeOn: show => `${show} started already. I can still sell you a chair. The usher will sigh at you, that's free.`,
    officeHas: w => `You've got one already: ${w}. What, one behind isn't enough for you?`,
    poor: "That's not enough. This is a theater, not a charity. All right, it's both. Still not enough.",
    noTicket: ["Ticket? …No ticket. The box office is that window with the woman sighing in it.", "Sweetheart, I've got eyes. I've also got a flashlight. Ticket?"],
    ticket: { back: "Row Q. Follow the light. The light is me.", front: "Row C, ooh la la. Follow the light.", box: "The box. Up the little steps. Don't wave at people, they wave back." },
    late: ["They've started. You go in between scenes. I'll tell you when. Not now. Not now. …Not now."],
    lateGo: ["NOW. Go. Duck. Lower. You call that ducking?"],
    sneak: "A hundred and eighty heads turned around. One of them was mine.",
    seat: "🎟️ Sit down", seatWait: "The curtain is still down",
    phones: "Ladies and gentlemen: silence your phones. We know who you are. Second row. YOU know who you are.",
    ring: ["🎵 It's Ima. Of COURSE it's Ima.", "Mr. Fein (the usher)", "Whose is that? WHOSE is that? …It's always the ones up front."],
    out: "That's it. Up. OUT. I've had pigeons in here with better manners.",
    candy: ["*crrrrinkle*", "*crinkle* …*crinkle crinkle*", "*CRRRRINKLE*"],
    candyShh: ["Shhh!", "SHHH.", "Is that a COUCH you're unwrapping?!"],
    empty: ["The curtain's down. A man is asleep in row F. He came for yesterday's show.", "An empty theater. It smells of velvet and somebody's tuna."],
    leaveMid: "Mr. Fein holds the door. He has never been so disappointed in a back.",
};
/** People in the seats, before and after (short: they hang over a head). */
export const CHAT = {
    before: ["Is this seat taken? It has a coat on it. Is it the coat's seat?", "I read the book. There's no book.", "Last time the set fell on him. BEST part.", "Can you see? I can see. I'm not switching.", "Sixty coins and no legroom. I LOVE the theater.", "My nephew's in this. He's the third neighbor.", "Did you lock the car? …Did you?"],
    after: ["I cried. I also had something in my eye. A radiator.", "The first half was good. There's one half.", "My cousin does it better. My cousin's a dentist.", "You call that a kugel?", "I laughed so much I missed it."],
};

/** 🎟️ THE BROADWAY LOTTO: free, one name a day in the hat, drawn at `h` for that evening's show. Never coins, never sold on. `odds`: one draw in so many. */
export const LOTTO = { h: 18, at: "6 pm", perf: 2, odds: 1 / 6, guests: 3, grace: 90, gone: 210,
    say: { usher: "The LOTTO! Row C, all of you. Eleven years I work here, I never won it. Go. Sit. Enjoy.", back: "You won, mazel tov. You're also late. Row C is sitting. For you there's the back, it's very exclusive, it's by the door.", gone: "The lotto seats? A man from Teaneck has them. He was early. Teaneck people are always early." } };
export const BOOTH = { who: "Shprintzy (half-price tickets)", label: "🎟️ Half-price tickets",
    hi: (show, at) => `Half price! ${show}, ${at}. It's the whole show. The sign is a joke. My brother painted the sign.`, on: show => `${show} started. For half price you get the half that's left. That's not a joke, that's math.`,
    get shut() { return restWord("Closed. Shabbos is full price."); }, in: "Your name's in the hat. It's a real hat. It was my zeidy's. We pick at six.", again: "You're in the hat already. One name, one hat. What do you want, two heads?", late: "We picked already. Tomorrow's hat is open, I'll put you in.",
    lotto: "🎩 The lotto (free)" };
