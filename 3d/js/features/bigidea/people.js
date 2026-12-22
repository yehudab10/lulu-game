// features/bigidea/people.js — 🙋 THE PEOPLE WHO ANSWER (roadmap 88). PURE DATA, no imports. An INTEREST is a face she knows
// who wants and hates TAGS (blocks.js). An idea's tags against their `want` → for or against, how much, and their own line.
//   want: { tag: [how much (+ wants more of it, − hates it), what they say when there's MORE, what they say when there's LESS] }
//   fight: the ways they fight (FIGHTS below) · nature: how an answer lands on them (talk / pay / lean, 0–1 = it works)
//   faces: another name in another town · towns: only there
export const INTERESTS = {
    tenants: { name: "Mrs. Birnbaum", who: "the tenants", icon: "👵", cast: "feldman", faces: { lakewood: "Mrs. Saperstein", coney: "Raya", manhattan: "Zev from the fifth floor" }, nature: { talk: 0.6, pay: 0.35, lean: 0.4 }, fight: ["petition", "glare", "petition"],
        want: {
            rent: [-3, "My rent goes up every time somebody has an IDEA.", "Lower rent? I'm sitting down. I was already sitting down. I'm lying down."],
            dear: [-2, "At these prices I'm going to start calling soup a holiday.", "Cheaper food! I'll cook for the whole building. They don't get a choice."],
            loud: [-1.5, ["I live above that. ABOVE it. Do you know what comes up through a floor?", "My teacups are walking off the shelf. By themselves. In a LINE."], "Quiet! I can finally hear what the neighbours say about me."],
            safe: [1, "Good. I walk home with a rolling pin. My arm's tired.", "And who's going to walk me home? The rolling pin?"],
            levy: [-1, "Another tax. I'll put it with the others, under the soup pot.", "One bill less. I'll frame the empty envelope."],
        } },
    landlords: { name: "Mendel Brick", who: "the landlords", icon: "🧑‍💼", cast: "lefkowitz", faces: { lakewood: "Mr. Gold from Gold Standard", coney: "Mr. Fink", manhattan: "Mr. Van Shmear" }, nature: { talk: 0.25, pay: 0.75, lean: 0.35 }, fight: ["lawsuit", "column", "lawsuit"],
        want: {
            rent: [3, "Higher rents? I didn't say a word. I'm only smiling.", "You want me to charge LESS? On purpose? Is there a form for that? I'll sue the form."],
            tall: [0.7, "Tall is good. Tall has a view. A view is forty a month.", "Shorter. Wonderful. I'll sell them the sky separately."],
            shiny: [1, "New! New is a word I can put in an advertisement.", "Old is just \"charming\" that hasn't been painted yet."],
            trash: [-0.7, "My tenants will step over that. Then they'll call me. At DINNER.", "Clean sidewalks. I'll mention them in the lease. As a feature."],
            levy: [-1.5, "A tax! I pay a tax! I pay a man to TELL me about the tax!", "One tax less. I could kiss a clerk. I won't. But I could."],
        } },
    shops: { name: "Shloimy", who: "the shopkeepers", icon: "🍕", cast: "moti", faces: { lakewood: "Uncle Refael", coney: "Frieda", manhattan: "The man with the pretzels" }, nature: { talk: 0.5, pay: 0.55, lean: 0.4 }, fight: ["pricewar", "shutters", "column"],
        want: {
            rival: [-2.5, "Another shop? There are nine people on this street and I feed eight of them.", "One shop less? I'm very sorry for them. I'm also hiring their cook."],
            dear: [1.5, "Prices going up? What a shame. What a terrible, wonderful shame.", "Cheaper than MINE? I'll smile at the customers. That's all I have left."],
            crowd: [1.2, "A crowd means hungry. Hungry means me.", ["@Fewer people. I'll sell the same pizza to the same Lipa, forever.", "Fewer people. I'll be selling to myself. I'm a terrible customer."]],
            parking: [1, "They park, they eat. That's the whole business.", "No parking? My customers will circle the block till they're thin."],
            traffic: [-0.7, "The delivery truck's been on the corner since Monday. The lettuce has a beard.", "The truck came ON TIME. I didn't know what to do. I hugged him."],
        } },
    paper: { name: "Yenta Kvetchman", who: "the Shmooze", icon: "🗞️", cast: "kvetchman", nature: { talk: 0.35, pay: 0.2, lean: 0.1 }, fight: ["column", "column", "speech"],
        want: {
            gossip: [2, "I didn't hear it from you. I heard it from four people who heard it from you.", "Nothing to talk about? I'd have to print the WEATHER."],
            shady: [-1.6, ["Funny way to do it. I'm writing that down. I'm writing it in PEN.", "And who signed for this? Nobody? I LOVE nobody. Nobody's in every story I write.", "I asked three people if it's allowed. All three left the room."], "Everything in the open? Refreshing. Terrible for circulation."],
            vanity: [-1.2, "Her name on it. Front page. We're using the bad photo.", "Modest! I have no headline for modest."],
            silly: [1.2, "I've waited my whole career for this headline.", "Sensible. Page six. Under the crossword."],
            spend: [-1, "The town's money. I'd like to see the receipt. I'd like to PRINT the receipt.", "Money coming IN to the town? Let me check the year."],
        } },
    inspector: { name: "Inspector Pinchas", who: "the inspectors", icon: "📋", nature: { talk: 0.3, pay: 0.55, lean: 0.25 }, fight: ["stopwork", "inspection", "stopwork"],
        want: {
            shady: [-2.4, ["I see no form. I see no stamp on the no form.", "Is there a permit? Is there a photo of a permit? Is there a man who once SAW a permit?", "I'll need this in triplicate. I don't have it in plicate."], "You ASKED first? Let me sit down. Nobody asks."],
            danger: [-2, "That could fall on somebody. I'd have to fill in the pink one.", "Fewer accidents. I might take off a sleeve garter."],
            rule: [1.4, "A new rule! I'll need a new binder.", "Fewer rules. And what am I supposed to hold? My own hands?"],
            tall: [-0.8, "How tall? I don't do ladders. It's my knee. It's also ladders.", "Closer to the ground. That's where I keep my clipboard."],
        } },
    captain: { name: "Captain Ostrow", who: "the precinct", icon: "🎖️", cast: "ostrow", nature: { talk: 0.45, pay: 0.25, lean: 0.05 }, fight: ["inspection", "glare", "stopwork"],
        want: {
            safe: [2, "Now that's an idea. Can it start at the corner by my mother's?", "And who gets the call at two in the morning? Me. In my good slippers."],
            crowd: [-1.4, ["A crowd. I've got six officers and one of them's on a bench. The BENCH is on duty.", "Where are they all going to STAND? I asked a chair. The chair didn't know."], "Nobody on the street. I might finish a coffee."],
            traffic: [-1.2, ["I've directed traffic. There's a part of me still standing out there.", "It took me an hour to get here. I was ALREADY here. I moved the car."], "Clear roads. I drove to work with BOTH hands down."],
            shady: [-1.5, ["I'm going to pretend I didn't hear how you're doing this. I'm bad at pretending.", "That's one way to do it. The other way is allowed.", "Do it the regular way. There's a regular way. It has a line and a window."], "By the book. I'd forgotten there was a book."],
            danger: [-1, "Somebody's going to turn an ankle, and I know which form it is.", "Safer. Good. My first-aid man was down to one bandage."],
        } },
    family: { name: "The Don", who: "the family", icon: "🕴️", nature: { talk: 0.35, pay: 0.7, lean: 0 }, fight: ["note", "herring", "herring"],
        want: {
            rule: [-1.4, "Another rule. We'll need another way around it. My nephew loves those.", "Fewer rules. Finally, a government that listens."],
            rival: [-1, "A new business. On my street. And nobody brought me a pastry.", "Less competition. A tidy street is a beautiful thing."],
            shady: [1.4, ["You did it quietly. I respect that. We should have herring sometime.", "No papers. No receipt. Like music.", "You remind me of my grandmother. She also never asked."], "All legal. It hurts to look at."],
            safe: [-1.4, "People watching the street? We watch the street. It's a family business.", "Fewer eyes on the corner. My cousins can stop dressing as mailmen."],
            respect: [3, "She said something nice about me. I'm having it embroidered.", "People are saying things. I don't like it when people have a mouth."],
            fun: [0.6, "People should enjoy themselves. While they can afford it.", "No fun? I run three things that are only fun."],
        } },
    union: { name: "Shprintza from Local 37", who: "the union", icon: "🦺", nature: { talk: 0.5, pay: 0.5, lean: 0.05 }, fight: ["picket", "slowdown", "picket"],
        want: {
            jobs: [2.4, ["Work! Real work! With a lunch and a second lunch!", "How many people do you need? Say forty. Please say forty.", "I've got a man who can carry a piano. Is there a piano? There could be a piano."], "You're taking away JOBS? I've got forty people and one of them can do that thing with the whistle."],
            shady: [-1.5, ["No contract, no permit, and who's holding the ladder? Your COUSIN?", "Off the books? My people are ON the books. They like it there. It's warm."], "Everything signed. I could cry into my hard hat."],
            silly: [-0.6, "My people trained for years, and now they're doing THIS. In vests.", "Something sensible. We'll still need two lunches."],
            spend: [0.8, "The town's paying? The town pays on time. I'm in.", "So the town's saving money. On who? On US. I know how this song goes."],
        } },
    parents: { name: "Mrs. Fruchter", who: "the parents", icon: "👩", cast: "gold", faces: { lakewood: "Mrs. Teitz, mother of nine", coney: "The twins' mother", manhattan: "A lady with a triple stroller" }, nature: { talk: 0.6, pay: 0.25, lean: 0.3 }, fight: ["petition", "speech", "strollers"],
        want: {
            danger: [-2.4, "Somebody will lose a TOOTH. It'll be mine, from grinding.", "Safer streets. I might let them cross by themselves. When they're thirty."],
            loud: [-1.3, "I just got the baby down. JUST.", "Quiet at bedtime! I'd forgotten bedtime had an end."],
            green: [1.5, "Grass! They can run on it till they fall over. That's the whole plan.", "Less green. So they'll play in my living room. Again."],
            traffic: [-1, "I've been in carpool since breakfast. It's Thursday. Breakfast was Wednesday.", "Carpool took eleven minutes. I drove around again, just to enjoy it."],
            fun: [0.8, "Somewhere to take them that isn't MY kitchen. Yes.", "Nothing for them to do. You know what they do with nothing? CRAFTS."],
        } },
    kids: { name: "Ezzy", who: "the kids on the stoop", icon: "👦", cast: "yanky", faces: { lakewood: "Nine Teitz children", coney: "The Zilber twins", manhattan: "A kid with a violin case" }, nature: { talk: 0.7, pay: 0.6, lean: 0.02 }, fight: ["speech", "chalk", "chalk"],
        want: {
            fun: [2, ["@This is the best day of my LIFE and I'm nine.", "Can we go NOW? What about now? …Now?", "I'm telling everybody. I told everybody. Who else is there?"], "Less fun? Who ASKED for that? Who even orders that?"],
            sweet: [1.4, "Is there a sample? I'll go around twice. I have a different hat.", ["@No snacks. I'm going to remember this when I vote. In nine years.", "No snacks? NO snacks? What's it even FOR, then?"]],
            rule: [-1, "Another no-no. My mother has a whole wall of them.", "They took away a RULE? You can DO that?"],
            silly: [1.2, "That doesn't make any sense. I love it.", "It's so sensible I got a headache."],
        } },
    pickle: { name: "Hershel Pickleman", who: "the pickle lobby", icon: "🥒", nature: { talk: 0.55, pay: 0.5, lean: 0.3 }, fight: ["speech", "barrels", "barrels"],
        want: {
            pickle: [3, "At LAST. A person of vision. A person of brine.", "An attack on one pickle is an attack on the whole jar."],
            sweet: [-1, "Sugar. Everybody wants sugar. Did sugar ever keep eight months in a barrel?", "Less sugar on the street. Good. Make room for sour."],
            old: [0.8, "Tradition! You know what else is old? My brine.", "Out with the old, she says. The old is MARINATING."],
        } },
    birds: { name: "Mr. Feigel", who: "the man with the birds", icon: "🐦", nature: { talk: 0.7, pay: 0.15, lean: 0.2 }, fight: ["flock", "speech", "flock"],
        want: {
            birds: [3, "The pigeons held a meeting. It's a yes. It was a loud yes.", "And where will they GO? You've met Gladys. Look Gladys in the eye."],
            green: [1.2, "Trees! That's housing. That's affordable housing.", "Fewer trees. Forty families, out on a wire."],
            loud: [-1, "One big noise and they all go up at once. And then they all come DOWN at once.", "Peace and quiet. Gladys may finally lay that egg."],
            trash: [0.6, "One man's mess is forty birds' breakfast.", "Swept clean. And what do I tell them at breakfast?"],
            tall: [0.5, "High up! With a ledge! Is there a ledge?", "You took away a ledge. Somebody was standing on that."],
        } },
    oldtimers: { name: "Captain Murray", who: "the Boardwalk Association", icon: "🧓", towns: ["coney"], nature: { talk: 0.45, pay: 0.2, lean: 0.15 }, fight: ["glare", "speech", "petition"],
        want: {
            old: [2.4, "It's been like that since my father's day. My father hated it. Leave it alone.", "You want to CHANGE it? We had a vote. It was no. We didn't hear the question."],
            crowd: [-1.2, "There's a man in my chair. There's a man in the chair next to my chair. That's where I put my FEET.", "Nobody here but us and the gulls. Finally, a decent class of people."],
            shiny: [-2.4, "New. I've seen new. New was here in '62 and it left owing me money.", "No more new things. I'll drink to that. It's prune juice."],
            tall: [-1, "It'll block the sunset. I've got a standing appointment with that sunset.", "You can see the water again. There it is. Same as I left it."],
            fun: [0.8, "People laughing on the boardwalk. All right. All RIGHT. Not too loud.", "This place was built on fun. And on sand. Mostly sand, it turned out."],
            loud: [-0.8, "I turned my hearing aid off and I can STILL hear it.", "Quiet. You can hear the ocean. It's still talking about the same thing."],
        } },
    drivers: { name: "Shmerel", who: "the drivers", icon: "🚐", cast: "shmerel", nature: { talk: 0.5, pay: 0.7, lean: 0.4 }, fight: ["honk", "slowdown", "honk"],
        want: {
            traffic: [-2, ["I left in the morning. The passenger got married back there. TO THE OTHER PASSENGER.", "I've been behind the same bus so long that I know its birthday."], "I got a green light. Then ANOTHER one. I pulled over and called my wife."],
            parking: [1.6, "A parking spot! I'll move in. I'll get mail there.", "You took a parking spot. A PARKING SPOT. Those don't grow back."],
            fines: [-2.2, "A ticket for this, a ticket for that. My glove box is a FILING CABINET.", "Fewer tickets? I'll have nothing to stop the window rattling with."],
            fare: [1.4, "Finally, somebody thinks of the driver. I'm buying a second air freshener.", "You want me to drive for LESS? I drive with my FOOT. It's a skilled foot."],
        } },
    mayor: { name: "The mayor", who: "City Hall", icon: "🎩", cast: "mayor", faces: { midwood: "Mayor Marxdani", lakewood: "Mayor Kugelman" }, office: true, nature: { talk: 0.4, pay: 0.45, lean: 0.2 }, fight: ["stopwork", "column", "speech"],
        want: {
            vanity: [-1.8, "Somebody else's name. In MY town. In a nice font.", "Nobody's taking credit? I know somebody who could take credit."],
            shady: [-1, ["I'm the only one here who gets to not know about things.", "Nobody told City Hall. City Hall is hurt. City Hall is ME."], "Everything in order. I'll say it was my idea."],
            jobs: [1.4, "Jobs! I'll cut the ribbon. I brought the scissors. I always have the scissors.", "People out of work, and they all know where my office is."],
            levy: [1, "The town could use the money. The town had a very big lunch.", "Less for the town. There goes the good coffee."],
            spend: [-1, "From the town's money? That money was resting.", "Something for the town's purse. Hello, purse."],
        } },
    grump: { name: "Mr. Pincus", who: "the bench", icon: "🧓", cast: "pincus", faces: { lakewood: "Mr. Zelig on the porch", coney: "Fima", manhattan: "A man on a bench" }, fill: -1, nature: { talk: 0.15, pay: 0.05, lean: 0.05 }, fight: ["speech", "glare", "letter"],
        want: { fresh: [-0.6, "I'm against it. What is it?", ""] },
        lines: ["I'm against it. What is it?", "In my day we had nothing, and we didn't move it around.", "I don't like it. I didn't like it last time either, and there wasn't a last time.", "Sure. Go ahead. Ruin a perfectly bad street.", "I was going to be for it. Then I heard it.", "You know who this helps? Nobody I'm speaking to."] },
    ima: { name: "Ima", who: "your mother", icon: "💜", cast: "ima", fill: 1, nature: { talk: 1, pay: 1, lean: 0 }, fight: ["speech"],
        want: { fresh: [0.6, "Whatever it is, I told four people already.", ""] },
        lines: ["Whatever it is, I told four people already.", "My daughter has an idea. Everybody sit. SIT.", "Very nice. Did you eat first?", "I don't understand it and I'm very proud.", "I'll bring folding chairs. Don't ask how many. All of them.", "It's a wonderful idea. Take a sweater."] },
};

