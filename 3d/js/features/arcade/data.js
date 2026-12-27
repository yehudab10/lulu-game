// features/arcade/data.js — 🕹️ DOVID & BUBBE'S: every name, line, price and number of the arcade (tune freely).
//
// THE MONEY (AGENTS golden rule 5 — no repeatable free coins): coins go IN (the game card, a SINK); the games pay TICKETS
// only; tickets buy PRIZES only — they never turn into coins and a prize never sells for coins. ALL SKILL: no chance wheel,
// no coin pusher, no bets, no random payout (what a game pays is a pure function of how she played: TICKETS below). Not
// gambling → not behind ctx.adult; the same on the web and in the iPhone app.
// The games are ORIGINAL games in the classic arcade genres under the house's own cabinet names (their own art, rules,
// sounds) — never a copy of any named game.

import { restWord } from "../seasons/restword.js";
export const ID = "arcade";
export const NAME = "Dovid & Bubbe's";
export const TAG = "games · tickets · prizes";

/** The front: the papered COMING SOON front of Avenue M (south side) nearest this town-local spot — across the avenue
 *  from East Midwood Lanes (storefronts/data.js › ARCADE says the same; storefronts/assign.js keeps it for us). */
export const FRONT = { town: "midwood", list: "avem", x: 104, z: -74, r: 6.5 };

/** 💳 THE GAME CARD: coins → credits (a sink; the bigger loads carry a few bonus credits — credits only play games). */
export const CARD = {
    loads: [{ coins: 20, credits: 20 }, { coins: 50, credits: 55 }, { coins: 100, credits: 120 }],
    max: 999,                 // (credits on the card, at most)
};

/** The four games of stage 1 — `cost` in credits a game. */
export const GAMES = {
    roller: { id: "roller", name: "ROLL-A-LATKE", short: "Roll-a-Latke", cost: 4, color: "#FF9F1C", hint: "Roll the ball up the ramp into the rings" },
    hoops: { id: "hoops", name: "NOTHING BUT NOSH", short: "Nothing But Nosh", cost: 4, color: "#FF4F9A", hint: "Sink baskets before the clock runs out" },
    claw: { id: "claw", name: "KVETCH-A-CLAW", short: "Kvetch-a-Claw", cost: 6, color: "#6FE3FF", hint: "Steer the claw, drop it, grab a plush" },
    bop: { id: "bop", name: "BOP-A-BOBKA", short: "Bop-a-Bobka", cost: 3, color: "#7CFF6B", hint: "Bop the bobkas. Never the challah" },
};

/** Stage 2's machines — `cost` in credits a game (both players pay their own in a head-to-head). */
export const GAMES2 = {
    hockey: { id: "hockey", name: "SCHMEAR HOCKEY", short: "Schmear Hockey", cost: 5, color: "#6FE3FF", h2h: true },
    race: { id: "race", name: "CARPOOL KARTS", short: "Carpool Karts", cost: 5, color: "#FF4F9A", h2h: true },
    dance: { id: "dance", name: "SIMCHA STEPS", short: "Simcha Steps", cost: 4, color: "#7CFF6B", h2h: true },
};
/** What stage 2's games pay (tickets; a pure function of the result). A head-to-head WIN adds H2H_BONUS (tickets only). */
export const TICKETS2 = {
    hockey: (mine, won) => Math.max(1, mine * 2 + (won ? 16 : 0)),
    race: place => [30, 18, 10, 5][Math.max(0, Math.min(3, (place | 0) - 1))],
    dance: s => Math.max(1, Math.floor(Math.max(0, s) / 6) + (s >= 150 ? 8 : 0) + (s >= 240 ? 16 : 0)),
};
export const H2H_BONUS = 10;
/** Stage 3's machines. */
export const GAMES3 = {
    stacker: { id: "stacker", name: "TOWER OF BABKA", short: "Tower of Babka", cost: 4, color: "#FFE14F" },
    squirt: { id: "squirt", name: "SELTZER SQUIRT", short: "Seltzer Squirt", cost: 3, color: "#6FE3FF" },
    pinball: { id: "pinball", name: "PINBALABUSTA", short: "Pinbalabusta", cost: 4, color: "#FF4F9A" },
};
/** What they pay (tickets; pure). The stacker's top row is THE JACKPOT. */
export const TICKETS3 = {
    stacker: rows => (rows >= 12 ? 300 : rows >= 8 ? 40 + (rows - 8) * 10 : Math.max(1, rows * 2)),
    squirt: (won, fill) => (won ? 25 : Math.max(1, Math.floor(fill * 10))),
    pinball: s => Math.max(1, Math.floor(s / 150) + (s >= 3000 ? 10 : 0) + (s >= 6000 ? 20 : 0)),
};
/** 🏆 THE TOP SHELF: a working mini cabinet for a home of her own (a Tower of Babka that sits on her shelf — she plays it
 *  there, for fun; it pays nothing). Weeks of tickets. Its own glass case at the end of Dovid's counter. */
