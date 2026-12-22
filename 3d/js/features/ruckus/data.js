// features/ruckus — 💥 cartoon fighting: the DATA (roadmap 90, ci/ruckus; plan + the lines that hold: 3d/docs/next/ci-ruckus.md).
// A hit = WHO × WITH WHAT × WHERE THEY STAND. Add a weapon = a row in WEAPONS. Add a person's answer = a row in NATURES
// (+ its `after` in answers.js if it does something new). Nothing here pays coins, ever.
export const ID = "ruckus";
/** Off until the coordinator has answered (the store's review note). `?ruckus=1` on for a page, `?ruckus=0` off. */
export const SWITCH = { on: false };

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
    // theirs
    handbag: { name: "her handbag", weight: 0.8, reach: 1.5, noise: 0.7, how: "swat", quick: "swat", snd: "thud", pal: "star", word: ["HANDBAG!", "THWOCK!"], soft: ["BAG!"], spin: 1 },
};
/** What in her bag is swung as itself (the rest — a challah is food and a gift, a hat is somebody's — stays put: bare hands). */
export const weaponOf = id => (WEAPONS[id] && id !== "hands" && id !== "handbag" ? id : "hands");

export const PAL = {
    star: [[1, 0.93, 0.35], [1, 0.8, 0.22], [1, 1, 0.92]], feather: [[1, 1, 1], [0.96, 0.96, 0.99], [0.93, 0.9, 0.97]], dust: [[0.82, 0.77, 0.68], [0.72, 0.67, 0.6], [0.9, 0.87, 0.8]],
    flour: [[1, 0.99, 0.95], [0.96, 0.93, 0.86]], water: [[0.45, 0.78, 1], [0.8, 0.93, 1], [1, 1, 1]], crumb: [[0.85, 0.62, 0.3], [0.95, 0.78, 0.45], [0.7, 0.48, 0.22]],
};

/** HOW TEN KINDS OF PEOPLE ANSWER. Who is which is theirs for good (seeded from the person), leaning on `w` (woman) / `m` (man) only by
 *  what the figure can play. `fight`: how many of hers it takes · `hits`: how many of theirs they want to land · `with` their weapon. */
export const NATURES = {
    runner: { w: 3, m: 3, lines: ["Not the FACE! I have a WEDDING on Sunday!", "I'm leaving! I'm LEFT! This is me LEAVING!", "HELP! She's from the FIVE TOWNS!"] },
    fainter: { w: 3, m: 2, lines: ["…I see… a great… buffet…", "Tell my dry cleaner… it was a GOOD suit…", "Everything's going… beige…"], then: ["…did anybody SEE that? Was it graceful?", "*one eye open* Is she still here?"] },
    bubbe: { w: 5, m: 0, fight: 4, hits: 2, with: "handbag", lines: ["You call that a ZETZ? THIS is a zetz.", "I raised SIX. Come here.", "Sweetheart. I carried a stove up four flights."], won: ["Good. Now eat something, you're skin and bones.", "Nu. Regards to your mother."], lost: ["…not bad. Your grandmother hit harder."] },
    puncher: { w: 1, m: 4, fight: 2, hits: 2, with: "hands", lines: ["Oh, it's ON. Hold my coffee.", "I did ONE karate class!", "You want to dance? We'll DANCE."], won: ["And THAT'S for the parking spot!", "Ha! …ow. My shoulder."], lost: ["Okay! Okay. You win. Take the spot.", "I'd like to stop now, please."] },
    cousins: { w: 2, m: 3, calls: 3, lines: ["SHMULI! MENDY! She HIT me!", "You know how many COUSINS I have?!"], none: ["They're coming! …there's traffic. They're COMING, though."] },
    lawyer: { w: 2, m: 3, sues: 12, lines: ["My cousin is a LAWYER. *I'm* my cousin.", "Pain. Suffering. Dry cleaning. You've been SERVED."], broke: ["You have HOW much? …forget it. I'll frame the bruise."] },
    back: { w: 2, m: 2, lines: ["Wait. Wait! My BACK! Thirty years — it's FIXED!", "*crack* …ohhh. That's better than the chiropractor."] },
};
/** What the people who only SAW it do (each: a share of them, a pose, lines). */
export const ONLOOKERS = {
    films: { w: 3, pose: "film", lines: ["This is going straight on the Shmooze.", "Do it AGAIN, I wasn't recording!", "Smile! …no, not you. HER."] },
    cheers: { w: 3, pose: "cheer", lines: ["FINALLY, something to watch on this block!", "My money's on the girl!", "Left! LEFT! Use your LEFT!"] },
    popcorn: { w: 1, pose: "wave", lines: ["Popcorn! Hot popcorn! Front row, two dollars!", "Peanuts! Kosher peanuts! Who's watching?"] },
    tuts: { w: 3, pose: "point", lines: ["On Avenue J! In BROAD daylight!", "I know her MOTHER.", "Is this what they teach now?"] },
};
export const COUSIN = { fight: 1, hits: 1, with: "hands", lines: ["WHO touched him?!", "That's my COUSIN! …second cousin!", "I was in the middle of LUNCH for this!"], won: ["Tell your friends."], lost: ["I barely even KNOW him!", "He owes me money anyway."] };

export const LINES = {
    dukes: ["*puts up her dukes* …so? Nu?", "*fists up* I've seen this in a MOVIE.", "*bounces on her toes* Float like a… something."],
    eye: ["Why are you holding that like THAT?", "…you wouldn't.", "Sweetheart, put that DOWN.", "Is this about the parking?"],
    kids: ["Not in front of the kids. …later.", "*hides it behind her back* Hi, sweetie! Nothing!"],
    holy: ["Not HERE. *puts it down*", "Here? No. Even I know that."],
    day: ["Not today.", "It's Shabbos. Today even I'm nice."],
    miss: ["*whiff* …I was AIMING there.", "*spins all the way round* …everything's fine."],
    ow: ["OW! …okay. I had that coming.", "*sees birds* …pretty.", "Is my hair okay?"],
    eyeOut: ["*tenderly* …I think that's a shiner."],
    walk: ["And STAY gone!", "Yeah, you WALK!", "I know where you PARK!"],
};
/** The charge's own lines at the arrest and in court (law.addCharge). */
export const COURT = {
    key: "ASSAULT WITH", weight: 1, cop: ["Ma'am, put the evidence DOWN. Slowly.", "I have to write down what you hit them WITH?"], lulu: ["It was self-defense! …it was PRE-self-defense!", "They walked into it. Repeatedly."],
    defense: "The so-called weapon, Your Honor, is a household item. My client is a household.",
    court: [{ who: "PROSECUTOR", p: "prosecutor", text: "I present Exhibit A. Please don't smell it." }, { who: "JUDGE", p: "judge", text: "I'll allow it. In a BAG." }],
};
