// features/animals/data.js — 🐐 THE ANIMALS GET OUT (roadmap 89, ci/animals): every number and line. A farm animal at her side, a
// loose one on the avenue, and what every door and person says about an animal. Plan + audit: 3d/docs/next/ci-animals.md.
//
// TONE: nobody is ever hurt, eaten or used up; the joke is on the people, the paper and the paperwork. Nothing holy has an animal in
// it: at a shul, a yeshiva, a school somebody kindly holds the rope outside.
export const SWITCH = { on: true };
const Q = typeof location !== "undefined" ? location.search : "", QS = (Q.match(/[?&]animals=([^&]*)/) || [])[1];
if (QS === "0" || QS === "off") SWITCH.on = false;
if (/[?&]test\b/.test(Q) && QS !== "1") SWITCH.on = /[?&]enable=[^&]*\banimals\b/.test(Q);

/** THE GOATS SHE CAN HAVE ALONG: name → its look + the farm's herd id (herd-data.js), so the same goat isn't in two places. */
export const GOATS = { Kneidel: { look: "white", id: "kneidel" }, Latke: { look: "brown", id: "latke" }, Tzimmes: { look: "patch", id: "tzimmes" } };

export const TUNE = {
    paperR: 7.5,            // m: paper this near is as good as eaten
    paperGap: [16, 34],     // s between two meals
    climbAfter: 3.2,        // s she stands still before it goes up on a car
    climbR: 6.5,
    standT: [9, 16],        // s up there
    mehGap: [12, 26],
    streetGap: [9, 17],     // s between two people saying something
    streetR: 7,
    roomSay: 3.4,           // s after she's in (the room's own hello first): the person says it
    chewAfter: [5, 9],      // … and the goat finds the paperwork
    fileOdds: 0.4,          // the file it eats at City Hall is HERS (an open ticket): it doesn't know which
    malkaGivesUp: 0.6,
};
/** THE LOOSE ONE: a goat trailing its rope by a shop near the middle of town, the same one for everybody (the world clock). */
export const STRAY = { every: 480, live: 390, near: 95, drop: 130, towns: ["midwood", "lakewood"], spot: { midwood: "pizza", lakewood: "pizza" }, within: 170 };
export const POSTERS = { n: 14, w: 0.74, h: 0.98, y: 1.02, back: 240 };      // LOST GOAT posters a town; one eaten is up again after `back` s

export const L = {
    lost: { top: "LOST", mid: "GOAT", a: "Answers to nothing.", b: "Ate the last poster.", by: "Yankel · Kugel Acres" },
    take: ["You're somebody's. I can tell by the rope.", "Okay. You're with me. Don't eat that.", "Hello. Do you have a home? You smell like you have a home."],
    taken: "Somebody's got him already.",
    yankel: { ask: "🐐 Can I take a goat with me?", which: "Which one? They're all my favorite. Don't tell the others.",
        give: ["{name}? Take him. For the day. If he eats something, it was already broken.", "{name} likes the car. {name} likes YOUR car. To eat, a little.", "Hold the rope. It doesn't help, but hold it."],
        back: "🐐 Here's {name} back", backSay: ["He's fatter. What did he eat? Don't tell me.", "Look at him. He's seen the city. Now he'll have opinions.", "{name}! Nu? They were nice to you?"],
        own: "🐐 I'll take my {name} with me", ownSay: "Your goat. Your problem. Mazel tov.", rest: "On Shabbos the goats rest. From what, I don't know." },
    menu: ["What.", "Meh.", "He's looking at your sleeve."],
    home: ["Go home, {name}. HOME.", "He knows the way. He ate the map."],
    meh: ["Meh-eh-eh.", "Maaa.", "Meh."],
    ate: {
        lost: ["He ate his own poster.", "That was YOU. You ate YOU.", "Well, nobody's looking for him now."],
        lease: ["He ate the lease.", "That store is still for lease. Now nobody knows."],
        help: ["He ate the job.", "Not hiring any more, I guess."],
        flyer: ["He caught it!", "Do you even chew?"],
        malka: ["The ticket. He ate the ticket.", "I… think he's sorry?"],
    },
    malka: { up: ["That was the TICKET. You know what? My shift ended.", "In eleven years. ELEVEN years. Go. Just go."], again: ["I have another pad, sweetheart.", "Cute. I carry spares."] },
    climb: ["Off. The CAR. Off the car.", "That's my hood. That's MY hood.", "Is he… posing?", "I just washed it. Well, I didn't."],
    // ── the street ──
    street: ["Is that a GOAT?", "Lady. Your dog has horns.", "That's a goat. I'm not saying anything. I'm saying: that's a goat.", "By my zaidy we had one. She also looked at me like that.", "It's eating. What's it eating? Is that MINE?", "Does it do lawns?",
        "Alternate side parking and now THIS.", "I moved here from the country to get away from this.", "Nice goat. He's married?"],
    law: { banned: ["Goats are BANNED now. …He's eating the sign that says so.", "That's an illegal goat. I saw nothing. I saw horns, and nothing."], mow: ["Look, it's the Lawn Department.", "Is he with the city? He looks like he's with the city."] },
    back: ["Whoa whoa whoa. Nice goat.", "I'll go around. I'll go around.", "It LOOKED at me.", "My hat. He's looking at my hat."],
    kid: ["A GOAT! MA! A GOAT!", "Can I ride him? Can I? Can I?", "He ate my worksheet! THANK YOU!", "What's his NAME?"],
    // ── the ones who hold the rope ──
    held: ["He was very good. He ate my scarf. It's fine, I have two.", "I told him a whole vort. He listened to the end. Nobody listens to the end.", "I held him. He held me, a little.", "He's a pleasure. He ate one glove. The other he's saving."],
    heldPet: ["Very well behaved. Better than my brother.", "We waited together. We're close now."],
};

