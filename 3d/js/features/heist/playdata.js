// features/heist/playdata.js — every word of the played bank job (play.js, vault.js, guests.js). The joke is the bank: the line, the forms, the pen.
export const W = {
    // on her visits: what there is to see (each look tells her one thing)
    look: {
        founder: n => [`"Our founder. He invented the line." Under it: "BORN ON THE ${n}TH. OR SO." …${n}. That's somebody's favorite number.`],
        vault: n => [`A sticky note on the vault: "DO NOT WRITE THE NUMBER HERE." Under it, very small: ${n}.`, "And the time lock is a kitchen timer. Shaped like a chicken."],
        guard: n => [`Zzz… and a lucky ${n}, please… no, no bag… Zzz…`, `He orders at the deli in his sleep. Number ${n}. Every time, I bet.`],
        camera: ["The camera only looks at the vault. It blinks. It looks tired.", "If something nice floated in front of it, who'd complain?"],
        back: ["\"EMERGENCY EXIT. ALARM WILL SOUND.\" And under it, in pen: \"it won't. battery died 2011. — Gary\".", "A back door that doesn't make a sound. Good to know, Gary."],
        again: ["Seen it. Still there.", "I've memorized it. I could draw it."],
    },
    lab: { founder: "👀 The founder's portrait", vault: "👀 Look the vault over", guard: "👂 Listen to the guard", camera: "👀 The camera", back: "👀 The back door" },
    known: n => ["None of the three numbers yet. The founder, the vault, the guard: somebody in here talks.", "One number of three.", "Two numbers of three.", "All three numbers. This bank should really talk less."][n],
    ask: "So this is a bank.", now: "Do it now, as I am", later: "Get ready first", nah: "‹ Just looking",
    wheel: "And after? Who's at the wheel?", me: "Me. I'll park close", shmulik: "Shmulik. He keeps 15%",
    shmulikSay: "📱 Shmulik: \"I'll be out front with the engine running. If anybody asks, I'm waiting for my wife. I'm not married. Don't tell them that.\"",
    laterSay: "Okay. Shoes, jacket, car. Then back in here like a normal person.",
    chip: name => `go into ${name} when you're ready`, chipNight: name => `round the back of ${name}`,
    holy: "They're closed. Even the pen is resting.",
    empty: "There's less in here than last time. I wonder who did that.",
    // the start
    begin: ["Okay. The vault's at the back. Nobody look at me.", "Walk normal. What's normal? Do my arms always do this?", "Good afternoon, bank. I'm a customer. Customers walk like this."],
    beginNight: ["It's so quiet. Even the pen is asleep.", "Hello? No. Don't say hello. Who says hello?"],
    // the eye
    eye: { none: "Nobody's looking", many: "Everybody's looking", pressed: "The button!" },
    who: { teller: "the teller", camera: "the camera", line0: "the lady in line", line1: "the man in line", line2: "Mrs. Feffer", guard: "the guard", ima: "Ima", robber: "the other one", pachter: "Mrs. Pachter" },
    feel: { some: ["Is that lady all right?", "What's she doing over there?", "Is she allowed to be there?"], more: ["Excuse me. Somebody. Is she with the bank?", "I'm not saying anything. I'm just saying."] },
    press: { teller: "I have to press the button now, sweetie. It's policy. *click* Nothing personal.", line: "TELLER! Press the thing! No, the OTHER thing!", camera: "*the camera beeps* ALARM. PLEASE HOLD. YOUR ALARM IS IMPORTANT TO US.", guard: "Is that… is that a crime? On a TUESDAY? *click*" },
    whistle: "*wheeeee* (the silent alarm is an old hearing aid)",
    copLate: "A cruiser. He's looking for parking. That takes a while here.",
    lineOut: ["I'll come back when the line's shorter.", "I was next! …Fine. I'm keeping my number.", "Is this about the lollipops?"],
    // the teller
    teller: {
        label: "💬 The teller", back: "BACK IN 5 MIN. (Since 2009.)", ask: ["Next! What can I do for you?", "Yes, hello, next, what is it?"], again: ["You again. Yes.", "I'm still here. So are you."],
        note: "Slide her a note", q: "Ask a very long question", nice: "\"You look rested\"", gate: "\"Inspection. The vault, please\"", no: "‹ Nothing, thank you",
        write: ["This is a stick-up… of rugelach.", "Please put the money in a bag. Any bag. A nice one."],
        reads: ["\"This is a stick-up of… ROUGE LASH?\" …Rugelach. Two e's? One e. I'll fix it. *writes*", "Sweetie, robbery is form 12. This is a napkin."],
        gives: "Here. The small drawer. It's one bag, don't tell the big vault, it gets jealous. Lollipop?",
        givesNice: "You're the first person who said something nice since Purim. …I'm supposed to press the button. My hands are full. Look, full.",
        noMore: "One note per customer. It's on the sign. There's a sign about the sign.",
        pen: "*the pen's chain is stuck on her sleeve* …Why is the desk coming with me?",
        qs: ["If I put in five dollars on a leap year, and then I move, but only a little, what time do you close?", "I'd like to open an account for a plant. It's very responsible. Do you have a form for something that can't sign?", "My great-aunt had half a savings book. The top half. Can I use the bottom half of yours?"],
        looksUp: "Hm. HM. That's in the big book. That's in the back of the big book. Don't go anywhere.",
        looksAgain: "That again? I left the page open.", done: ["Found it! It says 'ask the teller'.", "Page 900. It says no. Next!"],
        niceSay: "Me? RESTED? I've been up since the nineties. …You're a doll. Whatever you need.", niceAgain: "I heard you the first time. Say it again.",
        gateYes: n => `Finally! We've been waiting for an inspection since the LAST inspection. The number starts with… no, I'll write it down for you. ${n}. That one always sticks.`,
        gateJacket: "An inspector? Inspectors wear a jacket, dear. Even in August. Especially in August.", gateAll: "You have all three already! You're better prepared than the bank.",
    },
    // the people in line
    line: {
        ahead: "🙂 Let her go first", aheadL: "You go first. Please. I'm in no hurry. I'm in NO hurry.", aheadShe: "ME? *looks behind her* Nobody has ever… I brought coins. I hope that's all right. I brought a LOT of coins.", aheadDone: ["…four thousand and one. No, wait. Start again.", "And this one's a button. Do you take buttons?"],
        moving: ["Is the line still moving, or is this a robbery? I just want to know if I should sit.", "Whatever you're doing, are you doing it before me or after me?"],
        film: "🤳 The man with the phone", filmHe: ["Is this a robbery? Hold on. Hold on! I had it on the wrong side.", "This is going on my status. Can you do the walk again?"], filmMe: "\"The founder! Film HIM!\"", filmYes: "\"This is my good side\"", filmNo: "‹ Say nothing",
        filmFounder: "The eyes! They DO follow you! Everybody quiet, I'm getting the eyes.", filmGood: "Beautiful. Beautiful. Now with the hair. You're a natural. Spell your name?", filmGoodL: "L, U… no. No name. Just the hair.",
        forty: "💬 Mrs. Feffer", fortyAsk: "Sweetheart. While you're in there anyway. Forty dollars, from my own account. Small bills. I don't like a fifty, a fifty is showing off.", fortyYes: "Get Mrs. Feffer her forty", fortyNo: "‹ \"I'm a bit busy\"", fortyDone: "Such service! In forty years nobody in this bank ever got up. I'm telling EVERYBODY about you. Only good things.", fortyLater: "I'll wait. I'm good at it. When you have the big door open, sweetheart.", fortyThanks: "You go on, sweetheart. I know nothing. I never know anything, ask my sister.",
        banker: ["Shh. I'm notarizing.", "Whatever that noise is, it needs two copies.", "Not now. I'm on page 80. The plot is thickening."],
    },
    shoes: { say: ["A cleaner. In PINK shoes?", "I know shoes. Those are not mopping shoes."], label: "👟 About the shoes", ans: "They're non-slip.", ok: "Non-slip! In that color? …Where did you get them?", insp: "What kind of inspector wears THOSE?" },
    guise: { mop: "🧹 The mop and the apron", mopOn: "Nobody ever looks at whoever's holding the mop.", mopSwap: "The mop goes back. I'm me again.", clip: "📋 The clipboard", clipOn: "With a clipboard you can walk into anything. It's basically a key.", clipSwap: "The clipboard goes back on its nail.", hands: "I need a hand free. Both of mine are robbing a bank." },
    cam: { balloon: "🎈 Take a balloon", balloonL: "\"Free balloon with every mortgage.\" I'll take just the balloon.", up: "🎈 Let it go under the camera", upL: "Oops. Oh no. My balloon.", dust: "🧹 Dust the camera", dustL: "This lens has not been cleaned since it was a baby.", lab: "👀 The camera", need: "It's looking right at the vault. If only something floated up there." },
    guard: {
        label: "😴 The guard", ask: "*snore* …no pickles… *snore*", hum: "Hum him something", wheel: "Wheel him to the wall", no: "‹ Tiptoe off", humL: "*♪ la la, sleep, the bank is fine, ♪ nobody is in the vault at all ♪*", humHe: "Mmm… Ma… five more years…", wheelL: "The chair has wheels. Why does his chair have wheels? *squeak* *squeak*", wheeled: "Good night. Enjoy the wall.",
        stir: ["*snrk* …wha?", "Mm? Who's… mm."], wakes: "*SNORT* I'm awake! I'm guarding! What day is it?", wall: "*SNORT* …Who turned off the bank?!",
        lonely: "Oh! A person! You know how long it is since somebody stopped by MY chair? Sit. I'll tell you about my knees.", listen: "Listen to him about his knees", sandwich: "\"Isn't that your sandwich?\"", bye: "‹ \"Lovely to meet you\"",
        knees: ["This one knows when it rains. THIS one only knows when it already rained.", "And the doctor says, Morty, stop standing. So I became a guard."], friend: "You're a good listener. You carrying something heavy? Let me get that door for you. I never get to do doors.",
        eats: "My SANDWICH! It's three-thirty and I haven't… *chews* …where were we? Doesn't matter.", byeHe: "They all say that. *stands there, looking at everything, for once*",
    },
    vault: {
        dial: "🔓 The dial", pull: "💪 Pull the door", take: ["💰 Take a bag", "💰 Take another one", "💰 The last one too"], back: "Put one back", turn: "Turn it slowly. Listen.", drag: "Drag round the dial, stop where it glows", stick: "turn the dial, stop where it glows", now: "He's snoring. Hold: pull!", wait: "Wait… he's breathing in", holdFree: "Hold to pull", clunk: ["*clunk* One.", "*clunk* Two!", "*CLUNK* …Oh. Oh it's open."],
        heavy: "*nnngh* Both hands. Why is it so THICK?", in: ["It's so TIDY.", "Shelves. Labels. \"MONEY.\" \"OTHER MONEY.\" \"UMBRELLAS.\""], greed: ["One bag. That's sensible. That's what a sensible person would take.", "Two. My arms are officially busy.", "Three! I can't see my feet. I can't see the FLOOR."], hands: "I can't. My hands are full of evidence.", putBack: "This one stays. Good bag. Stay.", noHands: "I can't do a dial with a mop. I'll lean it here.",
    },
    ima: {
        label: "💬 Ima", calls: ["Lulu? LULU! What are you doing in a bank? On a school… on a DAY?", "LULU BRUCK! I'm TALKING to you! In front of all these people I'm talking to you!"],
        ask: "You're pale. Did you eat? What are you doing here?", acct: "\"Opening an account, Ima\"", tell: "\"Tell the teller about me, Ima\"", eat: "\"I ate, Ima\"", acctShe: "An ACCOUNT! *to the whole line* My daughter! By HERSELF! She was a very long baby, you know. Come, I have pictures.",
        tellShe: "Of course she knows about you. She doesn't? How does she not KNOW? *marches to the window* Excuse me. My Lulu.", eatShe: "What did you eat. That's not eating. That's looking at food.",
        bag: "What's in the bag?", laundry: "\"Laundry, Ima\"", bank: "\"…The bank, Ima\"", laundryShe: "In a KNOT? That's how you carry laundry? Give me that one. I'll fold it at home, like a person.", laundryAfter: "Ima just took a bag of the bank's money home. To fold.", bankShe: "Very funny. Very nice. You get that from your father. *raises one eyebrow* Dinner is at six. With clean hands, Lulu.",
        bye: "And stand up straight! They have cameras here!",
    },
    friend: { name: "Shiffy", hi: "Next! …LULU BRUCK?! Eleventh grade! You still owe me a highlighter! I work here now! Isn't it so BORING?", ask: ["So what do you need? Anything. I have a STAMP now.", "Talk to me. The last customer was an hour ago and he was a delivery."], note: "\"It's sort of a robbery\"", noteShe: "Stop. STOP. You're so funny. …You're not joking. Okay. OKAY. I never saw you. I'm only telling Rivky.", chat: "\"Remember the Shabbaton?\"", chatShe: "The BUS! And the tuna! And when Mrs. Blau sat on the… okay wait, I have to tell you the whole thing from the beginning." },
    robber: {
        in: "NOBODY MOVE! This is a… *looks around* …Is there a LINE?", label: "💬 The other robber", lady: "The end of the line is over THERE, young man.", ask: "Is somebody already… are you ALSO… oh, this is embarrassing.", number: "\"Take a number\"", first: "\"Please. After you\"", tip: "\"Nice banana\"",
        numberHe: "Forty-one? They're on NINETEEN! *sighs, stands in line, holds banana politely*", firstHe: "Really? Nobody ever… thank you. You have a very nice way about you. *AHEM* NOBODY MOVE! THIS BANANA IS RIPE!", tipHe: "Thank you. It's organic. It's all I could find with a grip.", alone: "Right. I took the bus here. I'm doing it. NOBODY MOVE! THIS BANANA IS RIPE!",
    },
    pachter: { label: "💬 Mrs. Pachter", hi: "You're new. They never tell me when there's somebody new.", mop: "You hold it like a violin. Here. Like a mop. …Vault is Thursdays, floors are me. You do the vault, darling, my back.", none: "I do floors. I don't see anything above the ankle. Nice shoes." },
    cop: {
        in: "Somebody pressed the button?", all: ["Officer, before you start: I was next.", "It's a very slow robbery, officer. I'd give it two stars."], sees: "Miss. Do you know anything about a button?", bags: "And what's in the bags?",
        machine: "\"It's the machine\"", hide: "🪴 Behind the plant", hidden: "Shh", give: "Give it back", run: "🏃 Run for it", him: "\"Him. With the banana\"", law: "\"Laundry, officer\"",
        machineYes: "The whistling thing? It went off for my cousin's sneeze. *writes 'machine'* Have a good one. Let me get the door.", machineNo: "The machine. And the machine put it in your bags?", lawYes: "Laundry. One bag. *nods* Never mix the darks. Let me get the door for you.", lawNo: n => `Laundry. ${n === 2 ? "Two" : "Three"} bags. With a dollar sign on them. …Miss.`,
        vouch: "*Mrs. Feffer* She's with the BANK, officer! She got up and got me my forty dollars herself! When did anybody ever get up?", vouchYes: "…She got UP? *takes off his hat* Sorry to bother you, miss. Keep it going.", imaYes: "*Ima* Officer. That's my DAUGHTER. She's opening an account. Do you want to see pictures?", imaCop: "No, ma'am. Yes, ma'am. She was a very long baby. Yes, ma'am.",
        himYes: "The banana. Right. Sir, put the fruit down. Slowly. …Not on the FLOOR, somebody will slip.", himHe: "I had a NUMBER! I was forty-one!", empty: "Nobody? Nothing? Every time. Every time with this button. *sits down* …Is the lollipop free?",
        gave: "All of it? You counted? *she counted* …You know what, that's the best thing that's happened to me today. Go home. Say hi to your mother. Everybody says hi to your mother.", gaveL: "I was just checking if it was heavy. It's very heavy. Good bank.",
        runL: ["Sorry! Sorry! Lovely bank! Five stars!", "I left something in the oven! For a YEAR!"], runHe: "MISS! …Why do they always run? I just had my knees done.",
    },
    out: { front: "🚪 Out the front", back: "🚪 Out the back", beep: "*BEEEEEP* …It DOES sound. GARY!", calm: "Walk. Walk. Nobody ever stopped a person for walking.", crowd: "Excuse me. Coming through. Terrible service, right? Terrible.", empty: "Changed my mind. Nice bank. Lovely pen.", escort: "He held the door. A policeman held the DOOR for me." },
    street: { car: "To the car, before anybody counts", carNow: "To the car!", drive: "Drive nicely. Get some distance", counted: "<b>They just counted the drawer</b><small>a cruiser's out looking for the car</small>", none: "Nobody followed me. Nobody even looked UP." },
    dream: "Did I rob a bank, or did I dream that? …No bags. I dreamed it.",
};
// ── each bank's own ──
W.tube = { send: "🚗 Send a bag down the tube", look: "🚗 The drive-thru tube", what: "A tube from the counter to lane nine, outside. Whatever goes in comes out there. *thoop* …Whatever.", sent: ["*THOOP* …Bye. See you in lane nine.", "*THOOP* That's the most fun anybody's ever had in a bank."], teller: "Did somebody just make a deposit? Backwards?",
    spot: "💰 LANE NINE", line: n => `${n === 1 ? "A bag" : n === 2 ? "Two bags" : "Three bags"} came out in lane nine`, got: ["\"Thank you for banking with us.\" Thank YOU, lane nine.", "A minivan was next. She just waved me ahead."] };
W.bagel = { take: "🥯 Take a bagel", got: "\"Bagel with every deposit.\" And what do you get with a withdrawal?", guardRow: "Leave him the bagel", guard: "*sniff* …everything… *snrrrk* …with seeds…", guardUp: "Is that an EVERYTHING? With the seeds? You're an angel. Hold my flashlight. I don't have a flashlight.", film: "Is that for me? Hold on, let me film it first.", rowFilm: "Give him the bagel", line: "🥯 Give her the bagel", lady: "Oh, you shouldn't have. Is it sesame? You REALLY shouldn't have. I'll sit with it a minute." };
// ── her first few jobs: what a person who has never done this would say to herself (a line each, once a job) ──
W.first = { teller: "That teller doesn't blink. If only she had something to go look up.", camera: "The camera's looking right at me. If only something floated up there.", line: "They're all staring. They've got nothing else to do. …That's it. They need something to do.", guard: "He's awake AND he's looking at me. I think he wants to talk.",
    bag: "They're heavy, and everybody can see them. Out the front, or that door over there.", numbers: "I don't have all the numbers. It'll glow when I'm close. Slowly." };
export const DOTS = ["Hm. HM.", "Page 412…", "Where are my glasses. They're on me."];
