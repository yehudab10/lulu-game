// features/careers/kollege/data.js — 🎓 BROOKLYN KOLLEGE OF KNOWLEDGE as a real school (roadmap 69; the owner 2026-12-14:
// "…use Brooklyn kollege in the game as an actual university for some careers like BCBA, lawyer, with some level of
// actual course work maybe mainly as parody stuff"). PURE data: the programmes, their classes, every slide and line.
// Tune here. Tuition is a coin SINK; a class never pays (golden rule 5).
//
// THE TONE RULE (the coordinator, with the owner's brief): the jokes are on the SYSTEM — acronyms, paperwork, slides,
// grad school. Never on a child or a family. What the slides actually TEACH is kind and true: ask what they like, play
// first, a "no" is a no, reinforcement comes after.
//
// A class: prog · code · name · prof (key of PROFS) · slides [{ title, say, lines, doodle? }] (the screen shows the
// bullets; `say` is what he SAYS about it — his own line, never the bullets pasted together) · kind — the ONE
// thing she does: "hand" (hands go up, he picks her) · "board" (she's called up and plots it) · "practice" (a classmate
// and the toy bin at the front table) · "paddle" (DO / DON'T paddles round the room) · rounds [{ ask, opts: [[text, right?]],
// yes, no }] — three of them; two right is a pass.

/** Classes she may sit in a real day (all programmes together). */
export const PER_DAY = 2;
/** Right answers of 3 for a pass. */
export const PASS = 2;

export const PROFS = {
    feig: { name: "Dr. Feigenbaum", full: "Dr. Feigenbaum, BCBA-D, LBA, M.S., B.S., A.M., P.M.", cast: "man", colors: { Top: "#6D5A3A", Bottom: "#3E3A36", Hair: "#B8B0A2" } },
};

export const PROGRAMMES = {
    abaCert: {
        id: "abaCert", icon: "🧩", name: "Behavior Technician Certificate", short: "the technician certificate",
        tuition: 120, classes: ["acro", "graph", "reinf", "ethics"],
        diploma: ["CERTIFICATE", "in Behavior Technology", "Forty hours. It felt like forty."],
        pitch: "The Behavior Technician Certificate. Four classes. 120 💰 up front, no refunds, no exceptions, no change for a twenty.",
    },
};

