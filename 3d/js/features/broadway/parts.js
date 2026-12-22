// features/broadway/parts.js — 📜 WHAT SHE PLAYS: the parts of each show by rung, which seconds of the show the short version keeps (a bus has to be back
// in Lakewood by four), the lines she has to remember, and what can fall off. Data; the chart is made of it by career.js.
import { notesOf, clear } from "./career.js";
import { beatAt } from "./stage.js";

const at = S => { const s = S.songs[0]; return x => s.t0 + x; };
const line = (S, who, re) => S.says.find(s => !s.sung && s.who === who && re.test(s.text));
/** rung → a part in each show: who = whose place she takes on stage · wear = the costume over her own clothes · every = beats between two steps
 *  segs(S) = the short version · lines: [a bit of the real line, two wrong ones, who covers for her, with what] · hold = seconds [from, to] of a long note */
export const PARTS = {
    kvetch: {
        row: { who: "rad2", name: "Radiator #2", wear: ["radiator"], every: 2, say: "You're Radiator Number Two. You hiss. You dance. You don't upstage Radiator Number One, it's got a union.",
            segs: S => { const a = at(S); return [[a(37.5), a(59)], [a(76.5), a(96.6)], [a(116.5), a(153)]]; },
            own: S => [{ at: at(S)(149.4), right: "Pssssss.", wrong: ["Clank.", "Good evening."], back: ["super", "She's new. She's from a different building."] }] },
        words: { who: "wife", name: "Raizy, 4C", wear: [["scarf", "#FBC02D"]], every: 2, say: "You're Raizy from 4C. Newly married, frozen on one side.",
            segs: S => { const a = at(S), l = line(S, "wife", /noise/); return [[l.t - 7, l.t + 9], [a(58.6), a(97)], [a(116.8), a(132)], [line(S, "wife", /WARM/).t - 6, line(S, "wife", /WARM/).t + 4]]; },
            lines: [[/noise/, ["There's a smell. At five in the morning.", "There's a boys' choir. At five in the morning."], "super", "Five in the morning, everybody's a singer."], [/tell him/, ["Good! We'll hide. The heat, the door, the noise. EVERYTHING!", "Good! We'll bake. The heat, the door, the noise. EVERYTHING!"], "3a", "What she means is, we'll tell him."], [/WARM/, ["It's LUNCH! It's lunch on BOTH sides!", "It's WET! It's wet on BOTH sides!"], "n2", "She means warm. She's in shock."]] },
        lead: { who: "2b", name: "Mrs. Pupik, 2B", wear: ["robe", "curlers", "specs"], every: 2, say: "You're Mrs. Pupik. 2B. The whole show is you not complaining. Loudly.",
            segs: S => { const a = at(S), l = line(S, "2b", /don't complain/); return [[l.t - 8, a(41)], [a(98), a(153)], [line(S, "2b", /little hot/).t - 6, line(S, "2b", /little hot/).t + 4]]; },
            lines: [[/don't complain/, ["Me? …I don't live here.", "Me? …I don't sing."], "super", "She's joking! She's lived here since the pipes were new."], [/little hot/, ["…It's a little late.", "…It's a little loud."], "katz", "HOT. She means hot. I paid for hot."]], hold: S => [at(S)(134.0), at(S)(137.4)] },
    },
    kugel: {
        row: { who: "d1", name: "A swan", wear: ["tutu", "flower"], every: 2, say: "You're a swan. Don't ask me why there's a swan. There were two costumes left from Pesach vacation.",
            segs: S => { const a = at(S); return [[a(19.5), a(38)], [a(62.5), a(87)], [a(105.4), a(123.6)]]; },
            own: S => [{ at: at(S)(86.2), right: "Honk?", wrong: ["Moo?", "Taxi!"], back: ["ten", "That's… how they do it in Brooklyn."] }] },
        words: { who: "sop", name: "Madame Bellaknish", wear: ["boa", "tiara"], every: 2, say: "You're the soprano. You're saving yourself. Mostly for the corner piece.",
            segs: S => { const a = at(S), l = line(S, "sop", /SAVING/); return [[l.t - 6, l.t + 9], [a(43.8), a(80)], [a(105.4), a(123.6)]]; },
            lines: [[/SAVING/, ["Quiet, please. I am SITTING on myself.", "Quiet, please. I am SUING myself."], "ten", "She's SAVING herself. She's very tired."], [/For the corner/, ["For the parking.", "For the summer."], "cook", "The CORNER. She means my corner. Over my dead body."]], hold: S => [at(S)(53.4), at(S)(56.8)] },
        lead: { who: "ph", name: "The Phantom", wear: [["cape", "#5E1A8A"], "mask", "fork"], every: 2, say: "You're the Phantom. Mask, cape, fork. Everybody in the building knows it's you. Act surprised.",
            segs: S => { const a = at(S), l = line(S, "ph", /plumber/); return [[l.t - 9, a(11)], [a(20), a(44)], [a(86.6), a(123.6)], [line(S, "ph", /raisin/).t - 7, line(S, "ph", /raisin/).t + 4]]; },
            lines: [[/plumber/, ["…The dentist.", "…The Phantom."], "insp", "I didn't hear that. Officially I heard \"plumber\"."], [/raisin/, ["I ate it! I ate it ALL! And the raisin!", "SHE ate it! SHE ate it! I only had the plate!"], "insp", "Never mind who. Somebody ate it. I'm almost sure."]], hold: S => [at(S)(100.6), at(S)(103.4)] },
    },
};
PARTS.kvetch.under = PARTS.kvetch.lead; PARTS.kugel.under = PARTS.kugel.lead;

/** WHO BOUGHT THE HOUSE: what makes them laugh. Bluma says it once before the curtain; it decides what to do when something falls off. */
export const HOUSES = [
    { id: "big", who: "a bus from Lakewood", say: "Tonight it's a bus from Lakewood. When somebody falls down, they fall down laughing. Do it BIG." },
    { id: "dry", who: "forty accountants from Teaneck", say: "It's forty accountants from Teaneck. They hate noise. Say it with a straight face and they'll cry." },
    { id: "sweet", who: "the ladies from Boca", say: "It's the ladies from Boca. They want to take you home and feed you. Be a sweetheart." },
];
/** SOMETHING GOES WRONG: [what, three ways out: big, dry, sweet]. */
export const WRONG = [
    ["Something fell off your costume. It's rolling.", "Chase it across the stage", "\"That was always like that.\"", "Pick it up and hug it"],
    ["You're facing the wrong way. All of you is.", "Fall over, get up the right way", "Keep going. They're wrong.", "Wave at the wall, then at them"],
    ["Everybody else sat down. Was there sitting?", "Sit on the nearest actor", "\"I'll stand. I pay rent.\"", "Curtsy and ask to join"],
    ["He forgot his line. He's looking at you.", "Act out his line with your arms", "\"He says it better at home.\"", "Whisper it to him, so nicely"],
    ["A fly. On your nose. In the quiet part.", "Fight it. With everything.", "\"She's with me.\"", "Blow it a kiss"],
    ["The door on the set has no wall today.", "Walk into it at full speed", "Knock. Wait. Look at your watch.", "Hold it open for everybody"],
    ["You sneezed. A curler landed in row A.", "Sneeze again, twice as big", "\"Keep it. It's yours now.\"", "Go down and shake her hand"],
    ["Your shoe stayed over there.", "Hop to it like a flamingo", "Finish the show with one", "Give the other one to the band"],
];
export const STYLE = ["big", "dry", "sweet"];
const mix = (n, r) => { const a = [0, 1, 2]; for (let i = 2; i > 0; i--) { const j = Math.floor(r(i + n) * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
/** The part's own list of moments, in order. o: { rung id, short, r(k) → 0 … 1 (seeded) } */
export function chart(S, P, { short = true, r = () => 0.5, easy = 1 } = {}) {
    const segs = short ? P.segs(S).map(s => s.slice()).sort((a, b) => a[0] - b[0]) : [[4, S.len - 8]], inside = t => segs.some(s => t > s[0] + 0.5 && t < s[1]), big = [];
    (P.lines || []).forEach(([re, wrong, who, back], i) => { const q = line(S, P.who, re); if (!q || !inside(q.t)) return; const o = mix(i, r); big.push({ k: "line", t0: q.t - 4.4, t: q.t, q, right: q.text, opts: o.map(j => (j ? wrong[j - 1] : q.text)), ok: o.indexOf(0), back: [who, back] }); });
    for (const q of P.own ? P.own(S) : []) if (inside(q.at)) { const o = mix(5, r); big.push({ k: "line", t0: q.at - 4, t: q.at, right: q.right, opts: o.map(j => (j ? q.wrong[j - 1] : q.right)), ok: o.indexOf(0), back: q.back, own: true }); }
    if (P.hold) { const [a, b] = P.hold(S); if (inside(a) && inside(b)) big.push({ k: "hold", t0: a, t: b }); }
    // something falls off: once in a short one, twice in a whole evening — where nobody is talking to her
    const all = notesOf(S.dances.filter(d => d.who === P.who), t => beatAt(S, t), P.every * easy, Math.floor(r(9) * 4), segs), free = clear(all, big), n = short ? 1 : 2;
    for (let i = 0; i < n && free.length > 6; i++) { const c = free.filter(q => segs.some(s => q.t > s[0] + 3 && q.t < s[1] - 6) && !big.some(b => Math.abs(b.t0 - q.t) < 8)); if (!c.length) break; const q = c[Math.floor(r(20 + i) * c.length)], w = WRONG[Math.floor(r(30 + i) * WRONG.length)], o = mix(40 + i, r); big.push({ k: "wrong", t0: q.t, t: q.t + 5, text: w[0], opts: o.map(j => w[1 + j]), style: o.map(j => STYLE[j]) }); }
    return { segs, moments: [...clear(all, big), ...big].sort((a, b) => (a.t0 || a.t) - (b.t0 || b.t)) };
}
