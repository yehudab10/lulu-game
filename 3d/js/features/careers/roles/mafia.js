// features/careers/roles/mafia.js — 🕴️ THE SHPILKIS FAMILY (plan §6.8; cartoon, on the underworld). PURE data.
//
// The family (NPC): Don Zalman "the Herring" Shpilkis behind the counter of SHPILKIS APPETIZING, a herring shop on a
// Midwood street (the back room is behind the fish), his consigliere Aunt Frumie (knits, hears everything) on the phone.
// Cartoon only: no weapons, nobody hurt, the threats are about pastry; she never sells anything you'd swallow that isn't
// herring, and never takes or runs a bet.
// IN: rising by deeds — `need.uwJobs` of the Fixer's dirty jobs done (underworld's own count) + heat under `need.heatMax`
// → Aunt Frumie texts "someone wants to meet you" (mafia.js) → the sit-down with the Don (the "exam": three picked
// answers, no fee) → the oath on Bubbe's kugel recipe card (food, nothing holy) → an Associate, the tracksuit in her closet.
// A ROUND (her shift) = 2–4 jobs at the town's real SHOP doors (`doors: "shops"`): the "insurance" visit, the hot cholent
// (pick up at one shop, drop at another), the bootleg tichels, a favour for the Don. Each adds the street's HEAT
// (underworld's); a heavy-handed pick may make the shopkeeper call the cops (`risk`: a warrant on law's own charge).
// `outlaw`: a chase ends the round without a strike (that's the job), a conviction doesn't cost her the family (she
// "didn't talk"). Pay inside the same 500-a-day career cap as every role (golden rule 5).

