// features/ruckus — 💥 cartoon fighting: the DATA (roadmap 90, ci/ruckus; plan + the lines that hold: 3d/docs/next/ci-ruckus.md).
// A hit = WHO × WITH WHAT × WHERE THEY STAND. Add a weapon = a row in WEAPONS. Add a person's answer = a row in NATURES
// (+ its `after` in answers.js if it does something new). Nothing here pays coins, ever.
import { restWord } from "../seasons/restword.js";
export const ID = "ruckus";
/** ON since 2026-12-22 (the store's review note says so: store/RESUBMIT_18PLUS.md). `?ruckus=0` = off for a page. */
export const SWITCH = { on: true };

export const TUNE = {
    hold: 0.24,             // s the button is down before it's a wind-up (shorter = a tap: never a hit with her hands down)
    full: 1.05,             // s of wind-up for the biggest one
    dukes: 5,               // s her fists stay up after a hit / a tap
    look: 2.5,              // m: somebody this near lights the button
    kids: 6,                // m: with a child this near nothing starts
    quiet: 32,              // m round a shul / a school / a yeshiva: nothing starts there
    crowd: 15,              // m: who sees it
    give: 16,               // m: she walks this far → they let it go
    g: 15,                  // the cartoon's gravity
    fighters: 5,            // at most this many after her at once; two of them swing, the rest shout
};

/** weight 0…1 (slow wind-up, far flight) · reach m · noise 0…1 (who turns round) · how: her swing (moves.js SWINGS) ·
 *  snd (sound.js) · pal: what flies off it · word: the big word · charge: what the sheet says · spin: turns in the air (full power) */
