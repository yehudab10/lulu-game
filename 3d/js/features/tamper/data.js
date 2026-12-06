// features/tamper/data.js — 🔌 TAMPERING (roadmap 57, ci/tamper; the owner 2026-12-06: "if a player gets creative they can
// come across some electrical wires and mess with it in a certain way if they wanna commit a crime more discreetly etc.
// think of creative things. More random agency a player can do that will effect game mechanics").
//
// ONE rules table: a thing that already stands in the street × what she does → a FLAG on the world clock that the systems
// which already exist READ (law's sight, the cameras, the houses, the traffic). Pure data: Node imports it too
// (scripts/tests3d/tamperrules.js).
//
// CARTOON ONLY: she "flips the big switch", "turns the wheel", "kicks the box". Nothing here is a real instruction.
// THE COIN RULE (AGENTS golden rule 5): nothing here pays. Tampering only makes the jobs that already exist easier.

/** THE SWITCH: ON for players since 2026-12-06 (both landings looked at). `?tamper=0` turns it off for a page, `?tamper=1`
 *  on; in the test page it is on only with `&enable=…tamper…` (index.js). */
export const SWITCH = { on: true };

export const ID = "tamper";

/**
 * THE TABLE. Each thing:
 *   where    where it stands (sites.js builds them from the town's plan — the same on every screen)
 *   label    the ✋ (only close + stopped)            hold   seconds she HOLDS ✋ (a ring fills; let go = she stops)
 *   need     null (nothing) | a houseitems id she must carry
 *   flag     { id, r (m around it), min (minutes on the world clock) }
 *   cool     minutes before the SAME thing can be done again (the crew made it fast)
 *   react    who reacts and how (index.js reads these numbers)
 *   wrong    the chance it goes wrong (a comic ZAP / a soaking / a beeping door / a spritz in the eye)
 *   charge   the charge when a cop SEES it (law's charge table) · bill: the repair bill when she's IDENTIFIED
 */
export const THINGS = {
    box: {
        name: "the junction box", where: "a grey box on a pole, mid-block",
        label: "✋ HOLD — flip the big switch", hold: 1.6, need: null,
        flag: { id: "dark", r: 46, min: 4 },
        cool: 25,
        react: {
            copSee: 22,          // at night a cop sees her in the dark block only this close (m)
            copLook: 0.7,        // × how fast a cop's look lands on her there (night)
            hush: 0.6,           // × how fast a household notices her inside a dark house (night)
            neighbours: 3,       // neighbours out on their porches with flashlights…
            nbSec: 60,           // …for the first minute
            nbSee: 9,            // a flashlight finds her within this (m) → she's IDENTIFIED (they tell the crew)
        },
        wrong: 0.25, wrongKind: "zap",
        charge: "TAMPERING WITH CITY PROPERTY", bill: 25, billWhat: st => `🔌 Repair: the junction box on ${st}`,
        crew: "electric",
    },
    hydrant: {
        name: "the fire hydrant", where: "a red hydrant on the kerb near a corner",
        label: "✋ HOLD — turn the big wheel", hold: 2.0, need: null,
        flag: { id: "flood", r: 15, min: 3 },
        cool: 25,
        react: {
            carMax: 3.0,         // m/s: every car in the water crawls (a chase slows for BOTH sides)
            herMax: 3.5,         // her own car
            iceMax: 4.5,         // winter: the ice sheet (they slide instead)
            copLook: 0.75,       // the beat cop is busy with it + the kids are cover
            kids: { summer: 4, mild: 2, winter: 0 },
        },
        wrong: 0.3, wrongKind: "soak",
        charge: "UNLICENSED SPRINKLER OPERATION", bill: 20, billWhat: st => `🚒 Water Dept: a hydrant opened on ${st}`,
        crew: "water",
    },
    cabinet: {
        name: "the signal cabinet", where: "a green cabinet at an avenue crossing, under the flashing light",
        label: "✋ HOLD — press ALL the buttons", hold: 1.4, need: null,
        flag: { id: "jam", r: 34, min: 3 },
        cool: 25,
        react: {
            letGo: 6,            // s: one car let through the crossing every this many seconds
            herMax: 3.0,         // m/s: her car crawls in the jam
            beepLook: 1.5,       // the door won't shut + beeps (gone wrong): a cop's look lands faster there
        },
        wrong: 0.35, wrongKind: "beep",
        charge: "TAMPERING WITH CITY PROPERTY", bill: 30, billWhat: st => `🚦 Repair: the signal at ${st}`,
        crew: "electric",
    },
    lens: {
        name: "a speed camera's lens", where: "the speed cameras' poles (cameras)",
        label: "✋ HOLD — spritz the lens", hold: 1.0, need: "spray",
        flag: { id: "blind", r: 3, min: 6 },
        cool: 25,
        react: { front: 0.2 },   // she's in FRONT of the lens (dot > this) when she starts → the camera took her picture first
        wrong: 0.25, wrongKind: "eye",
        charge: "TAMPERING WITH CITY PROPERTY", bill: 15, billWhat: w => `📸 Cleaning: the camera on ${w}`,
        crew: "rag",
    },
    // ── landing 2: DECOYS (no crew, nothing to fix — a decoy is over when its seconds are) ──
    alarm: {
        name: "a parked car's bumper", where: "any parked car in town (the bumper end — the door is the hotwire's)",
        label: "✋ KICK THE BUMPER", hold: 0.6, need: null, decoy: true,
        flag: { id: "decoy", r: 40, min: 25 / 60 },        // (25 s: every cop / neighbour in 40 m looks THERE)
        cool: 10,
        react: { her: 6, bump: 2.6, owner: 22 },           // m: a looker this close still sees her · m: her bumper reach · s: the owner in her bathrobe
        wrong: 0.2, wrongKind: "toe",
        charge: "DISTURBING THE PEACE (A MINIVAN)", bill: 10, billWhat: st => `🚗 A dent check: the car you kicked on ${st}`,
        crew: null,
    },
    noise: {
        name: "a noise complaint", where: "📱 💬 Messages › 🚓 Precinct (non-emergency) — a row, never a pop-up",
        label: "📞 Report a noise on the next block", hold: 0, need: null, decoy: true,
        flag: { id: "away", r: 90, min: 2 },               // (the patrol on her block drives off to the noise for 2 min)
        cool: 20,
        react: { believe: 2 },                             // calls a real day the dispatcher believes; the next brings a cop to HER
        wrong: 0.01, wrongKind: "dial",
        charge: "FILING A FALSE NOISE COMPLAINT", bill: 15, billWhat: () => "📞 A wasted patrol run (a false report)",
        crew: null,
    },
};

