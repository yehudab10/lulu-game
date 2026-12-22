// features/works/lines.js — what the people round a building site say. The man who runs her ride is Fink's nephew.
export const FINK = { key: "npcMan", name: "Mr. Fink", colors: { Shirt: "#6A1B9A", Pants: "#212121" } };
export const NEPHEW = { key: "npcMan", name: "Tzvi Fink", colors: { Shirt: "#00897B", Pants: "#263238" } };
export const FOLK = [{ key: "npcWoman", colors: { Top: "#AD1457", Skirt: "#263238" } }, { key: "npcKid", colors: { Top: "#FF7043", Pants: "#37474F" }, scale: 0.78 }, { key: "npcMan", colors: { Shirt: "#FFF3E0", Pants: "#3E2723" } }, { key: "npcKid", colors: { Top: "#29B6F6", Skirt: "#1A237E", Pants: "#1A237E" }, scale: 0.82 }];
/** Who stands outside a big one with a sign (the ones against carry the town's own words: bigidea/notice.js). */
export const PICKET = [{ key: "npcMan", colors: { Shirt: "#5D4037", Pants: "#263238" } }, { key: "npcWoman", colors: { Top: "#3949AB", Skirt: "#212121" } }, { key: "npcKid", colors: { Top: "#EC407A", Skirt: "#1A237E", Pants: "#1A237E" }, scale: 0.85, yes: "LET IT SPIN" }, { key: "npcMan", colors: { Shirt: "#ECEFF1", Pants: "#4E342E" } }, { key: "npcWoman", colors: { Top: "#00897B", Skirt: "#263238" }, yes: "I LIKE IT LOUD" }];
export const L = {
    hello: ["Fifty years I've been telling people: any day now. You want to make an honest man out of me?", "You see a hole in the boardwalk. I see a hole in the boardwalk with a LINE in front of it.", "I had plans for this lot. I spilled soup on them. You got plans?"],
    sold: ["Sold. I'll call my cousin with the digger. He's awake? He's awake.", "Beautiful. I'll take down the sign. I'm going to cry. No I'm not."],
    broke: ["It's a beautiful plan. The coins in your pocket, less beautiful. Make it smaller?", "For that much I can get you a very nice bench."],
    bye: ["Think about it. The hole's not going anywhere.", "Go, walk, look at the sea. It'll come to you."],
    site: ["It's a hole. But it's OUR hole.", "They're on their coffee. Before that they were on their other coffee.", "My cousin says it's going great. He said it from very far away."],
    rush: ["Overtime! You hear that, boys? Put down the cups!", "For that they'll even use both hands."],
    ribbon: ["You want to say a few words? Say them short, there's a line."],
    cut: ["MAZEL TOV! Who's first? Not me. I built it.", "It's open! Fifty years! Somebody tell my wife!"],
    lulu: ["I built that. ME.", "It's so LOUD. I love it.", "Somebody pinch me. Not you, the ride might."],
    nephew: ["Both hands in, one opinion each.", "Keep your hat on. We found four yesterday.", "My uncle says it's perfectly safe. He says it from the bench."],
    box: ["It's all there. I counted twice. The second time was better.", "People are paying for this! With money!"],
    empty: ["Nothing in the box yet. Give them a minute, they're still screaming."],
    stuck: ["It's not stuck. It's RESTING.", "Nobody panic! Lunch is on the way!", "We're not stuck, we're enjoying the view.", "Is it supposed to do this? …He's waving. That's good, no?"],
    lunch: ["Oh! There's a sandwich!", "Tuna or egg? They sent both!", "Honestly? Best table on the boardwalk.", "I asked for no pickle. There's a pickle."],
    go: ["AAAAAH!", "WHEEEE!", "OY OY OY!", "MY SHOE!", "I BUILT THIS! WHY DID I BUILD THIS?"],
    slow: ["Is it moving? I think that tree moved.", "A snail just waved. It was going the same way.", "I could get out, buy a knish and get back in.", "So peaceful. So, so peaceful. Are we there?"],
    off: ["Nobody got hurt! Write that down!", "Everybody out! Take your hats! Take ANY hat!", "You came back! They usually come back."],
    paint: ["Fresh paint! Don't touch. You touched.", "Like new. Better: new was worse."],
    down: ["Fifty years I waited. Eh. We'll build something else.", "Take a brick. A souvenir. Take two, less for me to carry."],
    shut: ["Shut today. The ride's resting too."],
};
/** The empty lots' signs: the first is coneypark's own (since 1974). */
export const SIGNS = [undefined, { name: "ALSO COMING SOON", tag: "ON A DIFFERENT DAY, SAYS MR. FINK", small: "(this sign is on loan)" }, { name: "FOUND ANOTHER ONE", tag: "IT WAS UNDER A TARP, SAYS MR. FINK", small: "(the tarp is for sale)" },
    { name: "SAND TO LET", tag: "THE SAND IS INCLUDED, SAYS MR. FINK", small: "(please bring back the sand)" }, { name: "A BEAUTIFUL SPOT", tag: "SEA VIEW. THE SEA DOESN'T KNOW YET", small: "(the sea was not asked)" },
    { name: "ALMOST DRY LAND", tag: "MEASURED TWICE, SAYS MR. FINK", small: "(once with a fish)" }, { name: "THE LAST ONE", tag: "THIS TIME HE MEANS IT, SAYS MR. FINK", small: "(he has said this before)" }];