export const WEAPONS = {
    hands: { name: "her bare hands", weight: 0.35, reach: 1.35, noise: 0.3, how: "punch", quick: "shove", snd: "sock", pal: "star", word: ["POW!", "BIFF!", "ZETZ!"], soft: ["SHOVE!", "PATSCH!", "NUDGE!"], charge: "DISTURBING THE PEACE (WITH FISTS)", spin: 1 },
    pan: { name: "a frying pan", weight: 0.7, reach: 1.6, noise: 1, how: "swing", quick: "poke", snd: "gong", pal: "star", word: ["BONNNG!", "KLONG!"], soft: ["TINK!", "BONK!"], charge: "ASSAULT WITH A FRYING PAN", spin: 1 },
    rollingpin: { name: "a rolling pin", weight: 0.6, reach: 1.5, noise: 0.6, how: "swing", quick: "poke", snd: "knock", pal: "flour", word: ["THOKK!", "ROLLED!"], soft: ["TOK!"], charge: "ASSAULT WITH A ROLLING PIN", spin: 2 },
    pillow: { name: "a pillow", weight: 0.25, reach: 1.5, noise: 0.15, how: "swat", quick: "swat", snd: "fwump", pal: "feather", word: ["FWUMP!", "THWUMP!"], soft: ["PUFF!", "FWP!"], charge: "ASSAULT WITH BEDDING", spin: 0 },
    broom: { name: "a broom", weight: 0.55, reach: 2.1, noise: 0.45, how: "swat", quick: "poke", snd: "knock", pal: "dust", word: ["SWEPT!", "WHACK!"], soft: ["POKE!", "SHOO!"], charge: "ASSAULT WITH A BROOM", spin: 1 },
    chicken: { name: "a rubber chicken", weight: 0.3, reach: 1.5, noise: 0.8, how: "swat", quick: "swat", snd: "squeak", pal: "feather", word: ["SQUEEEAK!", "BOK!"], soft: ["SQUEAK!"], charge: "ASSAULT WITH A RUBBER CHICKEN", spin: 1 },
    herring: { name: "a herring", weight: 0.4, reach: 1.5, noise: 0.5, how: "swat", quick: "swat", snd: "slap", pal: "water", word: ["SHLAPP!", "FISHED!"], soft: ["SLAP!", "FLOP!"], charge: "ASSAULT WITH A HERRING", spin: 1 },
    kugel: { name: "a kugel", weight: 0.95, reach: 1.4, noise: 0.9, how: "swing", quick: "poke", snd: "thud", pal: "crumb", word: ["THUDDD!", "DENSE!"], soft: ["DONK!"], charge: "ASSAULT WITH A DENSE KUGEL", spin: 1 },
    trophy: { name: "a bowling trophy", weight: 0.65, reach: 1.45, noise: 0.9, how: "swing", quick: "poke", snd: "gong", pal: "star", word: ["STRIKE!", "CLANG!"], soft: ["TING!"], charge: "ASSAULT WITH A BOWLING TROPHY", spin: 2 },
    lampshade: { name: "a lampshade", weight: 0.2, reach: 1.4, noise: 0.2, how: "swat", quick: "swat", snd: "fwump", pal: "dust", word: ["FLOOMP!", "LIGHTS OUT!"], soft: ["FWIP!"], charge: "ASSAULT WITH A LAMPSHADE", spin: 0 },
    // 🥧 food + the seltzer: they reach further than her arm (`far` m); a `throws` leaves her hand
    pie: { name: "a cream pie", weight: 0.2, reach: 1.4, far: 9, throws: true, noise: 0.6, how: "toss", quick: "toss", snd: "slap", pal: "cream", word: ["SPLAT!", "À LA MODE!", "CREAMED!"], soft: ["SPLUTCH!", "PIE!"], charge: "ASSAULT WITH A CREAM PIE", spin: 1 },
    seltzer: { name: "a seltzer bottle", weight: 0.3, reach: 2, far: 5.5, jet: true, noise: 0.6, how: "poke", quick: "poke", snd: "hiss", pal: "water", word: ["PSSSSHT!", "TWO CENTS PLAIN!"], soft: ["PSSHT!"], charge: "ASSAULT WITH SELTZER", spin: 1 },
    knish: { name: "a knish", weight: 0.3, reach: 1.4, how: "toss", quick: "toss", snd: "thud", pal: "crumb", word: ["KNISHED!"], soft: ["BONK!"], spin: 0 },
    slaw: { name: "coleslaw", weight: 0.1, reach: 1.4, how: "toss", quick: "toss", snd: "slap", pal: "slaw", word: ["SLAWED!"], soft: ["SPLUT!"], spin: 0 },
    // 🥒 step 4: launchers (toys.js). `launch`: never in gentle, no quick one, it's the thing that flies · speed m/s · kick: it shoves HER back ·
    //    back: how often it goes off the wrong way (twice that when she overwinds it: it rattles) · uses: houseitems' row
    sling: { name: "a pickle slingshot", launch: true, weight: 0.35, reach: 1.4, far: 14, throws: true, speed: 21, back: 0.07, noise: 0.3, how: "pull", quick: "pull", snd: "twang", pal: "pickle", word: ["DILLED!", "THWACK!", "HALF SOUR!"], charge: "ASSAULT WITH A PICKLE", spin: 1 },
    glove: { name: "a boxing glove on a spring", launch: true, weight: 0.8, reach: 1.4, far: 5.5, spring: true, back: 0.1, noise: 0.7, how: "poke", quick: "poke", snd: "sock", pal: "star", word: ["BOI-OI-OING!", "SPRUNG!"], charge: "ASSAULT BY SPRING", spin: 2 },
    hose: { name: "a seltzer hose", launch: true, weight: 0.5, reach: 2, far: 8, jet: true, wide: 3, kick: 2, back: 0.08, noise: 0.8, how: "hip", quick: "hip", snd: "hiss", pal: "water", word: ["FWOOOSH!", "EXTRA BUBBLES!"], charge: "ASSAULT WITH A SELTZER HOSE", spin: 2 },
    cannon: { name: "a kugel cannon", launch: true, weight: 1, reach: 1.6, far: 17, throws: true, speed: 19, kick: 6, back: 0.12, noise: 1, how: "hip", quick: "hip", snd: "thud", pal: "crumb", word: ["KA-KUGEL!", "NOODLED!"], charge: "DISCHARGING A KUGEL WITHIN CITY LIMITS", spin: 2 },
    cake: { name: "a very suspicious cake", launch: true, weight: 0.45, reach: 2, far: 2.6, gift: true, back: 0.18, noise: 0.6, how: "hip", quick: "hip", snd: "splat", pal: "cream", word: ["SURPRISE!", "MANY HAPPY RETURNS!"], charge: "ASSAULT WITH A BIRTHDAY", spin: 1 },
    // what lies on the sidewalk, and what hangs over it (`trap`: never swung)
    peel: { name: "a banana peel", trap: true, weight: 0.3, reach: 1, noise: 0.4, how: "poke", quick: "poke", snd: "slip", pal: "peel", word: ["WHOOOPS!", "SLIP!", "AND DOWN!"], charge: "LEAVING A BANANA PEEL", spin: 0 },
    rake: { name: "a rake", trap: true, weight: 0.4, reach: 1, noise: 0.8, how: "poke", quick: "poke", snd: "knock", pal: "star", word: ["THWONK!", "RAKED!"], charge: "LEAVING A RAKE OUT", spin: 0 },
    piano: { name: "a piano", trap: true, weight: 1, reach: 1, noise: 1, how: "poke", quick: "poke", snd: "piano", pal: "wood", word: ["C SHARP! …B FLAT!", "KA-PLONNNG!"], charge: "DROPPING A PIANO", spin: 0 },
    // theirs
    handbag: { name: "her handbag", weight: 0.8, reach: 1.5, noise: 0.7, how: "swat", quick: "swat", snd: "thud", pal: "star", word: ["HANDBAG!", "THWOCK!"], soft: ["BAG!"], spin: 1 },
};
/** What in her bag is swung as itself (the rest — a challah is food and a gift, a hat is somebody's — stays put: bare hands). */
export const weaponOf = id => (WEAPONS[id] && WEAPONS[id].charge && !WEAPONS[id].trap && id !== "hands" ? id : "hands");

