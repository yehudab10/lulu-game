// features/bigidea/blocks.js — 📐 THE BLOCKS (roadmap 88). PURE DATA, no imports: one row each, and a new row works with
// everything already there. An idea is a sentence:  I'm going to [DO] [WHAT] [WHERE] [HOW].
// HOW TO ADD A ROW: ARCHITECTURE › The big idea. Then `node scripts/bigidea-read.mjs 50` and READ what comes out.
//
// TAGS — what people care about. A thing's tags say what there is MORE of when the thing is there (1 a bit · 2 · 3 a lot);
// a ban turns them round. The four prices (rent, dear, fare, fines) go UP with + and DOWN with −.
export const TAGS = {
    rent: "rents", dear: "food prices", fare: "the price of getting around", fines: "parking fines",
    jobs: "work", rival: "competition", spend: "the town's money", levy: "a new tax", rule: "being told what to do", shady: "something not quite legal",
    loud: "noise", crowd: "crowds", traffic: "traffic", parking: "parking", trash: "a mess", danger: "accidents",
    tall: "something in the way of the view", green: "green", old: "the way it always was", shiny: "something new", vanity: "somebody's name on things",
    fun: "fun", silly: "nonsense", sweet: "something to eat", birds: "birds", pickle: "pickles", gossip: "gossip", safe: "safe streets", respect: "the Don's good name",
    fresh: "any change at all",
};

// ── DO ── `kinds`: the kinds of thing it takes · `at`: the kinds of place · `sign`: how much more (+) or less (−) of the
// thing there is afterwards · `adds`: what the doing itself brings · `form`: which name of the thing the sentence uses
// (a = "a grocery store", the = "the rents") · `cost` × the thing's price · `keep` × its upkeep · `days` to get it done
// · `needs: "works"` = something gets built: offered once features/works can raise it.
export const DO = {
    fund: { word: "FUND", icon: "coins", kinds: ["shop", "work", "event", "service"], at: ["street", "shore", "town", "lot"], sign: 1, adds: {}, form: "a", cost: 0.6, keep: 1, days: 1, note: "Somebody else runs it. You pay." },
    open: { word: "OPEN", icon: "door", kinds: ["shop"], at: ["street"], sign: 1, adds: { rival: 1, shiny: 1 }, form: "a", cost: 1, keep: 1, days: 2, note: "In an empty store. It's yours." },
    build: { word: "BUILD", icon: "crane", kinds: ["shop", "work", "ride"], at: ["lot"], sign: 1.2, adds: { jobs: 1, loud: 1, shiny: 1 }, form: "a", cost: 2.5, keep: 1, days: 4, needs: "works", note: "From a hole in the ground." },
    freeze: { word: "FREEZE", icon: "snow", kinds: ["price"], at: ["town"], sign: -1, adds: { rule: 1 }, form: "the", cost: 0.6, keep: 0.6, days: 0, note: "It stays where it is." },
    cut: { word: "CUT", icon: "down", kinds: ["price"], at: ["town"], sign: -2, adds: { rule: 1 }, form: "the", cost: 1, keep: 1, days: 0, note: "It comes down." },
    raise: { word: "RAISE", icon: "up", kinds: ["price"], at: ["town"], sign: 2, adds: {}, form: "the", cost: 0.4, keep: 0.2, days: 0, note: "It goes up. So do some voices." },
    free: { word: "MAKE", after: "free", icon: "gift", kinds: ["price", "service"], at: ["town"], sign: -3, signs: { service: 1.5 }, adds: { crowd: 1 }, form: "free", cost: 1.8, keep: 1.8, days: 0, note: "Nobody pays. Except somebody." },
    ban: { word: "BAN", icon: "stop", kinds: ["habit", "event"], at: ["town", "street", "shore"], sign: -1, adds: { rule: 2 }, form: "bare", cost: 0.5, keep: 0.4, days: 0, note: "Not here. Not any more." },
    allow: { word: "ALLOW", icon: "check", kinds: ["habit"], at: ["town", "street", "shore"], sign: 1.4, adds: { rule: -1 }, form: "bare", cost: 0.3, keep: 0.1, days: 0, note: "As much as anybody likes." },
    tax: { word: "TAX", icon: "stamp", kinds: ["habit", "rival", "event"], at: ["town", "street", "shore"], sign: -0.6, adds: { levy: 2, rule: 1, spend: -1 }, form: "bare", cost: 0.4, keep: 0.2, days: 0, note: "The town gets the money. Not you." },
    throw: { word: "THROW", icon: "party", kinds: ["event"], at: ["street", "shore"], sign: 1.4, adds: { crowd: 1 }, form: "a", cost: 1, keep: 0, days: 1, once: true, note: "One day. Everybody comes." },
    guard: { word: "GUARD", icon: "shield", kinds: ["fixture", "rival"], at: ["street", "shore"], sign: 0.7, adds: { safe: 1, jobs: 1 }, form: "the", cost: 0.6, keep: 1, days: 0, note: "Somebody stands next to it." },
    close: { word: "CLOSE", icon: "lock", kinds: ["rival"], at: ["street", "shore"], sign: -1.3, adds: { rule: 1, jobs: -1 }, form: "the", cost: 1, keep: 0.1, days: 1, note: "Shut. For good, if it lasts." },
    buy: { word: "BUY UP", icon: "bag", kinds: ["rival", "fixture"], at: ["street", "shore"], sign: 0.4, adds: { vanity: 1 }, form: "the", cost: 2, keep: 0.6, days: 1, note: "Then it's yours to worry about." },
    rename: { word: "RENAME", icon: "sign", kinds: ["fixture"], at: ["street", "shore"], sign: 0, adds: { vanity: 2, old: -1 }, form: "the", cost: 0.4, keep: 0, days: 0, note: "After you. Who else?" },
    paint: { word: "PAINT", icon: "palette", kinds: ["fixture"], at: ["street", "shore"], sign: 0.2, adds: { shiny: 2, old: -1, silly: 1 }, form: "the", cost: 0.4, keep: 0, days: 1, needs: "works", note: "A colour nobody asked for." },
    move: { word: "MOVE", icon: "swap", kinds: ["fixture"], at: ["street", "shore"], sign: 0.3, adds: { old: -2, traffic: 1, jobs: 1 }, form: "the", cost: 0.8, keep: 0, days: 1, needs: "works", note: "Six feet to the left." },
    tear: { word: "TEAR DOWN", icon: "boom", kinds: ["fixture"], at: ["street", "shore"], sign: -1.3, adds: { old: -2, loud: 1, jobs: 1 }, form: "the", cost: 0.8, keep: 0, days: 1, needs: "works", note: "It was there. Now it isn't." },
    put: { word: "PUT UP", icon: "sign", kinds: ["camp"], at: ["street", "shore"], sign: 1, adds: { gossip: 0.5 }, form: "a", cost: 1, keep: 1, days: 0, note: "Out in the open, where they can see it." },
    spread: { word: "SPREAD THE WORD THAT", icon: "talk", kinds: ["rumour"], at: ["town"], sign: 1, adds: { gossip: 2 }, form: "bare", cost: 1, keep: 0, days: 0, once: true, note: "Is it true? It's out there now." },
};

