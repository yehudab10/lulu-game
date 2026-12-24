// features/kugel/data.js — 🥧 WHAT'S IN THE KUGEL? (roadmap 116, DARK.md number 5): every word and every number. Pure: node reads it.
// The line this holds to: the food is fine and it's kosher; nobody ever eats anybody, and nobody in the game says the word. It is one neighbor's theory about "the meat". Nobody is
// locked in. NEVER HERE (DARK.md, the coordinator 2026-12-24): what people wore or carried kept in heaps or with dates, anything that sleeps in tiers, everybody dressed the same or
// standing in rows, numbers on people, soap, ovens, smoke, showers, trains; and "what's in it" never beside somebody's belongings. (kugelrules reads every word for it.) Nobody pays Lulu a coin for any of it: everything here costs, or is hers for nothing because somebody is grateful.
export const ID = "kugel";
/** ON. `?kugel=0` = off for a page. */
export const SWITCH = { on: true };
export const ROOM = "kugel", CELLAR = "kugelcellar", TAG = "kugel:front";
export const TOWN = "midwood", STREET = "kh";

export const NAME = "Tunkel's", SIGN = { lines: ["TUNKEL'S HOT KUGEL", "everybody stays"], style: { bg: "#2B1A17", fg: ["#F2B84B", "#E9D3B0"] } };
/** The board over the door once things have changed. */
export const SIGN2 = { told: ["TUNKEL'S HOT KUGEL", "you can also leave"], own: ["TUNKEL & LULU'S", "sit. eat. go home"] };
export const HOURS = [11, 21];          // open, by the sky's clock

export const PRICE = {
    slice: 6,               // what the board says
    fair: 8,                // a whole dinner once it's hers, or once everybody knows
    place: 3800,            // the restaurant (a pure sink: it never pays a coin)
    plate: 5,               // what one clean plate takes off a bill
};
/** What he writes on it. Everything is true. It just shouldn't be on there. */
export const BILL = [
    ["Kugel, one slice", 6], ["Another slice (you looked at it)", 6], ["Bread", 4], ["Water, tap", 3], ["Water, looking at", 1], ["The chair", 5], ["The other chair (your purse)", 5], ["Mr. Tunkel, humming", 9], ["Saying thank you", 2],
];
export const billOf = () => BILL.reduce((n, r) => n + r[1], 0);

