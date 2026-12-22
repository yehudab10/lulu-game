// features/houseitems — the data: what each thing she carries out of a house DOES (owner 2026-11-27: "the items that Lulu
// takes from houses are usable"). Each item lists its VERBS, in the order they're tried when she presses the item
// button: the first one that makes sense right there wins.
//
//   BONK   a crook / a cop chasing her within reach: a pickpocket-style thief flat for a moment (crime's porch pirate:
//          foiled), a chasing cop's hat spins off (he stops for a moment, annoyed). Never neighbours, never their kids.
//   EAT    a heart back (≤ CAP.eat a run, on top of homes' cholent cap).
//   DROP   a distraction: a cop chasing her stops to look (CAP.drop seconds), the street notices.
//   GIVE   to a neighbour within reach: a line (to its OWNER: "THAT'S MY KUGEL!" — they remember), Fayge: a thank-you.
//   WEAR   on her head for a joke (again → off).
//   SHOW   hold it up: a reaction.
// `uses`: how many times before it's gone (0 = forever). Nothing here pays coins.
// `wear: { y }`: a code-built thing worn the right way up, its base at this height on her (index.js › placeWorn).

export const ID = "houseitems";
export const BAG_MAX = 3;
export const CAP = { eat: 2, dropStun: 6, bonkStun: 2.6, hideStun: 7 };

export const ITEMS = {
    // (ci/props: WEAR / SHOW are no longer what a press falls back to — a thing with nothing to do here is PUT AWAY; a hat
    //  is worn only where it helps (contexts.js); `bonkSay`: its own BONK lines; `drop`: what a DROP looks like)
    pan: { name: "frying pan", emoji: "🍳", prop: "Pan", verbs: ["BONK"], uses: 0 },
    seltzer: { name: "seltzer bottle", emoji: "🍾", prop: "Seltzer", verbs: ["BONK", "GIVE"], uses: 3, bonk: "SPRITZ" },
    chicken: { name: "rubber chicken", emoji: "🐔", prop: "RubberChicken", verbs: ["SQUEAK"], uses: 0, keep: true },
    pillow: { name: "pillow", emoji: "🛏️", prop: "Pillow", verbs: ["BONK"], uses: 0, bonk: "THWUMP" },
    kugel: { name: "kugel", emoji: "🥘", prop: "Kugel", verbs: ["GIVE", "EAT", "DROP"], uses: 1, food: true },
    blower: { name: "leaf blower", emoji: "🍂", prop: "LeafBlower", verbs: ["BONK"], uses: 0, bonk: "BLOW" },
    balloon: { name: "water balloon", emoji: "🎈", prop: "WaterBalloon", verbs: ["BONK", "THROW"], uses: 1, bonk: "SPLOOSH", car: "TOSS" },
    // ── round 2 (the owner: "make those items pick up able in houses"): code-built props (props.js), picked up in houses
    //    through homes' extra pickups (`pickup`: the surface it sits on + the room's reactions when she uses it on someone)
    herring: { name: "rubber herring", emoji: "🐟", make: "herring", verbs: ["BONK"], uses: 0, keep: true, bonk: "SLAP" },          // (features/coneypark's prize stand)
    rollingpin: { name: "rolling pin", emoji: "🪵", make: "rollingpin", verbs: ["BONK"], uses: 0, pickup: "counter", bonkSay: "PIN" },
    rugelach: { name: "rugelach", emoji: "🥐", make: "rugelach", verbs: ["GIVE", "EAT", "DROP"], uses: 1, food: true, pickup: "table", car: "GIVE_AVIGAIL" },
    // (challah is food and a gift — never thrown, never dropped on a pavement)
    challah: { name: "challah", emoji: "🍞", make: "challah", verbs: ["GIVE", "EAT"], uses: 1, food: true, pickup: "table", car: "GIVE_AVIGAIL" },
    lampshade: { name: "lampshade", emoji: "💡", make: "lampshade", verbs: ["WEAR"], uses: 0, pickup: "couch", car: "WEAR", wear: { y: 1.55 } },
    trophy: { name: "bowling trophy", emoji: "🏆", make: "trophy", verbs: ["GIVE"], uses: 1, pickup: "shelf", giveOwnerOnly: true },
    // (a black hat is somebody's — worn with respect or not at all: it goes back to its owner, or to the shul's gabbai)
    hat: { name: "black hat", emoji: "🎩", make: "hat", verbs: ["GIVE"], uses: 1, pickup: "coat", giveOwnerOnly: true, wear: { y: 1.71 } },
    broom: { name: "broom", emoji: "🧹", make: "broom", verbs: ["BONK"], uses: 0, pickup: "coat", bonk: "SWEEP" },
    // 🥧 (features/ruckus) a stack of cream pies: hold the button and let go — at somebody she faces, up to 9 m off
    pie: { name: "cream pie", emoji: "🥧", make: "pie", verbs: ["BONK", "EAT"], uses: 3, food: true, pickup: "counter", car: "TOSS" },
    // 🥒 (features/ruckus, step 4: Fishel's suitcase) launchers: hold the button and let go. `lay` ones go on the sidewalk
    sling: { name: "pickle slingshot", emoji: "🥒", make: "sling", verbs: ["BONK"], uses: 6 },
    glove: { name: "glove on a spring", emoji: "🥊", make: "glove", verbs: ["BONK"], uses: 8 },
    hose: { name: "seltzer hose", emoji: "🧯", make: "hose", verbs: ["BONK"], uses: 6, bonk: "SPRITZ" },
    cannon: { name: "kugel cannon", emoji: "📯", make: "cannon", verbs: ["BONK"], uses: 3 },
    cake: { name: "very suspicious cake", emoji: "🎂", make: "cake", verbs: ["BONK"], uses: 1 },
    peel: { name: "banana peel", emoji: "🍌", make: "peel", verbs: ["LAY"], uses: 3 },
    rake: { name: "rake", emoji: "🍂", make: "rake", verbs: ["LAY"], uses: 1 },
    spray: { name: "spray bottle", emoji: "🧴", make: "spray", verbs: ["BONK"], uses: 5, pickup: "sink", bonk: "SPRITZ" },
};
// the older seven: what they do from the car (one button, the hand item — nothing that takes her eyes off the road)
ITEMS.kugel.car = "TOSS"; ITEMS.chicken.car = "HORN";

