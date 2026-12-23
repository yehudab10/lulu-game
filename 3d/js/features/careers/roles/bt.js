// features/careers/roles/bt.js — 🧩 THE BEHAVIOR TECHNICIAN (roadmap 69; the owner 2026-12-14: "a new career being a
// behavior technician in ABA and maybe a path to being a BCBA"). PURE data: the row the engine reads, the competency
// check, the children she works with and every line.
//
// THE TONE RULE (it matters more than any number here): the jokes are on the SYSTEM — the acronyms, the clipboard, the
// tablet that won't sync, the tiny chair, the eleven-page plan. NEVER on a child or a family. Every child below is a
// person: a name, an age, things they love, a sense of humour. Nobody is a problem to fix. Nothing is forced on anyone:
// a child's "no" is a no, and the session BENDS (play first, their lead, try later or not at all) — in every branch of
// every session, including the ones scored "bad" (those are HER missteps with paperwork and pacing, never something done
// to a child). No restraint, no punishment, no diagnosis words, no real company or school names.
//
// The way in: the Kollege's technician certificate (kollege/data.js › abaCert) + the competency check with her
// supervisor, Mrs. Adler, who sits on a very small chair in the Kollege's hall. A shift is ONE session with one child in
// the playroom (`indoor: true` — ../session.js runs it): SIX moments are hers —
//   join   his game first (pairing)            offer  what he wants to work for (he chooses)
//   teach  the plan's one small goal: show once, then WAIT       no     he says no → okay
//   tally  the clipboard: how many times did he ask by himself (she saw them: count)   note   the session note
// A child (= a call): who · age · cast colours · loves [his things] · game (what he's doing when she walks in) · goal
// (the plan's line, in the supervisor's eleven-page voice + what it means) · the six moments' picks (text, quality, what
// he / the room does) · asks (how many independent asks the session shows: the tally's answer).
const O = (t, q, say, x) => Object.assign({ t, q, say }, x || {});
const BT = {
    id: "bt", name: "Behavior Technician", icon: "🧩", color: "#00897B",
    home: { spot: "college", room: "kollege", hot: "super", place: "Kollege", who: "Mrs. Adler", name: "Brooklyn Kollege" },
    region: ["us"], adult: false, public: false, indoor: true,
    ways: ["exam"],
    need: { cert: "abaCert" },
    exam: "btCheck",
    ranks: [
        { name: "Trainee", title: "" },
        { name: "Technician", title: "" },
        { name: "Senior Technician", title: "" },
        { name: "Lead Technician", title: "" },
        { name: "Lead Technician", title: "" },
    ],
    shift: { mins: [6, 9], calls: [1, 1] },
    pay: [[70, 90], [85, 110], [100, 130], [115, 150], [130, 170]],
    uniform: [
        { id: "bt_polo", slot: "top", color: "#26A69A", name: "Session polo", icon: "👕", line: "Teal. It has been bubbled on. It will be bubbled on again." },
        { id: "bt_skirt", slot: "skirt", color: "#37474F", name: "Floor-time skirt", icon: "👗", line: "Long, gray, and good for sitting on a rug for forty minutes." },
        { id: "bt_shoes", slot: "shoes", color: "#ECEFF1", name: "Quiet sneakers", icon: "👟", line: "White. They come off at the door. Every door." },
        { id: "bt_kit", slot: "acc", shape: "career_bt", color: "#FFB300", name: "Lanyard, clipboard and the toy bag", icon: "📋", line: "A badge with her name on it, a clipboard with a pen on a string, and a bag that rattles." },
    ],
    strikes: { convicted: 2 },
    players: { look: false, light: [], heavy: [] },

    L: {
        row: "🧩 Work as a technician",
        rowHeld: r => `🧩 My sessions (${r})`,
        greet: "Hi! Sit. Not that chair. That's mine. They're all this size.",
        needCert: "You need the certificate first. Four classes, across the hall. One of them has paddles.",
        pitch: "The competency check. 40 💰 for the paperwork. Three little scenes, you tell me what you'd do. Two right and I sign.",
        convicted: d => `You were convicted ${d === 0 ? "today" : d === 1 ? "yesterday" : `${d} days ago`}. We work in families' lives. Give it two weeks.`,
        hired: "Signed. You're a Trainee. I'm your supervisor. I'll be watching from a very small chair.",
        clockIn: "Your client's in the playroom. The plan's on the clipboard. It's eleven pages. Page one is the one that matters.",
        clockOut: "Good session. Write the note before you forget. You've already forgotten. Write it anyway.",
        promoted: r => ({
            2: "Technician. No more \"Trainee\" on your badge. I peeled the sticker off myself.",
            3: "Senior Technician. You get the good clipboard. The clip works.",
            4: "Lead Technician. The new trainees follow YOU around now. They take notes. Don't look.",
            5: "Still Lead. The next step is my job. That's a master's. Across the hall.",
        })[r] || "",
        fired: "I need the badge back. And the good clipboard.",
        welcome: () => "There you are. Your clients ask for you. One of them asked with his whole body.",
        tablet: ["The tablet says \"syncing\". It has said that since Tuesday.", "The tablet wants to update. Now. During bubbles.", "The tablet logged you out. You were holding it."],
        parent: ["Is {name} doing okay? {name}'s doing okay, right?", "{name} told the whole bus about you. The WHOLE bus.", "{name} did that at home yesterday! I didn't write it down. Should I have written it down?", "Take your time. I'll just be here. Right here."],
        sibling: ["Can I have a turn? When is it MY turn?", "I can do that. Watch. WATCH.", "{name} likes the blue one. I told you. It's the blue one."],
        super: { well: "That's the job. You followed {name}, and the plan came along.", okay: "A good session. Next time: fewer words, more waiting.", bad: "{name} had a nice time anyway. {name} usually does. Let's talk about the clipboard." },
        fieldwork: n => `Fieldwork: ${n} session${n === 1 ? "" : "s"} on the chart.`,
    },

    examFee: 40,
    examPass: 2,
    examName: "The competency check",
    examRounds: [
        { q: "🧩 He's lining up his cars when you walk in. You:", a: [["🚗 Sit down and hand him the next car", 1], ["📋 Read him the plan", 0], ["🧹 Tidy the cars away", 0]] },
        { q: "🧩 He says \"no\" and walks to the window. You:", a: [["👍 \"Okay.\" And you go see what's out the window", 1], ["🗣️ Say his name eleven times", 0], ["📋 Tell him the window isn't on the schedule", 0]] },
        { q: "🧩 He asked for the bubbles all by himself. First time ever. You:", a: [["🫧 Bubbles. Right now. Lots.", 1], ["⏰ \"After we finish\"", 0], ["📝 Stop and write a paragraph", 0]] },
        { q: "🧩 His mother offers you lunch. You:", a: [["🙂 Thank her, and ask your supervisor what's okay", 1], ["🍽️ Move in", 0], ["🙅 Run", 0]] },
        { q: "🧩 The tablet deleted your data. You:", a: [["📋 Write what you remember on paper, tell your supervisor", 1], ["🎲 Make up numbers that look nice", 0], ["🔨 Teach the tablet a lesson", 0]] },
    ],
    examLines: {
        intro: "\"Three little scenes. There's no trick. If you'd be kind and you'd write it down, you'll pass.\"",
        right: ["Yes. That.", "Exactly that.", "Good. I'm writing \"good\"."],
        wrong: ["Mm. Try the kind one next time.", "No. Think about who's having the day.", "That's a no. A gentle no."],
        pass: "You pass. Here's your badge. The photo is of someone else. We'll fix it.",
        fail: "Not yet. Come back tomorrow. I'll be here. On this chair.",
    },

    // ── her clients (one a session) ──
    calls: [
        { id: "tuli", emoji: "🚂", name: "Tuli", min: 1, at: "college", who: "Tuli", age: 5,
          stage: { cast: "kid", colors: { Top: "#E65100", Bottom: "#263238", Hair: "#3E2723" }, idle: ["look"], lulu: { well: "clap", okay: "nod", bad: "shrug" } },
          loves: ["trains", "the trampoline", "saying \"all aboard\""], game: "trains", asks: 4,
          hello: "Tuli has every train in a line. The line goes under the table and comes out the other side.",
          goal: ["\"Client will mand for preferred items across 3 exemplars with 80% independence.\"", "Page one, in pencil: he asks for what he wants. With words, a point, or his picture card."],
          ask: "A session with Tuli.",
          join: [O("🚂 Sit down. Be the tunnel.", "well", "\"ALL ABOARD.\" You are a tunnel now. It's a promotion."), O("🪑 Watch from the small chair", "okay", "He looks over. He drives one train a little closer to you. Just one."), O("📋 \"Okay Tuli, time to work!\"", "bad", "He keeps driving. Fair. You sit down by the track instead, and wait to be invited.")],
          offer: [O("🫧🎈 Hold up two things. Let him pick.", "well", "He points at the bubbles so hard he falls over. Bubbles it is.", { pick: "bubbles" }), O("🫧 Bubbles. Everybody likes bubbles.", "okay", "He does like bubbles. He'd have picked them. He'd have liked to pick.", { pick: "bubbles" }), O("⭐ A sticker chart", "bad", "He puts the sticker on a train. The train is pleased. Bubbles, then.", { pick: "bubbles" })],
          teach: [O("☝️ Show him once. Then wait.", "well", "You wait. It's a long four seconds. \"…Bubbles?\" ALL BY HIMSELF."), O("🔁 Show him five times, fast", "okay", "He watches you say \"bubbles\" five times. He's impressed. He says \"choo\"."), O("📣 Say it louder", "bad", "It wasn't a volume problem. He hands you a train to cheer you up.")],
          no: [O("👍 \"Okay! Trampoline first.\"", "well", "He bounces. You count out loud. At ten he gets off and brings YOU the bubbles."), O("⏰ \"One more, then trampoline?\"", "okay", "He thinks about it. \"…Tramp'line.\" Trampoline."), O("📋 Point at the schedule", "bad", "He's already bouncing. The schedule says \"table\". You both look at it. Then you count his bounces.")],
          note: [O("🙂 \"Asked for bubbles 4 times on his own. Loved being the conductor.\"", "well", "Short. True. Kind. Mrs. Adler reads it twice."), O("📝 Three pages, with footnotes", "okay", "\"It's good. It's long. Who is footnote 6 for?\""), O("🤷 \"Fine.\"", "bad", "\"Fine?\" He said BUBBLES. Write that he said bubbles.")] },
        { id: "malky", emoji: "🎨", name: "Malky", min: 1, at: "college", who: "Malky", age: 6,
          stage: { cast: "kid", colors: { Top: "#AD1457", Bottom: "#4A148C", Hair: "#5D4037" }, idle: ["look"], lulu: { well: "clap", okay: "nod", bad: "shrug" } },
          loves: ["painting", "purple", "naming every crayon"], game: "paint", asks: 3,
          hello: "Malky is painting. The paper is purple. Her hands are purple. One of your shoes is about to be purple.",
          goal: ["\"Client will initiate joint attention bids toward a communication partner in 4 of 5 opportunities.\"", "Page one, in pencil: she shows you things. \"Look!\" counts. A tap on your arm counts."],
          ask: "A session with Malky.",
          join: [O("🎨 Pick up a brush. Paint next to her.", "well", "She looks at your painting. She fixes it. It needed purple."), O("🪑 Watch from the small chair", "okay", "She holds the painting up toward you without looking. That's a start."), O("📋 \"Let's put the paints away for now\"", "bad", "The paints stay. Of course they stay. You get a brush and ask for some purple.")],
          offer: [O("🖍️🫧 Hold up two things. Let her pick.", "well", "The sparkly crayons. Not close. She takes all of them.", { pick: "crayons" }), O("🖍️ The sparkly crayons", "okay", "Right guess. She'd have liked to be asked.", { pick: "crayons" }), O("🧮 The counting bears", "bad", "She paints a bear purple. Then she finds the sparkly crayons herself.", { pick: "crayons" })],
          teach: [O("☝️ Admire your own painting. Then wait.", "well", "A tap on your arm. \"Look.\" She's holding up a purple cat. LOOK AT THAT CAT."), O("🔁 \"Show me! Show me! Show me!\"", "okay", "She shows you, so you'll stop. It's still a very good cat."), O("📣 \"Malky. Malky. Malky.\"", "bad", "She knows her name. She's busy. You wait, and paint a small dog.")],
          no: [O("👍 \"Okay. No table. Floor?\"", "well", "Floor. The paper's bigger down there anyway. She shows you three more things."), O("⏰ \"Two more minutes at the table?\"", "okay", "She holds up one finger. One minute. Deal."), O("📋 \"The plan says table\"", "bad", "The plan is on the floor now. She's painting on it. Page nine. Good choice.")],
          note: [O("🙂 \"Showed me her painting 3 times, once with a tap. The cat was purple.\"", "well", "Mrs. Adler smiles at \"the cat was purple\"."), O("📝 A full art review", "okay", "\"'Bold use of violet.' I agree. It's not what the note is for.\""), O("🤷 \"Painted.\"", "bad", "\"She TAPPED YOUR ARM. Lead with that.\"")] },
        { id: "dovi", emoji: "🦖", name: "Dovi", min: 1, at: "college", who: "Dovi", age: 4,
          stage: { cast: "kid", colors: { Top: "#2E7D32", Bottom: "#3E2723", Hair: "#D7B98E" }, idle: ["look"], lulu: { well: "clap", okay: "nod", bad: "shrug" } },
          loves: ["dinosaurs", "roaring", "the letter D"], game: "dinos", asks: 5,
          hello: "Dovi is a dinosaur today. He has been a dinosaur since breakfast. He roars at the door, politely.",
          goal: ["\"Client will engage in reciprocal turn-taking for 3 consecutive exchanges.\"", "Page one, in pencil: my turn, your turn. Three times round. Roaring counts as a turn."],
          ask: "A session with Dovi.",
          join: [O("🦖 Roar back. Smaller.", "well", "He stops. He stares. He roars again, to check. You roar. You're in."), O("🪑 Watch from the small chair", "okay", "He stomps past your chair twice. The second time, slower."), O("📋 \"Dovi, no roaring at the table.\"", "bad", "There is no table. There's a dinosaur, and he's being very polite. You get down on the rug and ask what kind he is.")],
          offer: [O("🦕🫧 Hold up two things. Let him pick.", "well", "The big green dinosaur. He names it Dovi. Naturally.", { pick: "dino" }), O("🦕 The big green dinosaur", "okay", "Correct. He takes it and checks its teeth.", { pick: "dino" }), O("🧩 A puzzle of a farm", "bad", "He puts a dinosaur on the farm. The cow is fine. The dinosaur is in charge now.", { pick: "dino" })],
          teach: [O("☝️ Stomp your dinosaur once. Then hold it out.", "well", "He stomps his. He looks at you. YOUR turn. Three times round!"), O("🔁 \"My turn! Your turn! My turn!\"", "okay", "It's a lot of narrating. He takes his turns anyway."), O("📣 Take both dinosaurs to show him", "bad", "He waits for his dinosaur back, very patiently. You give it back. Start again: his turn first.")],
          no: [O("👍 \"Okay. Dinosaurs are done.\"", "well", "He lies on the rug. You lie on the rug. After a minute he roars at the ceiling. So do you. A turn!"), O("⏰ \"One more turn?\"", "okay", "\"…One.\" He takes it. Then he lies on the rug. A deal's a deal."), O("📋 \"We have six more minutes of turns\"", "bad", "He's on the rug. So the six minutes are rug minutes. You lie down too.")],
          note: [O("🙂 \"Took turns 5 times with the dinosaurs. Roared to ask for more.\"", "well", "\"'Roared to ask for more.' That's data. I love it.\""), O("📝 The complete history of the dinosaurs", "okay", "\"The Cretaceous part is strong. Trim it.\""), O("🤷 \"Roaring.\"", "bad", "\"Roaring AT you or WITH you? It matters. Write which.\"")] },
        { id: "shaina", emoji: "🎵", name: "Shaina", min: 2, at: "college", who: "Shaina", age: 7,
          stage: { cast: "kid", colors: { Top: "#FDD835", Bottom: "#1565C0", Hair: "#212121" }, idle: ["look"], lulu: { well: "clap", okay: "nod", bad: "shrug" } },
          loves: ["songs", "the xylophone", "knowing what comes next"], game: "music", asks: 4,
          hello: "Shaina is playing the same four notes on the xylophone. They're good notes. She has a schedule in her pocket and she's checked it twice.",
          goal: ["\"Client will tolerate unexpected changes to routine with a coping response in 3 of 4 trials.\"", "Page one, in pencil: when the plan changes, she has a way to be okay. She can ask \"what's next?\" Tell her. Always tell her."],
          ask: "A session with Shaina.",
          join: [O("🎵 Play her four notes back", "well", "She stops. She plays them again. You play them again. It's a band."), O("🪑 Watch from the small chair", "okay", "She plays them a little louder, in your direction."), O("📋 \"New song today!\"", "bad", "She checks her schedule. It doesn't say new song. You're right, it doesn't. Her song first.")],
          offer: [O("🎤🫧 Hold up two things. Let her pick.", "well", "The microphone. She already knew. She'd picked it before you got here.", { pick: "mic" }), O("🎤 The microphone", "okay", "Yes. She takes it and announces herself.", { pick: "mic" }), O("🎁 \"It's a surprise!\"", "bad", "She doesn't love surprises. You tell her what it is. It's the microphone. Now she's happy.", { pick: "mic" })],
          teach: [O("☝️ \"Next is… hmm.\" Then wait.", "well", "\"What's next?\" she asks. You tell her: the microphone song. She nods. It's on the schedule now."), O("🔁 Tell her the whole afternoon, twice", "okay", "She has it. She had it the first time. She writes it down anyway."), O("📣 Change it and say nothing", "bad", "She notices at once. You stop and tell her what changed and why. She thinks. \"Okay. Tell me FIRST.\" Fair.")],
          no: [O("👍 \"Okay. Not the new song.\"", "well", "The four notes again. Then, on her own, a fifth one. She looks at you. A fifth note!"), O("⏰ \"New song after this one?\"", "okay", "She writes it on the schedule herself. Now it's official."), O("📋 \"The plan says a new song\"", "bad", "Her plan says four notes. Her plan is laminated. You go with hers.")],
          note: [O("🙂 \"Asked 'what's next?' 4 times and was fine each time. Added a fifth note herself.\"", "well", "\"A fifth note. I'm putting that in the report. Page one.\""), O("📝 The full set list, with timings", "okay", "\"Thorough. Did she have a nice time? Say that too.\""), O("🤷 \"Music.\"", "bad", "\"She asked what's next FOUR TIMES. That's the whole goal. Write it.\"")] },
        { id: "yossi", emoji: "🧱", name: "Yossi", min: 2, at: "college", who: "Yossi", age: 5,
          stage: { cast: "kid", colors: { Top: "#1976D2", Bottom: "#37474F", Hair: "#8D6E63" }, idle: ["look"], lulu: { well: "clap", okay: "nod", bad: "shrug" } },
          loves: ["blocks", "knocking the tower down", "counting backwards"], game: "blocks", asks: 3,
          hello: "Yossi has built a tower as tall as he is. He's looking at it the way you look at a tower you're about to knock down.",
          goal: ["\"Client will request assistance using a functional communication response in 4 of 5 opportunities.\"", "Page one, in pencil: when it's hard, he asks for help. \"Help\", a hand out, his card. Then you help. Right away."],
          ask: "A session with Yossi.",
          join: [O("🧱 Count down with him. Three, two…", "well", "CRASH. He laughs so hard he hiccups. \"Again.\" You're hired."), O("🪑 Watch from the small chair", "okay", "The tower falls toward your chair. That was aimed. That was an invitation."), O("📋 \"Let's not knock it down\"", "bad", "It's his tower. Down it goes. You help him pick up the blocks and ask to build the next one together.")],
          offer: [O("🧱🫧 Hold up two things. Let him pick.", "well", "The big foam blocks. Taller towers. Louder crashes. Obviously.", { pick: "blocks" }), O("🧱 The big foam blocks", "okay", "Good guess. He hugs one.", { pick: "blocks" }), O("📚 A quiet book", "bad", "He builds a tower on the book. The book is a base now. Foam blocks, then.", { pick: "blocks" })],
          teach: [O("☝️ Keep building with him. When it's taller than his arms, wait.", "well", "The tower passes his head. He stretches. He looks at you. A hand out: \"Help.\" You help so fast you nearly knock it over."), O("🔁 \"Say help! Say help!\"", "okay", "He says it, to make the block appear. It works. It's a bit of a quiz."), O("📣 Put the top one on for him before he tries", "bad", "The tower's done and nobody needed anybody. He knocks it down, delighted. Next tower, you'll wait.")],
          no: [O("👍 \"Okay. No more tower.\"", "well", "He lies in the blocks. You hand him one. He hands it back. A new game: it's called Block."), O("⏰ \"One more block?\"", "okay", "\"…One.\" He places it very carefully. Then knocks everything down. One more block was one more block."), O("📋 \"We need two more tries\"", "bad", "He's done. The tries can be tomorrow's. You count down the last crash together instead.")],
          note: [O("🙂 \"Asked for help 3 times, once with his hand out. Tower: taller than him.\"", "well", "\"'Taller than him.' Good. Parents like to read that part.\""), O("📝 An engineering report on the tower", "okay", "\"Load-bearing foam. Fine. And the asking?\""), O("🤷 \"Blocks fell.\"", "bad", "\"They always fall. Did he ask for HELP? He did? WRITE THAT.\"")] },
    ],
    radio: [],
};
// (the shape every role's call has for the engine + the rules test: picked answers with a quality — a session's are its note)
for (const c of BT.calls) c.opts = c.note;
export default BT;