// ── WHAT ── { kind, a / the / bare (its names in a sentence), tags, cost (coins, before DO and HOW), keep (coins a beat),
// push: { a town number: how far, −30 … 30 }, towns: only there, say: { an interest: its own line about THIS thing },
// card (a short name for its card) }
const W = (kind, card, names, cost, keep, tags, push, more) => Object.assign({ kind, card, cost, keep, tags, push }, typeof names === "string" ? { a: names, the: names, bare: names } : names, more || {});
const an = (a, the, bare) => ({ a, the, bare: bare || the });
export const WHAT = {
    // prices — `push` is what happens when the price goes UP by one
    rents: W("price", "The rents", { a: "the rents", the: "the rents", bare: "the rents", free: "apartments", less: "lower rents", more: "higher rents" }, 380, 34, { rent: 1 }, { rents: 9 }),
    groceries: W("price", "Food prices", { a: "the price of groceries", the: "the price of groceries", bare: "the price of groceries", free: "groceries" }, 320, 28, { dear: 1 }, { food: 9 }),
    slice: W("price", "A slice", { a: "the price of a slice of pizza", the: "the price of a slice of pizza", bare: "the price of a slice of pizza", free: "pizza" }, 160, 14, { dear: 1, fun: -0.3 }, { food: 4 }, { say: { shops: "@My slice! They're talking about MY slice!" } }),
    bagels: W("price", "Bagels", { a: "the price of a bagel", the: "the price of a bagel", bare: "the price of a bagel", free: "bagels" }, 150, 13, { dear: 1, sweet: -0.3 }, { food: 4 }),
    pickles: W("price", "Pickles", { a: "the price of pickles", the: "the price of pickles", bare: "the price of pickles", free: "pickles" }, 120, 10, { dear: 0.7, pickle: -1 }, { food: 3 }),
    meters: W("price", "Parking meters", { a: "the parking meters", the: "the parking meters", bare: "the parking meters", free: "parking" }, 220, 18, { fines: 1, traffic: -0.5 }, { traffic: -4, trust: -2 }),
    rides: W("price", "Car service", { a: "the price of a car service", the: "the price of a car service", bare: "the price of a car service", free: "car services" }, 240, 20, { fare: 1 }, { traffic: -3 }),
    weddings: W("price", "Weddings", { a: "the price of a wedding", the: "the price of a wedding", bare: "the price of a wedding", free: "weddings" }, 420, 36, { fun: -1, crowd: -0.8 }, { fun: -4, food: 3 }, { say: { shops: ["Fewer weddings. Who's going to eat four hundred potatoes? ME?", "Cheaper weddings means more weddings. More weddings means more potatoes. I SELL potatoes."], ima: ["", "Cheaper weddings? I'm only asking. For no reason. For nobody in particular."] } }),
    // habits — things people do
    pigeons: W("habit", "Pigeons", "pigeons", 140, 10, { birds: 2, trash: 1 }, { noise: 3, trust: 1 }),
    blowers: W("habit", "Leaf blowers", "leaf blowers", 180, 12, { loud: 2, trash: -1, jobs: 0.5 }, { noise: 10 }),
    horns: W("habit", "Car horns", "car horns", 200, 14, { loud: 2, safe: 0.4 }, { noise: 12, traffic: 2 }, { say: { drivers: ["", "If I can't honk, how do they know I'm RIGHT?"] } }),
    tuesdays: W("habit", "Tuesdays", "Tuesdays", 260, 16, { jobs: 1, old: 1, silly: -1 }, { jobs: 4, fun: -4 }, { say: { grump: "I've had about four thousand Tuesdays. I have opinions.", parents: ["", "There's no school on a day that doesn't exist. Think it THROUGH."], kids: ["", "No Tuesdays means no Tuesday spelling test!"] } }),
    double: W("habit", "Double parking", "double parking", 160, 10, { parking: 1, traffic: 2 }, { traffic: 10 }),
    icecream: W("habit", "Ice-cream truck songs", "ice-cream trucks playing the same song", 170, 10, { sweet: 1, loud: 1, fun: 1 }, { noise: 5, fun: 5 }, { say: { grump: ["Doo-dee-doo-dee-doo. Since 1983. I hear it when I'm ASLEEP.", ""] } }),
    streetball: W("habit", "Ball games in the street", "ball games in the street", 110, 8, { fun: 1.5, danger: 1, loud: 0.5 }, { fun: 6, safety: -3 }),
    speeches: W("habit", "Long speeches", "long speeches", 120, 8, { loud: 0.5, fun: -1, old: 1, vanity: 1 }, { fun: -5, noise: 2 }, { say: { mayor: "I'd like to say a few words about that. Please, sit. Sit." } }),
    stands: W("habit", "Folding-table shops", "folding tables that sell things", 150, 10, { rival: 1.5, trash: 1, sweet: 0.5, jobs: 0.7 }, { food: -3, jobs: 3 }),
    selfies: W("habit", "Selfie sticks", "selfie sticks", 110, 8, { vanity: 1, danger: 0.7, crowd: 1, silly: 0.5 }, { fun: 2, trust: 1 }),
    scooters: W("habit", "Scooters on the sidewalk", "scooters on the sidewalk", 160, 10, { danger: 2, fun: 1, traffic: -0.5 }, { safety: -8, traffic: -3 }),
    earlytrash: W("habit", "Garbage trucks at 5 a.m.", "garbage trucks at five in the morning", 200, 14, { loud: 2, trash: -1.5, jobs: 0.5 }, { noise: 8, trust: 2 }),
    flamingos: W("habit", "Plastic flamingos", "plastic flamingos", 90, 6, { silly: 2, shiny: 1, birds: 0.4 }, { fun: 4 }, { say: { birds: "They never move. They never eat. I've tried everything." } }),
    mustard: W("habit", "Too much mustard", "too much mustard", 90, 6, { pickle: 0.6, silly: 1, trash: 0.7 }, { fun: 3 }, { say: { pickle: ["", "First they come for the mustard. We all know what sits next to the mustard."] } }),
    roosters: W("habit", "Roosters", "roosters", 130, 9, { loud: 1.8, birds: 1, old: 0.7 }, { noise: 9, food: -2 }, { say: { grump: ["Four in the morning. FOUR. He's not even right.", "I haven't slept since they moved in. I'm the one who should be crowing."], birds: "A rooster is a pigeon with ambition." } }),
    goats: W("habit", "Goats on the sidewalk", "goats on the sidewalk", 140, 9, { silly: 1.5, green: 0.6, fun: 1, trash: -0.6, crowd: 0.4 }, { fun: 5, noise: 1, trust: -1 }, { say: { inspector: "A goat ate the form for goats. I have no procedure for that.", grump: "At least they don't double park." } }),
    // shops
    grocery: W("shop", "A grocery store", an("a grocery store", "the grocery store"), 1600, 40, { dear: -2, rival: 2, jobs: 2, traffic: 0.5 }, { food: -12, jobs: 6, traffic: 2 }),
    pickleshop: W("shop", "A pickle shop", an("a pickle shop", "the pickle shop"), 900, 22, { pickle: 2, rival: 1, jobs: 1 }, { food: -3, jobs: 3, fun: 2 }),
    bakery: W("shop", "An all-night bakery", an("an all-night bakery", "the all-night bakery"), 1200, 30, { sweet: 2, rival: 1.5, jobs: 1, crowd: 0.7 }, { food: -6, jobs: 4, noise: 2 }),
    laundromat: W("shop", "A laundromat", an("a laundromat", "the laundromat"), 1000, 24, { jobs: 1, rival: 0.7, rent: -0.5, loud: 0.5 }, { jobs: 3, trust: 3 }, { say: { tenants: "A laundromat! My bathtub can go back to being a bathtub." } }),
    hathospital: W("shop", "A hospital for hats", an("a hospital for hats", "the hospital for hats"), 800, 20, { silly: 2, jobs: 1, old: 1 }, { fun: 5, jobs: 2 }, { say: { grump: "My hat isn't sick. It LOOKS like this." } }),
    kugelcounter: W("shop", "A 24-hour kugel counter", an("a 24-hour kugel counter", "the 24-hour kugel counter"), 950, 24, { sweet: 2, rival: 1.5, crowd: 1, loud: 0.5 }, { food: -5, noise: 3, fun: 4 }),
    chess: W("shop", "A chess café", an("a chess café", "the chess café"), 850, 20, { fun: 1, old: 1, loud: -1, rival: 0.5 }, { fun: 4, noise: -3 }, { say: { oldtimers: "Finally, somewhere to sit and not talk to each other." } }),
    gloves: W("shop", "A store for single gloves", an("a store for single gloves", "the store for single gloves"), 700, 18, { silly: 2, jobs: 0.7 }, { fun: 4, jobs: 2 }, { say: { grump: "I've been waiting for this since 1991. It has to be the LEFT one." } }),
    umbrellas: W("shop", "An umbrella library", an("an umbrella library", "the umbrella library"), 750, 18, { silly: 1, rival: 0.7, green: 0.3 }, { trust: 5, fun: 2 }, { say: { shops: "Free umbrellas. I sell umbrellas. You see the problem." } }),
    // public works
    park: W("work", "A park", an("a park", "the park"), 1800, 30, { green: 2, fun: 1, birds: 1, parking: -1, rent: 0.7 }, { fun: 8, noise: -3, rents: 4 }),
    playground: W("work", "A playground", an("a playground", "the playground"), 1700, 28, { fun: 2, loud: 1, green: 0.5, parking: -1 }, { fun: 8, noise: 4, trust: 3 }),
    parkinglot: W("work", "A parking lot", an("a parking lot", "the parking lot"), 1500, 16, { parking: 3, green: -1.5, traffic: 0.7 }, { traffic: -7, fun: -3 }),
    statue: W("work", "A statue of me", an("a statue of me", "the statue of me"), 2200, 10, { vanity: 3, tall: 1, silly: 1, birds: 0.7 }, { fun: 3, trust: -4 }, { say: { birds: "A statue! Somewhere to SIT. They're very excited.", ima: "Get your good side. Your LEFT side. I'll come and stand there.", mayor: "I have been asking for a statue for eleven years." } }),
    tower: W("work", "A very tall tower", an("a very tall tower", "the very tall tower"), 6000, 60, { tall: 3, jobs: 2, shiny: 1, rent: 1.5, traffic: 1 }, { jobs: 8, rents: 7, traffic: 5 }),
    bridge: W("work", "A bridge to nowhere", an("a bridge to nowhere", "the bridge to nowhere"), 5000, 40, { silly: 2, jobs: 2.5, tall: 1, traffic: -0.5 }, { jobs: 8, fun: 4, trust: -3 }, { say: { union: "Forty men, two years, and nobody asks where it goes? BEAUTIFUL." } }),
    picklemuseum: W("work", "A pickle museum", an("a pickle museum", "the pickle museum"), 2600, 34, { pickle: 3, fun: 1, silly: 1, crowd: 1 }, { fun: 7, jobs: 4, traffic: 3 }),
    seltzer: W("work", "A seltzer fountain", an("a fountain that runs seltzer", "the seltzer fountain"), 1900, 36, { fun: 1.5, sweet: 1.5, silly: 1, crowd: 0.7 }, { fun: 8, food: -2 }, { say: { inspector: "Is it plumbing? Is it a beverage? I have two forms and no answer." } }),
    benches: W("work", "Forty benches", an("forty benches", "the forty benches"), 700, 8, { old: 1, green: 0.5, crowd: 0.5, parking: -0.5 }, { fun: 3, trust: 4 }, { say: { grump: "Benches are fine. It's who SITS on them." } }),
    clock: W("work", "A clock that's always wrong", an("a clock that's always wrong", "the clock that's always wrong"), 1300, 14, { silly: 2, tall: 1, old: 0.5 }, { fun: 5, trust: -2 }, { say: { union: "Always wrong, you say. And which way is lunch?" } }),
    pigeonhotel: W("work", "A hotel for pigeons", an("a hotel for pigeons", "the hotel for pigeons"), 1100, 18, { birds: 3, silly: 2, trash: 1 }, { fun: 4, noise: 4 }),
    slide: W("work", "A slide off the roof", an("a slide from the roof to the street", "the slide off the roof"), 1600, 22, { fun: 2.5, danger: 1.5, silly: 1, loud: 1 }, { fun: 10, safety: -5, noise: 3 }),
    // rides (features/works builds them: MOVE × THEME are its own `opts`)
    coaster: W("ride", "A roller coaster", an("a roller coaster", "the roller coaster"), 5200, 70, { fun: 3, loud: 2, tall: 2, crowd: 2, danger: 1, jobs: 1 }, { fun: 14, noise: 8, traffic: 5, jobs: 5 }),
    spinner: W("ride", "A ride that spins", an("a ride that spins", "the ride that spins"), 2800, 40, { fun: 2, loud: 1, crowd: 1, silly: 1, jobs: 0.7 }, { fun: 9, noise: 5, jobs: 3 }),
    slowride: W("ride", "A ride that's much too slow", an("a ride that goes much too slowly", "the ride that's much too slow"), 2200, 30, { silly: 2, fun: 1, old: 1, crowd: 0.5 }, { fun: 6, jobs: 2 }, { say: { oldtimers: "Now THAT'S a speed. I could get on that. I could get on that while it's moving." } }),
    wheel: W("ride", "A giant wheel", an("a giant wheel", "the giant wheel"), 4200, 55, { fun: 2, tall: 3, crowd: 1, jobs: 1 }, { fun: 11, traffic: 4, jobs: 4 }),
    // events
    parade: W("event", "A parade for no reason", an("a parade for no reason", "the parade for no reason", "parades for no reason"), 600, 0, { fun: 2, loud: 1.5, crowd: 1.5, traffic: 1.5, silly: 1 }, { fun: 14, noise: 8, traffic: 10 }),
    cookoff: W("event", "A kugel cook-off", an("a kugel cook-off", "the kugel cook-off", "kugel cook-offs"), 450, 0, { sweet: 2, fun: 1, crowd: 1, gossip: 0.7 }, { fun: 10, food: -3, trust: 3 }, { say: { ima: "I'm not entering. I'm bringing one. It's DIFFERENT.", paper: "Last year two sisters stopped speaking. I had four front pages." } }),
    onesong: W("event", "A concert of one song", an("a concert of one song, forty times", "the concert of one song", "concerts of one song"), 500, 0, { loud: 2, fun: 1, silly: 1, crowd: 1 }, { fun: 9, noise: 12 }),
    picklefest: W("event", "A pickle festival", an("a pickle festival", "the pickle festival", "pickle festivals"), 520, 0, { pickle: 2, fun: 1, crowd: 1, trash: 1 }, { fun: 10, food: -2, traffic: 5 }),
    nap: W("event", "A napping contest", an("a napping contest", "the napping contest", "napping contests"), 260, 0, { loud: -2, silly: 1.5, fun: 0.7 }, { fun: 5, noise: -10 }, { say: { grump: "I've been in training for thirty years." } }),
    fireworks: W("event", "Fireworks", an("a night of fireworks", "the fireworks", "fireworks"), 800, 0, { loud: 2.5, fun: 2, danger: 1, crowd: 1, birds: -1.5 }, { fun: 14, noise: 14, safety: -3 }),
    feast: W("event", "One very long table", an("a feast at one very long table", "the feast", "feasts at very long tables"), 700, 0, { sweet: 2, crowd: 1, fun: 1, traffic: 1, dear: -0.5 }, { fun: 10, trust: 6, traffic: 6 }),
    petshow: W("event", "A pet show", an("a pet show", "the pet show", "pet shows"), 420, 0, { fun: 1.8, crowd: 1, silly: 1, loud: 0.6, birds: 0.5, vanity: 0.5 }, { fun: 10, noise: 3, trust: 2 }, { say: { kids: "Can I bring my ant? He sits. He sits REALLY well.", birds: "Gladys has been doing her neck all week." } }),
    // services
    sweeping: W("service", "Street sweeping", an("more street sweeping", "the street sweeping", "street sweeping"), 420, 26, { trash: -2, jobs: 1, parking: -0.5 }, { trust: 5, jobs: 3 }),
    nightwatch: W("service", "A night watch", an("a night watch with flashlights", "the night watch", "a night watch"), 480, 28, { safe: 2, jobs: 1, loud: 0.3 }, { safety: 10, jobs: 2 }),
    shuttle: W("service", "A shuttle bus", an("a shuttle bus", "the shuttle bus", "the shuttle bus"), 650, 34, { fare: -1.5, traffic: -1, jobs: 1 }, { traffic: -8, jobs: 2, trust: 3 }),
    potholes: W("service", "Pothole fixing", an("a pothole crew", "the pothole crew", "pothole fixing"), 520, 30, { jobs: 1.5, danger: -1.5, loud: 1 }, { safety: 6, traffic: -3, jobs: 3 }),
    soup: W("service", "Hot soup on the corner", an("hot soup on the corner", "the hot soup", "hot soup on the corner"), 380, 26, { dear: -1, sweet: 1, rival: 0.5, crowd: 0.5 }, { food: -5, trust: 6 }),
    goatmow: W("service", "Goats instead of lawnmowers", an("goats instead of lawnmowers", "the lawn goats", "goats instead of lawnmowers"), 360, 18, { loud: -1.2, green: 1.2, silly: 1, jobs: -0.6 }, { noise: -7, fun: 4, jobs: -1 }, { say: { union: "Do the goats have a contract? Do they get LUNCH? …It's all lunch?", grump: ["Finally. A lawnmower that shuts up.", "He did my lawn. He also did my newspaper."] } }),
    petting: W("service", "A petting corner", an("a petting corner with two goats and a sheep", "the petting corner", "a petting corner"), 440, 22, { fun: 1.6, silly: 0.6, crowd: 0.8, trash: 0.7 }, { fun: 8, trust: 2, noise: 2 }, { say: { kids: "He sneezed on me! It was the BEST DAY!", parents: "They come home happy and smelling like a barn. I'll take it." } }),
    // somebody else's
    pushcart: W("rival", "The cart with the rude sign", an("the pushcart with the rude sign", "the pushcart with the rude sign", "the pushcart with the rude sign"), 520, 14, { rival: 1.5, sweet: 1, silly: 0.7, trash: 0.5 }, { food: -3, fun: 2 }),
    kugelhut: W("rival", "Kugel Hut", an("Kugel Hut", "Kugel Hut", "Kugel Hut"), 900, 22, { rival: 2, sweet: 1, dear: -0.7, jobs: 1 }, { food: -5, jobs: 4 }, { say: { shops: "Kugel HUT. It comes out of a TUBE." } }),
    karaoke: W("rival", "The karaoke basement", an("the karaoke basement", "the karaoke basement", "the karaoke basement"), 800, 20, { loud: 2, fun: 1.5, crowd: 0.7 }, { noise: 9, fun: 5 }),
    towyard: W("rival", "The tow yard", an("the tow yard", "the tow yard", "the tow yard"), 1100, 24, { fines: 1.5, parking: 1, shady: 0.7, jobs: 0.7 }, { traffic: -4, trust: -4 }),
    // fixtures — they've always been there
    phonebooth: W("fixture", "The last phone booth", an("the last phone booth", "the last phone booth"), 260, 8, { old: 2, silly: 0.5 }, { trust: 2 }, { say: { oldtimers: "I'm expecting a call. Since '88. You never know." } }),
    bench: W("fixture", "The bench people argue about", an("the bench everybody argues about", "the bench everybody argues about"), 220, 8, { old: 1, crowd: 0.5, gossip: 1 }, { fun: 2 }, { say: { grump: "That's MY bench. It says so. I scratched it in myself." } }),
    watertower: W("fixture", "The ugly water tower", an("the ugly water tower", "the ugly water tower"), 700, 10, { old: 1.5, tall: 1.5 }, { trust: 2 }),
    art: W("fixture", "The sculpture nobody understands", an("the sculpture nobody understands", "the sculpture nobody understands"), 420, 8, { silly: 1.5, birds: 0.7, shiny: 0.5 }, { fun: 3 }, { say: { inspector: "I inspected it. I couldn't tell which way was up. I passed it twice, to be safe." } }),
    // camps — small things that go up in a day, best across from something somebody can't stand (ideas.js › rivals)
    stand: W("camp", "A cheaper stand", an("a stand that's cheaper than everybody", "the cheaper stand", "cheaper stands"), 260, 6, { dear: -1, rival: 1, sweet: 0.6, trash: 0.4 }, { food: -3, fun: 1 }, { say: { shops: "Cheaper than EVERYBODY? I'm everybody!" } }),
    garden: W("camp", "A protest garden", an("a protest garden", "the protest garden", "protest gardens"), 240, 5, { green: 1.5, silly: 0.8, parking: -0.6, birds: 0.4 }, { fun: 3, trust: 1 }, { say: { inspector: "It's tomatoes. It's angry tomatoes. I don't have that box.", drivers: "I was going to park there. Now there's a cucumber." } }),
    quiet: W("camp", "A very quiet tent", an("a very quiet tent", "the very quiet tent", "very quiet tents"), 220, 5, { loud: -1.5, old: 0.6, fun: -0.4 }, { noise: -4, fun: -1 }, { say: { kids: "You have to WHISPER in there. I lasted four seconds." } }),
    // rumours — "that …"
    r_rents: W("rumour", "The rents are coming down", "the rents are coming down", 90, 0, { rent: -1, shady: 0.3 }, { rents: -4, trust: -2 }),
    r_star: W("rumour", "A famous singer bought a house", "a famous singer bought a house", 90, 0, { rent: 1, vanity: 1, crowd: 1, fun: 1 }, { rents: 4, fun: 4 }),
    r_jersey: W("rumour", "The pickles come from New Jersey", "the pickles come from New Jersey", 80, 0, { pickle: -2, silly: 1 }, { trust: -2, fun: 3 }, { say: { pickle: "WHO said New Jersey? Say it to my BARREL." } }),
    r_soup: W("rumour", "The Don has gone off herring", "the Don has gone off herring", 120, 0, { silly: 2, respect: -1 }, { fun: 5, safety: 1 }, { say: { family: "Off herring. ME. I'd like the name of who said it, and his address, and his mother's." } }),
    r_ufo: W("rumour", "The water tower is a spaceship", "the water tower is a spaceship", 80, 0, { silly: 2.5, crowd: 1, old: -0.5 }, { fun: 6, traffic: 3 }),
    r_free: W("rumour", "There's free kugel on the next block", "there's free kugel on the next block", 80, 0, { sweet: 1, crowd: 2, silly: 1, traffic: 0.7 }, { fun: 5, traffic: 6 }, { say: { captain: "There's always free kugel on the NEXT block. I've had forty men on the next block since noon." } }),
};