export const TUNE = {
    dayCap: 3,          // things a REAL day; after that "the city's on edge": a crew guards the boxes
    lead: 45,           // s before the flag ends: the crew's van turns up (ctx.repairs' lead)
    reach: 1.9,         // m: the ✋ reach
    stopped: 1.2,       // m/s: she has to be (nearly) standing still for the ✋
    copSight: 45,       // m: a cop who can see her finish it
    camSee: 26,         // m: a camera that sees her do it (its front side)
    holyR: 30,          // m: no site this close to a shul / yeshiva / mikveh spot (the building is never touched)
    sites: { box: 10, hydrant: 8, cabinet: 4 },   // at most this many per town
    gossipAfter: 45,    // s into her first walk in a town with tampering on: ONE 📱 line from a neighbour
    frizz: 40,          // s of frizzy hair after a ZAP
    mpTtl: 60000,       // ms the relay keeps a note past its flag's end
    ripple: 0.6,        // s: the lamps die in a ripple out from the box (and flicker back when the crew's done)
    flicker: 0.9,       // s of flicker as they come back
    candles: 2,         // a neighbour or two found a candle (a warm window inside the dark block)
    keeper: 40,         // s a shopkeeper stands outside looking up at the pole (by day)
};

/** The law's charges (law.addCharge): court lines in the game's voice. */
export const CHARGES = [
    {
        key: "TAMPERING WITH CITY PROPERTY", name: "TAMPERING WITH CITY PROPERTY", weight: 1, nudge: "help",
        cop: ["The box on the pole is CITY property, miss. Not a light switch.", "You turned off a WHOLE BLOCK. People were watching the game."],
        lulu: ["It said PUSH! …It didn't say push. But it LOOKED like push.", "I was checking if it was on. It was. Now it isn't."],
        defense: "my client is a curious young woman, your honour. The box was grey. Grey is a cry for help. She was trying to cheer it up.",
        court: [
            { who: "PROSECUTOR", p: "prosecutor", text: "Exhibit A: one switch. Big. Red. Exhibit B: an entire block, in the dark, finding the fridge by feel." },
            { who: "JUDGE", p: "judge", text: "My own sister lives on that block. She called me. From the DARK. Continue." },
        ],
    },
    {
        key: "UNLICENSED SPRINKLER OPERATION", name: "UNLICENSED SPRINKLER OPERATION", weight: 1, nudge: "help",
        cop: ["That's a HYDRANT, not a sprinkler. The fire department would like it back.", "You flooded a street. There are kids doing the BACKSTROKE."],
        lulu: ["It was HOT! …It's December. It was hot in my HEART.", "The kids were so happy! Ask the kids!"],
        defense: "your honour, the children of that block had the best afternoon of their lives. Two of them learned to swim. In the street.",
        court: [
            { who: "PROSECUTOR", p: "prosecutor", text: "Forty thousand gallons, your honour. A minivan floated. Briefly." },
            { who: "JUDGE", p: "judge", text: "…did it float WELL? Never mind. Strike that." },
        ],
    },
    {
        key: "DISTURBING THE PEACE (A MINIVAN)", name: "DISTURBING THE PEACE (A MINIVAN)", weight: 1, nudge: "help",
        cop: ["You KICKED that minivan, miss. It has FEELINGS. And an alarm.", "The whole street's awake because of one bumper."],
        lulu: ["My foot slipped. Into the bumper. Twice.", "I was testing the alarm! For SAFETY!"],
        defense: "your honour, the minivan started it. It was parked in a very provocative way.",
        court: [
            { who: "PROSECUTOR", p: "prosecutor", text: "WHOOP-WHOOP-WHOOP, your honour. For twenty-five seconds. I timed it." },
            { who: "JUDGE", p: "judge", text: "I own that minivan. …Not THAT one. The same KIND. Continue." },
        ],
    },
    {
        key: "FILING A FALSE NOISE COMPLAINT", name: "FILING A FALSE NOISE COMPLAINT", weight: 1, nudge: "help",
        cop: ["Third 'noise' tonight. All from YOUR phone. The only noise is YOU.", "We drove to Avenue J for a 'tuba emergency'. There was no tuba."],
        lulu: ["There WAS a noise! …in my heart.", "It sounded like a tuba! A tiny one! Far away!"],
        defense: "your honour, my client has very sensitive ears. She hears tubas others can only dream of.",
        court: [
            { who: "PROSECUTOR", p: "prosecutor", text: "The girl who cried kugel, your honour. Three times. There was never any kugel." },
            { who: "JUDGE", p: "judge", text: "…there was no KUGEL? Now I'm upset for a different reason." },
        ],
    },
];

