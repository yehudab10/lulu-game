// features/chopper/data.js — 🚁 every number and every word of the helicopter (roadmap 102, ci/chopper; plan: 3d/docs/next/ci-chopper.md). No imports.
import { restWord } from "../seasons/restword.js";
const Q = typeof location !== "undefined" ? new URLSearchParams(location.search).get("chopper") : null;
/** On for players; `?chopper=0` = off for this page. */
export const SWITCH = { on: Q !== "0" };

export const PRICE = { far: 260, lake: 260, jfk: 210, manhattan: 340, yacht: 380, round: 180, hall: 320 };          // (the coach is 12. That is the joke, and Hoch says it himself)
/** Hers (own.js): the price, the fuel a trip, the hangar a PLAYED day (on THE BILLS, once a week), weeks behind (days, with the bills off) until it is taken back. */
export const OWN = { price: 64000, fuel: { far: 60, lake: 60, jfk: 50, manhattan: 70, yacht: 80, round: 40, hall: 60 }, hangar: 320, lapse: 2, after: 2, color: "#EC407A", gold: 18000 };
/** Gold (gold.js): a car plated and polished, what it does to the drive, how a cop and a thief see it; the toilet; the phone's case is a row of phonestore/data.js. */
export const GOLD = { hex: "#EDBB3C", plate: 12000, polish: 150, toilet: 5000, top: 0.9, grip: 0.95, fade: 0.26, look: 1.3, thief: 0.6 };
export const HOCH = { key: "npcMan", name: "Captain Hoch", colors: { Shirt: "#F5F5F5", Pants: "#1A237E" } };
export const CREW = { key: "npcMan", name: "Shimmy, ground crew", colors: { Shirt: "#FF7043", Pants: "#37474F" } };
/** At JFK: the private lounge. It's her, a rope and a chair. */
export const PERL = { key: "npcWoman", name: "Perl, the lounge", colors: { Top: "#AD1457", Skirt: "#212121" } };
export const PLACES = { midwood: "Midwood", lakewood: "Lakewood", jfk: "JFK", manhattan: "Manhattan", coney: "Coney Island" };
/** By the river in Manhattan: the heliport. He runs the meter. */
export const MORT = { key: "npcMan", name: "Mort, the heliport", colors: { Shirt: "#ECEFF1", Pants: "#263238" } };

/** The flight. Meters, seconds. */
export const FLY = {
    v: 68, vRound: 25, up: 5, down: 4.2,                 // cruise, "once around", how hard it speeds up / slows
    cruise: 54, swell: 8, round: 38,                      // height over the road, how much that breathes, height over the roofs
    lift: 7, hover: 9,                                    // straight up before it moves · straight above the pad at the end
    side: 35, vert: 18, stick: 17, stickY: 11,            // her hand on the stick: how far she can pull it aside / up / down, how fast
    spool: 3.4, liftT: 4.2, eyesAt: 14, wake: 900,        // blades up · off the roof · "close your eyes" from here on · where she opens them (m before the pad)
    low: 26, lowT: 15,                                    // Hoch hears the truth: down he goes, for so long
    vSky: 40, cloud: 92, skyIn: 200, skyA: 430, skyB: 230, skyWait: 40,      // through the cloud: how fast, how high · out of it from here · (left of the way in) it begins, it is all white · so long he looks for the other side
    held: 11, tip: 0.62,                                  // the stick is hers alone for so long · leaning over so far it goes wrong
};
/** Putting it down: she has the stick, the wind has opinions. */
export const LAND = { t: 9, wind: 1.5, push: 4.6, near: 1.35, pad: 4.3, max: 8.4, sheet: 2.7 };
/** The wind off the blades. */
export const WASH = { r: 17, high: 17 };