/** What the press will do, said on the hand chip / the 🎒 button BEFORE she presses (ci/props: "🍳 Fry him an egg", not
 *  "USE"). {e} = the thing's emoji. A context row (contexts.js) brings its own `label`. */
export const LABELS = {
    BONK: "{e} Bonk him!", GIVE: "{e} Give it to them", GIVE_owner: "{e} Give it back", GIVE_fayge: "{e} Give it to Fayge", GIVE_fav: "{e} Give them their favourite!",
    EAT: "{e} Eat it (+❤️)", DROP: "{e} Set it down for the cop", SQUEAK: "{e} Squeak it", THROW: "{e} Throw it", LAY: "{e} Leave it there. By accident.",
    WEAR: "{e} Put it on", UNWEAR: "{e} Take it off", SHOW: "{e} Show them", STOW: "{e} Put it away", TAKE: "{e} Take it out",
};
/** The short word on the 🎒 touch button. */
export const SHORT = { BONK: "BONK", GIVE: "GIVE", EAT: "EAT", DROP: "SET DOWN", SQUEAK: "SQUEAK", THROW: "THROW", LAY: "OOPS", WEAR: "WEAR", UNWEAR: "OFF", SHOW: "SHOW", STOW: "AWAY", TAKE: "TAKE OUT", CTX: "DO IT" };
/** What the street remembers (features/react: a deed in the block's eyes, once per prop + verb a played day). */
export const MARKS = { SWEEP: { trusted: 1 }, WATER: { generous: 1 }, SQUEAK: { wild: 1 }, WEAR_lampshade: { wild: 1 }, GIVE: { generous: 1 }, GIVE_owner: { trusted: 1 }, GIVE_fayge: { generous: 1 }, GIVE_fav: { generous: 1 }, GIVE_kid: { generous: 1 }, WALK: { trusted: 1 }, RING: { wild: 1 } };
/** 🌍 How long the WORLD takes to need it again (golden rule 14 › no hard limits — no "≤ N a day"): seconds of real time.
 *  Inside it the same kindness / joke gets the world's "again?" — a line, no new memory, no favour (rule 5 stays kept by
 *  shrinking returns, not a counter). */
