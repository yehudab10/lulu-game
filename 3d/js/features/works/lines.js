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
    seized: (n, c) => `The town took ${n}, mameleh. No permit, too many red papers. They say the mayor was going to cut the ribbon, and he couldn't find it. I sold them the metal back: ${c} coins, all yours.`,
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
    sign: [["EMPTY LOT", "GOT AN IDEA? ANY IDEA. PLEASE."], ["TO LET", "WAS GOING TO BE CONDOS. EVERYBODY SAID NO"], ["EMPTY LOT", "GOT AN IDEA? ANY IDEA. PLEASE."], ["TO LET", "WAS GOING TO BE CONDOS. EVERYBODY SAID NO"], ["SEVENTY FEET OF NOTHING", "THE LAST NOTHING ON BROADWAY"], ["PARKING · 90 AN HOUR", "OR BUILD SOMETHING. PLEASE BUILD SOMETHING"]],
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

/** 📋 Inspector Pinchas and his red paper (papers.js). Bigidea's inspector (people.js), in the flesh. */
export const PINCHAS = { key: "town_agent", name: "Inspector Pinchas", colors: { Tie: "#C62828" } };
export const PAPER = {
    sheet: ["STOP", "BY ORDER OF THIS PAPER", "(it's a very red paper)"], frame: ["ALLOWED", "SOMEBODY'S GRANDFATHER STARTED IT", "so there's nothing we can do"],
    hello: ["No permit. No stamp. No PEN, even. I looked in the hole for a permit. It's a hole.", "I've been measuring since seven. It's bigger than nothing, and nothing is what you filed.", "Before you say anything: I also like it. That's not a form."],
    act: { plans: "Show him the plans", ride: "Take him for a ride", pay: "Hand him an envelope", permit: "Fine, do the papers", lean: "Stand very close to him", night: "Tell the crew: after dark" },
    did: {
        talk: [["Is that a NAPKIN? …It's a very complete napkin. Carry on.", "You drew the emergency exit. With a little man. I'm a sucker for the little man."], ["This is upside down. Both ways.", "I see a drawing of a pickle. I don't see a permit."]],
        ride: [["AGAIN! …I mean. Everything seems to be in order.", "Eleven years I've been inspecting rides. Nobody EVER asked me to sit down in one."], ["I was sick in a professional capacity. The paper stays.", "My clipboard's still up there. My clipboard has your file on it."]],
        pay: [["What envelope? I see no envelope. It's in my pocket, so I can't see it.", "My wife's been asking for a lamp. What a coincidence. Good day."], ["Is this… for ME? In FRONT of people? It goes in the file.", "I counted it. It's not enough to not have counted it."]],
        lean: [["You're standing on my shoe. All right. ALL right. I was never here.", "That's a very large cousin. I remember now, I had a lunch."], ["I have a whistle, you know. I've been waiting to use the whistle.", "I'm from Avenue X. You think THIS is close?"]],
        late: [["Under P, for permit! In triplicate! I'm going to frame the third one."], ["The stamp's dry. Come back when it's wet."]],
        night: [["Good night. I'm going home. I hear NOTHING, and I'd like it to stay that way.", "It's getting dark. I can't write in the dark. What a pity. Good night."], ["I live across the street. I had the WINDOW open.", "Hammering! At NIGHT! I came in my slippers. I wrote it in my slippers."]],
    },
    mutter: ["Four feet over. Four feet and a pigeon.", "Under B, for BIG. Under H, for HOLE.", "The paper stays till somebody talks to me. Nobody talks to me.", "I'm not enjoying this. It's very well built. That's what hurts."],
    theirs: ["It's between me and her. And the paper.", "You know her? Tell her: a form. ONE form. I'd cry."], wait: ["I'm still writing. Come back when I've turned the page.", "We'll talk. I have to find the other red paper first."],
    locked: ["There's a red paper on my ribbon. He'd have to see me about it. Or I him.", "I can't cut it, it's evidence."], gate: "THERE'S A RED PAPER ON IT",
};
/** 🪑 The Boardwalk Association (power.js): one vote each. want = what gets it. */
export const OLD = [
    { id: "gittel", name: "Gittel", top: "#8E24AA", hat: "#6A1B9A", skirt: true, want: "earplugs", act: "Give her earplugs", cost: 40, no: "I vote no. I live over there, behind the scream. Thirty years I'm knitting and it's all wavy, from the scream.", again: "Still no. Listen to that. LISTEN to it.", yes: "What? …WHAT? Oh, this is wonderful. I vote for whatever you just said.", with: ["What? I'm voting for you, dear. I can't hear a thing.", "Lovely. Quiet. Was there a scream? Good."] },
    { id: "pupik", name: "Mr. Pupik", top: "#455A64", hat: "#37474F", want: "asleep", no: "Zzzz. No. Zzzz. No, no. Zzz.", again: "Zzz… come at night… I'm up at night… zzz.", yes: "Who's that? It's dark, good, now I'm awake. Everybody's asleep and nobody's telling me how to vote. YES. Write it down before I wake up.", with: ["Zzz. Yes. Zzz. Yes, yes. Zzz."] },
    { id: "bella", name: "Bella", top: "#C62828", hat: "#F9A825", skirt: true, want: "drink", no: "My thermos is empty and my heart is the same. No. Bring a person something to drink, then we'll see.", again: "I'm dry. I'm voting dry. Something from the hot dog man, with a straw or without.", yes: "For ME? You carried it the whole way and you didn't spill? Darling, build whatever you want.", with: ["She brought me a drink. You people brought me opinions.", "I'm for her. I'm hydrated and I'm for her."] },
    { id: "lev", name: "Lev", top: "#1565C0", hat: null, want: "pawn", no: "I was champion of Brighton 4th Street. I don't vote for people I haven't beaten. One pawn, two hands. Which?", again: "Which hand? Don't look at my elbow.", yes: "…How? I looked at my own elbow, didn't I. A yes, for the lady. She plays like my mother.", miss: ["Ha! Other one. You think too much, or not at all.", "Empty! Like my cousin's promises. Come back when you've studied."], wait: "Give me a few minutes. I have to hide it again. I'm slow.", with: ["She guessed the hand. Respect. Now go, I'm practising.", "Yes, yes, I voted. Check."] },
    { id: "kaminsky", name: "Mrs. Kaminsky", top: "#2E7D32", hat: "#C62828", skirt: true, want: "ride", no: "I see everything from this chair. You know what I DON'T see? You, on one of those things. She wants rides, let her sit in one.", again: "Still waiting to see you go up in one of Fink's. Any of them. Wave.", yes: "I SAW you! You waved! You were green! Forty years I'm watching that thing and finally somebody waved. Yes.", with: ["I see you. I'm waving. That's my vote waving.", "She went up, she came down, she said thank you. What more do you want?"] },
    { id: "zundel", name: "Zundel", top: "#5D4037", hat: "#5D4037", want: "shells", no: "Everybody takes from the beach. Sand in the shoes, home it goes. Who ever GIVES? Help those twins with their castle. Six shells. Then talk to me.", again: "Six shells for the twins. I'm counting from here. I count slowly.", yes: "Six! I counted. Twice, because of the glare. A person who gives shells to children can put up what she likes.", with: ["That castle's coming along. So are you.", "I told them all: six shells. SIX."] },
    { id: "fruma", name: "Tanta Fruma", top: "#37474F", hat: "#8E24AA", skirt: true, want: "crowd", no: "How's everybody else voting? No? Then no. I don't like to stand out.", again: "How many have you got? I start being for things at three.", yes: "THREE? Already? I was always for it. I was for it FIRST. Tell them I was first.", with: ["I was for you from the beginning. Ask anybody but them.", "All of us! Together! Are the others still for it?"] },
];
export const COUSIN = {
    key: "npcMan", name: "Cousin Shloimy", colors: { Shirt: "#212121", Pants: "#212121" },
    hello: ["Nice ride you got. LOUD. Be a shame if somebody… oiled it. Too much. We look after things here. We've always looked after things here.", "You see all these booths? You see how nothing happens to them? That's us. We're the nothing."],
    paid: ["Everything quiet? You're welcome.", "My uncle says hello. He says it nicely. That's how you know."], refused: ["Still looking after yourself? It's a lot of looking.", "I hear your box was a little light. I hear things. I don't DO things. I hear."],
    act: { pay: "Look after my rides (a tenth of the box)", no: "I look after myself", stop: "That's enough looking after", walk: "Take a walk, Shloimy" },
    deal: ["Smart. A tenth, and nobody ever trips over your fence. If anybody's rude to you, you say my name. Slowly.", "Good. You're with us. Stand a little taller. Not THAT tall."], shrug: ["Sure. Sure. It's a free boardwalk. Mostly.", "No hard feelings. I have only the other kind, and I'm saving them."],
    went: ["…You know what? It IS a nice day for a walk. I'll walk for ten days.", "Okay. OKAY. Tell people I left because of my knee."], wentOld: ["They're standing up. All of them. With the CHAIRS. I'm going, I'm going!", "Put that down, Tanta Fruma! I'm walking! Look, I'm walking!"],
    laughs: ["HA! Say it again. No, really, I want to call my uncle and you say it again.", "A walk! She's funny. I like her. A tenth."], off: ["I'm on a walk. You see me walking? I'm walking standing up.", "Ten days, you said. I'm counting. Quietly."],
};
export const BOARD = { reader: "The board", title: "WHO RUNS CONEY ISLAND?", small: "(updated whenever somebody finds the chalk)", old: "THE OLD-TIMERS", fink: "MR. FINK", fink0: "WHO? FROM WHERE?", fink1: "SHE'S IN THE BOOK", cousins: "THE COUSINS", st: { none: "WATCHING", pays: "WITH HER", no: "NOT AMUSED", off: "ON A WALK" }, paper: "THE INSPECTOR", paper1: "ONLY THE PAPER", love: "THE GOLDEN CHAIR", love0: "EMPTY", you: "HERS", chairYou: "THIS CHAIR IS YOURS", chairHer: "HERS", chairFor: n => `THE BOARDWALK LOVES ${n}`, chair0: "THE GOLDEN CHAIR", chair1: "BUILD SOMETHING PEOPLE LOVE", back: "NO SITTING. ALMOST NO SITTING." };
export const POWER = {
    with: { old: "The old-timers are with you. Seven folding chairs.", cousins: "Shloimy already brought the van.", fink: "For you I'll find a cheaper cousin." },
    ways: { own: "With my own money", crowd: "With a crowd behind me", favour: "By calling in a favour", backers: "With other people's money", family: "With the Don's cousins", order: "By order of the mayor (he hasn't heard)", nerve: "Without asking anybody" },
    askWay: "How do we get it up? Everybody's got a way. Some of them come with a red paper.",
    book: "I wrote your name in the good book. It's a real book, it's got a string. From now on when you say \"I'm building something\", people hear my voice saying it.",
    light: ["Wait. That's lighter than it was. There's a HERRING in here.", "Somebody's been in my box. They left a thank-you note.", "Hm. It's short. And it smells like Shloimy's coat."],
    seated: "Four of seven! It's a MOTION! It's CARRIED! Put the chairs down, Zundel, we're not fighting, we're AGREEING!",
    unfold: ["*unfolds chair, loudly*", "You heard her!", "My chair's OLDER than you!", "Zzz. Out. Zzz."],
    chatNo: ["All in favour? Nobody. Good. Next.", "It was better before. Before what? Before.", "I second that. What was it?", "Somebody's building again. I felt it in my knee.", "In '51 there was a wheel here. It was rounder."], chatYes: ["She's all right, that one. Loud, but all right.", "I voted for her. Don't make me say it twice.", "Is that her? Sit up. Sit UP."],
    slip: "Slip something under the cushion", slipYes: "What cushion? I'm sitting on a cushion? …So I am. I feel very much in favour.", slipNo: ["Is this MONEY? On the BOARDWALK? Bella, she's giving out money. The answer's still no.", "I can't be bought. I can be rented, and not today."], slipLost: n => `${n}! Look what she tried! …${n} just took back a vote. We tell each other everything.`, short: "That's a few coins you haven't got, sweetheart.",
    goldHers: (n, y) => `${n} sits here this week.${y ? ` ${y} ${y === 1 ? "person" : "people"} said yes to it.` : ""} You want the chair? Build something people love more.`, goldNone: "It's for whoever people love. It's been empty since 1974.",
    read: p => `${p.n} of ${p.of} old-timers are for you${p.seated ? ", so they're behind you when you start something here" : ". Four, and they're behind you"}. ${p.book ? "Mr. Fink has you in his good book." : "Mr. Fink's good book is for people who build."} ${p.cousins === "pays" ? "The cousins look after you, for a tenth." : p.cousins === "off" ? "The cousins are on a walk. You sent them." : p.cousins === "no" ? "The cousins would like a word." : "The cousins are watching."}`,
};