export const PAL = {
    star: [[1, 0.93, 0.35], [1, 0.8, 0.22], [1, 1, 0.92]], feather: [[1, 1, 1], [0.96, 0.96, 0.99], [0.93, 0.9, 0.97]], dust: [[0.82, 0.77, 0.68], [0.72, 0.67, 0.6], [0.9, 0.87, 0.8]],
    cream: [[1, 1, 0.97], [1, 0.97, 0.9], [1, 0.93, 0.8]], slaw: [[0.85, 0.95, 0.7], [0.95, 0.6, 0.35], [0.97, 0.98, 0.9]], glass: [[0.75, 0.92, 1], [1, 1, 1], [0.55, 0.8, 0.92]], melon: [[0.95, 0.25, 0.28], [0.3, 0.6, 0.25], [1, 0.5, 0.45]], china: [[1, 1, 1], [0.4, 0.55, 0.9], [0.93, 0.93, 0.96]], wood: [[0.78, 0.58, 0.35], [0.62, 0.43, 0.25], [0.9, 0.75, 0.5]], junk: [[1, 0.85, 0.2], [0.9, 0.3, 0.25], [0.95, 0.95, 0.95]],
    pickle: [[0.45, 0.65, 0.2], [0.7, 0.85, 0.35], [0.95, 1, 0.8]], peel: [[1, 0.88, 0.25], [1, 0.95, 0.6], [0.8, 0.77, 0.68]],
    flour: [[1, 0.99, 0.95], [0.96, 0.93, 0.86]], water: [[0.45, 0.78, 1], [0.8, 0.93, 1], [1, 1, 1]], crumb: [[0.85, 0.62, 0.3], [0.95, 0.78, 0.45], [0.7, 0.48, 0.22]],
};

