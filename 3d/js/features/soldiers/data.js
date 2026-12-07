// features/soldiers/data.js — 🪖 SOLDIERS ON THE STREETS OF ISRAEL (roadmap 62, ci/soldiers; the owner, 2026-12-07: "there
// should be soldiers who walk around Israel especially in certain areas of Jerusalem and they should act kind of like cops who
// don't let Lulu or others cause trouble"). Every name, number, place and line. The code reads nothing else.
//
// TONE (not negotiable): cartoon and warm — they're nineteen, tired, hungry, and their mothers call. NO weapon is modelled,
// drawn, pointed or used. No checkpoints, searches, ID checks, arrests, conflict, enemies, flags-as-statements, politics,
// real unit names or insignia, news. A friendly presence and a LIGHT referee: a warning, then a sit on a bench. Nobody is
// hurt, nothing is taken, she's never kept out of anywhere. The Kotel's approach: two standing quietly — no lines, no ✋.

/** THE SWITCH: ON since 2026-12-07 (it landed off; the coordinator looked at the pictures, then switched it on).
 *  `?soldiers=1` / `?soldiers=0` for a page; a test page only with `&enable=…soldiers…`. */
export const SWITCH = { on: true };

export const TUNE = {
    draw: 20,          // m: a full figure within this of her (beyond: the crowd's one-draw far figure out to `far` — like the crowd's own NEAR)
    full: 2,           // … and only the nearest this many in full (the rest near her: the far figure) — the phone budget
    far: 150,
    walk: 1.15,        // m/s on patrol
    brisk: 2.3,        // m/s walking over to her
    see: 24,           // m: how far a soldier sees trouble …
    cone: 0.3,         // … inside this cos of the angle off where they face (~72° either side) …
    hear: 7,           // … or this close, any way they face (a pair talks; one of them turns round)
    again: 240,        // s of play: trouble again within this of a warning → the cool-down
    cool: 20,          // s of play on the bench
    gap: 3,            // s between two troubles counted (one roll through three people is one trouble)
    stand: 1.7,        // m from her where the one who talks stops
    talkR: 2.3,        // ✋ reach
    sceneFirst: 75,    // s of play in Israel before the first little scene …
    sceneGap: 300,     // … then at least this between two
    sceneNear: 30,     // m: she's this close to the pair (and they're on screen)
    seatR: 70,         // m: the bench they walk her to is within this
    maxFig: 26,        // figures drawn at once (soldiers + the people in a scene)
    scooterV: 4.2,     // m/s: a scooter this fast …
    scooterR: 1.05,    // … this close to a walker = trouble
    bowlR: 1.25,       // m: a roll / a slide this close to someone = she bowled into them
};

/** The look: olive fatigues, boots, the beret tucked under the shoulder strap, a cap on duty, a radio, a pack. */
export const LOOK = {
    top: "#5A6A3C", bot: "#4E5C35", boots: "#3A2A1E", belt: "#353B26", beret: "#4A5A2E", cap: "#56663A", capBrim: "#4A5832",
    radio: "#26292B", pack: "#66704A", packDark: "#4B5236", bedroll: "#3F4A2C", strap: "#3B4128",
    hair: ["#2B1D14", "#3E2723", "#1C1C1C", "#5D4037", "#8D6E63", "#C49A6C", "#212121"],
    falafel: "#E3B776", lettuce: "#7CB342", phone: "#1E2226",
};
/** The people in a little scene: everyday Israeli summer clothes. */
export const CIV = {
    tops: ["#FFFFFF", "#90CAF9", "#FFB74D", "#E57373", "#81C784", "#F4EDE0", "#1F3B5C", "#FFEB3B"],
    bots: ["#263238", "#1A237E", "#5D4037", "#37474F", "#90A4AE", "#212121"],
    hair: ["#2B1D14", "#4E342E", "#212121", "#9E9E9E", "#C49A6C"],
    scooter: "#1565C0", ball: "#F4511E",
};

// first names (nineteen-year-olds): the soldier you talk to tells you theirs
export const NAMES = { m: ["Itay", "Omer", "Yoni", "Dor", "Amit", "Noam", "Eyal", "Tal"], w: ["Noa", "Shira", "Maya", "Tamar", "Eden", "Roni", "Yael", "Hila"] };

