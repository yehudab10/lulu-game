// features/heist — every number and every line.
//
// Tone (the owner's call): CARTOON ONLY. The robbers wave a banana, a water pistol, a confetti
// blaster or a baguette; nobody is ever shot or hurt beyond the game's usual knock-down / heart
// rules; the cops bring a stun net and a spike strip. Family comedy, 12+.

import { thin } from "../earn/data.js";
export const ID = "heist";

// ── the coin economy (for scale) ──────────────────────────────────────────
// Cars in the shop: 150 · 300 · 450 · 600 · 900 · 1500 (Golden Lux) · 2500 (Black Ninja).
// Side jobs: a cab fare 26–40 (+ tips), Uncle Moishe's getaway 230–300 + 25/★, a chop-shop car 90–180.
// Bail / fines: the bounty is 13 × the charges' weight (cap 400); the precinct fines window 50 + 40 a charge.
// So: foiling a robbery ≈ a good cab fare (the easy on-foot tackle: past TUNE.robbery.footDay a day it thins — ci/limits); a clean cartoon heist ≈ 1.2–2× the getaway job (the risk is a
// real 3–4★ chase, an arrest + a conviction, and a warrant that follows her), at most ONE a run and one
// every HEIST.cooldownMin minutes — 3–6 clean heists for the Ninja, not one. A snatcher never takes more
// than SNATCH.capFrac of the wallet, capped at SNATCH.cap coins, and catching him refunds it all + a bonus.
export const PAY = {
    foil: [80, 115],         // stopping a getaway car (rams / a PIT / boxing it in)
    foilClean: 25,           // …without losing a heart doing it
    tackle: 45,              // …on foot: a flying tackle before he reaches the car (on top of foil)
    snatchBonus: 15,         // caught the moped snatcher: the coins back + this
    snatchBonusDay: 3,       // …that bonus in full this many times a REAL day; past it × thinOf (ci/limits — "you again? the cops know you by name")
    carBonus: 20,            // yanked the car thief out of her car: + this
};
/** (ci/limits, golden rule 14 › No hard limits either — was: walking robberies 2 a run / 4 a day, then none; the snatcher's
 *  bonus 3 a day, then 0; a stranger's public catches 3 a day, then 0.) The world keeps going: the robbers still rob, and
 *  past the day's full ones the thank-you thins (the block has passed the hat all day) — each keeps 0.8 of the last (earn's
 *  gentle slope, down to a floor, never nothing — golden rule 14 › More never makes less). `n` = how many were paid today
 *  before this one (0-based), `free` = the full ones (limitsrules). */
export const thinOf = (n, free) => thin(n, free);
export const THIN_LINE = ["The shopkeeper: \"YOU again? We passed the hat — it's a small hat today.\"", "\"Hero of the block AGAIN? The block's run out of thank-you money. Here's what's left.\"", "The cop, writing it up: \"Lulu. Of course. The reward fund's thin today, kid.\""];
/** THE BAR (ci/crimepay): earn's DECENT honest hour, measured by scripts/money-benchmark.mjs (moneybench keeps it within 10 %),
 *  and what a bust's time costs her in those coins (the arrest + court's scene; a federal charge's camp — features/fedprison). */
