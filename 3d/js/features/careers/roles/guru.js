// features/careers/roles/guru.js — ✨ THE GURU: "THE KVELL METHOD™" (plan §6.9; decision 9: behind ctx.adult). PURE data.
//
// A self-help + multi-level-marketing PARODY. Never a religion, a prayer, a holy word or object, robes, a "messiah",
// a temple, a real faith's look or a real movement. The jokes are about seminars and pyramids: whiteboards, headsets,
// "unlock your inner kvell", Essential Schmaltz™ oils, laminated certificates — and the maths (the money flows UP).
// IN: buying in — Coach Brendan Fishbaum (her "upline": a headset, a bad suit) sells her the Starter Kit at his
// seminar room on a Lakewood street (guru.js: a claimed front, the shop room dressed as it): `examFee` once (a sink,
// never refunded), the "orientation" (three picked rounds of buzzwords) → a Bronze Kveller.
// A SHIFT = a SEMINAR, indoors (`indoor: true`, guru.js runs it in the room): NPC attendees in two rows of chairs; each
// "call" is a moment of the seminar — the opener, the skeptic, the upsell, the recruit — answered with a picked line;
// the room claps or crosses its arms. Pay: the slowest start of any role (the satire), inside the 500-a-day cap.
// THE ENDING SHE CHOOSES (at Diamond, rank 4): the State Attorney's letter — keep climbing (FRAUD (A LITTLE) on file, the
// role closes) or "have an awakening" (refund her NPC recruits: a sink; the block trusts her more; the role closes).

