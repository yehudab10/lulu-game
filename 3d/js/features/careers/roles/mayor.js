// features/careers/roles/mayor.js — 🏛️ THE ELECTION + THE MAYOR (roadmap 64 stage 4; plan §6.7). PURE data (Node imports
// it: careersmayorrules, server/civic.mjs validates slogans + decrees against it).
//
// TWO ROLE ROWS on the one engine:
//   🗳️ candidate — taken at City Hall's Permits window in the filing days (Form C-1, in triplicate). Rank 1 = "Petitioning"
//      (her rounds are the PETITION: doors, a household signs or doesn't), rank 2 = "On the ballot" (paid the fee; her rounds
//      are CANVASSING: a household that's won over puts HER sign on its lawn). `noRank`: points never move the rank — the
//      election does. Never paid (a campaign is sinks only). Gone after the count (won → 🏛️ mayor).
//   🏛️ mayor — ELECTED (never applied for). Office hours in the mayor's office (`indoor`, mayoroffice.js): the decree of the
//      week from DECREES, the mail, the press, the developer's envelope. The stipend (vote.js › STIPEND) is the pay, inside
//      the career cap. Served for the term after the one she won; two in a row, then she sits one out.
// RULES OF THE TONE (plan §3, §16): no real-world politics — no parties, no real slogans, issues or people; every policy is
// a silly LOCAL one (parking, pigeons, kugel, potholes). Nothing religious is a policy, a slogan, a prop or a reward.
// Picked lines only: no free text between players.

const UNI = [
    { id: "mc_top", slot: "top", color: "#1565C0", name: "Campaign blazer", icon: "🗳️", line: "Royal blue. A big button on the lapel. The button is bigger than the lapel." },
    { id: "mc_sash", slot: "acc", shape: "career_candidate", color: "#C62828", name: "Campaign rosette", icon: "🎗️", line: "A red-white-and-blue rosette and a clipboard. The clipboard is mostly signatures. Some are cats." },
];
const MAYOR_UNI = [
    { id: "my_top", slot: "top", color: "#263238", name: "The mayor's suit", icon: "🏛️", line: "Charcoal. It came with the office. It came with a lot of pockets for scissors." },
    { id: "my_chain", slot: "acc", shape: "career_mayor", color: "#E0B84A", name: "The chain of office", icon: "🏅", line: "A gold chain with the town seal. The seal is a kugel. It's heavy. Leadership is heavy." },
];

/** The town's NPC candidates every term (the incumbent governs while no player holds the office). `poster`: three lines. */
export const SLATE = {
    lakewood: [
        { id: "kugelman", name: "Mayor Fishel Kugelman", short: "Kugelman", kind: "incumbent", color: "#263238", colors: { Top: "#263238", Bottom: "#212121", Hair: "#9E9E9E" },
          slogan: "He cut it. He'll cut it again.", effort: { sigs: 20, canvass: 3, posters: 3, rally: 0.5, debate: 0.4 }, facts: { trusted: 1, generous: 1, crooked: 1 }, rung: 3 },
        { id: "blechman", name: "Sheindy Blechman", short: "Blechman", kind: "npc", color: "#F9A825", colors: { Top: "#F9A825", Bottom: "#37474F", Hair: "#5D4037" },
          slogan: "SLOW DOWN. I MEAN IT.", effort: { sigs: 18, canvass: 4, posters: 2, rally: 0.4, debate: 0.5 }, facts: { trusted: 2 }, rung: 1 },
    ],
    midwood: [
        { id: "marxdani", name: "Mayor Marxdani", short: "Marxdani", kind: "incumbent", color: "#8E2B2B", colors: { Top: "#8E2B2B", Bottom: "#263238", Hair: "#3E2723" },
          slogan: "Everything for everyone (eventually)", effort: { sigs: 20, canvass: 3, posters: 4, rally: 0.6, debate: 0.3 }, facts: { generous: 1, wild: 1 }, rung: 3 },
        { id: "pickleman", name: "Hershel Pickleman", short: "Pickleman", kind: "npc", color: "#3E4A3D", colors: { Top: "#3E4A3D", Bottom: "#1B1B1B", Hair: "#5D4037" },
          slogan: "RECOUNT ME IN", effort: { sigs: 16, canvass: 3, posters: 2, rally: 0.4, debate: 0.4 }, facts: { trusted: 1, generous: 1 }, rung: 2 },
    ],
};
/** Her own id on a ballot (a player's id on the relay's; "lulu" on her own town's). */
export const HER = "lulu";