export const TOP_SHELF = { id: "minicab", kind: "decor", slot: "shelf", opt: "arcade_minicab", t: 10000, name: "A real mini cabinet (it plays!)", look: "minicab" };
/** 🍂 Seasonal prizes: on the wall only in their season (the seasons calendar's month / day). */
export const SEASONAL = [
    { id: "snowman", kind: "decor", slot: "shelf", opt: "arcade_snowman", t: 500, name: "Snowman plush (winter only)", look: "snowman", when: d => [11, 0, 1].includes(d.getMonth()) },
    { id: "crown", kind: "clothes", piece: "arcade_crown", t: 600, name: "Purim party crown", look: "crown", when: (d, day) => !!(day && (day.purim || day.id === "purim")) || d.getMonth() === 2 },
    { id: "scarf", kind: "pet", item: "arcadeScarf", t: 400, name: "Winter scarf (for a pet)", look: "scarf", when: d => [11, 0, 1].includes(d.getMonth()) },
    { id: "beachball", kind: "decor", slot: "rug", opt: "arcade_beachrug", t: 450, name: "Beach-towel rug (summer only)", look: "beachball", when: d => [5, 6, 7].includes(d.getMonth()) },
];
/** 🎂 A birthday party in the corner: some days (seeded by the date — the same for everyone), always Sunday afternoons. */
export const PARTY = { names: ["Chaya", "Moishy", "Raizy", "Dovi", "Shayna", "Ari"], ages: [6, 7, 8, 9, 10], from: 11, to: 18, chance: 0.35 };
export const JACKPOT = { secs: 6, every: 60 };      // (the show's length; a jackpot event at most once a minute from one player)
/** The house's karts (Carpool Karts, alone): who's in the other three. */
export const RACERS = ["You", "Ima's minivan", "Bubbe's Buick", "Shmerel's van"];
/** Simcha Steps' songs: tracks of the radio's SIMCHA 101.3 (features/hustle) — each one's tempo + first beat MEASURED from
 *  the track itself (ffmpeg + an onset envelope's autocorrelation, 2026-12-18). */
export const SONGS2 = [
    { src: "assets/music/merge-left.mp3", title: "Mazel Tov, Merge Left", bpm: 150.0, offset: 0.186 },
    { src: "assets/music/table-nine.mp3", title: "Table Nine", bpm: 126.25, offset: 0.023 },
    { src: "../wedding.mp3", title: "Siman Tov (Turbo Hora Mix)", bpm: 141.75, offset: 0.163 },
];

/** What a game pays, in tickets — a pure function of her score (no dice). Every game pays at least 1 (a thank-you ticket). */
export const TICKETS = {
    roller: s => Math.max(1, Math.floor(s / 20) + (s >= 300 ? 8 : 0) + (s >= 450 ? 20 : 0)),
    hoops: s => Math.max(1, Math.floor(s / 2) + (s >= 40 ? 6 : 0) + (s >= 60 ? 15 : 0)),
    bop: s => Math.max(1, Math.floor(Math.max(0, s) / 2) + (s >= 30 ? 6 : 0) + (s >= 45 ? 14 : 0)),
    claw: () => 0,            // (the claw pays the plush it grabs — nothing else)
};

