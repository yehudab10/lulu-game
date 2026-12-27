// features/space/moon/there-data.js: 🌙 the numbers and the words of how she gets to the moon and what they say about it afterwards. There from the start of the game (ways.js, after.js), so it is small and pure: the sim and
// scripts/money-benchmark.mjs import it in node. What is said up there stands in there-lines.js and comes with the flight.
import { CROOK, OWN, PARCEL, MINS, PAY } from "../ways/ways-data.js";
import { SHADY, RUN, COURT } from "../ways/crook-lines.js";
import { seen, rattles, cooled, cleared, parcels, PLAYERS } from "../ways/rules.js";

/** Minutes, door to grass: the flight with what there is to do up there; the same as cheese (the crate, the pencil, the wait at the gate). */
export const MIN = { flight: 11, crook: 17 };
/** Her own rocket: what it drinks, and the second Shlepper Faivish straps on its side. Paid once, good till she is home. */
export const STRAP = 15000, FAR = OWN.fuel + STRAP;
/** A captain's day out there: the captain's shift, and this much of one on top for the distance (each on the same overtime curve as every other shift). */
export const MORE = 0.5;
export const extra = g => { const [a, b] = PAY[4]; return Math.round((a + (b - a) * Math.max(0, Math.min(1, g))) * MORE); };
/** Mrs. Tzenner's list. did → 0…1 */
export const LIST = ["flag", "ate", "met"];
export const grade = did => LIST.filter(k => did && did[k]).length / LIST.length;