/** Her slogan: picked from these (plan §6.7: "~40"). Silly, local, never a real one. */
export const SLOGANS = [
    "SHE PARKS LEGALLY", "A KUGEL IN EVERY OVEN", "FIX THE POTHOLE. THE BIG ONE.", "MORE BENCHES. FEWER RIBBONS.", "LULU: SHE ANSWERS TEXTS",
    "PIGEONS FOR LULU", "LESS HONKING. MORE WAVING.", "A BUS THAT COMES", "THE NUMBER MACHINE WILL MOVE", "SHE KNOWS YOUR STREET",
    "LULU: SHE READS THE FORMS", "EVERY SPOT A PARKING SPOT", "LULU. SHE'S FROM HERE.", "SNOW SHOVELLED BY TUESDAY", "VOTE FOR THE ONE WITH THE CAR",
    "RUGELACH FOR ALL (WITHIN REASON)", "NO MORE LINES. OR SHORTER ONES.", "LULU: SHE'LL CALL YOU BACK", "THE MAYOR WHO DRIVES", "A CROSSWALK YOU CAN SEE",
    "LET THE BUBBES SIT", "FEWER CONES", "SHE ALREADY KNOWS YOUR MOTHER", "LULU: ON TIME (MOSTLY)", "STREETLIGHTS THAT LIGHT",
    "A TRASH CAN ON EVERY CORNER", "SHE HONKS ONLY WHEN NEEDED", "LULU: GOOD AT PARALLEL PARKING", "NO RIBBON FOR A POTHOLE", "THE PEOPLE'S LULU",
    "LULU: SHE'S GOT A CLIPBOARD", "SMOOTH ROADS, SMOOTH ROADS", "A SLICE OF PIZZA WITH THE MAYOR", "LULU. BECAUSE WHY NOT?", "SHE'LL FIX THE BUZZER",
    "MORE SHADE. MORE TREES.", "LULU: SHE BRINGS SNACKS", "A WORKING WATER FOUNTAIN", "THE KIND ONE", "LULU FOR MAYOR. OBVIOUSLY.",
];

/** THE DECREE OF THE WEEK (plan §6.7: "~20 silly local policies", one a real week, on everyone equally, logged on City
 *  Hall's board). `say`: what people out on the street say about it (bubbles) · `board`: the notice · `banner`: the line on
 *  the banner over City Hall's door · `chat`: the group chat's line. `hook`: what the game does with it (mayoroffice.js
 *  carries each through the touched feature's own knob; a row without one is the town talking about it). Never a decree
 *  that names a player, takes from anyone, or touches law, court, the casino, the lottery, Israel or anything holy. */