export const BAR = { hour: 900, arrest: 0.05, camp: 0.7 };
export const HEIST = {
    // the take before the plan's multiplier and lost bags — CLEAN coins, a real score ONCE: ~2–4 honest hours (ci/crimepay;
    // was 360 / 420 when "an honest hour" was guessed at ~200). Rare by the world: one bank a run, the cooldown, the bank remembers.
    base: { lakewood: 2400, midwood: 2700 },
    bags: 3,                 // money bags in the back seat; a hard crash bounces one out
    bagLost: 0.2,            // each lost bag costs this much of the take
    bagImpact: 9,            // m/s: a crash at least this hard loses a bag (max 2 lost)
    heatBonus: 30,           // per ★ at the moment she shakes them
    cooldownMin: 20,         // real minutes between heists (store("heist").lastJob)
    arriveR: 15,             // m from the bank's door: pull up out front…
    arriveV: 5,              // …slower than this (m/s)
    warrant: "BANK HEIST (WITH A BANANA)",
    // ⚖️ THE COURT (ci/crimepay — a bust hurts in proportion to the take): booked with BANK HEIST on the sheet → every clean
    // take still ON FILE (since she was last booked for it) goes back × restitution + the court's fine, from her wallet as
    // far as it goes (never into debt; job.js › clawback), and the court HOLDS it till the verdict (law/held.js: a lawyer).
    // ci/paywell (the owner 2026-12-23: "too strict"): a bust hurts, it doesn't take several jobs' worth — half of what they can
    // still trace, and the trail goes cold: `cold` of it every real day she lies low (rules.js › traced).
    restitution: 0.5,
    fine: 500,
    cold: 0.12,
};
/** 🚓 THE CHASE, priced (ci/crimepay — the smallest honest sim of the getaway, heist/rules.js › simulate): the chance a getaway
 *  ends in a bust by the plan's ★ (law's own escalation: faster cruisers, longer searches, reinforcements every 6 s — more
 *  stars, worse odds), the chance a hard crash bounces a bag out, and the chance she is booked again some later day while
 *  the warrant's on file (a pull-over, another job: the court then takes the take back). Estimates for a decent driver. */
export const CHASE = { bust: [0.12, 0.2, 0.3, 0.4, 0.5, 0.55], bag: 0.25, later: 0.25,
    // 🧠 what a careful player changes (rules.js › simulate): she cased the bank from the inside and parked where the way out is
    // clear (− this from the bust), and drives another car / wears other clothes after — the warrant finds her this much
    // less. again: every bank job in the last days adds this to the next one's odds (a cop at every bank door: job.js › heatOf).
    care: 0.1, again: 0.12, laterCare: 0.4, mins: 30, days: 7,
    hotAt: 0.3,              // this hot and they are waiting: a job in the last ~2 days (a star more, no head start)
    head: 3.5 };             // s: she cased it (a plan made inside) → that long out of the door before the first siren
/** 🎭 what the PLAYED job (ci/bankjob: play.js) comes to, for the sim: how often she walks out with nobody the wiser (0 stars; three bags are
 *  seen by everybody), and how often it ends in the room with the money handed back. `calm` = the odds of a bust when nobody knew yet. */
export const INSIDE = { calm: { careful: { quiet: 0.2, classic: 0.12, loud: 0 }, careless: { quiet: 0.15, classic: 0.1, loud: 0 }, reckless: { quiet: 0, classic: 0, loud: 0 } }, gave: { careful: 0.06, careless: 0.05, reckless: 0.05 } };
/** One bag, two, three (play.js › PLAN_OF): what she carries out IS the plan. stars = what a careless one of that size starts with. */
export const PLANS = [
    { id: "quiet", emoji: "🤫", name: "THE QUIET ONE", stars: 2, mul: 0.75, blurb: "a silent alarm (it's Bubbe's hearing aid) · ★★ · you get ¾ of the money" },
    { id: "classic", emoji: "🏎️", name: "THE CLASSIC", stars: 3, mul: 1.0, blurb: "in, out, drive fast · ★★★ · you get all the money" },
    { id: "loud", emoji: "🚀", name: "THE LOUD ONE", stars: 4, mul: 1.28, nitro: true, blurb: "a full nitro tank + a LOT of cops · ★★★★ · you get ¼ more money" },
];

