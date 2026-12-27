// features/iltrouble/data.js — 🚓 THE STATION ON YAFFO: the switch, the numbers, everybody's words (roadmap 108, ISRAEL2.md › 10). PURE.
// WHAT HOLDS: the police here are people — warm, stubborn, funny; never cruel, never political. Soldiers don't arrest anybody. Nobody real. The other
// people on the bench did something silly to nobody in particular. Nothing holy in any of it. Its record has nothing to do with the American one.

export const ID = "iltrouble";
export const SWITCH = { on: true };          // `?iltrouble=0` = the old rule for a page (caught → the next flight)
/** The town's local metres: the station's face on Yaffo between City Hall and the King Dovid (AGENTS › Town lots). */
export const LOT = { town: "jerusalem", x: -9.6, z: 171, door: { x: -9.6, z: 171, ry: Math.PI / 2 } };

export const TUNE = {
    fine: { cost: 60, min: 20, max: 400, half: 0.5 },
    crates: { full: 6, half: 3, asked: 4, last: 7 },
    court: { win: 6.5, half: 3 },
    // how tired they are of her. A point is gone every 8 real hours
    weary: { caught: 1.2, slipped: 2, letdown: 2, skipped: 2, free: -1, fined: -0.4, scrubbed: -2, vouched: -1.4, lied: 0.4, known: 2, warn: 5, plane: 8, max: 10, fade: 8 * 3600e3 },
    breath: { say: 1.5, gap: 0.85, tries: 3 },            // s: the judge talks, then takes a breath
    vouch: { errands: 3, first: 40, gap: 75, late: 200 },   // s of play: the first call, between two, before they're hurt
    slip: { see: 60, quiet: 150 },                         // after the cake: m from the station somebody knows her; s of play before anybody looks
};

export const MIZ = { name: "Sergeant Mizrahi", emoji: "👮", color: "#1565C0" };
export const CLERK = { name: "Shoshi (she writes it down)", emoji: "🖊️", color: "#8E24AA" };
export const JUDGE = { name: "Judge Pilpel", emoji: "⚖️", color: "#4E342E" };
const pick = a => a[Math.floor(Math.random() * a.length)];
export { pick };

