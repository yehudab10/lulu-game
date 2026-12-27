// features/cinema/data.js — 🎬 THE DENT: the switch, the numbers and the words.
import { restWord } from "../seasons/restword.js";
const Q = (typeof location !== "undefined" && location.search) || "";
export const SWITCH = { on: !/[?&]cinema=0/.test(Q) };
export const ROOM = "dent", NAME = "The Dent";
/** The house (metres): the street door at z0, the lobby up to zw, then eight rows down to the screen. */
export const H = { W: 13, z0: -15.5, zw: -7, z1: 9.2, lobbyH: 3.6, hallH: 7.4, rake: 1.15, screenW: 9.6, screenY: 3.55, screenZ: 8.7, aisle: 0 };
export const ROWS = 8, rowZ = r => -4.6 + r * 1.18, XS = [-4.6, -3.92, -3.24, -2.56, 2.56, 3.24, 3.92, 4.6].map(x => x * 0.92);
export const floorAt = (x, z) => -H.rake * Math.max(0, Math.min(1, (z - H.zw - 1.2) / 11));
/** Money: all of it goes out (a film is about a slice of pizza). */
export const PRICE = { ticket: 5, matinee: 3, corn: 3, candy: 2, tip: 10, bill: 15 };
/** 🌟 The way up (star.js): gain = the fame of a perfect one from nothing, cap = the most it can bring (career.js › seen: less and less, never less than before). Known = so
 *  famous already that he skips the walking. Lower than the stage's own ladder: one evening here is a few minutes. */
export const STAR = { known: 35, rungs: [{ gain: 3, cap: 12 }, { gain: 4, cap: 22 }, { gain: 6, cap: 34 }] };
/** 💼 A shift behind the counter (job.js): `want` = coins for a perfect one, about a minute with the talking; through the payroll everybody's work goes through
 *  (careers › payCareer: a full day's work, then thinner and thinner), and Zelig has less for her to do after `full` of them a day (earn › thin: × 0.8 each, never nothing).
 *  Test `cinemajob`: a perfect hour of it < an honest hour (951), one more is always more. A man who wants in without a ticket: `side` coins, and Zelig counts (risk, + more each time). */
export const JOB = { want: 36, least: 0.35, full: 6, people: 10, patience: [7, 3.8], secs: 60, side: 12, risk: 0.15, riskUp: 0.14, forget: 86400000 * 2 };
/** 🔠 Her money and the marquee (job.js): the missing letter + a plaque; putting it back in later costs only the ladder. */
export const LETTER = { price: 1800, again: 90 };
/** A showing: every SLOT seconds of the world's clock. doors → trailers → the picture → everybody out. */
export const SLOT = 360, DOORS = 48, FIX = 26;
export const ORDER = ["heshy", "hungry", "meir"];
export const L = {
    door: "🎬 GO INTO THE DENT", get shut() { return restWord("GONE HOME FOR SHABBOS. THE FILM KEEPS."); },
    who: "Zelig (tickets, popcorn, projector)",
    hi: (t, when) => `${t}. ${when} I sell the ticket, I tear the ticket, I pop the corn, and then I run upstairs and I'm the projector. What'll it be?`,
    run: ["If I'm not here, I'm upstairs. If I'm not upstairs, it's burning.", "Since 1937. We've been meaning to fix it.", "The sign? We had all the letters. One of them wanted more money."],
    ticket: "One. Sit anywhere. Not there. Fine, there.", have: "You've got a ticket. It's in your hand. The other hand.", poor: "It's less than a slice of pizza. All right. You haven't got a slice of pizza either.",
    corn: "Fresh! From today! Which today, I don't say.", candy: "The loud ones. For the quiet part.", no: "Ticket first, seat second. It's the whole business, that's the only rule we have.",
    balcony: "The balcony's rope says CLOSED SINCE 1961. The rope isn't tied to anything.", caught: "Aha! A LIGHT! …That's me, I'm the light. Out. And fifteen coins, for the running.", caught0: "Out! I know you can't pay. I can see your shoes. OUT!",
    jam: ["It's stuck! NOBODY PANIC! I'm panicking FOR you!", "The film! The FILM! Hold on, I've got tape!"], jamCrowd: ["Awwwwwwww!", "FOCUS!", "I've seen it, he marries the borscht.", "This happened in '74. SAME PART."],
    help: "🎞️ Run up and help Zelig", helped: "You've got hands! Next one's on me. The next film. Not the popcorn. Who am I, a bank?", helpedNot: "It's fine, it's fine, I'll do it. That was a very nice knot, though.",
    out: ["Everybody out! Take your cousin! Take your COAT!"], leave: "Leaving? You'll never find out who ate it. It was him.",
};
/** People in the seats around her: heard once each, at a moment rolled per showing. [who, line] */
export const TALK = {
    explain: [["The man behind you", "That's the main one. You can tell. He's in the middle."], ["The man behind you", "See, he's sad now. That's why his face did that."], ["The man behind you", "I'll tell you what happens. …Something happens."], ["The man behind you", "This part is a METAPHOR. It's for a sandwich."]],
    child: [["A boy in row C", "Why doesn't he just call his Ima?"], ["A boy in row C", "Is he going to eat ALL of that?"], ["A boy in row C", "I need the bathroom. No. Yes. No."], ["A boy in row C", "Is this real? …Is the POPCORN real?"]],
    date: [["The man on the first date", "I also own a car. Did I say that? It's a car."], ["The woman on the first date", "He laughed at the right part. One for him."], ["The woman on the first date", "He brought his own pickles. TWO for him."]],
    sleeper: [["The sleeper in row E", "zzzzz… no, Ma, the OTHER coat… zzzzz"], ["The sleeper in row E", "Bravo! BRAVO! …What was it?"]],
    shushed: ["Okay, okay! I'm only saying.", "SHE'S shushing? I was here first.", "Shh yourself. …Sorry."], joined: "FINALLY. Somebody who watches it RIGHT.",
    thrown: ["Who threw that?! …It's good. Is it butter?", "HEY! …Throw another one, I'll open my mouth.", "My HAT. That's my good hat!"], candy: ["Is that a candy or a CAR ACCIDENT?", "Shhhh! SHHHHH!", "Unwrap it at HOME!"],
    hat: ["Your hat! The hat! I can't see!", "What? Oh! I forgot I was wearing it. I forgot I OWN it."], hatName: "The tall man in front", spring: "*BOINGGG* You found the seat with the spring.",
};
export const LOBBY = ["Is it a sad one? I only brought one tissue.", "They used to have an organ. It ate a man's scarf.", "I come for the popcorn. The movie's a bonus.", "I saw it Tuesday. It's better the second time, I know when to clap.", "Don't sit in G4. Don't ask. Fine: a spring."];