export const CLASSES = {
    acro: {
        prog: "abaCert", code: "ABA 101", name: "Intro to Acronyms", prof: "feig", kind: "hand",
        slides: [
            { title: "WELCOME TO ABA", say: "Slide one. It says welcome. I'll read it anyway: welcome. You'll be a B.T. I'm a B.C.B.A. The letters only get worse from here.", doodle: "soup", lines: ["ABA: Applied Behavior Analysis", "You will be a BT", "Supervised by a BCBA", "(see slide 40)"] },
            { title: "THE BASICS", say: "The basics. An S.D. is the thing you say. The good stuff comes AFTER. There is a line about a handout. Ignore that line.", lines: ["SD: the thing you say", "R: what happens next", "SR+: the good stuff, after", "Handout: there is no handout"] },
            { title: "MORE ACRONYMS", say: "More acronyms. I won't read them all. …I'll read them all. D.T.T. N.E.T. B.I.P. Take a breath with me. F.B.A.", doodle: "soup", lines: ["DTT · NET · BIP · FBA", "DRA · DRO · DRI · FCT", "IOA · MO · EO · AO", "LOL (not one of ours)"] },
        ],
        open: "Good evening. I'm Dr. Feigenbaum. The letters after my name are on slide two through nine.",
        ask: "Hands up. I'll know if you're guessing.",
        rounds: [
            { ask: "\"NET.\" Anyone?", opts: [["🌳 Natural Environment Teaching", 1], ["🥅 The thing in soccer", 0], ["🌐 The internet", 0]], yes: "Correct. Teaching where life is. The playground counts.", no: "No. Close your laptop. That's why." },
            { ask: "\"SR+.\" Yes, you.", opts: [["🎉 Reinforcement: the good stuff, after", 1], ["🚗 A car's trim level", 0], ["➕ \"Senior, plus\"", 0]], yes: "Yes. AFTER. Write \"after\" on your hand.", no: "That is a Honda. We'll come back to you." },
            { ask: "\"BIP.\"", opts: [["📋 Behavior Intervention Plan", 1], ["🔔 A small beep", 0], ["🚙 What the car said", 0]], yes: "A plan. On paper. Eleven pages. You'll love it.", no: "…No. But the tablet does make that noise." },
        ],
        close: { A: "Three for three. You may now speak entirely in capital letters.", B: "Two of three. You're fluent enough to be confused.", F: "See me. Bring the handout. There is no handout. Bring it anyway." },
    },
    graph: {
        prog: "abaCert", code: "ABA 110", name: "Graphing: The Line Goes Up", prof: "feig", kind: "board",
        slides: [
            { title: "WHY WE GRAPH", say: "Why we graph. If it isn't on a graph, it didn't happen. I graphed my own wedding. It went up.", doodle: "graph", lines: ["If it isn't graphed,", "it didn't happen", "If it IS graphed,", "it happened on a Tuesday"] },
            { title: "THE AXES", say: "The axes. X is the days. Y is how many. Every year someone asks about Z. There is no Z. Label them.", doodle: "axes", lines: ["X: the days", "Y: how many", "Z: there is no Z", "LABEL THEM. Label them."] },
            { title: "THE PHASE LINE", say: "The phase line. It means we changed something. Nine times out of ten, what changed is the tablet.", doodle: "phase", lines: ["A line that says:", "\"we changed something\"", "Usually:", "the tablet updated"] },
        ],
        open: "Tonight: graphs. There are two kinds. The line goes up, or you make another graph.",
        ask: "You. With the pencil behind your ear. To the board.",
        // the board: "times he asked for bubbles" — Monday 2 · Tuesday 4 · Wednesday 7
        board: { title: "ASKED FOR BUBBLES", days: ["MON", "TUE", "WED"], data: [2, 4, 7], max: 8 },
        rounds: [
            { ask: "Monday. He asked for bubbles twice. Plot it.", opts: [["✏️ A dot at 2", 1, 2], ["✏️ A dot at 7", 0, 7], ["🫧 Draw a bubble", 0, 0]], yes: "A dot. On the two. I could weep.", no: "That is not where two lives." },
            { ask: "Tuesday. Four times.", opts: [["✏️ A dot at 4", 1, 4], ["✏️ A dot at 1", 0, 1], ["📏 Extend the Y axis to the ceiling", 0, 8]], yes: "Four. And you connected them. Nobody connects them.", no: "Four, I said. With my mouth." },
            { ask: "Wednesday. Seven. He likes bubbles.", opts: [["✏️ A dot at 7", 1, 7], ["✏️ A dot at 3", 0, 3], ["✏️ Seven dots, anywhere", 0, 5]], yes: "The line goes up. That's the course. The rest is office hours.", no: "The line was GOING up. You had one job. It was a line." },
        ],
        close: { A: "A clean graph. Frame it. I mean that. I frame mine.", B: "Two dots out of three. That's a trend. Barely.", F: "See me. Bring graph paper. The kind with the small squares." },
    },
    reinf: {
        prog: "abaCert", code: "ABA 120", name: "Reinforcement: It's Not Bribery", prof: "feig", kind: "practice",
        slides: [
            { title: "REINFORCEMENT", say: "Reinforcement. Something good AFTER, and you'll see more of it. Before is bribery. We are an after profession.", doodle: "star", lines: ["Something good AFTER", "→ more of it later", "Bribery is BEFORE.", "We are AFTER."] },
            { title: "WHAT DO THEY LIKE?", say: "How do you know what they like? You ask. You watch. You hold up two things. It is never the toy you paid for.", doodle: "box", lines: ["Ask. Watch. Offer a choice.", "It's never the toy you bought", "It's the box it came in"] },
            { title: "IF THEY SAY NO", say: "If they say no. Then it's no. You follow them. You play. This is the slide I'd keep if I could keep one.", doodle: "heart", lines: ["Then it's no.", "Follow their lead. Play first.", "Try again later. Or don't.", "They're the boss of them."] },
        ],
        open: "Reinforcement. It is not bribery. I will say that eleven times tonight. That was one.",
        ask: "Pair up. Mendy, you're the learner. Be yourself. You, with the toy bin.",
        partner: { who: "Mendy", cast: "man", colors: { Top: "#3F7CAC", Bottom: "#2F2F36", Hair: "#5D4037" } },
        rounds: [
            { ask: "Mendy keeps looking at the bubbles.", opts: [["🫧 Offer the bubbles", 1, "bubbles"], ["🧮 Offer the worksheet", 0, "sheet"], ["🔑 Offer what YOU like: car keys", 0, "keys"]], yes: "\"BUBBLES.\" — Mendy, age 34. He's very in character.", no: "\"I was LOOKING at the bubbles.\" — Mendy." },
            { ask: "You hold out the puzzle. Mendy says, \"No thanks.\"", opts: [["👍 \"Okay! What do you want to do?\"", 1, "ok"], ["🧩 Slide the puzzle closer. And closer.", 0, "push"], ["📋 Write \"REFUSED\" in capital letters", 0, "write"]], yes: "\"…The trampoline?\" There is no trampoline. He mimes one. It works.", no: "\"I said no thanks.\" — Mendy, firmly. Good for Mendy." },
            { ask: "He stacks two blocks. By himself!", opts: [["🎉 Bubbles. Right away.", 1, "bubbles"], ["⏰ Bubbles at the end of the semester", 0, "wait"], ["🗣️ A twenty-minute speech about blocks", 0, "talk"]], yes: "Right away. AFTER, but RIGHT after. That was eleven.", no: "By the time it came he'd forgotten the blocks. So had I." },
        ],
        close: { A: "Mendy would like you as his technician. Mendy is an accountant. Still.", B: "Good. You listened to a no. That's most of the job.", F: "See me. Bring Mendy. He has notes." },
    },
    ethics: {
        prog: "abaCert", code: "ABA 130", name: "Ethics: Don't", prof: "feig", kind: "paddle",
        slides: [
            { title: "ETHICS", say: "Ethics. Rule one: don't. Rule two: if you're not sure, don't, and then ask. Rule three refers you to rule one.", doodle: "dont", lines: ["Rule 1: Don't.", "Rule 2: Not sure? Don't.", "Then ASK.", "Rule 3: See rule 1."] },
            { title: "GIFTS", say: "Gifts. A family offers you a kugel. A warm one. This is the hardest slide in the course. You say thank you, and you ask your supervisor.", doodle: "kugel", lines: ["A family offers you a kugel.", "This is the hardest slide", "in the course.", "Say thank you. Ask your supervisor."] },
            { title: "PRIVACY", say: "Privacy. You don't post it. You don't tell your cousin. Not even the cute thing. The cute thing is the one that gets out.", doodle: "lock", lines: ["Don't post it.", "Don't tell your cousin.", "Not even the cute thing.", "ESPECIALLY the cute thing."] },
        ],
        open: "Ethics. The textbook is four hundred pages. I can do it in one word. Paddles up when I ask.",
        ask: "Paddles under your chairs. Green is DO. Red is DON'T. Don't lose them. That's a third thing.",
        rounds: [
            { ask: "Your client painted something wonderful. Post it online?", opts: [["🔴 DON'T", 1], ["🟢 DO", 0]], yes: "Don't. It's THEIR painting. Tell the family it's wonderful. That you may do all day.", no: "DON'T. It's not yours to post. Paddle down. The other paddle. Up." },
            { ask: "You're not sure what the plan means. Ask your supervisor?", opts: [["🟢 DO", 1], ["🔴 DON'T", 0]], yes: "DO. That was a trick. Asking is always a do. Call. Text. Wave.", no: "DO! Ask! That's what she's FOR. She's on a tiny chair somewhere, waiting." },
            { ask: "Tell your whole family which house you work at?", opts: [["🔴 DON'T", 1], ["🟢 DO", 0]], yes: "Don't. Not the house, not the name, not the street. \"I had a nice day.\" That's the report.", no: "DON'T. Your aunt will tell the bakery. The bakery tells everyone." },
        ],
        close: { A: "Perfect paddles. You already knew. Most people already know. That's the secret of ethics.", B: "Two of three. When you're not sure: don't, then ask. You'll be fine.", F: "See me. Bring the red paddle. Just the red one." },
    },
};

