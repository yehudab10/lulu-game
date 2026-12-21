// features/careers/roles/advisor.js — 🧑‍💼 THE ADVISOR to the town's (NPC) mayor (plan §6.6). PURE data.
//
// IN: CONNECTIONS only — power rung ≥ 3, OR a react favour she can call in, OR purpose's reference letter with a clerk
// rank ≥ 3 (desks.js › need.conn) — then the interview at the secretary's desk (three picked answers, no fee).
// A SHIFT = THE BRIEFING, indoors at City Hall (`indoor: true`; advisor.js runs it): the mayor (or, while he's out
// cutting a ribbon, his secretary with his notes) puts this week's decisions in front of her — which of three things he
// opens next (that IS the next ribbon cutting in her town: cityhall's RB.pick), how he answers today's protest, the
// line for his speech, how he spins the newspaper's question. Her pick is scored by the mayor's own nature (`q` per
// town: Kugelman likes it blunt, Marxdani likes "the People"). No real-world politics: every decision is a silly
// LOCAL one (ribbons, pigeons, parking, kugel). Pay inside the 500-a-day career cap.

export default {
    id: "advisor", name: "Mayor's advisor", icon: "🧑‍💼", color: "#283593",
    home: { spot: "cityhall", room: "cityhall", hot: "secretary", who: "The mayor's secretary", place: "city hall" },
    region: ["us"], adult: false, public: true,
    indoor: true, quietIn: true,
    ways: ["connections"],
    need: { warrant: false, conn: true },
    exam: "interview",
    examFee: 0,
    examPass: 2,
    examName: "The interview",
    ranks: [
        { name: "Intern", title: "" },
        { name: "Aide", title: "" },
        { name: "Senior Advisor", title: "" },
        { name: "Chief of Staff", title: "" },
        { name: "Right Hand", title: "" },
    ],
    shift: { mins: [6, 9], calls: [3, 4] },
    pay: [[100, 140], [140, 180], [170, 220], [210, 260], [230, 270]],
    uniform: [
        { id: "ad_top", slot: "top", color: "#283593", name: "City Hall blazer", icon: "🧑‍💼", line: "Navy. A tiny town seal on the pocket. The seal is a kugel. Nobody remembers why." },
        { id: "ad_skirt", slot: "skirt", color: "#1A237E", name: "Office skirt", icon: "👗", line: "Long, navy, sensible. It has seen a lot of meetings." },
        { id: "ad_folder", slot: "acc", shape: "career_advisor", color: "#C62828", name: "The red folder", icon: "📁", line: "A red folder marked BRIEFING. Inside: three ribbon ideas and a sandwich." },
    ],
    strikes: { seen: 1, convicted: 2, envelope: 3 },
    players: { look: true, light: [], heavy: [] },
    unit: "decisions",

    L: {
        greet: "Mayor's office. He's very busy. Mostly with ribbons. What do you need, dear?",
        row: "🧑‍💼 Advise the mayor",
        rowHeld: r => `🧑‍💼 The briefing (${r})`,
        pitch: "An advisor? You'd need to know people. You do? Then sit. The interview's three questions.",
        examRow: "🪑 Have the interview",
        needConn: "Advisors come recommended, dear. Know somebody first: a favour owed, a letter, or a bit of standing in town.",
        warrant: "There's a warrant on your name. The mayor can't be seen with that. Sort it out first.",
        hired: "You're the mayor's Intern! Here's the red folder. Don't spill on it. The last intern spilled on it.",
        clockIn: "",
        clockOut: "Good briefing. The mayor will do exactly what you said. Probably.",
        behind: "This week's folder. Three decisions, maybe four. He'll do what you pick.",
        early: "You close the folder. \"Next week, then.\"",
        promoted: r => ({
            2: "An Aide! You get a lanyard and a chair. The chair spins. The mayor is jealous of the chair.",
            3: "Senior Advisor. The mayor calls you by name now. The wrong name, but still.",
            4: "Chief of Staff. Your own office. It used to be the supply closet. It still is, partly.",
            5: "The mayor's Right Hand. He asks you about everything now. Everything. Even lunch.",
        })[r] || "",
        fired: "The secretary hands you a box for your things. There's one thing. It's the red folder. She takes it back.",
        welcome: (t, rk) => `${rk}! He's expecting you. He's always expecting you.`,
        ribbonAsk: (m) => `What does ${m} open next? It'll be out on the street soon.`,
        ribbonBad: "🚗 \"Open my driveway\"",
        ribbonBadSay: "\"Her driveway?\" The secretary writes it down. Then crosses it out. Then writes \"NO\".",
        holeAsk: "One road crew this week. Three potholes. Which one gets filled?",
        holeSay: (n) => `"${n}" it is. The cones go out today. The crew comes when the crew comes.`,
        holesDone: "Every pothole in town is filled. It's suspicious. Winter will bring new ones. It always does.",
        signAsk: "The welcome sign has room for one small line, on a board in the flower bed. What does it say?",
        signSay: (l) => `"${l}." He reads it out loud twice. The sign shop has it by tomorrow.`,
        ribbonSay: (w) => `\"${w}\" it is. The scissors are being polished. Look for it on your street.`,
    },

    examRounds: [
        { q: "🗂️ \"The mayor wants to cut a ribbon for a pothole. You say:\"", a: [["🎀 \"Make it a BIG ribbon\"", 1], ["🚧 \"Maybe fix the pothole?\"", 0], ["😴 Nothing. You're asleep.", 0]] },
        { q: "📰 \"Yenta Kvetchman from the Shmooze is on the phone.\"", a: [["☕ \"Put her through. And bring her rugelach.\"", 1], ["📵 Hang up", 0], ["🫣 Hide under the desk", 0]] },
        { q: "🐦 \"The pigeons are protesting the new bench.\"", a: [["🪶 \"Give the pigeons their own bench\"", 1], ["📢 Shout at the pigeons", 0], ["🥖 Feed them the mayor's lunch", 0]] },
        { q: "🎤 \"Finish the mayor's speech: 'My fellow residents…'\"", a: [["🏙️ \"…today we open something!\"", 1], ["🍕 \"…who ordered pizza?\"", 0], ["🙃 \"…I forgot the rest\"", 0]] },
        { q: "🅿️ \"Parking. Everyone wants more parking. You suggest:\"", a: [["📏 \"Paint the lines closer together\"", 1], ["🚀 \"Parking on the moon\"", 0], ["🙈 \"Ban cars\"", 0]] },
        { q: "🗓️ \"The mayor's free on Tuesday. What does he do?\"", a: [["✂️ \"A ribbon. Always a ribbon.\"", 1], ["🏖️ \"Beach day!\"", 0], ["📚 \"Read the budget\"", 0]] },
    ],
    examLines: {
        intro: "The secretary takes out a pen. \"Three questions. He reads the answers himself. Well, I read them to him.\"",
        right: ["Good.", "He'll like that.", "She underlines it twice."],
        wrong: ["Hm.", "He won't like that.", "She draws a small sad face."],
        pass: "\"You're hired. He'll see you on Monday. Every Monday. Forever.\"",
        fail: "\"Not this time. Come back tomorrow. Think like a mayor. Think ribbons.\"",
    },

    // ── the briefing: each a decision; `q` may be one per town (the mayor's taste) ──
    // ── the town's own: three potholes each (where: a town spot / a civic door + metres along her side's lane) and the welcome
    //    sign's small line (a board in its flower bed) — q by each mayor's taste (Kugelman: busy roads + plain words;
    //    Marxdani: the People) ──
    town: {
        lakewood: {
            holes: [
                { id: "r9", name: "the Route 9 crater", at: "welcome", ahead: 26, q: "well" },
                { id: "court", name: "the one outside the courthouse", civic: "court", ahead: 9, q: "okay" },
                { id: "precinct", name: "the one by the precinct", civic: "precinct", ahead: -9, q: "okay" },
            ],
            signs: [
                { line: "Home of the 40-minute carpool line", q: "well" },
                { line: "Now with 3% fewer geese", q: "okay" },
                { line: "Lulu was here", q: "bad", say: "\"LULU WAS HERE?\" He crosses it out. \"It's a SIGN, not a desk at school.\"" },
            ],
        },
        midwood: {
            holes: [
                { id: "ocean", name: "the Ocean Parkway one", at: "welcome", ahead: 30, q: "okay" },
                { id: "court", name: "the People's pothole by the courthouse", civic: "court", ahead: 9, q: "well" },
                { id: "precinct", name: "the one by the precinct", civic: "precinct", ahead: -9, q: "okay" },
            ],
            signs: [
                { line: "A town of the People (and their bagels)", q: "well" },
                { line: "Parking: still LOL", q: "okay" },
                { line: "Lulu was here", q: "bad", say: "\"LULU WAS HERE?\" He crosses it out. \"The People were here. ALL of them.\"" },
            ],
        },
    },
    calls: [
        { id: "ribbon", emoji: "✂️", name: "The next ribbon", min: 1, who: "{mayor}", kind: "ribbon",
          stage: { cast: "man", idle: ["look", "nod"], lulu: { well: "point", okay: "nod", bad: "shrug" } },
          ask: "", opts: [{ t: "(three of the town's ribbons)", q: "well", say: "" }, { t: "(her driveway)", q: "bad", say: "" }] },
        { id: "protest", emoji: "🪧", name: "Today's protest", min: 1, who: "{mayor}",
          stage: { cast: "man", idle: ["sigh", "point"], lulu: { well: "gab", okay: "nod", bad: "facepalm" } },
          ask: "There are people outside with signs. About the pigeons. The pigeons want the bench back. What do I do?",
          opts: [
            { t: "🪶 \"Give the pigeons a bench of their own\"", q: { lakewood: "well", midwood: "okay" }, say: "\"A pigeon bench! Bold.\" He goes out and announces it. The pigeons coo. Probably approval." },
            { t: "📣 \"Tell them straight: the bench stays\"", q: { lakewood: "well", midwood: "bad" }, say: "He says it straight. Kugelman loves straight. Marxdani looks like he swallowed a lemon." },
            { t: "🤝 \"Form the People's Pigeon Committee\"", q: { lakewood: "okay", midwood: "well" }, say: "\"A COMMITTEE!\" He's thrilled. It meets every Tuesday. Nobody comes. The pigeons come." },
          ] },
        { id: "speech", emoji: "🎤", name: "The speech", min: 1, who: "{mayor}",
          stage: { cast: "man", idle: ["gab", "look"], lulu: { well: "write", okay: "write", bad: "shrug" } },
          ask: "My speech for the bake sale. \"Residents! Today our town is…\" Finish it. Something MEMORABLE.",
          opts: [
            { t: "🥧 \"…exactly as good as this kugel.\"", q: { lakewood: "well", midwood: "okay" }, say: "He tries it out loud. \"…as good as this KUGEL.\" He gets a bit emotional. So does the kugel." },
            { t: "✊ \"…owned by the People. All of it. Even the kugel.\"", q: { lakewood: "bad", midwood: "well" }, say: "He reads it twice and stands taller. Kugelman would have fainted. Marxdani is glowing." },
            { t: "🙃 \"…a town. With roads.\"", q: "okay", say: "\"…a town. With roads.\" He nods slowly. \"True. Undeniable. Short.\"" },
          ] },
        // (ci/careers-world: these two pick something that then EXISTS in the town — advtown.js; opts from `town` below)
        { id: "pothole", emoji: "🕳️", name: "Which pothole", min: 1, who: "{mayor}", kind: "pothole",
          stage: { cast: "man", idle: ["look", "point"], lulu: { well: "point", okay: "nod", bad: "shrug" } },
          ask: "", opts: [{ t: "(the town's potholes)", q: "okay", say: "" }] },
        { id: "sign", emoji: "🪧", name: "The welcome sign", min: 1, who: "{mayor}", kind: "sign",
          stage: { cast: "man", idle: ["gab", "look"], lulu: { well: "write", okay: "write", bad: "shrug" } },
          ask: "", opts: [{ t: "(the sign's small line)", q: "okay", say: "" }] },
        { id: "spin", emoji: "📰", name: "The newspaper's question", min: 2, who: "{mayor}",
          stage: { cast: "man", idle: ["panic", "facepalm"], lulu: { well: "gab", okay: "nod", bad: "point" } },
          ask: "Yenta Kvetchman's asking why I cut a ribbon for a pothole. Again. What do I tell the Shmooze?",
          opts: [
            { t: "😌 \"It's a VERY special pothole\"", q: "well", say: "\"A very special pothole.\" Yenta writes it down. It's the headline. People love it." },
            { t: "🙋 \"He'll fix it. Tuesday.\"", q: "okay", say: "\"Tuesday,\" he tells her. Everyone knows which Tuesday. No one knows which Tuesday." },
            { t: "📵 \"No comment\"", q: "bad", say: "\"NO COMMENT,\" he shouts. That's the headline instead. In very big letters." },
          ] },
    ],
};
