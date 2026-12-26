// features/space/after/after-data.js: 📰 every word and number of what a trip changes on the ground. Pure (the node test reads it).
// Lines are chosen by HOW she went (rules.js › kindOf): crew · captain · rich (a paid seat) · owner (her own) · friend (beside one) · guest (a seat somebody gave her: nobody asks what it cost; the general lines) · stow (nobody asked her), and by what happened.

export const TUNE = {
    street: 3, paper: 3, room: 4, dinner: 2, radio: 3,      // real days a trip stays news, by who talks about it
    hi: 0.55, radioOdds: 0.35, textAfter: [18, 30],         // somebody she says hi to brings it up · the talk station does · seconds till Ima writes
    file: 21,                                               // real days without sneaking: the Office of Up puts the file in a drawer
    pol: { base: 36, more: 8, max: 84 },                    // the premium for one trip, and how much worse a risk she is after each
    line: { max: 6, u: 20, span: 9, d: 60.2 },              // Getzel's clothesline: trips on it, where it starts, metres a trip
};

/** What somebody in the street says. */
export const STREET = {
    first: ["You went UP? And you came back DOWN? So what did you need it for?", "My cousin saw you fall out of the sky. I told him, she has errands.", "Was it cold up there? You had no coat. I could tell from here.", "You're the one from the tablecloths! We have the same tablecloth."],
    again: ["Again? I know people who have never been to Queens.", "You go up there like I go to the dentist. More.", "Back already? I just finished telling everybody you left."],
    crew: ["You WORK there? Is there dental?", "So you fix things up there. Do you do sinks?", "My son should have a job like that. My son should have a job."],
    captain: ["Captain! I would salute, but I have a shoulder.", "They let you steer? I've seen you park.", "Captain Lulu. When I say it at home, nobody believes me either."],
    rich: ["What did the seat cost? Don't tell me. …What did it cost?", "For that money you should get to keep the view.", "You paid to leave Midwood and then you came BACK?"],
    owner: ["You have your OWN? Where do you park it?", "My neighbor bought a boat. I said, wait, somebody will do worse.", "Your own rocket. And does it start in the winter?"],
    friend: ["You went with a friend? So who got the window?", "Two of you, in that little pot. And you still talk to each other?"],
    stow: ["I heard you had no ticket. I heard nothing. But I heard it.", "At the supermarket they check my bag. YOU, they don't check.", "You hid? In THERE? I can't hide from my own sister in a hotel."],
    walk: ["You went OUTSIDE? What's outside? There's nothing there. That's what it IS."],
    off: ["You came down a little crooked. Getzel told everybody. The cow told the rest."],
    vayter: ["Is it true there's a man up there who won't come home? Does his wife know?"],
};
/** The people behind counters, each about their own business. `any` where a way has no line of its own. */
export const ROOMS = {
    pizza: { first: ["This girl went to SPACE, and where does she come after? HERE. Table four, are you writing this down?"], stow: ["Whoever hides in a rocket pays first. It's a new rule. It's about you."], any: ["Up there it floats off the plate? Here it stays on the plate. I'm only saying."] },
    baker: { first: ["Is it true there are no crumbs up there? Don't tell my customers. They'll all go."], captain: ["Captain! For you I cut the end piece."], any: ["You look like somebody who ate soup out of a bag. Sit. Smell something."] },
    sol: { first: ["What do they drink up there? From a BAG? With a STRAW? And they call that a job."], rich: ["You paid WHAT? Lulu. I have a stool with a view of the door. It's free."], any: ["Up, down, up, down. I had an elevator like that."] },
    desk: { first: ["A lady called. Somebody falling from the sky, slowly, with tablecloths. I wrote \"Lulu\" before she finished."], stow: ["There's a form here about you, from an office I never heard of. I'm not saying anything. I'm saying it's a long form."], any: ["You were out of town, it says here. It says \"which way\" and somebody drew an arrow."] },
    clerk: { first: ["You wore THAT up there? With the whole Earth looking up?"], any: ["If you go again, take a cardigan. It's one size. Everything is one size up there."] },
    ima: {
        first: ["You're back. Let me look at you. You got thinner. How does a person get thinner in half an hour?"], again: ["I told Mrs. Pinsky you were at the store. It's easier."], crew: ["You fix THEIR rocket. Our faucet has been dripping since Purim."], captain: ["My daughter the captain. Take your shoes off."],
        rich: ["For that money you could have gone to Florida. There's air in Florida."], owner: ["You bought one. A whole one. And where do you think THAT is going to stand?"], friend: ["You went with a friend? Whose idea was it? I want to call the mother. I already called the mother."], stow: ["You went with no ticket. My daughter. I raised you to pay for the BUS."],
        jar: ["There was a jar in your room with nothing in it. I washed it."], walk: ["You opened the DOOR? Up there? You were born in a barn?"], any: ["You were up there and you didn't wave? I was in the window. I waved."],
    },
};
/** What Ima says when she finds something from the rocket place's shop in the house. Each once. */
export const FOUND = {
    postcard: "You sent me a postcard from there. You brought it yourself. You could have just said it.", cholent: "I found cholent in your drawer. DRY. Lulu. Who hurt you?", mug: "Your new mug says UP. I turned it around so it says AND BACK. It's better for my blood pressure.",
    globe: "I shook the glass thing and it left. The little rocket. It came back. I shook it again. I shook it all morning.", kneidel: "What's this one with the seat belt? He's cute. He's thin. I put him next to the soup so he can look.",
};
/** Ima writes, a little after the grass. */
export const TEXT = {
    first: ["I was on the porch the whole time. I didn't breathe. Did you eat up there? Come home. There's kugel."], again: ["Again! Tell me BEFORE. No. Don't tell me before."], crew: ["Mrs. Pinsky asked what you do. I said you work high up."], captain: ["They let you hold the wheel? You can't find your keys!"],
    rich: ["You PAID for that? I would have been scared with you for free."], owner: ["Your father wants to know if it needs an oil change. He's in his coat already."], friend: ["Is your friend okay? Did they eat? Did ANYBODY eat?"], stow: ["Somebody called and asked if you were home. I said yes. WERE YOU HOME?"],
    off: ["I saw where you came down. That's an onion field. Wipe your feet."], walk: ["A lady at the bakery says you went outside. OUTSIDE outside? Without a hat?"], back: ["It didn't go? Good. I made too much supper anyway."],
};
/** Her last word at dinner; `then` = somebody else at the table. */
export const DINNER = {
    first: [["She went up, she came down, she ate two plates. I have nothing to add.", ["dina", "I want to go. I'm smaller. I'd be CHEAPER."]]], again: [["Some mothers worry which street. I worry which way."]], crew: [["She has a job with a view. She should also have a job with a lunch."]], captain: [["Captain, pass the salad.", ["abba", "Aye aye. …I've waited years to say that."]]],
    rich: [["What it cost, I don't want to know. I know. Mrs. Pinsky told me."]], owner: [["Your father has been drawing a garage. It's eleven stories.", ["abba", "Twelve. There's an attic."]]], friend: [["Next time you bring your friend HERE. It's lower. There's soup."]], stow: [["Tomorrow you're going there and you're paying them for the seat. And you'll bring them a cake."]],
};
/** KVETCH 1450. */
export const RADIO = {
    first: ["Caller says a girl from Avenue J went up in the rocket. He says there goes the neighborhood. I say it came back."], again: ["She went up AGAIN. We have a lady on line two who wants to know if she can take a package."], crew: ["The girl works on the rocket. Finally, somebody from Midwood who shows up."], captain: ["She was the captain. A caller asks: does it have a horn? Now THERE is a question."],
    rich: ["What does a seat cost? Nobody will say. It's like asking a caterer."], owner: ["She has her own rocket. The alternate side rules don't mention it. I looked."], friend: ["Two friends went up together. Nobody looked out the window. They were talking. I'm guessing. I'm right."], stow: ["They counted heads and had one too many. That never happens at a minyan."],
};
/** The Shmooze: [the headline, the story under it]. */
export const PAPER = {
    first: [["Local girl goes up, comes down, is hungry", "She saw all of Brooklyn at once and says ours is the block with the light on. She landed under three tablecloths. They're in the wash."]], again: [["She went up again. Her mother would like a word", "It was the same rocket and the same sky. Our reporter asked what's new up there. \"Nothing,\" she said. \"That's what's nice.\""]],
    crew: [["Midwood girl gets a job a little far away", "She tightened something outside a station and it stopped rattling. Management calls it a success. The rattle has no comment."]], captain: [["She was in charge. It came back anyway", "Everybody aboard says it was smooth. One passenger says she used her blinker."]],
    rich: [["Woman pays a fortune to see Avenue J from far away", "She says it's worth it. For half the money you can stand on a chair, says our reporter, who stood on a chair."]], owner: [["Some people buy a boat", "She owns the whole thing. Neighbors ask only that it not leave before nine."]],
    friend: [["Two went up. One of them is still talking", "Both are home and well. They have been telling the same story, two different ways, since Tuesday."]], stow: [["One seat too many comes back full", "The list had fewer names than the capsule had people. Mrs. Tzenner counted twice. She has asked everybody to raise a hand. Nobody did."]],
    walk: [["She stepped outside. There was no outside", "\"It was quiet,\" she told us. We asked for more. She said that was all of it."]], off: [["Rocket girl misses the field, finds the onions", "Getzel has asked for the onions back. The onions are fine. They have been higher than most of us."]],
};
export const BY = "by Yenta Kvetchman, with a stiff neck";

