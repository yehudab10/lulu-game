// features/estate/map.js — 📜 WHAT HAPPENS TO EVERYTHING ABOUT HER if the town thinks she's gone (roadmap 112, ci/latelulu; owner 2026-12-24: "A clean slate would also kind of have
// to affect a lot of areas of the game"). Pure data: every namespace of the 3D save (store("…")) and the shared 2D save, field by field, in four columns:
//
//   dies    it goes with the name:  trouble (warrants, files, charges) · debt · bad (feuds, a bad name) · name (standing, who knows her) · job
//   estate  it is property: listed by the lawyer, divided, auctioned. How the field holds it: "map" / "list:<id key>" / "list" (plain strings) / "one" (all "one" fields of a namespace are ONE thing)
//   hers    stays, always (rest: "hers", the default)                 world   isn't about her: a clock, a town's number, somebody else's (rest: "world")
//
// A NEW FEATURE THAT SAVES SOMETHING ABOUT HER: add one line here. No line = it stays (safe), and `estatemap` lists it as unanswered. `say` = the lawyer's or a neighbour's one line about it.
// `has` = the field that says there IS such a thing (0 counts as none, unless `zero`: her ship is number 0, 1 or 2).
// `when` = the field that says there is something to tell (feds: her file is opened).
// What comes back if she does (rules.js › BACK): trouble, debt and bad come back whole; a name comes back in part, by people; a job and what was sold don't.
const W = { rest: "world" }, H = { rest: "hers" };

