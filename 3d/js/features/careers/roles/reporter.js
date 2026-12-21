// features/careers/roles/reporter.js — 📰 THE REPORTER at the Midwood Shmooze (plan §6.11). PURE data.
//
// IN: apply to Yenta Kvetchman at the paper's office (reporter.js: a claimed front on a Midwood street, the shop room
// dressed as the newsroom) + the headline test (pick the best of three headlines, three rounds, no fee).
// A SHIFT = A BEAT on foot at real doors in town (the engine's door calls, staged like the cop's): the scoop at a door,
// the photo of a scene, the quote from a neighbour. Her picks are the story: a picked line, never free text, only NPC
// news (no player is ever written about — stage 4's officials need the server). The shift's best line is FILED: it
// runs in the neighbourhood group chat (📱, the Shmooze's own byline) — react's CHAT_EXTRA hook. Pay inside the cap.

export default {
    id: "reporter", name: "Reporter", icon: "📰", color: "#455A64",
    home: { spot: "shmooze", room: "storefront", hot: "owner", who: "Yenta Kvetchman", place: "newsroom", name: "The Midwood Shmooze" },
    region: ["us"], adult: false, public: false,
    ways: ["apply", "exam"],
    need: {},
    exam: "headline",
    examFee: 0,
    examPass: 2,
    examName: "The headline test",
    ranks: [
        { name: "Stringer", title: "" },
        { name: "Reporter", title: "" },
        { name: "Columnist", title: "" },
        { name: "Senior Columnist", title: "" },
        { name: "Editor", title: "" },
    ],
    shift: { mins: [6, 10], calls: [2, 3] },
    pay: [[80, 110], [110, 150], [140, 190], [170, 230], [200, 260]],
    uniform: [
        { id: "rp_top", slot: "top", color: "#8D6E63", name: "Reporter's cardigan", icon: "📰", line: "Brown, cosy, a pen in every pocket. Two of the pens work." },
        { id: "rp_skirt", slot: "skirt", color: "#4E342E", name: "Newsroom skirt", icon: "👗", line: "Long, brown, ink on the hem. Every reporter has ink on the hem." },
        { id: "rp_press", slot: "acc", shape: "career_reporter", color: "#455A64", name: "Press pass and camera", icon: "📷", line: "PRESS, in big letters. A camera round her neck. Yenta says flash is \"for amateurs\". Yenta uses flash." },
    ],
    strikes: { seen: 1, convicted: 2, envelope: 3 },
    players: { look: true, light: [], heavy: [] },
    unit: "stories",

    L: {
        greet: "The Shmooze. If it happened in Midwood, we printed it. If it didn't, we printed it with a question mark. What?",
        row: "📰 Write for the paper",
        rowHeld: r => `📰 My beat (${r})`,
        pitch: "You want to write? Everybody wants to write. Pass my headline test. Three photos, three headlines. Pick the good one.",
        examRow: "📝 Take the headline test",
        hired: "You're a Stringer. That means I pay you by the string. Kidding. Mostly. The press pass is in your closet.",
        clockIn: "Your beat's on the board. Go. Ask questions. Write down the answers. Don't make things up. That's MY job.",
        clockOut: "I'll run the good one. Page six. Page six is the best page.",
        promoted: r => ({
            2: "A Reporter! Your own desk. It's my old desk. It wobbles. So did I, at first.",
            3: "A Columnist. You get a little photo by your name. Yenta picked the photo. You're blinking.",
            4: "Senior Columnist. People stop you in the street to complain about your column. That's how you know.",
            5: "Editor. Yenta hands you the red pen. \"I'm going to Florida. Don't print anything I wouldn't.\" She'd print anything.",
        })[r] || "",
        fired: "Yenta takes back the press pass. \"Go write a blog.\"",
        welcome: (t, rk) => `${rk}! Got anything? You've got nothing. Go get something.`,
    },

    examRounds: [
        { q: "📷 A photo: a pigeon sitting on the mayor's ribbon. The headline:", a: [["🐦 \"PIGEON OPENS BENCH; MAYOR LATE\"", 1], ["📄 \"Bird Seen\"", 0], ["🙃 \"Wednesday Happens\"", 0]] },
        { q: "📷 A photo: forty strollers outside the bakery. The headline:", a: [["🥖 \"RUGELACH RUSH: AVENUE J GRIDLOCK\"", 1], ["🍞 \"Bread Exists\"", 0], ["🛒 \"Some Strollers\"", 0]] },
        { q: "📷 A photo: a man asleep on the bus bench since Tuesday. The headline:", a: [["😴 \"LOCAL MAN 'JUST RESTING HIS EYES', DAY THREE\"", 1], ["🪑 \"Bench Used\"", 0], ["🚌 \"Bus Late Again\"", 0]] },
        { q: "📷 A photo: a kugel the size of a car tyre. The headline:", a: [["🥧 \"BUBBE BREAKS RECORD; OVEN BREAKS\"", 1], ["🍽️ \"Food Made\"", 0], ["🛞 \"Tyre Found\"", 0]] },
        { q: "📷 A photo: a parking spot, empty, on Avenue J, at noon. The headline:", a: [["🅿️ \"MIRACLE ON AVENUE J\"", 1], ["🚗 \"Spot\"", 0], ["🤷 \"Nothing To See\"", 0]] },
        { q: "📷 A photo: a cat in a shtreimel box. The headline:", a: [["🐈 \"CAT MOVES IN; NO RENT, NO REGRETS\"", 1], ["📦 \"Box Has Cat\"", 0], ["🔍 \"Unknown Object\"", 0]] },
    ],
    examLines: {
        intro: "Yenta spreads three photos on the desk. \"Headlines. Short, true, and people have to READ it. Go.\"",
        right: ["Good. That one sells.", "I'd read it. I'd hate it. I'd read it.", "Page six."],
        wrong: ["Nobody reads that.", "That's a caption. Not a headline.", "Yenta sighs into her coffee."],
        pass: "\"Fine. You can write. Go away and do it.\"",
        fail: "\"No. Read some newspapers. Come back tomorrow.\"",
    },

    // ── a beat: door calls in town ({fam}, {name}); a picked line's `story` is what she'd file ──
    calls: [
        { id: "scoop", emoji: "🔎", name: "The scoop", min: 1, at: "door", who: "Mrs. {name}",
          stage: { cast: "woman", idle: ["gab", "point", "look"], prop: "notes", lulu: { well: "write", okay: "nod", bad: "shrug" } },
          ask: "You're from the Shmooze? Write THIS down: the Weisses next door painted their door ORANGE. Orange! On our block!",
          opts: [
            { t: "📝 \"How long has it been orange?\"", q: "well", say: "\"Since TUESDAY.\" She has photos. She has a timeline. She has a lot of feelings about orange.", story: "Door on our block turns orange; neighbours 'just asking questions'", fact: ["block", "trusted"] },
            { t: "📷 Photograph the door", q: "okay", say: "Click. It's very orange. That's the whole story, really.", story: "Orange door spotted. More at eleven" },
            { t: "🙄 \"It's just a door\"", q: "bad", say: "\"JUST A DOOR?\" She cancels her subscription. She doesn't have a subscription." },
            { t: "💵 Mr. Weiss pays you to drop it", q: "okay", bent: true, say: "Mr. Weiss leans over the fence with an envelope. The orange door never happened. Your notebook agrees." },
          ] },
        { id: "photo", emoji: "📷", name: "The photo", min: 1, at: "corner", who: "Mr. {name}",
          stage: { cast: "man", idle: ["point", "look", "shrug"], prop: "box", lulu: { well: "show", okay: "look", bad: "facepalm" } },
          ask: "You want a picture? Here: forty-one cartons of eggs. Delivered to the wrong house. Mine. I didn't order eggs.",
          opts: [
            { t: "📷 Him, the eggs, his face — one shot", q: "well", say: "Click. His face says everything. The eggs say even more.", story: "Man receives 41 cartons of eggs; 'I didn't even want ONE'", fact: ["block", "trusted"] },
            { t: "🥚 Just the eggs", q: "okay", say: "Click. Very eggs. Nobody will know why it matters.", story: "Many eggs. Sources unclear" },
            { t: "🍳 \"Make an omelette?\"", q: "bad", say: "He does not make an omelette. He closes the door. Gently. Then loudly." },
          ] },
        { id: "quote", emoji: "🗣️", name: "The quote", min: 1, at: "door", who: "Bubbe {name}",
          stage: { cast: "bubbe", idle: ["gab", "point", "nod"], prop: "napkins", lulu: { well: "write", okay: "nod", bad: "reach" } },
          ask: "A quote? About the new bus stop? Sit. Eat something first. Then I'll tell you EXACTLY what I think.",
          opts: [
            { t: "🍪 Eat the cookie. Then ask.", q: "well", say: "The cookie is excellent. The quote is better: \"In my day the bus came. Sometimes.\"", story: "Bubbe on the new bus stop: 'In my day the bus came. Sometimes.'", fact: ["block", "generous"] },
            { t: "📝 Ask straight away", q: "okay", say: "\"You don't eat, I don't talk.\" She talks anyway. About your posture.", story: "Local woman has views on bus stop, posture" },
            { t: "⏱️ \"I've got two minutes\"", q: "bad", say: "\"TWO MINUTES?\" She tells your grandmother. She knows your grandmother." },
          ] },
    ],
    radio: ["📱 Yenta: \"Got anything? You've got nothing. Next door.\"", "📱 Yenta: \"Quotes! I want QUOTES.\"", "📱 Yenta: \"Is that a scoop or a sandwich? Find out.\""],
    // 💼 the crooked way (bent.js; numbers in data.js › BENT) — who finds out, and what they say
    bent: { who: "🗞️ Yenta Kvetchman", icon: "💵", caught: "You took money to kill a story? In MY paper? We'll take that back. And the story runs. About YOU." },
};