// ═══ BROUGHT IN ═══
export const RIDE = {
    first: ["Sergeant Mizrahi opened the car door for you. Then he asked if you'd eaten.", "Eleven minutes. He told you about his knee."],
    again: [["\"You again.\" He'd kept the seat warm.", "He didn't ask your name. He told YOU your name."], ["Same car. Same seat. Your gum is still there.", "The knee is better. Thank you for not asking."], ["He drove past two real criminals to get you.", "\"They don't talk to me like you do.\""]],
    far: "An hour and ten, all the way up to Jerusalem. He talked about his knee.",
    plane: ["The judge wrote one word in the book. It's an airport.", "Mizrahi carried your bag. He says call when you land."],
};
export const HELLO = {
    first: ["Sit. Tea? It's not a question. You have the right to remain silent. Nobody here has ever used it.", "Shoshi, write: she sat. …Shoshi, you don't have to write it three times. Shoshi writes it three times."],
    again: ["Look who it is. Shoshi! The good glass!", "Sit, sit. Your chair. We don't let anybody else use it.", "I told my wife you'd be back by the weekend. She owes me a cake."],
    slipped: ["CAKE GIRL! Shoshi, it's CAKE GIRL! …You left without a piece for the road. My mother would cry.", "You know we counted the slices? One too many. That's how we knew."],
    tired: ["Lulu. Motek. The judge asked about you. By NAME. That's not a compliment, she has a list.", "I'll be honest with you, because I like you. There's a number for the airline on Shoshi's desk. She underlined it."],
    walkIn: ["You came by YOURSELF? Nobody comes by themselves. Shoshi, write this down. Shoshi, write it four times."],
    shabbos: ["It's Shabbos, motek. Nobody writes today and I'm not going to start with you. Go. Eat something. Come back during the week and we'll finish.", "Where would you run? To the sea? It's far. Go. Shabbat shalom."],
    owed: "And there's the other thing, from before the rest day. It's still here. It had a nice rest.",
};
// ── the questions: [what he asks, [[her answer, tag, his answer to that]…]] ──
// tags: truth (he likes it) · small (a smaller truth) · blame (somebody else did it) · joke · hush (silence). Remembered per subject: the next time he quotes her.
export const ASK = {
    beach: [["Chairs. On the sand. In rows. With a rope. Talk to me.", [["They're mine. The sand isn't.", "truth", "That's the whole law in six words. My lieutenant needed forty pages."], ["I was only sitting. In eleven chairs.", "joke", "Eleven! I have a bad back, I know from chairs. Shoshi, write \"eleven\"."], ["It's my family's. We're a big family.", "blame", "Which one's the uncle? The Swedish one?"]]]],
    stand: [["You sold food. In Jerusalem. Without a paper. Do you know how many people here have an opinion about food?", [["I didn't ask for the paper. I was afraid of the line.", "truth", "EVERYBODY'S afraid of the line. I've been behind the same man since Purim."], ["It was one ball. It fell into a pita.", "joke", "It fell. With tahini. Shoshi, write: tahini, also fell."], ["I was holding it for somebody.", "blame", "He's a lucky man. He has forty portions."]]]],
    building: [["A floor. You built a floor. On top of the other floors.", [["Yes. It's a nice floor.", "truth", "I saw it. It IS a nice floor. That's what hurts."], ["It was there when I came!", "blame", "The cement was wet, motek. There's a pigeon in it. He's fine. He's angry."], ["I thought the building looked short.", "joke", "My brother-in-law says this about people. We don't let him build either."]]]],
    paper: [["This stamp. Somebody carved it from a potato. I'm not saying who. I'm looking at you, but I'm not saying.", [["It was me. The line was very long.", "truth", "Good. I'd have been insulted. It's a well-made potato."], ["A man gave it to me.", "blame", "With a peeler in his other hand? Because you have a peeler in your pocket."], ["It's not a potato. It's organic.", "joke", "Shoshi. Write \"organic\". No, not in the salad column."]]]],
    road: [["You went where the sign said don't. In front of a policeman, two grandmothers and a tram.", [["I didn't look. I'm sorry.", "truth", "You said sorry? In TRAFFIC? You're really not from here."], ["The sign was only in Hebrew!", "blame", "It was a picture. Of a hand."], ["I was following the man in front.", "small", "He's on the bench outside. He says he was following YOU."]]]],
    bump: [["Six people say you ran them over. With no car. Explain me this like I'm my mother.", [["I was in a hurry and they were in the way.", "truth", "This is also how I'd describe my marriage. Go on."], ["They bumped into me!", "blame", "All six. In a line. With their backs."], ["I was hugging them. Quickly.", "joke", "One of them would like another one. The rest want ice."]]]],
    spy: [["You were where you shouldn't be, holding what isn't yours. I'm not angry. I'm curious.", [["I wanted to know the secret.", "truth", "It's cumin. It's ALWAYS cumin. You could've asked."], ["I was putting it back.", "small", "Backwards? Out of the door?"], ["Somebody paid me to.", "blame", "Who? …Shoshi, stop writing. …WHO? He still owes me a drill."]]]],
    any: [["So. {what}. I read it twice. Tell it to me like it was somebody else.", [["It was me. All of it.", "truth", "Finally. An honest woman. Shoshi, find the clean form."], ["It was a very small one.", "small", "They're all small when they come in here. Then we measure."], ["It was somebody who looks like me.", "blame", "Pink? With the hair? Running? She's having a good week, that one."]]]],
};
ASK.hush = ["(say nothing)", ["Nothing? …Nobody's ever done that. Shoshi, what do we do? …She doesn't know. Have a seed.", "Again with the quiet. My lieutenant quotes you, you know. Well. He doesn't quote you."]];
/** Next time, on the same subject: he remembers which answer it was. */
export const RECALL = {
    truth: "Last time you told me the truth. I told people. Nobody believed ME.",
    small: "Last time it was \"a small one\". I have it here. Three copies. It wasn't small in any of them.",
    blame: "Last time it was somebody else. I looked for them. I bought them shoes in the size you said.",
    joke: "Last time you made me laugh and I forgot to ask. My wife says that's how you get out of things. So. Again.",
    hush: "Last time you didn't say a word. It was the best conversation I had all week. Not today.",
};
export const CHANGED = ["That's not what you said last time. I like this one better. It has more people in it.", "New story! Shoshi, new page."];
export const WHO = { line: "{who} called it in. Eleven minutes on the phone. Nine were about the weather.", opts: [["I'll say sorry to them", "sorry", "I'll tell them. They'll pretend they don't care. They'll frame it."], ["They started it", "blame", "They said you'd say that. They said it before I said hello."]] };
export const MOTHER = {
    ask: "Now the real question. Why aren't you calling your mother?",
    opts: ["Fine. I'll call her.", "It's the middle of the night there!", "She'll take your side."],
    call: ["IMA: Is she eating? Put me on with the policeman. …Sergeant? Is she EATING?", "She says keep you till you finish your tea. We agreed on everything. Lovely woman."],
    nightTrue: "…It is. It's {t} there. You checked. You know what time it is where your mother is. I'm writing that down myself.",
    nightFalse: "It's {t} there, motek. She's awake. She's sitting by the phone. I can FEEL her sitting by the phone.",
    side: "Of course she will. That's how you know she's right.",
};
export const SEEDS = ["He pushes the sunflower seeds over. You crack one. He watches. \"No. With the SIDE teeth. What do they teach them there?\"", "He's keeping count of your shells. You're winning. He's a little hurt.", "New bag of seeds. \"For guests,\" he says, and opens it himself."];
export const WAYS = {
    ask: ["So, how do we finish this? She's in today. The judge. She's eating, but she's in.", "You know the ways out by now. Pick one. My tea's getting cold."],
    judge: "I want to see the judge", friend: "Somebody will vouch for me", look: "Let me think a minute",
    look2: "Think. Walk around. Don't touch the cake. …I didn't say there's a cake.",
    noFriend: "I called everybody in your phone. They all said \"who?\" and then they all asked if you're eating.",
};

