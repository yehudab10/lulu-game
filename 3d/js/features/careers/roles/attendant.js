// features/careers/roles/attendant.js — 🕹️ THE ARCADE ATTENDANT (roadmap 70, stage 3; the arcade is features/arcade):
// Bubbe Raizy hires her at Dovid & Bubbe's. PURE data: the row the engine reads, the little test, the kids and grown-ups
// who come to the prize counter with a trouble, and every line. The shift is INDOORS (`indoor: true` —
// ../attendantshift.js runs it): she stands behind the prize counter; one at a time they walk up; she picks what to do.
// Pay is a careers pay (capped inside CAREER_DAY like every job) and small — it's an arcade.
export default {
    id: "attendant", name: "Arcade attendant", icon: "🕹️", color: "#AD1457",
    home: { spot: "arcade", room: "arcade", hot: "bubbe", place: "arcade", name: "Dovid & Bubbe's", pin: "midwood:arcade", who: "Bubbe Raizy" },
    region: ["us"], adult: false, public: true, indoor: true,
    ways: ["apply", "exam"],
    need: { warrant: false, convictedDays: 7 },
    exam: "attendant",
    ranks: [
        { name: "Ticket Runner", title: "" },
        { name: "Attendant", title: "" },
        { name: "Floor Lead", title: "" },
        { name: "Prize Counter Captain", title: "Captain" },
        { name: "Bubbe's Right Hand", title: "" },
    ],
    shift: { mins: [5, 8], calls: [3, 4] },
    pay: [[40, 60], [55, 75], [70, 95], [85, 115], [100, 135]],
    uniform: [
        { id: "at_vest", slot: "top", color: "#AD1457", name: "Dovid & Bubbe's vest-top", icon: "👚", line: "Pink, long-sleeved, a name tag that says HELLO MY NAME IS. Bubbe wrote LULU. In capitals. Firmly." },
        { id: "at_skirt", slot: "skirt", color: "#311B92", name: "Navy work skirt", icon: "👗", line: "Navy, long, with a pocket for tokens. Three pockets for tokens. Bubbe insisted." },
        { id: "at_shoes", slot: "shoes", color: "#212121", name: "Comfy black flats", icon: "👞", line: "For standing on carpet all day. The carpet glows. The shoes don't. Good." },
        { id: "at_visor", slot: "acc", shape: "career_attendant", color: "#FFE14F", name: "The ticket visor", icon: "🎀", line: "A yellow headband with a little ticket on it. Every kid in Midwood will know who to ask." },
    ],
    strikes: { seen: 1, convicted: 2 },
    players: { look: false, light: [], heavy: [] },

    L: {
        row: "🕹️ Work here (an attendant)",
        rowHeld: r => `🕹️ My shift (${r})`,
        pitch: "You want to WORK here? A little test first — 20 💰, three questions. Two right and you're a Ticket Runner. The kids will love you. The kids love everybody.",
        warrant: "There's a warrant on your name, mammele. I count tickets, not warrants. Fix that first.",
        convicted: d => `Convicted ${d === 0 ? "today" : d === 1 ? "yesterday" : `${d} days ago`}? Come back in a week. The tickets will wait. They're very patient.`,
        hired: "You're hired! Here's the visor. The prize counter is yours when Dovid takes his break. He takes a lot of breaks.",
        clockIn: "The counter's yours. Here they come.",
        clockOut: "Good shift! Go play something. On your own card. I'm watching.",
        promoted: r => ({
            2: "An Attendant! You may now say \"sorry, the claw is honest\" with authority.",
            3: "Floor Lead. You know where every ticket goes. Even the ones under the hoops.",
            4: "Captain of the Prize Counter. Dovid is threatened. Good. Keep him on his toes.",
            5: "My right hand. Forty years I counted alone. Now we count together. Don't cry. I'm not crying. YOU'RE crying.",
        })[r] || "",
        fired: "Give me the visor. And the tickets in your pocket. ALL of them. I counted.",
        welcome: t => `${t ? t + "! " : ""}There's my helper. Busy day. The bobkas are restless.`,
        behind: "Behind the counter. Smile. They can smell fear. And sprinkles.",
        next: ["Next!", "Who's next? You with the tickets.", "Step up, step up!", "Next customer! No pushing!"],
        early: "Closing up early? …Dovid does it every day. Fine.",
    },

    examFee: 20,
    examPass: 2,
    examName: "Bubbe's ticket test",
    examRounds: [
        { q: "🎟️ A kid has 40 tickets and wants the 450 rug. You:", a: [["🙂 Show him what 40 tickets gets", 1], ["🎁 Give him the rug, he's cute", 0], ["🧾 Sell him 410 tickets", 0]] },
        { q: "🦾 \"The claw is rigged!\" You say:", a: [["🎯 \"It's honest — dead center holds\"", 1], ["🤫 \"Yes. Don't tell Dovid\"", 0], ["🪛 Open it and grab one", 0]] },
        { q: "🍞 Somebody bopped the challah. You:", a: [["😌 Calm Bubbe down", 1], ["🍞 Eat the challah", 0], ["📣 Announce it on the speaker", 0]] },
    ],
    examLines: {
        intro: "\"Three questions. I've asked them for forty years. Nobody gets the challah one.\"",
        right: ["Correct!", "Yes! A natural.", "That's my answer too."],
        wrong: ["Oy. No.", "No, mammele.", "Hm. Dovid said that too."],
        pass: "You passed! Here's the visor. It's yellow. It goes with everything. It goes with nothing.",
        fail: "Not today. Come back tomorrow. Play something meanwhile — research.",
    },

    // ── the line at the prize counter ──
    calls: [
        { id: "short", emoji: "🎟️", name: "Twelve tickets short", min: 1, at: "counter", who: "{name}, 8",
          stage: { cast: "kid", idle: ["point", "sigh"], lulu: { well: "give", okay: "look", bad: "shrug" } },
          ask: "I have 438 tickets. The pixel bandana is 450. For my dog. My dog's name is Pixel. It's FATE.",
          opts: [
            { t: "🏀 Show her the hoops: 12 tickets in one go", q: "well", say: "She runs to the hoops. Forty seconds later: 31 tickets. Pixel gets his bandana. Fate." },
            { t: "🙁 \"450 is 450, sweetheart.\"", q: "okay", say: "Fair. True. She sighs the sigh of a girl twelve tickets short." },
            { t: "🎁 Slip it to her anyway", q: "bad", say: "Bubbe saw. Bubbe sees everything. \"FOUR HUNDRED AND FIFTY,\" says Bubbe." },
          ] },
        { id: "claw", emoji: "🦾", name: "\"The claw is rigged!\"", min: 1, at: "counter", who: "Mr. {name}",
          stage: { cast: "man", idle: ["point", "facepalm"], lulu: { well: "show", okay: "nod", bad: "shrug" } },
          ask: "Six tries. SIX. The claw picked up the pickle and dropped it. It's rigged. Admit it.",
          opts: [
            { t: "🎯 Show him: dead center, it holds", q: "well", say: "She lines it up over the pickle. Dead center. It holds. He goes very quiet. Then he tries again." },
            { t: "🤷 \"It's honest, sir. Promise.\"", q: "okay", say: "\"Hmph.\" He doesn't believe it. He plays again anyway." },
            { t: "🪛 Open the glass and hand him a pickle", q: "bad", say: "Dovid appears from nowhere. \"WE DO NOT OPEN THE GLASS.\" The pickle goes back." },
          ] },
        { id: "jam", emoji: "🎟️", name: "The ticket slot jammed", min: 1, at: "counter", who: "{name}, 10",
          stage: { cast: "kid", idle: ["show", "point"], lulu: { well: "reach", okay: "look", bad: "wipe" } },
          ask: "Roll-a-Latke said 300 and only gave me SIX tickets! The rest are STUCK!",
          opts: [
            { t: "🔧 Clear the slot, feed the rest out", q: "well", say: "A tug, a whirr — a long orange strip pours out. He holds it up like a fish he caught." },
            { t: "🧾 Write him an I-O-U for the tickets", q: "okay", say: "An I-O-U on a napkin. Bubbe stamps it. It's legal tender at the counter now." },
            { t: "🥾 Kick the machine", q: "bad", say: "The machine plays a sad little tune. Tickets: zero. Toe: hurting." },
          ] },
        { id: "birthday", emoji: "🎂", name: "Where's the party?", min: 1, at: "counter", who: "Mrs. {name}",
          stage: { cast: "woman", idle: ["sigh", "point"], lulu: { well: "point", okay: "nod", bad: "shrug" } },
          ask: "I booked a birthday for twelve kids. I have twenty kids. Where do I put the other eight?",
          opts: [
            { t: "🃏 Twenty Fun Cards, the party table + the hockey", q: "well", say: "Twenty cards, two tables pushed together, hockey for the big ones. The mother cries. Happy tears." },
            { t: "🪑 Squeeze them in", q: "okay", say: "Twenty kids at a table for twelve. Elbows everywhere. Nobody minds. It's cake." },
            { t: "🚪 Send eight to the lanes across the street", q: "bad", say: "Sheldon calls. Sheldon is NOT happy. Sheldon has opinions about birthday parties." },
          ] },
        { id: "swap", emoji: "🧸", name: "Can I swap it?", min: 2, at: "counter", who: "{name}, 7",
          stage: { cast: "kid", idle: ["show", "sigh"], lulu: { well: "give", okay: "nod", bad: "no" } },
          ask: "I got the pickle plush. But now I want the gumball machine. Can I swap? I licked the pickle. A little.",
          opts: [
            { t: "🍬 Explain the gumball is 1,200 — show what she can get", q: "well", say: "She keeps the pickle, plays three more games and picks the headband. Licked pickle: loved." },
            { t: "🙅 \"No swaps, sweetheart.\"", q: "okay", say: "\"No swaps.\" She hugs the pickle. The pickle is hers. That's what she wanted all along." },
            { t: "🔁 Swap it", q: "bad", say: "Bubbe takes the licked pickle back with two fingers. \"No. Swaps.\" Firmly." },
          ] },
        { id: "card", emoji: "💳", name: "The card won't beep", min: 2, at: "counter", who: "Mr. {name}",
          stage: { cast: "man", idle: ["shrug", "point"], lulu: { well: "reach", okay: "look", bad: "shrug" } },
          ask: "My Fun Card won't beep. I loaded it this morning. The machine is mocking me. It beeped at my WIFE.",
          opts: [
            { t: "🧽 Wipe the stripe, swipe it slowly", q: "well", say: "A wipe, a slow swipe — BEEP. He looks at the card. The card looks at him. Peace." },
            { t: "💳 Tell him to load a new one", q: "okay", say: "He loads a new card. The old one goes in his wallet. For sentimental reasons." },
            { t: "📞 Call Dovid", q: "bad", say: "Dovid comes, swipes it — BEEP. Looks at her. Says nothing. Says everything." },
          ] },
    ],
    radio: [],
};