/** Every line she / they say. Bubbles only (the calm budget): no toasts, no pop-ups. */
export const LINES = {
    need: { spray: "*squints up at the lens* …if I had a spray bottle, that thing would see NOTHING." },
    edge: ["*a city worker leans on it, eating a sandwich* \"Not today, sweetie. Not today.\"", "*a city worker's guarding it* \"Third one today. We're WATCHING the boxes now.\""],
    cool: { box: "*the box has a brand-new padlock* …they're fast, I'll give them that.", hydrant: "*the wheel's still wet and tight as a jar of pickles*", cabinet: "*fresh tape all over the cabinet: DO NOT TOUCH. SERIOUSLY.*", lens: "*the lens is SPARKLING. Somebody's proud of that lens.*" },
    stop: "…never mind.",
    done: {
        box: ["*KA-CHUNK* …oh. OH. That's the whole block.", "*flips the big switch* …lights out, everybody!"],
        hydrant: ["*the wheel gives* — WHOOSH!", "*turns the big wheel* …free car wash!"],
        cabinet: ["*presses EVERY button* …every light's red. Oops.", "*boop boop boop BOOP* …that's a jam."],
        lens: ["*PSSHT* — a lovely pink smudge. Very artistic.", "*spritz spritz* …camera's having a foggy day."],
    },
    wrong: {
        zap: ["BZZZT! — …is my hair doing a THING?", "*ZAP* …I'm FINE. My hair is not fine."],
        soak: ["BLUBB — I'm FINE! I'm a fish now!", "*knocked flat by the spray* …refreshing."],
        beep: ["*the door won't shut* …BEEP. BEEP. BEEP. Why is it BEEPING?", "*the cabinet beeps at her* …shh! SHHH!"],
        eye: ["PSSHT — in my EYE! Why does it spray BACKWARDS?!", "*spritzes her own face* …that's on me."],
        toe: ["OW. OW. My TOE. *hops*", "*kicks the bumper* …the bumper won."],
        dial: ["*dials the pizza place by mistake* …one large, please."],
    },
    zapKey: "frizz",
    neighbours: ["Who turned off the LIGHTS?!", "Morty, the fuse! …it's not the fuse.", "Anybody else dark? The whole BLOCK?", "I was in the MIDDLE of my show!"],
    seenBy: ["I SEE you, young lady! Pink coat! I'm telling the city!", "Hey — YOU! With the hair! I saw that!"],
    kids: ["WHEEE!", "Best day EVER!", "Do it again, lady!", "I'm SWIMMING!"],
    ice: ["*it froze mid-spray* …it's a SCULPTURE now.", "Ice rink! ICE RINK!"],
    honk: ["*HONK*", "MOVE IT!", "The light's RED! All of 'em!", "I've been here since TUESDAY!"],
    camPhoto: "*FLASH* …the camera took MY picture first. Rude.",
    // landing 1, the look pass
    ohh: ["Ohhhhh…!", "Ohhh — not AGAIN.", "OHHH. The LIGHTS."],
    candle: "*a candle in a window* …somebody's prepared.",
    keeper: ["Power's out! The register's DEAD!", "*looks up at the pole* …the box again?!", "No lights, no fridge, no ice cream. Great."],
    // landing 2, the decoys
    alarm: ["*THUNK* — WHOOP-WHOOP-WHOOP!", "*kicks the bumper* …that's LOUD."],
    owner: ["My CAR! Who touched my car?!", "*in a bathrobe* …it's the MIDDLE of my bath!", "Again with this car?!"],
    again: ["*nobody even looks* \"That car again.\"", "\"It's just Shloimy's minivan. It does that.\""],
    lookThere: ["What's going on over THERE?", "Somebody's car!"],
    calls: {
        go: st => `🚓 "Thank you, ma'am. A car's on its way to ${st}." …the patrol pulls out.`,
        doubt: "🚓 \"…you again? The girl who cried kugel? Fine. FINE. We'll send someone.\"",
        cop: "🚓 \"Third time today. We're sending someone — to YOU.\"",
        deaf: "🚓 *the line just rings and rings*",
    },
    noiseRow: { title: "🚓 Precinct — non-emergency", sub: st => `Report a noise on ${st}`, busy: "The patrol's out on your last call." },
    crewTold: "*the neighbour points her out to the crew*",
    bill: thing => `🧾 City Hall: a repair bill for ${thing}. It's on your ledger.`,
    gossip: {
        from: "Mrs. Feldman (next door)", emoji: "👵", color: "#8D6E63", thread: "Mrs. Feldman",
        msg: st => `Lulu, you won't believe it. Somebody opened the grey box on the pole on ${st} last week — the whole block went dark for ten minutes! TEN! I found the fridge by FEEL.`,
    },
};

