// features/landlady/people.js — 🫱 WHO LIVES IN HER HOUSES, as data (ci/polish-connect, roadmap 92 › rich play). One entry per tenant
// (the key = their number in realestate/data.js › TENANTS), each a short story told a chapter at a time, one beat a played day at
// most (rules.js). A chapter:
//   { id, job: "drip" | "fuse" | "goat" | "crib" | "paint"      something to put right with her own hands, in the house (jobs.js)
//     sms: their text · porch: what they say at the door · in: what they say once she's inside · done: when it's fixed
//     bucket: what they say when she tells them to live with it }
//   { id, sms, porch, q: the question, a: [ [button, { cost, mood, say, react, tale, gift, does }], … ] }     something to decide, at the door
// mood: 0 (packing) … 4 (theirs for life). Lines are the characters' own voice: short, funny, nothing holy, nobody real.
// {her} = the address. Nothing here pays a coin: a good landlady gets a tenant who is never away (rules.js › settled).

export const PEOPLE = {
    0: { short: "Shmerel", story: [
        { id: "drip", job: "drip", sms: "The faucet is dripping in G-sharp. I wrote a waltz to it. But the kitchen is now a lake.", porch: "You came! Bring shoes. Do you have other shoes?",
            in: "Listen. Drip… drip… drip. That's the chorus.", done: "It stopped. It's quiet. …I'll have to finish the waltz myself.", bucket: "A bucket! It dripped in G-sharp. Now it's a DRUM." },
        { id: "trumpet", sms: "Small thing. The whole block is in front of the house. They'd like to discuss my trumpet.", porch: "I play at six in the morning. That's when the trumpet is awake.",
            q: "Eleven neighbors signed a paper. What do I tell them?", a: [
                ["Play in the basement", { mood: 1, say: "The basement! It has an ECHO. The mice will finally hear culture.", react: { kind: 1 } }],
                ["Buy the block earplugs · 40", { cost: 40, mood: 2, say: "You bought THEM earplugs? For ME? Nobody ever chose the trumpet before.", react: { kind: 1, wild: 1 }, tale: "earplugs" }],
                ["No trumpet before nine", { mood: -1, say: "Nine. Fine. At nine the day is already old.", react: { trusted: 1 } }]] },
        { id: "goat", job: "goat", sms: "I asked about a mini-goat. You didn't say no. She is not so mini.", porch: "She was THIS big on Tuesday. She ate the lease. So legally…",
            in: "That's Bissel. She's in the living room. Now some of the living room is in Bissel.", done: "She's going back to the farm. She licked the door. That means goodbye. Or salt.", bucket: "She can STAY? Bissel, say thank you. …She ate the thank-you card." },
        { id: "gig", sms: "News! A real band asked for me. The Thirsty Scholar, Thursday. Come by, I need to ask you something.", porch: "They want a trumpet. ME. Eleven neighbors wrote the letter of recommendation.",
            q: "What do I wear to be famous?", a: [
                ["Something clean", { mood: 1, say: "Clean! That's the kind of advice you can't get from a goat." }],
                ["Here, buy a jacket · 90", { cost: 90, mood: 2, say: "A jacket! With SLEEVES! I'm never leaving this house. I mean it. I'm staying forever.", react: { kind: 2 } }]] },
    ] },
    1: { short: "Mrs. Feigenbaum", story: [
        { id: "fuse", job: "fuse", sms: "Darling, the lights went. I only had on the urn, the other urn, the oven, the plata and a small heater. And the big heater.", porch: "Come in, come in. Mind the dark.",
            in: "It's very romantic in here. I'm seventy-eight. I don't need romantic. I need the oven.", done: "OVEN! The oven is ON! Sit, it needs forty minutes.", bucket: "Candles? At my age? Fine. I'll cook by smell." },
        { id: "wall", sms: "Darling, a question about a wall. Is it an important wall?", porch: "I moved the kitchen a little. To the left. Into the bathroom.",
            q: "The wall is in the way of my table. The table seats twenty. May I?", a: [
                ["Take down the wall · 150", { cost: 150, mood: 2, say: "She said YES! Moish, bring the big hammer! …He's been standing here since Monday.", react: { kind: 1 } }],
                ["The wall stays", { mood: -1, say: "It stays. So half my guests will hear about the kugel through a wall. Lovely." }],
                ["Seat ten in each room", { mood: 1, say: "Two tables. Two kugels. You're a genius and you're too thin." }]] },
        { id: "blima", sms: "Come by, I have to tell you something about a certain lady with pearls. Not in writing.", porch: "Blima Luxenbaum. We were in sixth grade together. She measured the desks.",
            q: "She wants your houses. All of them. You want to know how to beat her?", a: [
                ["Tell me", { mood: 1, know: "blima", say: "When she's at the end of her money, she touches the pearls. In sixth grade it was a ribbon. She lost a lunch to me that way." }],
                ["I play fair", { mood: 1, say: "Fair! With Blima! …She'll eat you with a spoon. I'll be here with soup." }]] },
        { id: "tin", sms: "Don't make supper.", porch: "You own this house, and I never fed you in it. I'm ashamed.",
            q: "So. A little something for home.", a: [
                ["Thank you, Mrs. Feigenbaum", { mood: 2, gift: "kugel", say: "Return the tin. The house you can forget. The TIN you return." }]] },
    ] },
    2: { short: "The bochur", story: [
        { id: "drip", job: "drip", sms: "hi its the bochur. is it normal if the kitchen is wet. asking for the kitchen", porch: "I put cereal on it. It didn't help. Now it's wet cereal.",
            in: "We drew straws for who should call you. Then we drank through the straws.", done: "WOW. You just… turned it? With a TOOL? Can you come to the dorm?", bucket: "A bucket. Okay. That's also our salad bowl." },
        { id: "eleven", sms: "hi. so i have a guest. ok eleven guests. they're very quiet when they sleep", porch: "They missed the bus. In September.",
            q: "They fold! They take up almost no room if you stack them. Can they stay?", a: [
                ["Until Sunday", { mood: 1, say: "SUNDAY! She said Sunday! …Which Sunday?", react: { kind: 1 } }],
                ["Bunk beds · 120", { cost: 120, mood: 2, say: "BEDS! Guys! With LADDERS! You're the best landlady in the whole of Midwood!", react: { kind: 2 }, tale: "bochurim" }],
                ["Out. All eleven", { mood: -1, say: "Okay. They're going. …One of them is under the sink. He's shy.", react: { trusted: 1 } }]] },
        { id: "fuse", job: "fuse", sms: "hi. eleven phone chargers and one waffle maker. it's dark now", porch: "We counted. It was twelve chargers. The waffle was worth it.",
            in: "Don't step there. That's Yanky. He fell asleep when the light went out. He thought it was bedtime.", done: "LIGHT! Who wants waffles?", bucket: "It's fine. We know where everything is. It's all on the floor." },
        { id: "engaged", sms: "HI. I'M ENGAGED. can you come i dont have a tie", porch: "Her name is Shana! She has a JOB! She asked where I live and I said I have a landlady!",
            q: "We looked at eight apartments. Can we stay here? She'll make me fold things.", a: [
                ["Stay. Mazel tov!", { mood: 2, say: "We're staying! I'll buy a plate! I'll buy TWO plates!", react: { kind: 2 }, tale: "engaged" }],
                ["Mazel tov, and a tie · 30", { cost: 30, mood: 2, say: "A tie! It's already tied! You thought of EVERYTHING!", react: { kind: 2 }, tale: "engaged" }]] },
    ] },
    3: { short: "The Kleins", story: [
        { id: "paint", job: "paint", sms: "Hi!! We LOVE the house!! Would you hate us if we painted?? We have a LIST!!", porch: "It's down to three colors! Out of ninety! We only cried twice!",
            in: "You choose! We can't! We've been married four months and this is our first emergency!", done: "It's PERFECT. We're going to have it on the cards. All the cards.", bucket: "White is a color! It's a great color! We'll be brave!" },
        { id: "crib", job: "crib", sms: "Hi!! We have NEWS!! And a box!! The box has no instructions!!", porch: "A BABY! We're having a BABY! …And this is the crib. It came in forty pieces. We found thirty-nine.",
            in: "He read the instructions. They're in Swedish. He read them anyway.", done: "It's standing! It's really standing! …What's that screw?", bucket: "The baby can sleep in the drawer! People did that! We read it on a card!" },
        { id: "bigger", sms: "Hi!! We have to ask you something and we're both crying!! It's fine!!", porch: "With the baby, and the cards, there's no room. We don't want another landlady!",
            q: "Do you have something bigger? Or… is there a way to stay?", a: [
                ["Move to my other house", { needs: "bigger", mood: 2, does: "bigger", say: "ANOTHER one?! You have ANOTHER one?! We're moving! Out of here! Into you!", react: { kind: 2 } }],
                ["Shelves up to the ceiling · 110", { cost: 110, mood: 2, say: "UP! We never thought of UP! The cards can live near the ceiling!", react: { kind: 1 } }],
                ["Babies are small", { mood: 0, say: "That's TRUE! They ARE small! …For how long?" }]] },
        { id: "born", sms: "SHE'S HERE!! She looks like both of us and also like a potato!! COME!!", porch: "Shh. She's asleep. She's been asleep for NINE SECONDS.",
            q: "We wanted to ask you first. What do you think of the name Lulu? As a middle name.", a: [
                ["I'm crying. Yes", { mood: 2, say: "She smiled! It was gas! But it was gas for YOU!", react: { kind: 2 }, tale: "namesake" }],
                ["One is enough for Brooklyn", { mood: 2, say: "You're right. We'll call her Bracha. But in this house she's the OTHER Lulu.", react: { kind: 1 }, tale: "namesake" }]] },
    ] },
    4: { short: "Dr. Gross", story: [
        { id: "lollipop", sms: "There are nine children on your porch with signs. One is spelled wrong. Please advise.", porch: "I banned lollipops on the block. Medically I was right.",
            q: "They're chanting. 'TWO, FOUR, SIX, EIGHT, WE DON'T WANT TO FLUORIDATE.'", a: [
                ["Give them sugar-free ones", { mood: 1, say: "Sugar-free. They'll hate them. But quietly. Brilliant." }],
                ["Side with the children", { mood: -1, say: "I see. When they are forty, they will all be my patients.", react: { kind: 1, wild: 1 }, tale: "lollipop" }],
                ["Free checkups on the porch · 60", { cost: 60, mood: 2, say: "Nine children. Eleven cavities. One of the signs was MADE of candy. Thank you.", react: { trusted: 1, kind: 1 } }]] },
        { id: "fuse", job: "fuse", sms: "The power is out. I was in the middle of something. So is the patient.", porch: "He's in the living room. He can't talk. It's the nicest he's been.",
            in: "Work quickly. He's been saying 'aah' since two o'clock.", done: "Power. Thank you. Mr. Pinter thanks you too. He said 'ooh'.", bucket: "I'll finish by hand. Don't tell him. He heard. He's running." },
        { id: "drip", job: "drip", sms: "A drip. Untreated, it becomes a leak. Then a root canal.", porch: "I diagnosed the faucet. It's the washer. It's always the washer.",
            in: "I would do it myself, but these hands are insured.", done: "Clean work. You'd have made a good hygienist. I don't say that to people.", bucket: "A bucket is what people say BEFORE they lose the tooth." },
        { id: "favor", sms: "I sit on a committee at the hospital. Come by. It concerns a bill you haven't had yet.", porch: "You don't floss. But you come when it leaks.",
            q: "The next time you're in the ER, and you will be, I've seen you drive: it's on me.", a: [
                ["That's so kind", { mood: 2, does: "hospital", say: "It isn't kind. It's prevention. Drive slower. And floss." }]] },
    ] },
    5: { short: "Mr. Fruchter", story: [
        { id: "stop", sms: "I put a small bus-stop sign in front of the house. For the feeling. Now there are people.", porch: "They've been waiting since eight. I didn't have the heart.",
            q: "There's no bus here. What do I tell them?", a: [
                ["Tell them it's late", { mood: 2, say: "Late! They NODDED. They're happy. It's the most real stop in Brooklyn.", react: { wild: 1 }, tale: "busstop" }],
                ["Take down the sign", { mood: -1, say: "End of the line. Everybody off. …One lady asked for a transfer. I gave it to her." }],
                ["Put out a bench · 50", { cost: 50, mood: 2, say: "A BENCH! Now they're not waiting for a bus. They're just sitting. That's a park!", react: { kind: 1 }, tale: "busstop" }]] },
        { id: "fuse", job: "fuse", sms: "Attention passengers. We are being held in the dark. I don't know why.", porch: "Watch your step. Doors open on the left. The left is the closet.",
            in: "In forty years I never lost the lights. On the bus I had a fella for that.", done: "And we're moving! Thank you for your patience!", bucket: "Ladies and gentlemen, there is another house directly behind this one." },
        { id: "drip", job: "drip", sms: "We have a small situation in the kitchen. Use the rear door.", porch: "It's a drip. I announced it. It kept dripping.",
            in: "Next stop, the sink.", done: "Dry as Ocean Parkway in July. Beautiful work, driver.", bucket: "I'll put out the orange cone. I kept the cone." },
        { id: "route", sms: "Come by at the end of your route.", porch: "I drew you something. It's a map. Every house you own, in order, with the lights timed.",
            q: "Forty years I know these streets. It should go to somebody.", a: [
                ["I'll keep it in the car", { mood: 2, say: "Then I retired properly. Tell people Fruchter made it. F, R, U…", react: { trusted: 1 } }]] },
    ] },
    6: { short: "Morah Shprintza", story: [
        { id: "scales", sms: "A neighbor has complained about scales. I hope he means the piano.", porch: "Nineteen children. One of them is talented. I don't tell the other eighteen.",
            q: "He says it's the same song all day. It IS the same song. What can I do?", a: [
                ["Teach them a second song", { mood: 2, say: "A second song! In thirty years nobody asked for one. …Do you know one?" }],
                ["Invite him for a lesson", { mood: 2, say: "He came. He's child number twenty. He's worse than all of them. He's so HAPPY.", react: { kind: 1 }, tale: "scales" }],
                ["Felt on the walls · 80", { cost: 80, mood: 2, say: "You can hear nothing! I waved at him through the window. He waved back! First time!", react: { kind: 1 } }]] },
        { id: "goat", job: "goat", sms: "One of the parents paid me in goat. I didn't know that was possible.", porch: "She came in for the lesson and never left. She prefers the low notes.",
            in: "Please. Not the sheet music. Not the SHEET MUSIC.", done: "Peace. She was my second-best student.", bucket: "She stays? Then she practices. Everybody here practices." },
        { id: "drip", job: "drip", sms: "The faucet drips. Not in time. That's what I can't bear.", porch: "It speeds up in the middle. Like all of them.",
            in: "One, two, three, DRIP. You hear? It rushes.", done: "Silence. Four full bars of it. Thank you.", bucket: "A bucket. Now it rushes AND it echoes." },
        { id: "recital", sms: "The recital is today. We're one page-turner short.", porch: "It's nineteen times the same song. The parents know. They brought pillows.",
            q: "You'll turn the pages. There's only one page. You'll turn it with FEELING.", a: [
                ["With feeling", { mood: 2, say: "A father cried. He said it was the page. You turned it like you meant it.", react: { kind: 2 }, tale: "recital" }],
                ["Can I play instead?", { mood: 2, say: "You played it backwards. Nobody has ever played it backwards. They stood UP.", react: { wild: 1, kind: 1 }, tale: "recital" }]] },
    ] },
    7: { short: "Gitty", story: [
        { id: "heads", sms: "The mailman ran. He left the mail AND the bag. It's the heads in the window.", porch: "They're wig stands! They have no faces! …I see now. That's the problem.",
            q: "So what do I do with forty heads?", a: [
                ["Draw smiles on them", { mood: 1, say: "Forty smiles. He ran FASTER. But the kids love it.", react: { wild: 1 }, tale: "heads" }],
                ["A curtain · 45", { cost: 45, mood: 2, say: "Now you see only shapes. Forty shapes, not moving. …I'll think about the lamp." }],
                ["Turn them around", { mood: 1, say: "The backs! Very elegant. It looks like a concert from the stage." }]] },
        { id: "fuse", job: "fuse", sms: "Six hair dryers and a wedding in two hours. NO LIGHTS. RUN.", porch: "The mother of the bride is half curly. HALF.",
            in: "She's calm now. That's worse. Hurry.", done: "Dryers! On! All six! You just saved a wedding and a family.", bucket: "So she'll go half curly. I'll say it's from Paris." },
        { id: "paint", job: "paint", sms: "The light in here makes blond look green. I need a different wall.", porch: "A lady paid for honey blond. In my living room she was a lime.",
            in: "Pick with your heart. Then I'll tell you if your heart is wrong.", done: "Look at that. Now everybody's ten years younger. Except Mrs. Pinter.", bucket: "Green it is. I'll tell them it's the season." },
        { id: "regular", sms: "Come. Sit. Bring your head.", porch: "Everybody asks who my landlady is. I can't say 'the one with THAT hair' forever.",
            q: "I'm doing it for free. I'm doing it for ME.", a: [
                ["Do your worst", { mood: 2, does: "hair", say: "Turn. Turn. …Now I can tell people where I live." }]] },
    ] },
    8: { short: "Cousin Nuchem", story: [
        { id: "drip", job: "drip", sms: "Cuz! The sink is doing a thing. I'd fix it, but I'm lying down.", porch: "I got up to tell you. That's my part done.",
            in: "It's behind you. No. By the water.", done: "See? You're a natural. I supervised.", bucket: "A bucket. I respect that. That's how I would do it." },
        { id: "late", sms: "Cuz. About the rent. Do you want the good news or the short news?", porch: "I had it. In my hand. Then there was a sale on recliners.",
            q: "It's family. You wouldn't. …Would you?", a: [
                ["Pay when you can", { mood: 2, say: "I knew it! I told the recliner you'd say that!", react: { kind: 1 } }],
                ["Then I take the recliner", { mood: -1, say: "…I'll have the money by four. Don't touch her.", react: { trusted: 1 } }],
                ["I'm telling Ima", { mood: 1, say: "Don't tell your mother. Here. Here it is. It was in my shoe the whole time.", react: { wild: 1 } }]] },
        { id: "goat", job: "goat", sms: "Cuz. Is a goat a pet or a guest? It's about the lease.", porch: "She followed me home. Nobody ever followed me home.",
            in: "She's on the recliner. We have an understanding. She doesn't.", done: "Bye, Bissel. You were the best roommate I ever had. You were the only one who ate less.", bucket: "She stays! We're both between things." },
        { id: "job", sms: "Cuz. Sit down. I have a JOB.", porch: "Mattress tester. They came to ME. They'd heard.",
            q: "First paycheck. I want to pay you back for everything. How much is everything?", a: [
                ["Keep it. Buy a table", { mood: 2, say: "A table! Then people can come over! Then I'll have to stand up! …Worth it.", react: { kind: 2 }, tale: "nuchem" }],
                ["Bring it to Ima", { mood: 2, say: "She CRIED. Then she gave me soup. Then she asked when I'm getting married.", react: { kind: 1 }, tale: "nuchem" }]] },
    ] },
    9: { short: "Mrs. Luxenbaum", story: [
        { id: "marble", job: "drip", sms: "Sweetie. The faucet drips. In MY buildings nothing drips. In my buildings there was also no water.", porch: "I'm not complaining. I'm giving you the chance to be excellent.",
            in: "I would never have fixed this. I would have raised the rent and called it a fountain.", done: "You came yourself. With a wrench. …I'm beginning to see how I lost.", bucket: "A bucket. NOW you're a landlady." },
        { id: "tape", sms: "Come by. I'm cleaning out my handbag.", porch: "Forty years I carried this. I measured half of Midwood. Never once was anything big enough.",
            q: "Take it. The tape. Measure something you already have.", a: [
                ["I'll take good care of it", { mood: 2, say: "Good. Now go away, sweetie. I have a pie in YOUR oven.", react: { kind: 2 } }]] },
    ] },
};
export const BLIMA = 9;