// ── tuning ────────────────────────────────────────────────────────────────
export const TUNE = {
    robbery: {
        first: [70, 120],    // s of driving before the first robbery can happen (Cruise / a town)
        every: [140, 220],   // s between robberies
        townR: [35, 170],    // m: a town's bank / shop has to be this far from her to stage one
        footR: [8, 30],      // …walking: the door has to be this close (she runs 7.6 m/s)
        footFumble: 4,       // s the robber fights his money bag in the doorway when she's on foot (her window)
        footMax: 2,          // (unused since ci/limits — the run cap is gone; footDay below thins the reward instead)
        footDay: 4,          // walking foils a REAL day at full reward (saved); past it each pays × thinOf — the block's hat is passed out
        footRunV: 3.8,       // m/s he lugs it to the car then (4.6 when she's driving: no tackle to be had)
        storeAhead: 720,     // m: the highway's mini-mart goes up this far ahead (before its chunk is built)
        trigger: 95,         // m from the store / bank when the robber bursts out
        rams: 3,             // rams to stop the getaway car (a PIT or boxing it in stops it at once)
        boxT: 1.4,           // s the getaway car sits stuck with her car right there = boxed in
        hwySpeed: 0.8,       // × her unboosted top speed (she can catch it; nitro makes it easy)
        townCruise: 12,      // m/s on the town's streets (it still stops at stop signs: it's Lakewood)
        maxT: 80,            // s before they get away
        lostR: 320,          // m: that far ahead of her and they're gone
    },
    snatch: {
        first: [80, 140], every: [150, 260],
        still: 2.4,          // s stopped (a stop sign, a jam, the rest-area lot, parked) before a moped creeps up
        warn: 1.7,           // s to react: HONK / drive off / (on foot) ✋ clutch the purse
        warnFoot: 2.4,       // …on foot (ci/thieves): the reaction row's window — a thumb's (the pickpocket's is the same)
        shomrim: 8,          // s after her 📞 until the Shomrim stop the moped at a light (every coin back, no bonus)
        capFrac: 0.12,       // never more than this share of the wallet…
        cap: 45,             // …and never more than this many coins
        minWallet: 15,       // a wallet this thin isn't worth his time
        speedCar: 15,        // m/s the moped flees at (her car is much faster)
        speedTown: 11,
        speedFoot: 6.6,      // on foot she runs 7.6 m/s — and the moped sputters
        catchCar: 3.4,       // m: clip him with the car
        catchFoot: 1.9,      // m: grab him on foot
        maxT: 40, lostR: 230,
    },
    theft: {
        away: [9, 14],       // s she's > far m from her parked car before a thief tries it
        far: 24,
        near: 90,            // …and no farther: "run back, quick!" came up miles away, on the coach
        warn: 3.4,           // s to get back within saveR
        saveR: 8,
        drive: 8.6,          // m/s when the car goes (he can't work the clutch: it lurches + stalls)
        stallEvery: [2.6, 3.8], stallFor: [0.9, 1.4],
        yankR: 4.4,          // m: ✋ YANK HIM OUT
        maxT: 45,            // s — then he ditches it on the shoulder
        chance: 0.5,         // per check (each away window)
        offRoad: 12,         // m off the road's line (a lot, a landside — the TKA lot is ~200 m off): he can't find the
        lotRoam: 5,          //   way out — lurches ± this many m in the space she left it (never through a wall) + ditches it there
        foundR: 6,           // m: after a ditch, the chip + beacon point at her car until she's this close
        // 🔒 the better the car, the harder it is to take (a perk of owning one; shown on the car's card). By its price
        // (garage SKIN_SHOP, the dealers' cars too): ≥ lock → he needs `lockWarn`× longer at the door; ≥ alarm → the
        // alarm whoops at the handle after `alarmAt` s and he bolts — an alarmed car is never driven off.
        guard: { lock: 900, alarm: 4000, lockWarn: 2, alarmAt: 1.6, label: { lock: "🔒 Good locks", alarm: "🚨 Car alarm" } },
    },
    tip: { after: 240, chance: 0.35, every: [180, 300] },   // the payphone tip (Cruise): s of driving / odds / s between tries
    gear: {
        netStars: 4,         // stun nets from this many ★ (3★ in a heist getaway)
        netEvery: [9, 14],   // s between nets
        netRange: [9, 36],   // m: a cruiser this far from her can fire
        netFlight: 0.8,      // s in the air (zig-zag to dodge)
        netHit: 2.6,         // m: lands this close = netted
        netHold: 3.0,        // s netted
        netTop: 0.5,         // × her top speed while netted
        spikeStars: 4, spikeEvery: [22, 30], spikeAhead: [70, 90],
        flat: 9,             // s on the rims (streets' flat tyres when it's there)
    },
};

