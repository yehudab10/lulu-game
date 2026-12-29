// features/guys/data.js — 🫱 I KNOW A GUY, the people and the words. A favor is held by a person and told by a person: never a number,
// never coins. Protektzia here is about lines, chairs and pots: never the army, an election, a party or a real person.

/** THE SWITCH: `?guys=0` turns it off for a page; a test page only with `&enable=…guys…`. */
export const SWITCH = { on: true };

/** The doors a name can open (other features offer theirs), who sits there, and whom that person isn't speaking to. */
export const DOORS = {
    window: { keeper: "Dudi", feuds: ["moti"] },
    judge: { keeper: "the judge", feuds: ["shimon"] },
    inspector: { keeper: "the inspector", feuds: ["avi"] },
    contractor: { keeper: "Kobi", feuds: ["ganz"] },
    rental: { keeper: "Shuki", feuds: ["nissim"] },
};

/** does: the doors he has · feuds: whom he isn't speaking to · owesLine: what he says while he owes her · asks: when HE calls ·
 *  home: where he is found · says / nope: more of him. */
export const GUYS = [
    { id: "zvika", name: "Zvika", emoji: "🎲", color: "#5D4037", at: "his table on Ben Yehuda", pin: "jlm:sheshbesh", does: ["window", "judge"], feuds: ["moti"],
        knows: "My sister's boy, Dudi, sits at Window 4. A genius. He has a CHAIR.",
        feud: "Moti? The guide? We don't speak. 1994. He knows what he did with that six.",
        asks: "The table has to come back DOWN. All three floors. The light's better downstairs.",
        owesLine: ["Everybody up! THIS is the girl who carried my table!", "For you, Dudi opens the window. You say Zvika. You say it ONCE.", "I owe you one. I don't like it. Use it already."],
        evenLine: ["We're even. It's very quiet, being even.", "You used me, I used you. That's called friends."],
        sourLine: ["*moves a checker, looks at nobody*", "Somebody is standing next to my table. I don't see who."] },
    { id: "moti", name: "Moti", emoji: "🚩", color: "#1565C0", at: "Zion Square, with the little flag", pin: "jlm:tram", does: ["inspector", "rental"], feuds: ["zvika"],
        knows: "Every inspector in this city took my tour. Twice. They get a day off for it.",
        feud: "Zvika says I moved a checker in 1994. I SNEEZED. The checker moved.",
        asks: "A new group. Forty-one people, one bathroom. I need you to count them. Every five minutes.",
        owesLine: ["There she is! She brought back ALL of them! Nobody brings back all of them!", "I owe you one. Say my name to an inspector and watch him look for his flag."],
        evenLine: ["Even! Beautiful! Follow the flag!", "You did me one, I did you one. On your left: friendship."],
        sourLine: ["On your left, a bakery. On your right, somebody I don't know.", "*holds the flag up between the two of you*"] },
    { id: "ruchie", name: "Dodah Ruchie", emoji: "🧕", color: "#AD1457", at: "Shivtei Israel Street", pin: "ilhotel:jerusalem:ruchie", does: ["judge", "inspector"], feuds: ["ganz"],
        knows: "The judge? I know her mother. She was a biter. I don't say that to everybody.",
        feud: "Mrs. Ganz has had my honey cake recipe since Pesach. She says it's HERS. I say nothing. For an hour, if you have an hour.",
        asks: "The pot, mammele. My big pot. She'll never bring it back by herself. Go get it, and don't eat what she gives you.",
        owesLine: ["Family doesn't owe. But YOU, I owe. Don't tell Ima I said it.", "The soup got there HOT. I heard. I hear everything. I owe you one."],
        evenLine: ["Even? Family isn't even. Sit. Eat.", "You did for me, I did for you. Now eat."],
        sourLine: ["I'm not angry. I'm making soup. For OTHER people.", "Family forgives. Not today."] },
    { id: "ganz", name: "Mrs. Ganz", emoji: "💛", color: "#F9A825", at: "next door to the sem", pin: "sem:campus", does: ["judge", "rental"], feuds: ["ruchie"],
        knows: "Shuki from the rental cars? I taught him to read. He reads very slowly. He'll listen to me.",
        feud: "Your aunt Ruchie says I took her recipe. A doll, your aunt. A liar, but a doll.",
        asks: "I made too much kugel again. It has to go to the hotel while it's warm. All of it, sweetheart.",
        owesLine: ["You carried it like it was a baby! I owe you, doll.", "Somebody should owe you something. I decided it's me."],
        evenLine: ["We're even, doll. Take a cookie anyway.", "Even is a cold word. Take a cookie."],
        sourLine: ["I'm not home. *she is standing in the doorway*", "The cookies are finished. There's a plate behind her. It's full."] },
    { id: "nissim", name: "Nissim", emoji: "🍽️", color: "#37474F", at: "What There Is, off Ben Yehuda", pin: "jlm:benyehuda", does: ["window", "contractor"], feuds: ["shimon"],
        knows: "Kobi the contractor eats by us. He owes Savta Flora for nine years of soup. He'll pick up.",
        feud: "Shimon from the hotel sends people to the BUFFET. Forty salads. Did anybody ever cry from forty salads? By us they cry.",
        asks: "Eleven teas for the men across the street. Hot. They're watching. They're always watching.",
        owesLine: ["*almost smiles*", "I owe you. That's all I'm saying. It's more than I said to my wife this week."],
        evenLine: ["Even. *puts down a pickle you didn't order*", "We're good. Sit where I tell you."],
        sourLine: ["There's no table. *the room is empty*", "The kitchen's closed. *a pot is boiling*"] },
    { id: "avi", name: "Avi", emoji: "🛡️", color: "#37474F", at: "the gate at Midreshet Tequila", pin: "sem:campus", does: ["rental", "contractor"], feuds: ["shimon"],
        knows: "Shuki with the cars and me, same class. He copied from me. We both failed. It's a bond.",
        feud: "Shimon the doorman took my parking spot. I don't have a car. HE doesn't have a car. That's not the point.",
        asks: "I need twenty minutes. Stand at the gate, look serious. If somebody says he's the plumber, he is NOT the plumber.",
        owesLine: ["The gate stood! Nobody got in! Not even the principal! I owe you one.", "For you I open the gate AND the small gate."],
        evenLine: ["Even. Walk straight ahead.", "We're even. Bag on the table anyway."],
        sourLine: ["Name? …Spell it. …No. Not on the list.", "I'm looking at the list. It's a long list. You're not on it."] },
    { id: "shimon", name: "Shimon", emoji: "🚪", color: "#8D1B1B", at: "the door of the King Dovid", pin: "ilhotel:jerusalem:kingdovid", does: ["inspector", "contractor"], feuds: ["avi", "nissim"],
        knows: "The inspector's wife sings at our weddings. I hold the door for that woman. In the RAIN.",
        feud: "Avi at the seminary calls it 'his' spot. It has a tree in it. It was always the tree's spot.",
        asks: "A delegation. Nobody knows from where. Stand here, hold the door, and salute the right one.",
        owesLine: ["*salutes, and means it*", "I owe you. A doorman doesn't owe. Write down the date."],
        evenLine: ["*a small salute*", "Even. Mind the step."],
        sourLine: ["*the door is suddenly very heavy*", "Residents only, madam. *a pigeon walks in*"] },
];
/** Somebody everybody says they know. She never met him, and neither has anybody else. */
export const NOBODY = { id: "nobody", name: "Avrum", emoji: "🤷", color: "#607D8B" };