/** The rules' numbers. */
export const TUNE = {
    roller: { balls: 9, rings: [50, 40, 30, 20, 10], cup100: 100 },
    hoops: { secs: 40, lastSecs: 10, moveAt: 20, reload: 0.45 },
    bop: { secs: 30, holes: 6 },
    claw: { secs: 25, drops: 1 },
    countRate: 60,            // (tickets a second through the counting machine — it's a show)
};

/** 🏆 THE PRIZE WALL — things she can't get anywhere else. kind: "decor" (her room in a home of her own: features/decor's
 *  earned options) · "clothes" (features/clothes `prize` pieces) · "pet" (features/pets wear) · `t` = tickets.
 *  shelf: 0 (the low shelf) … 3 (the top); the wall is built from these rows (prizes.js draws each `look`). */
export const PRIZES = [
    // ── shelf 0: the small stuff ──
    { id: "poster", kind: "decor", slot: "art", opt: "arcade_poster", t: 150, shelf: 0, name: "The Dovid & Bubbe's poster", look: "poster" },
    { id: "pickle", kind: "decor", slot: "shelf", opt: "arcade_pickle", t: 250, shelf: 0, name: "The big pickle plush", look: "pickle" },
    { id: "headband", kind: "clothes", piece: "arcade_headband", t: 300, shelf: 0, name: "Pixel headband", look: "headband" },
    { id: "bandana", kind: "pet", item: "arcadeBandana", t: 350, shelf: 0, name: "Pixel bandana (for a pet)", look: "bandana" },
    { id: "score", kind: "decor", slot: "art", opt: "arcade_score", t: 400, shelf: 0, name: "Her high score, framed", look: "score" },
    // ── shelf 1 ──
    { id: "ticketrug", kind: "decor", slot: "rug", opt: "arcade_ticketrug", t: 450, shelf: 1, name: "The ticket-roll rug", look: "ticketrug" },
    { id: "bowtie", kind: "pet", item: "arcadeBowtie", t: 450, shelf: 1, name: "Joystick bow tie (for a pet)", look: "bowtie" },
    { id: "shades", kind: "clothes", piece: "arcade_shades", t: 500, shelf: 1, name: "Ticket-stub shades", look: "shades" },
    { id: "rug", kind: "decor", slot: "rug", opt: "arcade_rug", t: 600, shelf: 1, name: "Pixel-heart rug", look: "rug" },
    { id: "collar", kind: "pet", item: "arcadeCollar", t: 600, shelf: 1, name: "Golden-ticket collar (for a pet)", look: "collar" },
    // ── shelf 2 ──
    { id: "lava", kind: "decor", slot: "lamp", opt: "arcade_lava", t: 700, shelf: 2, name: "Rocket lava lamp", look: "lava" },
    { id: "tee", kind: "clothes", piece: "arcade_tee", t: 800, shelf: 2, name: "The D&B crew top", look: "tee" },
    { id: "squad", kind: "decor", slot: "shelf", opt: "arcade_squad", t: 900, shelf: 2, name: "The Nosh Squad plushies", look: "squad" },
    { id: "sweater", kind: "pet", item: "arcadeSweater", t: 900, shelf: 2, name: "High-score sweater (for a pet)", look: "sweater" },
    { id: "pixel", kind: "decor", slot: "art", opt: "arcade_pixel", t: 1000, shelf: 2, name: "Pixel Lulu, framed", look: "pixel" },
    // ── shelf 3: the big ones ──
    { id: "sneakers", kind: "clothes", piece: "arcade_sneakers", t: 1100, shelf: 3, name: "Light-up sneakers", look: "sneakers" },
    { id: "gumball", kind: "decor", slot: "shelf", opt: "arcade_gumball", t: 1200, shelf: 3, name: "A gumball machine (it works)", look: "gumball" },
    { id: "bag", kind: "clothes", piece: "arcade_bag", t: 1300, shelf: 3, name: "Claw-machine backpack", look: "bag" },
    { id: "joystick", kind: "decor", slot: "lamp", opt: "arcade_joystick", t: 1500, shelf: 3, name: "Neon joystick sign", look: "joystick" },
    { id: "jacket", kind: "clothes", piece: "arcade_jacket", t: 2000, shelf: 3, name: "The Prize Counter jacket", look: "jacket" },
];
export const prizeById = id => PRIZES.find(p => p.id === id) || null;