/** The crews (ctx.repairs recipes): who comes to put it right. */
export const CREWS = {
    electric: {
        colors: { Shirt: "#FF6F00", Pants: "#37474F" }, vehicle: "van",
        arrive: ["Con Edison-ish! Who's been playing with the box?", "Electric company. Somebody flipped the BIG one again."],
        work: ["*flips it back* …nope. *flips it again*", "Which genius pressed all the buttons?", "Padlock. We need a BIGGER padlock."],
        again: ["We're STANDING here!", "Again?!"], done: ["And… lights!", "Back on. Tell your friends to stop."],
    },
    water: {
        colors: { Shirt: "#1565C0", Pants: "#263238" }, vehicle: "van",
        arrive: ["Water Department! Who opened the hydrant?", "Free swim's over, kids."],
        work: ["Righty-tighty… righty-tighty…", "Half the borough's water, right here."],
        again: ["Seriously?!"], done: ["Shut off. You're welcome.", "Good as new. Dry off, kids."],
    },
    rag: {
        colors: { Shirt: "#2E7D32", Pants: "#263238" }, vehicle: "van",
        arrive: ["Somebody smudged my camera. MY camera.", "City cameras. Who did the pink thing?"],
        work: ["*polish polish* …there's my beautiful lens.", "*squeak squeak*"],
        again: ["I JUST cleaned that!"], done: ["Sparkling. It sees everything again.", "There. Smile for it."],
    },
};
