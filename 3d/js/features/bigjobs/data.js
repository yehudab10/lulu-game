// features/bigjobs/data.js — 💼 every word and place of the big jobs. Numbers of the pay: rules.js.
// at: [local x, local z] of the town · face: which way the front looks (nx, nz).

export const SWITCH = { on: true, piano: true, teachers: true, pages: true, wedding: true };
export const TUNE = {
    alone: 14,            // seconds she has been walking about before anybody comes up to her
    from: 17, stop: 2.3,  // m: where they come from, where they stop
    stay: 55,             // seconds they stand there waiting for her; then they go to where they can be found
};

// ══ who asks, and what they say ══ each job: `asks` = its tellings (who, why this time), the rest is common to all of them.
export const JOBS = {
    piano: {
        name: "The piano", emoji: "🎹", icon: "🎹", color: "#6D4C41", key: "npcWoman",
        at: { town: "midwood", local: [-25, -47.5], face: [0, -1] },
        asks: [
            { who: "Mrs. Perlstein", colors: { Top: "#6A1B4D", Bottom: "#37333B", Hair: "#8D8D93" }, wear: ["specs"], call: "Miss! You with the pink car!",
                pitch: "My grandmother's piano is in Lakewood. I live here. Fifth floor. Three movers came. One looked at the stairs, one looked at the piano, and one is a florist now.",
                more: "It's a good piano. It's opinionated. It plays when it's moved, nobody knows why. My grandmother said it was complaining.",
                last: "My grandmother bought it from a man who was crying. She never found out if he was sad or happy." },
            { who: "Mr. Perlstein", key: "npcMan", colors: { Top: "#455A64", Bottom: "#263238", Hair: "#9E9E9E" }, wear: ["cap"], call: "You're the one who moved my sister's piano!",
                pitch: "My sister got the piano. I got its brother. It's in Lakewood, in a garage, under a canoe. Same stairs. Same floor. She says hers is louder. We'll see.",
                more: "They haven't been in one house since 1961. The pianos. My sister and I also, but we call.",
                last: "Now hers plays, and mine answers. Through the wall. It's the most we've talked in years." },
        ],
        yes: "You're a brave girl. My nephew Yossel is in Lakewood with a trailer. He's no use, but he's THERE.",
        pay: "It pays by what's left. Bring me a piano, that's twenty-six hundred. Bring me wood, we'll talk about wood.",
    },
    teachers: {
        name: "Eleven teachers", emoji: "👩‍🏫", icon: "👩‍🏫", color: "#1565C0", key: "npcWoman",
        at: { town: "midwood", local: [135, 41], face: [0, 1] },
        asks: [
            { who: "Mrs. Halberstam", colors: { Top: "#1A3A6B", Bottom: "#212936", Hair: "#5D4037" }, wear: ["specs"], call: "Excuse me! Are you a responsible adult? …Are you an adult?",
                pitch: "I took eleven teachers to Coney Island for staff appreciation. I turned around to count them. I now have a clipboard.",
                more: "They tell children all year: hold hands, stay with the group. The first one was gone before the train doors closed.",
                last: "We're doing a museum next year. One room. One door. I'll stand in it." },
            { who: "Mrs. Halberstam", colors: { Top: "#1A3A6B", Bottom: "#212936", Hair: "#5D4037" }, wear: ["specs"], call: "You! With the teachers! It happened AGAIN.",
                pitch: "We went to the museum. It was closed. Somebody said 'Coney Island' and I heard it as a joke. Eleven, again. I'm not proud.",
                more: "This time I gave them numbers. They traded the numbers.",
                last: "Next year they each get a gift card. In the mail. To their HOMES." },
        ],
        yes: "The Q goes right there. I'll be by the station, by the clock, with a list. Bring me ELEVEN. Count twice. They move.",
        pay: "The parents' association raised money for a new gym floor. I am looking at the gym floor right now, and I am looking at you. Twenty-six hundred for all eleven.",
    },
    pages: {
        name: "The only copy", emoji: "📄", icon: "📄", color: "#5D4037", key: "npcMan",
        at: { town: "midwood", local: [-62, 239], face: [0, 1] },
        asks: [
            { who: "Feivel Lamm", colors: { Top: "#8D6E63", Bottom: "#3E3A36", Hair: "#4E342E" }, wear: ["specs"], call: "Don't breathe! …Sorry. It's nine hundred pages and there's no string.",
                title: "THE LONG WAY TO CLEVELAND", pitch: "Eleven years I wrote this. By hand. The printer in Manhattan starts it tonight or never. It's the only copy. I don't believe in copies. I believe in—",
                more: "It's about a man who misses a bus. It's not a metaphor. He really misses it. For nine hundred pages.",
                last: "People write to me. They missed a bus too. I had no idea it was so many people." },
            { who: "Feivel Lamm", colors: { Top: "#8D6E63", Bottom: "#3E3A36", Hair: "#4E342E" }, wear: ["specs"], call: "Lulu! It's the sequel! I still don't have string!",
                title: "THE BUS CAME BACK", pitch: "They wanted a second one. I bought a box this time. With a lid! The lid is… I had the lid a minute ago—",
                more: "In this one he catches it. That's page two. After that I had to think.",
                last: "The critics say the second one is worse. They say it LOVINGLY." },
        ],
        yes: "My chapters! Get the numbered ones! They're ALL numbered! In my handwriting! Which nobody can read!",
        pay: "The publisher gave me an advance. I was saving it for a chair. If the book gets printed, twenty-six hundred of it is yours. I'll stand.",
    },
    wedding: {
        name: "A wedding for 400", emoji: "🥘", icon: "🥘", color: "#AD1457", key: "npcWoman",
        at: { town: "midwood", local: [119, -59], face: [0, 1] },
        asks: [
            { who: "Mrs. Zelcer", colors: { Top: "#AD1457", Bottom: "#4A148C", Hair: "#4E342E" }, wear: [["flower", "#F48FB1"]], call: "Do you cook? Don't answer. Do you CARRY?",
                pitch: "My daughter is getting married in there. Four hundred people. The caterer looked at the seating, said 'I forgot something in the truck,' and he has been forgetting it for two hours.",
                more: "They already danced. They danced again. Uncle Mendel is eating a centerpiece. We have maybe an hour before it's a riot with a band.",
                last: "People still talk about that wedding. They don't mention my daughter. They mention the SOUP." },
            { who: "Mrs. Zelcer", colors: { Top: "#AD1457", Bottom: "#4A148C", Hair: "#4E342E" }, wear: [["flower", "#F48FB1"]], call: "Lulu! My second daughter! The same CATERER!",
                pitch: "He apologized. He cried. He gave me a price. I'm a mother, I hear a price. Four hundred people, and he's forgotten something in the truck.",
                more: "The other side's family has started singing at us. In harmony. They REHEARSED.",
                last: "I have one more daughter. I told her: elope. She said, with what caterer?" },
        ],
        yes: "Four things: something hot, something sweet, something to carry it on, and somebody with arms. The bride's side will eat anything. The groom's side has a SPREADSHEET.",
        pay: "I had a check here for the caterer. Twenty-six hundred. I crossed out his name so hard it went through to the table. Feed them, it's yours.",
    },
};

