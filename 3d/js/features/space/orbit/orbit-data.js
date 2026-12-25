// features/space/orbit/orbit-data.js: the ride in numbers and in words. Nothing else in here.
/** Seconds. before = from the lift's door to liftoff when nobody dawdles (quick = she has done this) */
export const RIDE = { lift: 18, liftQuick: 9, before: 74, beforeQuick: 47, hold: 14, silence: 2, prompt: 8, music: 3, round: 540, long: 0.034, dawn: 455 };
/** Where the flight goes: lat, lon, one turn round Earth. Seas and coasts by day, an evening, a night full of lamps, a morning over a sea. */
export const ROUTE = [[39.5, -44], [42.6, -12], [42.8, 5], [39.5, 21], [41, 34], [36, 52], [21.5, 82], [24, 108], [32.5, 129], [38, 152], [37, 180], [33, -152], [34.5, -121], [38.5, -97], [38.5, -72]];
export const CLOUDS = 220 * Math.PI / 180;                     // (a swirl to the left of the first look, the boot and its coasts clear)
/** The sun of the first look: up = when it clears the edge (its turn), lead = so many seconds after she gets to the glass, side = how far to her right. Till then the day goes by in front of her face. */
export const DAWN = { up: -2.105, lead: 21, from: 0.085, side: 0.15, day: -1.08 };      // (from = how far under the edge it waits, radians: the edge glows already)
export const L = {
    lift: ["In you go. It's an elevator. It only has two buttons and one of them is a sticker.", "Don't look down. Everybody says that. Look down, it's gorgeous."],
    curtain: "Nobody look! She's changing!", dressed: ["It's snug. It's snug where I wasn't expecting snug.", "Trousers. I'm only wearing trousers because it's space."], view: ["I can see my exit. I can see everybody's exit.", "That's the highway? It's so quiet from here."],
    getzel: "Hey! HEY! Close the window up there!", touch: ["Hi. Be nice.", "It's warm. Why is it warm?"], inside: "Oh, it's like the inside of a sofa.",
    strap: "Hold: pull the strap", stuck: "Tap: give it a yank", strapWords: ["One.", "Two.", null], stuckWord: "It fit on the ground!", shut: ["And that's a click.", "Fine. Breathing is extra."], out: "Get out", home: "Go home",
    tz: { in: ["Mrs. Tzenner here. The soup is belted in. Now you.", "Mrs. Tzenner speaking. Sit. Straps. The soup already did hers."], hold: "We're holding. It's one strap. We'll wait.", ready: "Good. She's in. Everybody off my grass.", four: "Did everybody eat?", answer: ["I had half a kugel!", "Define eat!"], go: "So go!", off: "She didn't eat. I knew.", home: ["Coming down? Good. It's Tuesday's soup by now.", "Home. Seat, straps, and don't touch Mr. Vayter's pencil."], flip: "Now turn her around. We come down backwards, like out of a driveway.", hot: "It's supposed to be orange. I checked.", down: "She's down. She's in the onions. Somebody bring a chair.", ears: ["Hello? You there? …She's fine. She's looking.", "I'll stop talking now."] },
    climb: ["Oh. Oh no. Oh, wow.", "My cheeks are in my ears!"], cloud: "Is that it? Is that a cloud? I'm IN it.", black: "…It's the middle of the day.", dusk: "And now it isn't.", breath: "…", free: "Hold: open the straps", freeWords: ["Click.", "Click.", "…oh."], first: ["Nobody's honking.", "It's so quiet.", "I can cover my whole street with my thumb."], on: "Go on",
    straps: "Hold: the straps", flip: "Hold: turn her around", down: ["That's down! I remember down!", "The pencil fell. Welcome back, down."], hot: "Is it me or is it a toaster in here?", blue: "Blue! It's blue again!", cloths: ["Are those TABLECLOTHS?", "That's somebody's good tablecloth!"], lean: "If I lean, it goes. Left stick, a little.", leanTouch: "If I lean, it goes. Drag, a little.", highway: "There's the highway. Hi, traffic. I missed you. A little.",
    landed: ["…We're on something.", "Is that grass? I smell grass."], legs: ["Legs. Come on. You did this for years.", "Who made everything so heavy?"], bull: "Right on the tablecloth. You can set for lunch.", home2: ["I'm going to stand on this ground a minute.", "Everything weighs something. I like it."], gz: { no: "NOT THE ONIONS!", pot: ["There's a pot in my field. Again with a pot in my field.", "You couldn't come by the road?"] },
    // Far Rockaway: V = Mr. Vayter, L = her, I = Ima, R = the radio
    st: {
        see: "There's a house out there. There's a HOUSE out there.", radio: "Somebody's coming? I didn't clean.", air: "You're letting the air out.", hi: "Hi! I'm Lulu.", hi2: "Close the hatch, Lulu.",
        soup0: "Is that the soup? Put it down. There is no down. Hold it.", soup1: "Mrs. Tzenner says it's a week of soup.", soup2: "I came up for two weeks. She sends a week at a time. You see the problem.",
        tour: "The telescope works. The couch works. The clock I gave up on.", sitme: "There's room on the couch. I don't talk much.", push: "Push off", phone: "That's for you. Nobody calls me.",
        sScope: "Look through it", sPhone: "Pick up the phone", sSoup: "Open the soup", sSit: "Sit with Mr. Vayter", sLock: "Go outside", sUp: "Get up", sThere: "Is that it?", sEye: "Stop looking",
        noLid: "Don't open that without a- okay. Now it's everywhere.", oops: "It's getting away!", slurp: "Mm! Come here, you.", spoon: "With a SPOON. We have a spoon.", kneidel: "I ate a planet.", salt: "So? It needs salt.", salt2: "It needs gravity.",
        fish: "It's evening down there. Look for a long island, like a fish.", cheek: "Now go to its cheek.", cheek2: "Left end. A little under the bright part. It's small. It's always small.", there: "That's my street. That's our LIGHT.", there2: "Everybody finds theirs.", there3: "She left it on for me.",
        ima: [["I", "Lulu? Where are you? I hear an echo."], ["L", "I'm in space, Ima."], ["I", "In space. In the good shoes?"], ["L", "They gave me boots."], ["I", "Is it cold? Take a sweater. Is somebody there with you?"], ["L", "A Mr. Vayter. He's very quiet."], ["I", "Good. Go stand by the window. I'm waving."], ["L", "…I'm waving too."]],
        sat: "Every time around, I think I'll be done looking.", sat2: "Me too. And I just got here.", bye: "You're going? Close it behind you.", byePot: "Take the pot. It's a good pot. Come back with it full.", bye2: "Bye, Mr. Vayter.",
    },
    wk: {
        sGlove: ["Hold: left glove", "Hold: right glove", "Hold: the bubble"], sGrab: "Hold on here", sIn: "Go in", sBack: "Back inside", sTurn: "Hold: turn it. Let go on green",
        suit: "Glove. Other glove. Then your head.", echo: "Hello? …Hello. It's just me in here.", job: "The antenna gets one station. KVETCH, 1450. Three bolts. Try.", under: "…That's everybody. Everybody's down there.", rail: "Follow the yellow rail up. The antenna is the colander.",
        nono: "No no no no no!", africa: "Get it before it reaches Africa, please.", got: "GOT it! Did you see that?", back: "I saw. Now put it where it lives.", gone: "It's gone. It's a star now.", extra: "Faivish packs one extra. He always has one left over.",
        good: ["That's a bolt.", "Nice hands.", "My mother couldn't do it better. She tried."], tight: "Easy. It's a colander.", loose: "It'll hold. Things hold up here. Nothing pulls.",
        kvetch: "…and it's bumper to bumper on the Belt, folks, bring a book…", kvetch2: "That's a second station. I missed being annoyed.", stay: "You can come in. Or don't. Look left in a minute.", sun: "Here it comes. Sixteen a day. I still get up for it.",
        taut: "That's all the line there is.", laundry: "Laundry! Coming in!", inJob: "Good. Now the soup and the traffic.", inNo: "So? Big, no?",
    },
};
/** Her couch in the Kneidel, from the middle of the cabin. */
export const SEAT = { x: 0.62, y: -1.33, z: 0.42 };
