// features/careers/roles/cop.js — 👮 THE COP (plan §6.1). PURE data: the row the engine reads, the academy's questions,
// a shift's call table and every line. The engine never names a role; adding one = a file like this + roles/index.js.
//
// A call: { id, emoji, name, min (rank), at: "door" | "corner", who, ask, opts: [{ t, q: "well" | "okay" | "bad", say,
// fact? (react: [group, fact]), envelope? }], then?: a second leg (walk someone home) }. Picked lines only (no free text).
// {fam} = the family at the door ("the Katzes"), {name} = a first name.

const COP = {
    id: "cop", name: "Police officer", icon: "👮", color: "#1A237E",
    // where she clocks in: the town spot (ctx.town.spot) + the interior (interiors' id) + whose desk asks
    home: { spot: "precinct", room: "police", hot: "desk", who: "Officer Pomerantz", place: "precinct" },
    region: ["us"], adult: false, public: true,
    ways: ["apply", "exam"],
    need: { warrant: false, notorietyMax: 2, convictedDays: 7 },
    exam: "academy",
    ranks: [
        { name: "Probie", title: "Probie" },
        { name: "Officer", title: "Officer" },
        { name: "Sergeant", title: "Sgt." },
        { name: "Detective", title: "Det." },
        { name: "Lieutenant", title: "Lt." },
    ],
    shift: { mins: [6, 10], calls: [2, 4] },
    pay: [[90, 120], [120, 160], [150, 200], [180, 240], [220, 280]],
    // the uniform (clothes pieces, earned never sold: style "uniform", role "cop" — purpose reads them, plan §5.1)
    uniform: [
        { id: "cop_shirt", slot: "top", color: "#1F2A6B", name: "Precinct uniform shirt", icon: "👮", line: "Navy, pressed, a badge that's heavier than it looks." },
        { id: "cop_skirt", slot: "skirt", color: "#141B4A", name: "Uniform skirt", icon: "👗", line: "Long, navy, regulation. Pockets for a notebook and a granola bar." },
        { id: "cop_shoes", slot: "shoes", color: "#111111", name: "Duty shoes", icon: "👞", line: "Black, sensible, polished by Officer Knish, who won't stop." },
        { id: "cop_cap", slot: "acc", shape: "career_cop", color: "#1F2A6B", name: "Cap, badge and radio", icon: "👮", line: "The cap sits a little crooked. The radio says \"kssht\" on its own." },
    ],
    strikes: { seen: 1, convicted: 2, envelope: 3 },
    // her cruiser (fleet.js, stage 1b): waiting at the precinct's kerb when an Officer clocks in — the rides' cop car
    vehicle: { key: "cop", vtype: "cop", from: 2, ahead: 7, label: "🚓 TAKE YOUR CRUISER", line: "Keys, radio, coffee holder. Let's roll.",
        labelEarly: "🚓 BORROW A CRUISER (NO KEYS YET)", borrow: "📻 Pomerantz: \"PROBIE! That's Knish's cruiser! …Fine. It's going in your file.\"" },
    players: { look: true, light: ["help"], heavy: ["arrest"] },

    // ── the desk (rule 13: one labelled row among the desk's own) ──
    L: {
        row: "👮 Join the force",
        rowHeld: r => `👮 My shift (${r})`,
        pitch: "The academy's 60 💰. Three tests. Pass two and you're a Probie. Want in?",
        warrant: "You've got a warrant, sweetie. Cops don't.",
        notoriety: "Your face is on our board. Give it time.",
        convicted: d => `You were convicted ${d === 0 ? "today" : d === 1 ? "yesterday" : `${d} days ago`}. Come back in a week.`,
        hired: "Welcome to the force, Probie. Your uniform's in the closet. Don't lose the badge. Knish lost his twice.",
        clockIn: "Radio's on. The board's got your calls.",
        clockOut: "Good work out there.",
        promoted: r => ({
            2: "Officer Lulu. Your own calls now. I'll stop calling you Probie. Eventually.",
            3: "Captain Ostrow pins the stripes on your sleeve. \"Sergeant. Ma'am.\" Knish salutes. Wrong hand.",
            4: "Detective. A desk with your name on it. Also a plant. Water the plant.",
            5: "Lieutenant. Your name goes on the board by the door. The good board.",
        })[r] || "",
        fired: "Hand in the badge. Sorry, kid.",
        welcome: t => `${t}! Coffee's on me.`,
    },

    // ── the academy (exams/academy in exams.js): 3 rounds, pass 2 ──
    examFee: 60,
    examPass: 2,
    examName: "The police academy",
    // (stage 1b: PLAYED — the parking course on the municipal lot, E 8th St: academy.js. The rounds below stay for tests.)
    examPlay: "course",
    examRounds: [
        { q: "📻 The radio says \"10-4\". It means:", a: [["✅ Okay, got it", 1], ["🍩 Ten donuts, four coffees", 0], ["🕓 Lunch at 10:04", 0]] },
        { q: "📻 \"We've got a 10-50 on Avenue J.\" That's:", a: [["🚗 A car crash", 1], ["🥯 Fifty bagels missing", 0], ["🎂 Someone turned fifty", 0]] },
        { q: "🕵️ The line-up. \"A man in a beanie, carrying a kugel tray.\" Which one?", a: [["🧢 Beanie + a kugel tray", 1], ["🎩 Top hat + a briefcase", 0], ["👒 Sun hat + a goldfish", 0]] },
        { q: "📝 The report. Which sentence goes in?", a: [["\"Suspect fled east on foot.\"", 1], ["\"He ran. Rude.\"", 0], ["\"Vibes were off.\"", 0]] },
        { q: "🚦 A car rolls through the stop sign at 3 mph. You:", a: [["🎫 Pull him over, calmly", 1], ["🚁 Call the helicopter", 0], ["📸 Post it online", 0]] },
        { q: "🧒 A little boy says he's lost. First thing:", a: [["🙂 Get down to his height and ask his name", 1], ["📢 Shout \"WHOSE KID\"", 0], ["🍭 Give him the whole candy jar", 0]] },
    ],
    examLines: {
        intro: "Sergeant Brisket runs the academy. \"Three questions. Get two right. No pressure. Well, some pressure.\"",
        right: ["Correct.", "That's the one.", "Good. Knish got that wrong. Twice."],
        wrong: ["No.", "Hm. No.", "That's… a choice."],
        pass: "You passed! Badge, notebook, a granola bar. Welcome, Probie.",
        fail: "Not this time. Try again tomorrow. Study the radio codes.",
        course: "Sergeant Brisket runs the academy. \"The course is on the municipal lot, E 8th Street. Drive into the START box, park ONE bay, hit nothing. I'll be there. With a clipboard.\"",
        courseBooked: "\"Your course is booked, Probie. Municipal lot, E 8th Street. The clipboard's waiting.\"",
        coursePass: "Clean! That's a pass. Your badge is at the precinct desk.",
        courseFail: "Oof. Not this time. Try again tomorrow.",
    },

    // ── a shift's calls (stage 1: on foot in town, at the doors of real houses) ──
    calls: [
        { id: "porch", emoji: "📦", name: "A porch pirate", min: 1, at: "door", who: "Mrs. {name}",
          stage: { cast: "woman", idle: ["point", "panic", "look"], prop: "box", lulu: { well: "look", okay: "write", bad: "shrug" } },
          ask: "Someone took my package! A man in a beanie went THAT way. It was a kugel tray. A GOOD one.",
          opts: [
            { t: "🔎 Check the doorbell camera", q: "well", say: "There he is. Beanie, tray, guilty face. We'll find him by lunch.", fact: ["block", "trusted"] },
            { t: "🗒️ Write it all down", q: "okay", say: "\"Kugel tray. Good one.\" Got it. We'll be in touch." },
            { t: "📦 Tell her to order another", q: "bad", say: "\"ORDER ANOTHER?\" She's calling your captain." },
          ] },
        { id: "lockout", emoji: "🔑", name: "Locked out", min: 1, at: "door", who: "Mr. {name}",
          stage: { cast: "man", socks: true, idle: ["shrug", "sigh", "look"], prop: "keys", lulu: { well: "point", okay: "nod", bad: "reach" } },
          ask: "I locked myself out. In my socks. The wife has the key and she's at a vort until midnight.",
          opts: [
            { t: "📞 Call the locksmith on the fridge magnet… through the window", q: "well", say: "He can read it from here! A locksmith's on the way.", fact: ["block", "trusted"] },
            { t: "⏳ Wait with him", q: "okay", say: "You wait. He talks about his socks. A lot." },
            { t: "🪟 Climb in the window", q: "bad", say: "A cop. In a window. The whole block is filming." },
          ] },
        { id: "noise", emoji: "🎺", name: "Noise complaint", min: 1, at: "door", who: "The neighbour",
          stage: { cast: "man", robe: true, idle: ["facepalm", "point", "yawn"], prop: "notes", lulu: { well: "gab", okay: "take", bad: "dance" } },
          ask: "There's a band next door. A BAND. It's eleven o'clock. They've played the same song four times.",
          opts: [
            { t: "🙏 Ask them nicely to turn it down", q: "well", say: "They turn it down. They give you a piece of cake. Everybody wins.", fact: ["block", "trusted"] },
            { t: "🔌 Pull the plug", q: "okay", say: "Silence. It worked. Nobody's happy." },
            { t: "💃 Join the dancing", q: "bad", say: "You danced. For twenty minutes. The neighbour is still awake." },
          ] },
        { id: "lostkid", emoji: "🧒", name: "A lost kid", min: 1, at: "corner", who: "Mendy (5)",
          stage: { cast: "kid", idle: ["look", "cry", "look"], prop: "balloon", follow: true, lulu: { well: "lean", okay: "wave" },
                   then: { cast: "woman", idle: ["panic", "look"], react: "hug" } },
          ask: "I'm not lost. I know where I am. I just don't know where my house is.",
          opts: [
            { t: "🙂 Ask his name and his street", q: "well", say: "\"Mendy. The street with the big tree.\" That narrows it down. Kind of." },
            { t: "📢 Shout \"WHOSE KID IS THIS\"", q: "okay", say: "A neighbour knows him. \"That's Mendy! He lives over there.\"" },
          ],
          then: { who: "Mendy's mother", ask: "MENDY! Thank you, officer. He was \"exploring\". Again.", fact: ["block", "trusted"] } },
        { id: "stop", emoji: "🚗", name: "A traffic stop", min: 2, at: "corner", who: "The driver",
          stage: { cast: "man", idle: ["gab", "shrug", "look"], prop: "car", lulu: { well: "write", okay: "write" } },
          // the driver's stance (react's four), seeded per call
          stances: {
            kind: { ask: "Officer! So sorry. I was going too fast. My wife's having a baby. Well, she might. Eventually.",
                    opts: [{ t: "🗣️ A warning this time", q: "well", say: "\"Thank you! I'll slow down. For the baby.\"", fact: ["law", "generous"] },
                           { t: "🎫 Write the ticket", q: "okay", say: "\"Fair. Fair.\" He pays it on the spot." }] },
            blunt: { ask: "Yeah, I was speeding. Write it. I've got a meeting.",
                     opts: [{ t: "🎫 Write the ticket", q: "well", say: "\"Thanks.\" He means it. Weird guy.", fact: ["law", "trusted"] },
                            { t: "🗣️ A warning this time", q: "okay", say: "\"Huh. Okay.\" He drives off. Slowly. For once." }] },
            lies: { ask: "Speeding? Me? This car can't even GO that fast. It's a… a slow model.",
                    opts: [{ t: "🎫 Write the ticket", q: "well", say: "\"It's a SLOW model!\" It isn't. Ticket.", fact: ["law", "trusted"] },
                           { t: "🗣️ A warning this time", q: "okay", say: "He thinks he got away with it. He did." }] },
            donation: { ask: "Officer, I'd like to make a… donation. To the Police Kugel Fund. Here's an envelope.",
                        opts: [{ t: "🎫 Ticket. And no envelope.", q: "well", say: "\"Worth a try.\" He takes the envelope back. And the ticket.", fact: ["law", "trusted"] },
                               { t: "✉️ Take the \"donation\"", q: "okay", envelope: true, bent: true, say: "The envelope is thick. Very thick. You let him go.", fact: ["trade", "crooked"] }] },
          } },
    ],
    // the envelope (plan §6.1: corruption, inside the cap; I.A.'s sting = fired + BRIBERY)
    envelope: { caught: "Internal Affairs. That envelope was OURS. Badge on the desk, please.", charge: "BRIBERY" },
    radio: ["📻 \"All units…\" Oh. That's you.", "📻 Dispatch: \"Next call's on your board.\"", "📻 Knish: \"Can you grab me a coffee?\""],
};
// 📡 THE RADAR HOUR (stage 1b, ci/careers-world: radar.js PLAYS it): from Officer, a corner of her beat — the speed trailer
// at the kerb, three cars come down the street, she CLOCKS one. A speeder pulls over at the kerb ahead and it's the traffic
// stop's talk (the same four stances, the same envelope); a car under the limit = a wave and a "bad"; let them all go = "okay".
// 🚚 LOOKING AWAY FOR THE FAMILY (ci/careers-world, bent.js): a truck double-parked behind the herring shop's block, the
// Shpilkis nephew and an envelope. Take it (bent: data.js › BENT.cop — the risk grows with every envelope) or do the job.
COP.calls.push({ id: "truck", emoji: "🚚", name: "A truck on the corner", min: 2, at: "corner", who: "Nephew Mottel",
    stage: { cast: "man", idle: ["look", "shrug", "gab"], prop: "box", lulu: { well: "write", okay: "point", bad: "take" } },
    ask: "Officer! It's just herring. Forty crates. Ten minutes. My uncle says you're a friend of the family. Here, for the parking.",
    opts: [{ t: "🎫 Write the ticket. Move it.", q: "well", say: "\"Fine. FINE.\" He moves it. The crates rattle. Something inside them clinks.", fact: ["law", "trusted"] },
           { t: "🗣️ Ten minutes. Not eleven.", q: "okay", say: "He's gone in nine. He waves. You didn't take anything. He looks confused." },
           { t: "🙈 Take the envelope, look away", q: "okay", envelope: true, bent: true, say: "The envelope is fat. You find something very interesting across the street.", fact: ["trade", "crooked"] }] });