/** 🥧 What flies and what sticks (food.js). */
export const FOOD = {
    pie: { tint: [1, 1, 1], sticks: true }, kugel: { tint: [0.92, 0.72, 0.42], sticks: true, size: 1.05 }, knish: { tint: [0.85, 0.62, 0.35], size: 0.7 }, slaw: { tint: [0.86, 0.95, 0.72], sticks: true, size: 0.8 }, seltzer: { tint: [0.8, 0.93, 1] },
    sling: { tint: [0.42, 0.62, 0.2], size: [0.42, 1.7, 0.42] }, cannon: { tint: [0.92, 0.7, 0.38], size: [1.9, 1.9, 1.9] }, cake: { tint: [1, 0.95, 0.97], sticks: true },
    /** the fight: r m round it · at most `max` throwing · secs till it burns out · her: how often they mean HER */
    fight: { r: 11, max: 6, secs: 17, her: 0.3,
        join: ["I've been waiting MY WHOLE LIFE for this!", "Not my good SHIRT! …okay, NOW it's on.", "FOOD FIIIIIGHT!", "I had this pie for a RECIPE CLUB!", "For the BLOCK ASSOCIATION!"],
        over: ["*licks a finger* …needs salt.", "Same time next week?", "Who made this one? This is GOOD.", "I have never felt so ALIVE.", "…I have a meeting in ten minutes."],
        kids: ["*hides a pie behind his back* Hi, sweetie! Nothing!", "Not in front of the KIDS! …later."] },
};
/** 🍉 What stands outside the shops (things.js). w: how often · cost: what its owner wants for it */
export const STUFF = {
    melons: { w: 3, cost: 14, snd: "crash", pal: "melon", word: ["SPLOOSH!", "MELONS!"], charge: "MELONSLAUGHTER", lines: ["My MELONS! They were at their PEAK!", "I picked those MYSELF! From a TRUCK!"] },
    // (✋ there: three of them for `price` coins, one hand full)
    pies: { w: 3, cost: 12, price: 6, snd: "splat", pal: "cream", word: ["SPLOOSH!", "PIE-SPLOSION!"], charge: "WASTING PIE", lines: ["Those were for the BAKE SALE!", "FORTY EGGS! There were FORTY EGGS in those!"] },
    china: { w: 2, cost: 22, snd: "smash", pal: "china", word: ["CRASH!", "MAZEL TOV!"], charge: "BREAKING CHINA (THE PLATES)", lines: ["That was a set of TWELVE! Now it's a set of NOTHING!", "Service for EIGHT! Milchig AND fleishig!"] },
    seltzer: { w: 2, cost: 12, snd: "smash", pal: "glass", word: ["KER-FIZZ!", "TINKLE!"], charge: "UNLAWFUL FIZZ", lines: ["The DEPOSIT on those bottles! FIVE CENTS! EACH!", "Do you know how hard it is to FIND a seltzer man?!"] },
    board: { w: 3, cost: 8, snd: "crack2", pal: "wood", word: ["KRAK!", "TIMBER!"], charge: "ASSAULT ON A SIGN", lines: ["My SIGN! I spelled everything RIGHT on that one!", "It said SALE! Not SAIL!"] },
    can: { w: 3, cost: 5, snd: "clang", pal: "junk", word: ["CLANG!", "TRASHED!"], charge: "LITTERING (ENTHUSIASTICALLY)", lines: ["I JUST took that out!", "That was ORGANIZED! There was a SYSTEM!"] },
    // (it hangs over the sidewalk on a rope: ✋ on the rope lets it go — toys.js)
    piano: { w: 0, cost: 60, snd: "piano", pal: "wood", word: ["KA-PLONNNG!", "C SHARP! …B FLAT!"], charge: "DROPPING A PIANO", lines: ["My MOTHER'S piano! It survived the BRONX!", "One coffee! I went for ONE COFFEE!", "Third floor! It was going to the THIRD FLOOR!"] },
    window: { w: 0, cost: 28, snd: "smash", pal: "glass", word: ["CRASH!", "KSSSHHH!"], charge: "BREAKING A WINDOW", lines: ["My WINDOW! I just had it WASHED!", "A DOOR! We have a DOOR! It's right THERE!"] },
};
export const THINGS = {
    towns: ["midwood", "lakewood"], share: 0.42, paneOut: 0.12, run: 4.2, stay: 13, sweep: 6, back: 240,
    pie: ["Three for six. NO THROWING. …I have to say that.", "Three pies. You're having company? …you're not having company."], full: "*looks at her pockets* …I'd need another hand.", poor: "Six coins. SIX. What do I look like, a charity?",
    body: ["He came through my WHAT?!", "I heard a crash. I heard a SCREAM. I heard my INSURANCE go up."],
    paid: ["{n} coins. And I'm being NICE.", "Good. {n}. Now help me sw— no. Don't touch ANYTHING."], tab: ["{n}. And that's WITH the other one. We TALK on this avenue.", "{n}. Moishe down the block told me ALL about you."],
    broke: ["THIS is what you have?! …I'll write down the rest.", "I'm putting it on a TAB. The whole AVENUE has the tab."], ran: ["Run! RUN! We know your MOTHER!", "It goes on your TAB! We ALL have the tab!"],
};

