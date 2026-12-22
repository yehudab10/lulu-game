// features/comedy/data.js — 🎤 THE POTATO CELLAR: every word of it. The house's jokes are about parking, mothers-in-law, taxes, group chats and one old joke
// nobody has ever heard the end of: never about a real person, politics, somebody's health, or what somebody is. (Pure data: show.js makes the evening of it.)
const Q = (() => { try { return new URLSearchParams(location.search); } catch (e) { return new URLSearchParams(""); } })();
/** `?comedy=0` = off. */
export const SWITCH = { on: Q.get("comedy") !== "0" };
export const ROOM = "potatoCellar", NAME = "the Potato Cellar";
/** A drink · how many you have to have · hiding from Perl works this often (each time she finds you it's one drink more) */
export const BAR = { price: 8, min: 2, hide: 0.45, after: 11 };

// a joke = [setup, …, punch]; the laugh (0 … 1) is the number at its end. hk = [somebody shouts, the answer]
export const COMICS = [
    { id: "shloimy", name: "Shloimy Shpot", key: "npcMan", colors: { Top: "#1565C0", Bottom: "#263238", Hair: "#4E342E" }, ink: "#90CAF9", voice: { f: 135, size: 1 }, intro: "He's been circling the block since six. Please welcome… Shloimy Shpot!",
        set: [["I live in Flatbush. I've been looking for parking since Purim.", "I don't live at HOME anymore. I live on the BLOCK.", 0.7],
            ["Last week I finally found a spot. Beautiful. Right between two driveways.", "My wife says, \"So where is it?\"", "I said, \"Queens.\"", 0.9],
            ["I couldn't take it. I sold the car.", "I kept the spot.", 0.8],
            ["I put a folding chair in it. Tuesday a man offers me two thousand dollars.", "For the CHAIR.", 0.75],
            ["My son got married in Lakewood. The hall had parking for four hundred cars.", "I cried. Everybody thought it was about the couple.", 1],
            ["That's my time. I have to go.", "Not because of the light. Somebody's LEAVING!", 0.95]],
        hk: [["Take the bus!", "The BUS has a spot. I asked. It doesn't share."], ["Get a bike!", "I have a bike. It's parked. In the Bronx."], ["My uncle has a garage!", "Nobody move. Sir. What's your uncle's NAME?"]] },
    { id: "fruma", name: "Mrs. Fruma Blitz", key: "npcWoman", colors: { Top: "#6A1B9A", Bottom: "#212121", Hair: "#8D6E63" }, ink: "#CE93D8", voice: { f: 235, size: 1 }, intro: "She has four daughters-in-law, and they're all sitting in the back. Mrs. Fruma Blitz!",
        set: [["I have four daughters-in-law. I love them all the same.", "There's a list. But I love them all the same.", 0.8],
            ["And I never give advice. Never. I sigh.", "One sigh is the soup. Two sighs is the curtains.", "Three sighs, she's having company. It's me.", 0.95],
            ["My son says, \"Ma, please. Call before you come over.\"", "So I called. From the kitchen.", 0.9],
            ["She made my kugel. She says, \"It didn't come out. I did exactly what you told me.\"", "I said, \"Well. THERE'S your mistake.\"", 0.85],
            ["I asked my grandson who he loves more, me or the other bubby. He says, \"The other bubby has a pool.\"", "Six years old. I'm so proud. He's going to be a LAWYER.", 0.9],
            ["You've been lovely. You all look thin. There's kugel by the door.", "I counted the pieces.", 0.95]],
        hk: [["My mother-in-law is NICE!", "She's sitting next to you, isn't she."], ["Louder!", "I don't raise my voice, darling. I lower my opinion."], ["Read us the list!", "You're not on it. …You are now."]] },
    { id: "zalmy", name: "Zalmy Berger-Bergman", key: "npcMan", colors: { Top: "#78909C", Bottom: "#37474F", Hair: "#212121" }, ink: "#B0BEC5", voice: { f: 112, size: 1.1 }, intro: "By day, he's an accountant. By night, he's also an accountant. Zalmy Berger-Bergman!",
        set: [["Good evening. I'm an accountant.", "That was the exciting part.", 0.8],
            ["My wife said, \"Zalmy, let's do something dangerous this year.\"", "So we filed late.", 0.95],
            ["A man came to my office with a shoebox. He says, \"That's my whole business.\" I open it.", "Shoes.", 1],
            ["We went to a hotel. All you can eat. I did the math. To break even, I needed eleven hundred dollars of potatoes.", "I'm four potatoes short. I'm going back.", 0.85],
            ["My children asked for an allowance. I said, \"You're the DEDUCTION.\"", "They're seven and nine. They've hired somebody.", 0.9],
            ["That's my time. I know it's my time.", "I'm billing you for it.", 0.85]],
        hk: [["BORING!", "Thank you. May I use you as a reference?"], ["Tell a JOKE!", "That was four. I kept the receipts."], ["Can you do my taxes?", "I saw you pay for parking with a check. No."]] },
    { id: "baila", name: "Baila from 3B", key: "npcWoman", colors: { Top: "#00897B", Bottom: "#263238", Hair: "#5D4037" }, ink: "#80CBC4", voice: { f: 265, size: 0.95 }, intro: "She's in forty-one group chats, and you're in six of them. Baila from 3B!",
        set: [["My building has three group chats. One for the building. One for the building without Mrs. Klein.", "The third one is just Mrs. Klein.", 0.95],
            ["Somebody wrote, \"Whose stroller is in the lobby?\" Two hundred messages. Nobody knows.", "It's been there four years. It gets MAIL.", 0.9],
            ["My daughter's class chat. I ask, \"What's the homework?\" Thirty mothers answer. One of them sends a recipe for brisket.", "We did the brisket. She got an A.", 1],
            ["My husband isn't in the chats. He comes home and says, \"So, what's new?\"", "What's NEW? Sit down. Take water.", 0.8],
            ["Once I left a chat by accident. My mother called. My sister called.", "A man from MONSEY called. He says, \"Are you okay? What did Mrs. Klein do?\"", 0.95],
            ["I have to go. My phone's been buzzing this whole time.", "It's all of you. You're already discussing me.", 0.9]],
        hk: [["Who's Mrs. Klein?", "SHHH! Second table. Don't look. Don't LOOK!"], ["Put the phone away!", "I did. This is the OTHER one."], ["Add me!", "You're added. You're muted. Welcome to the building."]] },
    { id: "heshy", name: "Uncle Heshy", key: "npcMan", colors: { Top: "#8D6E63", Bottom: "#3E2723", Hair: "#ECEFF1" }, ink: "#FFE082", voice: { f: 122, size: 1.15 }, intro: "He's been telling the same joke for forty years. Tonight, maybe, the end. Uncle Heshy!",
        set: [["So. A man walks into a bakery.", "No. It was a hardware store.", 0.7],
            ["He says to the man, \"Do you have rugelach?\"", "In a HARDWARE store. So that's already funny.", 0.75],
            ["The man looks at him. And he says…", "He says…", "It was a TUESDAY. That's important.", 0.9],
            ["He says, \"Rugelach? Mister, we have them in two sizes.\"", "No. That's the END. Forget you heard that.", 1],
            ["So a man walks into a hardware store…", "My brother-in-law tells it better.", 0.85],
            ["Forty years I'm telling this joke.", "One day I'd like to be there when it's over. Good night!", 1]],
        hk: [["It was a SHOE store!", "Were you there? …Was I there? Who was THERE?"], ["We KNOW this one!", "Then you finish it. Please. I'm begging you."], ["Tell another one!", "There's ANOTHER one?"]] },
];
export const MC = { id: "mc", name: "Shlomo Mishkin", ink: "#FFD54F", voice: { f: 150, size: 1.05 }, colors: { Top: "#C62828", Bottom: "#212121", Hair: "#212121" },
    hello: ["Welcome to the Potato Cellar! It's a cellar. The potatoes are real. The comedy we're working on.", "Welcome to the Potato Cellar! Two-drink minimum. One-potato maximum. That's Mr. Gross's rule, it's his potatoes.", "Good evening! If you fell down the stairs coming in: that's the biggest laugh we had all week."],
    next: ["Give him a hand! He needs both of his for the wheel.", "Mrs. Blitz, everybody! Laugh louder, she's still in the room.", "Zalmy, everybody! He'll be sending each of you a statement.", "Baila, everybody! It's already in the chat.", "Uncle Heshy! …Did anybody get the end? No? Next year."],
    open: ["The microphone's open! Anybody can come up! That's what worries me.", "Open mic! If you ever said \"I should do this\" at a wedding: you shouldn't. Come up!"],
    talk: "You want to go up? Everybody wants to go up. Coming DOWN is the part they remember.", up: "She's up there now. Laugh. Then we'll talk.", who: { big: "It's a bus from Lakewood tonight. They like it BIG.", dry: "Forty accountants. They hate noise. Keep it DRY.", sweet: "The ladies from Boca are in. Be a sweetheart." },
    intro: "Our next comedian is brand new. Be nice. …I'm asking. Lulu!", strike: ["You have so much to SAY! Come say it up here. There's a light and everything.", ["I'll go up", "I'll be quiet"]],
    after: { die: ["You know what I liked? How you left.", "Somebody laughed! …He says he was choking on a peanut. He's fine now."], poor: ["Not bad. Not good. But not bad. My mother says hello.", "They were WITH you. You were somewhere else, but they were with you."], good: ["They laughed! At the right parts! Do you know how RARE that is?", "Good. GOOD. Mr. Gross smiled. We thought it was gas."], kill: ["You KILLED! The potatoes are crying. Potatoes don't cry, that's onions!", "They won't leave! I turned on the LIGHTS and they won't leave!"] },
    paid: "Next time, I'm paying you. Not a lot. But in MONEY.", light: "The light, Lulu! The LIGHT! …That's a yes, darling. Off." };
