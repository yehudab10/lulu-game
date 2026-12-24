// features/connect/leads.js — 👂 WORD OF MOUTH, as data (ci/polish-connect): how a player finds out what there is to do. Nobody
// reads her a list: somebody she says hi to (or who serves her) mentions a place she has never been to, and the place goes on
// her Map. The engine is talk.js.
//
// A LEAD: { id, name (as the Map says it), hint (one short line under it), pin (a place id, or { town: id }),
//   done(c) → she's done it: nobody mentions it · when(c) → not yet / not here otherwise · tier: 1 anybody · 2 she has some
//   money · 3 she's doing well · 4 she's rich (talk.js › tierNow) — the lowest tier first, so a new player hears about supper before stocks;
//   from tier 3 on every second one is the dearest instead (three million coins and everybody sent her to the arcade)
//   hours: [from, to] — a place that shuts: nobody sends her to a dark door (none = it never closes)
//   say: { kind: [lines] , any: [lines] } (tales.js › KINDS) }
// `c` = connect's C (stat · visits · coins) + c.been(place) (talk.js remembers the far places) + c.own("yacht" | "koppel").

const L = (id, tier, name, hint, pin, done, any, more = {}) => Object.assign({ id, tier, name, hint, pin, done, say: Object.assign({ any }, more.say || {}) }, more.when ? { when: more.when } : {}, more.hours ? { hours: more.hours } : {});