/** 🧳 Step 4: Fishel's suitcase, what lies about, the piano (toys.js).
 *  A price goes up by `rise` for each thing she bought lately (it's one suitcase) and drifts back over `ease` ms. steal: the odds he doesn't notice, less each time. */
export const TOYS = {
    row: { sling: { price: 16, line: "Pickles that FLY." }, glove: { price: 30, line: "The hand of friendship. Stand back." }, hose: { price: 26, line: "Two cents plain, at eighty pounds pressure." }, cannon: { price: 55, line: "My aunt's recipe. The recipe is CEMENT." },
        cake: { price: 12, line: "Don't ask what's in it. Don't stand near it." }, peel: { price: 6, line: "Three. Slightly used." }, rake: { price: 9, line: "It's a rake. …just don't step on it." } },
    order: ["sling", "peel", "glove", "cake", "hose", "rake", "cannon"], rise: 0.25, ease: 20 * 60e3, steal: 0.55, cop: 22, psst: 11,
    name: "Fishel", spot: "🧳 FISHEL'S SUITCASE", swipe: "👀 \"Is that your MOTHER?\" (take one)", no: "Just looking.",
    pitch: ["Novelties! Practical jokes! No refunds, no names, no eye contact.", "You look like a girl with a grievance.", "All legal. In Delaware."],
    hey: ["Psst! You like pickles? You like SPEED?", "Psst. Every neighbor's a volunteer.", "Whoopee cushions, spring gloves, a cannon… hello!"],
    sold: ["You never met me. Regards to your mother.", "It points THAT way. …mostly.", "If it rattles, let go. If it hums, run."], poor: "This is a SUITCASE, not a charity.", full: "Two hands, two pockets, all full. Come back lighter.",
    got: ["*looks at the sky* My mother's in FLORIDA. …hey!", "WHERE? …Mama? …MAMA?"], caught: ["My mother's been in FLORIDA since '89.", "I INVENTED that one, sweetheart."], shut: ["Socks. I'm selling SOCKS, officer."], kids: "Hi, kids! …nothing. It's a suitcase of HOMEWORK.",
    trap: { arm: 2.2, r: 0.52, stay: 240, most: 9, lines: { peel: ["Who LEAVES that there?! …oh, my back.", "A PEEL! Like in the PICTURES!"], rake: ["Every fall. EVERY fall.", "Right in the glasses!"] } },
    piano: { r: 1.45, up: 4.1, fall: 0.62, kids: 9, pets: 3, pet: "Not with an ANIMAL there. What am I, a monster?", back: 0.16, label: "🎹 LET GO OF THE ROPE", none: "*looks both ways* …nobody under it. Where's the fun.", line: ["It's just a rope. What could it be holding.", "Oops. In advance."], flat: ["*plink*", "…I think I'm in B flat.", "Do re… *plonk* …OW."] },
    back: { sling: ["*picks a pickle out of her ear* …it was on BACKWARDS.", "Ow! Sour!"], glove: ["I PAID for that!", "*sees birds* …the hand of friendship."], hose: ["*drips* …refreshing.", "WHO turned it ON?!"], cannon: ["*noodles in her hair* …it kicks.", "It said THIS SIDE UP."], cake: ["*licks* …to ME, apparently.", "Happy birthday… to… *spits out a candle*"], piano: ["*from very high up* I LET GO of the WRONG END!"], trap: ["That was MINE!", "*from the floor* I put that there. MYSELF."] },
};