// ═══ WHOEVER ELSE WAS BROUGHT IN ═══  each gives her one thing worth saying to a judge (fact = what she can say; got = how they tell her)
export const BENCH = [
    { id: "parking", key: "npcMan", colors: { Shirt: "#8D6E63", Pants: "#37474F", Hair: "#9E9E9E" }, name: "A man who sold a parking spot", hi: ["I sold it to one person! …Twice! They were both very happy, at different times."], got: "You're seeing Pilpel? Listen. In 1987 she parked across two spots for a whole wedding. It's in a frame at the gas station. You didn't hear it from me.", fact: "Your honor once took two parking spots. For a whole wedding.", hit: "…Who told you about the wedding. …It was a WIDE car." },
    { id: "melon", key: "npcWoman", colors: { Shirt: "#C62828", Pants: "#263238", Hair: "#5D4037" }, name: "A lady who returned a watermelon", hi: ["It wasn't sweet. So I brought it back. …Yes, after. How else would I KNOW?"], got: "The one who wrote you up? He wrote \"Tuesday\". It's not Tuesday. Look at the third copy. I had time. I read everybody's.", fact: "The report says it's Tuesday. It isn't Tuesday.", hit: "Shoshi. What day is it? …Shoshi, don't look at the form, look at the WINDOW." },
    { id: "mic", key: "npcMan", colors: { Shirt: "#1A237E", Pants: "#212121", Hair: "#212121" }, name: "An uncle who wouldn't give back the microphone", hi: ["Two hours and ten minutes. And I hadn't got to the BRIDE yet."], got: "She likes it short, the judge. I spoke before her for fifty minutes once. That's why there's a clock on that wall. It's named after me.", fact: "I'll be shorter than the uncle with the microphone.", hit: "…You have my attention. You have my LOVE. Go on. Shortly." },
    { id: "shush", key: "npcWoman", colors: { Shirt: "#00695C", Pants: "#4E342E", Hair: "#BDBDBD" }, name: "A lady who shushed a bus", hi: ["The whole bus. Sixty people. It worked. That's what frightened them."], got: "Mizrahi's notebook, page four. He drew you. With a crown. A man who draws a person with a crown isn't a witness against her.", fact: "The sergeant drew me in his notebook. With a crown.", hit: "Mizrahi, give me the notebook. …It's a good crown. …Mizrahi, SIT." },
    { id: "goat", key: "npcMan", colors: { Shirt: "#558B2F", Pants: "#5D4037", Hair: "#3E2723" }, name: "A man whose goat took the tram", hi: ["She had a ticket. *I* didn't have a ticket."], got: "Ask Pilpel about rule nine. There is no rule nine. She made it up in '94 and she's been afraid somebody'll look. Say it gently.", fact: "What about rule nine, your honor?", hit: "Rule n… We don't… Nobody's asked about rule nine since ninety-four. Dismiss that part. QUICKLY." },
    { id: "paint", key: "npcWoman", colors: { Shirt: "#F9A825", Pants: "#1A237E", Hair: "#212121" }, name: "A lady who painted her neighbor's half", hi: ["It's ONE staircase! I painted MY half and then I saw his half. I'm only human."], got: "Shoshi writes everything three times, yes? Read all three. In one you did it, in one you didn't, and in one you're a man named Shlomo.", fact: "In the third copy it was a man named Shlomo.", hit: "Bring me the third copy. …Shlomo. …Did anybody ARREST Shlomo?" },
];