/** The block (features/chopper/block.js; meters in the site's own frame, noise in landings and take-offs). */
export const BLOCK = {
    table: [-9.3, 8.1], line: [0.2, 3.7, 5.7, 3.7], up: 6.9, feld: [-1.2, 11.6], papers: 9, cloth: [[1.5, 1.5, "#FFFFFF"], [1.3, 1.4, "#BBDEFB"], [0.7, 0.8, "#F48FB1"], [0.8, 0.7, "#FFF59D"], [1.2, 1.4, "#FFFFFF"]],
    lands: [[-12.4, 10.6], [-6.6, 11.8], [-3.4, 9.0], [-11.0, 12.6], [1.8, 11.2], [-8.4, 13.0], [4.6, 9.4], [-13.4, 8.6], [-5.0, 13.2]], sheet: [-3.0, 12.4],
    clip: 4, hall: 9, top: 12, calm: 260, fine: 180, windows: 240,         // Mrs. Feldheim comes at 4, City Hall reads it at 9; one is forgotten every 260 s
};
export const BLECH = { key: "npcMan", name: "Mr. Blech", colors: { Shirt: "#A5D6A7", Pants: "#5D4037" } }, FELDHEIM = { key: "npcWoman", name: "Mrs. Feldheim", colors: { Top: "#7E57C2", Skirt: "#263238" } };
/** The roof where it may not land (roof.js). The fine grows by half of itself each time; the permit passes `pass`, then × `fade` each showing. */
export const ROOF = { fine: 280, permit: 140, pass: 0.7, fade: 0.8, lie: 0.3, back: 90 };
export const BLUM = "Officer Blum, Roof Unit";