/** What Mr. Fink writes her, and what her row in the phone says when something's up. */
export const NEWS = {
    fell: (n, c) => `They got their way, mameleh. ${n} is down. The old-timers clapped. Then they asked where the ride went. My cousin sold what was left: ${c} coins, all yours.`,
    reports: (n, c) => `Too many people complained about ${n}, so it had to come down. Not my idea. I got you ${c} coins for it. Give it a few days, then come see me.`,
    back: (n, w) => `I found you a place. ${n} is standing again, ${w}. Not a scratch. One scratch.`,
    foes: (who, z) => (z >= 4 ? ` ${who[0]} will fight you on it. For days.` : ""),
    away: "It's at a fair in New Jersey until a lot is free", over: "Its time on the lot is up. Somebody may want it.", rent: "The ground rent is due. Tzvi takes it.", warned: "It's coming down tomorrow. Too many people complained.",
};
/** At somebody else's ride, and when the lot or the phone says no. */
export const T = {
    theirs: ["It's hers, I only push the button.", "People come from all over. One came from Avenue U.", "You like it? Tell people. You don't like it? Tell people quieter."],
    yes: ["She'll plotz. I'll put it on the board.", "One for. I'm writing it down."], no: ["One against. My uncle's not going to like you.", "You and the old-timers. Bring a chair."], report: "I passed it on. If enough people say so, it comes down.",
    taken: ["Oy. Somebody signed for it one second ago. You keep your coins, I keep my chair. Come, I'll find you another one.", "Sold! Not to you. It happened while you were blinking. Your coins are still yours."],
    one: "You've got one standing already. One each. My uncle had two and look at him.", wait: "After last time? Give it a few days. Let them miss it.", off: "The phone's dead. Nobody signed, nobody paid. Try me again in a minute.", other: "Everybody's calling at once. Try me again in a minute.",
    rent: ["Two more weeks. I'm writing it on my hand.", "Paid! My uncle will stop looking at your ride like that."],
    tour: n => `Your ${n} is at a fair in New Jersey till a lot is free. They love it. The box still comes to you.`,
};
/** The town lots: the signs, the foreman, the opening. */
export const TOWN = {
    sign: [["EMPTY LOT", "GOT AN IDEA? ANY IDEA. PLEASE."], ["TO LET", "WAS GOING TO BE CONDOS. EVERYBODY SAID NO"], ["EMPTY LOT", "GOT AN IDEA? ANY IDEA. PLEASE."], ["TO LET", "WAS GOING TO BE CONDOS. EVERYBODY SAID NO"], ["22 METRES OF NOTHING", "THE LAST NOTHING ON BROADWAY"], ["PARKING · 90 AN HOUR", "OR BUILD SOMETHING. PLEASE BUILD SOMETHING"]],
    site: ["We found a pipe. Nobody knows whose.", "It's level. Mostly. The ground isn't.", "Three men are working. The other nine are watching. That's the union."],
    cut: ["MAZEL TOV! It's open! Wipe your feet!", "It's finished! And only one wall is a surprise!"], lulu: ["I said it out loud and now it's THERE.", "I did that. With a sentence."],
    yes: ["One for. I'm putting it on the fridge.", "She'll be so happy. She'll say she knew."], no: ["One against. Stand over there, with the others.", "Noted. I noted it hard."],
};
/** Who stands at the door, and what there is to do: use it (a few coins, a sink), and what she says after. */
export const KEEPER = { any: { key: "npcMan", colors: { Shirt: "#FBC02D", Pants: "#37474F" } }, grocery: { key: "npcWoman", colors: { Top: "#2E7D32", Skirt: "#263238" } }, park: { key: "npcMan", colors: { Shirt: "#558B2F", Pants: "#4E342E" } }, picklemuseum: { key: "npcWoman", colors: { Top: "#3E8E41", Skirt: "#212121" } } };
/** Whoever stands there looks like the name she goes by. */
export const keeperOf = what => KEEPER[what] || (/^(Shprintza|Raizel)$/.test((USE[what] || USE.any).who || "Shprintza") ? { key: "npcWoman", colors: { Top: "#F2A33A", Skirt: "#37474F" } } : KEEPER.any);
export const USE = {
    any: { who: "Shprintza", ask: "Have a look", did: ["Not bad. I'd walk past it again."], hello: ["You came to look? Look. Looking's free.", "It wasn't here on Monday. I was here on Monday."] },
    grocery: { who: "Shprintza", ask: "Buy a tomato", coins: 2, did: ["It's a very good tomato. It's a normal tomato."] }, pickleshop: { who: "Getzel", ask: "One pickle, please", coins: 2, did: ["CRUNCH. Whoever heard that, I'm sorry."] }, bakery: { who: "Getzel", ask: "A bagel", coins: 3, did: ["It's warm! It's three in the afternoon and it's WARM!"] },
    laundromat: { who: "Shprintza", ask: "Watch it spin", coins: 1, did: ["Round and round. My sock waved."] }, hathospital: { who: "Dr. Kapelush", ask: "Check my hat", coins: 3, did: ["He says it needs rest and a smaller head."] }, kugelcounter: { who: "Getzel", ask: "A corner piece", coins: 3, did: ["The CORNER. The crunchy CORNER."] },
    chess: { who: "Reb Zalman", ask: "Play a game", coins: 1, did: ["I lost to a man who was asleep."] }, gloves: { who: "Shprintza", ask: "Try the left one", coins: 2, did: ["It fits! Now I need the other one. Oh. Oh no."] }, umbrellas: { who: "Shprintza", ask: "Borrow an umbrella", coins: 1, did: ["Due back Thursday. If it rains Friday, I'm in trouble."] },
    park: { who: "Moishe", ask: "Sit down a minute", did: ["Ahhh. A tree. It's not doing anything. I love it."] }, playground: { who: "Moishe", ask: "Go down the slide", did: ["WHEEEE! Again! No. My skirt says no."] }, parkinglot: { who: "Moishe", ask: "Look for a spot", did: ["There's a spot! In BROOKLYN! Take a picture!"] }, statue: { who: "Moishe", ask: "Stand like her", did: ["Is my nose really like that? It's a strong nose."] },
    tower: { who: "Shprintza", ask: "Take the elevator", coins: 2, did: ["I can see my house! I can see INTO my house!"] }, bridge: { who: "Moishe", ask: "Walk to the end", did: ["It goes up, and then it stops. Like my uncle's stories."] }, picklemuseum: { who: "Raizel", ask: "See the art", coins: 3, did: ["There's a pickle in there from 1911. It looked at me."] }, seltzer: { who: "Moishe", ask: "Take a sip", did: ["It went up my nose. The whole fountain went up my nose."] },
    benches: { who: "Moishe", ask: "Try them all", did: ["Number nineteen. That's the one."] }, clock: { who: "Moishe", ask: "What time is it?", did: ["It says half past eleven. It says it to everybody."] }, pigeonhotel: { who: "Raizel", ask: "Ask for a room", coins: 1, did: ["They're full. Of pigeons."] }, slide: { who: "Moishe", ask: "Take the fast way down", coins: 2, did: ["AAAAH! …I left my stomach on the third floor!"] },
};
/** Behind the doors (room.js). */
export const ROOM = {
    poor: "It's a few coins, sheifele. For the lights.",
    tomatoes: { lulu: ["I only took the BOTTOM one!", "It was like that when I came in.", "Nobody saw. …Everybody saw."], keeper: ["Every day. Every single day.", "Four hours I built that. FOUR HOURS.", "The top one, mameleh. We take from the TOP."] },
    art: ["PICKLE, SMILING", "PICKLE IN A HAT", "PICKLE, AGAIN", "PICKLE AT SEA", "THE LAST PICKLE", "UNTITLED (PICKLE)"],
};