/** What the one at the door says. {g} the guy · {k} the keeper · {v} the guy who has the guy. */
export const SAY = {
    ok: ["{g}? OUR {g}? Why didn't you say so? *something opens*", "You're {g}'s girl! Come in, come in. Not you, sir. HER.", "{g} called you 'the only serious person in the city.' Sit."],
    never: ["{g}. Fine. What's {g}'s mother's name? …Take your time. …So you don't know {g}.", "I know {a} {g}. {g} doesn't know YOU. I just asked. Over there, by the plant.", "Everybody knows {g}! What does he look like? …'Regular'? {g}?!"],
    cold: ["I called {g}. 'Very nice girl,' I hear. That's not a favor. That's a review.", "{g} says hello back. That's all. Hello isn't a permit."],
    twice: ["{g}? Again? {g} isn't a bus. You don't take {g} twice.", "I called {g}. It was quiet for a long time. Then I heard, 'AGAIN?'"],
    feud: ["{g}?! You come in here and say {g}?! I haven't spoken to {g} since the business with the thing!", "In this room we don't say {g}. Now I have to wash the desk."],
    wrong: ["{g}'s a good person. The wrong good person.", "{g}? What does {g} have to do with this?"],
    sour: ["I called {g}. 'Who?' And a click. {g} KNOWS who.", "{g} never heard of you. I heard about it for ten minutes."],
};
/** …and the guy himself, when it wasn't his door. */
export const VIA = ["I'm not the guy. I'm the guy who has the guy. Talk to {v}.", "Not me. {v}. Don't say I sent you. Say {v}'s OTHER friend sent you.", "For that you need {v}. {v} doesn't know it yet."];
/** She drops a name: the question, and the ways to say it. */
export const DROP = { ask: "Do you want to say who sent you?", row: n => `"${n} sent me."`, no: "‹ Say nothing" };