// ══ common words ══
export const L = {
    label: who => `Talk to ${who}`,
    opts: ["I'll do it", "What does it pay?", "What's the story?", "Not now"],
    later: { piano: "It waited forty years. I'll be right here, under the fiddle.", teachers: "I'll be by the school. Alone. With a clipboard for twelve.", pages: "I'll sit. Very still. On top of it.", wedding: "I'll be by the kitchen door. Listen for the crying, that's me." },
    laterText: { piano: "It's the lady with the piano. I'm by the music store on Avenue M. I'm the one not smiling at the fiddles.", teachers: "It's Mrs. Halberstam. Still eleven short. I'm by the school on Avenue L.", pages: "It's Feivel. I'm on Avenue J, sitting on the book. I can't type much, it needs both hands.", wedding: "It's the mother of the bride. The Avenue M Ballroom, the kitchen side. They've started on the breadsticks. There were no breadsticks." },
    missed: "I called you, you didn't hear. It's a street, people don't hear.",
    gone: { piano: "My cousin did it. With his brother. It's in the lobby. It LIVES in the lobby now. Never mind.", teachers: "They came back by themselves on Tuesday. Nine of them. We don't discuss it.", pages: "I found string.", wedding: "We ordered sushi. For four hundred. The groom's side has never been so quiet. Never mind." },
    busy: "One thing at a time. Look at your hands. You have two.",
    holy: "Not today. It'll keep.",
    drop: { ask: "You want out?", opts: ["Keep going", "I can't do it"], said: { piano: "I understand. The florist said the same thing.", teachers: "I'll keep counting. It's soothing.", pages: "That's how the book ends too, actually.", wedding: "Fine. I'll tell them the soup is a concept." } },
    row: { sub: "tap to see what's next" },
};

