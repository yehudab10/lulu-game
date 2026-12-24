// features/roadster/places-data.js — 🛸 the three places it has of its own: GETZEL'S FIELD (where it may fly), THE LAUNCH EVENING (people with too much money) and THE NIGHT
// SHIFT (the prototype, taken off the floor): their numbers and their words. Pure (tests import it in node). Nothing here pays a coin.
const pr = n => Math.round(n).toLocaleString("en-US");

// ── the field: u = metres along it from its middle, d = metres from the road's middle ──
export const FIELD = {
    lap: 9130, u0: -172, u1: 190, d0: 12.5, d1: 63, laneA: 26, laneB: 48, start: -122,
    hoops: [{ u: -78, d: 26, y: 2.6, dir: 1 }, { u: -36, d: 26, y: 4.6, dir: 1 }, { u: 98, d: 27, y: 2.9, dir: 1 }, { u: 86, d: 48, y: 3.4, dir: -1 }, { u: 26, d: 47, y: 5.2, dir: -1 }],
    r: 3.1, carts: [20, 26, 32, 38, 44], cartTop: 2.35, cross: { u: -66, d: 48, r: 7 }, pole: { u: 138, d: 37 }, man: { u: -122, d: 35 }, cow: { u: -66, d: 58 },
    miss: 2, cart: 3, land: { soft: 0, ok: 1, hard: 2.5, bad: 5, lost: 5, drove: 4 }, off: 2, giveUp: 90, rivals: [["GETZEL, '94", 27], ["THE CHICKEN", 36], ["MRS. GETZEL (ANGRY)", 41]],
};
/** The clock and what it adds to it. r = { t, miss, carts, land: "soft"…, off: how far from the middle of the cross (m) } → seconds */
export const fieldTime = r => +(r.t + r.miss * FIELD.miss + r.carts * FIELD.cart + (FIELD.land[r.land] != null ? FIELD.land[r.land] : 0) + (r.off > FIELD.cross.r ? FIELD.off : 0)).toFixed(1);
export const FL = {
    name: "Getzel's Field", sub: "nothing flies here", sign: ["GETZEL'S FIELD", "NOTHING FLIES · RIGHT"], barn: "NOTHING FLIES HERE", who: "Getzel", emoji: "👨‍🌾",
    hi: ["It says nothing flies here. That's so nobody comes to look. Go! Fly! Around the carts, through the hoops, down on the cross.", "The police don't come in here. They came in once. The cow sat on the car."],
    other: ["That one stays down. I can tell. I had one that stayed down.", "Lovely car. Does it do anything? Mine did something. Once."],
    walk: ["In '94 I flew from here to there. *points at the barn* You can still see where.", "The cow doesn't look up any more. She's seen it."],
    go: ["GO! Mind the kugel!", "GO! Up is up!", "GO! The chicken did it in thirty-six!"], hoop: ["THROUGH!", "Through the middle!", "Like a thread!"], missed: ["That was a hoop. It's still a hoop.", "Around isn't through."], cart: ["MY KUGEL!", "That one was potato!"],
    over: "Over five carts. The kugel didn't even get cold.", cross: { soft: "On the cross, and she never stopped chewing.", ok: "Down! On the cross! In one piece!", hard: "On the cross. In the cross. We'll paint it again.", bad: "The cross is flat now. It was flat before.", far: "The cross is over THERE. It's painted. It's big.", drove: "You DROVE there. On the ground. Like a tractor." },
    best: "THE BEST YET! I'm writing it on the barn! With a W!", beat: n => `Faster than ${n}. I'll have to tell them.`, slow: "Not bad. The chicken was faster. The chicken was running away.", record: "Faster than ME. In '94. …Don't tell my wife you saw me cry.",
    chip: (t, a, n) => [`${t} s`, a < n ? `hoop ${a + 1} of ${n}` : "down on the cross"],
};

