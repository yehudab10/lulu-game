// features/timessq/lines.js — what the costume hustlers say (hustlers.js), Kalmen who rents the suits out and the people who want a picture (corner.js).
// Every one of them is a grown-up at work. Nobody bothers a child, nobody touches anybody, nobody works on Shabbos.
export const WHO = {
    shmutz: { name: "Shmutz", who: "🟥 SHMUTZ", emoji: "🟥", color: "#C62828",
        pitch: ["*wheeze* …Picture? *wheeze* Picture with Shmutz?", "Hug? No hug? Picture? One second. My knee.", "It's a hundred and four degrees in here, sweetheart. Take the picture."],
        ask: p => `Beautiful. *wheeze* That's ${p} coins. Shmutz has a mortgage.`,
        ok: ["God bless you. Shmutz can fix the zipper.", "*tips an imaginary hat, loses an ear tuft*"],
        less: ["…Fine. FINE. Shmutz has done worse for less.", "Take it. Shmutz is too hot to argue."], counter: p => `Two?! In this HUMIDITY? ${p}. Shmutz's last word.`,
        sour: ["Run! Run from Shmutz! I can't chase you, my LEGS are RENTED!", "I was in it! I SMILED! Under here, I SMILED!", "You know what's inside this suit? DISAPPOINTMENT."], home: ["…forget it. My stop's here."] },
    liverty: { name: "Statue of Liver-ty", who: "🗽 LIVER-TY", emoji: "🗽", color: "#5E9A85",
        pitch: ["Give me your tired, your poor, your five-dollar bills.", "Picture with a landmark? I'm open till nine.", "Don't touch the liver. The liver is real."],
        ask: p => `Liberty is free. The PICTURE is ${p}.`,
        ok: ["The harbor thanks you.", "You're a real patriot. Here, smell the liver."],
        less: ["For you? A discount. Don't tell France.", "Sold. My arm's been up since seven."], counter: p => `I stand here with a FORK in the AIR, and she says two. ${p}.`,
        sour: ["Huddled masses pay! HUDDLED MASSES PAY!", "I'll remember that when you need FREEDOM!", "My arm is UP! It has been up for NINE HOURS!"], home: ["I'm not walking to New Jersey for this."] },
    cough: { name: "Captain Cough", who: "🤧 CAPTAIN COUGH", emoji: "🤧", color: "#1565C0",
        pitch: ["Fear not, citizen! *COUGH* …Give me a second.", "Need saving? Need a picture? Need a tissue?", "I can fly. The doctor said not this week."],
        ask: p => `Justice is its own reward. *cough* Also ${p} coins.`,
        ok: ["Evil sleeps tonight. I won't, with this throat.", "*salutes, sneezes, salutes again*"],
        less: ["The city needs me more than I need the coins. Barely.", "Deal. *cough* You drive a hard bargain, citizen."], counter: p => `Two buys you the SIDEKICK. For the Captain: ${p}.`,
        sour: ["Not all heroes wear capes! SOME of us had to RENT ONE!", "You leave me no choice. I'll… I'll walk quickly at you!", "*COUGH* Stop! In the name of — *COUGH* — oh, forget it."], home: ["*cough* …You win this round."] },
    bagel: { name: "The Giant Bagel", who: "🥯 THE BAGEL", emoji: "🥯", color: "#A9692B",
        pitch: ["Everything? I'm an everything.", "Picture with a bagel. When will you get another chance? Every day. But a BIG one?", "Watch the schmear. It's holding the back on."],
        ask: p => `${p} coins. Toasted is extra.`,
        ok: ["You've got a good heart. I've got a hole.", "Come back Sunday, I'm fresher."],
        less: ["That's a day-old price. …I AM a day old. Fine.", "Fine. But no slicing."], counter: p => `For two I can give you the HOLE. ${p}.`,
        sour: ["I have a hole where my PAY should be!", "You wouldn't walk away from a CROISSANT!", "I'm ROUND, lady! I can keep this up ALL DAY! …I can't."], home: ["Eh. Back to the bag."] },
};
export const T2 = {
    friend: { shmutz: "And Shmutz? Shmutz was in the BACK of it!", liverty: "My torch is in the corner of that. Rights reserved.", cough: "I photobombed it. HEROICALLY.", bagel: "That's my seed on your shoulder. I was involved." },
    friendAsk: (n, p) => `${n} says there was an elbow in it. ${p} coins.`,
    pay: p => `Pay ${p}`, two: "Offer 2", noCash: "I don't have cash", officer: "Call the officer", fine: p => `Fine. ${p}`, elbow: "WHOSE elbow?!", leave: "Walk off",
    card: p => `No cash? *pulls out a card reader* We take everything. ${p}.`, cardNo: "No cash. No card. She has a PHONE, but she has no cash.",
    broke: "…You really have nothing? Here. Keep the picture. Buy yourself a hat.",
    caught: ["Officer Tuchman! He's doing it AGAIN!", "It's TUCHMAN! Every man for himself!", "I'm watching you, Bagel. I'm watching ALL of you."], grudge: ["Oh. It's HER. The informer. For you it's extra.", "The one with the officer. I remember. Extra."],
    lulu: { pose: ["Say kugel!", "My mother will LOVE this. My mother will hate this.", "Is that… hair? On my coat?"], paid: ["I paid HOW much for that?", "It's a nice picture. It's a VERY nice picture. Oy."], got: ["Discount! Ima taught me that."], left: ["I didn't even ASK for a picture!", "Walk faster, Lulu. Walk faster."] },
    first: "Your first picture with a costume",
    label: n => `📸 PICTURE WITH ${n}`,
};
export const PRETZEL = {
    who: "Shmiel", emoji: "🧔", color: "#8D4B12", label: "BUY A PRETZEL", short: "PRETZEL", board: ["PRETZELS", "PRICE: ASK"],
    ask: ["Yes. Pretzel. Say something, I'll tell you the price.", "You want a pretzel? Talk. I price by ear."],
    // how she asks → what it costs · what he answers. `again`: the same voice a second time today, or a new one from the same face
    ways: [
        { say: "Um, hi! One pretzel, please?", price: 9, back: ["Ohio! Beautiful state. Nine.", "'Please'! She said PLEASE! Nine coins."] },
        { say: "Lemme get a pretzel.", price: 5, back: ["Ah, a neighbor. Five.", "Flatbush? I hear Flatbush. Five."] },
        { say: "Nu, how much ALREADY?", price: 3, back: ["…Ma? Is that you? Three.", "That tone. I haven't heard that tone since my wedding. Three."] },
        { say: "Bonjour! Le pretzel?", price: 12, back: ["Paris! Twelve. It comes with the paper.", "Très twelve."] },
    ],
    again: ["An hour ago you were from somewhere ELSE.", "I know that face. That face had a different mouth.", "Every time she comes, a new accent. What are you, a spy?"],
    pay: p => `Pay ${p}`, no: "For a PRETZEL?!", walk: ["FOR A PRETZEL, YES!", "Fine! Go eat a hot dog! See what THAT costs!"], broke: "You've got lint. I don't take lint.", ok: ["Careful, it's hot. It was hot.", "Salt's free. The salt is the expensive part."],
    lulu: ["Mm. It tastes like a bus. A GOOD bus.", "I'm from HERE. I've ALWAYS been from here."],
};
export const COWBOY = {
    who: "🤠 The Singing Cowboy", emoji: "🤠", label: p => `🤠 A SONG FOR ${p}`, short: "SONG", color: "#8E1F1B",
    idle: ["*strums* Oh, I'm a lonesome cowpoke… and my circulation's poor…", "*strums* Home, home in the 'Burg… where the radiator hiss and don't play…", "*strums* I got spurs that jingle… I got coats that don't zip…", "*strums* Git along, little taxi… git along… it's GREEN…"],
    songs: [["She rode in from Brooklyn with wind in her hair…", "…and she tipped me TWO COINS, folks! TWO! Beware!"], ["There's a gal on the plaza, her eyes big and round…", "…she looked up at the screens and walked into the ground!"], ["Oh, the prairie is wide and the prairie is free…", "…but the rent on a one-bedroom? Don't talk to me!"], ["I had me a horse and his name it was Lou…", "…he's a manager now. In New Rochelle. It's true!"]],
    ask: "How many coats? Six. It's a dry cold, ma'am. It's also a WET cold.", lulu: ["That's… kind of beautiful?", "He looks so WARM. Is he okay?", "It rhymed! It RHYMED!"], broke: "No charge for lookin', ma'am.",
};
export const CORNER = {
    sign: ["COSTUMES", "BY THE HOUR", "(NO REFUNDS. NO QUESTIONS)"], who: "🧵 Kalmen", emoji: "🧵",
    label: (a, b) => `🥯 WORK THE CORNER: ${a}–${b} 💰`, short: "BAGEL",
    ask: "I've got one bagel left. A minute and a half on the corner. You pose, they tip, I take my cut. Don't sit down in it.", slow: "Again? The tourists have all got a bagel by now. It pays less. But it pays.",
    yes: fee => `Rent the bagel · ${fee} 💰`, no: "Not today", broke: fee => `It's ${fee} to rent. I don't do credit. I did credit ONCE.`,
    busy: { on: "You're IN the bagel, sweetheart.", chase: "With police behind you? In MY bagel?", job: "You've got a job on already. One hat at a time.", eve: "Tonight? They're packed in like herring. There's no room for a bagel." },
    go: ["Go where they're waving! Smile! The bagel can't, so YOU have to."], again: ["More! They came all the way from Ohio!"],
    call: ["Look! A BAGEL!", "Over here! Bagel lady!", "Can we get one with the bagel?", "Harriet, get the camera, it's a bagel!"],
    count: ["3", "2", "1"], shout: "NU!", great: ["PERFECT! The schmear is in it!", "That's going on the FRIDGE!", "Oh, that's the holiday card."], good: ["Cute! One eye's closed. Mine.", "Very nice! Very round!"], poor: ["…You blinked. The bagel blinked.", "It's mostly thumb. It's fine."],
    rival: ["TWO bagels?! This corner isn't big enough for two BAGELS!", "She's a PLAIN, folks! I'm an EVERYTHING!", "I trained for this! She has a HAIRDO in there!"], stole: "Too slow! They like the ORIGINAL!",
    done: (n, p) => n ? `Time! ${n} ${n === 1 ? "picture" : "pictures"}. ${p} for you. Careful getting out, the hole sticks.` : "Time! Not ONE picture? In a BAGEL? Here. For the bus.", quit: "Hey! HEY! That's my BAGEL! …Just leave it on the hook.", lulu: ["It's warm in here. It smells of onion.", "Ima must never see this.", "I can't put my arms down. I can't put my ARMS down!"],
};