/** The Office of Up: a letter the first time, then a file that grows. */
export const OFFICE = {
    from: "The Office of Up", emoji: "📎", color: "#546E7A", title: "There is a file about you", sub: ["Somebody counted the seats", "Somebody counted the seats again", "They bought a second drawer for you"],
    letter: "Dear Occupant of Seat Nobody Sold: this Office is in charge of Up. You went there. We have no paper about it. Please don't do it again until we have found the form.",
    page: ["A capsule left with one person more than the list. It came back with the same one. We like it when the numbers are the same. We don't like THIS number.", "It happened again. We drew two arrows. Both of them point up. We're thinking about what that means.", "At this point it's a hobby. Yours AND ours. The file has its own drawer, and the drawer has a cushion."],
    way: "If you worked there, there would be a paper. Then this would be a boring file. We love those.", over: "It turns out she works there. There's a paper for that. The file is closed. We'll miss it.",
    scandal: "LOCAL GIRL FOUND AGAIN WHERE SHE HAD NO TICKET",
};

/** Nebech Mutual has a policy for it. It pays nothing, and says so. */
export const NEBECH = {
    from: "Nebech Mutual", emoji: "☂️", color: "#00897B", who: "Mrs. Feinprint, window 2",
    row: "Nebech Mutual has a question", rowOn: "The Up policy: one trip", subOn: "It covers the next one. In spirit.", sub: n => `One trip, ${n} 💰`,
    letter: n => `We read in the paper that you left the ground. Your policy covers the ground. We checked. Page 40: "the ground." So we wrote you a new one. One trip, up AND down, ${n} coins. What it pays: nothing. We wanted to be honest about it. We're trying that this year.`,
    fine: ["What's covered: worry.", "What isn't: everything that made you worry.", "We send a letter after every trip. It's a nice letter."], sign: n => `Sign it (${n} 💰)`, no: "I'll take my chances", poor: "It's not enough. That's also not covered.", on: "Signed. Now go up calmly. If something happens, call us. We'll be sorry.", dear: n => `You've been up before, so you're a worse risk. We looked it up. ${n} coins.`,
    refuse: {
        walk: "Your claim: she was outside, and it was scary. Refused. Section 12: a door is not an accident. You opened it yourself. Warmly, window 2.", off: "Your claim: she landed in the onions. Refused. We insure the middle of the field. You weren't in the middle. We measured. Getzel held the tape.",
        stow: "Your claim: refused. You weren't on the list. We can't refuse a person who wasn't there, so we had a meeting. Refused.", any: ["Your claim: \"my stomach stayed up there.\" Refused. It was on the list of carry-ons.", "Your claim: refused. You didn't make one. We wanted to be early.", "Your claim: \"I saw the whole world and now my room looks small.\" Refused. But Mrs. Feinprint read it twice."],
    },
};