// ══ 🎹 the piano ══
export const PIANO = {
    title: "THE PIANO",
    from: { town: "lakewood", near: [97, 246], name: "The piano (Lakewood)" },
    door: { town: "midwood", local: [-25, -44.6], face: [0, -1] },
    line: { go: "The piano is in Lakewood", load: n => `Tie the piano down (${n} of 4)`, hitch: "Hitch the trailer to the car", tow: "Tow the piano to Midwood, gently", up: "Up to the fifth floor" },
    yossel: { name: "Yossel", colors: { Top: "#F9A825", Bottom: "#455A64", Hair: "#3E2723" }, wear: [["cap", "#37474F"]],
        hi: "You're the mover? I'm the nephew. I watched it all morning. It didn't do anything.",
        idle: ["I'd help, but I'm supervising the trailer.", "I tied my shoes this morning. That's my rope for the day.", "It played a note when a cat walked by. I wrote it down."],
        hitch: n => (n >= 4 ? "Four straps! It looks like a gift." : n >= 2 ? `${n} straps. My aunt would like four. My aunt isn't here.` : n === 1 ? "One strap. That's more of a suggestion." : "No straps? You trust people. That's beautiful."),
        hitchOpts: ["Hitch it up", "Wait, one more strap"], noCar: "Bring the car. I can't tie it to YOU. I asked.", go: "It plays when it bumps. If it stops playing, that's worse." },
    ring: ["Strap one. It sighed.", "Strap two. The piano is thinking about it.", "Strap three. Now it can't breathe, but it can't leave.", "Four. A tank wouldn't get out of this."],
    ringBtn: "Tie it here",
    road: ["Was that a B flat?", "It knows the road. It's doing the next bar.", "Shh. This is the good part.", "The car behind me is clapping. Or honking. In time."],
    knock: ["Sorry! Sorry. I'm talking to the PIANO.", "That chord isn't in the song.", "Something in there just retired.", "Oy. That was the high notes."],
    pop: ["A strap went! Slowly. SLOWLY.", "*twang* …That wasn't the piano."],
    // the man with the same piano
    fishel: { name: "Fishel", emoji: "🕶️", color: "#4E342E", colors: { Top: "#4E342E", Bottom: "#212121", Hair: "#1B1B1B" }, wear: [["bowler", "#3E2723"]],
        call: "Psst. You need a piano? I have a piano.", ask: "Same piano. Same brown. Nobody's grandmother in it. A hundred and fifty, my boys leave it at the stairs, and you never see Lakewood. Who looks inside a piano?",
        opts: n => [`Buy his piano · ${n}`, "No. She'd know."], yes: "Pleasure. If anybody asks, it was always this quiet.", no: "She'd know? How would she know? …Yeah. She'd know.", broke: "That's not a hundred and fifty. That's a stool." },
    lid: { good: "*lifts the lid* …Hm. Wait. *closes it* It's quieter than I remember. Maybe it's tired from the trip.", bad: "*lifts the lid* My grandmother scratched her name in here with a fork. 1951. *looks* …There's a PRICE TAG in here.",
        end: "This isn't her piano. This is A piano. I'm not angry. The real one will be. Go home, Miss." },
};