// ── WHERE: the town's LOCAL frame (metres). A route is on a street's sidewalk ({ st, side: ±1 (the street's d sign — plan.js › streetPoint: ns x = c − d, ew z = c + d) or d, from,
//    to } — ping-pong) or a loop of points ({ pts }); a post stands ({ at: [x, z], face: [x, z] }). `w`: which of the two is a
//    woman (0 / 1 / 2 = both / -1 = neither). In Jerusalem MORE (the busy places); in Tel Aviv fewer.
export const PLACES = {
    jerusalem: {
        patrols: [
            { id: "yaffoZion", route: { st: "Yaffo St", side: -1, from: -62, to: 44 }, w: 0 },          // Yaffo by Zion Square + its tram stop
            { id: "benYehuda", route: { st: "Ben Yehuda St", side: 1, from: 10, to: 104 }, w: 1 },     // the walking street
            { id: "shuk", route: { st: "Yaffo St", side: 1, from: -236, to: -118 }, w: -1 },        // the shuk's side of Yaffo
            { id: "gate", route: { pts: [[-24, 247], [24, 247], [24, 257], [-24, 257]] }, w: 2 },      // the square inside Jaffa Gate
        ],
        posts: [
            { id: "zion", at: [7.3, -12.5], face: [0, 0], w: 1 },                 // the corner of Zion Square
            { id: "shukMouth", at: [-8.2, -179], face: [-30, -170], w: 0 },        // the mouth of the shuk
            { id: "davidka", at: [8.4, -126], face: [0, -135], w: -1 },            // HaDavidka's tram stop
            { id: "jaffaGate", at: [-5.2, 263], face: [0, 240], w: 1 },            // just inside the gate
        ],
        // 🕍 the Kotel's approach: two standing quietly — no lines, no ✋, no gags, no reactions (`quiet`)
        quiet: [{ id: "kotel", at: [-8.0, 345.5], face: [-8.0, 380], w: 1 }],     // (the lookout, beside the top of the stairs down)
        // off duty: living their day (each has their own few lines)
        off: [
            { id: "falafel", kind: "falafel", seat: [102.6, 0], w: false, name: "Itay" },                 // a bench on Ben Yehuda
            { id: "sherut", kind: "sherut", at: [-11.4, -246.5], face: [0, -246.5], w: true, name: "Shira" },   // the sherut stop, the pack
            { id: "phone", kind: "phone", at: [-9.8, 76], face: [0, 70], w: false, name: "Yoni", notShabbos: true },   // on the phone with his mother
        ],
    },
    telaviv: {
        patrols: [
            { id: "tayelet", route: { st: "Tayelet", side: -1, from: -112, to: 72 }, w: 1 },
            { id: "rothschild", route: { st: "Rothschild Blvd", d: 2.6, from: -318, to: -150 }, w: 0 },
        ],
        posts: [{ id: "dizengoff", at: [13.5, -126], face: [0, -110], w: 2 }],
        quiet: [],
        off: [
            { id: "sherutTlv", kind: "sherut", at: [-15.4, -327.5], face: [0, -327.5], w: false, name: "Omer" },
            { id: "falafelTlv", kind: "falafel", stand: true, at: [-62, 38.5], face: [-62, 50], w: true, name: "Eden" },
        ],
    },
};