// ── WHERE ── { town, kind, say (as the sentence ends), tags: who lives with it }. `works` lots: ci/works adds its own rows
// through ideas.js › addWhere (a lot's id there = the id here).
const P = (town, kind, card, say, tags) => ({ town, kind, card, say, tags: tags || [] });
export const WHERE = {
    midwood: P("midwood", "town", "Midwood", "in Midwood", ["homes", "shops"]),
    mw_j: P("midwood", "street", "Avenue J", "on Avenue J", ["shops"]),
    mw_m: P("midwood", "street", "Avenue M", "on Avenue M", ["shops"]),
    mw_kings: P("midwood", "street", "Kings Highway", "on Kings Highway", ["shops", "busy"]),
    mw_cia: P("midwood", "street", "Coney Island Avenue", "on Coney Island Avenue", ["shops", "busy"]),
    mw_ocean: P("midwood", "street", "Ocean Parkway", "on Ocean Parkway", ["homes", "green"]),
    mw_34: P("midwood", "street", "My own block", "on my own block", ["homes"]),
    lakewood: P("lakewood", "town", "Lakewood", "in Lakewood", ["homes", "shops"]),
    lw_9: P("lakewood", "street", "Route 9", "on Route 9", ["shops", "busy"]),
    lw_main: P("lakewood", "street", "Main Street", "on Main Street", ["shops", "old"]),
    lw_minivan: P("lakewood", "street", "Minivan Way", "on Minivan Way", ["homes"]),
    coney: P("coney", "town", "Coney Island", "in Coney Island", ["seaside", "old"]),
    ci_walk: P("coney", "shore", "The boardwalk", "on the boardwalk", ["seaside", "old", "shops"]),
    ci_beach: P("coney", "shore", "The beach", "on the beach", ["seaside"]),
    ci_pier: P("coney", "shore", "The pier", "on the pier", ["seaside", "old"]),
    ci_surf: P("coney", "street", "Surf Avenue", "on Surf Avenue", ["shops", "seaside"]),
    "coney:extra": P("coney", "lot", "The empty lot by the boardwalk", "on the empty lot by the boardwalk", ["seaside", "old"]),
    manhattan: P("manhattan", "town", "Manhattan", "in Manhattan", ["busy", "shops"]),
    mh_broadway: P("manhattan", "street", "Broadway", "on Broadway", ["busy", "shops"]),
    mh_wall: P("manhattan", "street", "Wall Street", "on Wall Street", ["busy", "money"]),
};
/** What a place makes MORE of a problem (× on the tag). */
export const FEELS = {
    homes: { loud: 1.6, traffic: 1.4, crowd: 1.4, tall: 1.2, parking: 1.3 },
    shops: { rival: 1.4, trash: 1.2, crowd: 0.7 },
    busy: { traffic: 1.6, loud: 0.7, parking: 1.4 },
    seaside: { tall: 1.5, fun: 1.3, birds: 1.4 },
    old: { old: 1.5, shiny: 1.4 },
    green: { green: 1.4, tall: 1.4 },
    money: { levy: 1.6, rent: 1.4 },
};

