// features/connect/favors.js — 🫶 SOMEBODY SHE KNOWS WANTS SOMETHING FROM THERE (ci/polish-connect). A lead (leads.js) says a place
// exists; a favor gives her a reason to go: the pizza man needs to hear about the farm's eggs, the desk cop's boy collects airplanes.
// She does it, comes back, tells them, and a real thing follows from THEM (a fine that slips behind the radiator, a dress at the
// regulars' price, lunch). It hangs on the best thing in a feature a player may never find: a new one there = ONE row here.
//
// A FAVOR: { id, room + who (the room's person: talk.js › VOICES), by (how the Map names them), tier (leads.js), pin (where to go) ·
//   near (the place itself on the Map once she's in that town, by town) · back (their own place, by town) · on + if: the event that does it · been(c): she had done it before anybody asked: never asked ·
//   when(c) · ask: what they say · name, hint: the Map's two lines · said: what they say when she's back · did: "Lulu {did}" (the block
//   hears it; one thing at a time from one person) · saidBy (said, by what she did there: the event's id) · give: { boost } or { offer } (index.js › the effects). Never coins. }
// At most TUNE.open wait at once, each is asked once in a life, nobody nags. PURE (rows + picking): talkrules runs it in Node.
// (pure: no imports, talkrules reads it in node. talk.js hands over the game for stage())
let ctx = {};
export const bindGame = c => { ctx = c; };
export const TUNE = { open: 2, gap: 240, roll: 0.7 };      // waiting at once · s between two asks · how often a person who has one asks