/** The claw's plushies (what's in the glass — the prize in it is the prize: the first one she grabs puts the claw-machine
 *  plushies on her shelf, every one after is hers to keep — counted, and given away to a kid if she likes). */
export const PLUSH = [
    { id: "pickle", name: "a pickle plush", c: "#7CB342", c2: "#AED581" },
    { id: "bagel", name: "a bagel plush", c: "#D7A15B", c2: "#F3D9A8" },
    { id: "latke", name: "a latke plush", c: "#C98B3A", c2: "#E8B96B" },
    { id: "fish", name: "a gefilte fish plush", c: "#ECE3C8", c2: "#FF8A65" },
    { id: "bobka", name: "a bobka plush", c: "#6D4C41", c2: "#A1887F" },
];

/** The people. */
export const STAFF = {
    dovid: { key: "npcMan", name: "Dovid", colors: { Shirt: "#7B1FA2", Pants: "#263238" } },       // (behind the prize counter)
    bubbe: { key: "npcWoman", name: "Bubbe Raizy", colors: { Top: "#E91E63", Skirt: "#311B92" } },  // (on her stool by the counting machine)
};
/** Who's playing when she walks in (the room's people — a few at the machines, one kid always at the claw). */
export const PLAYERS = [
    { id: "p1", key: "npcKid", name: "Yanky (9)", at: "roller3", colors: { Top: "#29B6F6", Pants: "#37474F" } },
    { id: "p2", key: "npcMan", name: "Mr. Feld", at: "hoops1", colors: { Shirt: "#455A64", Pants: "#212121" } },
    { id: "p3", key: "npcWoman", name: "Malky", at: "video0", colors: { Top: "#00897B", Skirt: "#263238" } },
    { id: "p4", key: "npcKid", name: "Shimi (7)", at: "video2", colors: { Top: "#FFB300", Pants: "#3E2723" } },
    { id: "p5", key: "npcKid", name: "Esti (8)", at: "bop1", colors: { Top: "#EC407A", Skirt: "#4A148C" } },
];
/** The upright video cabinets along the middle — the house's own games (stage 2–3 make more of the room playable). */
export const VIDEO = [
    { id: "video0", name: "GALAXY GEFILTE", c: "#7C4DFF", art: "space" },
    { id: "video1", name: "PAC-A-LUNCH", c: "#FFD600", art: "maze" },
    { id: "video2", name: "STREET SCHMOOZER", c: "#FF1744", art: "fight" },
    { id: "video3", name: "DONKEY KUGEL", c: "#00E676", art: "climb" },
];

