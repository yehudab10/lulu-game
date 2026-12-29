// features/ilhotel/data.js — 🛎️ A PLACE TO STAY IN ISRAEL (ci/ilhotel): every name, price, line and number.
//
// A town abroad says WHERE in its own data (town/towns/<id>.js): `hotel: { id, style, view, shabbos, lot, door, rooms }`
// (one or a list) and `beds: [{ id, kind: "hostel" | "couch", price, door }]`. This file says WHO and WHAT: names,
// people, lines. A place with no entry here still works from its town data alone (STYLE gives it a name + lines).
// Parodies only (no real hotel names or marks), jokes about people only, warm; nothing holy is a prop; no bar here.

/** The stays engine's settings for every bed abroad (features/hotel/stay.js — the ONE engine): its own shop id, events,
 *  and Israel's clock (+7 h) for "until noon tomorrow". */
export const CFG = { shop: "ilhotel", ev: "ilhotel", stat: "ilhotelStays", checkoutHour: 12, offsetH: 7, rooms: [312, 318, 415, 418, 521, 524] };

/** How long she's 😴 Rested after a night (minutes, features/perks), by what she slept in. */
export const RESTED = { suite: 240, room: 180, bunk: 60, couch: 120, dorm: 150 };      // (dorm: features/sem's bunk)
/** Late checkout (asked nicely at the desk, once a stay): until this hour (Israel's) on the checkout day. */
export const LATE = { hour: 15 };
/** The breakfast buffet (guests, once a stay): 🍽️ Fed. Its open hours by Israel's clock (outside them: the leftovers). */
export const BREAKFAST = { from: 6.5, to: 10.5, salads: 40 };
/** Nights (Israel's clock) — the window's floodlights, the lobby's lamps. */
export const NIGHT = { from: 18.6, to: 5.6, dusk: 17.4 };

/** The look of a hotel by its `style` (and every default a place without its own entry takes). */
export const STYLE = {
    grand: { name: "The Grand", he: "המלון הגדול", stone: ["#E7D3B4", "#E0C9A6", "#EAD9BD", "#DCC3A0"], trim: "#F3E8D3", accent: "#1F3B6B", gold: "#C9A227",
        floors: 6, roomName: "a room", suiteName: "the suite", lift: "the elevator" },
    tower: { name: "The Seafront", he: "מלון החוף", stone: ["#F7F7F2", "#F1F1EA", "#FBFBF7", "#ECECE4"], trim: "#FFFFFF", accent: "#0277BD", gold: "#4FC3F7",
        floors: 14, roomName: "a sea-view room", suiteName: "the corner suite", lift: "the elevator" },
};