COP.bent = { who: "🕵️ Internal Affairs", icon: "✉️", caught: "Internal Affairs. Every envelope, every corner. We counted. Badge on the desk." };
COP.calls.push({ id: "radar", emoji: "📡", name: "The radar hour", min: 2, at: "corner", who: "The driver", play: "radar",
    stage: { cast: "man", idle: ["gab", "shrug", "look"], prop: "car", lulu: { well: "write", okay: "write" } },
    limit: 25,
    // the three cars' speeds (mph), shuffled per call: one speeder, one a hair over, one well under (Bubbe)
    cars: [{ mph: [36, 44], speeder: true }, { mph: [27, 29], hair: true }, { mph: [17, 21], bubbe: true }],
    lines: {
        hair: ["Twenty-eight in a twenty-five. He waves. You wave. Nobody's happy.", "Twenty-seven. Technically. He drives on, slowly, to make a point."],
        bubbe: ["Nineteen in a twenty-five. Bubbe waves at you. You clocked BUBBE.", "Eighteen. A minivan full of kugel. You let it go, red-faced."],
        none: ["Three cars, no ticket. The trailer blinks at nobody. Dispatch sighs.", "The speeder's long gone. Knish on the radio: \"Was that a forty?\""],
    },
    stances: COP.calls.find(c => c.id === "stop").stances });

export default COP;