// ═══ THE JUDGE ═══
export const STYLES = ["heart", "cheek", "sorry", "law"];
export const MOODS = {
    hungry: { like: { heart: 1, cheek: 0, sorry: 2, law: -1 }, open: ["Quickly. That's my sandwich. It's looking at me and I'm looking at it.", "I have one sandwich and four cases. Guess which one's getting warm."] },
    tired: { like: { heart: 0, cheek: -1, sorry: 2, law: 1 }, open: ["I slept two hours. There's a dog on my street with opinions. Speak softly and speak straight.", "No shouting. If somebody shouts today I'm retiring, and I'm taking the chair."] },
    proud: { like: { heart: 2, cheek: 1, sorry: 1, law: 0 }, open: ["Before we start: my granddaughter said \"grandma\" this morning. To the refrigerator. It counts. Sit.", "I'm in a good mood. I have pictures. Afterwards, everybody's looking at the pictures."] },
    bored: { like: { heart: -1, cheek: 2, sorry: 0, law: 1 }, open: ["Eleven parking tickets this morning. ELEVEN. If you're a parking ticket I'll cry. Surprise me.", "Everybody's sorry. All day long, sorry, sorry. Say something I haven't heard."] },
    fight: { fight: true, like: { heart: 0, cheek: 2, sorry: -1, law: 2 }, open: ["At last, somebody with a mouth. My sister canceled on me tonight. I have a whole argument with nobody to give it to.", "I warmed up on the plumber. Come. Your turn."] },
};
/** The judge's points: weak = what beats it. Her answers are under it, one per style. */
const A = (heart, cheek, sorry, law) => ({ heart, cheek, sorry, law });
export const POINTS = {
    beach: [
        { id: "b1", weak: "law", say: "The sand belongs to everybody!", a: A("Everybody was sitting down, your honor. For once.", "Then why was everybody asking ME for change?", "It does. I got carried away. With a rope.", "The sand, yes. The CHAIRS are private property. Section chair.") },
        { id: "b2", weak: "heart", say: "You charged an old man for a view of the SEA!", a: A("He stayed till the sunset. He told me about his wife. I gave him the umbrella.", "He asked for a refund on the sunset. I said take it up with the sun.", "I'll give him his money back. And the chair.", "I charged for facing it. The view itself was free.") },
        { id: "b3", weak: "cheek", say: "Row A! There is no Row A on a BEACH!", a: A("My grandmother always wanted to sit in Row A. Of anything.", "There is now. There's a waiting list. Would your honor like to be on it?", "I should have called it something humbler. Row Q.", "Without a Row A there's no Row B, and Row B is where the noise is.") },
    ],
    stand: [
        { id: "s1", weak: "sorry", say: "You sold food with no paper! People ATE it!", a: A("They looked thin, your honor. They looked so thin.", "And they came back! With their COUSINS!", "I should have stood in the line. I'll stand in the line.", "A thing eaten standing up isn't a meal. It's an opinion.") },
        { id: "s2", weak: "cheek", say: "The two brothers haven't slept because of your fryer!", a: A("They talked to each other for the first time in years. To complain about me.", "Then we should all thank my fryer.", "I'll turn it down. I didn't know it carried.", "Noise from oil isn't noise. It's weather.") },
        { id: "s3", weak: "heart", say: "And the pickles? Who said you could put out free PICKLES?", a: A("You can't charge a person for a pickle. It breaks something.", "If I'd charged, I'd be here for THAT.", "I'll put a little sign: one each. …Two each.", "A pickle's a condiment. Condiments are outside the law.") },
    ],
    building: [
        { id: "f1", weak: "cheek", say: "Buildings have a number of floors! It's a NUMBER!", a: A("The people on the top floor were lonely up there.", "It had a number. Now it has a better one.", "I'll measure next time. Before. Not after.", "The number was on the poster, your honor. In pencil.") },
        { id: "f2", weak: "law", say: "The neighbor has lost her LIGHT!", a: A("I'll bring her a plant that likes the dark. I'll visit it.", "She's been saying for years it's too hot in there.", "I'll go up myself and ask her what would help.", "Light comes from above. I'm also above. We're at the same height, legally.") },
        { id: "f3", weak: "sorry", say: "Who signed for the cement?", a: A("A man with four children and a truck. He cried. I signed.", "The cement signed for itself. There's a handprint.", "I did. It's my name. It's a bad signature and it's mine.", "It was wet, your honor. Nothing wet is binding.") },
    ],
    paper: [
        { id: "p1", weak: "sorry", say: "That stamp is a VEGETABLE!", a: A("My grandmother made everything out of potatoes. I miss her.", "And it still got approved. TWICE.", "It is. I was tired and I'd peeled one anyway.", "The law says a stamp must be round. It doesn't say what with.") },
        { id: "p2", weak: "heart", say: "Geula has worked at that window for thirty-one years!", a: A("Then let me bring her flowers. Has anybody? In thirty-one years?", "And in thirty-one years nobody made her one of her own!", "I'll go to her window. I'll wait. I'll say it to her face.", "Then she can testify it's a very good likeness.") },
        { id: "p3", weak: "law", say: "If everybody made their own stamps, what would we HAVE?", a: A("Everybody going home in time for supper.", "Shorter lines and better potatoes.", "Chaos. I see it. I'm sorry.", "The same thing we have now, your honor. With starch.") },
    ],
    road: [
        { id: "r1", weak: "sorry", say: "You were in front of a TRAM!", a: A("It rang its bell so sadly, your honor.", "It was behind me. Ask anybody. It was BEHIND.", "I wasn't looking. I'll look. Both ways. Twice.", "The tram has rails. It knew where it was going. I was the one with choices.") },
        { id: "r2", weak: "cheek", say: "There was a sign. With a HAND on it!", a: A("It looked like it was waving. I waved back.", "I thought it wanted five of something.", "I saw it. I pretended I didn't. I'm sorry to the hand.", "A hand has no legal meaning without an arm.") },
        { id: "r3", weak: "heart", say: "A grandmother dropped her bags because of you!", a: A("I picked up every tomato. I carried them up. She gave me soup.", "She dropped them because of the PRICE.", "I'll go to her tomorrow. With tomatoes.", "They were already leaving the bag, your honor. I only witnessed it.") },
    ],
    bump: [
        { id: "u1", weak: "heart", say: "Six people! What did they ever do to you?", a: A("Nothing. They were lovely. One of them asked if I was okay.", "They stood still! In the middle! Of a SIDEWALK!", "Nothing. I'll say it to each of them. All six.", "It was one bump, your honor. It traveled.") },
        { id: "u2", weak: "law", say: "This is a street, not a bowling alley!", a: A("I just wanted to get to the good halva before it closed.", "Then somebody should tell them not to stand in a triangle.", "I'll walk. I'll walk like a person.", "There's no sign that says so. I looked. I was rolling, but I looked.") },
        { id: "u3", weak: "cheek", say: "One of them dropped a phone in his OWN soup!", a: A("I bought him another soup. We're friends now. He's coming to my birthday.", "He was on it with his boss. He THANKED me.", "I'll dry it. I have rice. I'll bring rice.", "He was texting over soup, your honor. That's already a risk.") },
    ],
    spy: [
        { id: "y1", weak: "cheek", say: "You were behind the counter! In somebody else's APRON!", a: A("It smelled like my grandmother's kitchen back there.", "It looks better on me. I have pictures.", "I shouldn't have been there. It was a nice apron.", "An apron has no owner. It has a peg.") },
        { id: "y2", weak: "sorry", say: "A recipe is like a CHILD to a man!", a: A("Then somebody should visit it, your honor. It was all alone in a drawer.", "Then he should teach it not to talk to strangers.", "You're right. I'll forget it. I'm already forgetting the garlic.", "You can't steal a list of vegetables. It's a shopping list with pride.") },
        { id: "y3", weak: "law", say: "And who was paying you? BOTH of them?", a: A("They each asked how the other one is. That's all they ever ask.", "Yes. And neither one tips.", "Both. I'll give it back. Both backs.", "If two people pay you for the same thing, it's called a salary.") },
    ],
    any: [
        { id: "a1", weak: "heart", say: "And what does your mother say about all this?", a: A("She says to say hello, and are you eating.", "She says it's YOUR fault. She's never met you.", "I haven't told her yet. I'm more afraid of her than of you.", "My mother isn't on the form, your honor.") },
        { id: "a2", weak: "sorry", say: "Did you even THINK before you did it?", a: A("I thought about how happy everybody would be.", "I thought about it a LOT. That's what took so long.", "No. That's the whole answer. No.", "The law asks what I did. It never asks if I was thinking. Luckily for everybody.") },
        { id: "a3", weak: "cheek", say: "What if EVERYBODY behaved like this?", a: A("Then nobody'd be lonely.", "Everybody DOES. I walked here. I saw.", "Then it'd be awful. I see it now. I see the whole street.", "Then it'd be a custom, your honor. And customs are protected.") },
        { id: "a4", weak: "law", say: "Give me one reason. ONE.", a: A("Because Mizrahi will miss me if you're nice, and he'll miss me more if you're not.", "I've got three. How long's that sandwich going to live?", "I haven't got one. I'm just sorry.", "Rule six: nobody's guilty before lunch. It's on the wall. Behind the calendar.") },
        { id: "a5", weak: "cheek", say: "Do you think this court is a JOKE?", a: A("I think it's the nicest room I've been yelled at in.", "I think it's a kitchen where somebody turned the sign around, your honor.", "No. I think it's a real one and I'm really in it.", "A joke needs two witnesses. We've only got Shoshi.") },
    ],
};
export const REPLY = {
    mood: ["HA! Write that down. Three times, Shoshi, this one's worth it.", "…That's good. I'm annoyed at how good that is.", "Oh, I LIKE this one. Where did you find this one?"],
    weak: ["…I had an answer to that. I had it in the car.", "Hm. You found the hole in it. My sister never finds the hole in it.", "That's MY argument. I used it on my landlord. It worked."],
    sour: ["No. NO. Wrong day for that. Read the room, motek. It's a small room.", "My plumber says it better. And he's a bad plumber.", "I've put people in the shuk for less than that sentence."],
    ok: ["Fine. It's an answer. I've heard worse. I've SAID worse.", "Mm. Go on. I'm chewing, I'm listening.", "Somebody told me that already today. He was wearing a goat."],
    again: ["You said that already. I'm old, I'm not deaf.", "The same song. Different verse at least, please."],
    lastTime: ["That's from last time! Shoshi has it! In three copies!"],
    in: ["…You waited till I took a breath. Nobody waits. Who RAISED you?", "In the gap! Like a professional!"],
    over: ["Don't you talk over me while I'm talking over you!", "TWO people are talking! One of them has a hammer!"],
    late: ["…Too slow. I've already moved on to being right."],
};
export const VERDICT = {
    free: ["Out! Get out! Best eleven minutes of my week. Case closed. Come Tuesday, I'm here Tuesdays.", "Dismissed. Not because you're right. Because I enjoyed it. Don't tell the plumber."],
    half: ["You're half right, and I'm half tired. So: half. {fine} coins, or a short morning with the crates in the shuk.", "Not bad. Not GOOD. Half the fine, {fine}, or three crates. And stand up straight."],
    full: ["That was terrible. I've had better arguments with the elevator. {fine} coins, or six crates in the shuk, and I want them SHINING."],
    pay: "Pay it · {fine} 💰", scrub: "I'll scrub the crates", broke: "Turn out your pockets. …Lint. Good lint. The crates it is.",
    paid: ["Paid. Shoshi will give you a receipt. She'll give you three."],
    plane: "You're a lovely girl and you have worn out my pen. There's a plane. I looked it up. It's a nice plane.",
};
export const COURTUP = ["Shoshi turns the sign around. It was a police station. Now it's a court.", "The tablecloth means it's a court. Please don't touch the tablecloth.", "Judge Pilpel comes in from the kitchen, with a sandwich."];