/** The places, by their id in a town's data. */
export const PLACES = {
    kingdovid: {
        name: "The King Dovid", he: "מלון דוד המלך", sub: "JERUSALEM · EST. 1931-ISH", emoji: "🏰",
        roomName: "A room facing the walls", suiteName: "The Royal-ish Suite",
        roomSmall: "the window looks at the Old City walls · sleep → 😴 Rested, jet lag gone · breakfast → 🍽️ Fed · the concierge",
        suiteSmall: "the corner over the walls · the longest Rested · everything a guest gets",
        desk: { name: "Mr. Aharoni (front desk)", colors: { Shirt: "#1F3B6B", Pants: "#1B1B1B", Hair: "#9E9E9E" } },
        concierge: { name: "Yehudit (the concierge)", colors: { Shirt: "#3E2723", Pants: "#1B1B1B", Hair: "#212121" } },
        doorman: { name: "Shimon (the doorman)", colors: { Shirt: "#8D1B1B", Pants: "#1B1B1B", Hair: "#5D4037" } },
        pianist: { name: "The pianist", colors: { Shirt: "#1B1B1B", Pants: "#1B1B1B", Hair: "#BDBDBD" } },
        lines: {
            arrive: ["Oh. This is the kind of lobby where you whisper.", "Marble. Marble everywhere. Even the marble has marble.", "I feel underdressed. In my best outfit."],
            desk: [
                "Welcome to the King Dovid. Kings have stayed here. And their mothers, who complained about the pillows.",
                "Every room faces the walls of the Old City. Some face them more than others. Yours faces them a LOT.",
                "Checkout is at noon. Kings get until one. You are not a king. But I like you.",
            ],
            offer: "A room tonight? The window looks right at the walls of the Old City. At night they light up. You'll forget to sleep.",
            back: room => `Room ${room}, welcome back. The elevator is behind you. It's slow. It's historic.`,
            key: (room, suite) => `${suite ? "The Royal-ish Suite" : `Room ${room}`}. Here is your key — a real brass key on a tassel. Please don't take it to America.`,
            poor: "Ah. The King Dovid is… a dear hotel. There's a hostel on HaNevi'im — clean, cheerful — and family never charges. Go to your Dodah!",
            shabbosNo: "It's Shabbos, motek — no money at the desk until it's out. A booked room just goes on. Sit, have a cookie, Shabbat shalom.",
            shabbosBack: room => `Shabbat shalom! Room ${room} — the Shabbos elevator is on, it stops on every floor. Every. Floor.`,
            late: "Late checkout? For you — three o'clock. Don't tell the man in 417, he asked rudely.",
            lateNo: "You already have late checkout. Any later and you'd be a tenant.",
            checkedOut: "Checked out! Come back — the walls will still be there. They've been there a while.",
            doorman: ["Welcome, welcome! Mind the step — it's from 1931.", "Taxi? No? Good. Walk. Jerusalem is for walking.", "My cousin has a shop on Ben Yehuda. Tell him Shimon sent you. He'll give you a 'special price'."],
            piano: ["He's playing 'Jerusalem of Gold'. Again. Nobody minds.", "The pianist takes requests. He then plays what he wanted to play.", "A grandmother is humming along. Loudly. In a different key."],
            guests: ["An American family is arguing about what time it is in New Jersey.", "A tour group in matching hats is counting itself. Twenty-nine. Thirty. Twenty-nine.", "A man in a suit is on three phones."],
        },
        tips: [
            { pin: "jlm:shuk", line: "Machane Yehuda — the shuk. Go hungry, go early, and when he says 'for you, special price', smile. It's the same price." },
            { pin: "jlm:tram", line: "The light rail runs right past our door. Jaffa Gate to the shuk in ten minutes. Hold on — the drivers are enthusiastic." },
            { pin: "jlm:benyehuda", line: "Ben Yehuda after dark: the buskers, the cafés, the seminary girls buying the same sweatshirt. Go, sit, watch." },
            { pin: "jlm:tour", line: "First time? Moti with the orange flag on Zion Square does a free walking tour. His facts are… mostly facts. He walks you to everything." },
            { pin: "jlm:sheshbesh", line: "There's a man called Zvika at a little table on Ben Yehuda. Play him at shesh-besh. Lose graciously — he'll tell everyone either way." },
        ],
        rested: { room: RESTED.room, suite: RESTED.suite },
    },
    hostel: {
        name: "Hostel Yalla Yalla", he: "הוסטל יאללה יאללה", sub: "BUNKS · WIFI · OPINIONS", emoji: "🛏️",
        host: { name: "Noam (the night desk)", colors: { Shirt: "#2E7D32", Pants: "#37474F", Hair: "#212121" } },
        snorer: { name: "The snorer (top bunk)" }, guitar: { name: "Guitar guy" },
        lines: {
            offer: price => `A bunk tonight? ${price} coins, a locker, a towel, and the bottom bunk because you asked nicely. Breakfast is a cucumber.`,
            key: bunk => `Bunk ${bunk}. The guy above you snores. The guy across plays guitar. They've formed a band. Sleep well!`,
            poor: "No coins? No worries — but no bunk either. You have family here? Everybody has family here. Go!",
            back: "Your bunk's still yours. Nobody touched it. Somebody sat on it. Not touched.",
            shabbosNo: "Shabbos — we don't take money till it's out. You booked already? Then your bunk is waiting!",
            guitar: ["♪ Wonderwall, but in Hebrew ♪", "He knows four chords. He's very proud of all four.", "'Anyone want to hear a song I wrote?' Nobody: '…' Him: '…okay so'"],
            snore: ["ZZZRRRRRNK.", "…hhhhhhHHHNNNGK.", "(a snore so deep it has its own weather)"],
        },
        rested: { bunk: RESTED.bunk },
    },
    ruchie: {
        name: "Dodah Ruchie's", he: "דודה רוחי", sub: "A COUCH · FREE · FOOD, NO MATTER WHAT", emoji: "🛋️",
        aunt: { name: "Dodah Ruchie", colors: { Shirt: "#6A1B9A", Pants: "#4A148C", Hair: "#5D4037" } },
        lines: {
            hello: ["LULU! Come in, come in! You're so thin. Sit. Eat.", "Shefelah! You came! Your Ima said you might. Sit, I'll heat something.", "Look at you! Sit. Eat first, talk after."],
            offer: "Sleep here tonight! The couch is made up. It's always made up. I made it up in 1994.",
            sleep: "Lights out — I'll leave a plate in case you're hungry at night. And one in case you're not.",
            morning: "Good morning! I made eggs. And a salad. And another salad. Eat, you have a long day of walking.",
            fed: "You ate! Good. Take a sandwich for later. Take two. One for the tram.",
            already: "You already ate. So eat again. …Fine, a rugelach. One.",
            back: "You're sleeping here again? Wonderful! The couch missed you. I missed you more.",
            shabbos: "Shabbat shalom! Family doesn't pay, Shabbos or not. Sit. There's chulent. There's always chulent.",
        },
        rested: { couch: RESTED.couch },
    },
    // ── 🏖️ Tel Aviv (its town data: telaviv.js › hotel + beds). Not Shabbos-keeping places (no `shabbos` in their data):
    //    the city stays open, so the desk takes a booking on Shabbos there.
    tlvSeaHotel: {
        name: "The Sababa Sands", he: "מלון סבבה על החול", sub: "TEL AVIV · ON THE BEACH · ROUGHLY", emoji: "🏖️",
        roomName: "A sea-view room", suiteName: "The Very Corner Suite",
        roomSmall: "a balcony on the sea · sleep → 😴 Rested, jet lag gone · breakfast → 🍽️ Fed · the concierge",
        suiteSmall: "the corner over the beach · the longest Rested · everything a guest gets",
        clocks: "TEL AVIV   ·   NEW YORK   ·   LONDON",
        desk: { name: "Shai (front desk)", colors: { Shirt: "#0277BD", Pants: "#ECEFF1", Hair: "#4E342E" } },
        concierge: { name: "Gadi (the concierge)", colors: { Shirt: "#FFFFFF", Pants: "#455A64", Hair: "#212121" } },
        doorman: { name: "Moti (the doorman)", colors: { Shirt: "#00897B", Pants: "#ECEFF1", Hair: "#795548" } },
        pianist: { name: "The lounge DJ", colors: { Shirt: "#212121", Pants: "#212121", Hair: "#FFB300" } },
        lines: {
            arrive: ["White, glass, a breeze, sand on the floor. This lobby is on vacation.", "Everyone here is wearing flip-flops. Even the manager.", "It smells like sunscreen and coffee. I live here now."],
            desk: [
                "Welcome to the Sababa Sands! Every room has a balcony. Every balcony has the sea. Every sea has… one guy doing push-ups.",
                "Towels for the beach are by the elevator. Please return them. Last year we lost four hundred. To the sea, we think.",
                "Checkout is at noon. Nobody in Tel Aviv is awake before noon, so: relax.",
            ],
            offer: "A room tonight? A balcony on the sea — the sun goes into the water right in front of you. Every evening. People clap.",
            back: room => `Room ${room}, welcome back! The elevator is behind you. It's fast. This isn't Jerusalem.`,
            key: (room, suite) => `${suite ? "The Very Corner Suite" : `Room ${room}`}. Your key card — keep it away from your phone, it gets shy. Enjoy the sea!`,
            poor: "Ooh — not tonight, motek. There's a hostel right next door, Sandy Feet — cheap, cheerful, sand included.",
            shabbosNo: "Shabbat shalom! Desk's open — this is Tel Aviv.",
            shabbosBack: room => `Shabbat shalom! Room ${room} — the regular elevator and the Shabbos elevator, take your pick.`,
            late: "Late checkout? Three o'clock. Go swim, come back, shower. That's the Tel Aviv way.",
            lateNo: "You already have late checkout. Any later and you'd need a lifeguard license.",
            checkedOut: "Checked out! The sea isn't going anywhere. Come back.",
            doorman: ["Shalom! Shoes optional, smile required.", "Beach is that way. Everything is that way, actually.", "My brother teaches surfing. He's very bad at it. Very fun."],
            piano: ["The DJ is playing something with waves in it. Real waves are right there, but okay.", "The lounge DJ takes requests. He plays them three hours later.", "Somebody's dancing by the pool. The music's in here."],
            guests: ["A family from Brooklyn is comparing sunburns.", "A man in a towel is on a work call. With video.", "Two grandmothers have taken every beach chair 'for the grandchildren'. The grandchildren are in Haifa."],
        },
        tips: [
            { pin: "tlv:beach", line: "The beach, motek — the sand starts outside the door. Swim between the flags, the lifeguard yells either way." },
            { pin: "tlv:rothschild", line: "Rothschild Boulevard: walk the middle, under the trees. Every bench has a dog, every dog has an opinion." },
            { pin: "tlv:dizengoff", line: "Dizengoff Square — the fountain turns, the shops are open, the coffee is strong. Sit and watch the whole city go past." },
            { pin: "tlv:dizengoff", line: "Thursday night? Everybody's out on Dizengoff till two. You'll be asleep. Good — but go see it before." },
        ],
        lulu: {
            sleep: ["Lights out. The sea is RIGHT there, shushing me.", "Okay. Bed. Waves, you can keep going, I'm sleeping.", "Balcony door open a crack. Sea breeze. ZZZ."],
            morning: ["Good morning, Tel Aviv! The sea's still there. I checked.", "I slept like a seagull. A very tired seagull.", "Rested. Salty. Ready for the beach. And breakfast."],
        },
        good: "🛏️ a balcony on the sea until noon tomorrow (Israel's) · 😴 Rested + 🥱 jet lag gone · 🍽️ the breakfast · 🗺️ the concierge's tip · your day starts here",
        rested: { room: RESTED.room, suite: RESTED.suite },
    },
    tlvHostel: {
        name: "Sandy Feet Hostel", he: "הוסטל רגליים בחול", sub: "BUNKS · SURFBOARDS · SAND EVERYWHERE", emoji: "🛏️",
        sign: ["SANDY FEET HOSTEL", "הוסטל רגליים בחול"], panel: "#F6F4EE", surround: "#FFFFFF", shutter: "#4FA3B8",
        host: { name: "Yoav (the night desk)", colors: { Shirt: "#00838F", Pants: "#37474F", Hair: "#FBC02D" } },
        snorer: { name: "The snorer (top bunk)" }, guitar: { name: "Ukulele guy" },
        lines: {
            offer: price => `A bunk tonight? ${price} coins, a locker, a towel that used to be white, and the beach forty steps away. I counted.`,
            key: bunk => `Bunk ${bunk}. Shake the sand out first. It won't help, but shake it.`,
            poor: "No coins, no bunk, sorry! But you're never stuck here — the sherut runs to Jerusalem all night, and broke rides free. You have family there? Everybody has family there.",
            back: "Your bunk's still yours. There's sand in it. There's always sand in it.",
            shabbosNo: "Shabbos — we don't take money till it's out. You booked already? Then your bunk is waiting!",
            guitar: ["♪ a ukulele version of a song that didn't need one ♪", "He knows three chords. On a ukulele, that's plenty.", "'This one's about the sea.' They're all about the sea."],
            snore: ["ZZZRRRRRNK.", "…hhhhhhHHHNNNGK.", "(a snore with the rhythm of the waves)"],
        },
        lulu: {
            bunkSleep: ["Earplugs in. Sand out. Mostly out.", "The snorer and the sea are in the same key. ZZZ."],
            morning: ["Good morning, Tel Aviv! There's sand in my ear.", "I slept! The snoring stopped at four. The ukulele started at five.", "Rested. Sandy. The beach is forty steps away. I'm counting too."],
        },
        good: "🛏️ a bunk by the beach, cheap · 😴 Rested (a bit — the snorer) + jet lag gone · broke? the sherut to family in Jerusalem rides free · your day starts here",
        rested: { bunk: RESTED.bunk },
    },
};