// ── the people ──
const C = (Top, Bottom, Hair, Skin = "#E9BC97") => ({ Top, Shirt: Top, Bottom, Pants: Bottom, Skirt: Bottom, Hair, Skin });
export const TUNKEL = { name: "Mr. Tunkel", emoji: "🥧", color: "#B7791F", key: "npcMan", look: C("#EDE6D6", "#3A2E2A", "#6B625A", "#E2B08A") };
export const ZIL = { name: "Mrs. Zilberquit", emoji: "📒", color: "#7E57C2", key: "npcWoman", look: C("#5E4B8B", "#33284A", "#B9B2AA") };
/** Down there. bill: what's still on it · since: how long · in: how they got there · hi: a few things they say · out: when it's paid · left: what stands outside. */
export const CREW = [
    { id: "bluma", apron: "frill", name: "Bluma Tepper", key: "npcWoman", bill: 240, look: C("#B5485A", "#4A5A6B", "#7A3E2A"), left: "cart", since: "eleven years",
        how: "I came in for soup to go. It wasn't to go.",
        hi: ["I'm the shop steward. That means when he hums too loud, I'm the one who goes up.", "Point of order: you're standing in the drying area.", "We asked for a window. He brought a picture of a window. We asked for a better picture. That's a labor movement."],
        out: "Paid? Mine? …Who's going to run the meeting? VOGEL? He can't run a TAP." },
    { id: "vogel", apron: "ducks", name: "Mr. Vogel", key: "npcMan", bill: 180, look: C("#7A93B8", "#3E3A46", "#A8A29A"), left: "umbrella", since: "six years",
        how: "I had a salad. In 2019. It was a side salad. It came with sides.",
        hi: ["My wife thinks I'm at the store. I AM at a store. Under one.", "Every month I pay off thirty, and every month I eat for forty. I'm not good at this. I was an accountant.", "I have the hammock by the pipe. Six years. Nobody can take that from me. Bluma tried."],
        out: "I'm going HOME. I'm going to say, 'They were out of milk.'" },
    { id: "krepl", apron: "dots", name: "Mrs. Krepl", key: "npcWoman", bill: 60, look: C("#8E6BA8", "#6B4A5A", "#4E342E"), left: "trolley", since: "two years",
        how: "I didn't even EAT. I came in to ask where Avenue M is. He told me. It was on the bill.",
        hi: ["Do you know where Avenue M is? …Don't tell me. I can't afford it.", "They say you get used to the hot water. You don't. You get used to the PEOPLE.", "I dry. I don't wash. I made that very clear on my first day, and I've been drying ever since."],
        out: "Which way is Avenue M? …NO. Wait. I'll find it. I'll find it MYSELF." },
    { id: "pinkas", apron: "cook", name: "Pinkas", key: "npcMan", bill: 90, look: C("#5E9A62", "#2F4A6B", "#3E2A1E", "#E0A87E"), left: "bike", since: "since spring",
        how: "I was delivering something here. Then I smelled it. Then I sat. The delivery's still in my pocket.",
        hi: ["Is my bicycle still there? The green one. Tell me it's still there. LIE to me.", "I'm the new one. The new one does the pots. There's been a new one every month, and somehow I'm still the new one.", "Upstairs they think it's something in the meat? WE think it's something in the meat. It's SO GOOD."],
        out: "My BICYCLE! I'm coming! …Do you think it remembers me?" },
    { id: "zlatkin", apron: "map", name: "The Zlatkin brothers", short: "Zlatkin", two: 1, key: "npcMan", bill: 150, look: C("#C98A3E", "#5A4636", "#2B2320"), left: "bike2", since: "nine years",
        how: "We ate together. He thought I was paying.",
        hi: ["I thought HE was paying.", "We haven't discussed it. It's been nine years. You don't rush a thing like that.", "He washes, I dry. If he washed AND dried, I'd say something."],
        out: "You PAID it? For both? …You see? I TOLD you somebody would." },
    { id: "hersh", apron: "bib", name: "Mr. Hersh", key: "npcMan", bill: 70, look: C("#B0713A", "#455A64", "#5D4037"), left: "balloon", since: "this week",
        how: "You were THERE. You saw me go. You had a fork in your mouth.",
        hi: ["He put his arm around me. I thought: this is it. Then he gave me an apron.", "I have the hammock over the sink. If I turn over, I do dishes.", "It's not bad. There's a newsletter."],
        out: "I'm never eating again. …I'm never eating HERE again. …What time do they open?" },
];
export const crewById = id => CREW.find(c => c.id === id) || null;