// ── HOW THEY FIGHT ── beats: how many mornings and evenings it lasts (every fight ends) · push: what it takes off each beat ·
// say: what it looks like · starts / ends: the one line of news · win: how it reads when that fight is what finished the idea.
export const FIGHTS = {
    petition: { name: "a petition", beats: 4, push: 5, how: "with a petition", starts: "{name} is going door to door with a clipboard.", ends: "The petition got 212 names. Forty of them were the same uncle.", win: "The petition was longer than the street." },
    lawsuit: { name: "a lawsuit", beats: 5, push: 7, how: "with a lawyer", starts: "{name} hired a lawyer. The lawyer hired a lawyer.", ends: "The judge asked what the case was about. Nobody was sure. Case closed.", win: "The judge read all of it, sighed, and said no.", court: true },
    pricewar: { name: "a price war", beats: 3, push: 6, how: "with a price war", starts: "{name} put a sign in the window: EVERYTHING CHEAPER THAN HERS.", ends: "The sign came down. Everything was cheaper than what it cost.", win: "{name} sold everything at a loss until there was nothing left to argue about." },
    shutters: { name: "closed shutters", beats: 2, push: 8, how: "by closing for a day", starts: "Every shop on the street pulled its shutters down at noon.", ends: "They opened again. They'd run out of cards to play.", win: "The street stayed shut until somebody gave in. It was you." },
    column: { name: "a nasty column", beats: 3, push: 5, how: "in the newspaper", starts: "The Shmooze has a column about it. The title is only a question mark.", ends: "The column's about somebody's fence now.", win: "The Shmooze ran it eleven days in a row. Nobody could say your idea out loud any more.", paper: true },
    speech: { name: "a very long speech", beats: 2, push: 3, how: "with a very long speech", starts: "{name} stood on a milk crate and said \"Friends, I'll be brief.\"", ends: "The speech ended. Two people clapped. One was swatting a fly.", win: "By the end of the speech nobody remembered what the idea was, including you." },
    glare: { name: "a hard stare", beats: 3, push: 2.5, how: "by staring at you", starts: "{name} pulled up a folding chair across the street, and is looking at you.", ends: "{name} blinked.", win: "You couldn't take the staring." },
    letter: { name: "a letter", beats: 2, push: 2, how: "with a letter", starts: "{name} is writing a letter. By hand. You can hear it.", ends: "The letter came. It was addressed to a man who moved away in 1974.", win: "The letter was read out loud at City Hall. Twice." },
    stopwork: { name: "a stop-work order", beats: 4, push: 8, how: "with a stop-work order", starts: "{name} taped a red paper to it. STOP, says the paper.", ends: "The red paper blew away. {name} is looking for the tape.", win: "The red paper got a second red paper, and then a padlock.", law: true },
    inspection: { name: "a surprise inspection", beats: 2, push: 6, how: "with a surprise inspection", starts: "{name} dropped by with a flashlight. It's noon.", ends: "The inspection found one loose screw. It was the flashlight's.", win: "The inspection found eleven things. You'd hidden nine." },
    note: { name: "a note through the window", beats: 2, push: 7, how: "with a note tied to a brick", starts: "A brick came through the window. The note said \"nice window.\"", ends: "Another note came. No brick. It said \"we're even.\"", win: "The third brick had a recipe on it. You took the hint.", fear: true },
    herring: { name: "a truckload of herring", beats: 3, push: 7, how: "with a truckload of herring", starts: "A truck stopped, tipped out four hundred herring, and drove off slowly.", ends: "The herring's gone. The gulls would like to thank everybody.", win: "Nobody could get within a block of it. It was the herring.", fear: true },
    picket: { name: "a picket line", beats: 4, push: 6, how: "with a picket line", starts: "Local 37 is walking in a circle with signs. One sign says SIGN.", ends: "The picket line went for lunch and came back friends.", win: "Nobody crossed the picket line. Not even the man selling the picketers coffee.", street: true },
    slowdown: { name: "a slowdown", beats: 3, push: 5, how: "by doing everything slowly", starts: "Everybody's still working. Just… very… slowly.", ends: "They got bored of slow. It took them a while.", win: "At this speed it would be finished for your grandchildren." },
    strollers: { name: "a wall of strollers", beats: 2, push: 7, how: "with a wall of strollers", starts: "Thirty-one strollers, side by side, brakes on.", ends: "Somebody woke up. All of them had to go.", win: "You can't argue with thirty-one strollers. You tried. They cried.", street: true },
    chalk: { name: "chalk all over the sidewalk", beats: 2, push: 3, how: "with sidewalk chalk", starts: "The sidewalk says NO in letters nine feet long. The N is backwards.", ends: "It rained. The NO is a very nice puddle.", win: "The chalk drawing of you was too good. You gave up out of respect." },
    barrels: { name: "a roadblock of barrels", beats: 3, push: 6, how: "with a roadblock of pickle barrels", starts: "Fourteen barrels of pickles are standing across the road. They're not moving. They're pickles.", ends: "The barrels rolled home. The street smells of dill.", win: "You can't get past the barrels. You ate as many as you could.", street: true },
    flock: { name: "two hundred pigeons", beats: 3, push: 5, how: "with two hundred pigeons", starts: "Two hundred pigeons landed at once. {name} says he didn't tell them to.", ends: "The pigeons left. Gladys stayed a minute longer, looking at you.", win: "It belongs to the pigeons now. It's in their name." },
    honk: { name: "a lot of honking", beats: 2, push: 5, how: "by honking", starts: "Every car service in town is driving past it. Slowly. With the horn.", ends: "The horns stopped. Your ears are still going.", win: "You couldn't hear your own idea any more." },
};