// ═══ THE CAKE ═══
export const CAKE = {
    ask: ["Whose cake is this?", "Is it… somebody's birthday?"],
    start: ["It's YOSSI'S birthday! In the back! Everybody! COME! Shoshi, the candles! Who has a lighter? We're the POLICE, who has a LIGHTER?", "It's Shoshi's half birthday! She says it doesn't count! It COUNTS!", "Motek, this one's for YOU. Ten visits. There's your face on it. In jelly. Everybody! SING!"],
    sing: ["HA-YOM YOM HU-LE-DET…", "HA-YOM YOM HU-LE-DET…", "…LE-YOSSI!", "CHAG LO SA-ME-ACH…", "VE-ZER LO PO-RE-ACH…"],
    count: ["One, two, three… how many slices?", "Who doesn't eat nuts?", "Wait, where's the good knife?", "Is that everybody?"],
    seen: ["Lulu! You're going the wrong way! The cake's HERE! Shoshi, a corner piece for Lulu!", "Where are you going without a plate?"],
    caught: ["LULU. Motek. That's the BACK door. Sit. Eat. We'll pretend you were stretching."],
    out: "Behind you, they've reached the second verse. Nobody knows the second verse.",
    hers: ["(tiptoe, tiptoe) …It smells like chocolate. I'm being so strong.", "I left a police station with frosting on my sleeve."],
    bell: "There's a bell on the back door now. It has your name on it.",
};
export const KNOWN = { street: ["…Is that CAKE GIRL? SHOSHI! CAKE GIRL!", "Hey! HEY! You left before the coffee!"], him: ["You know what I told the judge? I told her \"she's in the bathroom\". For a DAY. Come. Before she asks about the plumbing."], opts: ["Fine. I'll come", "I have cake for you", "Run"], gift: "…From Marzipan Street? With the nuts? …I never saw you. But the FILE saw you. Next time, both." , run: "RUN, she says! With my KNEE! …Shoshi, write: she ran. Write it slowly, I'm out of breath." };