/** The lift between the lobby and her floor — the black card's words (abroad's travel card). */
export const LIFT = {
    up: { line: "🛗 Up to your floor", sub: "the elevator · very historic · very slow" },
    down: { line: "🛗 Down to the lobby", sub: "the elevator" },
    shabbosUp: { line: "🛗 The Shabbos elevator", sub: "stopping at every floor: 1 · 2 · 3 · 4 · 5…" },
    shabbosDown: { line: "🛗 The Shabbos elevator", sub: "…5 · 4 · 3 · 2 · 1 · lobby. Worth it." },
    hold: 1.2, shabbosHold: 2.6,
};

/** Her own lines, wherever she stays. */
export const LULU = {
    sleep: ["Lights out. Jerusalem's outside the window. I'm inside a cloud.", "Okay. Bed. Jet lag, you are DISMISSED.", "I'm just going to close my eyes for… ZZZ."],
    morning: ["Good morning, Jerusalem! I'm a whole new person.", "I slept like a king. A small king. A princess.", "Rested. Showered. Ready for forty salads."],
    window: ["Those are the walls of the Old City. From my WINDOW.", "The walls go gold at sunset. I'm not leaving this window.", "Look at that. Ima would cry. I'm sending her a picture."],
    windowNight: ["The walls are all lit up. It looks like a dream.", "At night the walls glow. Like someone left the lights on for everyone."],
    seaDusk: ["The sun's going into the water. Every evening. Show-off.", "Somebody down there is clapping. For the SUN."],
    seaNight: ["You can't see the sea at night. You can hear it thinking.", "The moon left its light on. The whole way to the edge."],
    sea: ["That's the sea. From my BALCONY.", "Waves, wind, a guy doing push-ups on the beach. Perfect."],
    safe: ["A safe! For my valuables! …I put in a gum wrapper. It's safe now.", "The code is 1-2-3-4. It's always 1-2-3-4.", "Locked my passport in. Then panicked. Then unlocked it. Then locked it again."],
    bunkSleep: ["Earplugs: in. Snorer: louder than earplugs. Sleep anyway.", "A bunk bed. I'm eight years old again. I love it."],
    couchSleep: ["Dodah's couch. It smells like soup and love.", "Under a crocheted blanket from 1981. Best bed in Jerusalem."],
};

