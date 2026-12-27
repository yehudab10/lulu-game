// features/space/ways/crook-lines.js: 🗣️ the words of the crooked ways (3d/docs/words.md: short, spoken, warm). Papers and suit are visibly silly; whoever is fooled has a nice day.
export const SHADY = {
    short: { laundry: "WEAR", crate: "HIDE" }, spot: { suit: "Put on somebody's suit", soup: "Get into the soup crate" }, show: "Show him my papers", take: "Take something up for him", buy: p => `Papers, slightly used · ${p} 💰`, voice: "Ask about the seat with the binder", back: p => `Give him his things · ${p} 💰`, cake: p => `Pay for the cake · ${p} 💰`,
    rest: "Nothing goes up today. Even the soup is resting.",
    presser: "These are from Mr. Presser. He doesn't make false papers, he makes papers. It says you're an astronaut. In one place it says it with a pen.", buyYes: p => `Take them · ${p} 💰`, poor: "Paper costs money. That's why it's called money, it's also paper.", bought: "Zanvil reads slowly. Where it's silly, put your thumb.",
    sold: { good: ["It's been UP? You can taste it. I'm not going to taste it. I'm going to sell it.", "This one's still cold. Beautiful. That's how you know."], full: "I've got a whole blanket of up already. I'll take it. For a little less. It's only air that was high." },
    cakePoor: "That's not a cake. That's a slice. Of a different cake.", cakePaid: "Fine. It was good cake. It had my name on it. Nobody ever put my name on a cake. …If they call again, tell them I'm free Thursday.",
    cakeMind: ["The Library of Elbows sent me a bill. For the cake. There IS no Library of Elbows. The cake was real.", "I gave a speech. There were nine people. They cried. And then a waiter handed me this."],
    counted: { zanvil: ["You weren't on the list. I read it twice. I read it to my WIFE. You weren't on it.", "Three went up. Four came back. I don't like it when there's extra."], faivish: ["They wrote me from up there. \"One pot, with a head on it.\" I sent TWELVE jars and I got a letter about a head.", "I found the jars. Behind the crate. Very neat. Soup doesn't stack itself."] },
    pass: { suit: "Four? It said three. It's last year's list, last year there were less people. Go, go, they're waiting.", papers: "It's in order. There's a stamp. I love a stamp. Go to the tower, tell them Zanvil read it. ALL of it.", soup: "Forty. That's soup. Soup goes up." },
};
/** 🧑‍🚀 The suit: whatever the crew does before they go, she does too. */
export const STEP = {
    how: { touch: "Do what they do. Swipe: ↑ ← → ↓", key: "Do what they do: ↑ ← → ↓" }, hum: ["One, two, three. …Three?", "Is one of them short?", "They stretch, they stretch. When do they work?", "Moish, you got a haircut?"],
    off: ["Why is that one going the other way?", "The short one's got her own exercises.", "Moish? You all right? You're bending like a different person."], good: ["Very nice. Like a wedding.", "Look at that. Four of them, one brain."], bad: "That one, I never saw in my life. I like her. But I never saw her.", sign: "LAUNDRY",
};
/** 📄 The papers: [the line, silly?]. */
export const PAPER = {
    how: { touch: "Put your thumb on the silly lines when he gets there", key: "▲ ▼ your thumb over the silly lines when he gets there" }, title: "OFFICIAL", lines: [["NAME: LULU", 0], ["ALMOST AN ASTRONAUT", 1], ["HEIGHT: NORMAL", 0], ["BEEN UP: ON A CHAIR", 1], ["EATS: YES", 0], ["SIGNED: HER MOTHER", 1]],
    reads: ["Lulu. All right, Lulu.", "", "Normal. Me too, once.", "", "Eats. Good. Important.", ""], silly: ["…Almost? What's ALMOST?", "On a CHAIR?", "Her mother signed it. It's a nice signature."], thumb: ["Your thumb, sweetheart. I'm reading there.", "I can't read a thumb."], cover: ["It's smudged there. A big, pink smudge.", "They print these so badly."], end: { well: "Beautiful papers.", okay: "I've seen papers. These are also papers.", bad: "I read slowly. But I read." },
};
/** 🥣 The crate: the scale says forty, and she isn't forty. */
export const CRATE = {
    how: { touch: "Tap to put a jar out. Not while he's looking", key: "{e} puts a jar out. Not while he's looking" }, word: "Jar", label: "SOUP", weigh: "Forty. It should say forty. Why doesn't it say forty?", back: ["Now where did I put that. The other one. The thing.", "One screw. There's always one screw.", "I had a pencil. It was behind my ear. Which ear."], turn: ["…So.", "Hm?", "Now then."], seen: ["The soup moved.", "Soup doesn't have a hand.", "I had this once with a cholent. That one also waved."], end: "There. Forty.", late: "I'll weigh it again. I'll weigh it with the lid off.",
};
/** 📞 The call: what the Library of Elbows sounds like, with four things from a kitchen. ask: [what Yitta thinks she hears next, which thing]. */
export const VOICE = {
    ask: "The next seat? That's the girl with the binder. She'd give it up for one thing: somebody important who calls her. You know somebody important? No? You've got a kitchen?",
    how: { touch: "Make the noise she's waiting for", key: "◀ ▶ a thing, {e} makes the noise" }, word: "Noise", open: "Miss Zeiger? The Library of Elbows. Please hold for the director.", hello: "The LIBRARY? Of ELBOWS? One second. I'm sitting. I'm standing!",
    asks: [["Is that your front door? It sounds HEAVY.", "lid"], ["You're having tea? Of course you're having tea.", "spoon"], ["It's so windy. Are you on a high floor?", "fan"], ["Is that the director? What's his voice like?", "duck"], ["Another door! How many doors ARE there?", "lid"], ["He's stirring. He's thinking. I can hear him think.", "spoon"], ["Is he laughing? Did I say something funny?", "duck"]],
    yes: { lid: "What a DOOR.", spoon: "In a real glass. I knew it.", fan: "A corner office. With weather.", duck: "He sounds so natural." }, no: ["That's… is that a duck?", "What kind of library is this?", "Hello? Something fell. Something wet."], win: "They want me to speak! About CHAPTER NINE! Today! There's going to be CAKE!", lose: "Lulu? Why is the Library of Elbows behind the laundry?", hers: "(she looks so happy)",
    after: "She ran. With both binders. So nobody's in that seat. I'm not saying anything. I'm saying: tower.", failed: "She knew your voice. Everybody knows your voice. It's a voice.",
};
/** 📦 Things for Getsh, into the suit. */
export const STUFF = {
    ask: "You're going up without a ticket? Good, with a ticket they look in your pockets. Take a few things for me. When they've BEEN UP, they're worth something. Not too many. It shows.",
    how: { touch: "Tap to put one in. ✋ when that's enough", key: "▶ one more, {e} when that's enough" }, word: "Enough", more: ["One. It's nothing. It's a pocket.", "Two. You ate a good lunch.", "Three. You ate two lunches.", "Four. Now you're a person with news.", "Five. The suit's looking at me.", "Six. It walks by itself.", "Seven. Sit down in that and it squeaks.", "Eight. That's not a suit. That's a sofa."], end: "Bring them back a little cold. And don't sit on the kugel.",
};
/** 🏃 Seen through. A person first. */
export const RUN = {
    see: { suit: "Moish has a mustache. Where's the mustache? …Hey. HEY!", papers: "Wait. WAIT. It says ALMOST!", soup: "Soup doesn't wear shoes! That soup has SHOES!", parcels: "Your suit is dripping, sweetheart. Is that… is that KUGEL?" },
    how: { touch: "Tap to hop over", key: "{e} to hop over" }, word: "HOP", puff: ["Wait! I only want to TALK!", "I'm sixty-one! I had soup!", "It's not even YOURS!", "Slower! We can both go slower!"], trip: ["Oy, careful!", "Watch the bucket! It's a good bucket!"],
    got: ["I've got you. Don't go anywhere. Give me a second. …Give me two.", "There. Nobody run. I beg you."], away: ["How do you SPELL it? The name! For the LIST!", "Fine! Go! I'm writing down the HAIR!"],
    ask: { zanvil: "Thirty years I stand at a gate. You know how many people tried to get IN? You're the first. I'm a little proud. So what do I do with you?", faivish: "You sat in the soup. The whole time? In the SOUP? Was it warm at least? …What do I do with you now?" }, sorry: "Say sorry", soupy: "Say it was a mistake",
    said: { sorry: "I know you are. Your whole face is sorry. I still have to call, sweetheart. They'll be nice. Take a cookie, it's a long ride.", mistake: "A mistake. All right. I'll write: a mistake. It's a long word. They'll be here before I finish it." }, list: "You wanted to be on the list? So now you're on the list.",
};
/** ⚖️ In court. */
export const COURT = {
    suit: { cop: ["That suit says MOISH. You're not Moish. I KNOW Moish."], lulu: ["It was in a bag! It said LAUNDRY! I was DOING the laundry!"], arg: "my client merely returned the suit to the place where suits go.", prosecutor: "She was seen stretching, Your Honor. With the crew. She was very good at it.", judge: "The laundry comes back Tuesday, Miss Lulu. So do you." },
    papers: { cop: ["\"Almost an astronaut.\" Almost is not a job, Lulu."], lulu: ["My mother signed it! You're saying my MOTHER isn't official?"], arg: "every word on that paper is true, especially the word ALMOST.", prosecutor: "The people would like to know who stamps a paper with a potato.", judge: "I called the mother. She says it's her signature. She also says to stand up straight." },
    soup: { cop: ["You were traveling as SOUP?"], lulu: ["I was near the soup. The soup was near ME."], arg: "my client weighed exactly forty, which is what it said on the crate.", prosecutor: "There were twelve jars behind that crate, Your Honor. Neatly. She stacked them.", judge: "In my court you're a person. Persons buy a ticket." },
    parcels: { cop: ["There's kugel in the lining. Why is there kugel in the LINING?"], lulu: ["I get hungry in the sleeve."], arg: "it is no crime to have a large lunch in several places.", prosecutor: "It was labeled, Your Honor. It said FOR AFTER.", judge: "I'll need to keep the evidence. For after." },
};
