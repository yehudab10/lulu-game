// features/careers/roles/bcba.js — 🧩🎓 THE BCBA (roadmap 69: "…and maybe a path to being a BCBA"). PURE data: the row the
// engine reads, the big exam, her cases and every line. Read roles/bt.js's header first — THE TONE RULE is the same and
// matters as much: the jokes are on the system (the eleven pages, the tiny chair, the phone tree, Denise); never on a
// child or a family; nobody is a problem to fix; a "no" is a no.
//
// The way in: the Kollege's master's (kollege/data.js › abaMs) + FIELDWORK (twelve sessions as a technician: the chart
// her sessions fill — rules.js › n.btSessions) + the big exam with Mrs. Adler. Then the work changes. A shift is ONE
// case day in the Learning Lab (`indoor: true` — ../bcbawork.js runs it), four moments:
//   plan      three things Mrs. Adler saw, on the clipboard → she writes page one: the goal the CHILD would pick
//   chair     she supervises a new technician from the very small chair: what she says afterwards
//   parent    the parent meeting: how she opens it
//   phone     the insurance company's phone tree, for the hours
// A case (= a call): who (the child: one of the technician's, by id) · saw [three things, as Mrs. Adler jots them] ·
// plan [three goals: a quality + what Mrs. Adler says]. The chair / parent / phone moments are pools every case draws from.
const O = (t, q, say) => ({ t, q, say });
const BCBA = {
    id: "bcba", name: "BCBA", icon: "🎓", color: "#5E35B1",
    home: { spot: "college", room: "kollege", hot: "super", place: "Kollege", who: "Mrs. Adler", name: "Brooklyn Kollege" },
    region: ["us"], adult: false, public: false, indoor: true,
    ways: ["exam"],
    need: { cert: "abaMs", sessions: 12 },
    quietIn: true,
    feeOnce: true,                    // (the big exam's 250 is paid ONCE: a failed sitting is retaken the next real day, no charge)
    exam: "bcbaExam",
    ranks: [
        { name: "New BCBA", title: "" },
        { name: "BCBA", title: "" },
        { name: "Senior BCBA", title: "" },
        { name: "Clinical Lead", title: "" },
        { name: "Clinical Director", title: "" },
    ],
    shift: { mins: [7, 10], calls: [1, 1] },
    pay: [[150, 190], [170, 215], [190, 240], [210, 260], [230, 280]],
    uniform: [
        { id: "bc_cardi", slot: "top", color: "#7E57C2", name: "Supervisor cardigan", icon: "🧥", line: "Purple. Pockets for a pen, a second pen, and the pen someone borrowed." },
        { id: "bc_skirt", slot: "skirt", color: "#37474F", name: "Small-chair skirt", icon: "👗", line: "Long and forgiving. It has sat on chairs built for five-year-olds." },
        { id: "bc_shoes", slot: "shoes", color: "#3E2723", name: "Sensible loafers", icon: "👞", line: "Brown. They come off at the door too. Rank changes nothing at the door." },
        { id: "bc_kit", slot: "acc", shape: "career_bcba", color: "#5E35B1", name: "Lanyard (three badges) and the good clipboard", icon: "📋", line: "Three badges, a laminated card nobody's asked to see, and the clipboard whose clip works." },
    ],
    strikes: { convicted: 2 },
    players: { look: false, light: [], heavy: [] },

    L: {
        row: "🎓 Sit the big exam",
        rowHeld: r => `🎓 My cases (${r})`,
        needCert: "That's the Master's first. Six evenings, across the hall. One of them is a group project. I'm sorry.",
        needSessions: n => `Fieldwork first: twelve sessions on your chart. You have ${n}. They add up. I counted mine on a napkin.`,
        pitchAgain: "The big exam, again. You've paid. Three questions, two right. I took it twice. I'm told the second pencil helps.",
        pitch: "The big exam. 250 💰. Three questions out of everything you've ever learned. Two right and you're one of us. Bring a pencil. Bring two.",
        convicted: d => `You were convicted ${d === 0 ? "today" : d === 1 ? "yesterday" : `${d} days ago`}. Families trust us with a lot. Two weeks.`,
        hired: "You passed. Here's your chair. It's the same size as mine. They only make the one size.",
        clockIn: "A case day: one plan, one small chair, one parent, one phone call.",
        clockOut: "That's a case day. Write it up. Then go home. The plan will still be eleven pages tomorrow.",
        promoted: r => ({
            2: "BCBA, no 'new'. I took the sticker off your badge. There was another sticker under it. I took that off too.",
            3: "Senior BCBA. You get the trainees with the most questions. That's a compliment. They asked for you.",
            4: "Clinical Lead. You run the Tuesday meeting now. It's on Thursday. It's always been on Thursday.",
            5: "Clinical Director. Your name's on the door. The door is to the supply closet. It's a good closet.",
        })[r] || "",
        fired: "I need the laminated card back. Nobody ever asked to see it. I still need it back.",
        welcome: () => "There's my colleague. Sit. Mind the knees.",
        intro: n => `A new technician's waiting, a parent's coming at four, and the insurance company is "experiencing higher than normal call volume". First: what I saw with ${n} this week. You write page one.`,
        chairIntro: (t, n) => `${t} is running a session with ${n}. First week. You're on the small chair. Just watch. That's the whole job. It's very hard.`,
        parentIntro: n => `${n}'s family is here for the meeting. They took the afternoon off for it.`,
        phoneIntro: "And now the insurance company. For the hours. I'd do it myself but I did it in March.",
        hold: ["🎵 …your call is important to us…", "🎵 …please continue to hold…", "🎵 …did you know you can find answers on our website…"],
        done: { well: "Page one's right, the technician's smiling, the family knows the plan, and you have a reference number. That's a perfect day. Frame the number.", okay: "A solid day. Next time: fewer pages, more questions. And get Denise's last name.", bad: "A long day. They're all long. You'll write a better page one tomorrow. I did, once." },
    },

    examFee: 250,
    examPass: 2,
    examName: "The big exam",
    examRounds: [
        { q: "🎓 A goal for the plan. Which one would the CHILD pick?", a: [["🙋 \"Asks for a break, and gets one\"", 1], ["🪑 \"Sits quietly for 40 minutes\"", 0], ["👀 \"Makes eye contact on command\"", 0]] },
        { q: "🎓 Your technician did something wonderful and one thing to fix. You say:", a: [["👍 The wonderful thing first, then the one thing", 1], ["📋 The one thing, then nine more", 0], ["🤐 Nothing. They'll figure it out.", 0]] },
        { q: "🎓 A mother says, \"I just want him to be happy.\" You write down:", a: [["❤️ Exactly that, and ask what happy looks like at home", 1], ["📈 \"Parent goal unclear\"", 0], ["🗓️ The next available slot", 0]] },
        { q: "🎓 The insurance company denies the hours. You:", a: [["📄 Ask for it in writing, appeal, and tell the family", 1], ["📉 Cut the plan to fit", 0], ["📞 Call and hum the hold music at them", 0]] },
        { q: "🎓 The data says the plan isn't working. You:", a: [["🔄 Change the plan. The child isn't wrong, the plan is.", 1], ["⏳ Wait six more months", 0], ["✏️ Change the data", 0]] },
        { q: "🎓 A child says no to the whole session. Your technician should:", a: [["🧸 Play. Follow their lead. Write down what they chose.", 1], ["⏰ Wait them out at the table", 0], ["📋 Read them the schedule", 0]] },
    ],
    examLines: {
        intro: "\"The big exam. Three questions. I can't help you. I'm going to look at the ceiling. The answers are not on the ceiling.\"",
        right: ["Yes.", "That's the one.", "I'd have said that. In more words."],
        wrong: ["Hm. Think about whose day it is.", "No. Gently, no.", "That's the answer from the old textbook. We retired it. Respectfully."],
        pass: "You passed. I'm not crying. It's the chair. Welcome, colleague.",
        fail: "Not today. It's a hard one. I took it twice. Tomorrow.",
    },

    // ── her cases (one a day) ──
    calls: [
        { id: "tuli", emoji: "🚂", name: "Tuli's plan", min: 1, at: "college", who: "Tuli", child: "tuli",
          saw: ["Lined up every train. Then asked ME for the red one.", "Left the table for the trampoline. Came back on his own.", "Said \"all aboard\" to the mailman."],
          plan: [O("🙋 \"Tuli asks for what he wants — a word, a point, his card — and gets it.\"", "well", "That's him. He's already doing it. The plan just says: more of that, and we listen."), O("🚂 \"Tuli names twelve kinds of train.\"", "okay", "He knows fourteen. He'd enjoy it. It's not what he needs from us."), O("🪑 \"Tuli stays at the table for twenty minutes.\"", "bad", "He left the table and came BACK. That's the skill. The table isn't a goal. It's furniture.")] },
        { id: "malky", emoji: "🎨", name: "Malky's plan", min: 1, at: "college", who: "Malky", child: "malky",
          saw: ["Painted for forty minutes. Purple.", "Tapped my arm to show me the cat. Twice.", "Named a crayon \"Gerald\"."],
          plan: [O("👀 \"Malky shows people what she made — a tap, a 'look' — and they look.\"", "well", "She tapped my arm twice. Write the goal so that everyone she taps knows to LOOK."), O("🎨 \"Malky paints with four colours.\"", "okay", "She has a colour. It's a good colour. That one's for an art teacher, not for us."), O("🖐️ \"Malky keeps her hands clean.\"", "bad", "She's a painter. The hands are the proof. Try again: what did she DO this week?")] },
        { id: "yossi", emoji: "🧱", name: "Yossi's plan", min: 1, at: "college", who: "Yossi", child: "yossi",
          saw: ["Built a tower taller than himself.", "Held his hand out when the top block was too high.", "Counted backwards from five before every crash."],
          plan: [O("🤝 \"When it's hard, Yossi asks for help — a word, a hand out — and help comes fast.\"", "well", "The hand out. He's already asking. Page one: when the hand goes out, somebody's there."), O("🔢 \"Yossi counts backwards from twenty.\"", "okay", "He'd love it. Five is plenty for a crash. Not ours to write."), O("🧱 \"Yossi builds without knocking it down.\"", "bad", "The crash is the point of the tower. Ask any five-year-old. Ask me.")] },
        { id: "shaina", emoji: "🎵", name: "Shaina's plan", min: 2, at: "college", who: "Shaina", child: "shaina",
          saw: ["Checked her schedule three times. It helped every time.", "Asked \"what's next?\" when the song changed.", "Added a fifth note, all by herself."],
          plan: [O("❓ \"When plans change, Shaina asks 'what's next?' — and someone always tells her.\"", "well", "And we tell her FIRST. Write that in. Underline it. That part's a goal for the grown-ups."), O("🎹 \"Shaina learns a second song.\"", "okay", "She will, in her own time. She just found a fifth note. Let her have it."), O("🗑️ \"Shaina manages without her schedule.\"", "bad", "I manage with a calendar, two alarms and a napkin. She keeps the schedule.")] },
    ],
    // the small chair: a new technician just finished; what she says
    chair: [
        { tech: "Mendy", did: "Mendy waited. A whole four seconds. Then he forgot the data sheet.", opts: [O("👍 \"You WAITED. That's the hard part. Now, one thing: the sheet.\"", "well", "\"I did wait!\" Mendy writes SHEET on his hand. In pen."), O("📋 Go through all eleven of your notes", "okay", "Mendy nods through eleven notes. He'll remember two. Neither is the sheet."), O("🙋 Step in and finish the session yourself", "bad", "It was a nice session. It was yours. Mendy watched from the big chair. There is no big chair.")] },
        { tech: "Shira", did: "Shira followed the child to the window and narrated the pigeons. For six minutes.", opts: [O("🐦 \"You went where she went. That's it. That's the job. Tell me about the pigeons.\"", "well", "Shira lights up. There were three pigeons. One was called Gerald. It's all in her note."), O("⏱️ \"Good. Maybe four minutes of pigeons.\"", "okay", "Shira sets a pigeon timer. That's not quite what you meant. It's sort of what you said."), O("📋 \"Pigeons aren't in the plan.\"", "bad", "They are now. The child put them there. You add a line to page one. In pencil.")] },
    ],
    // the parent meeting: how she opens it
    parent: [
        { opts: [O("❤️ \"Before I show you anything: what matters most to you?\"", "well", "\"…That he has a friend. Just one.\" You write it at the top of page one. Above everything."), O("📈 Open the graphs. All of them.", "okay", "They nod at fourteen graphs. At the end: \"So… is he happy there?\" He is. You should have led with that."), O("📜 Read the plan aloud. All eleven pages.", "bad", "By page four you can hear yourself. You stop. \"What do YOU want to know?\" It goes better from there.")] },
        { opts: [O("🪑 \"Thank you for coming. What's a good day look like at home?\"", "well", "\"When she shows me her painting before I ask.\" That's the goal. They just wrote it for you."), O("🗓️ \"Let's review the schedule.\"", "okay", "You review the schedule. It's a fine schedule. They'd taken the afternoon off to talk about their daughter."), O("🔤 Explain what DTT, NET and FCT stand for", "bad", "\"We just call it Tuesdays,\" the father says, kindly. You put the acronyms away.")] },
    ],
    // the phone tree: one menu a call
    phone: [
        { menu: "📞 \"For claims, press 1. For authorizations, press 2. For a poem, press 3.\"", opts: [O("2️⃣ Press 2. Then say \"representative\". Twice.", "well", "Denise picks up. She can help. Reference number: 4-0-7. Of course it is."), O("1️⃣ Press 1, to be safe", "okay", "Claims transfers you to authorizations. It only takes nineteen minutes."), O("3️⃣ Press 3", "bad", "It's a real poem. It's about deductibles. It's nine minutes long. Then the menu again.")] },
        { menu: "📞 \"Your wait time is: four minutes. Your wait time is: forty minutes. Your wait time is: four minutes.\"", opts: [O("🧶 Hold. Write page one while you wait.", "well", "Forty minutes. Page one's done, Denise approves the hours, and you got her last name. It's also Denise."), O("📵 Hang up and call back", "okay", "You're caller number one again. It was four minutes after all. Probably."), O("🗣️ Shout \"REPRESENTATIVE\" at the music", "bad", "\"I'm sorry, I didn't get that. Did you say: 'recent statement'?\" You did not.")] },
        { menu: "📞 \"We've approved half the hours. Is there anything else I can help you with today?\"", opts: [O("📄 \"Yes: that in writing, and how to appeal the rest.\"", "well", "A sigh, then a fax number. A FAX number. You have what you need. You'll find a fax."), O("🙏 \"No. Thank you.\"", "okay", "Half the hours. You'll appeal tomorrow. It'd have been one question today."), O("😤 Explain your master's degree", "bad", "\"I understand your frustration.\" She does, actually. She has a master's too.")] },
    ],
    radio: [],
};
// (the shape every role's call has for the engine + the rules test: an ask, picked answers with a quality, a staged cast)
for (const c of BCBA.calls) { c.ask = `A case day: ${c.name}.`; c.opts = c.plan; c.stage = { cast: "kid", idle: ["look"], lulu: { well: "nod", okay: "gab", bad: "shrug" } }; }
export default BCBA;