export const LEADS = [
    // ── tier 1: her own neighbourhood, for nothing or a few coins ──
    L("shift", 1, "Help wanted", "a shift pays by the hour", { midwood: "midwood:bakery", lakewood: "lakewood:pizza" }, c => c.stat("earnShifts") > 0,
        ["You look like you could use a job. Half the stores on the avenue have a HELP WANTED sign. Walk in!", "My niece worked one shift at the bakery and came home with money AND a cake."],
        { say: { food: ["I'm short a pair of hands today. See the sign by the door? That's not decoration."], ima: ["If you need money, the bakery needs hands. I'm not hinting. That's not a hint."] } }),
    L("lanes", 1, "East Midwood Lanes", "bowling, and Sheldon has opinions", "midwood:lanes", c => c.stat("lanesGames") > 0 || c.visits("lanes") > 0,
        ["You've never bowled at Sheldon's? The shoes are older than you are. Go!", "If you bowl a 200 at the Lanes they put you on the wall. My husband is on the wall. For something else."]),
    L("arcade", 1, "Dovid & Bubbe's arcade", "tickets, prizes, and Bubbe at the counter", "midwood:arcade", c => c.stat("arcadeTickets") > 0 || c.visits("arcade") > 0,
        ["The arcade on the avenue has a claw machine with my ring in it. Long story. Go win something."], { hours: [10, 23] }),
    L("dent", 1, "The Dent", "the old movie theater on Avenue L", "midwood:dent", c => c.visits("dent") > 0 || c.stat("moviesSeen") > 0,
        ["Go to the movies! The Dent, on Avenue L. The N fell off the sign, so now it's 'Now show ng.' We love it.", "They're looking for extras at the Dent, I hear. For the MOVIES. You have a face."]),
    L("kukker", 1, "KUKKER, at City Hall", "the public computer: look somebody up, read the back pages", { midwood: "midwood:cityhall", lakewood: "lakewood:cityhall" }, c => c.stat("kukkerLooks") > 0 || c.stat("adsAnswered") > 0,
        ["You're not on EVERYBODY? Everybody's on EVERYBODY! There's a computer at City Hall. Look up my neighbor. Tell me if she's home.", "Read the Back Pages. On the computer. A man is looking for a girl in pink. About a CHAIR."],
        { say: { ima: ["Mrs. Glick is on the computer. She looks at people. You have one on your desk, look at HER."] }, hours: [9, 17] }),
    L("chopper", 2, "Hoch Air", "a helicopter to the next town, and a pilot who won't look", { midwood: "midwood:chopper", lakewood: "lakewood:chopper" }, c => c.stat("chopperTrips") > 0,
        ["There's a man on East 34th with a helicopter on his roof. He's afraid of heights. He'll take you to Lakewood. I don't ask questions.", "You want to see your own roof from the top? Captain Hoch, East 34th Street. Hold on to your shoes."]),
    L("almost", 4, "The Almost Tower", "a hole on Bograshov in Tel Aviv: flats for sale, on paper", "tlv:almost", c => c.stat("onpaperBuys") > 0,
        ["In Tel Aviv there's a man who sells apartments that aren't there. Kobi. Very nice poster. Knock on everything.", "My cousin bought a flat on paper on Bograshov. He visits it. It's a hole. He brings it coffee."]),
    L("deadsea", 3, "The Dead Sea", "a sherut goes all the way down: the water holds you up", "sherut:jerusalem", c => c.been("deadsea") || c.stat("dsFloats") > 0,
        ["You're ever in Israel, take the sherut down to the Dead Sea. You lie on it. ON it. Don't put your face in.", "My back hasn't been the same since I floated in Ein Kvetch. It was better there. I should go back."]),
    L("coney", 1, "Coney Island", "the Q goes there: a coaster, a wheel, seagulls", "midwood:coneyQ", c => c.been("coney"),
        ["You take the Q the other way, you're at Coney Island. A coaster made of WOOD. Hold your hot dog.", "The seagulls at Coney took my sandwich in 1987. I go back every year. I'm waiting for him."],
        { say: { ima: ["Take the train to Coney, get some air. Don't go on the Krechtzer. I know you'll go on the Krechtzer."] } }),
    L("market", 1, "Glatt Mahal", "the supermarket: samples, and a cart with a mind of its own", { midwood: "midwood:market", lakewood: "lakewood:market" }, c => c.visits("marketStore") > 0,
        ["The new supermarket, Glatt Mahal? They give out SAMPLES. I haven't cooked since Tuesday."]),
    L("pets", 1, "Kvetch & Fetch", "the pet store: somebody small wants to come home with you", "petstore:midwood", c => c.stat("petsAdopted") > 0 || c.visits("petstore") > 0,
        ["There's a parrot at the pet store who insults people in three languages. It's the best show in town.", "You live alone in that room? Get a cat. A cat listens. A cat doesn't CARE, but it listens."], { hours: [9, 20] }),
    L("coach", 1, "The Mazel Trails coach", "to the other town, and you can sleep on the way", { midwood: "midwood:coach", lakewood: "lakewood:coach" }, c => c.stat("coachRides") > 0,
        ["You don't have to drive between towns! There's a coach. The man sleeps. Not the driver. The man next to you."]),
    L("farm", 1, "Kugel Acres", "goats, eggs, and a goose with a grudge", "hw:farm", c => c.stat("farmVisits") > 0,
        ["Off the highway there's a farm. The goats will eat your sleeve. My kids still talk about it. So does my sleeve."],
        { say: { food: ["My eggs come from the farm off the highway, Kugel Acres. You could pick your own. You could bring ME some."] } }),
    L("misrad", 1, "Window 4", "City Hall on Yaffo Street: there are no numbers, ask who's last", { jerusalem: "jlm:misrad" }, c => c.stat("misradPapers") > 0 || c.stat("misradForged") > 0,
        ["You've never been to Window 4? Go, just to see it. Everybody has a story about Window 4. Mine is still going on.", "There's a man with a chair outside City Hall. The chair has a permit. Ask him. Bring time."], { when: c => c.been("israel"), hours: [8, 20] }),
    L("greenhouse", 1, "The Greenhouse", "at Kumquat Park: Mrs. Kern teaches you to make an app", "hw:campus", c => c.stat("metKern") > 0,
        ["Make your OWN app! Mrs. Kern, the greenhouse at Kumquat Park. She taught my husband. My HUSBAND.", "My neighbor's boy made an app. A lady in a greenhouse taught him, off the highway. It knows when the kugel's done."], { hours: [7, 20] }),
    L("tunkel", 1, "Tunkel's Hot Kugel", "on Kings Highway: people go in, and the bicycles stay outside", "midwood:tunkels", c => c.stat("kugelAte") > 0 || c.visits("kugel") > 0,
        ["You know Tunkel's, on Kings Highway? Best kugel in Midwood, I'm told. By people who went in. I haven't been able to ask how it ended.", "My cousin went for a kugel on Kings Highway in the spring. His bicycle's still there. It's a nice bicycle."],
        { say: { food: ["There's a kugel place on Kings Highway. I'm not jealous. I'm just asking why nobody ever comes back to tell me it's better."], ima: ["Don't eat at that Tunkel's. I'm not saying why. Mrs. Zilberquit has a NOTEBOOK."] }, hours: [11, 20] }),
    L("grubman", 2, "Mr. Grubman's house", "nothing in it has moved in forty years, and he's proud of it", "midwood:grubman", c => c.stat("oneinchHeard") > 0 || c.stat("oneinchBought") > 0,
        ["You know Grubman, the landlord? His tenants have no heat. HIS chair hasn't moved since 1984. He told me. He told me TWICE.", "There's a woman in a blanket who stands in front of Grubman's house because it's the only warm thing he owns. Go say hello."], { hours: [8, 19] }),
    L("wreck", 2, "A house. Mostly", "it's falling down, and the people on the lawn would like you to have it", { midwood: "midwood:wreck", lakewood: "lakewood:wreck" }, c => c.stat("wrecksBought") > 0,
        ["There's a house coming down by itself. They're on the lawn, selling. For that price I'd buy it for the doorknobs.", "You're good with your hands? The house with the crooked sign. You can see the kitchen from the street. You shouldn't."],
        { say: { money: ["We don't write loans for that house. You wouldn't need one. That's how bad it is."], ima: ["The family with the leaning house is selling. For NOTHING. For a little more than nothing. I'm just talking."] }, when: c => !!(c.wreck && c.wreck()) }),
    L("gesheft", 2, "Mr. Gesheft", "he stands by an empty shop, and he has ideas", "midwood:gesheft", c => c.stat("evilOpened") > 0,
        ["There's a man in a tall hat by the empty shop. He sold my nephew an idea. My nephew has a lawyer now.", "You need money? There's Mr. Gesheft, by the closed store. Don't go. …He's there all day."],
        { say: { bar: ["Fellow in a top hat was in here selling keys. Terrible ideas. Every one of them made money. For a while."], ima: ["If a man in a tall hat says \"psst\" to you, you keep walking. You hear me? You KEEP walking."] } }),
    L("gym", 1, "Pincus's Gym", "a ring, a rope, and Pincus yelling", "midwood:ruckusgym", c => c.stat("ringWins") > 0 || c.visits("ruckusgym") > 0,
        ["Somebody bothering you? Go see Pincus at the gym. He's seventy-nine. He's NEVER been bothered."]),
    L("cityhall", 1, "City Hall", "passports, permits, and windows for everything", { midwood: "midwood:cityhall", lakewood: "lakewood:cityhall" }, c => c.stat("cityhallVisits") > 0,
        ["You need a paper? Any paper? City Hall. Bring a book. Bring two books and a sandwich."]),
    L("bank", 1, "The bank", "an account, a card, and a pen on a chain", { midwood: "midwood:bank", lakewood: "lakewood:bank" }, c => c.stat("bankOpened") > 0 || c.visits("bank") > 0, ["You carry it all in your POCKET? Open an account! They give you a pen. You can't take the pen."]),
    L("gala", 2, "Mrs. Tischler, who plans", "she does evenings about people, and she's short one person", "gala:planner", c => c.stat("galas") > 0, ["There's a woman by the Ballroom's kitchen with a clipboard. She asked me if I'd like to be honored. I said, for WHAT?"], { say: { money: ["You have that kind of money and nobody's given an evening about you? Avenue M. A clipboard. She'll find you."], gems: ["*sighs* And where will you WEAR it? To the bakery? There's a woman on Avenue M with a clipboard. She makes evenings."], bar: ["You want to see rich people behave? Avenue M, the lady with the clipboard. Then you'll see them not."] } }),
    L("hungry", 2, "Mr. Swain, with a silver dome", "he thinks everybody looks hungry", "hungry:swain", c => c.stat("hungryEvenings") > 0, ["There's a man in tails outside the pizza place. He said I look hungry. I was HOLDING a pizza."], { say: { food: ["The man with the dome? Outside? He's never bought a slice. He just looks at people who can't."], money: ["If a man with a silver dome says you look hungry, say you ate."] } }),
    L("ballroom", 1, "The Avenue M Ballroom", "one afternoon a week there's a family simcha", "family:hall", c => c.stat("purposeSimchas") > 0, ["There's a simcha at the Ballroom this week. Dress up! In that they'll hand you a tray."], { when: c => c.local() === "midwood" || c.town === "midwood" }),
    // ── tier 2: some money in her pocket ──
    L("manhattan", 2, "Manhattan", "over the bridge on the Q", "midwood:manhattanQ", c => c.been("manhattan"),
        ["You've never been to the CITY? It's on the Q! Forty minutes, and nobody there says good morning.", "Take the Q to Manhattan once in your life. Look up. Then hold your bag."]),
    L("schmaltz", 2, "The Schmaltz", "a real theater by Times Square-ish; the cheap seats are a lotto", "midwood:manhattanQ", c => c.stat("showsSeen") > 0,
        ["Get a ticket to the Schmaltz! There's a lotto for the cheap seats. I sat behind a pole. The pole was very good.", "At the theater in the city they pull people up from the AUDIENCE. My cousin was a lamp."], { when: c => c.been("manhattan") || c.coins() > 300 }),
    L("comedy", 2, "The Potato Cellar", "a basement with a microphone, and anybody can go up", "midwood:manhattanQ", c => c.stat("openMic") > 0 || c.visits("potatoCellar") > 0,
        ["You're funny! There's a basement in the city with a microphone. Anybody can go up. ANYBODY. That's the problem with it."], { when: c => c.been("manhattan") }),
    L("dealer", 2, "Uncle Refael's", "a new car, and he lets you drive it first", { midwood: "midwood:dealer", lakewood: "lakewood:dealer" }, c => c.stat("skinsBought") > 0 || c.stat("shopsTestDrives") > 0,
        ["Refael lets you drive the car BEFORE you buy it. He closes his eyes. But he lets you."]),
    L("dudi", 2, "Cousin Dudi", "in the Kollege's hall, by the radiator, applying again", "midwood:college", c => c.stat("metDudi") > 0,
        ["Isn't that your cousin, by the radiator at the Kollege? He told me about his coat for twenty minutes."], { say: { ima: ["Your cousin Dudi is at the Kollege, applying. AGAIN. Go help him, Lulu. You he listens to."] } }),
    L("mailboxes", 3, "Mailboxes", "Avenue M: keys cut, nothing else", "richcrime:feifer", c => c.stat("feiferVisits") > 0,
        ["There's a man on Avenue M with four hundred mailboxes and no mail. He whispers. I bought a key. To what? I don't know."]),
    L("college", 2, "Brooklyn Kollege", "a degree, and better jobs after it", "midwood:college", c => c.stat("kollegeEnrolled") > 0,
        ["Go to school! Kollege is right on the avenue. My son went. Now he's unemployed with a DIPLOMA."], { say: { ima: ["The Kollege is on Avenue J. I drove past it twice this week. Slowly. With the brochure."] } }),
    L("office", 2, "Gold Star ABA", "an office job with a ladder to climb", "midwood:corp_aba", c => c.stat("careersHired") > 0, ["They're hiring at Gold Star, on the avenue. You start with the coffee, and one day you ARE the coffee."]),
    L("hotel", 2, "The TKA Hotel", "a room by the runway, and a pool", "jfk:hotel", c => c.stat("hotelVisits") > 0, ["There's a hotel at the airport where you swim and watch the planes. I went for one night. I live there now. In my mind."]),
    L("kumquat", 2, "Kumquat Park", "where the phones come from", "hw:campus", c => c.stat("campusVisits") > 0, ["You know the phone people have a whole PARK? Off the highway. Everybody's happy there. It's unsettling."], { hours: [7, 20] }),
    L("israel", 2, "A flight to Israel", "a passport from City Hall first, then JFK", "hw:jfk", c => c.been("israel") || c.stat("abroadStamps") > 0,
        ["You have an aunt in Jerusalem and you're standing HERE? Get a passport! City Hall, then the airport.", "My daughter's in Israel for the year. She says the falafel ruined her. In a good way."],
        { say: { ima: ["Ruchie asks when you're coming to Jerusalem. Every Friday. I say 'soon.' I've been saying 'soon' since you were nine."] } }),
    L("clothes", 2, "New clothes", "people do look", { midwood: "midwood:clothes", lakewood: "lakewood:clothes" }, c => c.stat("clothesBought") > 0 || c.visits("clothesShop") > 0, ["Darling. The dress shop. I say it with love. The dress shop."]),
    // ── tier 3: she's doing well: what money is for ──
    L("house", 3, "A house of her own", "the realtor has a board in the window", { midwood: "midwood:realty", lakewood: "lakewood:realty" }, c => !!c.local(),
        ["With your money, still at your mother's? Go see the realtor. He'll say 'cozy.' Cozy means small."], { say: { money: ["Have you thought about a house? I have. I've thought about you having a house. With us."] } }),
    L("ownShop", 3, "A shop of her own", "an empty front on the avenue, with your name over it", "midwood:realty", c => c.stat("shopsOpened") > 0, ["You see that empty store? That could be YOURS. With a sign! You could yell at people from inside!"]),
    L("route", 3, "Vending machines", "a man behind Glatt Mahal is selling his route", { midwood: "midwood:market", lakewood: "lakewood:market" }, c => c.stat("routeMachines") > 0, ["There's a man by the supermarket's loading dock selling vending machines. He says he's getting out. He's been getting out for years."]),
    L("gelt", 3, "Gelt Street", "stocks, a bell, and people running", "hw:manhattan", c => c.visits("wallstExchange") > 0, ["You have money in the BANK? Doing what, sleeping? Go to Gelt Street. There, your money can have a heart attack."],
        { say: { bar: ["A guy in here lost everything on Gelt Street and made it back by Thursday. He bought a round Wednesday. That was the mistake."] } }),
    L("bunker", 3, "Lower Lakewood", "a man in sunglasses sells holes in the ground", "lakewood:bunker", c => c.been("bunker"),
        ["There's a man on Route 9 selling BUNKERS. He says IT is coming. I said, what's coming? He said, exactly.", "My neighbor bought a hole in Lakewood. With a bathroom. One. For the whole family. They're not speaking. It echoes."]),
    L("forever", 3, "Forever-ish", "a clinic with a waterfall in the lobby", "midwood:foreverish", c => c.visits("foreverish") > 0 || c.visits("evenlonger") > 0,
        ["There's a place on the avenue with a WATERFALL in the lobby. They stop you from getting older. I went in fifty-two. I came out wet.", "Two clinics on one avenue, for living forever. One says forever. One says longer. I said, longer than WHAT?"]),
    L("nu", 3, "NU., the art gallery", "a potato in a window, on Broadway in the city", "midwood:manhattanQ", c => c.stat("artBought") > 0 || c.visits("nuGallery") > 0,
        ["Nothing on your WALLS? There's a gallery on Broadway, in the city. With a potato in the window. My sister cried."], { say: { money: ["Art. It's where people put money when they're tired of having it. Broadway. Don't sit on the bench."], gems: ["You, I dressed. What hangs on your WALL? Nothing? There's a man on Broadway. He charges for nothing too."] }, hours: [10, 20] }),
    L("mazelati", 3, "Mazelati of Monsey", "cars that cost what a house costs", "hw:mazelati", c => c.been("mazelati"), ["You've outgrown that car. There's a man, Sal, in Monsey. Count your fingers after you shake his hand."]),
    L("dreidel", 2, "Dreidel", "the computer store on Kings Hwy, and a man who shouts", "dreidel", c => c.visits("dreidelStore") > 0,
        ["The papered-up store on Kings Highway opened! Computers! The man shouts the prices. He's never used one.", "You want a computer you can put in a bag? Getzel, on Kings Highway. He'll show you how it closes. That's what he knows."], { hours: [10, 20] }),
    L("karatnik", 3, "Karatnik, the jeweler", "diamonds and sighs, on Gelt Street in the city", "midwood:manhattanQ", c => c.visits("jewelsShop") > 0,
        ["You have money and a bare NECK? Karatnik, on Gelt Street. He sighs at everybody. He sighed at me and I bought earrings."],
        { say: { art: ["Your walls are dressed. You're not. Karatnik, on Gelt Street. Say Nu sent you. He'll sigh. He sighs at me too."], bar: ["You want to look like money, there's a jeweler on Gelt Street. Two doors. You go in one at a time. Even your purse waits."],
            ima: ["Mr. Karatnik on Gelt Street fixed my mother's clasp. Go LOOK. Looking is free. He'll sigh, but it's free."] }, hours: [9, 20] }),
    L("koppel", 3, "Koppel's People", "by the bank, with a folding sign: he has people for people", "bigshot:midwood", c => c.own("koppel"),
        ["You carry your own BAGS? By the bank there's a Mr. Koppel. He rents people. One of them just laughs. I need that one."],
        { say: { gems: ["You're going to walk home alone in that? Go see Koppel, by the bank. He has a big one. The big one is afraid of birds."], money: ["Outside, by my door, there's a man renting bodyguards. I asked him to move. The bodyguard asked me to move."] } }),
    L("yacht", 4, "Mr. Knotkin's yachts", "by the pier at Coney Island: too big, and he agrees", "midwood:coneyQ", c => c.own("yacht"),
        ["There's a man on the pier at Coney who sells yachts from a folding table. My brother-in-law bought a rope from him."],
        { say: { money: ["A Mr. Knotkin sells yachts at Coney Island. I'm not telling you to go. I'm telling you I've seen your balance."], gems: ["A thing like that wants a deck and a wind. There's a man at Coney Island with ships. Hold on to your ears."],
            art: ["At Coney Island a man sells ships that block the ocean. It's the best work I've seen this year. He doesn't know."] } }),
    L("idea", 3, "The big idea", "in your phone, under My stuff", null, c => c.been("idea"), ["Somebody should DO something around here. You have a phone. You have ideas. Write one down and see who yells."],
        { say: { hall: ["People come in here with ideas. Big ones. There's a place in your phone for that. PLEASE use it, not me."] } }),
];