// ── lines ─────────────────────────────────────────────────────────────────
export const PROPS = [
    { id: "Banana", name: "a BANANA", says: ["Nobody move! This banana is LOADED!", "Hands up! …it's a banana. But STILL."] },
    { id: "WaterPistol", name: "a WATER PISTOL", says: ["Freeze or you get SPLASHED!", "I'm not afraid to get you DAMP!"] },
    { id: "Baguette", name: "a BAGUETTE", says: ["Zis is a stick-up! …of bread!", "One step closer and you get CARBS!"] },
    { id: "Confetti", name: "a CONFETTI BLASTER", says: ["Nobody move or it's a PARTY!", "Stay back! This thing is FESTIVE!"] },
];
export const ROBBER_NAMES = ["Benny the Bagel", "Two-Ton Tony", "Sticky Shloimy", "Dougie Donuts", "Vinnie Vanilla", "Moe the Mumbler"];
export const STORE_NAMES = { bank: "the bank", pizza: "the pizza shop", bakery: "the bakery", hall: "the wedding hall", store: "the Kosher Quik-Mart" };

export const ROBBERY = {
    banner: (where, prop) => `<b>🚨 ROBBERY AT ${where.toUpperCase()}!</b><small>a guy in stripes with ${prop} · stop his car: bump into it, or block it in</small>`,
    footBanner: (where) => `<b>🚨 ROBBERY AT ${where.toUpperCase()}!</b><small>✋ TACKLE him before he reaches the car!</small>`,
    fumble: ["The bag's STUCK in the door!", "Why is money so HEAVY?!", "Hold on — I dropped a twenty…", "Nobody look! I'm having a moment!"],
    lulu: ["Oh, NO you don't!", "Not in MY town!", "Somebody stop him! …fine, ME.", "Is that a BANANA?!", "Hold my kugel."],
    foiled: ["*hands up* OK OK! It's {prop}, officer!", "I want my lawyer. And my mother.", "Curse you, pink convertible!", "This is the worst getaway of my career. It was my first."],
    cop: ["Nice driving, ma'am! We'll take it from here.", "Collar's ours. You're the hero of the day!", "Banana's evidence now. Thanks, Miss Bruck!"],
    copTackle: ["Nice tackle, ma'am! We'll take it from here.", "A flying tackle?! In THOSE shoes?!", "We'll take it from here. …Do you play football?"],
    escaped: "🚓 They got away… the cops have it from here.",
    hero: ["The whole block saw that. Ima's going to hear about it in nine minutes.", "Hero of the neighborhood! Somebody get this woman a kugel.", "Caught a crook. In heels. Before lunch."],
};
export const SNATCH = {
    rider: "ZIPPY",
    warn: "<b>🛵 A MOPED'S CREEPING UP!</b><small>{honk} HONK or drive off — he's after your coins</small>",
    warnFoot: "<b>🛵 A MOPED'S CREEPING UP!</b><small>{interact} clutch your purse!</small>",
    creep: ["Nice purse, lady…", "Don't mind me…", "Whatcha got there?"],
    dodged: ["Not today, Zippy!", "Hands OFF, moped boy!", "My Bubbe taught me that one."],
    grab: (n) => `<b>🛵 SNATCHED! −${n} 💰</b><small>chase him down — clip the moped to get it back</small>`,
    caught: ["OW! My moped! My dignity!", "OK OK, take it back!", "Worst. Snatch. Ever."],
    lulu: ["GIVE THAT BACK!", "That's my GAS money!", "Oh you did NOT."],
    lost: (n) => `<b>🛵 He got away with ${n} 💰</b><small>(a cheap lesson — Ima will say she told you so)</small>`,
    rowWarn: "🛵 A moped's creeping up!",
    rowFlee: n => `🛵 He took ${n} 💰!`,
    call: ["Shomrim! A moped just grabbed my coins!", "SHOMRIM! Teal moped! Going THAT way!"],
    dispatch: ["📞 \"Shomrim. A moped? We've got a guy at every light. Give us a minute.\"", "📞 \"Moped, got it. Moishe's on a bike. A FAST bike. A minute.\""],
    shomrimBack: n => `<b>🔦 The Shomrim stopped him at the light: +${n} 💰 back</b><small>every coin — "he was going 9 miles an hour"</small>`,
};
export const THEFT = {
    warn: "<b>🚨 SOMEONE'S AT YOUR CAR!</b><small>run back to it — quick!</small>",
    thief: ["Nice wheels… don't mind if I do.", "Ooh, pink. My color.", "Keys in it? Lucky me."],
    bolt: ["Yikes — she's BACK!", "I was just admiring it!"],
    gone: "<b>🚗 HE'S DRIVING OFF IN YOUR CAR!</b><small>run after it — it lurches, he can't work the clutch · ✋ YANK HIM OUT</small>",
    yank: ["OUT of my car!", "That's MY pink convertible!", "Bye-bye, bandit!"],
    thiefOut: ["OK! It stalls ANYWAY!", "Who drives a stick?!"],
    ditched: "<b>🚗 He ditched your car up the road</b><small>the radio was stuck on LULU FM — he couldn't take it. Walk on up, it's fine.</small>",
    ditchedLot: "<b>🚗 He gave up and left your car</b><small>he couldn't find the way out of the lot. Follow the arrow — it's fine.</small>",
    lost: "🚗 YOUR CAR",
    lotStall: ["Which way is OUT?!", "Where's REVERSE?!", "Why are there so many LINES?!"],
    alarm: "<b>🚨 WEE-OO! WEE-OO!</b><small>the car alarm scared him off — your car's fine</small>",
    alarmThief: ["AAAH! It SCREAMS!", "Nope. Nope nope nope.", "Who alarms a CAR?!"],
    alarmLulu: ["Ha! Best money I ever spent.", "That's what the alarm's FOR.", "Bye! Say hi to nobody!"],
};
export const JOB = {
    tip: { from: "SHMULIK (A PAYPHONE)", emoji: "☎️", color: "#66BB6A",
        lines: ["Psst. It's Shmulik. From a payphone. Don't ask which one.", "The banks off the next exit? The guard naps 2:15 to 2:45. Every day.",
            "Walk in with something FESTIVE, walk out with the bags. Let it ring and the tip's yours."] },
    caseLines: ["The guard naps from 2:15 to 2:45. It says so ON THE SIGN.", "The vault's on a timer. The timer's a kitchen timer.", "The silent alarm is Bubbe's old hearing aid. It whistles.", "Teller window three: 'BACK IN 5 MIN.' Since 2009."],
    planAsk: "📝 You've seen it all. Want to rob the bank, cartoon style? You don't have to. There will be sirens.",
    // how the banks are about her today — her own words, after the casing (job.js › bankHeat)
    calm: ["Nobody's thinking about bank robbers today. Except me.", "Sleepy guard, sleepy street. The getaway's clear both ways. I checked."],
    hot: ["There's a cop at every bank door since last time. One star more, easily. I should give it a few days.", "They doubled the guard. The second one is AWAKE. Better next week."],
    head: "*the alarm's still clearing its throat* GO!",
    nah: "😇 Nah — I'm a good girl",
    nahLine: ["Good. Ima would DIE.", "Just here for the lollipop. Honest."],
    onBanner: "<b>💰 THE JOB IS ON</b><small>get in a car and pull up out front of the bank</small>",
    // (ci/limits — SAY IT: a person says why, not a rule) the vault's real time lock, said by the bank's manager; the run's one job, said by Bubbe
    cooldown: m => `📱 Velvel: "The manager just set the vault's TIME LOCK after the last one — it won't open for anybody for ${m} min. Not even him."`,
    oneRun: "📱 Bubbe: \"ONE bank a run, Lulu! Every cop in the county is at a bank door right now. My heart can't take two. Lie low.\"",
    cut: [
        ["LULU", "This is a stick-up… of RUGELACH! Everybody stay calm and nobody touch the babka!"],
        ["TELLER", "Sweetie, the rugelach is for the CUSTOMERS. …fine, take the bags. Take a lollipop too."],
        ["GUARD", "*SNORT* …wha— is it 2:45? HEY! HEY! …I'm going back to sleep."],
        ["LULU", "*FOOMP* 🎉 Confetti everywhere! Thank you, have a nice day!"],
    ],
    go: "<b>🚨 GO GO GO!</b><small>lose the cops: break their line of sight, hide, take an exit, change your look</small>",
    paid: (n, stars) => `<b>😎 CLEAN GETAWAY! +${n} 💰</b><small>${stars}★ shaken · the warrant's on file now — lie low</small>`,
    busted: "<b>🚔 BUSTED WITH THE BAGS</b><small>the rugelach is evidence now</small>",
    claw: n => `⚖️ The bank wants its money back: −${n} 💰 (the heist on file + the court's fine)`,
    failed: "<b>💸 The job's off</b><small>the bags went back to the bank</small>",
    lulu: ["Is this what Bubbe meant by 'make a withdrawal'?", "Act natural. ACT NATURAL.", "I am SO grounded."],
};
export const BANK = {
    lakewood: { name: "First Minivan Bank of Lakewood", emoji: "🏦", tagline: "drive-thru · 9 lanes · still a line" },
    midwood: { name: "Kings County Savings & Bagel", emoji: "🥯", tagline: "since 1931 · free lollipop · fuhgeddaboudit" },
};
export const TELLER = ["Next! …you're the only one in line? We'll still take a while.", "Deposit, withdrawal, or are you here for the lollipops? Everyone's here for the lollipops.",
    "Your balance is… *squints* …a number. Have a nice day!", "We close at 3. We stop caring at 2:30.", "The pen's on a chain. Don't ask what happened to the last pen.",
    "Would you like to open a savings account? It comes with a toaster. The toaster's been on back-order since 1998."];
