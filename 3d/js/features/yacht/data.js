// features/yacht/data.js — 🛥️ THE YACHT THAT'S TOO BIG (roadmap 95): every number and every word. Pure data (Node reads it: tests3d/yachtrules).
import { restWord } from "../seasons/restword.js";
/** THE SWITCH (`?yacht=0` turns it off for a page; tests: `&enable=…yacht`). */
export const SWITCH = { on: true };

/** Where it lies, in Coney Island's own metres: the stern's middle. The bow points down the beach (+x), +z is the open sea. */
export const BERTH = { x: -48, z: 172 };
/** …and the neighbor's, by the size of hers: his bow always sticks out past it, from wherever you look. */
export const NEIGHBOR_AT = [{ x: -18, z: 218 }, { x: 0, z: 232 }, { x: -44, z: 250 }];
export const KNOTKIN_AT = { x: -56.5, z: 122 };

/** What each ship costs, and what it eats (a played week of 7 nights, on Mr. Zeitlin's statement). */
export const PRICE = [240000, 620000, 1500000];
export const KEEP = { dock: [2100, 4900, 10500], crew: [1750, 3150, 5250], fuel: [180, 320, 560] };       // (fuel: a trip)
export const SELL = 0.6, TRADE = 0.7, FORCED = 0.45;          // (what Mr. Knotkin gives back · toward a longer one · the harbor's auction)
export const TRIAL = 150;                                     // (out and back on the one that's for sale: the fuel)
export const TOW_FEE = 6000;
export const DUCK = 4;

export const WHO = {
    knotkin: { name: "Mr. Knotkin", key: "npcMan", emoji: "🛥️", color: "#1E5A8A", colors: { Top: "#1E5A8A", Bottom: "#ECEFF1", Hair: "#BDBDBD" } },
    captain: { name: "Captain Fishbein", key: "npcMan", emoji: "🧭", color: "#0D47A1", colors: { Top: "#FFFFFF", Bottom: "#16233B", Hair: "#9E9E9E" } },
    motty: { name: "Motty", key: "npcMan", emoji: "🧺", color: "#00838F", colors: { Top: "#80DEEA", Bottom: "#ECEFF1", Hair: "#3E2723" } },
    shifra: { name: "Shifra", key: "npcWoman", emoji: "🥂", color: "#6A1B9A", colors: { Top: "#6A1B9A", Bottom: "#1A237E", Hair: "#4E342E" } },
};
export const SIGN = { shop: ["KNOTKIN YACHTS", "previously owned by people who learned"], price: ["LOOKING IS FREE", "everything after looking is not"], gang: ["MIND THE OCEAN", "it's on both sides"], towed: ["TOWED", "by the harbor · bring money"] };
/** Her ship's name after a "the" of ours ("The Wet Mistake" was "the The Wet Mistake"). */
export const bare = s => String(s || "").replace(/^the /i, "");
export const NAMES = ["Gefilte Ship", "Oy Vessel", "Knot My Problem", "Sea Kugel", "The Wet Mistake", "Unsinkable-ish", "Vey Too Big", "Pier Pressure"];