/** Ima, up from the table: "You ate? Good. Now …!" Only places a girl can walk into on any weekday without a passport or a fortune. */
export const SEND = {
    lanes: "go bowling, Sheldon's mother asks about you", coney: "take the train to Coney and get some air, you're pale", dent: "see a movie at the Dent, like a person",
    market: "look in at Glatt Mahal, they give out samples", arcade: "go win your sister something at the arcade", pets: "go pet something at the pet store, it lowers the blood pressure",
};
export const leadById = id => LEADS.find(l => l.id === id) || null;
export const pinOf = (l, town) => (!l.pin ? "" : typeof l.pin === "string" ? l.pin : l.pin[town] || l.pin.midwood || "");

/** What this person tells her about: the lowest tier she hasn't finished, the one told longest ago (or never) first.
 *  o { kind, c, tier, told: { id: { at, n } }, now, again (ms before one is mentioned twice), here (the place id she's in) } */
export function pickLead(o) {
    const L_ = [];
    LEADS.forEach((l, i) => {
        if (l.tier > o.tier) return;
        let ok = true;
        try { ok = !l.done(o.c) && (!l.when || !!l.when(o.c)); } catch (e) { ok = false; }
        const t = o.told[l.id];
        if (o.hour != null && l.hours && (o.hour < l.hours[0] || o.hour >= l.hours[1] - 0.5)) return;
        if (!ok || (t && o.now - t.at < o.again) || (o.here && pinOf(l, o.town) === o.here)) return;
        const own = l.say[o.kind], pool = own || l.say.any, n = t ? t.n : 0;
        L_.push({ lead: l, text: pool[n % pool.length], n, own: !!own, i });
    });
    const up = o.tier >= 3 && Object.keys(o.told).length % 2 === 0 ? -1 : 1;
    L_.sort((a, b) => a.n - b.n || (b.own - a.own) || (a.lead.tier - b.lead.tier) * up || a.i - b.i);
    return L_[0] || null;
}