/** What classmates whisper while he reads (a bubble over a head, never a box). */
export const WHISPERS = ["Is this on the test?", "What slide are we on?", "There was READING?", "I'm just here for the acronyms.", "Does he know the clock is wrong?", "Psst. Do you have a pen?", "He said \"see slide 40\". There are nine.", "I thought this was pottery."];
/** Their names (the roll is the same every night). */
// (no `Shirt` colour on these figures: with one, the model draws its own shirt sleeves and a raised hand doesn't show)
export const MATES = [
    { who: "Mendy", cast: "man", colors: { Top: "#3F7CAC", Bottom: "#2F2F36", Hair: "#5D4037" } },
    { who: "Shira", cast: "woman", colors: { Top: "#C2577A", Bottom: "#3A3550", Hair: "#3E2723" } },
    { who: "Dovid", cast: "man", colors: { Top: "#5E8C4A", Bottom: "#37474F", Hair: "#212121" } },
    { who: "Rivky", cast: "woman", colors: { Top: "#E0A030", Bottom: "#4E342E", Hair: "#8D6E63" } },
    { who: "Mr. Pincus", cast: "man", colors: { Top: "#6D4C41", Bottom: "#37474F", Hair: "#9E9E9E" } },
    { who: "Tzippy", cast: "woman", colors: { Top: "#7E57C2", Bottom: "#263238", Hair: "#D7B98E" } },
    { who: "Ari", cast: "man", colors: { Top: "#D9603B", Bottom: "#1A237E", Hair: "#3E2723" } },
];