/** The street, before anybody knows. n = how many are in. */
export const Z = {
    hail: ["Psst. Don't stand so close to the door.", "Shh. I'm counting."],
    first: ["I sit here every day. I like air. And from here I see that door.", "People go IN. I write it down. You know what I have on the other side of the page? NOTHING. That's the page for OUT."],
    ask: "In: {n}. Out: none. I'm not saying anything. I'm showing you a notebook.",
    menu: ["So where do they go?", "Maybe there's a back door", "I'm going in", "‹ Nice notebook"],
    where: ["Did you ever see a delivery of meat to that place? Neither did I. And did you ever taste a kugel like that?", "Tuesday the tall man went in. Wednesday the kugel was TALL. I'm not saying. I'm WRITING."],
    back: ["There is no back door. I was in the back. There's a wall, and the wall is HUMMING.", "I asked him once. I said, where did they all go? He said: 'Nobody complains.' And he hummed."],
    going: ["Take a sweater. Give me your full name. Spell it.", "Then goodbye. You were always nice to me. Not very. But nice."],
    days: ["Look at the bicycles. Who leaves a bicycle? Somebody who's coming back. LOOK at it. It has a plant now.", "That umbrella has been there since the rain before the rain before last.", "Six years I know that hand truck. It doesn't move. Its man moved. He moved IN THERE."],
    // she has been inside
    ate: ["You came OUT. Turn around. Let me count you. …All right. You're the first line on this page.", "You ATE it? And? …No. Don't tell me. …Tell me. …Was it good? THAT'S WHAT I WAS AFRAID OF."],
    // she knows
    know: "You went down there. I see it on you. You smell like LEMONS. So? …What's in it?",
    knowMenu: ["Potatoes. They couldn't pay. They wash dishes", "You don't want to know", "‹ I need to think"],
    told: ["DISHES?!", "Vogel is ALIVE? He owes me a CHAIR!", "HANNAH! GET THE WHOLE STREET! THEY'RE WASHING DISHES!"],
    secret: ["I KNEW it. I knew it. I'll write: 'She wouldn't say.' Do you know what that MEANS? That's worse than what I had!"],
    // afterwards
    after: { told: ["So it was potatoes. Six years I didn't sleep, for POTATOES. …That's what they WANT you to think.", "Everybody came out. My notebook is finished. I started a new one. Do you know how many people go into the BANK?", "I had a plate. It's very good. I'm not saying I was wrong. I'm saying I had two plates."],
        own: ["You BOUGHT it? Now I have to watch YOU?", "They go in, they come out, they go in, they come out. It's a door now. I liked it better before.", "One man came out twice. TWICE. I looked away for a second. I'm investigating."],
        quiet: ["You eat there every day and you come out every day. Why YOU? …What did you give him?", "In: {n}. Out: you. I don't like what that does to the page."] },
    freed: ["Somebody came OUT! I didn't have a PEN! Six years I hold a pen, and I put it down for ONE sandwich!", "{who}?! I wrote you off! In INK!"],
};