export const DECREES = [
    { id: "parking", icon: "🅿️", name: "Free Parking Fridays", banner: "FREE PARKING FRIDAYS", board: "📜 DECREE: Parking meters are OFF on Fridays. The meters are taking it personally.",
      say: ["Free parking! On a FRIDAY!", "The meter's wearing a little hat that says OFF.", "I parked. I didn't pay. I feel like a rebel."], chat: "The meters are off on Fridays. Malka is beside herself.", hook: "meters" },
    { id: "pigeons", icon: "🐦", name: "Pigeon Protection Week", banner: "PIGEON PROTECTION WEEK", board: "📜 DECREE: It is Pigeon Protection Week. Do not shoo. Do not stare. Let them have the bench.",
      say: ["Don't shoo! It's their week.", "The pigeons know. Look at them. They KNOW.", "A pigeon took my bagel. I wasn't allowed to say anything."], chat: "Pigeon Protection Week. They've taken the bench outside the bakery. Nobody can stop them.", hook: "pigeons" },
    { id: "hats", icon: "🎩", name: "Hat Day", banner: "IT IS HAT DAY", board: "📜 DECREE: Every day this week is Hat Day. Wear a hat. Any hat. A silly one is encouraged.",
      say: ["Happy Hat Day!", "I found this hat in the attic. It found me, really.", "Is that a hat or a lampshade? It's Hat Day, so: a hat."], chat: "Hat Day all week. Mr. Pincus wore a tea cozy. Respect.", hook: "hats" },
    { id: "leaves", icon: "🍂", name: "Leaf Week", banner: "LEAF WEEK — JUMP IN", board: "📜 DECREE: Leaf Week. The leaves are raked into piles. The piles are for jumping. That's an order.",
      say: ["Leaf piles everywhere! Jump!", "My son jumped in four piles before breakfast.", "I raked it. He jumped in it. That's Leaf Week."], chat: "Leaf Week. Every corner has a pile. Every pile has a kid in it.", hook: "leaves" },
    { id: "kugel", icon: "🥧", name: "The Kugel Festival", banner: "THE KUGEL FESTIVAL", board: "📜 DECREE: This week is the Kugel Festival. Every kugel is the best kugel. Nobody may say otherwise.",
      say: ["Have you tried the kugel? Which one? ALL of them.", "Mine won. Everyone's won. It's the Kugel Festival.", "I'm on my fourth kugel. It's for the town."], chat: "The Kugel Festival. Bubbe Hindy entered nine kugels. All of them won.", hook: "" },
    { id: "jaywalk", icon: "🚸", name: "Jaywalking Lessons", banner: "LOOK BOTH WAYS. TWICE.", board: "📜 DECREE: Mandatory Jaywalking Lessons. Look left. Look right. Look at the crossing guard. She's watching.",
      say: ["I looked both ways. TWICE.", "There's a lesson at four. On how to cross. A street.", "The crossing guard gave me a gold star."], chat: "Jaywalking lessons at the corner, four o'clock. Bring a pencil. Nobody knows why.", hook: "" },
    { id: "meters", icon: "👮‍♀️", name: "Double Meter Maids", banner: "MEET MALKA'S TWIN", board: "📜 DECREE: Double Meter Maids. Malka now has a twin. They're both very nice. They're both watching.",
      say: ["There are TWO of her now.", "Malka's twin waved at me. I waved back. Then she wrote a ticket.", "I can't tell which one is Malka."], chat: "Malka's twin started today. They high-fived over a ticket.", hook: "" },
    { id: "pickle", icon: "🥒", name: "The People's Pickle", banner: "THE PEOPLE'S PICKLE", board: "📜 DECREE: The People's Pickle. A pickle is now the town's official snack. Please enjoy one, respectfully.",
      say: ["A pickle a day. The mayor said so.", "I don't even like pickles. I'm having one for the town.", "The official snack! Crunch."], chat: "The People's Pickle week. The pickle stand ran out by ten. Pickleman is thrilled. And confused.", hook: "" },
    { id: "quiet", icon: "🤫", name: "Quiet Hours", banner: "QUIET HOURS: SHHH", board: "📜 DECREE: Quiet Hours. No honking, no shouting, no leaf blowers. Whisper if you have to. Whisper nicely.",
      say: ["Shhh! Quiet Hours!", "Somebody honked. Forty people shushed him.", "I'm whispering. It's the law. Well, a decree."], chat: "Quiet Hours. A man honked on Avenue J. The whole block shushed him at once. Beautiful.", hook: "quiet" },
    { id: "coach", icon: "🚌", name: "Free Coach Day", banner: "FREE COACH SUNDAY", board: "📜 DECREE: Free Coach Day. The coach runs free on Sunday. The driver asked for a raise. He got a hat.",
      say: ["The coach is free on Sunday!", "I'm taking the coach to nowhere. Because I can.", "Free coach! I'm going to the other town and back."], chat: "Free Coach Day on Sunday. Pack a sandwich. Pack two.", hook: "" },
    { id: "potholes", icon: "🕳️", name: "The Pothole Blitz", banner: "THE POTHOLE BLITZ", board: "📜 DECREE: The Pothole Blitz. Every pothole gets a cone today and a patch by Tuesday. No ribbons. NO RIBBONS.",
      say: ["They patched the pothole! The big one!", "No ribbon. Just a patch. What a world.", "I almost miss it. Almost."], chat: "The Pothole Blitz. The big one on our street is gone. Somebody left it flowers.", hook: "" },
    { id: "benches", icon: "🪑", name: "A Bench for Everyone", banner: "SIT DOWN, MIDWOOD", board: "📜 DECREE: More benches. The bubbes may sit wherever they want. Everyone else: also yes.",
      say: ["A new bench! Bubbe's already on it.", "I sat. I rested. I feel like a new man.", "The bench has a little plaque. It says SIT."], chat: "New benches all over. The bubbes have formed a committee about which one is best.", hook: "" },
];
/** Lines the town uses when the NPC (or the deputy) picks the week's decree. */
export const DECREE_NPC = { lakewood: "Kugelman's office", midwood: "the People's Office" };