/** He calls. */
export const RING = {
    call: "Lulu. It's {g}. You're busy? Good. {asks}",
    opts: ["\"I'm on my way.\"", "\"One minute. I'm next in line.\"", "\"Wrong number.\""],
    coming: ["Good. Bring your hands.", "I knew it. I told everybody. Come."],
    later: ["One minute? In THIS country? Fine. I'll sit on it. It's a figure of speech. I'm sitting on it.", "Next in line! Mazel tov. I'll hold it up with my head."],
    wrong: ["Wrong number. …I see. …I'm looking at your PICTURE on my phone, Lulu.", "I hear the line. I hear the kettle. I hear GEULA. Wrong number, she says."],
    nag: ["It's {g}. I'm still here. So is IT.", "It's {g}. My neighbor asked who I'm waiting for. I didn't say. The whole building guessed.", "It's {g}. I'm not calling to say anything. I'm calling so you'll know I'm not saying anything."],
    gaveUp: "It's {g}. Somebody else came. A stranger. She was very nice. That's all. Be well.",
    mid: ["\"{g}! Not NOW!\"", "\"Of course he's calling. Of course NOW.\""],
};
/** Peace after a quarrel, a debt paid, and a new favor. */
export const DONE = {
    peace: ["Fine. Now I'm speaking to you. Speaking isn't owing.", "Good. We're where we were before you did what you did."],
    paid: ["Now we're even. I don't remember a thing. I remember all of it, but we're even.", "You came! In the MIDDLE of something! That's a person."],
    owes: ["I owe you one. Don't tell people. Everybody will want one.", "One favor. You say my name, a door opens. ONE door. ONCE."],
};
/** How things stand, for 📞 Contacts (his face and one sentence; never a count). */
export const ROW = { title: "People you know there", sub: "Somebody always has a guy",
    owes: "{g} owes you one. You'll hear about it.", debt: "{g} opened a door for you, and is waiting for you to come.",
    sour: "{g} isn't speaking to you. Somebody should do something nice.", even: "You and {g} are even.", met: "You've met. That's all it is, so far." };
/** Bubbe has an opinion (home, 📱). */
export const BUBBE = { zvika: "ZVIKA? With the board? He proposed to my cousin in 1961. With a DICE. She said no. She still has the dice.",
    moti: "A guide? Moti? He once took my friend Pesha around the wrong CITY for an hour. She bought a magnet anyway. A good guide.",
    ruchie: "Ruchie owes you a favor? Ruchie? Write it down and put it in the bank.",
    ganz: "Mrs. Ganz! She was at my wedding. She told me the chicken was dry. It was dry.",
    nissim: "Nissim almost smiled? At YOU? His father almost smiled at me once. I think about it.",
    avi: "You know a guard. Good. A guard, a plumber and a doctor. That's all a person needs.",
    shimon: "The doorman from the King Dovid? He saluted my sister. She went back out and came in again." };