const n = x => Math.round(x).toLocaleString("en-US");
export const L = {
    // ── Mr. Knotkin, at his folding table ──
    hello: ["You see that thing? The thing in front of the ocean? It's available.",
        "Knotkin. Yachts. Also I had a canoe, but somebody canoed it.",
        "People say, Knotkin, it's too big. I say, compared to WHAT? The ocean is right there. It's tiny."],
    helloAgain: ["Back again. The ship says hello. That noise is the ship.", "It's still here. It can't fit anywhere else."],
    helloOwner: s => [`The owner of the ${bare(s)}! How's the hole in the water? The one you put money in?`, `Two best days in a person's life, they say. The day you buy it, and the day you come back to this table.`],
    rows: { buy: p => `Buy it · ${n(p)} coins`, trial: p => `Take it out for an hour · ${n(p)} coins of fuel`, look: "Walk me through it", duck: p => `Do you have anything smaller? · ${p} coins`, longer: "Do you have a longer one?", sell: p => `Take it back · you give me ${n(p)} coins`, sea: "Take it out", no: "Not now" },
    price: ["He writes a number on a napkin. He runs out of napkin. He takes a second napkin."],
    broke: p => [`${n(p)}. I see. That's a face I know. Take a business card. It's waterproof, like me.`, `You're short. It happens. The ship isn't short. That's the whole problem with it.`],
    look: ["Up the plank. Don't touch the brass, don't feed the captain. He came with the ship. We tried to sell them separately."],
    duck: ["The duck! Finest thing I sell. No crew, no dock, no fuel. I'll put her in the pool for you. She'll barely fit."],
    duckMine: "One duck to a customer. Two ducks is a fleet.",
    trial: ["The captain has the wheel warmed up. Scratches are extra. The ocean's scratches are free."],
    sure: p => `${n(p)} coins. My lawyer makes me ask it twice. Are you sure?`,
    sureRows: ["Yes. I need it.", "What am I doing"],
    phew: ["Smart. Between us? Smart. Don't tell the ship."],
    name: "What do you call it?", namePlaceholder: "Or paint your own",
    sold: s => [`The ${bare(s)}. Mazel tov. I'm not crying. It's salt air. Very expensive salt air.`],
    sellAsk: p => `I'll take it back for ${n(p)}. The rest, you spent on memories.`,
    sellRows: ["Take it. TAKE it.", "I'll keep it"],
    soldBack: ["Look at your shoulders! They came down a whole foot. Everybody who sells looks ten years younger.", "And look: the ocean's still there. You forgot, no?"],
    get shabbos() { return restWord("The table is folded. A note under a shell: BACK AFTER SHABBOS. THE SHIP ISN'T GOING ANYWHERE. THAT'S THE PROBLEM."); },
    // ── aboard ──
    first: ["It's so BIG. Why is it so big? …I love it.", "Where does it END?"],
    captain: ["Captain Fishbein. Forty years at sea. I don't like water. I like BOATS. People mix them up.",
        "The pool? Nine and a half feet. The anchor is sixteen. We put the anchor in the brochure.",
        "Rule one: nobody runs on deck. Rule two: nobody says the word 'cruise'. Rule three I forgot, it was about soup.",
        "They ask me, Captain, what does it do? It floats. Floating is a full-time job.",
        "A man on the boardwalk called me a building. I took it as a compliment.",
        "I get seasick, sure. That's how I know we're moving.",
        "You see that man in the tiny sailboat? Never worries. Never waves. I can't stand him.",
        "Starboard is right, port is left, and the kitchen is wherever Shifra says it is."],
    landed: ["You came by AIR? We have a PLANK.", "There was a lawn chair there. It was my lawn chair.", "Forty years, nothing ever landed on me but gulls. The gulls were quieter.",
        "Your hat's in the pool. MY hat's in the pool. Whose hat is that?"],
    captainSale: ["I come with the ship. I'm on page two, under 'fixtures'.", "Nobody's bought it yet. I've been captain of a parking space for three years."],
    motty: ["Towel? They're warm. I sit on them.", "I folded one into a swan. It looks like a chicken. The chicken I'm also working on.", "Forty towels. One pool. You couldn't get forty towels IN the pool. I tried on Tuesday."],
    shifra: ["Seltzer? We have flat, almost flat, and Tuesday.", "The kitchen's downstairs, the dining room's upstairs. Whoever drew this never carried soup."],
    shifraRows: ["A plate of something", "Just looking"], plate: ["Kugel squares. I cut them small so the ship looks bigger."], plateTab: "The yacht's kitchen",
    pool: { sit: "PUT YOUR FEET IN THE POOL", say: ["I'm in. This is me being in. My knees are dry.", "If I sit, the water goes out. ALL the water.", "It's a foot bath with a ladder."] },
    door: "🚪 GO INSIDE", doorShut: "The crew locked it. With the towels in it.",
    helm: { mine: "TAKE THE WHEEL", sale: p => `TAKE IT OUT · ${n(p)} COINS OF FUEL`, noCrew: "Nobody to untie it. I looked. I don't know what's tied.", shabbos: "It doesn't go anywhere today. Neither do I. It's nice." },
    anchor: ["THAT's the anchor? It's bigger than the pool!", "If they drop that, France moves."],
    // ── the boardwalk has opinions ──
    view: ["Where's the ocean? There was an ocean here.", "Sixty years I sit on this bench. For THIS? A wall with windows?", "It's a yacht. It's a yacht? I thought they built an apartment house.", "Ask it to move over. A little. To Portugal.",
        "My husband says there's a sunset behind it. I'll take his word.", "The gulls had a meeting about it.", "In the brochure it says 'ocean view'. It doesn't say WHOSE."],
    viewSale: ["Somebody will buy it. Somebody always buys it.", "Three years it's for sale. My son-in-law was shorter on the market."],
    viewHers: ["That's HER. With the hair. That's her boat. Look at her walking around like she didn't do it.", "Excuse me, is that yours? Could you turn it sideways? The thin way?", "Young lady! You parked in front of the OCEAN!", "She's very nice, I hear. It's only the boat we can't stand."],
    hersSay: ["…It looked smaller at night.", "I'm so sorry. I'll think small thoughts at it.", "It has a pool!", "You're all invited! …Not all at once."],
    // ── THE BILLS ──
    bill: { dock: k => `The yacht · the dock (${k} night${k === 1 ? "" : "s"})`, crew: "The yacht · Captain Fishbein and the crew", fuel: k => `The yacht · fuel (${k} trip${k === 1 ? "" : "s"})`, repairs: "The yacht · paint, pier, pride", card: "The yacht" },
    from: { captain: "Captain Fishbein", harbor: "The Harbor" },
    behind1: "The harbor sent a man about the dock. He was polite. He measured the ship. I didn't like how he measured.",
    crewGone: "With respect, we're not paid, so we went. Motty took the towels. All forty. He says they're his by now. I took the steering wheel's little cover. The ship is still tied. Probably.",
    crewBack: "We're back aboard. Motty brought the towels. Thirty-one of them. Don't ask about the other nine.",
    towed: "HARBOR NOTICE. Your vessel was in the way of the ocean and behind on the dock. We have towed it. It took four tugs and a man named Sid. Settle with your accountant and it comes home.",
    towedSay: ["It's… gone. I can see the WHOLE ocean. That's bad. That's very bad.", "Four tugs and a man named Sid."],
    back: "HARBOR NOTICE. Paid. We put it back. The beach asked us not to.",
    auction: b => `HARBOR NOTICE. The vessel was sold at auction to cover the dock. ${b > 0 ? `${n(b)} coins were left over, and they're yours.` : "Nothing was left over. The auctioneer kept the hat."} The buyer asked where the ocean was.`,
};