export const T = {      // Mr. Tunkel
    shut: "It's dark in there. Something's humming.", shutHoly: "CLOSED. Even the basement rests.",
    hi: ["Sit, sit. Everybody sits.", "You're hungry. I can tell. I can always tell.", "One? For one there's always room."],
    serve: ["From my father's recipe. He never told me what's in it. I found out myself.", "Eat slow. There's no hurry. Nobody here is in a hurry."],
    kitchen: ["No, no. The kitchen's for people who finished.", "You want to see the kitchen? Eat first. Then we'll SEE."],
    hersh: ["So. You had the kugel, and the fish, and the other kugel.", "I seem to have… it was in the other jacket…", "Of course it was. Come. We'll talk in the kitchen.", "Is it a long talk?", "Nobody ever complained."],
    back: ["He's staying.", "Such a nice man. He'll be here a while."],
    bill: "Enjoyed? Good. Here's a little paper.", billMenu: ["Pay it · {n} 💰", "What's THIS one?", "I left my wallet in the car"],
    what: ["The humming? You heard it, didn't you?", "You looked at the second slice. For a long time. It noticed.", "The chair? You sat in it. The WHOLE time.", "'Saying thank you.' You said it twice. I only wrote one."],
    poor: "With what? …Then we'll talk in the kitchen.",
    paid: ["You PAID. With money. …Nobody ever… Excuse me. I have to sit down.", "Paid. Again. You're making the others look bad."],
    talk: ["Nobody leaves hungry. Nobody leaves, period. They like it here.", "What's in it? Love. And one other thing.", "I cook alone. The dishes? The dishes… get done."],
    // caught at night
    caught: ["You're hungry.", "Three in the morning, and she's hungry. Good. GOOD. Sit.", "Eat. I'll watch."],
    fed: "Now you'll sleep. Go home. …Or stay. Everybody stays.",
    // she knows
    menu: ["I was in the basement", "One kugel", "‹ Nothing"],
    know: ["Ah.", "So you met everybody. Did they eat? Did they take seconds? Tell me the truth."],
    knowMenu: ["I won't say a word", "Let them GO", "Sell me the place · {n} 💰", "‹ I need to think"],
    secret: ["You're a good person. You see that table? By the window? It's yours. For life. You sit, you eat, there's no paper.", "For life! …Yours, I mean. Not theirs."],
    go: ["Go? GO? The door's open. I open it every morning. They look at it, they say 'good morning, Mr. Tunkel,' and they wash.", "You think I KEEP them? I can't even get them to go upstairs for air."],
    poorBuy: "You have {have}. Keep it. You'll need it for the chair.",
    why: ["The first one was Bluma. She couldn't pay. She was so ashamed she washed a plate. ONE plate. I said, it's fine, go home. She washed another one.",
        "And that night, for the first time, somebody was still here when I closed. We had tea. I never had anybody to have tea with.",
        "So the next day I put the chair on the bill. Then the water. …I'm not a bad man. I'm a man with a very big table.",
        "You can't have a full house by locking a door. You know what works? Embarrassment. And potatoes."],
    whyMenu: ["You could've just asked them to stay", "You charged them for the HUMMING"], whyR: ["…ASK them? And if they'd said no?", "It's good humming! …Fine. The humming's free. I'll hum LESS."],
    own: ["You own it. So you'll sit with me? After we close? I'll take off the chair.", "They go home every night now. And in the morning they come BACK. On PURPOSE. What did you put in the kugel?", "Pinkas brought his mother. She sat. She ate. She LEFT. I waved."],
    told: ["The whole street was in my basement. They brought chairs. It was the nicest evening of my life, and I was so ashamed.", "Now I write on the bill: 'Kugel, one slice.' That's all. It looks so EMPTY.", "Vogel comes in every Tuesday. He pays. He washes his own plate. We don't discuss it."],
    quiet: ["Your table. I dusted it. I dusted YOU in my heart.", "No paper for you. You see? I'm not writing. It HURTS."],
    done: ["Eat, eat. No paper."],
};
export const HER = {
    first: "It smells… unbelievable. Why does it smell that good?", bite: ["Mmm.", "Oh, that's… oh.", "What's IN this?", "I can't stop.", "I licked the plate. I LICKED it."], doors: "They went in there. I only hear… grinding.", noneOut: "He came back alone.",
    night: ["It's not even locked. Why isn't it LOCKED?", "He's in there. He's humming. As long as he hums, he doesn't hear me."],
    umbrellas: ["Eleven umbrellas. It hasn't rained since MARCH.", "They all have a little tag. 'PAID UP.' Paid up for WHAT?"], stand: ["Eleven umbrellas and one customer.", "This one has ducks on it. Who forgets an umbrella with DUCKS on it?", "A tag on every handle. 'PAID UP.' The umbrella paid. Did the PERSON pay?"], standAfter: "One left. It's mine. I hung it there.",
    recipe: ["The recipe. Potatoes. Eggs. Onions. More potatoes.", "And the last line's crossed out. Who crosses out a RECIPE?"], wall: "Is the wall humming? The wall is humming WITH him.",
    freezer: ["They're all wrapped up. In paper. They have… NAMES.", "MR. VOGEL, 4 KILO… 'EXTRA CRISPY.' …Those are ORDERS. That's KUGEL. That's four kilos of kugel for one man."],
    grinder: ["That's a bow tie. Why is there a BOW TIE by the grinder?"],
    push: "Locked. Something's down there. There's LIGHT. And something… splashing.",
    key: "Got it. He smells like onions. HE SMELLS LIKE ONIONS.", keyNo: "It doesn't turn. It doesn't TURN.", quiet: "He stopped.", pull: "…It's a PULL.",
    down: ["Hello…?"], back: ["The dishes don't stop. They just come. Like Tuesdays."], outside: ["It's POTATOES. It was potatoes the whole time!", "I'll never be able to look at a clean plate again."],
};
/** Down the stairs. */
export const L = {
    reveal: ["(whispering) It's somebody new. Look busy.", "Is she a delivery? She doesn't LOOK like a delivery.", "Miss? Did you come to eat, or did you come to DRY?"],
    truth: ["We couldn't pay. That's all. It happens. You wash a plate, you work it off.", "Only he gives us breakfast. And it goes on the bill.", "And lunch. And the hammock. And in 2021 we got a toaster, and it set me back a year.", "Locked? Who's locked? The door's a PULL. We just… can't. Everybody SAW us go in."],
    ask: "The question on the floor is: does she tell?", askMenu: ["I won't tell a soul", "The whole street thinks you're in the KUGEL", "Give me a sponge"],
    askR: ["Motion carried. She's all right. Give her a cracker. …Put it on my bill.", "In the kugel? As WHAT? …Vogel, she says we're in the kugel. …He says he'd be dry.", "She WASHES! Give her the big apron. Somebody, make a place."],
    talkMenu: ["What do you owe?", "I'll pay it · {n} 💰", "I'll wash it off for you", "‹ Nice hammock"], owes: ["{n}. I had it down to {m} once. Then there was a holiday."], poor: "You can't pay it either! Come. There's a free hammock. We'll show you the ropes. The ropes ARE the hammock.",
    /** Whoever vanished somewhere else and washes here now (features/gone's own talk): what the place adds. */
    gone: { does: "Nobody looks at who washes the dishes. If anybody asks, I'm a colander.", as: ["THE NEW MAN AT THE SINK", "THE NEW LADY AT THE SINK"] },
    paper: ["THE DRAIN", "Newsletter of Local 12"], news: [["SAUCER DROPPED", "Inquiry on Thursday. Vogel says it jumped."], ["WINDOW GETS CURTAINS", "The picture of the window looks more like a window."], ["LOST: ONE SPONGE", "Yellow. Answers to nothing. Reward: a cracker."], ["THE KUGEL: WHAT'S IN IT?", "We don't know either. We asked. He hummed."], ["LIFT STUCK AGAIN", "It was a teaspoon. The teaspoon has no comment."], ["WHO SNORES", "Results of the vote: Zlatkin. Which one? Second vote on Tuesday."]],
    washed: ["That's {n} plates. That's {m} off the bill. Your hands look like MINE.", "The union thanks you. There's no money in it. There's never been money in it."], gone0: ["Off the bill! It says ZERO. I've never seen one. Is that what it looks like?"], bed: "It's very comfortable. It's nine dish towels and a rope. That's the problem: it's very comfortable.",
    own: ["We go home at night! I found out my wife moved the couch. In 2020.", "Wages! On paper! And I still eat here. I pay. I LIKE to.", "We kept the union. Now that nobody needs it, the meetings are lovely."], told: ["My sister came down, and she cried, and then she dried. She's good."],
};
/** The dish lift gets stuck (lift.js). */
export const LIFT = { label: "🪢 Pull the lift's rope", word: "HEAVE", cry: "HEAVE!", stop: ["It stopped. It NEVER stops.", "The lift's stuck. Nobody panic. …I'm panicking."], idle: ["No dishes. What do I do with my HANDS?", "Is this what a weekend is?", "So… how's everybody?"],
    spoon: ["A TEASPOON? All that for a TEASPOON?", "It was one teaspoon. Sideways."], free: ["Dishes! Oh, I MISSED them.", "She fixed it. There goes my weekend."], two: ["Everybody on one rope! That's not a jam, that's a MEETING.", "So many hands! Write it in the newsletter. Write everybody's name."] };
/** For two: washing side by side. */
export const FR = { ask: "👯 Ask a friend to take the other bowl", asked: "There's a second bowl. I asked.", far: "I said I'd come. It's on Kings Highway. I have to be on Kings Highway.", left: "{who} went up. …I'll just finish this one.", hi: "{who} says you're good with a sponge. Take that bowl. It has the good bubbles.", they: "That's {who}'s basement. I just came to dry.", crew: ["Another one! Is she paying? …She's HELPING? What is that?", "Two bowls at once. I'm writing this in the newsletter."] };
export const PEDS = { read: ["Ooh. Six coins.", "Smell that!", "Just a slice. I'm not staying.", "I'll be two minutes."], out: ["I ate, I paid, I LEFT. What a place.", "Two slices. And they let me go!"] };
