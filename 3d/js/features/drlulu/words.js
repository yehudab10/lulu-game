// features/drlulu/words.js — 🩺 DR. LULU, every word of it (pure). The front is one of evil's (features/evil/state.js › SCHEMES); the work is clay.
// THE LINE (3d/docs/next/DARK.md): chins, ears, eyebrows, foreheads, cheeks, hair and a smile. Nothing else of a person is ever mentioned here. Clay only: hands, a rolling pin, a wet towel.
const M = "npcMan", W = "npcWoman", P = (key, name, Top, Bottom, Hair) => ({ key, name, colors: Object.assign({ Top, Bottom }, Hair ? { Hair } : {}) });
export const FACES = {
    id: "faces", emoji: "🩺", icon: "mask", name: "Dr. Lulu", own: true, fixed: true, pal: ["#DFF1EE", "#6E8F8B", "#00897B"], plate: ["#00574B", "#E0F7F2"],
    pitch: "Faces. People don't like theirs. You've got two hands and a bucket of clay. A white coat, a diploma from a cereal box, and nobody asks what you're a doctor OF.",
    signs: ["DR. LULU", "DR. LULU, FACES", "DR. LULU! FACES!", "NEW FACES NOW", "YOUR FACE IS WRONG"],
    subs: ["a second opinion about your chin", "chins · ears · eyebrows", "extra eyebrows with everything", "buy two chins, wear one", "come in before somebody sees you"],
    who: P(W, "Mrs. Teigman", "#4DB6AC", "#37474F", "#8D6E63"),
    hi: ["I was in wedding cakes for thirty years. It's the same thing. You just can't put them in the fridge.", "Doctor! The clay's soft, the towel's wet, and I only sat on one face today.", "They ask what you studied. I say, \"All night.\""],
    empty: "Nobody's waiting. I did my own eyebrows. Then I did them again. Look at me. I'm shocked.",
    sells: ["He came in as himself. That's the last anybody saw of THAT.", "She said, make me look awake. I said, how awake? She said, like I heard a noise.", "He asked if it's permanent. I said, nothing's permanent. He cried. It ran.", "She brought a picture of a lamp. We don't judge."],
    dial: ["One face, a fair price, and a cookie. My heart!", "A face is a face. What it costs is what it costs.", "Everybody gets a second pair of eyebrows. They didn't ask. They'll THANK us.", "Three pairs. And I put water in the clay. In the sun it… relaxes.", "Four pairs, and it's mostly water. By Thursday their chin's in their soup. By then we're closed."],
    work: { label: "Next, please", done: ["That's a face. I'd marry that face.", "Doctor, you've got hands."], step: "face" },
    turn: { label: "Buy a frame for the diploma", ask: "It's from the cereal box, I know. It says \"Captain Crunchberg's Official Doctor\". But in a GOLD frame, with a little lamp on it? Nobody reads a thing with a lamp on it.",
        done: "{n}, and it's hung. With the lamp. Two people bowed. I bowed too.", front: "A REAL DIPLOMA INSIDE", later: "A lady read the whole diploma. All of it. She said, \"Part of a balanced breakfast?\" I said it's Latin." },
    detective: { key: W, name: "Mrs. Lineal", colors: { Top: "#5C6BC0", Bottom: "#263238", Hair: "#9E9E9E" }, emoji: "📏", of: "the Board of Faces",
        near: ["Don't mind me. I'm a lady with a ruler. I'm measuring the… day.", "Four people went past with the same eyebrows. TWICE each. I counted them. I measured them."],
        ask: "Mrs. Lineal, Board of Faces. There's a new chin on this avenue, and nobody at the Board signed for it. What are you a doctor of?",
        a: ["\"Everything.\"", "\"Clay. I'm not a doctor.\"", "\"Have a fruit basket.\""], r: ["Everything. That's a lot of diplomas. I'll need to see all of them. Bring a cart.", "…You're not a doctor. You SAID it. I've been doing this thirty years, and nobody ever just said it. I have to sit down.", "Is that a mango? With a FACE on it? …I saw nobody. I measured nothing."], bad: "I measured the mango. It's evidence. It's eleven centimeters of evidence." },
    visitors: [
        Object.assign(P(M, "Mr. Zwirn", "#5E35B1", "#37474F", "#5D4037"), { open: "I asked for a serious face. My wife told me the car's gone, and I couldn't stop SMILING at her." }),
        Object.assign(P(W, "Mrs. Pilpel", "#F4511E", "#455A64", "#4E342E"), { open: "My chin slid. At the butcher's. He weighed it before I could say anything. I paid for it." }),
        Object.assign(P(M, "Gimpel from the bank", "#00838F", "#263238", "#212121"), { open: "I've got these ears now. I hear EVERYTHING. I heard what my boss had for lunch. I heard him regret it." }),
        Object.assign(P(W, "Mrs. Oberlander", "#C2185B", "#5D4037", "#9E9E9E"), { open: "I look so surprised that people keep telling me news. I don't want news! I've got enough news!" }),
        Object.assign(P(M, "Mr. Kvell", "#7CB342", "#37474F", "#BDBDBD"), { open: "The phone doesn't know my face. The door doesn't know my face. My MOTHER said, \"Can I help you?\"" }),
        Object.assign(P(W, "Mrs. Drang", "#3949AB", "#4E342E", "#6D4C41"), { open: "One eyebrow's up. Only one. I've been in four arguments since breakfast, and I didn't say a word." }),
    ],
    tenant: "You do FACES? You can't even do my faucet! I came in here for eyebrows, and I pay you rent! With THIS face!",
    again: { refund: "My money? In my hand? …Look, it's smiling. No, that's just how you made it.", sorry: "She's sorry. I'd cry, but it runs.", blame: "I'M wearing it wrong? It's my FACE! Where else should I wear it?!", sell: "A second face, on top? So nobody sees the first one? …That's not stupid. That scares me." },
    blame: "You're wearing it wrong", sell: "What you need is a second one on top",
    letter: ["Dear Face,", "Thank you for your complaint. We don't recognize you.", "Please keep out of the sun, the soup, and strong opinions.", "Dr. Lulu is not a doctor, a lawyer, or available."],
    song: ["♪ If your chin has let you down,", "if your cheeks don't know the town,", "sit right down and close your eyes:", "you'll go home as a surprise! ♪"],
    terms: ["A NEW YOU*", "*some of the old you included", "do not sneeze for one hour", "eyebrows sold in pairs. pairs sold in pairs", "if your chin arrives before you, wait for it", "not a doctor. not even a little", "you are now a before picture"],
    ends: {
        raid: { plate: ["CLOSED BY THE BOARD", "ruler enclosed"], text: "They took the clay, the coat and the diploma. She read it. Out loud. \"Collect all six.\" I've never been so ashamed, and I've dropped a wedding cake.", scene: "\"Doctor,\" says Mrs. Lineal, \"what's this called?\" She points at her elbow. Lulu thinks about it for a long time. \"…A corner?\" Mrs. Lineal puts away the ruler." },
        mob: { plate: ["THE FACES TOOK IT", "all of them, smiling"], text: "They all came. You couldn't tell who was angry, they've all got the same smile. They took the chair, the bucket and the big lamp. Very politely. SMILING." },
        sold: { plate: ["VISAGE & SONS", "faces by the dozen"], text: "Visage and Sons loved it. They've got one face. They're going to put it on everybody. \"It saves time,\" he said. Everybody at Visage looks like him.", ask: "Good afternoon. Visage and Sons. We make one face, in three sizes. We'd like your chair, your chart and your line of customers. {n} coins." },
        closed: { plate: ["THE DOCTOR IS OUT", "she was never in"], text: "I put the wet towel over the clay, like a cake. You did good things to some of those people, Doctor. The others we won't discuss." },
        sorry: { plate: ["WE'RE SORRY", "you looked fine before"], text: "I gave them all their money back at the door, and I told every one of them, \"You looked fine before.\" Six of them cried. Two of them really did look fine before." },
    },
    tale: "makes people new faces out of clay, and she isn't a doctor of anything",
};
FACES.locked = "Locked. There's a note: \"Ask Mr. Gesheft for the key. He's by an empty shop. He's always by an empty shop.\"";
/** 👯 A friend in the chair. */
export const PAL = {
    pick: "Sit, sit. What did you bring? A picture, a dream, a vegetable?", wait: "Hold still. The doctor's washing her hands", yes: n => `🩺 ${n} is coming to sit in your chair`, help: n => `🩺 ${n} needs a second pair of hands. Go to Dr. Lulu on the avenue`, keep: "It holds about twenty minutes. Out there. On the street. Where PEOPLE are.", yesKeep: "I'm keeping it on", towel: "The wet towel, please", half: "The right side is yours", halfDone: "My half's perfect. I can't speak for the other half.",
    come: n => `🩺 ${n} wants to do your face. Go to Dr. Lulu on the avenue`,
    good: ["That's ME? I'd vote for me.", "I look like I've got a lawyer. I LOVE it."], bad: ["Is there a mirror that lies? Bring that one.", "We're still friends. My face isn't. But we are."], left: "They got up! With half a chin! …I'll finish it anyway. It's a principle.", doctorLeft: "🩺 The doctor stepped out. You've still got your own face",
};
export const CHARGE = "FACES WITHOUT A LICENSE (CLAY)";
export const COURT = { key: CHARGE, weight: 2,
    cop: ["We asked for her license, your honor. She showed us a prize from a cereal box. The other side was a maze.", "I went in to arrest her. I came out with these eyebrows. I like them. I'm still arresting her."],
    lulu: ["Nobody asked if I was a doctor! They asked if I was OPEN!", "It's CLAY! It washes off! Mostly! With time!"],
    arg: "my client is a sculptor, your honor, and the public kept sitting down in front of her.",
    prosecutor: ["Will the witness please stand. No, the OTHER one. …Your honor, the prosecution cannot tell the witnesses apart.", "Exhibit A is a chin. It was a different chin on Monday."],
    judge: ["The court had a little something done about the forehead in the spring, and will say no more about it. Proceed."] };