/** 🌪️ The Thirsty Scholar's brawl (brawl.js). every: s between the room's own chances · odds of each · secs of cloud · bill: Sol's glasses, if she was in it */
export const BRAWL = {
    every: [70, 130], odds: 0.35, secs: 13, bill: 18,
    spark: ["It's MY round!", "It is NOT your round! It's MY round!"],
    join: ["Hey! That was MY olive!", "I don't know what it's about but I'm IN!", "Sheila, hold my seltzer!"], jump: ["GERONIMOOO!", "Make ROOM!", "*POW* *BIFF* OW! Who has a CHICKEN?!"],
    pull: ["*grabs an ankle* Got one!", "Out! OUT you come!", "Whose foot IS this?"], after: ["…did we win?", "What was it ABOUT?", "Somebody bit my HAT.", "Good to see you, Murray."],
    lulu: ["*sees birds* …I had them. I HAD them.", "Whose shoe is this?", "Worth it."],
    schlomo: ["*puts down his seltzer* Gentlemen.", "I said GENTLEMEN."], pay: ["{n} for the glasses. And the stool. The chicken's on the house.", "That's {n}. You fight, you buy."], broke: "No coins? You're sweeping. …sit down, sit down.",
    thanks: "You pulled two of them out by the FEET. The seltzer's always free for you.", again: "…so whose round is it?",
};

/** HOW TEN KINDS OF PEOPLE ANSWER. Who is which is theirs for good (seeded from the person), leaning on `w` (woman) / `m` (man) only by
 *  what the figure can play. `fight`: how many of hers it takes · `hits`: how many of theirs they want to land · `with` their weapon. */