// ── HOW ── what her power is. `say`: how the sentence ends — by the group of the verb (GROUP) or `any`; `not`: the same when
// she isn't the mayor there (golden rule 14: anybody may try, and the forged one is a forged one) · `pay`: her part of the
// price · `chest`: the town's part · `pull`: how far it starts (0–100) · `by`: what in the world adds to it (× that number)
// · `adds`: what people think of the way it's done.
export const GROUP = { fund: "make", open: "make", build: "make", throw: "make", put: "make", freeze: "price", cut: "price", raise: "hike", free: "price", ban: "rule", allow: "rule", tax: "rule", close: "rule", guard: "thing", buy: "thing", rename: "thing", paint: "thing", move: "thing", tear: "thing", spread: "word" };
export const HOW = {
    own: { card: "My own money", icon: "coins", say: { any: "with my own money", price: "and I'll pay the difference myself", hike: "and I'll pay people not to mind", rule: "and I'll pay people to go along with it", word: "and I'll buy the coffee while I say it" }, pay: 1, pull: 50, by: { rung: 3 }, adds: {} },
    town: { card: "The town's money", icon: "bank", say: { any: "with the town's money", price: "and the town pays the difference", hike: "and the town keeps the difference", word: "in the town's own newsletter" }, not: { any: "with the town's money, which nobody has said I can use", price: "and the town pays the difference, once it notices", hike: "and the town pays for the new signs, once it notices", word: "in the town's own newsletter, which I'll have to break into" }, pay: 0, chest: 1, pull: 52, by: { trust: 0.15 }, adds: { spend: 2 }, forged: { pull: -6, adds: { shady: 1.2 } } },
    order: { card: "By order of the mayor", icon: "stamp", say: { any: "by order of the mayor" }, not: { any: "by order of the mayor, who hasn't heard about it yet" }, pay: 0.15, pull: 57, by: { trust: 0.15 }, adds: { rule: 1 }, forged: { pull: -8, adds: { shady: 1.2 } } },
    backers: { card: "Other people's money", icon: "give", say: { any: "with other people's money", price: "and three cousins pay the difference", hike: "because three cousins asked me to", rule: "with other people's money", word: "and somebody else buys the coffee" }, pay: 0.2, pull: 40, by: { rung: 5 }, adds: { vanity: 0.5 } },
    favour: { card: "A favour called in", icon: "phone", say: { any: "by calling in a favour" }, pay: 0.35, pull: 37, by: { rung: 6 }, adds: { shady: 0.5 } },
    crowd: { card: "A crowd behind me", icon: "friends", say: { any: "with a crowd behind me", word: "through a megaphone, with a crowd behind me" }, pay: 0.25, pull: 44, by: { fame: 9 }, adds: { crowd: 1, loud: 1 } },
    family: { card: "The Don's cousins", icon: "hat", say: { any: "with help from two of the Don's larger cousins" }, pay: 0.5, pull: 66, by: { fear: 5 }, adds: { shady: 1.4 } },
    nerve: { card: "I won't ask anybody", icon: "walk", say: { any: "without asking anybody", word: "and I won't say where I heard it" }, pay: 0.6, pull: 48, by: { fear: 6, fame: 5, rung: 3 }, adds: { shady: 1 } },
};