// ═══ THE CRATES ═══
export const SCRUB = {
    who: "Shimon (forty years of tomatoes)", emoji: "🍅", color: "#C62828",
    hello: ["The judge sent you? Good. Brush. Water. Crates. That one had fish. I'm sorry about that one.", "You again! I kept the bad ones for you. It's a compliment."],
    clean: ["Look at that! I forgot it was GREEN!", "My mother never got one this clean. Don't tell her. She's right there.", "Next! That one had persimmons. In the spring. Of another year."],
    fish: "THAT one is the fish one. Breathe with your mouth. Then don't.",
    done: ["Forty years, and nobody ever did the corners. Go. Tell Pilpel I said you're a mensch.", "I'm putting one in the window. Empty. So people can see it."],
    left: "You're GOING? There's still {n}! …I'll tell Mizrahi you went for water.",
    hers: ["My hands smell like a hundred salads.", "Honest work. I hate it. I'm so proud of me."],
};

// ═══ SOMEBODY VOUCHES ═══  who (at = where in Jerusalem, local) · says at the station · then they call, three times
export const FRIENDS = [
    { id: "ruchie", name: "Dodah Ruchie", emoji: "🧕", color: "#6A1B9A", at: [57, 116], always: true,
      comes: ["I'm her aunt. I'm EVERYBODY'S aunt. She's coming with me and she's going to eat. Where do I sign? Shoshi, how's your sister?"], again: ["Again I put on shoes for you. You know what my knees say? They say your name."],
      asks: [{ say: "Lulu! You're free! Good. Halva, from the shuk. The one with the coffee. Bring it before it melts, and don't tell me halva doesn't melt.", get: { at: [-50, -167.4], label: "ASK FOR RUCHIE'S HALVA", got: "For Ruchie? Don't pay. I'm still afraid of her from last time." }, thanks: "This is the PISTACHIO. …It's fine. It's fine! Sit, I'll be upset later." }, { say: "Come up a minute. ONE minute. My neighbor doesn't believe I have a niece.", thanks: "You see, Yaffa? A niece. A real one. Turn around, Lulu. Show her the back." }, { say: "What are you wearing? I can hear it's not warm enough. Come, I have a sweater.", thanks: "It was my late cousin's. It itches. That's how you know it's working." }, { say: "Rugelach from Bracha, still hot, and WALK. I'll know if you ran.", get: { at: [-30, -172.6], label: "ASK FOR RUCHIE'S RUGELACH", got: "Two for Ruchie, one for you, and if she asks there were two." }, thanks: "There were three. I can smell three. You're a good girl." }] },
    { id: "zvika", name: "Zvika", emoji: "🎲", color: "#795548", at: [59.6, -5.9],
      comes: ["Is this the girl? She counts moves on her fingers. A person like that can't hurt anybody. I'll sign. My signature is good in four cafés."], again: ["I vouched for you and you were back in a week. A WEEK. The café had a bet. I lost."],
      asks: [{ say: "I'm in the middle of a game and I need somebody to stand behind me and say \"ooh\".", thanks: "Did you see his face? That \"ooh\" was worth two dice." }, { say: "Seeds. The salty ones. From the lane. The man's crying, I can't leave him alone with the board.", get: { at: [-72, -167.4], label: "ASK FOR ZVIKA'S SEEDS", got: "For Zvika? These are the salty ones. The SALTIER ones he has to come for himself. With a doctor." }, thanks: "Good. Now we wait. He'll move by Thursday." }, { say: "Settle something. Come. It'll take a second. It's been going on since 1981.", thanks: "She says I'm right! …She didn't say anything? You saw her FACE. Her face said it." }] },
    { id: "savta", name: "The savta by City Hall", emoji: "👵", color: "#5D4037", at: [9.4, 157],
      comes: ["I don't know her. I see her run past every day. A girl who runs like that is late, not bad. Give me the pen."], again: ["Her? AGAIN? I told you, late. Not bad. Give me the pen, it's my pen by now."],
      asks: [{ say: "Motek? The one I signed for? My bags. They're looking at me. Come carry them eleven steps.", thanks: "Eleven, I said. That was fourteen. I'll owe you three." }, { say: "Tomatoes. Not the soft ones. If he says they're for sauce, LEAVE.", get: { at: [-14, -172.6], label: "ASK FOR THE HARD TOMATOES", got: "He tried. I saw him try. You said \"not for sauce\" and he went pale." }, thanks: "Hard like my husband. He's fine. He's just hard." }, { say: "Come sit by me until the tram. I don't need anything. I need somebody to see that I'm not alone.", thanks: "There. He saw. The one with the hat. He saw." }] },
    { id: "guide", name: "Moti (he gives tours)", emoji: "🚩", color: "#E64A19", at: [9.4, 14],
      comes: ["Ladies and gentlemen, on your left, a police station from a time before chairs. She's with my group. She's ALWAYS been with my group."], again: ["And here, ladies and gentlemen, we see her a second time. Same bench. Some say it's cursed."],
      asks: [{ say: "I have eleven Canadians and one question I can't answer. Stand next to me and look local.", thanks: "You said \"it depends\". GENIUS. They wrote it down!" }, { say: "One of my group's gone. A small man, a big hat. If he's by the shuk, tell him the bus is a metaphor.", get: { at: [-6, -170], label: "TELL THE BIG HAT", got: "The bus is a WHAT? …All right. All right, I'm coming. I bought eleven lemons." }, thanks: "You found Gerald! Nobody's ever found Gerald!" }, { say: "Clap for me. At the end. If one starts, they all start. It's science.", thanks: "You clapped too early. It was BEAUTIFUL. They thought it was over!" }] },
];
export const VOUCH = {
    ask: "Who do I call?", wait: "Mizrahi dials. He likes to dial.", tired: "(they've signed for you already. They want to see it was worth it)",
    owe: "You belong to {name} for a bit. They'll call. They'll call when it's not a good time.",
    nag: ["Did you forget me? I'm sitting here. I'm not sitting HERE, I'm on my feet.", "I'm not saying anything. I'm only saying the police station's four minutes from my house."],
    done: ["All right. You're your own woman again. I'll tell Mizrahi. I'll miss it a little.", "We're even. We're not even. But we're even."],
    letdown: "I went back to Mizrahi. I took my name off. It hurt my hand to do it.",
    hers: ["I'm coming! I'm COMING!", "I should have done the crates."],
};