/** The breakfast buffet (the Israeli hotel breakfast IS the joke). */
export const BUFFET = {
    label: "🍳 Eat at the breakfast buffet",
    open: [
        "Forty salads. At seven in the morning. Israel, you are INCREDIBLE.",
        "Shakshuka, three cheeses, olives, a cucumber salad, a different cucumber salad, and… a third cucumber salad.",
        "I came for an egg. I'm leaving with a plate shaped like a mountain.",
    ],
    closed: "Breakfast's over — but there's a tray of rugelach 'for the guests'. I'm a guest. Fed!",
    guests: "The buffet is for hotel guests, motek. Smell it, though. Smelling is free.",
    done: "I already had breakfast. I had breakfast for a WEEK.",
};

/** The concierge's desk. */
export const CONCIERGE = {
    label: "🗺️ Talk to the concierge",
    hello: "What can I do for you? I know everyone. Some of them owe me favors.",
    opts: ["A tip for today", "Ask nicely for a late checkout", "Just looking"],
    again: "One tip a day, motek — more and you'll spend the whole trip following my advice. Which, honestly, good.",
    guestOnly: "Late checkout is for guests. You'd need a room first — the desk is right there.",
    generic: name => `Everyone asks me about ${name}. Go — I've put it on your Map.`,
};

/** 📍 The 📱 Map's "what you get here" lines. */
export const GOOD = {
    hotel: "🛏️ a room until noon tomorrow (Israel's) · 😴 Rested + 🥱 jet lag gone · 🍽️ the forty-salad breakfast · 🗺️ the concierge's tip · your day starts here",
    hostel: "🛏️ a bunk, cheap · 😴 Rested (a bit — the snorer) + jet lag gone · your day starts here",
    couch: "🛋️ free, always · 😴 Rested + 🍽️ Fed whether you want it or not · your day starts here",
};

/** The front's words: the sign (English + Hebrew, right-to-left). */
export const SIGNS = {
    hostel: ["HOSTEL YALLA YALLA", "הוסטל יאללה יאללה"],
    ruchie: ["RUCHIE · 3rd FLOOR", "רוחי · קומה 3"],
};