// ── ROOMS ──────────────────────────────────────────────────────────────────────────────────────────────────────
/** Nothing holy is a gag, and a school day is a school day: here it stays outside, somebody holds it. (a prefix counts) */
export const HOLD = ["shul", "yeshiva", "school", "semMain", "semDorm", "purposeSimcha", "kollege"];
/** …and here nobody brings an animal at all (a cell, a plane, a stage show): as before. */
export const NEVER = ["fedprison", "power", "tka", "benGurion", "hotelPlane", "coneyQ", "manhattanQ", "petShow"];
/** Which kind of place a room is (the first prefix that fits), and who speaks there (the first of `who` who's in, else the nearest). */
export const KIND = [
    ["court", ["courthouse", "roadsideCourt"], ["bailiff", "clerk", "judge"]],
    ["city", ["cityhall", "dmv", "wallstRegulator"], ["clerk_permits", "secretary", "clerk", "expediter"]],
    ["police", ["police", "roadsideTrooper", "roadsideWeigh"], ["deskcop", "sarge", "dot"]],
    ["doctor", ["hospital", "roadsideHatzalah", "roadsideFirstAid", "roadsideClinic"], ["receptionist", "yossi", "ruthie", "dvora", "doctor"]],
    ["bank", ["bank", "wallst"], ["guard", "teller", "klinger", "clerk", "concierge", "maitre"]],
    ["food", ["shopsPizza", "shopsBakery", "marketStore", "campusCafe"], ["server", "cashier", "manager", "shiri"]],
    ["fun", ["bar", "casino", "arcade", "lanes", "beach"], ["bouncer", "guard", "dovid", "sheldon", "lifeguard", "bartender", "host"]],
    ["home", ["home"], []],
    ["family", ["luluHome", "realestateHouse"], ["ima", "tenant", "realtor"]],
    ["lobby", ["hotelLobby", "il", "terminal", "corpOffice", "campus"], ["doris", "desk", "guard", "staff1", "maven"]],
    ["pets", ["petstore"], ["clerk"]],
    ["green", ["appsGreenhouse"], ["kern", "yanky"]],
    ["shop", [""], ["owner", "clerk", "maven", "realtor"]],
];
/** THE ANSWER at each kind of place: little exchanges [the person, the animal's own answer (null = its voice), the person]. {a} = goat /
 *  dog / cat…, {A} = its capital, {name}. `goat` first for a goat, `any` for every animal. The door stays open: they say it, it walks in. */