// ═══ GOING BACK OUT ═══
export const OUT = {
    lift: ["I'm driving down to Tel Aviv anyway. My cousin has a thing. Get in.", "Tel Aviv? It's on my way. It's on nobody's way. Get in."], liftOpts: ["Take me back to {place}", "I'll stay in Jerusalem"],
    door: ["\"Come visit!\" they yelled. At a police station.", "Out. The sun. My sleeve smells like tea."],
};
export const VISIT = { tea: ["Tea! Shoshi! She came for the TEA! …She came for the tea, Shoshi, you don't have to write it.", "Nobody was arrested today. We're very sad. Sit."], opts: ["Just saying hi", "Anything I should know?", "‹ I'll let you work"],
    know: ["The tram has the right of way. The savtas have more right of way than the tram.", "On the beach there's an inspector. When he whistles, people have twenty seconds. I'm not telling you for what.", "Rule nine. Don't ask the judge about rule nine.", "If you're going to do something, don't do it on a Tuesday. She's here on Tuesdays. She's here every day, but on Tuesdays she's HERE."] };
export const TEXTS = {
    ima: { from: "IMA", emoji: "👩", msg: "Sergeant Mizrahi sent me a recipe. WHY does a policeman have my number, Lulu. The recipe is very good." },
    slip: { from: "Sergeant Mizrahi", emoji: "👮", color: "#1565C0", msg: "You forgot your scarf. And that you were under arrest. The scarf is behind the counter." },
};
export const PIN = { id: "jlm:station", name: "The police station (Mizrahi's)", icon: "🚓", good: "🫖 tea · the bench and whoever's on it · ⚖️ Judge Pilpel, who's eating" };
/** Shoshi knows what kind of day the judge is having. (She heard it on the phone. Three times.) */
export const HINT = {
    hungry: "She hasn't had lunch. Say sorry, say it fast, and don't quote anything.", tired: "She was up all night with a dog. Not HER dog. Be soft, be honest, no jokes.",
    proud: "The baby said a word today. She's telling everybody. If you've got a grandmother in your story, use the grandmother.", bored: "Nothing but parking since eight. If one more person says sorry she'll scream. Make her laugh.",
    fight: "Her sister canceled. She has a whole argument ready and nobody to have it with. Go in there and ARGUE.",
    idle: ["Three copies. One for the file, one for the other file, and one so the files don't fight.", "I'm not slow. I'm THOROUGH. Thorough. Thorough.", "You want to know something about somebody? No? Three times I asked."],
};
export const SCRUBASK = "Give me the crates", SCRUBYES = ["No judge? Straight to the crates? …Shoshi, stand up. This is an honest person. I want everybody to see it.", "The crates! Voluntarily! Shimon'll faint. He'll faint into the crates."];