// ── the launch evening ──
export const EVE = {
    from: 19.5, to: 23.4, every: 2, ticket: 2500, more: 3000, kugel: 0.5, start: 110000, step: 10000, jump: 30000,
    // what the others will go to, by how SHE landed it: the better she flies, the dearer it gets
    limit: { bad: [126000, 150000], hard: [138000, 168000], ok: [158000, 200000], soft: [185000, 245000] }, carts: [-12, -6, 0, 6, 12], run: 112, talk: { bad: 0.93, hard: 0.95, ok: 0.99, soft: 1.06 },
};
export const RIVALS = [
    { id: "pearls", name: "Mrs. Feather", emoji: "👒", key: "npcWoman", colors: { Top: "#6A1B5D", Bottom: "#3A1238", Hair: "#C9B08A" }, bid: ["My driver needs something to cry in.", "It'll go with the curtains.", "I'll take it. What is it?"], near: "*touches every pearl, one after the other*", out: "The curtains have had enough." },
    { id: "phones", name: "The man with two phones", emoji: "📱", key: "npcMan", colors: { Top: "#22303C", Bottom: "#161B22", Hair: "#20160F" }, bid: ["*into one phone* Buy. *into the other* Sell.", "Both phones say yes.", "I'm on a call. I'm bidding on it."], near: "*one of the phones is crying*", out: "My phones aren't talking to each other." },
    { id: "hat", name: "The hat", emoji: "🎩", key: "npcMan", colors: { Top: "#4E342E", Bottom: "#2A1C18", Hair: "#9E9E9E" }, bid: ["*the hat nods*", "*the hat nods, a little slower*", "*nobody has seen what's under the hat*"], near: "*the hat is sweating*", out: "*the hat goes home without him*" },
];
export const ZL = {
    door: { who: "The young man with the list", emoji: "📋", hi: p => `It's an evening for people with too much money. Do you have too much? Tonight too much is ${pr(p)} coins.`, pay: p => `I have too much · ${pr(p)} coins`, kugel: "I'm with the kugel.", no: "I have just enough.", ok: "Welcome. The kugel is on the left. The future is on the right. Don't mix them up.",
        kugelOk: "Finally! The kugel lady! They've been eating the napkins.", kugelNo: p => `The kugel is INSIDE. It came with its own lady. For you, now, it's ${pr(p)}.`, poor: "That's a normal amount of money. There's an evening for that too. It's called evening." },
    speech: ["Friends! They said a car can't fly. They were right! It can't! LOOK AT IT NOT FLYING!", "It will be ready in two years. It was ready in two years nine years ago. That's called consistency.", "Some of what you'll see tonight is live. I won't say which."],
    ask: "Now I need somebody from the audience! Somebody brave! Somebody with a will!", yes: "I have a will! I mean, I'm willing!", no: "I'll sit this one out.", nobody: "Nobody? Then the robot does it. The robot can't drive. That's why it's brave.",
    robot: "It already happened. You blinked. We have it recorded.",
    car: "Five kugel carts. You go in on this side and come out on that side. If there's kugel on it afterwards, it was live.", chip: ["Over the five carts", "hold LIFT before the first one"], late: "Were you waiting for them to move? They're CARTS.",
    after: { soft: "Like a feather! On a kugel! …Now everybody wants one. I'm sorry. For you.", ok: "It went up! It came DOWN! In the same place! Nobody's ever done both!", hard: "That sound was the applause. It was the suspension. It was both.", bad: "THAT was a landing test! It passed! The ground failed!", kugel: "The kugel was part of it! The kugel was ALWAYS part of it!" },
    sale: "There's one. There's always only one. I'm selling it tonight. Standing up. Before anybody sits down and thinks.", poor: p => `It starts at ${pr(p)}. For less than that there's a hat.`, again: "You HAVE one. So you clap. That's what it's for, from now on. You clap.",
    now: (p, who, t) => `${pr(p)} · ${who}. ${t}`, open: p => `Who gives me ${pr(p)}?`, up: p => `${pr(p)}`, high: p => `${pr(p)}, and yawn`, tell: "Say something about it, out loud", let: "Let them have it",
    told: { bad: ["It coughed on the way over. Did you hear it cough?", "*they heard it cough*"], hard: ["There's a noise. In the back. In the front too.", "*they're listening for the noise*"], ok: ["Honestly? My uncle's lawnmower goes higher.", "*somebody writes down 'lawnmower'*"], soft: ["It's terrible! Awful! Don't buy it!", "*they saw you smile the whole way over. Now they want it more*"] },
    going: ["Going…", "GOING…", "It's gone! It's yours! No giving it back! Is she smiling? Somebody get a picture of her NOT smiling, for later!"], lost: n => `Sold to ${n}! There'll never be another one. The next last one is in two days.`, short: "You don't have that. I can see it from here. I have a screen for it.", hat: "You didn't get a car. You get a hat. It says VISIONARY. It's a bit small.",
    post: "LAUNCH EVENING TONIGHT at the showroom. The last one ever. The last one was also the last one ever.", spot: "The launch evening", spotIn: "Reb Zev, on his box",
};