export const SAY = {
    green: { goat: [["That's a fern.", null, "That WAS a fern."], ["Not the seedlings.", null, "Good. Now he's growing an app."]],
        any: [["A {a} in my greenhouse.", null, "It listens better than Yanky."], ["Is the {a} here for a lesson?", null, "It has no thumbs. Next."]] },
    court: { goat: [["Counsel, is that a goat?", null, "Let the record show: meh."], ["All rise. Not on the BENCH.", null, "Sustained."], ["No goats in the courtroom.", null, "He's a witness? Fine. Sit."]],
        any: [["Is the {a} represented?", null, "Then it can wait with the rest of us."], ["Order. That includes the {a}.", null, "Thank you."]] },
    city: { goat: [["You need a permit for that.", null, "He IS chewing the permit. That's… technically that's filing."], ["Window three. The goat, window four.", null, "Window four is closed."], ["Next! Next is a goat.", null, "Better manners than the last one."]],
        any: [["{A}s are a form 11-B.", null, "Tell it to take a number."], ["Does the {a} live in the district?", null, "Then it can vote. Everybody else does."]] },
    police: { goat: [["What's he in for?", null, "They all say that."], ["Ma'am, step away from the goat.", null, "Actually stay. He listens to you."]],
        any: [["We already have a dog here. He's on break.", null, "Now they're BOTH on break."], ["Is that {a} registered?", null, "Attitude. I like it."]] },
    doctor: { goat: [["Is it for you or for him?", null, "Deep breath. Not you. Him."], ["This is a sterile— that WAS a sterile area.", null, "Take a seat. Don't eat the seat."]],
        any: [["We don't do {a}s.", null, "Okay, one ear. Quick. Nobody saw."], ["Insurance? For the {a}?", null, "It has better coverage than me."]] },
    bank: { goat: [["He can't come in with those.", null, "The horns, ma'am. It's a policy. Since now."], ["Is he opening an account?", null, "We'll need two forms of ID. And that pen back."]],
        any: [["No {a}s past the rope.", null, "It went under the rope. Nice rope."], ["Joint account?", null, "I'll get the manager."]] },
    food: { goat: [["No. No no no. This is a KITCHEN.", null, "He can stand by the door. BY it. Not IN it."], ["Dairy side or meat side?", null, "He's not ON the menu, sheifeleh. He can relax."], ["Out! He's eating the napkins!", null, "They're a penny each. Let him finish."]],
        any: [["No {a}s! Health department!", null, "The inspector's not till Tuesday. Stand there."], ["Does it want a slice?", null, "On the house. Don't tell the inspector."]] },
    fun: { goat: [["Is he on the list?", null, "He ate the list. He's on the list."], ["ID?", null, "In goat years he's sixty. Go in."]],
        any: [["Two-drink minimum. The {a} too.", null, "Water counts."], ["The {a}'s with you?", null, "It's the best dressed one here."]] },
    home: { goat: [["You brought a goat. To my HOUSE.", null, "On the carpet he's standing. On the good carpet."], ["Moishe! There's a girl here with a goat!", null, "He says he's not buying."]],
        any: [["Shoes off. The {a} too.", null, "Four shoes? Oy."], ["We're a no-{a} house. It's very cute.", null, "Five minutes."]] },
    family: { goat: [["Lulu. There is a goat in my kitchen.", null, "He's thin. Give him a carrot."], ["What did we say? What did we SAY about goats?", null, "We said nothing, because who THINKS of it."], ["Not on the couch. NOT ON THE COUCH.", null, "Abba's seat he takes."]], any: [] },
    lobby: { goat: [["Checking in? Both of you?", null, "He'll want a ground floor."], ["Is that a service goat?", null, "What service?"]],
        any: [["Is that a service {a}?", null, "It's doing a wonderful job."], ["{A}s ride in the other elevator.", null, "There is no other elevator."]] },
    pets: { goat: [["He's not one of ours.", null, "I'd remember. He ate the fish food."]], any: [] },
    shop: { goat: [["You break it you bought it. HE breaks it you bought it.", null, "That was on sale anyway."], ["We don't carry his size.", null, "Don't you take that tone with me."], ["No goats. Read the sign.", null, "He ate the sign."]],
        any: [["No {a}s. Aw. Okay. One {a}.", null, "Don't let it touch the display."], ["Is it buying or just looking?", null, "Everybody's just looking."]] },
};
/** The paperwork, gone (goat only): what the person says while it's still chewing. `mine` = that file was hers. */
export const CHEWED = {
    court: ["That was Exhibit B.", "Was that the ONLY copy?"], city: ["That was somebody's kitchen extension.", "Forty years I'm telling them: computers."], police: ["That was my crossword.", "Evidence. He's eating EVIDENCE."],
    doctor: ["That was a prescription. You couldn't read it anyway."], bank: ["That's a deposit slip. Now it's a deposit."], food: ["The order! What table was that?!", "He ate the specials. All of them."],
    fun: ["That was the guest list.", "Those are TICKETS!"], home: ["The kids' homework! Finally somebody did it."], family: ["That was the shopping list.", "Abba was reading that."],
    lobby: ["That was a magazine from 1994. An antique."], pets: ["That's… hay. That's allowed."], shop: ["My receipts! I need those for the accountant!", "That was the sale sign. So: no sale."],
    mine: ["Lulu… Lulu… I had your ticket right HERE. What ticket."],
};
export const ANIMAL_WORD = { goat: "goat", goose: "goose", dog: "dog", cat: "cat", parrot: "bird", rabbit: "rabbit" };
/** What the animal answers in a bubble. */
export const VOICE_LINE = { goat: ["Meh-eh.", "Meh.", "Maaa."], dog: ["Woof.", "Wuf?"], cat: ["Mrow.", "…"], parrot: ["Nu? NU?", "It's a bargain!"], rabbit: ["…"] };