export const PERL = { name: "Perl (two-drink minimum)", ask: ["Two-drink minimum, sweetie. What'll it be?", "You're sitting. If you're sitting, you're drinking. Two."], opts: ["Two seltzers", "I'm not thirsty", "Look under the table"], not: "Nobody's thirsty, darling. It's not a THIRST. It's a MINIMUM.", notOpts: ["Fine. Two seltzers", "I'll stand, then"], thanks: ["Two seltzers. One's for you, one's for the minimum.", "There you go. Don't shake them. The last one shook them."], hid: "She stands there a while. She sighs. She goes to table six.", found: "I see your shoes, sweetie. That's THREE drinks now.", broke: "No coins? Then you wash. …Sit, sit. I'm joking. I'm not joking. Stand in the back.", out: "Standing's free. The wall is extra. I'm joking. Stand." };
export const HAND = ["Ha!", "HA!", "Oy, that's true.", "That's my WIFE!", "It's true! It's TRUE!", "Two sizes…"], QUIET = ["…", "*a chair*", "*somebody chews*", "Is this the comedy?"];

// ── HER five minutes: a premise and three ways to end it (big · dry · sweet: who's in the house decides which one is right) ──
export const STYLE = ["big", "dry", "sweet"];
export const HERS = [
    ["My Ima says I should get a real job.", "So I drove a BUS! Through a CAR WASH! With the windows DOWN!", "I told her I have eleven. She said, \"A real one.\"", "Then she packed me lunch. For all eleven of them."],
    ["I drive a minivan.", "Nine seats, ONE door that opens! Everybody gets out through ME!", "Nobody buys a minivan. It's assigned to you.", "There's a cookie under the seat from 2019. I visit it."],
    ["I got pulled over on Route 9.", "He says, \"Do you know how fast you were going?\" I said, \"FASTER THAN YOU!\"", "He says, \"Do you know how fast you were going?\" On Route 9? Nobody's ever gone.", "I said, \"You look tired.\" He cried. I drove him home."],
    ["My neighbor makes cholent.", "Thursday he LIGHTS it! Friday the BUILDING leans!", "It's not a recipe anymore. It pays rent.", "He gives me a bowl every week. I have nine of his bowls. I'm scared to say."],
    ["I was in a musical. I played a radiator.", "I hissed so HARD, the front row took off their COATS!", "The critic said I was warm.", "My Ima brought me a sweater. I was a RADIATOR."],
    ["I went to the supermarket for a milk.", "I came out with a KAYAK! And a SECOND kayak! It was two for ONE!", "That was Tuesday. I'm still in the line.", "The lady behind me had one onion. I let her go first. She had forty coupons. We're friends now."],
    ["People say New Yorkers aren't friendly.", "A man SCREAMED at me for ten minutes! Then he helped me PARK!", "Somebody said \"excuse me\" once. We reported it.", "A lady fell asleep on my shoulder on the Q. I went to Coney Island twice. She looked comfortable."],
    ["My phone counts my steps.", "Yesterday, forty THOUSAND! I was chasing the ICE CREAM TRUCK!", "Yesterday, six. It asked if I was still there.", "I walk with my Zeidy. He doesn't have a phone. I give him half of mine."],
];
export const HECKLE = [
    ["\"My CAT is funnier than you!\"", "Bring the CAT! I'll SIT! I'm TIRED!", "I met your cat. He left early, too.", "I believe you. What's his name? …A hand for Pickle, everybody."],
    ["\"When's the FUNNY part?\"", "It was EARLIER! You were CHEWING!", "You're in it.", "Soon, darling. Drink your seltzer. I'll wave."],
    ["\"I want my money back!\"", "It's a FREE SHOW! They LIED to you on the STREET!", "It was free. So is the door.", "Come see me after. We'll split a potato."],
];
export const STREET = { who: "Yanky (you like comedy?)", label: "🎟️ \"You like comedy?\"", door: "🥔 The Potato Cellar", short: "COMEDY", shut: "🔒 The cellar's closed. The potatoes are resting.",
    call: ["You like comedy? Free show!", "Comedy tonight! Downstairs! Watch your head!", "You! You have a comedy FACE!", "Free tickets! They're free! WHY are you running?"],
    ask: ["You like comedy? Free show. Tonight. Now. It started. It's always starting.", "Do you like to laugh? Do you like potatoes? I have ONE place for you."], opts: ["Is it really free?", "I have a cousin who's funny", "No, thank you"],
    free: "The SHOW is free. There's a chair. The chair has a minimum. Go down, watch your head, tell them Yanky sent you. They won't care.", cousin: "Everybody has a cousin. He's on at nine. Don't tell him you know me.", no: "Nobody likes comedy! Eleven years I'm standing here! NOBODY!" };