// ── WHAT THEY SAY ──
export const L = {
    // ✋ on duty: a greeting the first time, then their own lines
    hello: ["Shalom! Need something? Directions? Water? We have SO much water.", "Hi! You look lost. Everybody looks lost here. It's the stone.",
        "Shalom! Yes, it's heavy. No, you can't try it on."],
    duty: ["We're on until six. Then falafel. Then sleep for a week.", "My mother called twice already. It's eleven in the morning.",
        "Drink water. Everyone tells you that because it's TRUE.", "Tourists ask if we're bored. We're nineteen. We're always bored AND tired.",
        "Best part of this corner? The bakery. Worst part? Also the bakery. I can smell it ALL day."],
    off: {
        falafel: ["Mmf — sorry — first falafel in three weeks. Base food is… a lifestyle.", "Extra amba? Lulu. ALWAYS extra amba.",
            "Don't tell my sergeant I'm happy. He'll find me a job."],
        sherut: ["This bag? Two weeks of laundry. My mother's been waiting for it like it's a grandchild.",
            "The sherut leaves when it's full. I'm one passenger AND a bag. They charge the bag.",
            "Home for Shabbos! Eleven days. I counted. I counted twice."],
        phone: ["(into the phone) Yes, Ima. Yes, I ate. YES, a jacket. …She says hi. She doesn't know you. She says hi anyway.",
            "(covers the phone) Every day she asks if I'm cold. It's thirty degrees. It's ALWAYS thirty degrees.",
            "(into the phone) Ima, I have to go, a tourist needs — no, she's nice — Ima. IMA. I'll call you in five minutes. …She's timing me."],
    },
    // the ✋ menu (golden rule 13: they ask what she needs)
    menu: { hi: "👋 Say hi", way: "🧭 Ask the way", nice: "😊 Be nice", rank: "🎩 Pull rank", no: "‹ Not now" },
    wayAsk: "Where to?",
    wayNo: "‹ Never mind",
    wayNone: "Honestly? I'm from Haifa. But it's all downhill from here. Or uphill. It's Jerusalem.",
    nice: ["Aw. You're nice. Nobody's nice to us before lunch.", "Thank you! Here — take the shady side of the street. Soldier's tip."],
    rank: ["Pull RANK? On me? Lulu, everybody outranks me. The CAT on this street outranks me.",
        "You have a rank? Okay. I have a sergeant who's twenty and calls me 'sweetie.' You don't scare me."],
    // ask the way: a pin id (only offered when the 📍 exists) + where they point + the line
    way: {
        jerusalem: [
            { pin: "jlm:shuk", to: [-40, -170], label: "🧺 The shuk", line: "The shuk? Down Yaffo, past the tram stops. Follow the smell of rugelach. You can't miss it. Nobody misses it." },
            { pin: "jlm:benyehuda", to: [60, 0], label: "🪑 Ben Yehuda", line: "Ben Yehuda — the walking street off Zion Square. Follow the guitars." },
            { pin: "jlm:tram", to: [0, -45], label: "🚋 The tram", line: "The tram? It's right there. Ding-ding. You can't miss it — it'll try very hard not to miss YOU." },
            { pin: "sem:campus", to: [40, -170], label: "🍋 Midreshet Tequila", line: "Midreshet… TEQUILA? Across from the shuk. Everyone laughs at the sign. Everyone." },
        ],
        telaviv: [
            { pin: "tlv:beach", to: [0, 100], label: "🏖️ The beach", line: "The beach? Walk toward the sun. In Tel Aviv everything is toward the beach." },
            { pin: "tlv:dizengoff", to: [0, -110], label: "⛲ Dizengoff Square", line: "Dizengoff Square — the round one with the fountain. At night it does a show. It's a fountain. It's very proud of itself." },
            { pin: "tlv:kiosk", to: [0, -172], label: "🧋 Kiosk 172", line: "Kiosk 172, on Gordon. Ice coffee. Tell them the soldiers sent you. They won't care. But tell them." },
            { pin: "tlv:rothschild", to: [0, -240], label: "🌳 Rothschild", line: "Rothschild — the long walk under the trees. Watch for scooters. Always watch for scooters." },
        ],
    },
    // keeping the peace — the warning (one line, in a bubble over the one who talks)
    warn: {
        tram: ["Geveret. Geveret! The tram doesn't stop for anyone. Off the track, please.", "Geveret! We saw that. The tram wins. Every time. Off the rails."],
        scooter: ["Hey — slow down! It's a sidewalk, not a racetrack. We saw that.", "Geveret. Geveret! We saw that. People WALK here."],
        bowl: ["Geveret. Geveret! We saw that. You can't roll into people. They're people.", "Hey! Hey. We saw that. Say sorry to the man."],
        any: ["Geveret. Geveret! We saw that."],
    },
    // again within a while → they walk her off to a bench
    cool: ["Okay. Come. Sit with us a minute. Have some water.", "Okay, Geveret. Let's sit. Just a minute. Breathe."],
    sit: ["Sit. Breathe. We'll tell you when.", "Twenty seconds. Drink some water. You're doing great."],
    card: "Two soldiers walked you to a bench. For a minute. To think about it.",
    watching: ["They're still watching.", "Not now. They're RIGHT there.", "Two soldiers. One bench. I can do this."],
    coolEnd: ["Okay. You're free. Be good. Eat something.", "Okay, go. Drink water. Be nice to the tram."],
    // the third time the same day: comedy, never more punishment
    again3: ["You AGAIN? Lulu. We have a whole army. And it's always you.", "You again?! My mother's going to hear about you. From YOUR aunt."],
    // what the bumped walker says
    hey: ["Hey!", "Slicha?!", "Nu?!", "Geveret!"],
    // Dodah Ruchie hears (one text a time-out, only when the world-reacts engine isn't carrying it)
    ruchie: { from: "🧕 Dodah Ruchie", color: "#AD1457",
        first: "Lulu! Mrs. Peretz's son is a soldier. He saw two soldiers sit you on a bench. On a BENCH, Lulu. Come for dinner, I want to hear everything.",
        again: "You AGAIN? The soldiers know you by NAME now. A boy from my building told his mother. His MOTHER told ME. Dinner. Tonight." },
    tell: "got walked to a bench by two soldiers in Israel",
};

// ── the little scenes: THEY stop somebody else's small trouble (≤ 1 every few minutes, she's near, nothing else on) ──
//    beats: [who, line] — who: "a" (the soldier who handles it), "b" (the other), "x" / "y" (the people in it)
export const SCENES = {
    scooter: { beats: [["a", "Achi! Walking street. WALK it."], ["x", "It's electric! It barely counts!"], ["a", "Then it'll barely mind walking."], ["x", "…Fine. FINE."]] },
    line: { beats: [["x", "I was FIRST."], ["y", "You were first YESTERDAY."], ["b", "Both of you were first. Shake."], ["x", "…Fine. Sorry."], ["y", "Sorry. You go first."]] },
    ball: { beats: [["x", "My BALL!"], ["a", "Got it! Here — heads up!"], ["x", "TODA!"], ["a", "Bevakasha, champ."]] },
};
export const SCENE_ORDER = ["scooter", "ball", "line"];