/** What could go wrong, by the way it's done (and by what it is). `p` = the chance each beat while it's being decided;
 *  `hit` = what it takes off; `say` = the warning before, `then` = the news when it happens; `tie` = who takes it from there. */
export const RISKS = {
    permit: { p: 0, hit: 0, when: { permit: "none" }, say: "There's no permit. A man will come with a red paper, and tape.", then: "", tie: "" },
    bent: { p: 0, hit: 0, when: { permit: "bent" }, say: "Your cousin spelled \"permit\" with two T's.", then: "", tie: "" },
    forged: { p: 0.26, hit: 26, when: { how: ["town", "order"], mayor: false }, say: "You aren't the mayor. The mayor may notice.", then: "City Hall compared the signature. The real mayor doesn't dot it with a heart.", tie: "forgery" },
    family: { p: 0.12, hit: 4, when: { how: ["family"] }, say: "The Don will remember he helped you.", then: "One of the cousins came by. \"The Don says you're welcome.\" He said it twice.", tie: "owes" },
    nerve: { p: 0.16, hit: 10, when: { how: ["nerve"] }, say: "Nobody said yes. Somebody will ask who did.", then: "A man with a clipboard wants to know who said you could. You pointed at a tree.", tie: "asked" },
    backers: { p: 0.1, hit: 6, when: { how: ["backers"] }, say: "The people with the money will have suggestions.", then: "One of the backers has a suggestion. It's his nephew.", tie: "nephew" },
    crowd: { p: 0.12, hit: 7, when: { how: ["crowd"] }, say: "A crowd changes its mind by lunch.", then: "Half the crowd went home. It was the half with the megaphone.", tie: "fickle" },
    favour: { p: 0.08, hit: 3, when: { how: ["favour"] }, say: "Then you owe one back.", then: "Your favour called. It would like a favour.", tie: "owes" },
    chest: { p: 0.08, hit: 6, when: { how: ["town", "order"], mayor: true }, say: "It'll come up at the next election.", then: "Somebody asked at the town meeting what this is costing. Somebody else knew.", tie: "mood" },
    purse: { p: 0.06, hit: 3, when: { how: ["own"] }, say: "It's your money. It'll cost more than they said.", then: "There's an extra bill. It says MISC. in very neat handwriting.", tie: "bill" },
    danger: { p: 0.08, hit: 8, when: { tag: "danger", over: 1 }, say: "Somebody's going to get stuck, and it'll be somebody loud.", then: "Somebody got stuck. He's fine. He's been telling everybody he's fine for an hour.", tie: "stuck" },
    crush: { p: 0.08, hit: 5, when: { tag: "crowd", over: 2 }, say: "More people may come than there is street.", then: "Too many people came. Somebody started a line. Nobody knows what it's for, and it goes around the corner.", tie: "line" },
};