export const LINES2 = {
    challenge: (who, game) => `${who} wants a game of ${game}! The machine's waiting.`,
    waiting: who => `Waiting for ${who}…`,
    accepted: who => `${who} is in! Here we go.`,
    declined: "Nobody came. Bubbe says: their loss.",
    hockeyWin: ["SCHMEARED!", "Mendy is devastated. Mendy will be fine.", "That wrist! Where did that come from?"],
    hockeyLose: ["Mendy does a little dance. It's not a good dance.", "Next time, mammele. The puck is fickle."],
    raceWin: "FIRST! Ahead of the minivan! Ima would be so proud. And worried.",
    raceLose: "The Buick passed you. The BUICK.",
    danceGreat: "Bubbe saw that. Bubbe is clapping. Bubbe never claps.",
    board: "Today's best",
    jackpot: "JACKPOT! JACKPOT! Bubbe, the BELL!",
    jackpotOther: "Somebody hit the JACKPOT on the Tower of Babka!",
    minor: "The minor prize! Forty tickets! Keep climbing next time!",
    squirtWin: "POP! First balloon! Malky is NOT taking it well.",
    squirtLose: "Yanky's balloon popped first. He's doing a lap of honor.",
    pinball: n => `${n.toLocaleString("en-US")} ${+(n.toLocaleString("en-US")) === 1 ? "point" : "points"}! The pinball wizard of Avenue M!`,
    party: n => `Happy birthday, ${n}! Have some cake, sweetheart!`,
    partySing: ["🎵 Happy birthday to youuu! 🎵", "🎵 Mazel tov, mazel tov! 🎵", "Who wants cake? EVERYBODY wants cake!", "Can we play the claw? PLEASE?"],
    topShelf: "The top shelf. Ten thousand tickets. People have tried. People have cried. Bubbe cried. She was happy.",
    minicab: "*the mini cabinet's tower climbs* …it plays! It really plays!",
};
export const LINES = {
    hello: ["Welcome to Dovid & Bubbe's! Load a card, play anything, win tickets. The prizes are behind me. Look, don't touch. Then touch.",
        "Hello hello! Card's by the door. Tickets come out the machines. Bubbe counts them. I hand out the good stuff.",
        "You came! Bubbe, she came! …Bubbe's busy. She's counting."],
    noCard: "No credits on the card, sweetheart. The card machine's by the door. It takes coins. It LOVES coins.",
    cardHello: "💳 The FUN CARD. Coins go in, credits come out. Credits play the games.",
    cardBroke: "*the card machine beeps sadly* Not enough coins in her pocket for that one.",
    cardFull: "The card's full! Go play something. Please. It's begging.",
    loose: n => `${n} loose tickets! Bubbe's counting machine is right there. Feed it!`,
    countDone: n => `${n} ${+n === 1 ? "ticket" : "tickets"}! On the card. Bubbe says you're a natural.`,
    nothingToCount: "Nothing to count, mammele. Go win some!",
    leaveCount: n => `*Bubbe catches her at the door* ${n} ${+n === 1 ? "ticket" : "tickets"}?! Not on MY watch. *runs them through the machine* There. On the card.`,
    prizeHello: ["Tickets for treasures! Point at anything. Anything you can afford, I mean.", "Every prize on this wall is one of a kind. Well. One of a kind PER PERSON.",
        "The top shelf? Those are for legends. Or for people who come every day. Same thing."],
    prizeGot: name => `${name}! Excellent choice. I'd have picked the same. I'm Dovid. I have taste.`,
    prizeShort: n => `${n} more ${+n === 1 ? "ticket" : "tickets"} for that one. Go win them! I'll hold it. I won't hold it. But it'll be here.`,
    prizeOwned: "You already have that one! One each. House rule. Bubbe's rule, actually.",
    prizeNoPet: "That one's for a pet. Bring one home first, then come back for it!",
    get closedShabbos() { return restWord("Dovid & Bubbe's is closed for Shabbos. The machines are resting. So is Bubbe."); },
    clawWin: p => `*the claw drops ${p} down the chute* SHE GOT ONE!`,
    clawMiss: ["*the claw closes on nothing* …it was RIGHT there.", "*the plush slips off the prong* So close. The claw is honest. It's just shy.", "*grabs air* The air was nice, at least."],
    clawSlip: "*it lifts… it wobbles… it drops* The grip was on the edge. Dead center next time!",
    kidThanks: ["For ME? *hugs it* I'm naming it after you!", "*eyes wide* REALLY? Thank you thank you thank you!"],
    great: ["WOW!", "Look at that!", "Legend!", "That's going on the board!"],
    roller100: "*the 100 cup lights up* ONE HUNDRED!",
    bopChallah: "*BONK* …that was Bubbe's challah. She saw.",
    videoWatch: ["*doesn't look away from the screen* Shh. Level nine.", "*mashing buttons* I'm SO close to the gefilte boss.", "*eyes on the screen* You can play when I lose. I don't lose."],
};

/** Badges (features/meta) — and the stats they read. */
export const BADGES = [
    { id: "arcadeFirst", icon: "🎟️", name: "Ticket Taker", desc: "Win tickets at Dovid & Bubbe's", stat: "arcadeTickets", n: 1 },
    { id: "arcadePrize", icon: "🧸", name: "Prize Counter Regular", desc: "Trade tickets for a prize at Dovid & Bubbe's", stat: "arcadePrizes", n: 1 },
    { id: "arcadeClaw", icon: "🦾", name: "The Claw Whisperer", desc: "Win a plush from the Kvetch-a-Claw", stat: "arcadeClaw", n: 1 },
];
