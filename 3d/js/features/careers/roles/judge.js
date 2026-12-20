// features/careers/roles/judge.js — 👩‍⚖️ THE JUDGE OF NIGHT COURT (plan §6.3): the courthouses, after hours. PURE data: the
// row the engine reads, the bench test, her small claims and every line. As built: NPC small claims ONLY (two of the
// game's own people, a pie, a leaf blower, a parking chair) — nothing here hears, fines or rules on another PLAYER
// (that is the plan's stage 5, behind Player law). A shift is one sitting of THREE claims (`indoor: true` —
// ../nightcourt.js runs it on features/places' own courtroom scene, dressed for the night): she is ON THE BENCH in her
// robe, the two sides walk in to their tables, the bailiff dozes by the wall. For each claim two moments are hers before
// the ruling — a question to each side (a sharp one gets the fact out) — and then THE RULING: fair, too hard, or silly.
// A claim (= a call): name · claim (the bailiff reads it) · p / d { who, cast, colors, says: [their side] } · askP / askD
// (her question: three picks, each with a quality + what they answer) · rule (three rulings: a quality, who it's `for`
// — "p" | "d" | "both" | "none" — and the line someone says after the gavel, `by` "p" | "d" | "bailiff").
const O = (t, q, say, x) => Object.assign({ t, q, say }, x || {});
const JUDGE = {
    id: "judge", name: "Judge", icon: "👩‍⚖️", color: "#4A148C",
    home: { spot: "court", room: "courthouse", hot: "clerk", place: "courthouse", who: "The Clerk" },
    region: ["us"], adult: false, public: true, indoor: true,
    ways: ["exam"],
    // the way in (plan §6.3): a Name Partner's standing at the bar (now or before), ten cases won, a clean fortnight, and
    // the Mayor's office nominates her once she's A Macher (power rung 3). With the Kollege's Night Law degree a
    // Partner (rank 3) may sit the test (the coordinator's ruling, 2026-12-14); everything else is the same.
    need: { convictedDays: 14, lawyerRank: 4, lawyerRankWith: { cert: "nightLaw", rank: 3 }, wins: 10, rung: 3 },
    exam: "bench",
    ranks: [
        { name: "Magistrate", title: "" },
        { name: "Judge", title: "Judge" },
        { name: "Senior Judge", title: "Judge" },
        { name: "Presiding Judge", title: "Judge" },
        { name: "Chief Judge of Night Court", title: "Chief Judge" },
    ],
    shift: { mins: [8, 12], calls: [3, 3] },
    pay: [[110, 140], [140, 180], [170, 220], [200, 260], [200, 260]],
    uniform: [
        { id: "jd_robe", slot: "top", color: "#17171C", name: "Night Court robe", icon: "🥋", line: "Black. Roomy. There's a sandwich pocket. Every robe has one. Nobody talks about it." },
        { id: "jd_skirt", slot: "skirt", color: "#17171C", name: "Robe, the rest of it", icon: "👗", line: "It goes all the way down. That's the point of a robe." },
        { id: "jd_shoes", slot: "shoes", color: "#15161C", name: "Bench shoes", icon: "👞", line: "Nobody sees them behind the bench. They're slippers. Don't tell." },
        { id: "jd_jabot", slot: "acc", shape: "career_judge", color: "#FFFFFF", name: "White jabot and reading glasses", icon: "👓", line: "The lace at the collar. The glasses on a chain. You look over them. That's the whole job." },
    ],
    strikes: { convicted: 2 },
    players: { look: false, light: [], heavy: [] },

    L: {
        row: "👩‍⚖️ Sit in Night Court",
        rowHeld: r => `👩‍⚖️ Night Court (${r})`,
        pitch: "The bench test. 200 💰. Three small claims on paper. Rule fairly on two and Night Court is yours.",
        convicted: d => `You were convicted ${d === 0 ? "today" : d === 1 ? "yesterday" : `${d} days ago`}. A judge can't have that. Two weeks.`,
        needLawyer: "Night Court takes its judges from the bar. Make Name Partner. Or Partner, with the Kollege's Night Law degree.",
        needWins: n => `The bench wants ten cases won. You have ${n}.`,
        needRung: "Nobody's put your name forward. The Mayor's office nominates people the town knows. Be A Macher first.",
        hired: "The Mayor's office sent your name over. Magistrate. Night Court sits after dark. Bring a sweater.",
        unit: "claims",
        clockIn: "Night Court is in session. Three on the docket.",
        clockOut: "Adjourned.",      // (short: the pay toast fits an upright phone)
        promoted: r => ({
            2: "Judge. They put your name on the door. In chalk. It's a start.",
            3: "Senior Judge. The bailiff brings YOU the coffee now.",
            4: "Presiding Judge. You pick which claim goes first. Everyone picks the short one.",
            5: "Chief Judge of Night Court. Your portrait goes up in the hall. You look stern. You practised.",
        })[r] || "",
        fired: "The bench would like its robe back.",
        welcome: t => `${/ /.test(t || "") ? t : "Your Honor"}. The docket's waiting. So is the bailiff. He's asleep.`,      // (a Magistrate has no title yet: "Your Honor")
        caption: "the evening docket",
        call: n => ["First on the docket", "Next", "Last one, Your Honor"][n] || "Next",
        wake: ["Hm? I'm up. I was resting my eyes.", "Wha— all rise. Sit. Whichever.", "I heard everything. Mostly."],
        order: "SO ORDERED!",
        adjourn: "That's the docket. Night Court is adjourned. All rise. Then go home.",
        both: ["Fair's fair.", "…I can live with that.", "That's what my wife said you'd say."],
    },

    examFee: 200,
    examPass: 2,
    examName: "The bench test",
    examRounds: [
        { q: "👩‍⚖️ He sold her a toaster. It toasts one side. She wants $900.", a: [["🍞 He gives her $20 back, the price of the toaster", 1], ["💰 $900. Toast matters.", 0], ["🔥 The toaster goes to jail", 0]] },
        { q: "👩‍⚖️ Both of them are shouting. You:", a: [["🔨 Tap the gavel once. \"One at a time.\"", 1], ["📣 Shout louder", 0], ["🚪 Leave", 0]] },
        { q: "👩‍⚖️ The plaintiff is your cousin's dentist. You:", a: [["🙋 Say so, out loud, before anything else", 1], ["🤫 Say nothing. Free cleanings.", 0], ["🦷 Ask about a filling", 0]] },
        { q: "👩‍⚖️ He admits he broke the window. It cost $80 to fix. You order:", a: [["🪟 $80, for the window", 1], ["🏠 A new house", 0], ["🤷 Nothing. Windows break.", 0]] },
        { q: "👩‍⚖️ Nobody brought a receipt, a photo or a witness. You:", a: [["📋 Ask each one what happened, and listen", 1], ["🪙 Flip a coin", 0], ["🎲 Best of three", 0]] },
    ],
    examLines: {
        intro: "\"The bench test. Three small claims. You rule. I mark. Don't bang anything.\"",
        right: ["That's fair.", "Yes. That's the band.", "A judge would say that."],
        wrong: ["That's not a ruling. That's a mood.", "No.", "The appeals court just sneezed."],
        pass: "You'll do. The robe's in the closet. It fits everyone. It fits no one.",
        fail: "Not this time. The bench is patient. Tomorrow.",
    },

    // ── the docket: small claims (three a sitting) ──
    calls: [
        { id: "pie", emoji: "🍕", name: "Fruchter v. Slice of Sinai", min: 1, at: "court", who: "Mrs. Fruchter",
          claim: "Fruchter versus Slice of Sinai. The pie was cold. She wants eighteen dollars and an apology.",
          p: { who: "Mrs. Fruchter", cast: "woman", colors: { Top: "#8E24AA", Bottom: "#4E342E", Hair: "#BDBDBD" }, says: ["A whole pie, Your Honor. Cold. In the MIDDLE."] },
          d: { who: "The pizza man", cast: "man", colors: { Top: "#C62828", Bottom: "#FAFAFA", Hair: "#212121" }, says: ["It left my oven at five hundred degrees, Your Honor. I have a thermometer. I have two."] },
          askP: [O("🕐 \"When did you open the box?\"", "well", "\"…After my programme. An hour. A short hour.\""), O("🍕 \"What was on it?\"", "okay", "\"Mushrooms. That's not the point. Half mushrooms.\""), O("😋 \"Was it good, though?\"", "bad", "\"I ate six slices. To be sure.\"")],
          askD: [O("🛵 \"How long was it on the bike?\"", "well", "\"Four minutes. Yanky rides fast. Too fast. Ask the other courtroom.\""), O("🔥 \"How hot is your oven?\"", "okay", "\"I said. Five hundred. I have two thermometers.\""), O("🍍 \"Do you do pineapple?\"", "bad", "\"Your Honor. Please.\"")],
          rule: [O("🤝 A fresh slice for her. No apology owed.", "well", "A slice. A HOT slice. …Fine. He makes a good slice.", { for: "both", by: "p" }), O("💸 He pays $18 and says sorry twice.", "okay", "Sorry. Sorry. That's twice. For a pie she ATE.", { for: "p", by: "d" }), O("🧊 The pie is guilty. Lock up the pie.", "bad", "Your Honor… there's no pie. She ate the pie.", { for: "none", by: "bailiff" })] },
        { id: "blower", months: [10, 11, 12], emoji: "🍂", name: "Blau v. Pincus", min: 1, at: "court", who: "Mrs. Blau",
          claim: "Blau versus Pincus. A leaf blower. Six in the morning. Every day since the leaves fell.",
          p: { who: "Mrs. Blau", cast: "woman", colors: { Top: "#2E7D32", Bottom: "#263238", Hair: "#4E342E" }, says: ["Six o'clock, Your Honor. The birds aren't up. The BIRDS."] },
          d: { who: "Mr. Pincus", cast: "man", colors: { Top: "#6D4C41", Bottom: "#37474F", Hair: "#9E9E9E" }, says: ["Leaves don't wait, Your Honor. They fall when they fall."] },
          askP: [O("🍂 \"Whose leaves are they?\"", "well", "\"…From my tree. They blow onto his side. That's wind. That's not me.\""), O("⏰ \"What time do YOU get up?\"", "okay", "\"Six. Now. Thanks to him.\""), O("🐦 \"Which birds?\"", "bad", "\"All of them, Your Honor.\"")],
          askD: [O("🕘 \"Could you do it at nine?\"", "well", "\"…At nine I have coffee. But I could. After coffee.\""), O("🔊 \"How loud is it?\"", "okay", "\"It has two settings. Loud, and off.\""), O("💨 \"Can I try it?\"", "bad", "\"It's in the car. I'll get it.\" \"He will NOT.\"")],
          rule: [O("🤝 He blows at nine. She rakes her own tree.", "well", "Nine. And she rakes. …I'll lend her the rake.", { for: "both", by: "d" }), O("🚫 The leaf blower is banned. For ever.", "okay", "For EVER? It was a gift. From my brother.", { for: "p", by: "d" }), O("🌳 Cut down the tree.", "bad", "Your Honor, the tree isn't on the docket.", { for: "none", by: "bailiff" })] },
        { id: "chair", months: [12, 1, 2], emoji: "🪑", name: "Katz v. The Neighbour", min: 1, at: "court", who: "Mrs. Katz",
          claim: "Katz versus the neighbour. A chair, saving a parking spot. He moved it. Now a leg is loose.",
          p: { who: "Mrs. Katz", cast: "woman", colors: { Top: "#EF6C00", Bottom: "#5D4037", Hair: "#D7CCC8" }, says: ["That chair was my mother's, Your Honor. It had four good legs. He THREW it."] },
          d: { who: "The neighbour", cast: "man", colors: { Top: "#C62828", Bottom: "#37474F", Hair: "#8D6E63" }, says: ["I placed it, Your Honor. On the sidewalk. Gently. It fell over by itself."] },
          askP: [O("🦵 \"Was the leg loose before?\"", "well", "\"…A little. It wobbled. With character.\""), O("🚗 \"Do you have a car?\"", "okay", "\"I'm getting one. That's why I need the spot.\""), O("🪑 \"Is the chair here tonight?\"", "bad", "The bailiff carries it in. It sits very well.")],
          askD: [O("❄️ \"Who shovelled the spot?\"", "well", "\"…She did. I watched. From the window. It looked hard.\""), O("📏 \"How far did you move it?\"", "okay", "\"A chair's length. Maybe two chairs.\""), O("🅿️ \"Where do YOU park?\"", "bad", "\"Now? Queens.\"")],
          rule: [O("🤝 He glues the leg. The spot is hers till the thaw.", "well", "Glue I have. And the good clamps. Tomorrow, Mrs. Katz.", { for: "both", by: "d" }), O("💸 He buys her a new dining set.", "okay", "A SET? Six chairs? For one leg?", { for: "p", by: "d" }), O("🪑 The chair gets the spot. In its own name.", "bad", "I'll… write the chair a permit, Your Honor.", { for: "none", by: "bailiff" })] },
        { id: "lane9", emoji: "🎳", name: "Sheldon v. The Bowler in Lane 8", min: 1, at: "court", who: "Sheldon",
          claim: "Sheldon versus the bowler in lane eight. His ball went into lane nine. A strike is in dispute.",
          p: { who: "Sheldon", cast: "man", colors: { Top: "#00838F", Bottom: "#212121", Hair: "#5D4037" }, says: ["I had nine down, Your Honor. HIS ball took the tenth. That's not my strike. That's his."] },
          d: { who: "The bowler", cast: "man", colors: { Top: "#F9A825", Bottom: "#1A237E", Hair: "#212121" }, says: ["I slipped, Your Honor. They'd just waxed. I'm lucky to be alive."] },
          askP: [O("🎳 \"Was the tenth pin wobbling?\"", "well", "\"…It was thinking about it. It was leaning.\""), O("🏆 \"What was your score?\"", "okay", "\"Ninety-one. It would've been a hundred and one.\""), O("👟 \"Are those rental shoes?\"", "bad", "\"They're MINE. I own bowling shoes, Your Honor.\"")],
          askD: [O("🧴 \"Who waxed the lane?\"", "well", "\"The alley did. There was a sign. I didn't read the sign.\""), O("🤕 \"Were you hurt?\"", "okay", "\"My pride, Your Honor.\""), O("🎯 \"Could you do it again?\"", "bad", "\"I've been trying all week.\"")],
          rule: [O("🤝 The frame is bowled again. He buys the nachos.", "well", "Again? With everybody watching? …Good. I've been practising.", { for: "both", by: "p" }), O("🏅 The strike is Sheldon's. And the trophy.", "okay", "There IS no trophy. It's a Tuesday league.", { for: "p", by: "d" }), O("🎳 Both balls are confiscated.", "bad", "Where do I put them, Your Honor? They're heavy.", { for: "none", by: "bailiff" })] },
        { id: "hedge", emoji: "🌿", name: "Raizy v. The Boy Next Door", min: 1, at: "court", who: "Bubbe Raizy",
          claim: "Raizy versus the boy next door. One hedge. Trimmed into the shape of a duck. She asked for flat.",
          p: { who: "Bubbe Raizy", cast: "woman", colors: { Top: "#8E6BA8", Bottom: "#5D4037", Hair: "#EEEEEE" }, says: ["I paid ten dollars for FLAT, Your Honor. I have a duck. People stop. They point."] },
          d: { who: "Yanky", cast: "kid", colors: { Top: "#FBC02D", Shirt: "#FBC02D", Bottom: "#1A237E", Hair: "#5D4037" }, says: ["It started flat, Your Honor. Then it wanted to be a duck. I just helped."] },
          askP: [O("🦆 \"Is it a good duck?\"", "well", "\"…It's a very good duck. That's not the POINT. It has a beak.\""), O("💵 \"Did you pay him?\"", "okay", "\"Ten dollars. And a cookie. The cookie I regret.\""), O("🌿 \"What IS flat?\"", "bad", "\"Flat, Your Honor. Like a table. Like this conversation.\"")],
          askD: [O("✂️ \"Can a duck become flat again?\"", "well", "\"In spring. It grows out. I'd fix it for free. I'd be sad, but I'd fix it.\""), O("🎨 \"Do you do other animals?\"", "okay", "\"A swan. One time. It was mostly neck.\""), O("🦆 \"Quack?\"", "bad", "\"…Quack, Your Honor.\"")],
          rule: [O("🤝 The duck stays till spring. Then flat, for free.", "well", "Till spring. …The grandchildren like it. Don't tell him.", { for: "both", by: "p" }), O("💸 He gives the ten dollars back. And the cookie.", "okay", "I ATE the cookie, Your Honor.", { for: "p", by: "d" }), O("🦆 The hedge is declared a duck. Legally.", "bad", "I'll need a form for that, Your Honor. There's no form.", { for: "none", by: "bailiff" })] },
        { id: "umbrella", emoji: "☂️", name: "Shimmy v. The Mailman", min: 1, at: "court", who: "Shimmy",
          claim: "Shimmy versus the mailman. One umbrella, lent in the rain. Nine months ago.",
          p: { who: "Shimmy", cast: "man", colors: { Top: "#00838F", Bottom: "#212121", Hair: "#212121" }, says: ["A black umbrella, Your Honor. Wooden handle. I LENT it. Lent means back."] },
          d: { who: "The mailman", cast: "man", colors: { Top: "#1565C0", Bottom: "#263238", Hair: "#3E2723" }, says: ["I have eleven black umbrellas, Your Honor. People hand them to me. I don't know which is whose."] },
          askP: [O("🔎 \"How would you know yours?\"", "well", "\"My name's inside. In marker. My mother wrote it.\""), O("🌧️ \"Was it raining hard?\"", "okay", "\"It was raining sideways, Your Honor.\""), O("☂️ \"Why lend it at all?\"", "bad", "\"He's the MAILMAN. He was getting wet.\"")],
          askD: [O("🎒 \"Are the eleven in your truck tonight?\"", "well", "\"…All eleven. I could look inside them. I never looked inside them.\""), O("📬 \"Do you like the rain?\"", "okay", "\"Nobody asks me that. No, Your Honor.\""), O("☔ \"Can I have one?\"", "bad", "\"Take two.\"")],
          rule: [O("🤝 He opens all eleven. The one with the name goes home.", "well", "It's the fourth one! \"SHIMMY\". In my mother's writing. Look at that.", { for: "both", by: "p" }), O("💸 He hands over all eleven.", "okay", "ELEVEN? What do I tell the other ten people?", { for: "p", by: "d" }), O("🌂 Umbrellas are banned on his route.", "bad", "Your Honor. It rains on his route.", { for: "none", by: "bailiff" })] },
        { id: "kugel", emoji: "🥘", name: "Fruchter v. Blau", min: 1, at: "court", who: "Mrs. Fruchter",
          claim: "Fruchter versus Blau. A kugel dish. Glass. Sent over full in June. Not seen since.",
          p: { who: "Mrs. Fruchter", cast: "woman", colors: { Top: "#8E24AA", Bottom: "#4E342E", Hair: "#BDBDBD" }, says: ["The good dish, Your Honor. With the lid. You send a kugel, the dish comes BACK. That's civilisation."] },
          d: { who: "Mrs. Blau", cast: "woman", colors: { Top: "#2E7D32", Bottom: "#263238", Hair: "#4E342E" }, says: ["You don't send a dish back EMPTY, Your Honor. I've been meaning to fill it. Since June."] },
          askP: [O("🥘 \"Would you take it back full?\"", "well", "\"…Of what? If it's her potato, yes. If it's her noodle, I'll think.\""), O("🫙 \"Is there a lid?\"", "okay", "\"There WAS a lid.\""), O("🍽️ \"Was the kugel good?\"", "bad", "\"Mine? It was perfect. Don't ask HER.\"")],
          askD: [O("📅 \"Could you fill it by Friday?\"", "well", "\"…By Friday. Potato. I have the potatoes. I've had them since June.\" \"NEW potatoes.\""), O("🧼 \"Did you wash it?\"", "okay", "\"Twice. It's the cleanest thing I own.\""), O("😬 \"Did you break the lid?\"", "bad", "\"Who told you about the lid?\"")],
          rule: [O("🤝 Back by Friday, full. Potato.", "well", "Friday. Potato. …And she'll tell me if it's dry. She always tells me.", { for: "both", by: "d" }), O("💸 She buys a new dish. Tonight.", "okay", "Tonight? The stores are closed. It's NIGHT Court.", { for: "p", by: "d" }), O("🥘 The court keeps the dish.", "bad", "We don't have a kitchen, Your Honor. We have a kettle.", { for: "none", by: "bailiff" })] },
        { id: "ebike", emoji: "🛵", name: "Pincus v. Yanky", min: 1, at: "court", who: "Mr. Pincus",
          claim: "Pincus versus Yanky. An e-bike, leaned on a bench. His bench. The paint is scratched.",
          p: { who: "Mr. Pincus", cast: "man", colors: { Top: "#6D4C41", Bottom: "#37474F", Hair: "#9E9E9E" }, says: ["I painted that bench myself, Your Honor. Green. Two coats. Now there's a line."] },
          d: { who: "Yanky", cast: "kid", colors: { Top: "#FBC02D", Shirt: "#FBC02D", Bottom: "#1A237E", Hair: "#5D4037" }, says: ["I had a delivery, Your Honor. A hot one. The kickstand's broken. Benches are for leaning."] },
          askP: [O("🎨 \"Is there paint left in the can?\"", "well", "\"…Half a can. In the garage. It's a good green.\""), O("📏 \"How long is the scratch?\"", "okay", "\"A finger. A long finger.\""), O("🪑 \"Is this the bus stop bench?\"", "bad", "\"That's a different courtroom, Your Honor.\"")],
          askD: [O("🖌️ \"Can you hold a brush?\"", "well", "\"I painted my whole bike, Your Honor. Flames. I'm good at flames. I can do plain.\""), O("🔧 \"Why is the kickstand broken?\"", "okay", "\"It's been broken since I got it. It's a personality.\""), O("🏁 \"How fast does it go?\"", "bad", "\"Twenty. …Twenty-eight downhill.\"")],
          rule: [O("🤝 Yanky repaints it Sunday. Mr. Pincus brings the paint.", "well", "Sunday. And NO flames. …One small flame. Underneath.", { for: "both", by: "p" }), O("💸 Yanky pays for a new bench.", "okay", "A whole bench? I get four dollars a delivery!", { for: "p", by: "d" }), O("🛵 The bike is sentenced to the bench.", "bad", "Chained to it, Your Honor? …I'll get a chain.", { for: "none", by: "bailiff" })] },
        { id: "sock", emoji: "🧦", name: "Katz v. The Laundromat", min: 1, at: "court", who: "Mrs. Katz",
          claim: "Katz versus the laundromat. Two socks went in. One sock came out. She wants the sock.",
          p: { who: "Mrs. Katz", cast: "woman", colors: { Top: "#EF6C00", Bottom: "#5D4037", Hair: "#D7CCC8" }, says: ["Two went in, Your Honor. I count. I always count. One came out."] },
          d: { who: "The laundromat man", cast: "man", colors: { Top: "#0277BD", Bottom: "#455A64", Hair: "#424242" }, says: ["The machines don't eat socks, Your Honor. I've looked. There's no mouth."] },
          askP: [O("🧦 \"Do you have the other one?\"", "well", "\"…In my bag. I brought it. As evidence. It's lonely.\""), O("🎨 \"What colour is it?\"", "okay", "\"Blue. With a little anchor. You'd know it.\""), O("🦶 \"Have you tried wearing one?\"", "bad", "\"On which foot, Your Honor?\"")],
          askD: [O("🔦 \"Has anyone looked behind machine four?\"", "well", "\"…Nobody goes behind machine four. …I'll go behind machine four.\""), O("🧺 \"How many machines are there?\"", "okay", "\"Twelve. Eleven work. Don't write that down.\""), O("🫧 \"Which soap do you like?\"", "bad", "\"The blue one. It smells like a hallway.\"")],
          rule: [O("🤝 He looks behind machine four. She waits one wash.", "well", "It was THERE. And a glove. And a spoon. Nobody's claimed the spoon.", { for: "both", by: "d" }), O("💸 He buys her twelve pairs.", "okay", "Twelve PAIRS? She lost a half!", { for: "p", by: "d" }), O("🧦 The other sock is seized, to match.", "bad", "Now she has none, Your Honor. That's… even. I suppose.", { for: "none", by: "bailiff" })] },
        { id: "snowman", months: [12, 1, 2], emoji: "⛄", name: "Grossman v. Birnbaum", min: 1, at: "court", who: "Mr. Grossman",
          claim: "Grossman versus Birnbaum. One snowman, on the property line. It's wearing his hat.",
          p: { who: "Mr. Grossman", cast: "man", colors: { Top: "#5D4037", Bottom: "#263238", Hair: "#BDBDBD" }, says: ["That's my good hat, Your Honor. I know my hat. It's on a snowman."] },
          d: { who: "Mrs. Birnbaum", cast: "woman", colors: { Top: "#7B1FA2", Bottom: "#37474F", Hair: "#E0E0E0" }, says: ["The grandchildren found a hat, Your Honor. On a bench. A hat on a bench is a hat for a snowman."] },
          askP: [O("🎩 \"Where did you leave the hat?\"", "well", "\"…On the bench. To dry. For a minute. An afternoon.\""), O("⛄ \"Is it a nice snowman?\"", "okay", "\"It leans. Toward my side. On purpose.\""), O("🧢 \"Do you have another hat?\"", "bad", "\"I'm wearing it, Your Honor. It's the spare. It itches.\"")],
          askD: [O("🍲 \"Would the snowman take a different hat?\"", "well", "\"…There's a soup pot in the garage. A pot would suit him. He has that kind of head.\""), O("📏 \"Whose side is it on?\"", "okay", "\"The middle. Exactly. The children measured. With a shoe.\""), O("🏷️ \"What's his name?\"", "bad", "\"…Mr. Grossman. The children named him. Before all this.\"")],
          rule: [O("🤝 The hat goes home. The snowman gets the pot.", "well", "A pot. …He looks better in the pot. Don't tell the children I said.", { for: "both", by: "p" }), O("💸 She buys him a new hat. Tonight.", "okay", "He HAS his hat. It's right there. On the snowman.", { for: "p", by: "d" }), O("⛄ The snowman must appear in person.", "bad", "He won't fit through the door, Your Honor. And it's warm in here.", { for: "none", by: "bailiff" })] },
        { id: "chess", emoji: "♟️", name: "Grossman v. Pincus", min: 1, at: "court", who: "Mr. Grossman",
          claim: "Grossman versus Pincus. A chess game, begun in May. A rook moved. He says it was a pigeon.",
          p: { who: "Mr. Grossman", cast: "man", colors: { Top: "#5D4037", Bottom: "#263238", Hair: "#BDBDBD" }, says: ["I was winning, Your Honor. I had a rook on the open file. Now it's in the sandbox."] },
          d: { who: "Mr. Pincus", cast: "man", colors: { Top: "#6D4C41", Bottom: "#37474F", Hair: "#9E9E9E" }, says: ["A pigeon, Your Honor. I saw it. It looked right at me."] },
          askP: [O("📝 \"Did anyone write the position down?\"", "well", "\"…He did. On a napkin. He writes everything down. I'll give him that.\""), O("⏳ \"How long is a game?\"", "okay", "\"With him? We started in May.\""), O("🏆 \"Who's better?\"", "bad", "\"Me.\" \"HA.\"")],
          askD: [O("🧾 \"Do you still have the napkin?\"", "well", "\"…In my wallet. Since August. I was waiting for him to ask nicely.\""), O("🐦 \"What did the pigeon look like?\"", "okay", "\"Grey. Shifty. Like a pigeon, Your Honor.\""), O("♟️ \"Can pigeons play?\"", "bad", "\"This one opened with the rook, Your Honor.\"")],
          rule: [O("🤝 Set it up from the napkin. Play on Sunday.", "well", "From the napkin. …His handwriting's terrible. But it's honest.", { for: "both", by: "p" }), O("🏳️ Pincus forfeits. Grossman wins.", "okay", "FORFEIT? I was two moves from… something.", { for: "p", by: "d" }), O("🐦 A warrant for the pigeon.", "bad", "Description, Your Honor? …\"Grey.\" I'll put \"grey\".", { for: "none", by: "bailiff" })] },
        { id: "babka", emoji: "🥐", name: "Sheldon v. Challah-Day Inn", min: 1, at: "court", who: "Sheldon",
          claim: "Sheldon versus Challah-Day Inn. One babka. The sign said chocolate. It was cinnamon.",
          p: { who: "Sheldon", cast: "man", colors: { Top: "#00838F", Bottom: "#212121", Hair: "#5D4037" }, says: ["I brought it to the whole league, Your Honor. I said chocolate. Out loud. I looked like a fool."] },
          d: { who: "Mrs. Glick", cast: "woman", colors: { Top: "#F5F5F5", Bottom: "#6D4C41", Hair: "#4E342E" }, says: ["The signs slide, Your Honor. It's a slanted shelf. It's been slanted since we opened."] },
          askP: [O("🥐 \"Did the league eat it?\"", "well", "\"…All of it. In one frame. They asked where I got it.\""), O("🍫 \"How do you tell the two apart?\"", "okay", "\"You don't, Your Honor. That's the whole danger.\""), O("🎳 \"What's the league called?\"", "bad", "\"The Gutter Mensches. We're eleventh.\"")],
          askD: [O("🪛 \"Could the shelf be made flat?\"", "well", "\"…One screw. Left side. I've been looking at that screw for six years.\""), O("🏷️ \"Who writes the signs?\"", "okay", "\"I do. I have lovely handwriting. Everybody says.\""), O("😋 \"Which is better?\"", "bad", "\"Your Honor. I have to work with both of them.\"")],
          rule: [O("🤝 She fixes the shelf. He gets a chocolate one.", "well", "Chocolate. And the league gets the right one this time. …They liked the cinnamon more. Don't write that.", { for: "both", by: "p" }), O("💸 Free babka for the league, all season.", "okay", "The SEASON? There are forty of them. They bowl hungry.", { for: "p", by: "d" }), O("🚫 No more cinnamon. Anywhere.", "bad", "In the whole town, Your Honor? I'll… tell the cinnamon.", { for: "none", by: "bailiff" })] },
    ],
    radio: [],
};
// (the shape every role's call has for the engine + the rules test: an ask, picked answers with a quality, a staged cast —
//  a claim's are its ruling)
for (const c of JUDGE.calls) { c.ask = c.claim; c.opts = c.rule; c.stage = { cast: c.p.cast, idle: ["look"], lulu: { well: "point", okay: "gab", bad: "shrug" } }; }
// 💼 a bought verdict (bent.js; numbers in data.js › BENT.judge): now and then one side slips an envelope at the bar —
// a fourth ruling, "for him · the envelope" (nightcourt.js). Found out by the judicial board.
JUDGE.bent = { who: "⚖️ The judicial board", icon: "✉️", caught: "The judicial board. Envelopes on the bench? Every coin back, plus the fine. Hang up the robe.",
    offer: "Your Honor… for the robe fund. No reason. No reason at all.", odds: 0.25 };
export default JUDGE;