/** What they say when she answers their fight: [it worked, it didn't]. {name} = who she's talking to. */
export const REPLIES = {
    talk: [["You know what? Nobody ASKED me before. Fine.", "All right. But I'm going to keep the sign. It's a good sign.", "You talk like my sister. I never win with her either."],
        ["I heard you. I was hoping you'd stop.", "Very interesting. No.", "I'd say yes, but then what would I do on Thursday?"]],
    pay: [["This? This is a gift. I love gifts. What were we talking about?", "I never saw you, I never saw this, and I never saw it was exactly enough.", "Now THAT'S a point I hadn't considered."],
        ["You think I can be BOUGHT? …For THAT?", "I'm keeping it. I'm also still angry. Those are two separate things.", "I'm giving this to a good cause. It's my lawyer."]],
    late: [["A permit! With a stamp! I'm going to hold it for a minute before I file it.", "You could've had this on MONDAY. It's cheaper on Monday. It's always cheaper on Monday.", "I'm taking the red paper down. I'm keeping the tape."], []],
    night: [["The crew's working by flashlight. Everybody hammers when the train goes by.", "Nobody heard a thing. One lady heard a thing. She thinks it's her knee.", "They put socks on the hammers. It's the quietest noise you ever heard."],
        ["A flashlight came around the corner. It had a clipboard under it.", "You hammer at NIGHT? I sleep across the street. I sleep with one EAR.", "I taped a second red paper on top of the first one. And one on your foreman."]],
    change: [["Now why didn't you say that the FIRST time?", "That I can live with. I'll complain a little. For the exercise.", "Halfway! I came three quarters. But halfway."], []],
    court: [["The judge listened to you. TO you. I was wearing my good suit.", "I'm not suing any more. I'm keeping the folder. It has tabs.", "My lawyer shook your hand. He never shakes MY hand."],
        ["The judge nodded at me. I'm going to have it framed.", "I'll sue you some more. I've already paid for the parking.", "See you next time. Bring a sandwich, it runs long."]],
    lean: [["…I just remembered I have to be somewhere. Forever.", "No problem! There's no problem. Who said problem?", "I've decided I was never here."],
        ["Oh, you're THREATENING me? Sit. I'll get the others.", "I raised six boys. You're not even in the top six.", "Say it again, slower. My cousin's writing it down."]],
};