/** The town's memory: the plain numbers, −100 … 100, 0 = as always. `up` / `down` = how people put it. */
export const NUMBERS = {
    rents: { name: "Rents", up: "Rents are high.", down: "Rents are low." },
    food: { name: "Food prices", up: "Food costs too much.", down: "Food is cheap." },
    jobs: { name: "Work", up: "Everybody's working.", down: "People are looking for work." },
    traffic: { name: "Traffic", up: "Nothing moves.", down: "The streets are clear." },
    noise: { name: "Noise", up: "You can't hear yourself think.", down: "It's quiet. Suspiciously." },
    safety: { name: "Safety", up: "People leave their bikes out.", down: "Everybody bought a second lock." },
    fun: { name: "Fun", up: "People are smiling. In public.", down: "There's nothing to do." },
    trust: { name: "Trust", up: "People believe what they're told.", down: "Nobody believes a word." },
};
/** Where each kind of thing can be (with DO.at: both must agree). `works` = it has to be built. */
export const KINDS = {
    price: { at: ["town"] }, habit: { at: ["town", "street", "shore"] }, shop: { at: ["street", "lot"] }, work: { at: ["lot"], works: true },
    ride: { at: ["lot"], works: true }, event: { at: ["street", "shore"] }, service: { at: ["town", "street"] }, rival: { at: ["street"] },
    fixture: { at: ["street", "shore"] }, rumour: { at: ["town"] }, camp: { at: ["street", "shore"] },
};
/** How far an idea in one spot reaches into the whole town's numbers. */
export const REACH = { town: 1, street: 0.5, shore: 0.6, lot: 0.8 };
/** A smaller / bigger one, and "Tuesdays only": × on the price, on the tags, on the push. */
export const SIZES = [{ word: "very small", cost: 0.5, tags: 0.55 }, { word: "", cost: 1, tags: 1 }, { word: "very big", cost: 2.2, tags: 1.5 }];
export const TUESDAYS = { say: "on Tuesdays", cost: 0.35, tags: 0.4 };
export const PERMIT = { none: "and no permit", bent: "and a permit my cousin printed" };
/** What the doing and the way it's done push by themselves, by tag. */
export const TAG_PUSH = { jobs: { jobs: 2 }, loud: { noise: 2 }, crowd: { fun: 2, noise: 1 }, traffic: { traffic: 2 }, shady: { trust: -3 }, rule: { trust: -1 }, levy: { trust: -2, rents: 1 }, vanity: { trust: -1 }, spend: { trust: -1 }, safe: { safety: 3 }, silly: { fun: 1 }, old: {}, shiny: { fun: 1 } };