/** The people who endorse (react's cast): what they like / dislike about her (react's facts, level 0–3). */
export const ENDORSERS = [
    { id: "sol", name: "Sol", likes: ["generous", "trusted"], hates: ["wild"], yes: "Sol puts a LULU sign in the Thirsty Scholar's window. \"She tips. That's character.\"", no: "Sol keeps his window empty. \"I like her. I just don't like her for mayor.\"" },
    { id: "schlomo", name: "Big Schlomo", likes: ["feared", "trusted"], hates: ["crooked"], yes: "Big Schlomo stands outside the bar in a LULU T-shirt. It's very tight. He doesn't care.", no: "Big Schlomo shakes his head. \"Nah. Kugelman gave me a ribbon once.\"" },
    { id: "rubin", name: "Mrs. Glick", likes: ["generous", "trusted"], hates: ["crooked", "wild"], yes: "Mrs. Glick bakes a challah shaped like a ballot box. \"For Lulu. Don't tell the others.\"", no: "Mrs. Glick sniffs. \"A mayor should come to the bakery more. Just saying.\"" },
    { id: "sheldon", name: "Sheldon", likes: ["generous", "wild"], hates: ["feared"], yes: "Sheldon puts LULU on the bowling alley's scoreboard. Every lane. Strike after strike.", no: "Sheldon shrugs. \"I'm staying neutral. Bowling is neutral.\"" },
];

/** The rally (plan §6.7 2.): three beats, each a pick of three; the crowd answers. q: 1 = a roar · 0.5 = polite · 0 = a groan. */
export const RALLY = [
    { ask: "The crowd's here. Open with:", opts: [
        { t: "👋 \"Midwood! I see you! I know your mothers!\"", q: 1, crowd: "cheer" },
        { t: "📋 \"I have a seven-point plan.\"", q: 0.5, crowd: "nod" },
        { t: "🎤 \"Is this on? Hello? HELLO?\"", q: 0, crowd: "groan" }] },
    { ask: "Now the big promise:", opts: [
        { t: "🕳️ \"The big pothole. Gone. By Tuesday.\"", q: 1, crowd: "cheer" },
        { t: "✂️ \"I'll cut MORE ribbons than anyone!\"", q: 0, crowd: "groan" },
        { t: "🪑 \"A bench for every bubbe.\"", q: 1, crowd: "cheer" }] },
    { ask: "And to close:", opts: [
        { t: "🙌 \"Vote Lulu! Then go home and eat!\"", q: 1, crowd: "cheer" },
        { t: "📢 \"My opponent is… a very nice man.\"", q: 0.5, crowd: "laugh" },
        { t: "😶 \"That's all. Thank you. Bye.\"", q: 0, crowd: "groan" }] },
];
/** The debate (plan §6.7 2.): three prompts from the moderator, four lines each (one each from the NPCs' own mouths). q 0–1. */
export const DEBATE = [
    { ask: "Candidates: the parking situation. Go.", opts: [
        { t: "🅿️ \"Paint the lines closer. Ten more spots a block.\"", q: 1 },
        { t: "🚀 \"Parking on the roofs. Hear me out.\"", q: 0.3 },
        { t: "🚶 \"Walk. It's good for you.\"", q: 0.1 },
        { t: "🙃 \"What parking situation?\"", q: 0 }], npc: { kugelman: "A ribbon for every parking spot!", blechman: "SLOW. DOWN. Then park.", marxdani: "The People's Parking Lot! One lot. Everyone shares.", pickleman: "Recount the parking spots. I think there are more." } },
    { ask: "The pigeons. They want the bench. Your plan?", opts: [
        { t: "🪶 \"A bench for the pigeons, a bench for us. Two benches.\"", q: 1 },
        { t: "🥖 \"Feed them. Win them over.\"", q: 0.5 },
        { t: "📣 \"The bench is OURS.\"", q: 0.3 },
        { t: "🐦 \"I'll negotiate with their leader.\"", q: 0.6 }], npc: { kugelman: "I'll cut a ribbon on a pigeon bench. Twice.", blechman: "Pigeons can cross the street ONLY at the crosswalk.", marxdani: "The pigeons ARE the People.", pickleman: "I demand a recount of the pigeons." } },
    { ask: "Closing statements. Thirty seconds. Make the kugel proud.", opts: [
        { t: "🏘️ \"I know every street. I've parked on most of them.\"", q: 1 },
        { t: "🥧 \"A kugel in every oven. That's it. That's the speech.\"", q: 0.8 },
        { t: "😬 \"Please vote for me. Please.\"", q: 0.2 },
        { t: "📜 \"Read my plan. It's forty pages. In triplicate.\"", q: 0.3 }], npc: { kugelman: "Kugelman! It's like kugel, but a man!", blechman: "I've stopped traffic for thirty years. I can stop anything.", marxdani: "Everything for everyone. Eventually.", pickleman: "Last time I lost by three. THREE." } },
];