/** Lines that name what she picked: [for it, against it]. {gist} = "a pickle shop", "no more pigeons", "cheaper bagels" ({Gist} at the start) ·
 *  {where} = "on Avenue J". About half of what people say is one of these, so an idea feels answered and not only its kind. */
export const NAMED = {
    tenants: [["{Gist}? {Where}? Finally, somebody who takes the stairs.", "I told the whole building about {gist}. Through the pipes."], ["{Gist}. {Where}. And who's going to hear it? The third floor. I AM the third floor.", "I came here for a quiet life. Now it's {gist}."]],
    landlords: [["{Gist}. Lovely. I'll mention it in the lease, in a bigger font.", "{Gist}, {where}. I'm already measuring the closets again."], ["{Gist}? I'll see you in court. I like court. They have good chairs.", "Nobody rents a room for {gist}. I asked a room."]],
    shops: [["{Gist}! People will get hungry just talking about it.", "{Where}? That's two steps from my counter. ONE, if they're hungry."], ["{Gist}. {Where}. So I should just close now, or after lunch?", "First {gist}. Then what? Then who buys MY things? My wife?"]],
    paper: [["{Gist}. I couldn't have made it up, and I've tried.", "I need a photo of {gist}. I need a photo of the FACES."], ["{Gist}, {where}. I have questions. I have a list. The list has a list.", "\"{Gist}.\" I read it to my editor. I AM the editor. I sat down."]],
    inspector: [["{Gist}. I have a form for that. I've waited eleven years to use it.", "{Gist}, {where}. Finally, something I can measure."], ["{Gist}? Show me the paper. Any paper. Show me a NAPKIN.", "Under G, for {gist}. No. Nothing under G."]],
    captain: [["{Gist}. Good. That's one corner I can stop looking at.", "I sent a man to look at {gist}. He came back smiling. He's not a smiler."], ["{Gist}, {where}. I need more men. I need more WHISTLES.", "I had one quiet spot on the map. It was {where}. It WAS."]],
    family: [["{Gist}. My mother would've liked that. I'm told she already does.", "Tell her: {gist}, very nice. Tell her I said it slowly."], ["{Gist}. {Where}. And nobody thought to call. I have a phone. It's right here.", "I'm not upset about {gist}. Ask anybody. Ask them how I look when I'm not upset."]],
    union: [["{Gist}! I've got a man for that. I've got a man for the man.", "{Where}? We can be there by six. We'll start at nine."], ["{Gist}. And did anybody ask Local 37? I checked. Nobody asked Local 37.", "Forty people read about {gist} this morning. On their coffee break. They cut it SHORT."]],
    parents: [["{Gist}! That's a whole afternoon. Do you know what I'd give for a whole afternoon?", "{Gist}, {where}. I could cry. I'm packing snacks and crying."], ["{Gist}. Right {where}. Where the carpool turns. Did anybody LOOK?", "Now I have to explain {gist} to a four-year-old. He'll have follow-ups."]],
    kids: [["{Gist}?! Can we go? Is it open? What about NOW?", "I made a drawing of {gist}. It has a dragon. It's optional."], ["{Gist}? But WHY? No, but why? But why THAT?", "We had a meeting about {gist}. On the stoop. It was unanimous. It was no."]],
    pickle: [["{Gist}. I raised a glass. It was brine. I finished it.", "The barrel and I both say yes to {gist}."], ["{Gist}. And where is the pickle in it? WHERE is the PICKLE?", "They'll remember {gist} the way they remember sweet relish. With regret."]],
    birds: [["{Gist}! I told Gladys. She did the thing with her neck.", "{Where}? They fly right over it. They'll wave. They'll do something."], ["{Gist}. I'll have to tell them. How do I TELL them?", "They land {where}. Every day at four. And now it's {gist}."]],
    oldtimers: [["{Gist}. All right. My knee says yes, and my knee's never wrong.", "{Gist}, {where}. We had something like it in '51. It was better. This is fine."], ["{Gist}? {Where}? Over my beach chair.", "We put {gist} to a vote. It lost. The other choice was rain."]],
    drivers: [["{Gist}. I'll take people there. I'll tell them it was my idea.", "{Where}? I know a way. There's one way. I'll make it sound like more."], ["{Gist}. {Where}. So that's one more street I drive around.", "I explained {gist} to a passenger. He got out. We were moving."]],
    mayor: [["{Gist}! As I have always said. As of now.", "{Gist}, {where}. I'll need the big scissors. And the small scissors, for the photo."], ["{Gist}. I hear about it from the PAPER. I'm in the paper, on page nine.", "I'm setting up a committee about {gist}. It'll meet until you're tired."]],
    grump: [["", ""], ["{Gist}. Hm. No.", "{Where}, of all places. I sit there. I sit EVERYWHERE, but I sit there."]],
    ima: [["{Gist}! She thought of that by HERSELF. She was always like that. She once fixed a chair.", "I sent everyone a picture of {gist}. It isn't there yet. I sent the street."], ["", ""]],
};
/** More lines for what comes up most, so nobody repeats himself. [interest][tag] = [when more, when less] added to `want`. */
export const EXTRA = {
    captain: { crowd: [["I count people for a living. I've stopped at \"plenty.\"", "I've ordered more tape. The yellow kind. It's all I ever wanted, and it's never enough.", "Everybody's going to need the bathroom. EVERYBODY. Nobody thinks of that but me.", "I asked for backup. They sent a horse. The horse left."], []],
        shady: [["My report has a box for \"who approved this\". I drew a small sad face in it.", "I have to write this down now, and you KNOW how I spell.", "Somebody will ask me if I knew. Now I know. Thank you for that."], []],
        traffic: [["The siren's on. Nobody's moving. I'm only entertaining them.", "I gave a parked car a ticket for being the fastest one."], []] },
    inspector: { shady: [["Who signed it? A squiggle signed it. I know every squiggle in this town.", "I stamp things. That's what I am. And here I am, with a dry stamp.", "There's a line for this. You're not in it. You're not even in the BUILDING."], []],
        rule: [["Rule nine hundred and four. I've been saving that number.", "I'll laminate it. I laminate everything. I laminated my lunch once.", "A rule nobody's broken yet. Look at it. It's still shiny.", "I'll need a sign, a second sign, and a sign that says look at the sign.", "I'm going to read it out loud on the corner. With gestures."], ["If anybody can just DO things, what's the clipboard for? Soup?"]] },
    paper: { shady: [["Three sources. They all said \"I didn't say anything.\" In the same voice.", "I love a story with no paperwork. It means there's paperwork SOMEWHERE.", "They told me \"no comment\" so fast that I knew it was good."], []], silly: [["I'm putting it above the weather. Nothing goes above the weather.", "My typewriter laughed. It's electric, but still."], []] },
    union: { shady: [["If there's no list, my name's not on it. I like my name on a list.", "Cash and a handshake. Do you know what a handshake pays when you drop a pipe on your foot?", "I saw who's doing the work. One of them was wearing SANDALS."], []], jobs: [["We'll take it. Whatever it is. We've already started leaning on things.", "My brother-in-law's free. He's been free since March."], []] },
    kids: { fun: [["I'm going to do it TWICE. I'm going to do it till I'm sick, and then ONCE more.", "Is there a line? I'll stand in it even if it's not for that.", "This is better than recess. This is better than recess and SNOW."], []], rule: [["Is that a real rule, or a rule like \"don't run\"?", "How many rules are there? What happens when they run out?", "I only just learned the OLD ones.", "I asked who made it. They said \"a grown-up.\" It's always them.", "Can we vote? We voted. It's no."], []] },
    family: { shady: [["I didn't see it. I didn't see it so well that I'm sending flowers.", "She has a future, that one. I'm told it's in the back."], []], rule: [["A rule is a door. We know people who do doors.", "I asked my lawyer what it means. He said \"oy.\" That's forty an hour.", "My cousins just learned the last one. They had it on a card.", "I had a cousin who followed the rules. Nobody talks about him.", "I have nothing against rules. I have something against having to KNOW them."], []], fun: [["Let them dance. Somebody has to rent them the floor.", "I like to see people smile. It's when they stop counting."], []] },
    drivers: { traffic: [["I ate lunch at this light. I ate lunch YESTERDAY at this light.", "A man on foot passed me. He was going the other way. He came back. He passed me again."], []] },
    parents: { fun: [["They'll sleep tonight. Do you hear me? They will SLEEP.", "I'm not saying I'll go without the kids. I'm not saying I won't."], []] },
    shops: { crowd: [["They stand, they wait, they smell the oven. It's not a trap. It's an oven.", "I put out a second napkin holder. That's how serious this is.", "Four hundred people, and not one of them brought a sandwich. BEAUTIFUL."], []] },
};
for (const w in EXTRA) for (const t in EXTRA[w]) for (const k of [0, 1]) if (EXTRA[w][t][k].length) INTERESTS[w].want[t][k + 1] = [].concat(INTERESTS[w].want[t][k + 1], EXTRA[w][t][k]);
// (a line that starts with "@" is about the first face only — Ezzy is nine, the Zilber twins are not)
// CHILDREN AND FAMILY (golden rule 14: no child is ever a victim or part of a crime): nobody can pay or lean on these, in
// the menu, in act(), or in a row from anywhere else.
INTERESTS.kids.spare = INTERESTS.ima.spare = true;