export const NATURES = {
    runner: { w: 3, m: 3, lines: ["Not the FACE! I have a WEDDING on Sunday!", "I'm leaving! I'm LEFT! This is me LEAVING!", "HELP! She's from the FIVE TOWNS!"] },
    fainter: { w: 3, m: 2, lines: ["…I see… a great… buffet…", "Tell my dry cleaner… it was a GOOD suit…", "Everything's going… beige…"], then: ["…did anybody SEE that? Was it graceful?", "*one eye open* Is she still here?"] },
    bubbe: { w: 5, m: 0, fight: 4, hits: 2, with: "handbag", lines: ["You call that a ZETZ? THIS is a zetz.", "I raised SIX. Come here.", "Sweetheart. I carried a stove up four flights."], won: ["Good. Now eat something, you're skin and bones.", "Nu. Regards to your mother."], lost: ["…not bad. Your grandmother hit harder."] },
    puncher: { w: 1, m: 4, fight: 2, hits: 2, with: "hands", lines: ["Oh, it's ON. Hold my coffee.", "I did ONE karate class!", "You want to dance? We'll DANCE."], won: ["And THAT'S for the parking spot!", "Ha! …ow. My shoulder."], lost: ["Okay! Okay. You win. Take the spot.", "I'd like to stop now, please."] },
    cousins: { w: 2, m: 3, calls: 3, lines: ["SHMULI! MENDY! She HIT me!", "You know how many COUSINS I have?!"], none: ["They're coming! …there's traffic. They're COMING, though."] },
    lawyer: { w: 2, m: 3, sues: 12, lines: ["My cousin is a LAWYER. I'M my cousin.", "Pain. Suffering. Dry cleaning. You've been SERVED."], broke: ["You have HOW much? …forget it. I'll frame the bruise."] },
    back: { w: 2, m: 2, lines: ["Wait. Wait! My BACK! Thirty years — it's FIXED!", "*crack* …ohhh. That's better than the chiropractor."] },
};
/** 👮🦹 The ones another feature runs (guests.js): they fly like everybody else, then their own story goes on. */
export const GUESTS = {
    cop: { lines: ["That's MY hat! …it WAS my hat.", "Assaulting an OFFICER! With a… what IS that?", "*spits out a feather* …you're in SO much trouble.", "I had TWO weeks to vacation!"], again: ["AGAIN?! I have a WITNESS! …he's asleep.", "I'm writing this DOWN! …where's my pen?", "Dispatch? She did it AGAIN."] },
    crook: { lines: ["Okay! OKAY!"] },
};
/** What the people who only SAW it do (each: a share of them, a pose, lines). */
export const ONLOOKERS = {
    films: { w: 3, pose: "film", lines: ["This is going straight on the Shmooze.", "Do it AGAIN, I wasn't recording!", "Smile! …no, not you. HER."] },
    cheers: { w: 3, pose: "cheer", lines: ["FINALLY, something to watch on this block!", "I'm with the GIRL!", "Left! LEFT! Use your LEFT!"] },
    popcorn: { w: 1, pose: "wave", lines: ["Popcorn! Hot popcorn! Front row, two dollars!", "Peanuts! Kosher peanuts! Who's watching?"] },
    tuts: { w: 3, pose: "point", lines: ["On Avenue J! In BROAD daylight!", "I know her MOTHER.", "Is this what they teach now?"] },
};
export const COUSIN = { fight: 1, hits: 1, with: "hands", lines: ["WHO touched him?!", "That's my COUSIN! …second cousin!", "I was in the middle of LUNCH for this!"], won: ["Tell your friends."], lost: ["I barely even KNOW him!", "He owes me money anyway."] };