export const L = {
    blech: { blown: ["My TAXES! Three years I'm sorting! I was on the last pile!", "The receipts! NOT the receipts! That one's a deduction!"], left: n => `${n} more. That one by the hydrant is 2019.`, back: ["All nine! …There were ten. There's always one that wants to be free."], thanks: ["You picked up every one. I'm taking my name off the petition. Both names.", "My accountant won't pick up my papers. You I'm putting under \"dependents.\""], idle: ["I moved the table outside for the QUIET. This was before the helicopter.", "Don't breathe. This pile is alphabetical."] },
    feld: { hello: ["You're the one with the helicopter. My soup had WAVES. Do you know what I have here? Names.", "Forty-one signatures. The dog signed twice. He feels strongly."], again: "City Hall sent you a letter? Good. I have a fresh page and a new pen.", sign: "Sign it myself", windows: n => `New windows for the block · ${n} coins`, seat: "Come up with me once", no: "Not now",
        signed: "You signed. Against YOURSELF. …I don't know what to do now. Nobody ever signed so fast.", hoch: "You signed against us? …Is there room? Can I sign?", broke: "With what, buttons? Come back with coins.", quiet: "Double glass! I called my sister and I couldn't hear HER either. It's a miracle. I'm tearing it up.", yes: "UP? In THAT? …By the window? I could see into the Glicks' yard? Forty-one people can wait. I'm in favor.", later: "Take your time. The page has two sides." },
    own: { gild: n => `In gold, please · ${n.toLocaleString("en-US")} coins`, gilded: "Gold. So now I'm afraid of heights AND of birds.",
        ask: "Would you sell it?", pitch: n => `Sell it? To YOU? …${n.toLocaleString("en-US")} coins and I never have to look at it again. I'd still fly it. Somebody has to not look.`, yes: n => `Buy it · ${n.toLocaleString("en-US")} coins`, bought: "It's yours. I feel lighter. I feel… no. I still have to go up in it, don't I.", broke: "With that you could buy a chair. A low one. I recommend it.", have: "It's already yours. You want to buy it AGAIN? I'm not proud, I'll take it.",
        bill: n => `The helicopter's hangar · ${n} day${n === 1 ? "" : "s"}`, row: n => `In the hangar at Hoch Air · ${n} coins every day you play`, rowOwes: "The hangar hasn't been paid", owes: n => `The hangar wants ${n} coins and they've stopped saying please. One more day and they take the blades.`, gone: "They came for it. They took it down the stairs in PIECES. I held the door. I'm sorry. I'm a little bit not sorry." },
    guest: { hot: n => `Go along with ${n}`, sit: ["The stool's free. It's a stool. It folds. Try not to be there when it folds.", "Two of you! Good. Two can not-tell-me what's down there."], bye: ["That was so LOUD. Do it again!", "My hair is a different hair."] },
    gold: {
        plate: "Gold plate", plateDesc: "The whole car, in the big bath. It'll be heavier. It'll be SO much heavier.", polish: "Polish the gold", polishDesc: "The old color's peeking out. Embarrassing for everybody.", shiny: "Any shinier and planes would land on it.",
        dipped: ["🔧 Eleven men lifted it out. Two of them asked it to marry them.", "🔧 Done! Don't park it by a bank. They'll want it back."], polished: ["🔧 There. Now I need a haircut. I saw myself in the door."], worn: "Lulu. I saw your car go by. I could see the OLD car. Bring it in before people talk.",
        toilet: "Gold toilet", toiletDesc: "My brother makes them. It talks. Don't ask me why. He's lonely.", coming: ["🔧 It's at your house by now. It didn't fit through the bathroom door. My brother measured AFTER."], hot: "Lift the lid",
        talk: { morning: ["Good morning, {n}. You look rested. One of us should.", "{n}! I've been awake since five."], day: ["{n}. In the middle of the day? How grand.", "Welcome back, {n}. I told the couch about you."], evening: ["Good evening, {n}. I've been polished and I have opinions.", "{n}. Sit. Or don't. I'm mostly for show."], late: ["{n}, it is VERY late. Even gold needs sleep."], poor: ["{n}. You have almost nothing left, and you have ME. I respect that."], flew: ["I heard you took the helicopter, {n}. I arrived by truck. In a blanket."] },
    },
    hallLine: "🚁 Disturbing the soup of E 34th St (petition, 41 names, one dog)", heads: ["HELICOPTER STIRS SOUP ON E 34TH", "41 NAMES AGAINST ONE HELICOPTER. DOG SIGNS TWICE"],
    hall: {
        where: { midwood: "the roof of the Avenue M Ballroom", lakewood: "the roof of the Simcha Palace" }, offer: (w, n) => `Put me down on ${w} · ${n} coins`, warn: ["On a ROOF? With no letter on it? That's not allowed. I LIKE things that aren't allowed on the ground.", "There's a wedding under it. If we go through, we're a gift."],
        land: ["Flat. It's flat, right? It's a floor that's too high.", "I can hear a band. We're landing on a BAND."], down: ["We're on a roof. A strange roof. Does anybody down there have a ladder and a kind voice?"], stay: "You go. I'll stay here and lie flat until they lower the building.",
        pitch: "For roofs? My cousin Nachman. He has a laminator and no questions.", cousin: "About a permit for roofs…", sold: ["My cousin Nachman prints them. Look: LAMINATED. The date is a detail.", "One permit. Don't let them hold it up to the light. Or near the light."], have: "You have one. Two would look like you're hiding something.",
        hello: ["Roof Unit. It's a unit of one. I waited eleven YEARS for this call.", "Ma'am, is that your helicopter on that roof? I want to remember this moment."], pay: n => `Pay the fine · ${n} coins`, show: "Show the permit", which: "\"Which helicopter?\"",
        paid: ["Thank you. I'm framing the carbon copy. My wife said this unit was made up.", "Sign here. Can I have a picture with it? For the unit. For me."], good: ["Laminated… It's in order. Nobody ever brings the LAMINATED one. Have a nice day.", "Huh. Stamped and everything. My unit salutes you."],
        bad: n => `This says "good for one barbecue, 1987." That's ${n} coins and a phone call.`, call: "📞 The Roof Unit called in a forged permit. It was laminated.", head: "PERMIT WAS FOR A BARBECUE, SAYS ROOF UNIT", lied: ["…Which— I had it a second ago. It's RED. Never mind. False alarm. Story of my unit.", "No helicopter? Then what's that noi— it stopped. All right. Move along."], saw: n => `The one with your SHOE on the skid, ma'am. ${n} coins.`, mail: "🚁 Landing on a wedding (Roof Unit)", byMail: n => `You don't have it? City Hall will write to you. ${n} coins. They have lovely envelopes.`,
        away: "BACK WHEN I'M DOWN. — Hoch", back: ["They came with a ladder truck. Very nice boys. They let me hold the ladder.", "I'm down. I was up there with a violin player. He's also afraid."],
    },
    hot: "Captain Hoch",
    hello: ["Welcome to Hoch Air. I'm the captain. Sit. Stay low. Low is good.", "You want to go UP? On purpose? …Fine. It's a business.", "Hoch Air. Nobody has ever fallen out. One man got out early.", "Four years I have the lease on this building. I've never been on the second floor."],
    where: { far: to => `To ${to} · ${PRICE.far} coins`, round: `Once around and home · ${PRICE.round} coins`, why: "Why are you a pilot?", no: "Not now", harbor: `Once around the harbor · ${PRICE.round} coins` },
    whyPilot: ["My mother wanted a doctor. I faint from blood. From heights I only scream. So.", "I answered an ad. It said \"see the world from above.\" I thought: a map store.", "I inherited it. My brother got the shoe store. Every night I dream about the shoe store."],
    luft: ["I heard you have a car that goes up. On PURPOSE? With nobody making you?", "They say yours goes to six meters. I know what six meters looks like. It looks like the end."],
    bus: ["The bus is twelve coins. I take the bus.", "There's a bus, you know. It has a floor. The floor is on the road."],
    broke: "That's not enough for up. That's enough for a stool. I have a stool.",
    form: ["Sign here, here, and here where it says you never met me.", "Next of kin, shoe size, and do you scream. If you scream, do you scream WORDS.", "Name. Weight — don't tell me. Tell the helicopter."],
    climb: ["You go first. I'll follow your shoes. I don't look past shoes.", "Eleven steps. There are twenty-five. I tell myself eleven.", "Is there a rail? Tell me there's a rail. Don't tell me what the rail is FOR."],
    roof: ["Oh, that's high. That's much too high. Quick, into the helicopter.", "Don't point at things."],
    seat: ["Belt. Other belt. That's my belt.", "The doors are extra. I'll tell you when you need one. You'll know."],
    spool: ["Eyes closed. …Mine. You keep yours open, somebody has to."],
    lift: ["Are we up? Don't tell me.", "I'm going to describe my kitchen to you now. It's on the ground floor.", "We're still on the roof, right? Say we're on the roof."],
    luluUp: ["Everything is so SMALL. That's my whole life down there. I could cover it with one mitten.", "Oh! That's our roof! Ima's laundry is out!", "I can see the Avenue. I can see the END of the Avenue."],
    luluElse: ["Everything is so SMALL. I could cover it with one mitten.", "Look at the cars! In a line, like crackers. I'm hungry.", "I can see where we're going. I can see where we WERE. I can see lunch."],      // (from anywhere but home: no Ima's laundry over Lakewood)
    luluHarbor: ["All those windows! Somebody has to wash those. Somebody's cousin.", "The boats look like bath toys. I want that one.", "I can see Brooklyn! It's so FLAT. It looks like it's taking a nap."],
    home: ["That's our house! Who left a shoe on the roof?", "There's Ima! She's waving! …She's pointing at my jacket."],
    ask: { q: "What's under us? And be nice about it.", a: ["A parking lot. A big, quiet one.", "The truth? Air. A LOT of air.", "Your mother. She's waving."] },
    lot: ["Good. I like a parking lot. A parking lot never did anything to anybody.", "How many spots? Free? In THIS town? You're lying. Keep lying."],
    truth: ["Then we'll go LOWER. We'll go down to where the air stops."],
    lower: ["Better. This is a height for a person. This is a ladder.", "Now I can smell the grass. I love grass. Grass is low."],
    mother: ["My mother?! Where — WHY DID YOU LET ME LOOK!", "She's in FLORIDA! …I OPENED MY EYES! I OPENED THEM!"],
    take: ["Take the stick a second. I need both hands for the ceiling.", "You hold it. I have to hold the helicopter."],
    leaning: ["You're LEANING! We're leaning! I can feel it in my kugel!", "The coffee is on the wall! Coffee doesn't GO on walls!"],
    tip: ["That was my lunch. That was my lunch going past the window that isn't there."],
    held: ["You have hands like my mother. She drove a bread truck.", "Steady! Who taught you steady? Marry a pharmacist, you'll do well."],
    jfk: ["That's JFK. Real planes. Those people have a FLOOR under them and a CART.", "The airport. They know me there. They asked me to stay over here."],
    jfkUp: ["If a real one comes, wave. I read you're supposed to wave.", "The tower says \"who is this.\" I never know what to answer."],
    farm: ["A cow. I heard a cow. If I can hear a cow we're low. I love that cow."],
    traffic: ["Look at that traffic. They're all sitting on a road, like kings.", "They'll be there before us, you know. By the time you find your shoe."],
    eyes: "CLOSE YOUR EYES TOO", eyesShort: "EYES", eyesLulu: "I'm just resting them.", woke: ["Wake up. No, YOU wake up. I'll stay like this.", "We're close. I smell a bakery. Is it a bakery or a tire place?"],
    land: { midwood: ["The roof. Don't miss the roof. If you miss the roof there's a street.", "Down. Down is my favorite direction. Gently."], lakewood: ["Shimmy has the paddles. When he does THIS it's left. Or it's ping-pong.", "There's a painted letter. Be on the letter."], coney: ["We're landing on a BOAT? On the ROOF of a boat? It MOVES! It's a floor that MOVES!", "There's a lawn chair on the letter. Don't hit the chair. I want that chair."], manhattan: ["Between the river and the street. The RIVER is the wet one.", "Mort is waving. Is he waving or is he writing a ticket?"], jfk: ["There's a rope. Land behind the rope. In front of the rope is the public.", "Not the BIG runway! They get so upset. The small one. The carpet."] },
    how: { touch: "Stick: hold it over the H", pad: "Left stick: hold it over the H", keys: "Arrow keys: hold it over the H" },
    howHold: { touch: "Stick: keep her level", pad: "Left stick: keep her level", keys: "Arrow keys: keep her level" },
    howRoof: { touch: "Stick: hold it over the roof", pad: "Left stick: hold it over the roof", keys: "Arrow keys: hold it over the roof" },
    howFly: { touch: "Stick: fly · VIEW: look around", pad: "Left stick: fly · {camera} another view", keys: "Arrows: fly · C: another view" },
    perfect: ["On the letter! ON the letter! I'm putting it in a frame!", "You could have put down an egg like that. A raw one."],
    beside: ["We're down. We're next to it, but we're DOWN. I love you, asphalt.", "Close. The letter was over there. Doesn't matter. FLOOR."],
    pool: ["Why are my feet wet? WHY IS THE GROUND WET?", "We're in the pool. Whose pool is this? Nobody look at me."],
    laundry: ["What's on the windshield? Is that a sheet? Is it OVER? Am I a ghost?"],
    kiss: "Captain Hoch lies down on the ground and pats it.",
    shoe: ["My shoe! Where's my OTHER shoe?", "It blew my shoe off! It went THAT way!"], shoeHot: "Your shoe", shoeOn: ["There you are. You traveled.", "Found it. The bus is probably here already."],
    shoeBus: "The bus from Midwood just pulled in. The driver waved.", shoeKept: ["Both shoes! That never happens.", "Look at that. Two feet, two shoes."],
    crewHello: ["Lakewood International. Did you bring anything to declare? I collect ping-pong balls.", "I'm ground crew. I do the ground. Nobody ever thanks the ground."],
    mortHot: "Mort, the heliport",
    mort: ["It's metered. Two hours. After that they boot it. They have a boot for these. I've SEEN it.", "Are you somebody? I have to ask. The last one was somebody and I didn't ask.", "You want Gelt Street? Walk. Everybody who lands here walks. They don't tell you that in the movie.", "He parks between the lines. I'll say that for him. His eyes are shut and he parks between the lines.", "Pigeons land here for free all day. I wrote them up. Nothing."],
    cloudIn: ["Why did it get quiet? Why is it WHITE? Are we in a refrigerator?", "Is this a cloud? Don't breathe it. My aunt breathed one.", "I like this. There's nothing to see. This is the best part of the trip."], cloudWait: ["We'll wait here. It's a nice cloud. I could live here. It has no downstairs.", "I'm looking for the other side. With my eyes shut. It takes a minute."],
    cloudBack: "I couldn't find the other side. It was all inside. I'm taking you back, and I'm giving you your coins.",
    cloudOut: { coney: ["I smell onions and salt. Is it the ocean? Is the ocean UNDER us?", "Water. There's nothing under us and under the nothing there's water."], manhattan: ["Are those BUILDINGS? Are they LOOKING at us?", "How tall are they? Don't say. Say a small number."], midwood: ["I smell onions and somebody's laundry. We're home.", "Is that the Q? Tell the Q I'm above it. No. Don't tell it."] },
    deckGone: "You took the ship OUT? With my parking space ON it? I flew home. I didn't look. I heard a seagull say my name.",
    shoeSea: ["My shoe! It's in the ocean. Some fish is trying it on.", "There goes my shoe. Overboard. It didn't even wave."],
    luluSky: { coney: ["There she is! From up here she's ALMOST a normal size!", "The beach! The wheel! My own SHIP!"], manhattan: ["The whole city! It looks like somebody stood up all their drawers!", "I can see Gelt Street! It's so THIN from up here!"], midwood: ["There's Midwood! I know every roof!", "Home! It fits in my hand!"] },
    perlHot: "Perl, the lounge",
    perl: ["Welcome to the private lounge. It's this chair. We're VERY private.", "One pretzel per passenger. I break it in half so there's a choice.", "In there they have a roof and a hundred gates. Here you have a rope. Which one feels special?", "Your flight is on time. There's nobody to be late for.", "I used to work inside. Security took my hand cream. Here I'm security. I took it back."],
    perlJfk: ["Six minutes, he tells people. Then forty at the taxi line. I say nothing. I'm lounge."],
    crewTwo: "There are two helicopters and one Hoch. He goes between them on the bus.",
    get shabbos() { return restWord("HOCH AIR · CLOSED FOR SHABBOS. \"I look forward to it all week. Nobody goes up.\""); }, get shut() { return restWord("🔒 Hoch Air — closed for Shabbos"); },
    chased: "With THEM behind you? No. I'm scared of heights AND of sergeants.", storm: ["In THIS wind? I don't go up when it's nice.", "It's raining. Rain comes from up there. Think about that."],
    ima: ["Lulu, there is a HELICOPTER over the house. The chicken soup has waves in it.", "Mrs. Feldman's laundry is on our tree. She says it was you. I said my daughter takes the BUS."],
};
/** The painted courts: [x, z], each 13 × 20 with a board at both ends (features/ball hangs the rims and plays on them). */
export const COURTS = [[-271, -283], [-271, -254], [-271, -90], [-271, 74]];
/** The harbor park's handball wall: its middle on the ground (features/handball). */
export const WALL = { x: -271, z: -236 };