/** What the one in the chair says, while hands are in their face and after. */
export const CHAIR = {
    sit: ["Will it hurt? …My wallet, I mean.", "Don't tell me anything. Just do it.", "Is that a rolling pin?", "Your hands are COLD, Doctor."],
    pull: { chin: ["That'th my chin!", "It goes that FAR?"], ear: ["I can hear my house!", "Easy! I need those for my glasses!"], brow: ["Ooh. I feel surprised.", "Is that anger? I feel anger."], top: ["More room up there! For what?", "I'm having taller thoughts."], cheek: ["Bwah.", "I feel like a hamster!"], hair: ["Up? Up is good.", "My hair's an idea now."], smile: ["Hee. HEE. I didn't do that!", "I'm not even happy!"] },
    warm: ["It's getting warm. Is it supposed to get warm?", "Doctor, I think I'm… drooping."],
    ah: ["Ah… ah…"], choo: ["CHOO!"], bless: ["Sorry. Is it still on?"],
    wow: ["That's… me. That's the me I MEANT!", "I'm going to go stand somewhere. Anywhere. I just want to be SEEN.", "I'm calling everybody. Then I'm calling them again, on video."],
    good: ["Oh, that's nice. That's very nice. Hello, me.", "I'd say good morning to that."],
    ok: ["It's… a face. It's definitely a face.", "From the side it's good. I'll stand sideways."],
    bad: ["Who's THAT? …Where am I? …Oh no.", "My mother's going to call the police. On ME."],
    awful: ["I showed you a PICTURE!", "I can see my own ear. Why can I see my own ear?"],
    half: ["You're done? You didn't do anything. …Fine. I like it. It's cheap."],
};
/** Mrs. Teigman, about what just left the chair. */
export const TEIG = { wow: ["Doctor. I've got a tear. Don't touch it, it's holding my cheek on."], good: ["Very nice. That one'll send her sister.", "Clean edges. I'd put a sugar flower on it."], ok: ["Well. It's symmetrical, if you walk past it fast."], bad: ["I said, \"It settles.\" It won't settle. Let's lock the door for a minute."], awful: ["I gave them the back door. And a bag. With holes in it."] };
/** Out in the town, for weeks. {n}: their name. By how it came out. */
export const STREET = {
    hello: { wow: ["DOCTOR! Look at me! No, look at me from THERE!", "Doctor Lulu! I walked past a window, and I said hello to it!", "People move over on the bench for me now. It's the chin."], good: ["Doctor! It's still on!", "My sister's asking who did it. I'm not telling. …I told her.", "Good morning, Doctor! I slept on my back. Like you said."], ok: ["Hello, Doctor. You can't tell, right? …CAN you tell?", "Doctor. From this side it's nice. Stay on this side."], bad: ["Oh. It's you. This is my angry face. You can't tell. NOBODY can tell.", "The bakery lady asked if I'm all right. I'm FINE. This is what I look LIKE now!"], drop: ["Doctor, it's coming down. I tied it up with a scarf. Is that normal?", "I went out in the sun. Now my chin's here before me."] },
    told: { wow: "Who did your FACE? …Doctor who?", good: "You look rested. You look… who are you?", ok: "Did you do something? You did something. Don't tell me.", bad: "I'm not saying anything. I'm just asking if you're sitting down.", drop: "Excuse me. You dropped a chin." },
    ask: ["You're HER? You're the doctor? Can you do a forehead? I'm asking for me."],
};