/** 🚪 What comes to HER (comes.js). first / every: s on foot in town · after: ms before a grudge walks up · collect.from: what the avenue lets slide */
export const COMES = {
    first: 200, every: [260, 460], after: 4 * 60e3, kids: ["…later. There's KIDS.", "*fixes his collar* Hi, kids! We're DANCING!"],
    grudge: { fight: 2, hits: 1, with: "hands", lines: ["YOU. Last time. My HAT.", "Remember me? I remember YOU. I remember the SIDEWALK.", "I went home. I thought about it. I came BACK."], won: ["NOW we're even. Good Shabbos.", "I feel so much BETTER."], lost: ["…okay. I'm letting it go. My therapist was right.", "Same sidewalk! It's the SAME SIDEWALK!"] },
    mug: { secs: 13, start: ["*pulls a banana out of his coat*", "*looks left, looks right, looks at the rugelach*"], give: ["The RUGELACH! Hand it over! This is a BANANA and it's RIPE!", "Nobody move! I just want the BAG! The one with the BUTTER on it!"], more: ["ALL of them! The chocolate ones TOO!", "I'll PEEL it! Don't think I won't PEEL it!"], got: ["RUGELACH! I have RUGELACH!"], sorry: ["Okay! OKAY! I'll go to the BAKERY!"],
        thanks: ["You SAVED them! They're from my SISTER!", "God bless you! …they're a little squashed.", "My HERO! No, you can't have one. They're COUNTED."], lost: ["My RUGELACH! I waited on LINE for those!", "And everybody just WATCHED."] },
    collect: { from: 30, again: 25 * 60e3, secs: 4, walk: 5.5, hey: ["Hey. You. With the TAB.", "Excuse me. The AVENUE sent me."], ask: ["{n} coins. Stand still and we're friends. Walk, and we're not.", "The shops made a list. It's all you. {n}. I'll wait right here."],
        off: ["She's WALKING. They always WALK.", "Okay. The OTHER way."], paid: ["A pleasure. {n}. I'll tell them you're a nice girl.", "{n}. Look at that. Nobody had to fly."], some: "{n}? …it's a start. I'll be back for the rest.", none: "NOTHING? …I've never felt so sorry for somebody I came to shake.",
        row: { fight: 3, hits: 2, with: "hands", lines: ["Nothing personal."], won: ["And you STILL owe them.", "This was the CHEAP visit."], lost: ["I'm going back to SOFTWARE.", "They don't pay me enough. They pay me in MELONS."] } },
};
/** 🤝 With a friend who said yes (pals.js). falls / secs: when it's over · wait: s an ask stands · again: s before the same friend's next ask shows */
export const PALS = {
    falls: 3, secs: 75, wait: 14, again: 25, up: "🥊 SQUARE UP WITH {n}?", yes: "🥊 OKAY, SQUARE UP", enough: "🏳️ ENOUGH",
    ask: ["So? You and me? *puts up her dukes*", "Remember the last rugelach? *fists up*", "Three falls. For NOTHING. For honor."], go: ["Ding ding!", "Not the hair!", "I love you. Put them UP."],
    won: ["Three-nothing! …who's counting. ME.", "Good fight. Your shoe's over there."], lost: ["You've been PRACTICING.", "I let you. …I didn't let you."], even: ["Call it a draw. Pizza?", "Same time tomorrow?"], stop: ["Enough! I have a stitch.", "Okay, okay. Friends. Ow."],
};
export const LINES = {
    dukes: ["*puts up her dukes* …so? Nu?", "*fists up* I've seen this in a MOVIE.", "*bounces on her toes* Float like a… something."],
    eye: ["Why are you holding that like THAT?", "…you wouldn't.", "Sweetheart, put that DOWN.", "Is this about the parking?"],
    kids: ["Not in front of the kids. …later.", "*hides it behind her back* Hi, sweetie! Nothing!"],
    holy: ["Not HERE. *puts it down*", "Here? No. Even I know that."],
    get day() { return restWord(["Not today.", "It's Shabbos. Today even I'm nice."]); },
    miss: ["*whiff* …I was AIMING there.", "*spins all the way round* …everything's fine."],
    ow: ["OW! …okay. I had that coming.", "*sees birds* …pretty.", "Is my hair okay?"],
    yum: ["*licks* …banana cream. Okay.", "In my HAIR?!", "*wipes one eye* Who threw that. WHO."],
    eyeOut: ["*tenderly* …I think that's a shiner."],
    walk: ["And STAY gone!", "Yeah, you WALK!", "I know where you PARK!"],
};
/** The charge's own lines at the arrest and in court (law.addCharge). */
export const COURT = {
    key: "ASSAULT WITH", weight: 1, cop: ["Ma'am, put the evidence DOWN. Slowly.", "I have to write down what you hit them WITH?"], lulu: ["It was self-defense! …it was PRE-self-defense!", "They walked into it. Repeatedly."],
    defense: "The so-called weapon, Your Honor, is a household item. My client is a household.",
    court: [{ who: "PROSECUTOR", p: "prosecutor", text: "I present Exhibit A. Please don't smell it." }, { who: "JUDGE", p: "judge", text: "I'll allow it. In a BAG." }],
};