// ── the door calls (the engine's: staged like the cop's — a resident out front, her pick, their answer) ──
const signer = (who, cast, ask, idle, okSay, wellSay, badSay, fact) => ({
    id: "sign_" + cast + who.length, emoji: "📝", name: "A signature", min: 1, max: 1, at: "door", who,
    stage: { cast, idle, prop: "notes", lulu: { well: "show", okay: "nod", bad: "shrug" } },
    ask, opts: [
        { t: "📝 \"One signature. It gets me on the ballot.\"", q: "well", say: wellSay, fact },
        { t: "🍪 \"Sign, and I'll fix your street\"", q: "okay", say: okSay },
        { t: "😤 \"Just sign. I'm in a hurry.\"", q: "bad", say: badSay },
    ] });
const canvass = (id, who, cast, ask, idle, opts) => ({ id, emoji: "🗳️", name: "Knock for votes", min: 2, at: "door", who, stage: { cast, idle, prop: "notes", lulu: { well: "point", okay: "nod", bad: "shrug" } }, ask, opts });

const candidate = {
    id: "candidate", name: "Candidate for mayor", icon: "🗳️", color: "#1565C0",
    home: { spot: "cityhall", room: "cityhall", hot: "", who: "Mr. Stempler", place: "city hall" },
    region: ["us"], adult: false, public: false,
    ways: ["election"], noRank: true, noPay: true,
    need: {},
    ranks: [
        { name: "Petitioning", title: "" },
        { name: "On the ballot", title: "" },
        { name: "On the ballot", title: "" },
        { name: "On the ballot", title: "" },
        { name: "On the ballot", title: "" },
    ],
    shift: { mins: [7, 10], calls: [3, 4] },
    pay: [[0, 0], [0, 0], [0, 0], [0, 0], [0, 0]],
    uniform: UNI,
    strikes: { seen: 1, convicted: 2, envelope: 3 },
    players: { look: true, light: [], heavy: [] },
    unit: "doors",
    L: {
        clockIn: "The clipboard's ready. Doors, doors, doors.",
        clockOut: "Back at City Hall. Good round.",
        promoted: () => "",
        fired: "Your name's off the ballot.",
        quitAsk: "Drop out of the race? The fee stays with City Hall.",
        quitYes: "🗳️ Yes, drop out",
        quitSaid: "🗳️ You're out of the race. The posters come down by morning.",
    },
    calls: [
        signer("Mrs. {name}", "woman", "A petition? For MAYOR? You? Well… what's in it for my street?", ["look", "gab"],
            "\"Fix my street, I sign.\" She signs. Big loopy letters. Then she adds her sister.", "She reads every word. Twice. Then she signs. \"Good luck, Mayor.\"",
            "\"In a HURRY? To be MAYOR?\" The door closes. Gently, but it closes.", ["block", "trusted"]),
        signer("Mr. {name}", "man", "I'm in the middle of dinner. What is it? A petition? For what?", ["sigh", "look"],
            "\"Fine. Fine!\" He signs with a fork. It counts.", "He nods slowly. \"About time somebody local.\" He signs.",
            "\"I'm EATING.\" He shuts the door. The kugel smelled great.", ["block", "trusted"]),
        signer("Bubbe {name}", "bubbe", "A petition! Come in, come in. No? Then sit on the step. Who are you running against?", ["gab", "nod"],
            "\"Promise me a bench.\" You promise. She signs. Then she pinches your cheek.", "\"Mayor! Like my late husband always wanted to be.\" She signs, very slowly, in pen.",
            "\"In a hurry? Mayors don't hurry.\" She waves you off. Kindly. Firmly.", ["block", "generous"]),
    ],
    radio: ["📋 Next door. Smile. Clipboard up.", "📋 A signature is a signature. Even in crayon.", "📋 Knock knock. Who's there? The next mayor."],
};
// the canvass calls (rank 2 = on the ballot): a household that's won over puts her sign on its lawn
candidate.calls.push(
    canvass("knock_mom", "Mrs. {name}", "woman", "You're running? I've seen your posters. What will you do about the cars that speed down our block?", ["gab", "point"], [
        { t: "🚸 \"A crossing guard on every corner\"", q: "well", say: "\"Every corner?\" Her face lights up. \"Put a sign on my lawn. A big one.\"", fact: ["block", "trusted"] },
        { t: "🐢 \"Speed bumps. Lots.\"", q: "okay", say: "\"Hm. My husband hates speed bumps.\" She thinks. \"I'll think.\"" },
        { t: "🏎️ \"I speed too, honestly\"", q: "bad", say: "\"YOU speed?\" She looks at your car. She looks at you. The door closes." }]),
    canvass("knock_dad", "Mr. {name}", "man", "A candidate! At my door! Quick — what's your position on the trash pickup? It's at SIX A.M.", ["sigh", "look"], [
        { t: "⏰ \"Pickup at nine. Like a human.\"", q: "well", say: "\"NINE!\" He shakes your hand twice. \"The sign goes right here. By the tulips.\"", fact: ["block", "trusted"] },
        { t: "🗑️ \"I'll look into it\"", q: "okay", say: "\"Look into it. Sure.\" He's heard that before. But he's smiling." },
        { t: "😴 \"Six a.m. is fine?\"", q: "bad", say: "\"FINE?\" He goes back inside to be angry at the trash." }]),
    canvass("knock_bubbe", "Bubbe {name}", "bubbe", "Sit, sit. You want my vote? First you eat. Then: what about the bench outside the bakery? The pigeons TOOK it.", ["gab", "nod"], [
        { t: "🪑 \"Two benches. One for them, one for you.\"", q: "well", say: "\"Two!\" She claps. \"Yankel! Put the girl's sign on the lawn!\" Yankel puts the sign on the lawn.", fact: ["block", "generous"] },
        { t: "🍪 Eat the rugelach first", q: "okay", say: "You eat. It's wonderful. She still hasn't decided. She gives you a bag for the road." },
        { t: "🐦 \"The pigeons have rights too\"", q: "bad", say: "\"RIGHTS?\" She takes the rugelach back. All of it." }]),
    canvass("knock_teen", "{name} (16)", "kid", "My mom says I can't vote yet. But I can TELL people. What's in it for us?", ["look", "shrug"], [
        { t: "🏀 \"Lights on the court till ten\"", q: "well", say: "\"TEN?\" He runs inside. You hear him tell the whole house. The sign goes up.", fact: ["block", "wild"] },
        { t: "📚 \"A quieter library\"", q: "okay", say: "\"It's already quiet. Too quiet.\" He shrugs. \"Maybe.\"" },
        { t: "🧹 \"Earlier curfews\"", q: "bad", say: "He closes the door very slowly, staring at you the whole time." }]),
);