export const WORLD = { fetch: 600, stare: 1800, stoop: 4 * 3600, plants: 6 * 3600, fed: 12 * 3600, ate: 3 * 3600, walk: 4 * 3600, bake: 6 * 3600 };
export const AGAIN = {
    SQUEAK: { grown: ["Again with the chicken?!", "We SAW the chicken, Lulu. We saw it.", "*doesn't even look up* …the chicken. Again."], kid: ["The chicken's back!", "Do the chicken again! …wait, you did."] },
    WEAR_lampshade: { grown: ["Still with the lampshade.", "It hasn't gotten funnier, sweetheart."], kid: ["Lamp lady again!"] },
    stoop: ["*sweeps* — the owner leans out: \"It's still clean from before, mamele! Come back when the pigeons have had their say.\"", "*sweeps a clean stoop* — \"You already did it! It's SPARKLING. Go, go, enjoy your day.\""],
    plants: ["*psst psst* — \"Lulu, they're DROWNING. They've had plenty, thank you!\"", "*mists the ferns again* — a voice through the screen: \"They're plants, not FISH!\""],
    fed: ["Again? Sweetheart, I'm on a DIET. …fine, leave it on the porch.", "Another one?! You're spoiling us. My cardiologist says no. My heart says… also no. Thank you!"],
    fetch: ["*SQUEAK* — {pet} lies down. Panting. …fetch is over for now. {pet} has CHOSEN NAP.", "*squeaks* — {pet} looks at her like: again? Give me a minute."],
    walk: ["*VRRRM* at a clean walk — \"Lulu, mamele, it's CLEAN. You did it this morning! Save the batteries.\"", "*blows a spotless walk* — a voice from the window: \"The leaves haven't even FALLEN yet!\""],
    lamp: ["*freezes under the lampshade again* — the cop stops right in front of her. \"…lamps don't wear SNEAKERS, Lulu.\"", "*lamp pose* — \"Same lamp. Same sneakers. Same girl. Nice try.\""],
    cart: ["*sweeps round {vendor}'s cart again* — \"It's CLEAN, sweetheart! The pigeons haven't even had lunch yet.\""],
    cartFed: ["*offers {vendor} another seltzer* — \"Another? I'll float away! Keep it, keep it.\""],
    beds: ["*mists the beds again* — Yankel: \"They're WATERED, Lulu. The worms are asking for umbrellas.\""],
    bake: ["*picks up the rolling pin* — Mrs. Feldman: \"Again? The dough's RESTING, mamele. Like you should. Come back later.\""],
    ate: ["*fries another egg* — \"We JUST ate, Lulu. …it smells wonderful, though.\"", "*sizzle* — \"Another egg?! Nobody's hungry, mamele. Save it for Shabbos.\""],
};

/** The street's answer when she does something silly with a prop where it doesn't help (crowdStare's lines). */
export const STARE = {
    SQUEAK: { grown: ["…did that chicken just SQUEAK at me?", "Nu? A chicken? In THIS economy?", "*stares at the rubber chicken* …I have questions."], kid: ["AGAIN! Do it AGAIN!", "*giggles* The chicken TALKED!", "Can I hold the chicken?!"] },
    WEAR_lampshade: { grown: ["…a LAMPSHADE. On a Tuesday.", "Sweetheart, the party ended in 1987.", "Is she… lit? Is that the joke?"], kid: ["She's a LAMP!", "*points* Mommy, the lady is a lamp!"] },
};