export default {
    id: "mafia", name: "The Shpilkis family", icon: "🕴️", color: "#4A148C",
    // home: the claimed front (mafia.js sets `home.at` → the door, `home.when` → she's in THIS shop, not any shop)
    home: { spot: "shpilkis", room: "storefront", hot: "owner", who: "Don Zalman", place: "herring shop", name: "Shpilkis Appetizing" },
    region: ["us"], adult: false, public: false, outlaw: true,
    doors: "shops",
    ways: ["deeds"],
    need: { warrant: false, uwJobs: 8, heatMax: 50 },
    exam: "sitdown",
    examFee: 0,
    examPass: 2,
    examName: "The sit-down",
    ranks: [
        { name: "Associate", title: "" },
        { name: "Soldier", title: "" },
        { name: "Capo", title: "" },
        { name: "Consigliere", title: "" },
        { name: "Don", title: "Don" },
    ],
    shift: { mins: [6, 10], calls: [2, 4] },
    pay: [[100, 140], [140, 180], [170, 220], [200, 260], [230, 280]],
    uniform: [
        { id: "mf_top", slot: "top", color: "#6A1B9A", name: "Velour tracksuit top", icon: "🕴️", line: "Purple velour. Zipped to exactly here. Aunt Frumie checks." },
        { id: "mf_skirt", slot: "skirt", color: "#4A148C", name: "Velour tracksuit skirt", icon: "👗", line: "Long, purple, velour. A white stripe down the side. Very official. Very unofficial." },
        { id: "mf_shoes", slot: "shoes", color: "#FAFAFA", name: "Very white sneakers", icon: "👟", line: "So white they've never been walked in. She walks in them anyway. Carefully." },
        { id: "mf_shades", slot: "acc", shape: "career_mafia", color: "#6A1B9A", name: "Shades and a gold chain", icon: "🕶️", line: "Sunglasses indoors. A chain with a little gold herring on it. Don't ask about the herring." },
    ],
    strikes: { seen: 0, convicted: 0, envelope: 0 },
    players: { look: true, light: [], heavy: [] },
    unit: "jobs",

    L: {
        greet: "Shpilkis Appetizing. The herring's fresh. Everything else, we don't discuss. What'll it be?",
        row: "🐟 Ask about the back room",
        rowHeld: r => `🐟 The back room (${r})`,
        pitch: "So. The Fixer says you're good. Eight jobs, no complaints. Sit. Have a herring. We talk.",
        examRow: "🪑 Sit down with the Don",
        needJobs: n => `You? I don't know you. Do some work for the Fixer first. ${n ? `${n} job${n === 1 ? "" : "s"} so far. ` : ""}Eight jobs. Then we talk.`,
        needCool: "You're hot, kid. The whole block can see you glowing. Cool off, then come back.",
        warrant: "There's a warrant with your name on it. Sort that out. We don't need the attention.",
        hired: "Aunt Frumie brings Bubbe's kugel recipe card. You swear on it. A paper cut, that's the ceremony. Welcome to the family. The tracksuit's in your closet.",
        clockIn: "Aunt Frumie's got a list. It's on your phone. Don't lose the phone.",
        clockOut: "Nice work. The Don's pleased. He won't say it. He'll give you herring.",
        promoted: r => ({
            2: "The Don pinches your cheek. \"Made. A Soldier now.\" Aunt Frumie knits you a scarf. It's purple.",
            3: "\"Capo.\" The Don gives you a pinkie ring. It's a kid's ring from a cereal box. You wear it like it's gold.",
            4: "\"Consigliere.\" Aunt Frumie hands over the knitting bag. \"I'm retiring to Boca. You hear everything now.\"",
            5: "The Don takes off his napkin and ties it on you. \"Don Lulu.\" He retires to the herring counter. He's never been happier.",
        })[r] || "",
        fired: "The Don sighs. \"Go. Don't come back for a week. Take a herring.\"",
        welcome: (t, rk) => `${rk}! Sit. Herring?`,
        quitAsk: "Nobody leaves the family. …Fine. You can. Aunt Frumie will be very disappointed. Sure?",
        quitYes: "🚪 Yes, I'm out",
        quitSaid: "Go. Aunt Frumie won't knit you anything for a long time.",
        caught: "Somebody called the cops. Lose them. The round's off.",
    },

    // ── the sit-down: three picked answers (seeded by the day), two right = in ──
    examRounds: [
        { q: "🐟 \"Somebody asks you about the family. What do you say?\"", a: [["🤷 \"What family?\"", 1], ["📣 \"The Shpilkis family! Avenue J!\"", 0], ["📱 \"Let me post it for you\"", 0]] },
        { q: "🥯 \"A shopkeeper says he can't pay this week. You:\"", a: [["🙂 \"Next week, then. Say hi to your mother.\"", 1], ["😤 Knock over the bagels", 0], ["😭 Cry", 0]] },
        { q: "🍰 \"Nice bakery. Be a shame if something happened to this…\"", a: [["🍰 \"…rugelach.\"", 1], ["🔥 \"…building.\"", 0], ["🐈 \"…cat.\"", 0]] },
        { q: "🚓 \"A cop asks where you were Tuesday. You were at the bakery. You say:\"", a: [["🥖 \"At the bakery. Ask anyone.\"", 1], ["🌙 \"On the moon\"", 0], ["🏃 Run", 0]] },
        { q: "🧶 \"Aunt Frumie knits you a sweater. It's purple. Very purple. You:\"", a: [["🥹 Wear it. Every day.", 1], ["🗑️ \"It's a bit much\"", 0], ["🎁 Re-gift it to the Fixer", 0]] },
        { q: "🍽️ \"At a sit-down, who eats first?\"", a: [["👴 The Don. Always the Don.", 1], ["🙋 Whoever's hungriest", 0], ["🐦 The pigeons", 0]] },
    ],
    examLines: {
        intro: "The Don ties his napkin on. Huge napkin. \"Three questions. You get two right, you're family. You get them wrong, you had a nice herring.\"",
        right: ["Good.", "Mm. Good answer.", "Aunt Frumie nods. That's rare."],
        wrong: ["No.", "…No.", "The Don puts down his fork. Not good."],
        pass: "\"Family.\"",
        fail: "\"Nice herring, right? Come back tomorrow. Think about it.\"",
    },

    // ── a round: jobs at the town's shop doors ({fam} = the shop's name, {name} = the shopkeeper) ──
    calls: [
        { id: "insure", emoji: "🛡️", name: "The insurance", min: 1, at: "door", who: "{name}, {fam}",
          stage: { cast: "man", idle: ["shrug", "look", "sigh"], prop: "notes", lulu: { well: "gab", okay: "take", bad: "point" } },
          ask: "Oh. You. From the herring place. Is it… the first of the month already?",
          opts: [
            { t: "🙂 \"Nice shop. Be a shame if it got… untidy.\"", q: "well", heat: 3, say: "He laughs, nervous. He pays. He gives you a free sample too. Just in case.", fact: ["block", "feared"] },
            { t: "🥐 Take a pastry instead this month", q: "okay", heat: 1, say: "\"A pastry. Sure. Take two.\" The Don won't love it. You love it." },
            { t: "😤 Lean on the counter. Hard.", q: "bad", heat: 8, risk: 0.5, charge: "RACKETEERING (CARTOON)", say: "The counter wobbles. He picks up the phone. \"Hello? Police? There's a girl in a tracksuit…\"" },
          ] },
        { id: "cholent", emoji: "🍲", name: "The hot cholent", min: 1, at: "door", who: "{name}, {fam}",
          stage: { cast: "man", idle: ["look", "point", "shrug"], prop: "box", lulu: { well: "take", okay: "nod" },
                   then: { cast: "woman", idle: ["look", "nod"], react: "nod" } },
          ask: "Forty pots of cholent. They fell off a truck. Very carefully. Take them to the other shop, the Don says.",
          opts: [
            { t: "🍲 Take them. Don't ask.", q: "well", heat: 2, say: "Heavy. Warm. Smells like Shabbos morning. You don't ask." },
            { t: "🤔 \"Which truck?\"", q: "okay", heat: 2, say: "\"A truck. A cholent truck.\" He looks at you. You take the pots." },
          ],
          then: { who: "{name}, {fam}", ask: "The cholent! The Don's a mensch. Put them in the back. Don't tell my wife.", fact: ["trade", "crooked"] } },
        { id: "bootleg", emoji: "🧣", name: "The bootleg tichels", min: 1, at: "door", who: "{name}, {fam}",
          stage: { cast: "woman", idle: ["look", "point", "gab"], prop: "box", lulu: { well: "take", okay: "shrug", bad: "facepalm" } },
          ask: "A box of \"Guchi\" tichels. Spelled with a U. Nobody will notice. Put them on my shelf, the Don said.",
          opts: [
            { t: "🧣 Stack them nicely. Spelling side down.", q: "well", heat: 2, say: "Neat rows. Nobody will read the label. Everybody reads the label." },
            { t: "📦 Leave the box by the till", q: "okay", heat: 2, say: "\"By the till. Fine.\" She sighs at the box." },
            { t: "🪧 Put up a sign: GENUINE GUCHI", q: "bad", heat: 6, risk: 0.35, charge: "RACKETEERING (CARTOON)", say: "A customer reads the sign. She reads it again. She calls her nephew. Her nephew is a cop." },
          ] },
        { id: "favour", emoji: "🎻", name: "A favour for the Don", min: 2, at: "door", who: "{name}, {fam}",
          stage: { cast: "man", idle: ["sigh", "shrug", "look"], prop: "notes", lulu: { well: "gab", okay: "wave", bad: "point" } },
          ask: "The Don sent you? About the wedding band I owe him for? I'll pay. I'll pay! Tell him… Tuesday.",
          opts: [
            { t: "🗓️ \"Tuesday. The Don remembers Tuesdays.\"", q: "well", heat: 2, say: "He writes TUESDAY on his hand. In pen. He underlines it twice.", fact: ["block", "feared"] },
            { t: "🙅 Let it go. He looks like he's had a week.", q: "okay", heat: 0, say: "\"Thank you. Thank you!\" The Don will hear you let it go. Aunt Frumie hears everything.", fact: ["block", "trusted"] },
            { t: "🎻 Take his violin \"for safekeeping\"", q: "bad", heat: 7, risk: 0.45, charge: "EXTORTION OF A BAKERY", say: "He hands it over, shaking. Then he calls the precinct. Then his mother. His mother is worse." },
          ] },
    ],
    radio: ["📱 Aunt Frumie: \"Next one's on your phone. Wear a sweater.\"", "📱 The Don: \"Good. Next.\"", "📱 Aunt Frumie: \"Did you eat?\""],
};