// ── ② THEY GOT OUT (loose.js) ──────────────────────────────────────────────────────────────────────────────────
/** When (s of the shared clock) + where. `lap`: the highway metres the cow picks from: just past the farm (4,650); each kept clear of roadside scenery. */
export const LOOSE = { herd: { every: 1080, live: 660 }, cow: { every: 840, live: 600, lap: [4990, 5190, 5380] }, near: 150, drop: 240 };
export const LL = {
    hello: ["They got out! Who left the gate open? …Don't ask who left the gate open.", "Lady! You have legs? Walk BEHIND them! Up the ramp!", "Three sheep, three hens, one gate. I counted everything except the gate."],
    helloCow: ["She's not broken. She's THINKING.", "Twenty minutes she's standing there. She likes the view.", "Don't push. My uncle pushed once. He's still there."],
    hint: ["Get behind them. They go where you're not.", "Slow! Like it's Shabbos afternoon!", "Toward the wagon. The WAGON. The big wooden thing."],
    hintCow: ["Grass! By the side there! She'll go to Toronto for grass.", "She doesn't speak Honk. Get her some grass."],
    withGrass: ["Walk! Walk! Don't stop, she'll eat it!", "That's it. To the wagon. Don't let her catch you."],
    run: ["Don't RUN! They think you're a sale!", "WALK! You're scaring the hens. You're scaring ME."],
    more: ["Nice! {n} more!", "In she goes. {n} to go.", "{n} more! I'm counting! For once!"],
    done: ["All of them! ALL of them! Here, an egg sandwich. It's from the one you just chased.", "Everybody's in. Tell my uncle I did it. Tell him it was planned."],
    doneCow: ["There she goes. The wagon will never be the same. Here, an egg sandwich.", "Look at that. Like a queen. Everybody can go to work now."],
    grass: ["Okay. Shprintza. Look what I've got.", "Fresh. Organic. From the highway."],
    bite: ["She ate it. That was the plan and she ATE it.", "Okay. More grass."],
    push: ["She weighs more than my CAR.", "Nothing. She didn't even notice.", "I think she's leaning back."],
    brake: { cow: ["COW! COW COW COW.", "That's a cow. In my LANE."], sheep: ["SHEEP!", "Take your time. No, really."], chicken: ["Chicken! Why is it crossing the—"], goat: ["Goat! GOAT!"] },
    crowd: ["Better than TV.", "In Brooklyn. SHEEP. In Brooklyn.", "I got the whole thing on video."], crowdKid: ["AGAIN! AGAIN!", "The chicken went ZOOM!"],
    voice: { sheep: ["Baa.", "Baaaa?", "Baa!"], chicken: ["Bok?", "Buk-AWK!"], cow: ["Mmmoo.", "Moooo."] },
    news: { herd: "Three sheep and three hens were seen on the avenue. Two of the hens had a better sense of direction than the B9 bus.", cow: "A cow held up the highway this morning. Witnesses say she had right of way." },
};