export const TELLER_BK = ["Next! What, you need an engraved invitation?", "Bagel with your deposit? We got sesame, everything, and 'don't ask'.", "Lollipop's free. The pen is NOT. Put it back, sweetheart.",
    "Your account's fine. Your PARKING outside is not my problem.", "We been on Avenue J since '31. Ask my mother, she opened the first account."];
export const GUARD = ["Zzz… *snort* …two more minutes, Ma…", "Zzz… no… the vault… is shaped like… a kugel…", "*snore* …I'm awake. I'm guarding. Zzz…", "Zzz… don't… touch… the lollipops…"];
export const LINE = ["I've been in this line since Chanukah.", "Is that teller ALIVE? Blink twice.", "I'm only here for the lollipop.", "My cousin says the guard naps. Not my business.", "Do NOT cut the line. I have a cane and I will USE it.", "I'm depositing a check from my grandson. It's for $5. I'm SO proud."];
export const FOUNDER = ["'OUR FOUNDER. He invented the line.'", "A portrait of the founder. His eyes follow the lollipops."];
export const LOLLY = ["A free lollipop! Raspberry. This bank gets it.", "Lollipop acquired. Best transaction all week.", "Another lollipop? The jar says ONE. The jar is judgemental."];
export const VAULT_OK = "🔒 The vault. It hums. It might be the guard.";