/** Inside. */
export const ROOM_SAY = {
    first: "There's an INSIDE. Of course there's an inside. Why wouldn't there be an inside.",
    back: ["Everything's bolted down. Even the bowl.", "The floor moves. I'm standing still and I'm going somewhere.", "It smells like lemons and invoices."],
    sea: ["Water. Water. Water. A gull. Water.", "Nothing out there until Portugal. And him, in the little sailboat.", "If I squint I can see where the money went."],
    land: ["I can see everybody. Everybody can see me. Nobody can see the ocean.", "The whole boardwalk is looking right at me. Hi! …They're not waving. Not like that.", "The wheel, the coaster, forty people with their arms crossed."],
    landSale: ["You can see all of Coney Island from here. It's looking back.", "From here it's a beautiful view. From there, I'm told, less."],
    port: ["A fish. He looked in first.", "It's half water, half sky. It can't make up its mind. Me neither.", "Somebody wrote WASH ME. On the OUTSIDE. How?"],
    pics: ["It's crooked. No. The ship is crooked. The picture's fine.", "It came with the ship. It wants you to know that.", "Painted from life. You can tell. Everybody's angry."],
};

/** At sea. */
export const SEA_SAY = {
    cast: ["Untie it! No, the OTHER rope. That's Motty's laundry.", "Clear the pier! Clear the beach! Clear Brooklyn!", "Easy out. Easy. She turns like a rumor: slowly, and then everybody's hurt."],
    lulu: { start: ["I'm DRIVING it. I'm driving a BUILDING.", "Which one's the brake? …Captain? Which one's the brake?"], gate: ["Through the middle! Did you SEE that?", "Threaded it!", "Like parking on 13th Avenue!"], view: ["Everybody on the wheel is looking at us. Hi, everybody on the wheel!", "It turns! Eventually! It TURNS!"] },
    gate: ["Between the buoys. That's what they're for. Beautiful.", "I had my eyes closed. Did we make it?", "Forty years, I never went BETWEEN them. I didn't know you could."],
    missed: ["The buoy was the other way. All the way the other way.", "We'll say we meant it. That's most of sailing."],
    halfway: "That's Manhattan. We don't dock there. They want a deposit on the ocean.",
    lady: "There's the green lady. She's been holding that ice cream since 1886.",
    edge: ["Past here is Portugal. We don't have the soup for Portugal. Turning.", "That's as far as the fuel goes and still likes us."],
    hit: {
        pier: ["That was the PIER. The pier was there first!", "We moved the pier. It's a better pier now. Shorter."],
        light: ["That's a LIGHTHOUSE. It's the one thing out here with a LIGHT on it."],
        rocks: ["Rocks! They're free, but the paint isn't."], beach: ["That's sand. We're on sand. We're a very expensive sandcastle."],
        neighbor: ["That's HIS ship! He'll be delighted. He's been waiting for a conversation."], any: ["That sound was a number."],
    },
    free: "Sid pulled us off with the tug. He didn't say anything. He took a picture.",
    fisher: ["HEY! I had a BITE!", "There goes the pier. There goes my chair.", "Watch where you're going! You've got a CAPTAIN!"],
    horn: ["That's every car alarm in Brooklyn. Listen. You can hear Ocean Parkway.", "Beautiful. My mother in Borough Park just called to say she heard it.", "Again? Go on. They're already awake."],
    hornLulu: ["Oh no. Oh NO. …Can I do it again?", "That was ME!", "Sorry, Brooklyn!"],
    beach: ["TURN IT OFF!", "My alarm! That's MY alarm!", "The BABY was SLEEPING! The whole BLOCK was sleeping!"],
    calm: ["Morning.", "Nice wall.", "No hurry.", "You've got a lot of windows to wash.", "I had one of those.", "Big, isn't it. The water."],
    calmLulu: ["He didn't even spill his TEA.", "How is he in FRONT of us again?", "Are you okay?! …He's okay. He's more okay than me."],
    calmCaptain: "Him again. Doesn't look up. Doesn't look DOWN. What's he so happy about?",
    home: ["I'll park it. It's not parking. It's apologizing, slowly.", "Sit, sit. The last hundred feet is my job. It's in the contract, under 'screaming'."],
    done: { clean: ["Not one scratch. I don't know what to do with my face.", "Nobody screamed. I'll write to my mother."], some: n => `A scratch. ${n === 1 ? "One" : n} of them. In the business we call that 'character', and the paint shop calls it a boat payment.`, lots: ["We hit most of it. What we didn't hit, waved.", "The good news is, the anchor is fine."] },
    bill: n => `The paint comes to ${n.toLocaleString("en-US")}. It goes on the bill.`,
    how: { touch: "Stick: steer · up is faster · drag to look", pad: "Left stick: steer, up is faster · {honk} horn · {camera} view · {back} take her in", keys: "Arrows: steer, up is faster · H: horn · C: view · Backspace: take her in" },
};
/** 🚢 The neighbor, who has a longer one (his name is Yiddish for exactly that). */
export const NB = {
    name: "Mr. Langer", emoji: "🔭", color: "#22314A", ship: ["LANGER", "LANGER STILL", "LANGER THAN THAT"], more: 9, broom: 40,
    who: { key: "npcMan", colors: { Top: "#22314A", Bottom: "#F3EEE2", Hair: "#5D4037" } },
    arrive: ["A letter, in very expensive paper: \"I see you've bought a boat. How nice. I've anchored next to you. Nine feet longer. You can't miss me. Warmly, Langer.\"",
        "\"I see you've gone up a size. Good for you. So did I. Nine feet. It's always nine feet. Warmly, Langer.\"", "\"There isn't a longer one, Knotkin tells me. He's right. So I nailed a flagpole on the front. Nine feet. Warmly, Langer.\""],
    label: "🔭 SHOUT TO MR. LANGER",
    calls: ["AHOY! NICE LITTLE BOAT!", "I'M NOT LOOKING! I'M ENJOYING THE VIEW! YOU'RE IN IT!", "IS THAT A POOL OR DID SOMEBODY SPILL?", "I CAN SEE YOUR LUNCH! IT LOOKS GOOD!", "NINE FEET! IT'S NOTHING! IT'S JUST NINE FEET!"],
    hello: [["AHOY, NEIGHBOR! Lovely little thing. Is it the TENDER? Where's the big one?", "You're wondering how long mine is. You weren't? You are now."],
        ["Oh, you got a LONGER one! I noticed. I noticed from Tuesday. Then I went to see Knotkin.", "Two hundred windows! I counted. I have two hundred and nine."], ["That's the longest there is? It is not. Look at the front of mine. It's a flagpole. LEGALLY it's a ship.", "I don't sleep much. I lie there and I think: nine feet."]],
    rows: { how: "How long IS yours?", why: "Why do you keep looking over?", wave: "Wave. Nicely.", broom: n => `Nail a broom on MY bow · ${n} coins`, tea: "Come over. There's kugel.", no: "Go back to my pool" },
    how: ["Nine feet longer. I had it measured. I had YOURS measured. The man was very discreet. He wore a wetsuit.", "Longer. My whole life, longer. It's on the mailbox."],
    why: ["I'm NOT looking over. …You had soup yesterday. Six people. They were laughing about something. What was it?", "It's quiet here. A hundred and ten rooms. You know how many people are on it? Me. And a man who polishes. He goes home at five."],
    wave: ["He waves back with both arms. He keeps waving. He's still waving.", "He waves. He checks if anybody else saw him get waved at."],
    broomSay: ["Captain Fishbein nails it on himself. You're a foot longer. Across the water, something is being unscrewed from a wall.", "Two brooms, end to end. It's a very clean ship.", "A third broom. A gull lands on it. It comes off. The gull keeps it."],
    broomBack: ["I SAW THAT! I HAVE A MOP!", "TWO BROOMS! I HAVE A CURTAIN ROD!", "…This is stupid, isn't it. I had a very good curtain rod."],
    tea: ["He's over in four minutes. He brought a cake. He brought his own chair, in case.", "It's nice. It's SMALL, but it's nice. Who are all these people? They're the CREW? You KNOW them?",
        "Everybody thinks I want the longest one. I wanted somebody to come and look at it.", "You see that fellow in the little sailboat? He waved to me once, in March. I think about it.", "Is there more of the kugel. …Can I hold the towel."],
    gone: "\"I sold it. All nine feet. The day I sold it I slept until noon. If you look past your anchor you'll see me. I'm the second sailboat. You can't miss me. Actually, you can. It's WONDERFUL. Langer.\"",
    out: ["AHOY! It's me! Look how SMALL!", "My whole boat fits in your pool! I measured!", "He's teaching me not to wave. I'm terrible at it."],
    sold: "\"You SOLD it? Now what am I supposed to be longer than? I've had the flagpole put in storage. Langer.\"",
    longer: "There's one behind the curtain. I don't show it to people. I'm showing it to you.", longest: "There isn't a longer one. I looked. There's only a longer dock bill.",
    longerRow: p => `Trade up · ${p.toLocaleString("en-US")} coins`, broke: "For the one behind the curtain you need more than that. I'll close the curtain.",
};
/** 🍲 The family comes for dinner. */
export const FAM = {
    label: "🍲 HAVE THE FAMILY OVER", tab: "The yacht · dinner for the family", cost: 90, again: "They just got off the Q home. Ima's still telling the train about it.",
    who: { ima: ["Ima", "imaPerson", "👩"], abba: ["Abba", "lawAbba", "👨"], dina: ["Dina", "dinaPerson", "👧"] },
    seats: { ima: 1, abba: 2, dina: 6 },
    beats: [["", "They come over the plank one at a time. Ima has a cooler. Abba has a cooler. Dina has a life jacket, on top of a life jacket."],
        ["ima", "It's very nice. It's very BIG. Who dusts it?"], ["dina", "There's a pool! It's MY size! Why is it my size?"], ["abba", "What does it get to the gallon? …Don't tell me. I'm eating."],
        ["?", "Ima opens the cooler. It's an entire dinner. You have a kitchen with two people in it.", ["Ima, there's a COOK.", "I'm starving. Give."]],
        ["ima0", "I'm sure she's lovely. I brought her a plate too. She looks thin."], ["ima1", "THAT'S my girl. Sit. Everybody hold your soup, it's going to the left."],
        ["abba", "In my day we had a boat. It was a door. We were very happy with it."], ["dina", "Are we moving? Is it supposed to do that? Is it doing it on PURPOSE?"],
        ["?", "Everybody looks at you. The lamp swings. \"So,\" says Ima. \"Is this… for us? Or is it for him, with the binoculars?\"", ["It's for us.", "…A little for him."]],
        ["ima2", "Then it's exactly the right size. Eat."], ["ima3", "I know. I saw. When you were four you had the tallest block tower on the street. You also looked over the fence. Eat."],
        ["", "Dina is asleep in two life jackets. Abba is polishing something that was already polished. Ima wraps the leftovers. There are more leftovers than there was dinner."]],
    after: ["That was… nice. The ship's only the right size when they're on it.", "She left eleven containers. They're labeled. By DAY."],
};
/** 😬 What comes of it. */
export const TR = {
    raya: { name: "Mrs. Glazer", key: "npcWoman", emoji: "📝", color: "#C62828", colors: { Top: "#C62828", Bottom: "#263238", Hair: "#BDBDBD" }, at: { x: -27, z: 80.6 }, label: "📝 THE LADY WITH THE CLIPBOARD" },
    pet: { steps: [18, 60, 140], bench: 600, trip: 250, tripTab: "The yacht · an hour at sea for the whole petition", dirt: "a yacht in front of the ocean", head: n => `WHO TOOK THE OCEAN? ${n} SIGN, ONE FLOATS`,
        hello: [n => `Sign here. "GIVE US BACK THE OCEAN." ${n} ${+n === 1 ? "name" : "names"}. It's about that boat, whoever's it is. …Why are you looking at me like that?`, n => `${n} ${+n === 1 ? "signature" : "signatures"}! Two of them are seagulls. We let them. They're affected.`],
        rows: { sign: "Sign it", benches: n => `Buy the boardwalk taller benches · ${n} coins`, trip: "Invite everybody on it out to sea", no: "It's a very nice boat, though" },
        signed: "Thank you, sweetheart. …Lulu. L-U… YOU'RE the boat!", benches: "Four-foot legs! We can see right over it! My feet haven't touched the ground since lunch. The petition is resolved.",
        tripSay: ["The WHOLE petition? On the BOAT?", "Two hundred people, forty towels, one pool. Mrs. Glazer blew the horn herself. Twice.", "It's a lovely ocean, from in front of it. I'm tearing this up. …I'm keeping the clipboard."],
        no: ["Nice! I'm sure it's nice! I'm sure there's a beautiful view from it! Of US!", "My late husband had a kite. A KITE. He never once parked it in front of anybody."],
        over: "The ocean is back. I looked at it for an hour. It's bigger than I remembered. We're putting the clipboard away. — Mrs. Glazer" },
    stow: { name: "Heshy", key: "npcMan", emoji: "🛟", color: "#EF6C00", colors: { Top: "#F9A825", Bottom: "#5D4037", Hair: "#8D6E63" }, label: "🛟 WHO'S THAT?!", labelCrew: "🛟 TALK TO HESHY",
        hello: ["Shh. I live here. Since Tuesday.", "I came to look at the pool. It took one minute. Then I found the couch behind the couch. Did you know there's a room with only pillows? You didn't, right?"], ask: "You have forty-one rooms. I counted, at night. I'm using a corner of one.",
        rows: ["Can you fold towels?", "Off. The plank is that way.", "Let me think about it"], hired: "Can I fold TOWELS? Motty can teach me the swan. I'll sleep standing up, so it's not living here. It's a night shift.",
        out: "Fair. Fair! It was a beautiful Tuesday. I left you a list of the lightbulbs that are out.", stay: "Take your time. I'm not going anywhere. That's the whole idea.", crew: ["I made a swan! It looks like a towel.", "Motty says I'm a natural. Motty says it slowly, but he says it.", "There's a room on the third floor that's just a hallway with a door at both ends. I dust it."] },
    thief: { name: "The man in the rowboat", label: "⚓ HEY! THAT'S MY ANCHOR!", row: "Row, Shimmy, ROW! …Why aren't we moving?", lulu: "Is that… is that my ANCHOR?!", cost: 900, ask: "Two men, one rowboat, and your anchor. The rowboat is three inches out of the water. Now two.",
        rows: ["Blow the horn", "Wait", "Throw them a life ring"], horn: "AAAH! TAKE IT! TAKE THE ANCHOR! It's not even ANCHORED to anything!", wait: "You wait. One inch. No inches. They keep rowing, very politely, all the way to the bottom of three feet of water, and walk home.",
        help: "You're a mensch. We'll bring it back. We'll bring it back WASHED. Shimmy, say thank you to the lady." },
    launch: { name: "Sergeant Wasser", key: "npcWoman", emoji: "🚨", color: "#1565C0", colors: { Top: "#0D47A1", Bottom: "#0D1B3E", Hair: "#212121" }, fine: [220, 520, 1100],
        hello: ["Harbor Unit. Do you know how many stairs that is? I'm a BOAT cop. I don't do stairs."], charge: n => `I have a pier, a horn and nine hundred car alarms on this pad. It comes to ${n.toLocaleString("en-US")}.`,
        rows: { pay: n => `Pay it · ${n.toLocaleString("en-US")} coins`, talk: "It's my first ship!", tour: "Would you like to see the pool?" }, paid: "Thank you. Keep it slow by the beach. Two miles an hour. You can WALK that. Walk it.",
        talked: "Your first. …My first was a kayak. I hit a wedding. Go on. Don't make me climb this again.", notTalked: n => `That's what the man with the last one said. ${n.toLocaleString("en-US")}. The extra is for the stairs.`,
        tour: ["…I have two minutes.", "That's the POOL? The ANCHOR'S bigger than the — oh, that's wonderful. Is somebody warming those towels?", "I didn't see anything. There's no box on this form for 'delighted'."], tourAgain: "I've seen the pool. It's still small. Sign here." },
};