/** A jar, and a little pot. */
export const KEEP = { jar: "space_jar", pot: "space_kneidel" };
export const SHELF = {
    space_jar: { icon: "🫙", name: "A jar of nothing", desc: "She opened it up there and closed it again. The label says \"nothing\". Ima has washed it." },
    space_kneidel: { icon: "🚀", name: "The Kneidel, small", desc: "Reb Zev gives one to whoever keeps coming back. It's to scale, except for the scale." },
};
/** Getzel's wash: a sign on the first post, a word when she looks. */
export const WASH = {
    spot: "Look at the tablecloths", sign: n => ["DRYING", n === 1 ? "LULU WAS UP ONCE" : `LULU WAS UP ${n} TIMES`, "DON'T TOUCH"],
    look: ["Those are mine. I came down under those.", "He washed them. He ironed them. He won't admit it.", "They smell like onions, and a little like up there."], getzel: "They fall in my field, so I wash them. That's all it is. Don't make it a thing.",
};

/** 🌌 What she did on the ground, said up there (rules.js › tales): v = what Mr. Vayter says, l = what Lulu says at the window. {n} {name} are filled in. */
export const TALES = {
    wanted: { v: "Somebody is looking for you down there. Let him look. He's looking sideways.", l: "There's a police car down there with my name on it. From here I can't even hear it." },
    angry: { v: "{name} is angry at you? Show me. …{name} is THAT big. Hold up your thumb. Now he's gone.", l: "{name} is still angry at me. I can cover his whole street with one finger." },
    lit: { v: "That bright bit is Midwood? Who left it on? YOU? Nobody ever left a light on for me. …Leave it on.", l: "That little bright bit is Midwood. Some of those windows are mine. I pay for that light." },
    homes: { v: "You own {n} houses, and you're HERE. Show me one. That one? It's a dot. You pay taxes on a dot.", l: "My house is down there. I can't see it, but I think I left the window open." },
    shops: { v: "You have a shop down there? Who's in it now? …She doesn't know. She's floating and she doesn't know.", l: "My shop is open right now. Somebody is asking if there's a smaller size." },
    ship: { v: "You have a ship called {name}? On WATER? Water goes down. You need to decide.", l: "{name} is somewhere on all that blue. It cost so much, and I can't find it." },
    chopper: { v: "You have a helicopter also. So this is the THIRD thing you go up in. Is it something at home?", l: "The helicopter goes up to there. I'm pointing at it. It's under my shoe." },
    bunker: { v: "A room under the ground, and now this. You don't like the middle, do you? I don't either.", l: "I own the lowest room in Brooklyn. And look where I am." },
    street: { v: "They named a thing after you? \"{name}\"? Can you see it from here? No. So nobody up here knows. I'll keep it to myself.", l: "Down there it says {name} on a sign. From here nothing says anything. It's nice." },
    guards: { v: "You have men who stand next to you all day? Where are they now? Looking UP. Their necks, Lulu.", l: "My guards are standing in a field, looking up. I should have brought them a sandwich." },
    evil: { v: "You run something down there I shouldn't ask about. I didn't ask. That's called manners.", l: "Every bad idea I ever had fits under my hand from here. It's a small hand." },
    ride: { v: "You BUILT something down there, with a line? Up here there's no line. That's the whole attraction.", l: "I built something down there. I can't see it, but I bet there's a line." },
    pet: { v: "Who is feeding {name}? …You didn't think of it. You're thinking of it NOW.", l: "I hope somebody's petting {name}. I told {name} I was going to the store." },
    kugel: { v: "You know about the kugel? The one downstairs? Shh. The window is thin.", l: "Under all of that there's a cellar, and in the cellar there's a kugel. And I know." },
    jar: { v: "Your mother WASHED it? The nothing? …I would like to meet your mother.", l: "I took a jar of this home, and Ima washed it. I brought a new jar." },
    again: { v: "You again. I put your cup away. Now I have to take out your cup.", l: "Hello again, everybody. You're all still so small." },
    any: { v: "Did you bring kugel? No? Two hundred miles and she comes with empty hands.", l: "Everybody I know is down there. They're all having a regular day." },
};