// ══ the stairs ══ (stairs.js) four flights to the fifth floor. Each landing: a neighbor, and something to decide.
export const STAIRS = {
    steps: 13, beat: 1.12, win: 0.2, perfect: 0.085,
    movers: { getzel: { name: "Getzel", colors: { Top: "#1E88E5", Bottom: "#263238", Hair: "#5D4037" }, wear: [["cap", "#1565C0"]] } },
    hi: "I'm Getzel, from the first floor. I pull, you push. On THREE. Not on two. Last time it was on two, and I have a different knee now.",
    hint: "Push when the ring closes on the piano",
    ready: "One… two…",
    good: ["*hup*", "And again.", "It's going UP.", "That was a real chord!"], off: ["On THREE!", "That was two and a half.", "*thud* That's the wall. The wall says hello.", "My KNEE."], slip: ["It's coming back! It's coming BACK!", "Two steps down. It misses the lobby."],
    wait: ["Nu? It's heavy up here too.", "I'm holding it. With my FACE."],
    pivotHint: "Turn it: press when it lines up with the stairs", pivotGood: ["Like butter.", "It fits! By a coat of paint."], pivotOff: ["That was a doorbell.", "The wall had that coming.", "Somebody's mirror just became two mirrors."],
    doors: [
        { who: "Mrs. Blech, 2A", key: "npcWoman", colors: { Top: "#7E57C2", Bottom: "#37333B", Hair: "#6D4C41" }, says: "SHHH! The baby is asleep! For the first time since PURIM!",
            opts: ["We'll go on tiptoe", "He'll love it, it's music"], tip: "Bless your feet. *whispers* Is that a PIANO?", loud: "*from inside* WAAAAAH! …Thank you. Thank you so much. He knows that song now.", fx: ["quiet", "loud"] },
        { who: "Mr. Tzimmes, 3B", key: "npcMan", colors: { Top: "#8D6E63", Bottom: "#4E342E", Hair: "#BDBDBD" }, says: "It won't go. I measured these stairs in 1988, for a couch. *holds up a tape measure* The couch is still in the lobby. That IS the lobby.",
            opts: ["Measure again, and tell us which way", "It'll go"], tip: "…On its left cheek. Like a man kissing an aunt. NOW it goes.", loud: "It'll go, she says. I'll be here. I have a chair.", fx: ["wide", "tight"] },
        { who: "Mrs. Fein, 4A", key: "npcWoman", colors: { Top: "#00897B", Bottom: "#263238", Hair: "#CFC8C0" }, says: "Forty years I live under a violin. If a piano is going past my door, it PLAYS. One song. Then you can go.",
            opts: ["Play her the song", "We're in the middle of something"], tip: "*wipes her eyes* Wrong notes and everything. Shmuel! Go push the piano!", loud: "Nobody plays for me. Fine. I'll bang on the pipes instead. I'm good at the pipes.", fx: ["help", "pipes"] },
    ],
    lights: ["Oh. The light's on a timer. It gives you four minutes. We've been here nine.", "I can't see it. I can HEAR it. Push when it's about to be quiet."],
    last: { who: "Getzel", says: "The last flight is narrow. My uncle is narrower than this flight and HE turns sideways. There's the hook over the window. We could hoist it.", opts: ["Out the window it goes", "We've come this far. The stairs."] },
    hoistHint: "Pull when it hangs straight", hoistGood: ["*creak* It's flying.", "People are looking up. Wave!", "The pigeon moved over for it."], hoistBad: ["*BONK* 3B: WHAT DID I SAY!", "*BONK* That's the brick. The brick is fine.", "It's swinging like a bell. An expensive one."],
    top: "THERE. No. A little to the left.", where: ["Left", "Back to the right", "Where it is now"], wheres: ["Too left. It's looking at the kitchen.", "Now it can't see the window. It LIKES a window.", "…There. That's exactly where I wanted it. I knew it when it came in."],
    listens: "Shh. Nobody touch it. It does this when it arrives.",
    end: {
        great: "That's her. That's exactly how she played. She was TERRIBLE. *blows her nose* Take it. Take all of it.",
        good: "A few notes went on a trip. So did she, at the end. It's hers. Here. You earned it.",
        so: "It limps. I can hear Route 9 in it. But it's here, and it's hers. Here's what's fair.",
        flop: "*presses a key* …That's a doorbell. *presses another* That's a different doorbell. You brought it, I'll pay you for bringing it.",
    },
};