/** The Registrar's own words for the school (her 4:07 jokes stay hers: storefronts/data.js). */
export const L = {
    greet: "Registration is open. Registration is always open. What'll it be?",
    rowEnrol: "🎓 Enrol in a programme",
    rowMine: n => `🎓 My classes (${n})`,
    rowTime: "🕓 Ask what time it is",
    none: "You're not enrolled in anything. That's how most people start.",
    poor: n => `Tuition is ${n} 💰. Up front. The bursar is my sister. She'll know.`,
    enrolled: (p, c) => `Enrolled. ${p}. Your first class is ${c}, in the lecture room. It starts when you sit down. It always does.`,
    already: "You're already in that one. You can't be in it twice. People have tried.",
    done: "You finished that one. It's on your wall. It should be on your wall.",
    next: (c, k, n) => `Next: ${c}. Class ${k} of ${n}. Take any seat with your name on it. That's the one with nobody in it.`,
    day: "That's two classes today. The lecture room needs to air out. Tomorrow.",
    tried: "He wants to see you again tomorrow. Same class. It's free the second time. Dignity isn't.",
    seat: c => `🪑 Take your seat (${c})`,
    seatNone: "🪑 Sit in the lecture room",
    empty: "No class of yours right now. She sits anyway. It's a good chair.",
    bell: "🔔",
    dismissed: "Class dismissed. Read chapters one through all of them.",
    grad: p => `That's every class. ${p}: complete. There's a small ceremony on the quad. It's you and whoever's out there.`,
    catalog: ["FALL · SPRING · 4:07", "ABA 101  Intro to Acronyms", "ABA 110  Graphing: The Line Goes Up", "ABA 120  Reinforcement: It's Not Bribery", "ABA 130  Ethics: Don't", "ABA 240  Billing Codes and Other Tragedies", "LAW 310  Objecting, Loudly (evenings)", "ART 100  Pottery (wait-listed since 1998)"],
};