/** SECOND EFFECTS — nobody asks for these; they come by themselves when a number has gone far. `when`: [number, over / under],
 *  `push`: what it drags along, `say`: how the town puts it. */
export const RIPPLES = {
    cheapfood: { when: ["food", -18], push: { jobs: -4, rents: 4 }, say: "Food's so cheap here that people are moving in. The old shops are counting their customers. It doesn't take long." },
    dearfood: { when: ["food", 18], push: { trust: -5, traffic: 4 }, say: "Food's so dear that everybody drives to the next town for onions." },
    lowrent: { when: ["rents", -18], push: { trust: 4, safety: -3 }, say: "The rents are low, and nobody's fixing anything. The hallway light is a candle now." },
    highrent: { when: ["rents", 18], push: { jobs: -5, trust: -5, fun: -3 }, say: "The rents went up and the band moved out. Now it's a dentist." },
    boom: { when: ["jobs", 20], push: { traffic: 5, rents: 4, food: 2 }, say: "Everybody has a job. Everybody's driving to it. At the same time." },
    slump: { when: ["jobs", -15], push: { safety: -5, food: -2 }, say: "There isn't enough work. Four men are painting the same fence." },
    jam: { when: ["traffic", 20], push: { noise: 6, trust: -2 }, say: "The traffic's so bad that somebody's selling soup between the cars." },
    clear: { when: ["traffic", -18], push: { safety: -2, rents: 2 }, say: "The streets are so empty that people have started driving fast. Bubbes, mostly." },
    din: { when: ["noise", 20], push: { rents: -5, trust: -2 }, say: "It's so loud here that the rents are coming down. The landlords can't hear why." },
    hush: { when: ["noise", -18], push: { rents: 4, fun: -4 }, say: "It's so quiet that people are paying extra for it, and then complaining that it's quiet." },
    joy: { when: ["fun", 22], push: { traffic: 5, jobs: 3, noise: 3 }, say: "People are coming from other towns to see what's so funny." },
    dull: { when: ["fun", -15], push: { rents: -2, trust: -2 }, say: "There's so little to do that people went to the town meeting. Voluntarily." },
    doubt: { when: ["trust", -20], push: { safety: -4, jobs: -2 }, say: "Nobody believes City Hall any more. Somebody asked the CLOCK for identification." },
    faith: { when: ["trust", 20], push: { safety: 4, fun: 2 }, say: "People trust each other so much that a man left his sandwich on a bench. It was there when he got back. With a napkin." },
};