/** 🏆 Reading a trophy's plate (a trophy taken from a family's shelf): whose it is — the way it goes home. */
export const PLATE = ["*reads the plate* — \"{FAMILY} FAMILY · LEAGUE CHAMPS · 1994 · 212\". …the {family}. Somebody's missing this.", "*turns the trophy over* — engraved: \"To our {FAMILY}, the best bowler on the block.\" …it should go back to the {family}."];

export const LINES = {
    BONK: {
        thief: ["*BONG* — the thief sees stars. 💫", "*THWACK* ...he's down. Gently. Cartoon-gently."],
        cop: ["*BONK* — his hat spins off. \"…was that a FRYING PAN, ma'am?\"", "*the cop's hat goes round and round* \"HEY!\""],
        none: ["*swings at the air* …practice swing.", "*BONK*… nobody. The air had it coming."],
    },
    SPRITZ: { thief: ["*PSSSHT* — right in the face. \"MY EYES! …it's just seltzer. MY EYES anyway!\""], cop: ["*PSSSHT* — \"That's ASSAULT WITH A BEVERAGE!\""], none: ["*PSSSHT* — refreshing."] },
    THWUMP: { thief: ["*THWUMP* — feathers everywhere. He's too confused to run."], cop: ["*THWUMP* — \"…a PILLOW?!\" (he's more hurt than hurt)"], none: ["*THWUMP* — the air is now feathers."] },
    SLAP: { thief: ["*SHLAPP* — right across the hat. He'll smell it till Thursday. It's rubber. He doesn't know that."], cop: ["*SHLAPP* — \"…did you just hit me with a FISH?\""], none: ["*SHLAPP*… nobody. It wobbles for a while."] },
    BLOW: { thief: ["*VRRRRM* — he's blown right off his feet!"], cop: ["*VRRRRM* — his hat's halfway down the block."], none: ["*VRRRRM* — every leaf on the street, relocated."] },
    SPLOOSH: { thief: ["*SPLOOSH* — soaked. He forgets what he was stealing."], cop: ["*SPLOOSH* — \"…I'm putting that in the REPORT.\""], none: ["*SPLOOSH* — the sidewalk is clean now."] },
    EAT: { any: ["*eats the {item}* …someone's Bubbe made this with LOVE. ❤️ +1", "*the whole {item}, gone* …worth it. ❤️ +1"],
        rugelach: ["*eats the rugelach, one by one* …chocolate. Of COURSE chocolate. ❤️ +1"], challah: ["*tears off the end piece* …the end piece is the BEST piece. ❤️ +1"],
        kugel: ["*eats the kugel straight from the dish* …someone's Bubbe made this with LOVE. ❤️ +1", "*a whole kugel, one fork* …it's a little dry. Still: ❤️ +1"],
        full: ["*one bite* …I can't. I'm SO full. (No more hearts from food this drive.)"] },
    DROP: { food: ["*sets the kugel on the pavement* …he WON'T be able to resist.", "*leaves it on the kerb* Free kugel! Come and get it!"],
        SQUEAK: ["*SQUEEEAK* — the rubber chicken has SPOKEN.", "*squeezes the chicken* *SQUEEEAK* …she regrets nothing."], cop: ["\"…is that KUGEL?\" — the cop stops. He has to. It's kugel."] },
    GIVE: { owner: ["THAT'S MY {item}!! From MY {room}! …you know what, keep it. No — GIVE IT. Thank you. …WAIT.", "Is that… MY {item}?! I KNEW something was missing! The NERVE. …thank you for bringing it back, I guess?"],
        neighbour: ["For ME? A {item}? …is this from someone's house? Don't tell me. Thank you!", "Oh! A {item}! Just like the one the Goldbergs lost. What a coincidence."],
        fav: ["A {item}?! For US? It's our FAVOURITE! How did you— never mind. We owe you one, Lulu.", "*gasps* {item}! The good kind! …you're coming to our simcha. Not a question."],
        notFav: ["Oh! A {item}. Lovely. …we're more of a {fav} family, but lovely.", "{item}? For me? Sweet girl. Between us — {fav} is the way to this family's heart."],
        fayge: ["You brought me a {item}? …it's not LOW-sodium, is it? Chani, look what Aunt Lulu brought!"] },
    WEAR: { on: ["*puts the {item} on her head* …stylish? Stylish.", "*wears the {item}* Midwood fashion week starts NOW."], off: ["*takes the {item} off* …the moment has passed."] },
    PIN: { thief: ["*THOK* — the rolling pin, right on the noggin. He's flat as dough. 💫"], cop: ["*THOK* — his hat rolls off. \"…a ROLLING PIN? Who IS she?\""], none: ["*twirls the rolling pin* …nobody to flatten."] },
    SWEEP: { thief: ["*SWEEP SWEEP* — swept right off his feet!"], cop: ["*sweeps his shoes* \"…ma'am. MA'AM.\""], none: ["*sweeps the sidewalk* …the whole block is cleaner. You're welcome, Midwood."] },
    CAR: {
        TOSS: { arm: ["*holds the {item} out of the window* …once more and it's gone.", "*dangles the {item} at the window* Again, and it flies."], none: ["*tosses the {item} out of the window* …for the birds! The BIRDS!", "*the {item} sails out of the window* Free {item}, Brooklyn!"],
            cop: ["*the {item} flies out of the window* — the cruiser swerves for it! \"Is that… {ITEM}?!\""], rager: ["*SPLOOSH* — right through his window! He pulls over, soaked, and gives up."] },
        HORN: ["*ties the rubber chicken to the horn* …HONK? No. *SQUEEEAK*. Perfect."],
        GIVE_AVIGAIL: ["*hands Avigail the {item} without looking* — \"RUGELACH?! In a MOVING VEHICLE?! …I forgive you for EVERYTHING. 💜\""],
        noAvigail: ["*waves the {item} at the empty passenger seat* …Avigail would've LOVED this."],
        WEAR: { on: ["*puts the {item} on at a red light* …people on the kerb are pointing. GOOD.", "*drives with a {item} on her head* Midwood has SEEN things. Not this."], off: ["*takes the {item} off* …back to normal driving. Normal-ish."] },
        none: ["*shows the {item} to the dashboard* …not now. Two hands on the wheel."],
    },
    THROW: ["*lobs the {item}* — SPLOOSH. The sidewalk is clean now.", "*SPLOOSH* — a perfect hit on… the pavement. It had it coming."],
    STOW: ["*puts the {item} away*", "*tucks the {item} into her bag*"],
    TAKE: ["*takes out the {item}* {e}", "*pulls the {item} out of her bag* {e}"],
    FRY: { self: ["*CRACK… SSSSS* — a perfect sunny-side up, in her own pan. Bubbe would weep.", "*fries an egg* …the secret is the PAN. It's always the pan."],
        guest: ["*fries an egg for the table* — \"In MY kitchen, with HER own pan? …I like this girl.\" (They owe her one.)", "*an egg for whoever's hungry* — \"Now THAT'S a guest!\""],
        sneak: ["*SSSSSS* — …frying an egg. While sneaking. The whole house can SMELL it.", "*sizzle* …upstairs a floor creaks. Somebody smells breakfast."] },
    RINSE_clean: ["*SPLOOSH* on the car — it was already clean. Now it's clean AND wet.", "*lobs the balloon at her car* — SPLOOSH. …it was spotless. Now it has a puddle under it."],
    BAKE_full: ["*rolls the dough* — Mrs. Feldman: \"Even! Beautiful! Take a rugelach— no hands? Next time, then. I'll REMEMBER.\""],
    SHOP: ["\"Leave the {item} by the door, sweetheart. This is a SHOP.\" *she puts it away*", "\"Is that a {item}? Put it AWAY. I've seen things.\" *she puts it away*"],
    FULL: ["Hands full — the {item} stays here.", "*no room* …the {item} stays behind."],
    SHOW: ["*holds up the {item}* Behold.", "*shows everyone the {item}* …nobody asked. She shows them anyway."],
    owner: ["THAT'S MY {item}!!", "HEY! That's OUR {item}! From our KITCHEN!", "Is that— she's got our {item}! MOISHE!"],
};