/** 🧀 Going as cheese. `base` + `slope` as CROOK's; a thing that has been to the moon is worth a little more to Getsh, as the trip is that much longer. */
export const CHEESE = { base: 0.03, slope: 0.26, worth: 1.2, charge: "TRAVELING AS CHEESE" };
export const moonParcels = (n, shelf = 0) => Math.round(parcels(n, shelf) * CHEESE.worth);
/** Its rows in the tables the crooked ways already read (odds, the run, the law's list, the court). Only when there is a moon to go to. */
export function register() {
    CROOK.base.cheese = CHEESE.base; CROOK.slope.cheese = CHEESE.slope; CROOK.charge.cheese = CHEESE.charge;
    SHADY.pass.cheese = "Cheese. Sharp. They're sending cheese to the moon. My wife will say I made it up."; RUN.see.cheese = "That cheese is LOOKING at me! Cheese has holes! It doesn't have EYES!";
    COURT.cheese = {
        cop: ["You were in a crate marked CHEESE. With holes in it. Who made the holes, Lulu?"], lulu: ["It said FRAGILE! I'm fragile!"], arg: "the crate said SHARP, Your Honor. My client is sharp.",
        prosecutor: "He poked it with a pencil, Your Honor. It said ow.", judge: "Cheese has the right to remain silent. You should have used it.",
    };
}
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), dice = seed => { let a = seed >>> 0 || 1; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
/** The same three players as every crooked way (golden rule 5), as cheese. `again`: the share of trips she breaks off with a refresh and carries on (it must change nothing). */
export function simulate(p, { jobs = 20, runs = 500, seed = 11 } = {}) {
    register(); const r = dice(seed); let net = 0, caught = 0;
    for (let k = 0; k < runs; k++) { let heat = 0, shelf = 0; for (let i = 0; i < jobs; i++) { const secs = MIN.crook * 60 + p.wait; if (i) { heat = cooled(heat, secs); shelf = cleared(shelf, secs); } const q = clamp(p.q + (r() - 0.5) * 0.24, 0, 1), hit = r() < 1 - (1 - seen("cheese", q, heat)) * (1 - rattles(p.n, q)); if (hit) { net -= CROOK.fine; heat += 1.6; caught++; } else { net += moonParcels(p.n, shelf); shelf += p.n; heat += 0.5; } } }
    return { per: net / runs / jobs, caught: caught / runs / jobs };
}
export function three(o = {}) { const out = {}; for (const k in PLAYERS) out[k] = simulate(PLAYERS[k], o); out.once = simulate(PLAYERS.careful, { ...o, jobs: 1, runs: 8000 }).per; out.clean = moonParcels(PLAYERS.careful.n); return out; }
export { MINS, PARCEL };

/** The flag, picked and never typed: a cloth [name, a, b, pattern], an edge. What is saved and sent are their places in these lists, so: only add at the end. */
export const CLOTH = [["the checkered one", "#D8432E", "#F6EEDC", "check"], ["the blue one", "#3E78B2", "#F6EEDC", "check"], ["the lemons", "#F7E08A", "#F2B93B", "dots"], ["the good one", "#F8F2E4", "#E7D9BC", "vine"], ["the one from the porch", "#2F8F8B", "#F6EEDC", "stripe"], ["the pink one", "#F28CA8", "#FBE3EA", "check"]];
export const EDGE = ["a plain hem", "lace", "a zigzag", "a fringe"];

// ── the words of the ways ──
export const WAY = {
    ask: "Ask about the moon",
    /** Reb Zev, by what she has. */
    zev: {
        never: ["First you go up. Then we talk about further. Nobody orders dessert in the parking lot.", "The moon? You haven't been to the ceiling. First up. Mrs. Besen has a broom, I have a seat. Then come back to me."],
        captain: "You're a captain. So what are you asking me? Mrs. Tzenner has been looking for somebody who doesn't get dizzy.", own: "You've got a rocket. Go to Faivish. He has straps, he has another Shlepper, and he's been very bored.",
        none: ["Further I don't sell. I tried. People want to know what's there, and I have to tell them. Mrs. Tzenner sends her captains. Or you come with your own rocket.", "For the moon you're a captain or you're an owner. There's no third way. Don't look behind the hangar."],
    },
    captain: "Fly to the moon", again: "Fly to the moon again",
    send: ["I need somebody who's been further than the hallway. It's the moon. Put up a flag, have lunch, and find out about the chicken. Don't ask me what chicken.", "The moon again. Straighten the flag, eat something, say hello to the chicken. It's a job. I checked."],
    said: { all: ["Flag, lunch, chicken. I wrote it all down. I'm not reading it out loud.", "All three. And half a day on top, for the distance. Go lie down somewhere heavy."], some: "Not everything on the list. It's fine. It's the moon. Where's it going to go?", none: "You went to the moon and you looked at it. That's the short pay. I would also look." },
    strap: p => `Strap on a second one, to the moon · ${p} 💰`, strapped: ["There. She has one on her side now, like a purse. She'll lean. You lean back.", "It's on. Four straps. I see three… four. Go, go to the tower."], poor: "The straps are free. What I strap on costs money.", filled: "Go to the moon. It's strapped on",
    seat: "Go to the moon. That's my seat", crate: "Hide in the cheese crate", crateBack: "Get back into the cheese crate", short: "HIDE",
    back: p => `Give him his things from the moon · ${p} 💰`, sold: ["From the MOON? It's the same kugel. Look at it. It's looking down on me.", "Moon kugel. I'll put it in the front. No, in the back. People should have to ask."],
    kept: "It's Mrs. Tzenner. Your seat to the moon is still yours. It's the one with your crumbs on it. Come to the tower when you're ready.",
    line: { on: "Back to the moon.", down: "Go on by the rocket. You were just landing.", off: "Back to the rocket. Your seat to the moon is still yours." }, tower: ["I was JUST on the moon. …The seat's still mine. Good.", "That's the tower. I was further than the tower."], sleep: ["Five more minutes.", "…Why is it so quiet?", "Something's under my back. It's a moon."],
};

// ── what they say about it on the ground ──
export const AFTER = {
    getzel: ["I'm missing a chicken. One. I'm not asking you anything. …Did it eat?", "I counted again. Still one short. She was never a happy chicken. Too much looking up."],
    zev: ["Further! I SAID further! Did I say further? Ask my accountant what I said!", "You stood on it. What's it like? No. Don't tell me. I'll put it on the sign wrong."],
    tzenner: ["The girl who had lunch on the moon. Did you bring back the basket?"], faivish: ["Did the second one hold? The strap? I used the brown strap. I shouldn't have told you that."], besen: ["Take off those boots. That's not my dust. I know all my dust."], zanvil: ["You were on the list for UP. Nobody gave me a list for further."],
    vayter: "They tell me you went further. I told everybody. There's nobody here. I told the plant.",
    ima: ["You were on the moon and I had to say everything twice. Come home, I'll say it a third time.", "Mrs. Pinsky can see a checkered spot on the moon. I told her it's her glasses."],
    bubbe: ["The moon, very nice. Was there a table?", "You ate on the FLOOR? On the moon, but on the floor?"],
    street: ["You're the one from the moon? There's a spot on it now. My husband says it was always there.", "I looked up last night and it had a tablecloth. I said, finally, somebody.", "Lunch on the moon. And what's wrong with the park?"],
    pizza: ["You ate KUGEL on the moon? You couldn't bring a slice? One slice, for the publicity?"], baker: ["Is it cheese? Everybody says cheese. Just tell me, I'll make a Danish."], desk: ["A lady called about a tablecloth on the moon. I told her that's out of my precinct. I checked. It's out."],
    radio: ["There's a checkered spot on the moon and I have eleven callers who want to know who's going to iron it.", "A girl had a picnic up there. Kugel. The caller asks, noodle or potato? Finally, a serious question."],
    dinner: [["On the moon she eats. Here she's not hungry.", ["abba", "Maybe we should move the table."]]],
    stone: ["I boiled your potato for two hours. It isn't done.", "That potato from your pocket. I tried the big knife. The big knife lost."],
    knows: "She had a picnic on the moon. There was kugel left over. Nobody asks where it is.",
};
export const STONE = { id: "space_potato", name: "A stone from the moon", desc: "Gray, with eyes. Ima boiled it once." };
export const DAYS = { street: 3, room: 4, dinner: 2, radio: 3 };