const mayor = {
    id: "mayor", name: "Mayor", icon: "🏛️", color: "#263238",
    home: { spot: "cityhall", room: "cityhall", hot: "", who: "Your secretary", place: "city hall" },
    region: ["us"], adult: false, public: true,
    indoor: true, quietIn: true, noRank: true, noPay: true,
    ways: ["election"],
    need: {},
    ranks: [
        { name: "Mayor", title: "Mayor" },
        { name: "Mayor", title: "Mayor" },
        { name: "Mayor", title: "Mayor" },
        { name: "Mayor", title: "Mayor" },
        { name: "Mayor", title: "Mayor" },
    ],
    shift: { mins: [6, 9], calls: [3, 4] },
    pay: [[0, 0], [0, 0], [0, 0], [0, 0], [0, 0]],
    uniform: MAYOR_UNI,
    strikes: { seen: 1, convicted: 2, envelope: 3 },
    players: { look: true, light: [], heavy: [] },
    unit: "papers",
    L: {
        clockIn: "",
        clockOut: "The desk is clear. For now.",
        promoted: () => "",
        fired: "The office is the town's again.",
        quitAsk: "Resign as mayor? The town goes back to the old mayor at once.",
        quitYes: "🏛️ Yes, I resign",
        quitSaid: "🏛️ You resigned. The portrait comes down. The old one goes back up. It's a little crooked.",
    },
    // the office hours' papers (mayoroffice.js runs them; the decree is first whenever the week has none)
    calls: [
        { id: "decree", emoji: "📜", name: "The decree of the week", min: 1, kind: "decree", who: "{sec}", stage: { cast: "woman", idle: ["look", "nod"], lulu: { well: "write", okay: "nod", bad: "shrug" } }, ask: "", opts: [] },
        { id: "letter", emoji: "✉️", name: "A letter from a resident", min: 1, who: "{sec}", stage: { cast: "woman", idle: ["look"], lulu: { well: "write", okay: "nod", bad: "shrug" } },
          ask: "A letter. \"Dear Mayor. The streetlight outside my house blinks. In Morse code. It says HELP.\" What do we write back?",
          opts: [
            { t: "💡 \"Fixed by Thursday. Signed, the Mayor.\"", q: "well", say: "She types it, beaming. \"A REAL answer. The town's going to faint.\"", fact: ["hall", "trusted"] },
            { t: "📐 \"We've formed a Streetlight Committee\"", q: "okay", say: "\"A committee.\" She types it. \"Very mayoral.\"" },
            { t: "🔦 \"Have you tried a flashlight?\"", q: "bad", say: "She stops typing. She looks at you. She types it anyway, very slowly." } ] },
        { id: "press", emoji: "🗞️", name: "The Shmooze on the phone", min: 1, who: "Yenta Kvetchman", stage: { cast: "woman", idle: ["gab", "point"], lulu: { well: "gab", okay: "nod", bad: "facepalm" } },
          ask: "Yenta Kvetchman, the Shmooze. Madam Mayor. Your decree. People have QUESTIONS. Mostly me. Comment?",
          opts: [
            { t: "😌 \"It's working. Look outside.\"", q: "well", say: "\"Look outside,\" she repeats, writing. \"Confident. I hate it. I'll print it.\"", fact: ["street", "trusted"] },
            { t: "🙋 \"Ask me again next week\"", q: "okay", say: "\"Next week. I'll hold you to it. I hold everyone to everything.\"" },
            { t: "📵 \"No comment\"", q: "bad", say: "\"NO COMMENT.\" She's thrilled. That's the headline." } ] },
        { id: "envelope", emoji: "✉️", name: "A visitor with an envelope", min: 1, who: "Mendel Brick", kind: "envelope", stage: { cast: "man", idle: ["look", "point"], lulu: { well: "no", okay: "nod", bad: "take" } },
          ask: "Mendel Brick, Brick by Brick Realty. Madam Mayor, I'd LOVE a decree about… parking garages. Here's a small contribution. To the Kugel Fund.",
          opts: [
            { t: "🙅 \"Put it away, Mendel.\"", q: "well", say: "He puts it away. Slowly. \"You're the first mayor to say that. I'm scared.\"", fact: ["hall", "trusted"] },
            { t: "🤔 \"I'll think about garages\"", q: "okay", say: "\"Think! Thinking is free.\" He winks. You did not ask for the wink." },
            { t: "✉️ Take the envelope", q: "bad", say: "It's thick. It's warm. Mendel smiles like a man who owns a lot of garages.", envelope: true } ] },
    ],
    // a found-out envelope (the Shmooze, a few played days later): the decree is undone; two in a term = the hearing
    envelope: { coins: 40, foundDays: [1, 4], odds: 0.5, charge: "BRIBERY" },
    radio: [],
};

export { candidate, mayor };
export default mayor;
