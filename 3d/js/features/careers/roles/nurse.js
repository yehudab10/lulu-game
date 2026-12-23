// features/careers/roles/nurse.js — 🩺 THE NURSE (plan §6.4; absorbs roadmap 54's volunteer calls). PURE data, like
// roles/cop.js: the row, the triage licence's rounds, the house-call table and every line. Picked lines only.

const NURSE = {
    id: "nurse", name: "Nurse", icon: "🩺", color: "#00897B",
    home: { spot: "hospital", room: "hospital", hot: "reception", who: "Receptionist", place: "hospital" },
    region: ["us"], adult: false, public: false,
    ways: ["apply", "exam", "connections"],
    // (roadmap 69: the job asks for the Kollege's nursing programme — while SWITCH.nursing is on; desks.js › certSw)
    need: { cert: "nursing", certSw: "nursing" },
    exam: "triage",
    // the licence comes this many real days after the exam — a reference (purpose's sem letter) skips the wait
    licenceWait: 2,
    ranks: [
        { name: "Volunteer", title: "" },
        { name: "Nurse", title: "Nurse" },
        { name: "Charge Nurse", title: "Nurse" },
        { name: "Paramedic", title: "Medic" },
        { name: "Head Nurse", title: "Head Nurse" },
    ],
    shift: { mins: [6, 10], calls: [2, 4] },
    pay: [[90, 120], [120, 160], [150, 200], [180, 240], [210, 270]],
    uniform: [
        { id: "rn_scrubs", slot: "top", color: "#26A69A", name: "Scrubs top", icon: "🩺", line: "Teal, soft, a pocket for a pen that always goes missing." },
        { id: "rn_skirt", slot: "skirt", color: "#00796B", name: "Scrubs skirt", icon: "👗", line: "Long, teal, washable. Very washable. Don't ask." },
        { id: "rn_shoes", slot: "shoes", color: "#ECEFF1", name: "Clogs", icon: "👟", line: "White clogs. Twelve-hour clogs. Squeak on purpose." },
        { id: "rn_kit", slot: "acc", shape: "career_nurse", color: "#E53935", name: "Stethoscope and the bag", icon: "🩺", line: "The red bag. Bandages, a thermometer and somebody's rugelach." },
    ],
    strikes: { seen: 1, convicted: 2 },
    // the ambulance (fleet.js, stage 1b; roadmap 54): waiting out front of the hospital when a Paramedic clocks in
    vehicle: { key: "foot_ambulance", vtype: "ambulance", from: 4, ahead: 7, label: "🚑 TAKE THE AMBULANCE", line: "Siren check. Wee-oo. Okay, it works.",
        labelEarly: "🚑 BORROW THE AMBULANCE (NOT A PARAMEDIC YET)", borrow: "📻 Dispatch: \"Who took the ambulance?! …Bring it back with no dents. It's in your file.\"" },
    players: { look: false, light: ["help"], heavy: [] },

    L: {
        row: "🩺 Work here (nurse)",
        needCert: "We hire graduates. Brooklyn Kollege has the nursing program: four classes and a cloth patient. Then come back for the test.",
        rowHeld: r => `🩺 My shift (${r})`,
        pitch: "The license test is 80 💰. Six patients, who goes first? Pass and you're a Volunteer. Interested?",
        hired: "Welcome aboard. Your scrubs are in the closet. The coffee machine is broken. It's always broken.",
        wait: d => `Your license comes in ${d} day${d === 1 ? "" : "s"}. A reference letter would speed it up.`,
        refSkip: "A reference letter! Then we don't need to wait. Welcome.",
        clockIn: "The board's lit up. House calls first.",
        clockInHome: "The board's lit up. Bed four first. He's right behind you.",
        clockOut: "Go home and sit down. Feet up.",
        promoted: r => ({
            2: "Nurse Lulu. A real badge. With your real name. Spelled right!",
            3: "Charge Nurse. You decide who goes first now. Everyone will argue. Smile.",
            4: "Paramedic. The ambulance keys. The siren is NOT a toy. (It's a little bit a toy.)",
            5: "Head Nurse. Your name on the door. The doctor asks YOU now.",
        })[r] || "",
        fired: "We have to let you go. Leave the clogs.",
        welcome: t => `${t}! Sit, sit. Have a rugelach.`,
    },

    // ── the triage licence: 3 rounds, "who goes first?" of three, pass 2 ──
    examFee: 80,
    examPass: 2,
    examName: "The triage test",
    examRounds: [
        { q: "🚨 Three patients. Who goes first?", a: [["🫁 \"I swallowed a domino.\"", 1], ["👍 \"My thumb is purple.\"", 0], ["🤧 \"I sneezed. Twice.\"", 0]] },
        { q: "🚨 Who goes first?", a: [["🤕 \"I fell off a ladder. Where am I?\"", 1], ["🦶 \"My shoe is too tight.\"", 0], ["🥱 \"I'm bored.\"", 0]] },
        { q: "🚨 Who goes first?", a: [["😵 \"I can't breathe right.\"", 1], ["🍝 \"I ate too much kugel.\"", 0], ["💅 \"I broke a nail.\"", 0]] },
        { q: "🚨 Who goes first?", a: [["🩸 \"I cut my hand. It won't stop.\"", 1], ["😤 \"I've been waiting an HOUR.\"", 0], ["🎵 \"I have a song stuck in my head.\"", 0]] },
        { q: "🚨 Who goes first?", a: [["🤒 \"Baby's got a high fever.\"", 1], ["🧦 \"Odd socks. Is that bad?\"", 0], ["📱 \"My phone's at 2 %.\"", 0]] },
    ],
    examLines: {
        intro: "Nurse Pessie holds a clipboard like a sword. \"Who goes first? Three times. Two right and you pass.\"",
        right: ["Good.", "Right. That one can't wait.", "Exactly."],
        wrong: ["No, that one can wait.", "Hm. The purple thumb can wait.", "No. Think: who can't wait?"],
        pass: "You passed! Your license is on its way.",
        fail: "Not this time. Try again tomorrow.",
        bedside: "Nurse Pessie points down the hall. \"Bed four. Read his chart, wrap his ankle. I'm watching.\"",
    },
    // (stage 1b: PLAYED — the licence test is bed four in the triage bay: the chart + the bandage, bedside.js)
    examPlay: "bedside",

    calls: [
        { id: "faint", emoji: "😵", name: "Fainted at a vort", min: 1, at: "door", who: "Uncle Shmerel",
          stage: { cast: "man", lie: true, idle: [], prop: "napkins", lulu: { well: "give", okay: "give", bad: "show" }, up: true },
          ask: "(He's on the floor. Everyone is fanning him with napkins. Someone is fanning him with a kugel.)",
          opts: [
            { t: "💧 Water, feet up, give him air", q: "well", say: "He sits up. \"Is there more cake?\" He's fine.", fact: ["block", "trusted"] },
            { t: "🍰 A piece of cake", q: "okay", say: "He's up. For the cake. It works, technically." },
            { t: "🧂 Smelling salts… it's horseradish", q: "bad", say: "He's VERY awake now. And crying. And awake." },
          ] },
        { id: "bubbe", emoji: "💔", name: "Bubbe's \"heart\"", min: 1, at: "door", who: "Bubbe Raizy",
          stage: { cast: "bubbe", sit: true, idle: ["sigh", "pat"], prop: "chair", lulu: { well: "reach", okay: "point", bad: "give" } },
          ask: "My heart! It's burning! Right here. Right after the cholent. Is that the heart?",
          opts: [
            { t: "🩺 Check her, then an antacid", q: "well", say: "Heart's perfect. It was the cholent. It's always the cholent.", fact: ["block", "trusted"] },
            { t: "🚑 Rush her in to be safe", q: "okay", say: "Better safe. The doctor agrees: cholent." },
            { t: "🥣 More cholent", q: "bad", say: "\"MORE?\" She's offended and also hungry." },
          ] },
        { id: "domino", emoji: "🁫", name: "Swallowed a domino", min: 1, at: "door", who: "Yossi (7)",
          stage: { cast: "kid", idle: ["panic", "look", "pat"], prop: "dominoes", lulu: { well: "lean", okay: "look", bad: "give" } },
          ask: "I swallowed the double six. Am I going to die? Can I still go to the party?",
          opts: [
            { t: "📞 Calm voice, then the ER for an X-ray", q: "well", say: "It's in there. It'll come out. He's thrilled.", fact: ["block", "trusted"] },
            { t: "🎲 Count the dominoes first", q: "okay", say: "Double six: missing. Confirmed. Now the X-ray." },
            { t: "🥖 Bread, to \"push it down\"", q: "bad", say: "That's not medicine. That's lunch." },
          ] },
        { id: "bumped", emoji: "🤕", name: "\"YOU again?\"", min: 1, at: "corner", who: "A man with a bruise",
          stage: { cast: "man", idle: ["point", "no", "sigh"], prop: "bruise", lulu: { well: "wipe", okay: "give", bad: "hide" } },
          ask: "YOU? You're the nurse? You're the one who bumped me with your CAR last week!",
          opts: [
            { t: "🩹 Clean it and bandage it, nicely", q: "well", say: "\"…That's actually a very good bandage.\" He forgives you. A little.", fact: ["block", "generous"] },
            { t: "🧊 An ice pack and a sorry", q: "okay", say: "\"Sorry\" helps. The ice helps more." },
            { t: "🙈 Pretend it wasn't you", q: "bad", say: "\"It was a PINK car. Your car is pink.\"" },
          ] },
        { id: "thumb", emoji: "👍", name: "A purple thumb", min: 1, at: "door", who: "Mr. {name}",
          stage: { cast: "man", idle: ["show", "look"], prop: "thumb", lulu: { well: "take", okay: "give", bad: "clap" } },
          ask: "My thumb is purple. Is purple bad? It feels like purple is bad.",
          opts: [
            { t: "🧤 Take off the rubber band", q: "well", say: "A rubber band! From the challah bag. Pink again in a minute.", fact: ["block", "trusted"] },
            { t: "🧊 Ice and wait", q: "okay", say: "It's a little less purple. Lavender." },
            { t: "💜 Say purple suits him", q: "bad", say: "\"It's not a FASHION thumb!\"" },
            { t: "📋 Bill him for the full work-up", q: "okay", bent: true, say: "An X-ray, two blood tests and a specialist. For a rubber band. You write very fast." },
          ] },
    ],
    radio: ["📟 The pager beeps. Next house call's on your board.", "📟 \"Nurse to the board, please.\"", "📟 Pessie: \"Grab more bandages on your way.\""],
};
// 🛏️ BED FOUR (stage 1b, ci/careers-world: bedside.js PLAYS it): a call INSIDE the hospital (`at: "home"`) — a patient on
// the gurney in the triage bay, his CHART hung at the foot (the one line that matters in red), his question (picked, but the
// answer is on the drawn chart), then the BANDAGE: three wraps, each pressed on the green. Cartoon, mild, nothing graphic.
// 💼 the crooked way (bent.js; data.js › BENT.nurse): billing for what wasn't done — found out by the billing audit
NURSE.bent = { who: "📋 The hospital board", icon: "🧾", caught: "The billing audit. An X-ray for a THUMB? We'll take that back. All of it. And a bit more." };
NURSE.calls.push({ id: "bedside", emoji: "🛏️", name: "Bed four", min: 1, at: "home", place: "bed four, inside the hospital", who: "{patient}", play: "bedside" });
NURSE.bedside = {
    patients: [
        { id: "fishbein", name: "Mr. Fishbein", cast: "npcMan", colors: { Top: "#8D6E63", Bottom: "#455A64", Hair: "#9E9E9E" }, limb: "Leg_R",
          why: "Fell off a ladder. Changing a light bulb.", key: "ALLERGIC: HONEY CAKE",
          hello: "Nurse! I fell off a ladder. The bulb is fine. The bulb is VERY fine.",
          ask: "My sister brought honey cake. Just a small piece?",
          opts: [{ t: "🚫 Not with that allergy", q: "well", say: "\"It's on the chart? …It IS on the chart. Fine.\"" },
                 { t: "🤷 Let me ask the doctor", q: "okay", say: "\"The doctor? He told me to walk it off. I FELL OFF A LADDER.\"" },
                 { t: "🍰 A small piece can't hurt", q: "bad", say: "He sneezes. Twice. Nurse Pessie takes the cake away." }] },
        { id: "teitelbaum", name: "Mrs. Teitelbaum", cast: "npcWoman", colors: { Top: "#AD1457", Bottom: "#4E342E", Hair: "#5D4037" }, limb: "Arm_R",
          why: "Grated a knuckle. Latkes.", key: "NEXT PILL: 6:00",
          hello: "Latkes. Forty of them. Forty-one was a knuckle.",
          ask: "Can I have another pill? It's been forever.",
          opts: [{ t: "⏰ At six. It's on the chart", q: "well", say: "\"Six. Fine. I'll watch the clock. It's very slow.\"" },
                 { t: "🧃 How about some juice?", q: "okay", say: "\"Apple? …Apple's good.\"" },
                 { t: "💊 Sure, one more", q: "bad", say: "Nurse Pessie appears from nowhere. \"SIX O'CLOCK.\"" }] },
        { id: "gold", name: "Mr. Gold", cast: "npcMan", colors: { Top: "#1565C0", Bottom: "#37474F", Hair: "#3E2723" }, limb: "Leg_R",
          why: "Tripped over the cat at a vort.", key: "BLOOD PRESSURE: DUE 4:00",
          hello: "The cat was fine. The cat is always fine.",
          ask: "Can you turn on the TV? The game's on.",
          opts: [{ t: "🩺 Blood pressure first. It's due", q: "well", say: "\"Fine, fine.\" The cuff puffs. \"Now the TV?\"" },
                 { t: "📺 Sure, here's the remote", q: "okay", say: "\"Thank you!\" The cuff waits. And waits." },
                 { t: "😴 Get some sleep instead", q: "bad", say: "He's asleep before you finish. The chart says 4:00. It's 4:07." }] },
    ],
    // the licence test's patient (Nurse Pessie watching)
    exam: "fishbein",
    lines: { wrapGood: ["Nice and snug.", "Perfect.", "Like a pro."], wrapBad: ["Too loose!", "Ow. Too tight.", "That's a bow, not a bandage."],
        well: "\"That's the best bandage I've ever had. And I've had MANY.\"", okay: "\"It'll hold. Probably.\"", bad: "\"Is it supposed to flap like that?\"" },
};

export default NURSE;
