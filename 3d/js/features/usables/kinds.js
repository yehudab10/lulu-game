// features/usables — ✋ EVERYTHING THAT LOOKS USABLE IS USABLE (the owner 2026-11-29: "if there's any items or props that Lulu
// could use but aren't usable in any way — make them usable with animation as well"). THE SHARED TABLE: indoors (homes,
// Ima's house, the public rooms on the interiors engine — ci/safes) and OUTDOORS (benches, swings, vending machines,
// payphones, mailboxes — ci/useit) use the SAME kinds, so a bench sits like a couch and a payphone rings like a wall phone.
//
//   KINDS[kind] = {
//     label | label(state)   the ✋ prompt (one at a time: the nearest thing she FACES — the engines already pick one)
//     states                 how many states it cycles through (2 = on / off, open / shut; 1 = a one-shot)
//     pose                   her pose code for friends' screens (ctx.foot.pose — the friends agent's: 11 SIT on a prop ·
//                            12 REACH · 13 TOSS · 14 LEAN; 0 clears) — her own figure is posed by the host
//     hold                   she stays (sitting / lying) until she moves or presses again
//     motion                 what the THING does: "hinge" (a door / lid swings — the spec gives the angle) · "slide" (a
//                            drawer) · "lift" (blinds) · "rock" · "bob" (a squeeze) · "press" (a switch) · null
//     sound                  a short synthesized cue name (index.js SOUNDS)
//     lines                  a few bubbles (one, picked, on use) — never a toast
//     first                  ci/earn's one-time first-use id is the THING (`what`: "fridge", "couch"…), not the kind
//     noise                  how loud using it is for anyone who might hear (0 = silent) — the host decides what hears
//     outdoor                { label, first: [ids], noise } — the same kind out in the world (ci/useit), where it differs
//     first                  (outdoor kinds) ci/earn's first-use ids for the things of that kind
//   }
// A host attaches a thing with ctx.usables.attach(room, { id, kind, what, obj, part, x, z, r, … }) — see index.js.
export const KINDS = {
    sit: { label: s => (s ? "🧍 Stand up" : "🪑 Sit down"), states: 2, pose: 11, hold: true, motion: null, sound: "creak", noise: 0.4,
        outdoor: { label: "🪑 SIT", first: ["bench", "lawnChair", "sukkah", "busStop"], noise: 0.3 },     // (outdoors: she gets up when she moves — no stand-up label; ci/useit)
        lines: ["*sits* …ahh. Comfy.", "*sits down* …she could stay here forever. She won't. But she COULD.", "*plops down* …this is where the magic happens. The sitting magic."] },
    lie: { label: s => (s ? "🧍 Get up" : "🛏️ Flop on the bed"), states: 2, pose: 11, hold: true, motion: null, sound: "creak", noise: 0.3,
        lines: ["*flops on the bed* …five minutes. FIVE.", "*lies down* zzz… *snort* …I'm awake! I'm awake.", "*lies down* …the ceiling has a crack shaped like Bubbe."] },
    open: { label: (s, w) => (s ? `✋ Close the ${w}` : `✋ Open the ${w}`), states: 2, pose: 12, motion: "hinge", sound: "creak", noise: 0.6,
        lines: ["*opens it* …", "*peeks inside* …", "*opens it* …nothing she needs. Probably."] },
    drawer: { label: (s, w) => (s ? `✋ Close the ${w}` : `✋ Open the ${w}`), states: 2, pose: 12, motion: "slide", sound: "slide", noise: 0.5,
        lines: ["*slides it open* …takeout menus. Forty of them.", "*opens the drawer* …batteries, rubber bands, one (1) key to nothing.", "*the junk drawer* …every family has one. This one has a LOT."] },
    switch: { label: s => (s ? "💡 Turn the lights off" : "💡 Turn the lights on"), states: 2, pose: 12, motion: "press", sound: "click", noise: 0.2,
        lines: ["*click*", "*click* …dramatic.", "*flicks the switch* …ooh."] },
    tap: { label: "🚰 Run the tap", states: 1, pose: 12, motion: null, sound: "water", noise: 0.8,
        lines: ["*the tap runs* …refreshing.", "*washes her hands* …hygiene. Even on a heist.", "*drinks from her hand* …tap water. Mmm. A good year."] },
    tv: { label: s => (["📺 Turn the TV on", "🔊 Turn it UP", "📴 Turn it off"][s] || "📺 Try the TV"), states: 3, pose: 12, motion: null, sound: "tv", noise: 0,
        lines: ["*click* …a cooking show. A man is very angry at a soufflé.", "*click* …the news. Rain. Then more rain.", "*click* …a game show. Somebody won a BOAT."] },
    radio: { label: s => (["📻 Turn the radio on", "🔊 Turn it UP", "📴 Turn it off"][s] || "📻 Try the radio"), states: 3, pose: 12, motion: null, sound: "radio", noise: 0,
        lines: ["*click* …\"…and that was 'Od Yishama' for the fourth time this hour.\"", "*click* …a traffic report. Everything's jammed. Always.", "*click* …a jingle for a mattress store. Now it's in her head FOREVER."] },
    piano: { label: "🎹 Play a little", states: 1, pose: 12, motion: null, sound: "piano", noise: 1.2,
        lines: ["*plink plonk* …Chopsticks. Badly. With feeling.", "*plays three notes* …that's all she knows. They were beautiful.", "*plinks* …somewhere a piano teacher feels a disturbance."] },
    book: { label: "📖 Flip through a book", states: 1, pose: 12, motion: null, sound: "page", noise: 0.15,
        lines: ["*flips* …a cookbook. Every page says \"ADD MORE SALT\" in pen.", "*flips* …a mystery novel. The butler did it. She checked the end.", "*flips* …a photo album of somebody else's cousins. Lovely cousins."] },
    rock: { label: "🪑 Give it a rock", states: 1, pose: 12, motion: "rock", sound: "creak", noise: 0.3,
        lines: ["*creak… creak…* …very soothing.", "*rocks it* …it keeps going without her. Spooky. Soothing. Spooky."] },
    squeak: { label: "🧸 Give it a squeeze", states: 1, pose: 12, motion: "bob", sound: "squeak", noise: 0.9,
        lines: ["*SQUEAK*", "*squeak squeak* …she's not proud of how much she enjoyed that.", "*SQUEEEAK* …somewhere, a dog's ears perk up."] },
    ring: { label: "📞 Pick up the phone", states: 1, pose: 12, motion: "bob", sound: "ring", noise: 1.0,
        outdoor: { label: "☎️ CALL IMA · 1 💰", first: ["payphone"], noise: 0.5 },
        lines: ["*picks up* \"…hello? Who IS this?\" …a recording about her car's extended warranty.", "*dials* \"…Ima? It's me. No, nothing. Just saying hi.\" *hangs up fast*", "*picks up* …a dial tone. She hums along."] },
    bell: { label: "🔔 Ring the bell (from inside)", states: 1, pose: 12, motion: null, sound: "bell", noise: 0,
        lines: ["*ding-dong* …she ducks. Everyone goes to the DOOR.", "*rings it from the inside* …the oldest trick. Still works."] },
    blinds: { label: s => (s ? "🪟 Pull the blinds down" : "🪟 Pull the blinds up"), states: 2, pose: 12, motion: "lift", sound: "blinds", noise: 0.3,
        lines: ["*zzzip* …sunshine!", "*pulls the cord* …the blinds go up crooked. Of course they do."] },
    sweep: { label: "🧹 Give it a sweep", states: 1, pose: 13, motion: null, sound: "sweep", noise: 0.4,
        lines: ["*sweep sweep* …a cleaner floor. You're welcome, family.", "*sweeps* …she found a Cheerio. And another. A whole trail of Cheerios."] },
    water: { label: "🪴 Water the plant", states: 1, pose: 12, motion: null, sound: "water", noise: 0.2,
        lines: ["*waters it* …grow, little buddy.", "*waters the plant* …it perks up. Or she imagines it. Either way."] },
    coat: { label: "🧥 Try on a coat", states: 1, pose: 14, motion: "bob", sound: "rustle", noise: 0.2,
        lines: ["*tries on a coat* …it's a LOOK. A very big look.", "*puts on a hat from the rack* …dashing. Back it goes."] },
    crib: { label: "👶 Rock the crib", states: 1, pose: 12, motion: "rock", sound: "creak", noise: 0.1,
        lines: ["*rocks it gently* …shhh. Shhhh.", "*rocks the crib* …even an empty crib deserves a lullaby."] },
    stove: { label: s => (s ? "🔥 Turn the burner off" : "🔥 Turn a burner on"), states: 2, pose: 12, motion: null, sound: "click", noise: 0.3,
        lines: ["*click-click-FWOOMP* …a flame. Cozy. She turns it off soon. She PROMISES.", "*turns the knob* …the kettle starts to think about whistling."] },

    // ── PUBLIC ROOMS (ci/roomuse places them in the shops / the shul lobby / the yeshiva / City Hall; the room says the
    //    line — lines: []). A thing can also bring its own label (`spec.label`, string or (state) → string). ──
    play: { label: (s, w) => (w === "arcade" ? "🕹️ Play a round" : "🎵 Pick a song"), states: 1, pose: 12, motion: "bob", sound: "jingle", noise: 0.6, lines: [] },
    mirror: { label: "🪞 Check the mirror", states: 1, pose: 14, motion: null, sound: null, noise: 0, lines: [] },
    read: { label: (s, w) => `📋 Read the ${w || "notice board"}`, states: 1, pose: 12, motion: null, sound: "page", noise: 0, lines: [] },
    pour: { label: (s, w) => `☕ Pour a ${w || "coffee"}`, states: 1, pose: 12, motion: null, sound: "water", noise: 0.2, lines: [] },
    take: { label: (s, w) => `✋ Take a ${w || "napkin"}`, states: 1, pose: 12, motion: "bob", sound: "click", noise: 0.1, lines: [] },
    // ── OUTDOORS (ci/useit places + animates these in features/useit and keeps their per-thing lines; it reads label /
    //    pose / sound / noise / first from here). `first`: ci/earn's one-time first-use ids. motion: null (useit's own). ──
    toss: { label: (s, w) => (w === "stoneSkip" ? "🪨 SKIP A STONE" : "🗑️ TOSS A WRAPPER"), states: 1, pose: 13, motion: null, sound: "plop", noise: 0.3, first: ["trash", "stoneSkip"], lines: [] },
    post: { label: "📮 POST A LETTER", states: 1, pose: 12, motion: null, sound: "flap", noise: 0.2, first: ["mailbox"], lines: [] },
    buy: { label: (s, w) => (w === "meter" ? "🪙 FEED THE METER · 1 💰" : "📰 BUY A PAPER · 1 💰"), states: 1, pose: 12, motion: null, sound: "coin", noise: 0.2, first: ["paper", "meter"], lines: [] },
    screen: { label: "🏧 CHECK BALANCE", states: 1, pose: 12, motion: null, sound: "click", noise: 0.1, first: ["atm"], lines: [] },
    rub: { label: "🚐 RUB FOR LUCK", states: 1, pose: 14, motion: null, sound: "rustle", noise: 0.1, first: ["luckyMinivan"], lines: [] },
    salute: { label: "🫡 SALUTE", states: 1, pose: 12, motion: null, sound: null, noise: 0, first: ["mayorStatue"], lines: [] },
    peek: { label: "🔭 ENJOY THE VIEW", states: 1, pose: 14, motion: null, sound: "coin", noise: 0, first: ["view"], lines: [] },
    shoot: { label: "🏀 SHOOT A HOOP", states: 1, pose: 13, motion: null, sound: "bounce", noise: 0.7, first: ["hoop"], lines: [] },
    standup: { label: s => (s ? "🔔 RING THE BELL" : "🚲 STAND IT UP"), states: 2, pose: 12, motion: null, sound: "bell", noise: 0.5, first: ["dinaBike"], lines: [] },
    lean: { label: "😎 LEAN", states: 1, pose: 14, hold: true, motion: null, sound: null, noise: 0, first: ["lamp"], lines: [] },
    lookup: { label: "👀 LOOK UP", states: 1, pose: 12, motion: null, sound: null, noise: 0, first: [], lines: [] },
    drink: { label: "💧 TAKE A DRINK", states: 1, pose: 14, motion: null, sound: "water", noise: 0.3, first: ["fountain"], lines: [] },
    ride: { label: "🚌 RIDE THE BUS", states: 1, pose: 11, motion: null, sound: "hiss", noise: 0.6, first: ["bus"], lines: [] },
};

/** The nouns a thing can be called in a label (`what`) — also ci/earn's first-use id. */
export const WHAT = ["couch", "armchair", "chair", "beanbag", "bench", "bed", "bunk", "drawer", "cupboard", "fridge", "oven", "closet", "washer",
    "toybox", "light", "lamp", "tap", "tv", "radio", "piano", "book", "rocker", "toy", "phone", "doorbell", "blinds", "window", "broom", "plant", "coat",
    "crib", "stove", "swing", "vending", "payphone", "mailbox", "bench", "lawnChair", "sukkah", "busStop", "trash", "stoneSkip", "paper", "meter", "atm", "luckyMinivan",
    "mayorStatue", "view", "hoop", "dinaBike", "fountain", "bus"];