const HALVA = {
    il: { hint: "you have it: fly it home, the airline takes the bag", pin: "sherut:jerusalem", say: "Halva for Glatt Mahal: I have it. Now it has to fly." },
    way: { hint: "it's in the plane's belly; at JFK, stop at the customs desk", pin: "hw:jfk" },
    customs: { hint: "JFK, the customs desk by the arrivals door", pin: "hw:jfk" },
    home: { hint: "Glatt Mahal: sell it to Mr. Pinter", back: true, say: "Four kilos of halva, home. Mr. Pinter won't believe it." },
};
const EGGS = { midwood: "midwood:pizza", lakewood: "lakewood:pizza" };
export const FAVORS = [
    { id: "eggs", room: "shopsPizza", by: "the pizza man", tier: 1, pin: "hw:farm", back: EGGS, on: "farm:eggs", been: c => c.been("fv:eggs"),
        ask: "My egg man retired. There's a farm off the highway, Kugel Acres. Pick a few eggs. Tell me if the chickens are nice.",
        name: "Eggs for the pizza man", hint: "Kugel Acres, the chicken yard: reach under one, tell him how they are",
        said: "You picked them YOURSELF? From UNDER one? …And she let you? That's a nice chicken. Sit. You eat first today.", did: "went and picked eggs for the pizza man", give: { boost: "fed" } },
    { id: "planes", room: "police", by: "the desk officer", tier: 1, pin: "jfk:hotel", back: { midwood: "midwood:precinct", lakewood: "lakewood:precinct" }, on: "hotel:spot", been: c => c.stat("hotelTails") > 0,
        ask: "My boy collects airplanes. Their tails. The TKA Hotel looks right at the runway. See one for him? I can't. I have a desk.",
        name: "An airplane for the officer's boy", hint: "the TKA Hotel: watch one go by, remember its tail",
        said: "Which one? WHICH one? …Wait, I'm writing it down. He's going to scream. The next small fine you get? I'll be writing THIS.", did: "watched airplanes for the desk officer's little boy", give: { offer: { kind: "waive", where: "police", max: 120, days: 14, say: "🚓 waived: his boy says thank you", wait: "one small fine, waived" } } },
    { id: "sister", room: "cityhall", by: "the mayor's secretary", tier: 1, pin: "midwood:coneyQ", back: { midwood: "midwood:cityhall", lakewood: "lakewood:cityhall" }, near: { coney: "coney:q", manhattan: "manhattan:q" }, on: "subway:met", been: c => c.been("fv:sister"),
        ask: "My mother says I should meet people. I work HERE. Ride the Q for me. Talk to one person on it. Tell me who's out there.",
        name: "Somebody on the Q", hint: "ride the train, talk to one person, tell the secretary",
        said: "On the TRAIN? And you just… answered? …I'm going to try it. Tomorrow. Take my coffee. I need to sit down.", did: "talked to a stranger on the Q for the mayor's secretary", give: { boost: "coffee" } },
    { id: "plane", room: "dent", by: "Zelig at the Dent", tier: 2, pin: "jfk:kugelstellation", back: { midwood: "midwood:dent" }, on: "hotel:plane", been: c => c.been("fv:plane"),
        ask: "Forty years, no vacation. The TKA Hotel has a plane that doesn't go anywhere. You sit in it. Go sit in it for me.",
        name: "A vacation for Zelig", hint: "the TKA Hotel: sit in the plane that stays put",
        said: "And it stayed? The WHOLE time? …I can feel it. I feel rested. That's the best trip I ever took. The popcorn's on me.", did: "took Zelig's vacation for him", give: { offer: { kind: "waive", where: "dent", max: 40, days: 14, say: "🍿 on Zelig", wait: "something from the counter, on Zelig" } } },
    { id: "lunch", room: "phonestore", by: "Dovi at Kumquat", tier: 2, pin: "hw:campus", back: { midwood: "phonestore:kumquat" }, on: "campus:eat", been: c => c.stat("campusMeals") > 0,
        ask: "I sell the phones, but I've never seen the Park. What do they EAT there, to think like that? Order one. Tell me everything.",
        name: "What do they eat at the Park?", hint: "Kumquat Park: lunch at the Pith, then tell Dovi",
        said: "A kumquat? In a BOWL? And they CHEER? …No wonder. I had a tuna sandwich. Here, wear my badge. Stores love a badge.",
        saidBy: { coffee: "Just the COFFEE? Cold? And you walked faster after? …That's how they do it. Here, wear my badge. Stores love a badge.", juice: "The JUICE. You made the face? Show me the face. …Ha! I knew they all make it. Here, wear my badge. Stores love a badge." }, did: "ate lunch at Kumquat Park so Dovi wouldn't have to wonder", give: { boost: "charm" } },
    { id: "dovid", room: "clothesShop", by: "the lady at the dress shop", tier: 2, pin: "hw:jfk", back: { midwood: "midwood:clothes", lakewood: "lakewood:clothes" }, on: "airport:dovid", if: e => e.phase === "meet", been: c => c.stat("airportDovid") > 0,
        ask: "You know Dovid Dov, the singer? He's always flying. Some days he's right there in Terminal 4½. I need to know: is he TALL?",
        name: "Is Dovid Dov tall?", hint: "JFK, Terminal 4½: some days he walks out, meet him",
        said: "You stood NEXT to him? How tall? Show me with your hand. …That's TALL. That's my whole week. Pick something. My price.", did: "met Dovid Dov and reported his height", give: { offer: { kind: "off", where: "clothesShop", pct: 0.2, cap: 60, days: 14, say: "👗 her own price", wait: "20% off one buy" } } },
    { id: "nephew", room: "shopsBakery", by: "the lady at the bakery", tier: 2, pin: "hw:jfk", back: { midwood: "midwood:bakery" }, near: { jerusalem: "jlm:benyehuda" }, on: "soldiers:nice", been: c => c.been("fv:nephew"), when: c => c.been("israel"),
        ask: "You go to Jerusalem? My nephew's a soldier there. He writes: 'I'm fine.' That's the letter. Say something nice to one of them.",
        name: "Something nice for a soldier", hint: "in Jerusalem or Tel Aviv: they're on every corner",
        said: "Did he smile? Was he EATING? …It's all right if it was a different one. Somebody else's aunt will find mine. Take a box.", did: "went and was nice to somebody's nephew", give: { boost: "fed" } },
    { id: "carton", room: "marketStore", by: "the cashier at Glatt Mahal", tier: 3, pin: "hw:jfk", back: { midwood: "midwood:market", lakewood: "lakewood:market" }, near: { jerusalem: "jlm:shuk" }, on: "trade:sell", if: e => e.id === "halva", been: c => c.been("fv:carton"), when: c => c.been("israel"),
        ask: "You fly to Israel? At the end of the shuk there's Kilo & Sons. Halva by the CARTON. Bring some home. Everybody here will buy.",
        name: "Halva by the carton", hint: "a halva brick from Kilo & Sons, the end of the shuk in Jerusalem",
        // (it takes four stops: where she is with it says what comes next)
        stage: () => (HALVA[ctx.trade && ctx.trade.stageOf ? ctx.trade.stageOf("halva") : ""] || null), steps: ["trade:buy", "trade:cleared"],
        here: { jerusalem: "Halva for Glatt Mahal. The end of the shuk." }, greet: "Is that the HALVA? Don't show ME. Show Mr. Pinter. He'll cry.",
        said: "I heard you brought it! By the CARTON! My wife ate one in the car. The BOX. Go to the back, they're making you a plate.", did: "brought halva home by the carton", give: { boost: "fed" } },
    // ── the second thing (asked once the first one is over) + people with one of their own ──
    { id: "bed", room: "lanes", by: "Sheldon at the Lanes", tier: 2, pin: "jfk:hotel", back: { midwood: "midwood:lanes" }, on: "hotel:sleep", been: c => c.stat("hotelNights") > 0,
        ask: "My wife wants a night at the TKA Hotel. By the RUNWAY. I like quiet. Sleep there once. Tell me, does the bed shake?",
        name: "Does the bed shake?", hint: "the TKA Hotel: sleep one night, tell Sheldon",
        said: "It hums? Like a refrigerator? …I LOVE a refrigerator. I'm booking it. Next lane's on me. The shoes too.", did: "slept by the runway to see if the bed shakes", give: { offer: { kind: "waive", where: "lanes", max: 12, days: 14, say: "🎳 on Sheldon", wait: "a lane and shoes, on Sheldon" } } },
    { id: "door", room: "police", by: "the desk officer", tier: 2, pin: "midwood:manhattanQ", back: { midwood: "midwood:precinct", lakewood: "lakewood:precinct" }, near: { manhattan: "manhattan:q" }, on: "subway:old", been: c => c.been("fv:door"),
        ask: "My grandfather swept a station they closed in 1945. In the city, end of the Broadway platform, a little door. Knock three times.",
        name: "The little door", hint: "the Q to Manhattan, the Broadway stop: the far end of the platform, three knocks",
        said: "It's still CLEAN? …That was his whole life, that floor. Thank you. Your next small fine? I dropped it. Behind the radiator.", did: "found the station the desk officer's grandfather used to sweep", give: { offer: { kind: "waive", where: "police", max: 120, days: 14, say: "🚓 behind the radiator", wait: "one small fine, waived" } } },
    { id: "lab", room: "phonestore", by: "Dovi at Kumquat", tier: 2, pin: "hw:campus", back: { midwood: "phonestore:kumquat" }, on: "campus:lab", if: e => e.in === true, been: c => c.been("fv:lab"),
        ask: "There's a LAB at the Park. I'm not allowed. NOBODY's allowed. Somebody always leaves a badge at the Pith. I didn't say anything.",
        name: "What's in the lab?", hint: "Kumquat Park: get into the lab wing and out again, then tell Dovi",
        said: "You were IN there? What does it smell like? …Oranges and worry. I KNEW it. Wear my badge. The good one.", did: "got into the Kumquat lab and told Dovi what it smells like", give: { boost: "charm" } },
    { id: "sign", room: "hospital", by: "the lady at the hospital desk", tier: 2, pin: "hw:jfk", back: { midwood: "midwood:hospital", lakewood: "lakewood:hospital" }, near: { jerusalem: "sem:campus" }, on: "sem:sign", been: c => c.been("fv:sign"), when: c => c.been("israel"),
        ask: "My niece is in Jerusalem for the year. She says the school is called Midreshet TEQUILA. Go look at the sign for me. Please.",
        name: "Midreshet WHAT?", hint: "Jerusalem, across from the shuk: read the sign on the gate",
        said: "It's a lady's NAME? She gave them the building? …I can breathe. Your next bill is on my desk. Under everything.", did: "went to Jerusalem and read a sign for a worried aunt", give: { offer: { kind: "waive", where: "hospital", max: 200, days: 30, say: "🏥 under the desk", wait: "one hospital bill, waived" } } },
    { id: "card", room: "arcade", by: "Bubbe at the arcade", tier: 2, pin: "hw:jfk", back: { midwood: "midwood:arcade" }, near: { jerusalem: "jlm:postcard" }, on: "jlmdo:postcard", if: e => e.phase === "posted", been: c => c.been("fv:card"), when: c => c.been("israel"),
        ask: "Nobody sends a postcard anymore. In Jerusalem there's still a mailbox! Send one to anybody. Tell me it went in.",
        name: "One real postcard", hint: "Jerusalem: buy a postcard, write it, drop it in the mailbox",
        said: "Did it make the sound? The CLUNK? …Ahh. That's the sound of somebody getting mail. Sit. I made kugel. I always made kugel.", did: "mailed a real postcard from Jerusalem", give: { boost: "fed" } },
    { id: "hotdog", room: "shopsPizza", by: "the pizza man", tier: 1, pin: "midwood:coneyQ", back: EGGS, near: { coney: "coney:stand" }, on: "coney:food", been: c => c.been("fv:hotdog"),
        ask: "Frieda, at Coney Island. She sells hot dogs. People take a TRAIN for it. Buy something. Don't tell her I sent you.",
        name: "Spying on Frieda", hint: "Coney Island: buy something at her stand, tell the pizza man",
        said: "And there was a LINE? In the wind? With the seagulls? …I need a seagull. Eat, eat. You've been in the field.", did: "went to Coney Island to spy on Frieda's hot dogs", give: { boost: "fed" } },
];
export const favorById = id => FAVORS.find(f => f.id === id) || null;
export const backPin = (f, town) => f.back[town] || f.back.midwood || "";
/** Where to go for it, from the town she's in: the stand itself once she's in Coney, not the station back in Midwood. */
export const goPin = (f, town) => { const s = stageOf(f); return s ? (s.back ? backPin(f, town) : s.pin) : (f.near && f.near[town]) || f.pin; };
/** A favor with more than one stop: where she is with it now → { hint, pin | back, say } | null (still the first stop). */
export const stageOf = f => { try { return (f.stage && f.stage()) || null; } catch (e) { return null; } };

/** Who in `room` has something: { f, back: true } she did it, they want to hear · { f } they ask · null.
 *  o: { room, book: { id: { st: "asked" | "did" | "over" } }, tier, c } */
export function pickFavor(o) {
    const here = FAVORS.filter(f => f.room === o.room), st = f => (o.book[f.id] || {}).st;
    const back = here.find(f => st(f) === "did");
    if (back) return { f: back, back: true };
    if (o.ask === false || here.some(f => st(f) === "asked") || Object.values(o.book).filter(b => b.st !== "over").length >= TUNE.open) return null;
    const ask = here.find(f => { try { return !st(f) && f.tier <= o.tier && !f.been(o.c) && (!f.when || !!f.when(o.c)); } catch (e) { return false; } });
    return ask ? { f: ask } : null;
}
/** The ones she carries now, newest first → [{ f, did }]. */
export const carried = book => Object.entries(book).filter(([id, b]) => favorById(id) && b.st !== "over").sort((a, b) => b[1].at - a[1].at).map(([id, b]) => ({ f: favorById(id), did: b.st === "did" }));