/** 📈 Tushla Motors on Gelt Street (market.js puts it in the listings while SCHLEP-X flies), and how many coins of it are on offer near the price. */
export const ROW = {
    t: "TUSHLA", co: null, name: "Tushla Motors", short: "Tushla", mark: "⚡", color: "#455A64", sector: "cars", p0: 64, beta: 1.4, vol: 0.32, mu: 0.09, div: 0, bust: 0.05, boom: 0.16, crash: 0.18, books: "growth",
    what: "Cars that drive themselves. Somewhere. The owner has a hobby, and the price has feelings about it.",
}, DEEP = 2500;

/** 👯 Two couches, and a microphone downstairs. {f} = the friend's name. */
export const FRIEND = {
    hold: 20, yes: 600, near: 60, ack: 9,                   // seconds the count waits for a friend's straps · a yes holds · metres from the tower · seconds till nobody answers the microphone
    title: "Come up with me", blurb: "Two couches in the Kneidel. One is free.", ask: "Is the other couch free?", asked: "It's free. I'll ask who's hungry.", nobody: "Nobody's around to ask. Go up, tell them after.",
    held: "{f} is holding a couch for me", heldLine: "Then stand right here. When {f} goes in, you go in.",
    hers: "🚀 {f} is coming. Meet at the tower.", theirs: "🚀 {f} is holding a couch for you at SCHLEP-X. Meet at the tower.", full: "🚀 The other couch is taken. There's a microphone in mission control, and it's yours.",
    why: { off: "This is off right now.", abroad: "The rocket is in New York. That's a long walk.", rest: "Nothing goes up today.", up: "You're already going.", seat: "First you need a seat of your own.", hide: "You're hiding in there. Hiding is for one.", chase: "Not with the police behind you.", busy: "You're in the middle of something.", dina: "Dina isn't allowed. She asked." },
    slow: "🚀 The lift is thinking. Stay by the tower.", missed: "🚀 {f} is going without you. Wave, then ask for the next one.",
    not: "🚀 {f} asked you up. {w}", had: "🚀 You're already going with {f}.",
    lines: { left: "{f} got out. More room for my elbows.", alone: "{f} went ahead. Fine. I'll wave.", late: "{f} is still arguing with a strap. I'll wave.", gone: "{f} fell asleep. Good. Somebody should.", went: "{f} went home first. {f} left the light on." },
    /** What the two of them say: a = the one who asked, b = the one who came. */
    two: {
        seat: ["a", "You sit there. Don't touch anything. I touched something already."], ready: ["b", "If I scream, that's how I breathe."], up: ["a", "ARE YOU SCREAMING OR IS THAT ME?"], black: ["b", "Did we leave the stove on?"], loose: ["a", "Look at us. We're luggage."], glass: ["b", "I can see my house. It needs a roof."], home: ["b", "Next time we take the bus."], grass: ["a", "You were very brave. You broke my hand."],
    },
    mic: "Talk to {f}, up there", micWho: "The microphone", micLine: { pre: "It's on. Everybody can hear you chewing.", up: "It shakes a little. So do you.", there: "It crackles. Then it's very quiet.", down: "They're coming down. Talk fast." }, over: "That's all", none: "Only a hum. And somebody chewing. Try again in a minute.",
    /** when → [what is said from the ground, what comes back] */
    say: [
        ["pre", "Did you go before you left?", "I went TWICE."], ["pre", "You look small from here.", "I look small from everywhere."], ["pre", "Are you strapped in?", "I'm strapped in like a stroller."],
        ["up", "You're very loud! The whole highway is looking!", "TELL THEM I SAID HELLO!"], ["up", "How is it?", "WHAT?"], ["up", "All the lamps are green. One is a night light.", "THAT'S THE ONE I LIKE!"],
        ["there", "What do you see?", "Everybody. They're all asleep or in line."], ["there", "Mrs. Tzenner wants to know if you ate.", "It floated away. I chased it. I ate."], ["there", "Can you see me? I'm waving!", "I see something waving. It might be Queens."], ["there", "Is it quiet up there?", "It was."],
        ["down", "We put out the good blanket!", "I'm aiming for it. It's a manner of speaking."], ["down", "The cow moved!", "Tell the cow to move BACK!"], ["down", "There's soup when you land.", "Now I'm coming down faster."],
    ],
};