// ── the night shift: the thing under the tarp, off the floor ──
export const NIGHT = { from: 23.4, to: 5, seen: 0.75, strikes: 3, beam: { len: 15.5, half: 0.13, sweep: 0.62 }, fill: 3.4, empty: 0.35, hum: [3, 4, 5], wary: 3, hot: 6, plate: 9000, chaseHeat: 2, runCop: 26 };
export const NL = {
    spot: "The door. It's thinking", whoDoor: "The door", emoji: "🚪", hi: "HELLO. IT IS NIGHT. SAY WHAT YOU ARE.", buy: "A customer. I want to buy a car.", bye: "Nobody. Good night.", update: "I'm an update.", buyOk: "BUYING IS ALWAYS OPEN. WELCOME. I MISSED YOU. I MISS EVERYBODY. I'M A DOOR.", wary: "THE LAST UPDATE TOOK THE TARP OFF. I WILL BE WATCHING THIS ONE.",
    quiz: [
        { q: "WHAT DOES THE UPDATE FIX?", ok: "Nothing. It moves the buttons.", bad: ["Everything!", "The brakes."] },
        { q: "HOW LONG WILL IT TAKE?", ok: "Two minutes. (It's been two minutes for an hour.)", bad: ["Two minutes. Exactly.", "I'll be quick, I'm only taking one thing."] },
        { q: "WILL I STILL KNOW WHO I AM AFTERWARDS?", ok: "You'll have to sign in again.", bad: ["Of course, sweetie.", "You're a door."] },
        { q: "DO I HAVE TO AGREE TO SOMETHING?", ok: "To forty pages. Don't read them.", bad: ["No, it's free.", "Only to be quiet."] },
        { q: "CAN IT WAIT UNTIL MORNING?", ok: "You've pressed LATER ninety-one times.", bad: ["Sure! See you!", "No! The police come at— no."] },
    ], in_: "INSTALLING. PLEASE DO NOT TURN ME OFF.", wrong: "THAT IS NOT WHAT AN UPDATE SAYS.", kick: "I AM CALLING SOMEBODY. I DON'T KNOW WHO. I ONLY HAVE ONE NUMBER.",
    cars: "Their eyes are open.", seen: ["*blink*", "*one of the cars is looking at her*", "*bee-boop?*"], chip: { tarp: "The tarp", sub: (n, m) => (n ? `they looked ${n} of ${m} times` : "stay out of the light") }, air: "Fill its tank (it hisses)", airOn: "Filling", airDone: "Full. It hiccuped.", wall: "THE AIR",
    man: { sleep: ["zzz… not a salesman… zzz", "zzz… swept it… swept it twice…"], half: "*opens one eye* You're a dream. In a dream I don't sweep." }, start: "Under the tarp", hum: "It hums. It wants somebody to hum back.", humAsk: n => `Round ${n} of 3. Hum it back.`, notes: ["low", "middle", "high"], humOk: ["It likes that.", "It hums a little louder.", "It KNOWS her now."], humNo: "It shrieked. That was not the tune.",
    alarm: ["THIEF! CUSTOMER! THIEF! I DON'T KNOW WHICH!", "THE UPDATE HAS LEGS!"], pinchas: ["I'm awake! I was never asleep! I saw nothing! What did I see?", "Take the broom! Not the— oy."], fled: "Out, with nothing but a hum in her head.", msg: "📞 A door called it in: a white thing left the showroom by itself, with a lady in it",
    mine: "Nobody's asking about it any more. It's hers now, more or less.", took: { from: "PINCHAS", emoji: "🧹", msg: "It came back on a truck, with a blanket on it. I put the tarp on again. It hums your tune. All night." }, tile: "A plate with other numbers", tileDesc: "The same nothing, spelled differently. After that nobody asks where it slept.", plated: "I moved the T. NOT A CAR. TON A CAR. Nobody reads plates.",
    manAfter: "The chair doesn't hum any more. YOU hum. I can hear it from here. Hum quieter.", city: "It says here it's missing. It can't be missing AND have a stamp. Come back when it isn't missing.",
    hint: "At night I don't sweep. At night I sleep. Next to it, on the chair, like a stone. I'm only saying when.", charge: { key: "TAKING THE FUTURE WITHOUT PAYING", cop: ["That's THE car. From the picture. The picture they sent has your hair in it.", "A door called us. A DOOR. It was crying."], lulu: ["It was running! I only sat in it!", "I'm an update!"],
        defense: "your honor, the door asked my client what she was. She said 'an update'. She moved one button. Where is the lie?", court: [{ who: "PROSECUTOR", p: "prosecutor", text: "The witness is a door, your honor. It has been open with us from the start." }, { who: "JUDGE", p: "judge", text: "Can it be closed?" }] },
};
/** Is hour h in [from, to) round midnight? */
export const within = (h, from, to) => h != null && (from < to ? h >= from && h < to : h >= from || h < to);