export const MAP = {
    // ── the law's side ──
    cameras: { dies: { trouble: "tickets warrant" }, say: "Eleven speeding tickets. Closed. Congratulations." },
    courts: { dies: { trouble: "cases" }, say: "The case of the City against Lulu will not be heard." },
    dmv: { dies: { trouble: "recs susp warned forged" }, say: "Her points died with her. The photo they kept." },
    fedprison: { dies: { trouble: "term priors tip carpet", bad: "informed", name: "contacts fame" }, say: "Bunk 14 has a new name on it." },
    feds: { dies: { trouble: "*" }, when: "stage", say: "The board with the string is down. Somebody kept the string." },
    missing: { dies: { trouble: "q", bad: "sus talk" }, say: "Nobody on Avenue J suspects her any more. It's no fun without her." },
    finance: { dies: { trouble: "caught ban tickets heat ponzi", job: "fund" }, say: "The SEC sent a card." },
    guests: { dies: { trouble: "law" } },
    heist: { dies: { trouble: "onFile fileAt" }, say: "The sketch came down from the wall. It never looked like her." },
    iltrouble: { rest: "hers", say: "Israel hasn't heard. Israel has its own problems." },
    lawHeld: { dies: { trouble: "n keys" } }, lawWord: { dies: { bad: "kind end at said" } },
    manhattan: { dies: { trouble: "marks notices", name: "pass passUses" } },
    richcrime: { dies: { trouble: "svc sheet" }, say: "Nobody finishes her community service for her." },
    robbery: { dies: { trouble: "hot seenAt knows seized" } },
    underworld: { dies: { trouble: "heat", bad: "rivals", debt: "owed" } },
    tamper: { dies: { trouble: "calls" } }, adspend: { dies: { trouble: "heat" }, say: "The screen keeps showing her ad. It's paid until Tuesday." },
    memory: { dies: { trouble: "poster", bad: "grudges" }, say: "Her enemies feel a little silly now." },

    // ── money she owes, money she has ──
    bank: { dies: { debt: "book called repoAt" }, estate: { acct: "one" }, has: "acct.open", say: "The account is frozen. The teller cried, then asked for a form." },
    fuel: { dies: { debt: "iou tab" }, say: "Chaverim tore up the note." },
    gala: { dies: { debt: "owed" } }, impound: { dies: { debt: "slip" } }, trade: { dies: { debt: "owe", trouble: "heat heatAt" }, say: "Her suitcase is hers. What customs is owed died at the counter." },
    appschool: { dies: { debt: "loan" } }, shopsLift: { dies: { bad: "watch", debt: "owe" } },
    highlife: { dies: { trouble: "heat heatAt cases", debt: "owing behind repoDue tab stmt" }, estate: { stakes: "list" } },
    guys: { dies: { bad: "job" }, rest: "hers", say: "Her guys know. Guys always know." },
    keepsakes: H,   // (a few things of hers that stand about, for nobody but her)
    story: H,       // (Story Mode: a drawer of its own, on a page of its own. Nothing that happens to her in town reaches it)
    casino: { dies: { name: "tier invited" }, rest: "hers" }, lottery: H,

    // ── the estate ──
    realestate: { estate: { owned: "map" }, dies: { debt: "bills mortgage" }, follows: "rent decor days", say: "The homes. People already asked about the kitchen." },
    apartments: H,          // (the one that was given to her is a home like the others and goes with them, above. This only remembers that it was given)
    landlady: { follows: "homes", of: "realestate", say: "The tenants got a new landlord. He fixed the pipe. They hate him." },
    yacht: { estate: { own: "one", name: "one", paid: "one", nights: "one", trips: "one", repairs: "one", dents: "one", crewGone: "one", towed: "one", since: "one" }, has: "own", zero: true, say: "The ship." },
    chopper: { estate: { mine: "one", gilt: "one" }, has: "mine", dies: { debt: "owing", bad: "noise petition feld" }, say: "The helicopter. Nobody in the family can fly it. Two want it." },
    power: { estate: { jet: "one" }, has: "jet.owned", dies: { name: "spent mayor captain ribbon rung", bad: "scandal" }, say: "The mayor said a few warm words and gave her table away." },
    jewels: { estate: { own: "map" }, say: "The jewels. This is where the family stopped being polite." },
    gallery: { estate: { own: "list:u" }, say: "The pictures. One cousin called them \"the frames\"." },
    stocks: { estate: { h: "map" }, say: "The shares." },
    playershops: { estate: { shops: "map" }, say: "Her shop. There's a new sign, spelled wrong." },
    bigshot: { estate: { shops: "map" }, dies: { job: "crew", debt: "owed", bad: "grudge ex" }, say: "The man whose job nobody remembers was let go. He's still there." },
    route: { estate: { machines: "list:id", loose: "list" }, say: "The vending machines. They still owe a woman a seltzer." },
    wrecks: { estate: { mine: "map" }, say: "A house that's falling down. Nobody fought over it." },
    evil: { estate: { runs: "map" }, dies: { bad: "name kinds", job: "task" }, say: "\"Businesses\", the lawyer read, and took off his glasses." },
    ipo: { rest: "hers", say: "The company is on the exchange, so it belongs to whoever is awake. The shareholders voted not to notice." },          // (real players hold it: the relay's ledger, not hers to divide)
    works: { estate: { lots: "map" }, dies: { name: "pow" }, say: "What she built stands. Whose it is, that's another matter." },
    bigidea: { estate: { runs: "list:id" }, rest: "world", say: "Her ideas. Somebody already had them." },
    campus: { dies: { trouble: "lab" }, say: "The lab on campus changed the lock back. It was the good lock." },

    // ── who she is in town ──
    careers: { dies: { job: "roles shift past civic", bad: "conv" }, say: "Her desk is taken. He moved the plant." },
    corporate: { dies: { trouble: "heat takes caught", job: "job stub" }, say: "HR filled out her exit interview for her." },
    bigjobs: { dies: { job: "next offer job wait" } }, partners: H, secretary: { dies: { job: "mine meet", debt: "owed", bad: "cold" }, say: "Her secretary found a boss who answers." },
    scandal: { dies: { bad: "mine fx" }, say: "Nobody says a bad word any more. It's eerie." },
    react: { dies: { bad: "cold liar rival argued", debt: "owe", name: "rel" }, say: "You remind me of somebody." },
    regulars: { dies: { name: "n who ask asked" }, say: "Her regulars ask for \"the other one\" now." },
    homes: { dies: { name: "fam" }, say: "On every porch they knew her best." },
    connect: { dies: { name: "known offer", bad: "refuse" } }, cityhall: { dies: { name: "metMayor ribbons" }, say: "City Hall shut on the wrong day by mistake." },
    hotel: { dies: { name: "comps stay" }, say: "Lou took her stool. He says she'd want that." }, ruckus: { dies: { bad: "mem" } },
    vanish: { dies: { job: "offer", trouble: "trouble" }, rest: "hers", say: "A man with a collar waited at a corner. Then he heard, and took his hat off, and went home and TALKED to his partner." },          // (who she's sent away and a job she's in the middle of: hers, it waits)
    insure: { dies: { job: "pol claims", bad: "file", trouble: "fake" }, say: "Every policy she had ended at noon. The one ON her began." },
    weave: { dies: { name: "looks boss", trouble: "name addr ask", bad: "cold", debt: "owes" }, estate: { book: "one" }, has: "book", say: "Her profile is still up. It has more visitors than when she wrote in it." },
    hungry: { rest: "hers", say: "An invitation came for her anyway. Cream paper. It knew the new address." }, drlulu: H, bossnap: H,
    kugel: { rest: "hers", say: "The kugel place has a new customer, a gentleman with a mustache. He ordered what she always orders. The man who hums didn't ask." },
    pickup: H, oneinch: { dies: { bad: "wise" }, rest: "hers", say: "The man with the moving furniture sleeps better. He doesn't know why. The lamp does." }, hands: H,
    timessqTips: { dies: { bad: "grudge" } }, buzz: { dies: { trouble: "dui" } }, crime: { dies: { trouble: "mem" } },

    // ── hers always: her room at Ima's, what she wears, her phone, her pets, what she learned, what she saw (each with nothing to divide) ──
    clothes: { rest: "hers", say: "Ima has the clothes. Ima isn't giving anybody the clothes." },
    decor: { rest: "hers", say: "Her room at Ima's. Ima shut the door and has the key." },
    houseitems: H, computer: H, phonestore: H, phone: H, apps: H, pets: H, farm: H, moveout: H, bunker: { rest: "hers", say: "Nobody mentioned a bunker. That is the point of a bunker." }, forever: H, bunkerList: H,
    onpaper: { rest: "hers", say: "A flat in Tel Aviv, on paper. Nobody could find the building to divide it." }, roadster: H, purposeCase: H, purposeImported: H, purposeSem: H, sem: H, misrad: H, abroad: H,
    journey: H, arcade: H, lanes: H, hustle: H, moves: H, play: H, openworld: H, friends: H, accounts: H, secrets: H, safes: H, interiors: H, world: H, rides: H, meta: H, metaHw: H,
    ilshops: { rest: "hers", say: "The falafel man in Tel Aviv is still expecting her." }, ilfalafel: H, ilbeach: H, ilhotel: H, deadsea: H, rental: H, km101: H, telaviv: H, tlvFire: H, jlmdo: H, kotel: H, shul: H, shabbos: H, yeshiva: H,
    coney: H, coneypark: H, space: { rest: "hers", when: "after.n", say: "Three tablecloths in a field, washed and ironed. Getzel says he's holding them for somebody." }, comedy: H, cinema: H, broadway: H, dinner: H, foot: H, parking: H, parkingFriends: H, heistPub: W, bankjob: H, storefrontsBack: H, hotelGates: H, airport: H, airport3: H, coach: H,
    community: H, family: H, purposeGifts: H, purposeKitchen: H, purposeAsks: H, purposeSimcha: H, perks: H, goodfor: H, carcare: H, cars: H, seasons: H, exits: H, sherut: H, dealers: H, shops3: { rest: "hers", say: "A punch card with nine holes. Nobody took it. They should have." },
    timessq: H, timessqPhoto: H, timessqStands: H, timessqPretzel: H, useit: H, useitHoop: H, useitPlay: H, ball: H, handball: H, piano: H, pingpong: H, chess: H, railway: H, nudnik: H, computerRaid: H, cameos: H, dinaCookie: H, outwork: H, onegame: H, together: H, late: H,
    // ── the world's, the game's: clocks, settings, what was read ──
    arrivals: W, atmos: W, cameosInsurance: W, animals: W, blocktalk: W, broadwayKnown: W, earn: W, gone: W, heistFoot: W, heistSnatch: W, home: W, househours: W, market: W, netping: W, onegameBus: W, pins: W, shops: W, shopsChop: W,
    soldiers: W, subway: W, townsaid: W, worldHome: W, dualsense: W, life: W, whatsnew: W, minimap: W,
};

/** The shared 2D save: only what isn't simply hers (coins in her pocket, hair, items, stickers, badges, bests, settings: hers). */
export const MAP2 = {
    estate: { ownedSkins: "list" }, never: { ownedSkins: ["pink"] }, dies: { trouble: "wanted lockup convictions offenses" },
    say: "The cars. The old pink one nobody wanted, so it's still hers. Ima's minivan is Ima's.",
};