export default {
    id: "guru", name: "The Kvell Method™", icon: "✨", color: "#00897B",
    home: { spot: "kvell", room: "storefront", hot: "owner", who: "Coach Brendan", place: "seminar room", name: "The Kvell Method™ seminar room" },
    region: ["us"], adult: true, public: false,
    indoor: true, quietIn: true,
    ways: ["buy"],
    need: { adult: true },
    exam: "kvellkit",
    examFee: 500,
    feeOnce: true,
    examPass: 2,
    examName: "The orientation",
    ranks: [
        { name: "Bronze Kveller", title: "" },
        { name: "Silver Kveller", title: "" },
        { name: "Gold Kveller", title: "" },
        { name: "Diamond Kveller", title: "" },
        { name: "Visionary", title: "" },
    ],
    shift: { mins: [6, 9], calls: [3, 4] },
    pay: [[60, 110], [100, 150], [140, 190], [180, 240], [220, 280]],
    uniform: [
        { id: "kv_top", slot: "top", color: "#00897B", name: "Kvell Method™ blazer", icon: "✨", line: "Teal. Shoulder pads. A name tag that says HELLO, I'M THRIVING." },
        { id: "kv_skirt", slot: "skirt", color: "#004D40", name: "Seminar skirt", icon: "👗", line: "Long, teal, wrinkle-free. Brendan says wrinkles are \"limiting beliefs\"." },
        { id: "kv_headset", slot: "acc", shape: "career_guru", color: "#263238", name: "Headset and name tag", icon: "🎧", line: "A headset mic. It isn't plugged into anything. It never has been." },
    ],
    strikes: { seen: 1, convicted: 2, envelope: 0 },
    players: { look: true, light: [], heavy: [] },
    unit: "moments",

    L: {
        greet: "Hiiii! Brendan Fishbaum, Kvell Method™, Platinum Upline. Are you ready to unlock your inner kvell?",
        row: "✨ Ask about the Kvell Method™",
        rowHeld: r => `✨ My seminar (${r})`,
        pitch: "The Starter Kit: the binder, the headset, a case of Essential Schmaltz™ and the right to SELL the Starter Kit. 500 coins. It's an investment in YOU.",
        pitchAgain: "Your kit's paid. Let's try orientation again. Breathe. Kvell.",
        needAdult: "Seminars are grown-ups only, sweetie. Come back when you're older.",
        hired: "You're a Bronze Kveller! Here's your binder. And your downline sheet. It's empty. FILL IT.",
        clockIn: "",
        clockOut: "What a ROOM. Brendan takes his share. And his upline's share. And a small \"admin\" share. Here's yours.",
        behind: "The chairs are out. The bagels are… out. Places! Unlock it!",
        early: "You wrap early. Brendan says \"short is the new long\". He's lying.",
        promoted: r => ({
            2: "Silver! Brendan gives you a laminated certificate. It's slightly crooked. He laminated it himself.",
            3: "Gold! You get a pin. And a quota. Mostly a quota.",
            4: "Diamond! A letter comes with it. From the State Attorney. Brendan has gone very quiet.",
            5: "Visionary. Your face on the binder. Brendan's face, slightly smaller, under yours.",
        })[r] || "",
        fired: "Brendan unfriends you. On every app. Even the calculator.",
        welcome: (t, rk) => `${rk}! You look like a person who's THRIVING.`,
        ending: "A letter. From the State Attorney. About \"the Kvell Method™'s business model\". Brendan says it's a love letter. It isn't.",
        endClimb: "📈 Keep climbing",
        endWake: "🌅 Have an awakening",
        endClimbSaid: "You keep climbing. The State Attorney keeps writing. FRAUD (A LITTLE) is on file now, and the Kvell Method™ is over for you.",
        endWakeSaid: "You give your recruits their money back. All of it. The block hears. People nod at you in the street now. The Kvell Method™ is over for you.",
        refund: 200,
    },

    examRounds: [
        { q: "📋 \"Finish the Kvell Method™'s first rule: Unlock your inner…\"", a: [["✨ \"…kvell!\"", 1], ["🔑 \"…shed\"", 0], ["🥫 \"…pickle jar\"", 0]] },
        { q: "📈 \"Your downline is…\"", a: [["👥 \"…the people I recruit. Who recruit people.\"", 1], ["📉 \"…a bad phone signal\"", 0], ["🧵 \"…a sewing thing\"", 0]] },
        { q: "🧴 \"Essential Schmaltz™ cures…\"", a: [["😌 \"…a bad mood, and that's ALL I'm allowed to say\"", 1], ["🩺 \"…everything!\"", 0], ["🦷 \"…teeth\"", 0]] },
        { q: "🗓️ \"Someone says they're busy on Wednesday. You say:\"", a: [["🙂 \"Busy is a mindset. Thursday?\"", 1], ["😠 \"COME ANYWAY\"", 0], ["🫠 \"Me too. Forever.\"", 0]] },
        { q: "🎧 \"Why does your headset have no wire?\"", a: [["🌬️ \"It's wireless. Spiritually.\"", 1], ["🔌 \"It's broken\"", 0], ["🤫 \"Don't tell Brendan\"", 0]] },
        { q: "💰 \"Where does most of the money go?\"", a: [["⬆️ \"Up. Always up.\"", 1], ["⬇️ \"Down to the new people\"", 0], ["🏦 \"Into a sensible savings account\"", 0]] },
    ],
    examLines: {
        intro: "Brendan claps once, loudly. \"Orientation! Three questions. Get two and you're on the journey.\"",
        right: ["YES. That's the energy.", "Kvell-tastic.", "Brendan writes your name on the whiteboard. In green."],
        wrong: ["Hmm. That's a limiting belief.", "Let's reframe that.", "Brendan breathes in. And out. And in."],
        pass: "\"You're on the journey!\" He hugs you. He smells like Essential Schmaltz™.",
        fail: "\"Not yet. Journeys have bumps. Come back tomorrow. Your kit's still paid.\"",
    },

    // ── a seminar's moments: an attendee speaks, she answers with a picked line ──
    calls: [
        { id: "opener", emoji: "🎤", name: "The opener", min: 1, who: "The front row",
          stage: { cast: "woman", mood: "keen", idle: ["look", "nod"], lulu: { well: "gab", okay: "wave", bad: "shrug" } },
          ask: "(Six people. Folding chairs. A tray of bagels. They're looking at you.)",
          opts: [
            { t: "🙌 \"Who's ready to UNLOCK THEIR INNER KVELL?\"", q: "well", say: "\"WE ARE!\" Most of them. One man says \"I came for the bagels\". Honest man." },
            { t: "📋 Read the binder out loud", q: "okay", say: "Page one. Page two. Somebody yawns at page three." },
            { t: "😬 \"So… um… hi?\"", q: "bad", say: "A long silence. Somebody leaves to \"move their car\". He doesn't have a car." },
          ] },
        { id: "skeptic", emoji: "🤨", name: "The skeptic", min: 1, who: "Mr. Feldman, back row",
          stage: { cast: "man", mood: "doubt", idle: ["shrug", "facepalm"], lulu: { well: "point", okay: "nod", bad: "facepalm" } },
          ask: "Excuse me. Isn't this a pyramid? It looks like a pyramid. You drew a PYRAMID on the board.",
          opts: [
            { t: "🔺 \"It's a TRIANGLE of OPPORTUNITY.\"", q: "well", say: "He thinks about it. \"…That's worse.\" But he stays. He wants to see how it ends." },
            { t: "🧽 Rub out the pyramid", q: "okay", say: "You rub it out. It's still there, faintly. Everyone can see it." },
            { t: "🙈 \"No.\"", q: "bad", say: "\"No?\" \"No.\" He folds his arms. Three people fold their arms with him." },
          ] },
        { id: "upsell", emoji: "🧴", name: "The upsell", min: 1, who: "Mrs. Gutfreund",
          stage: { cast: "woman", mood: "keen", idle: ["look", "clap"], lulu: { well: "show", okay: "give", bad: "shrug" } },
          ask: "The schmaltz oil. What does it do? Exactly? My sister-in-law says it does EVERYTHING.",
          opts: [
            { t: "🧴 \"It smells like a Friday kitchen. That's it. That's the product.\"", q: "well", say: "\"…Honestly? I'll take two.\" Honesty sells. Brendan looks pained." },
            { t: "📦 \"It comes in a nice box\"", q: "okay", say: "\"It is a nice box.\" She buys one for the box." },
            { t: "🩺 \"It cures everything!\"", q: "bad", say: "She writes that down. She's going to ask her doctor. Her doctor is going to have WORDS." },
          ] },
        { id: "recruit", emoji: "👥", name: "The recruit", min: 2, who: "Yossi, aisle seat",
          stage: { cast: "man", mood: "keen", idle: ["nod", "look"], lulu: { well: "gab", okay: "nod", bad: "point" } },
          ask: "So if I join… I sell kits? To my friends? And THEY sell kits? To… who, exactly? Everyone's already in it.",
          opts: [
            { t: "💡 \"Their friends! It's friends all the way down.\"", q: "well", say: "\"Friends all the way down.\" He signs. You have a downline. It's Yossi. Yossi has no friends left." },
            { t: "🤷 \"…Their cousins?\"", q: "okay", say: "\"I do have a LOT of cousins.\" He takes a brochure. And six more for the cousins." },
            { t: "🧮 Do the maths on the board", q: "bad", say: "The numbers go up. And up. By row twelve it's more people than Brooklyn. Everybody leaves." },
          ] },
    ],
};