/** What a handyman says he'll do about it (jobs.js: the other way to fix something). */
export const HANDYMAN = { name: "Moish Fix-It", cost: { drip: 45, fuse: 45, goat: 60, crib: 40, paint: 55 }, say: "Moish came. He looked at it, he sighed, he fixed it, he sighed again." };
export const ASK = { self: "Do it myself", pay: n => `Call Moish Fix-It · ${n}`, leave: { drip: "Put a bucket under it", fuse: "Light a candle", goat: "The goat can stay", crib: "Use a drawer", paint: "Leave it white" } };
/** She never came: they managed. */
export const LAPSE = { job: ["I fixed it myself. With gum. Don't look at it.", "My brother-in-law came. It's worse. But it's quiet."], talk: ["Never mind about before. We worked it out. We yelled."] };
/** Over their head as she walks up: they saw her. (What it's about is the first thing they say when she stops.) */
export const HAIL = ["Lulu! Here! Over here!", "There you are! I've been waving at everybody.", "Lulu! One minute! It's one minute!", "You came! I told them she'd come.", "Psst! Lulu!", "Is that her? That's her. LULU!"];
export const LEFT = "I found another place. It's not you. It's a little bit you. The key is under the mat.";
export const SETTLED = "I told the realtor: stop calling me with other houses. I'm home.";
