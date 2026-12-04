// ✨ WHAT'S NEW — the notes a returning player reads on the title (features/whatsnew). DATA, shipped with the game's
// code, so the notes always match the copy she's running (the web, the iPhone app's over-the-air copy, the service
// worker's kept copy).
//
// HOUSE STYLE (3d/docs/words.md — the game's warm, silly voice, for a ten-year-old and their parent):
//   • say what she can now DO, in plain words; no version numbers, no "fixed a bug in…", nothing only a coder knows;
//   • title: 2–6 words, one emoji at the start (the `emoji` field — never in the text);
//   • text: one or two friendly sentences, ≤ 140 characters;
//   • wholesome — Dina's mode shares the title: crime only as a light cartoon hint; nothing holy as a joke;
//   • not every change: only what a player would notice and enjoy. Fixes nobody would notice don't get a note.
// KINDS: "big" (shown first) · "small" · "secret" — a secret's `text` is NEVER shown (it says, for us, what it is); its
//   `hint` feeds the one teasing line at the bottom ("…and a few things we're not telling you about. <hint>").
// `where` (optional): a 📍 Map place id (ctx.pins) — the card offers "Show me" when that place is on the Map.
// NEWEST FIRST. Ids are unique and never reused. Landing something a player would notice? Add ONE entry here (≤ 2 a
// landing; AGENTS.md's landing checklist). scripts/tests3d/whatsnew.js checks every entry.
export const NOTES = [
    // ── 2026-12-04 ──
<<<<<<< HEAD
    { id: "same-rooms", date: "2026-12-04", kind: "small", emoji: "🍺", title: "One bar for everyone",
        text: "In shops and the bar, everyone sees the same people say the same thing. Chat with the bartender and your friend sees him turn to you." },
=======
    { id: "street-together", date: "2026-12-04", kind: "small", emoji: "🦹", title: "Street crime, with company",
        text: "Catch a porch pirate or a robber and everyone nearby sees who did it. Yanky's cups take turns now, and it's free. He still always wins." },
>>>>>>> origin/main
    // ── 2026-12-02 ──
    { id: "train-window", date: "2026-12-02", kind: "small", emoji: "🚇", title: "Window seat on the Q",
        text: "Watch Midwood go by at window height when you ride the Q to the next station." },
    { id: "house-friends", date: "2026-12-02", kind: "small", emoji: "🏠", title: "Company in the kitchen",
        text: "Visit a house together and watch the same family move around. See what your friend picks up, and slip in without getting stuck." },
    { id: "impound-hand", date: "2026-12-02", kind: "small", emoji: "🚗", title: "Back behind the wheel",
        text: "The camera follows Lulu into the impound. Walk up to your car and tap the hand to get it back." },
    { id: "play-update", date: "2026-12-02", kind: "small", emoji: "📱", title: "Ready for the road",
        text: "Tap Play on iPhone to see what's new while the game updates. Lulu heads out when it's ready!" },
    // ── 2026-11-30 ──
    { id: "endless-road", date: "2026-11-30", kind: "small", emoji: "🔁", title: "The highway never ends",
        text: "Drive either way for as long as you like. The road goes round and round, towns and all." },
    { id: "real-doors", date: "2026-11-30", kind: "small", emoji: "🚪", title: "Doors open. Actual doors.",
        text: "Shop doors, the shul, City Hall and the yeshiva now swing open when you walk in, and shut behind you. A closed shop just rattles." },
    { id: "room-camera", date: "2026-11-30", kind: "small", emoji: "🎥", title: "A better look indoors",
        text: "Sit down or use something in a room and the camera steps back so you can see her and the thing. No more hair-cam." },
    { id: "things-move", date: "2026-11-30", kind: "small", emoji: "🚩", title: "Little things move now",
        text: "Toll gates lift as you drive up, city hall's flags wave, and shop signs flip round when they open." },
    { id: "safes-easier", date: "2026-11-30", kind: "big", emoji: "🔐", title: "Safes are easier to spot",
        text: "Look for the little Shmira Safes sign by a front path. And listen to the neighbours." },
    { id: "court-front-door", date: "2026-11-30", kind: "small", emoji: "⚖️", title: "Out of court, out the front door",
        text: "Case dismissed? You walk right out of that town's courthouse, even if your phone napped while you waited." },
    // ── 2026-11-29 ── (the day's six headlines first: a returning player's card shows the big ones)
    { id: "shiny-traffic", date: "2026-11-29", kind: "small", emoji: "🚕", title: "Shinier cars on the road",
        text: "Taxis, buses, cop cars and the minivans next to you got rounder, with real wheels and chrome. Hop in one to see it up close." },
    { id: "shared-street", date: "2026-11-29", kind: "big", emoji: "🌍", title: "Everyone on the same street",
        text: "Other players now share your towns and your highway, in their own cars and their own clothes. Give them a honk hello!" },
    { id: "lulu-moves", date: "2026-11-29", kind: "big", emoji: "💃", title: "Lulu moves like Lulu",
        text: "She walks, runs, sits and waves with real knees and elbows now. Her car got a glow-up too." },
    { id: "longer-days", date: "2026-11-29", kind: "big", emoji: "🌇", title: "Longer days",
        text: "A day in town now lasts about half an hour, with a long golden evening. The night is short. Mostly." },
    { id: "ride-with-friend", date: "2026-11-29", kind: "big", emoji: "👯", title: "Hop in with a friend",
        text: "Walk up to a friend's car and press the hand button to ride along with them. No phone needed." },
    { id: "safes", date: "2026-11-29", kind: "big", emoji: "🔐", title: "Some houses keep a safe",
        text: "The family knows the code. You don't. Yet." },
    { id: "earn-more", date: "2026-11-29", kind: "big", emoji: "💰", title: "More ways to earn coins",
        text: "Look for HELP WANTED boards, deliveries, rides and lost wallets. There's work all over town now." },
    { id: "ride-the-q", date: "2026-11-29", kind: "small", emoji: "🚇", title: "Ride the Q",
        text: "Midwood's stations count down to the next train. Hop on the Q to the next stop! Lakewood's geese will take bread, too." },
    { id: "playground", date: "2026-11-29", kind: "small", emoji: "🛝", title: "Out to play",
        text: "Swings and a see-saw in the school yards, and a hoop past Lakewood's bus depot for free throws." },
    { id: "room-seats", date: "2026-11-29", kind: "small", emoji: "🪑", title: "Sit, skip and ride",
        text: "Grab a seat at the pizza shop or a stool at the lanes, skip a stone on the lake, ride the Midwood bus. If it looks usable, try it!" },
    { id: "shop-orders", date: "2026-11-29", kind: "small", emoji: "🏪", title: "Your shop got busy",
        text: "The wedding hall wants trays, the neighbours want rugelach, and your shelves finally look like a shop." },
    { id: "tow-to-you", date: "2026-11-29", kind: "small", emoji: "🚛", title: "Tuvia brings your car to you",
        text: "Car stuck at the impound? Pay the fee and Tuvia's tow truck drives it right to where you're standing." },
    { id: "repair-crews", date: "2026-11-29", kind: "small", emoji: "🔧", title: "Broken things get fixed",
        text: "Bumped a hydrant or knocked something over? A work crew turns up later and puts it right, good as new." },
    { id: "dreidels-to-gelt", date: "2026-11-29", kind: "small", emoji: "🪙", title: "Dreidels became coins",
        text: "The golden dreidels on the road are coins now. Any dreidels you'd saved went straight into your wallet." },
    { id: "new-songs", date: "2026-11-29", kind: "small", emoji: "🎵", title: "New songs on the radio",
        text: "Fifteen new songs and a brand-new station. Turn it up!" },
    { id: "roll", date: "2026-11-29", kind: "small", emoji: "🤸", title: "Roll out of reach",
        text: "When someone dives to grab you on foot, roll at the last second. Timing is everything." },
    { id: "calm-drive", date: "2026-11-29", kind: "small", emoji: "🧘", title: "A calmer drive",
        text: "Fewer lines pop up while you drive through town, so you can just enjoy the ride." },
    { id: "secret-jukebox", date: "2026-11-29", kind: "secret", emoji: "🎵", title: "The lanes' jukebox",
        text: "A jukebox at the lanes (a coin = a radio song for the whole alley), a soda fridge + gumball machine, a mirror (ci/roomprops).",
        hint: "The lanes got a jukebox. It only has one good song. Find it." },
    { id: "impound-ways", date: "2026-11-29", kind: "secret", emoji: "🔩", title: "More ways out of the impound",
        text: "Impound break-in: hide Bruno's sandwich, flip the camera's fuse, or grab his keys and drive out. 3 tries a day.",
        hint: "Bruno the night guard has a weakness. It's on rye." },
    { id: "secret-wholesale", date: "2026-11-29", kind: "secret", emoji: "📦", title: "Shop owners trade",
        text: "ci/shops2: wholesale between players' shops (the back room's offer menu, the crate in another's shop), upgrades + looks at the keys.",
        hint: "Shop owners have a back room deal or two. Check behind the counter." },
    { id: "secret-couple", date: "2026-11-29", kind: "secret", emoji: "🤫", title: "Shloime and Toby",
        text: "Shloime + Toby's secret: six beats found in Midwood and Lakewood, one a real day (features/family/couple.js).",
        hint: "Two people in town are hiding something. Can you keep a secret?" },
    { id: "secret-safe-clues", date: "2026-11-29", kind: "secret", emoji: "🔎", title: "Where the codes hide",
        text: "Safe codes are family facts, found from clues inside and outside, by talking to people, or from the dial's clicks.",
        hint: "Keep an eye on the bookcases." },
    { id: "secret-statue", date: "2026-11-29", kind: "secret", emoji: "🗿", title: "The mayor's statue",
        text: "The mayor statue, the gold minivan and the Lookout binoculars have their own ✋ uses (features/useit).",
        hint: "Not every statue is just a statue." },
    { id: "secret-hopscotch", date: "2026-11-29", kind: "secret", emoji: "🟨", title: "Chalk on the sidewalk",
        text: "Chalk hopscotch on three of Midwood's sidewalks: ten hops on a beat, the best score chalked beside it (features/useit/play.js).",
        hint: "Somebody chalked something on Midwood's sidewalks. Hop to it." },
    // ── 2026-11-28 ──
    { id: "fuel", date: "2026-11-28", kind: "big", emoji: "⛽", title: "Gas and charging",
        text: "Cars need gas now, and electric cars need a charger. Fill up at a pump. Run dry? Help is one call away." },
    { id: "both-ways", date: "2026-11-28", kind: "big", emoji: "↔️", title: "Drive the highway both ways",
        text: "Turn around and drive the other way. The signs face you, and a map ping guides you the whole way there." },
    // ── 2026-11-27 ──
    { id: "dealers", date: "2026-11-27", kind: "big", emoji: "🏎️", title: "Two new car dealerships",
        text: "Mazelati of Monsey sells fancy cars (bring your haggling face). Tushla Motors sells electric ones. Both are off the highway." },
    { id: "own-shop", date: "2026-11-27", kind: "big", emoji: "🏪", title: "A shop of your own",
        text: "Rent an empty storefront in town, fill the shelves and make it yours." },
    { id: "bowling", date: "2026-11-27", kind: "big", emoji: "🎳", title: "Bowling in Midwood",
        text: "East Midwood Lanes is open at the end of Avenue M. Bowl alone, against Shimmy, or with anyone in the alley." },
    { id: "yeshiva", date: "2026-11-27", kind: "small", emoji: "🎓", title: "The big yeshiva",
        text: "A huge yeshiva now stands on Minivan Way in Lakewood. Walk in and see what happens." },
    { id: "clothes", date: "2026-11-27", kind: "small", emoji: "👗", title: "Clothing shops",
        text: "Try on outfits in the Midwood and Lakewood clothing shops, then wear them right out the door." },
    { id: "speed-cameras", date: "2026-11-27", kind: "small", emoji: "📸", title: "Smile for the camera",
        text: "Speed cameras now watch Ocean Parkway. Zoom past and the ticket shows up in your mailbox, with a photo." },
    { id: "install", date: "2026-11-27", kind: "small", emoji: "📥", title: "Play it like an app",
        text: "On many computers and Android phones, you can install the game from Settings, so it opens in its own window." },
    { id: "secret-trophy", date: "2026-11-27", kind: "secret", emoji: "🏆", title: "The 1994 trophy",
        text: "East Midwood Lanes' trophy case is missing the 1994 trophy; bring it home (features/lanes).",
        hint: "A bowling trophy went missing in 1994. Somebody in town knows where it is." },
];
