// features/bigjobs/data.js — 💼 every word and place of the big jobs. Numbers of the pay: rules.js.
// at: [local x, local z] of the town · face: which way the front looks (nx, nz).

import { restWord } from "../seasons/restword.js";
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
            { who: "Feivel Lamm", colors: { Top: "#33691E", Bottom: "#3E3A36", Hair: "#4E342E" }, wear: ["specs"], call: "Don't breathe! …Sorry. It's nine hundred pages and there's no string.",
                title: "THE LONG WAY TO CLEVELAND", pitch: "Eleven years I wrote this. By hand. The printer in Manhattan starts it tonight or never. It's the only copy. I don't believe in copies. I believe in—",
                more: "It's about a man who misses a bus. It's not a metaphor. He really misses it. For nine hundred pages.",
                last: "People write to me. They missed a bus too. I had no idea it was so many people." },
            { who: "Feivel Lamm", colors: { Top: "#33691E", Bottom: "#3E3A36", Hair: "#4E342E" }, wear: ["specs"], call: "Lulu! It's the sequel! I still don't have string!",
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
    look: { piano: "You look like somebody who can lift things.", teachers: "You look like somebody people follow.", pages: "You look like somebody who can run.", wedding: "You look like somebody who can carry four plates." },
    later: { piano: "It waited forty years. I'll be right here, under the fiddle.", teachers: "I'll be by the school. Alone. With a clipboard for twelve.", pages: "I'll sit. Very still. On top of it.", wedding: "I'll be by the kitchen door. Listen for the crying, that's me." },
    laterText: { piano: "It's the lady with the piano. I'm by the music store on Avenue M. I'm the one not smiling at the fiddles.", teachers: "It's Mrs. Halberstam. Still eleven short. I'm by the school on Avenue L.", pages: "It's Feivel. I'm on Avenue J, sitting on the book. I can't type much, it needs both hands.", wedding: "It's the mother of the bride. The Avenue M Ballroom, the kitchen side. They've started on the breadsticks. There were no breadsticks." },
    missed: "I called you, you didn't hear. It's a street, people don't hear.",
    gone: { piano: "My cousin did it. With his brother. It's in the lobby. It LIVES in the lobby now. Never mind.", teachers: "They came back by themselves on Tuesday. Nine of them. We don't discuss it.", pages: "I found string.", wedding: "We ordered sushi. For four hundred. The groom's side has never been so quiet. Never mind." },
    busy: "One thing at a time. Look at your hands. You have two.",
    holy: "Not today. It'll keep.",
    drop: { ask: "You want out?", opts: ["Keep going", "I can't do it"], said: { piano: "I understand. The florist said the same thing.", teachers: "I'll keep counting. It's soothing.", pages: "That's how the book ends too, actually.", wedding: "Fine. I'll tell them the soup is a concept." } },
    row: { sub: "tap to see what's next", get holy() { return restWord("it'll keep till after Shabbos"); } },
};

// ══ 🎹 the piano ══
export const PIANO = {
    title: "THE PIANO",
    from: { town: "lakewood", near: [97, 246], name: "The piano (Lakewood)" },
    door: { town: "midwood", local: [-25, -44.6], face: [0, -1] },
    line: { go: "The piano is in Lakewood", load: n => `Tie the piano down (${n} of 4)`, hitch: "Bring the car, Yossel hitches it up", tow: "Tow the piano to Midwood, gently", up: "Up to the fifth floor" },
    yossel: { name: "Yossel", colors: { Top: "#F9A825", Bottom: "#455A64", Hair: "#3E2723" }, wear: [["cap", "#37474F"]],
        hi: "You're the mover? I'm the nephew. I watched it all morning. It didn't do anything.",
        idle: ["I'd help, but I'm supervising the trailer.", "I tied my shoes this morning. That's my rope for the day.", "It played a note when a cat walked by. I wrote it down."],
        hitch: n => (n >= 4 ? "Four straps! It looks like a gift." : n >= 2 ? `${n} straps. My aunt would like four. My aunt isn't here.` : n === 1 ? "One strap. That's more of a suggestion." : "No straps? You trust people. That's beautiful."),
        hitchOpts: ["Hitch it up", "Wait, one more strap"], noCar: "Bring the car. I can't tie it to YOU. I asked.", go: "It plays when it bumps. If it stops playing, that's worse.",
        back: "You went, the piano didn't. It's here with me. It played one note when you left. Low. Bring the car." },
    ring: ["Strap one. It sighed.", "Strap two. The piano is thinking about it.", "Strap three. Now it can't breathe, but it can't leave.", "Four. A tank wouldn't get out of this."],
    ringBtn: "Tie it here",
    // on the way out, with nothing behind her yet: what she says and what comes in, by metres driven (each once a job)
    out: [[1500, "Three movers said no. One of them had a BACK for it."], [3300, "yossel"], [5200, "What if it doesn't like me?"], [7200, "The florist drove home this way. Slowly. Thinking about tulips."]],
    yosselText: "I'm by the piano. We're getting along. It played something and I said thank you. No rush.",
    // on the way back, one every so many notes, none twice a trip; at `at`, whoever is waiting for it writes
    road: ["Was that a B flat?", "It knows the road. It's doing the next bar.", "Shh. This is the good part.", "The car behind me is clapping. Or honking. In time.", "It's resting. It has a union.", "I think it wants the window open.", "That man waved. At the PIANO.", "This one's sad. Or it's a hill."], every: 88, at: 230,
    waiting: "The lady in 4A heard it's coming. She put on EARRINGS. Don't answer me, you're driving.",
    knock: ["Sorry! Sorry. I'm talking to the PIANO.", "That chord isn't in the song.", "Something in there just retired.", "Oy. That was the high notes."],
    fly: ["It's FLYING. Three movers said no, and it can FLY.", "It's doing the high part. It never did the HIGH part."], landed: ["It landed on a chord. All of it.", "*bonggg* …It wants to go again."],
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
    steps: 16, beat: 1.12, win: 0.2, perfect: 0.085,
    movers: { getzel: { name: "Shia", colors: { Top: "#1E88E5", Bottom: "#263238", Hair: "#5D4037" }, wear: [["cap", "#1565C0"]] } },
    hi: "I'm Shia, from the first floor. I pull, you push. On THREE. Not on two. Last time it was on two, and I have a different knee now.",
    hint: "Push when the ring closes on the piano",
    ready: "One… two…",
    good: ["*hup*", "And again.", "It's going UP.", "That was a real chord!"], off: ["On THREE!", "That was two and a half.", "*thud* That's the wall. The wall says hello.", "My KNEE."], slip: ["It's coming back! It's coming BACK!", "Two steps down. It misses the lobby."],
    slow: ["Slower. We'll do it slower. My knee has voted.", "Forget three. When I NOD."],
    wait: ["Nu? It's heavy up here too.", "I'm holding it. With my FACE."],
    pivotHint: "Turn it: press when it lines up with the stairs", pivotGood: ["Like butter.", "It fits! By a coat of paint."], pivotOff: ["That was a doorbell.", "The wall had that coming.", "Somebody's mirror just became two mirrors."],
    doors: [
        { who: "Mrs. Blech, 2A", key: "npcWoman", colors: { Top: "#7E57C2", Bottom: "#37333B", Hair: "#6D4C41" }, says: "SHHH! The baby is asleep! For the first time since PURIM!",
            opts: ["We'll go on tiptoe", "He'll love it, it's music"], tip: "Feet like feathers. *whispers* Is that a PIANO?", loud: "*from inside* WAAAAAH! …Thank you. Thank you so much. He knows that song now.", fx: ["quiet", "loud"] },
        { who: "Mr. Tzimmes, 3B", key: "npcMan", colors: { Top: "#455A64", Bottom: "#4E342E", Hair: "#BDBDBD" }, says: "It won't go. I measured these stairs in 1988, for a couch. *holds up a tape measure* The couch is still in the lobby. That IS the lobby.",
            opts: ["Measure again, and tell us which way", "It'll go"], tip: "…On its left cheek. Like a man kissing an aunt. NOW it goes.", loud: "It'll go, she says. I'll be here. I have a chair.", fx: ["wide", "tight"] },
        { who: "Mrs. Fein, 4A", key: "npcWoman", colors: { Top: "#00897B", Bottom: "#263238", Hair: "#CFC8C0" }, says: "Forty years I live under a violin. If a piano is going past my door, it PLAYS. One song. Then you can go.",
            opts: ["Play her the song", "We're in the middle of something"], tip: "*wipes her eyes* Wrong notes and everything. Shmuel! Go push the piano!", loud: "Nobody plays for me. Fine. I'll bang on the pipes instead. I'm good at the pipes.", fx: ["help", "pipes"] },
    ],
    lights: ["Oh. The light's on a timer. It gives you four minutes. We've been here nine.", "I can't see it. I can HEAR it. Push when it's about to be quiet."],
    last: { who: "Shia", says: "The last flight is narrow. My uncle is narrower than this flight and HE turns sideways. There's the hook over the window. We could hoist it.", opts: ["Out the window it goes", "We've come this far. The stairs."] },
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

// ══ 👩‍🏫 eleven teachers ══ (teachers.js) at: town metres of Coney Island (features/coney/layout.js: +z the sea, the station at 0, −4).
// opts[ok] is the one that works on her; the other one works too, but she sulks (and a sulking teacher wanders). tempt: what she can't walk past.
export const COUNT = {
    boss: { town: "coney", local: [7, -7.5], face: [-0.2, 1] }, kh: { town: "midwood", local: [49.2, -127], name: "The Q to Coney Island" },
    line: { go: "Take the Q to Coney Island", find: (n, w) => `Teachers: ${n} of 11 home` + (w ? ` · ${w} behind you` : "") },
    hi: "Good. This is what I have. *shows an empty bus list* They're between here and the ocean. If one is IN the ocean, that's Mrs. Fuchs, she's fine.",
    ask: (n, left) => (n ? `That's ${n}. ${left} to go. I counted the seagulls too, by accident.` : "Eleven women in sensible shoes. How hard can it be? I've been saying that for an hour."),
    opts: { hint: "Where should I look?", done: "That's everybody I could find", back: "I'm going back out", drop: "I can't do this job" },
    noMore: "They're all with you or with me. I think. Don't let go of anybody.",
    count: ["Here.", "Present.", "I was here the WHOLE time.", "Yes, Mrs. Halberstam.", "Do we get stickers?", "It wasn't my idea.", "…Here. Sorry."],
    lost: ["Where's {n}? She was behind me a minute ago!", "{n} saw something shiny.", "We were eleven! …We were FEWER than eleven."],
    lostHer: ["Oh no. {n}?!", "I turned around for ONE second."], slow: ["Slower! These are not running shoes! These are PARENT-TEACHER shoes!", "We're holding HANDS back here, you know!"],
    again: "Coming, coming. I only wanted to LOOK at it.", tooFar: "The line is stretching. Wait for them.",
    walk: ["Whose turn is it to hold the rope?", "I'm so sorry, I have to ask. Are we there yet?", "In my class this would be a note home.", "She's leading us the long way. I'm not saying anything.", "Stay to the RIGHT, ladies!", "Is there a snack?"],
    twelfth: { name: "a woman nobody knows", colors: { Top: "#F9A825", Bottom: "#4E342E", Hair: "#8D6E63" }, joins: "Is this the line? I'll stand in it.", who: "…And one more. That is one TOO many. …Who are YOU?", says: "I saw a line. I got in it. Where are we going?", end: "Can you teach fourth grade? …Tuesday. Bring a sweater." },
    sub: { name: "Dvora", emoji: "👒", color: "#EF6C00", key: "npcWoman", at: [38, 80], colors: { Top: "#EF6C00", Bottom: "#4E342E", Hair: "#212121" }, call: "You're short a teacher? I can be a teacher.",
        ask: "Forty coins, and I'm whoever you're missing. I have the shoes. I have the VOICE. *claps twice* See? You stood up straight.", opts: n => [`Hire her · ${n}`, "No. She'll know."], yes: "Good afternoon, class.", no: "Suit yourself. Spit out that gum.", broke: "That's not forty. That's a detention.", bye: "Nobody's missing? Then who am I?" },
    subBad: n => `This isn't ${n}. I HIRED ${n}. ${n} is shorter, and she likes me.`, subGood: n => `${n}! You look… rested. The sea air. Get in the line.`,
    end: { great: "Eleven. ELEVEN! *counts again* I've been a principal nineteen years, and nobody ever brought back the same number I left with.", good: "That's most of them, and the ones who are missing know how to take a train. Here. The gym can stay slippery.",
        so: "Well. It's a small school this year. Take this. I'm going to stand here a little longer.", flop: "I sent you for eleven. I have a clipboard with a hole in it. Here's carfare, and something for the walking." },
};
export const TEACHERS = [
    { n: "Mrs. Fuchs", at: [31, 116], pose: "sit", c: ["#26A69A", "#263238", "#6D4C41"], tempt: "sea", lead: "Mrs. Fuchs said she'd be 'by the water, resting her voice.' She hasn't used it since September.", call: "Five more minutes. I'm on yard duty. This is the yard.",
        opts: ["Who's watching your class?", "Everybody's leaving"], ok: 0, yes: "My CL—! …They're home. They have MOTHERS. You're good. You're very good. I'm up.", sulk: "Let them leave. I'll wave. …Fine. FINE." },
    { n: "Mrs. Katz", at: [24, 80.5], c: ["#8E24AA", "#212121", "#3E2723"], tempt: "food", lead: "Mrs. Katz went for 'one frankfurter.' That was before noon. Follow the mustard.", call: "This is my first one. …Today. …Since three.",
        opts: ["Bring it with you", "You've had enough"], ok: 0, yes: "I can bring it? Nobody told me I can BRING it.", sulk: "Enough? I taught your COUSIN. I'll say when it's enough." },
    { n: "Miss Perl", at: [-97, 86], h: 1.4, c: ["#EC407A", "#4A148C", "#A1887F"], tempt: "shop", lead: "Miss Perl and Miss Stern aren't talking. Find one and look the other way. She'll be there.", call: "Tell Miss STERN I'm not talking to her.",
        opts: ["She says she's sorry", "I'm not carrying messages"], ok: 0, yes: "She did? …She DID? Well. I'm walking in FRONT of her, though.", sulk: "Then I'm not carrying MYSELF. …Oh, all right." },
    { n: "Miss Stern", at: [-103, 86], h: -1.4, c: ["#5C6BC0", "#1A237E", "#5D4037"], tempt: "shop", lead: "Miss Stern is wherever Miss Perl isn't, four feet away.", call: "Please inform Miss PERL that I'm admiring the ocean.",
        opts: ["It was only an umbrella", "Whose fault was it?"], ok: 0, yes: "It was a very GOOD umbrella. …It was only an umbrella. Fine.", sulk: "Whose FAULT? Sit down. It began in 2019. …You're walking away? I'm coming, I'm not finished." },
    { n: "Mrs. Gutman", at: [-20, 80], c: ["#FF7043", "#3E2723", "#BDBDBD"], tempt: "game", lead: "Mrs. Gutman teaches probability. She's at a game booth, proving something.", call: "One more. Statistically, it's my turn.",
        opts: ["Statistically, the bus is leaving", "You're never going to win"], ok: 0, yes: "…What are the odds of another bus? Don't tell me. I'll do it on the way.", sulk: "'Never' is not a NUMBER. I'm coming under protest." },
    { n: "Miss Roth", at: [139, 81], pose: "dizzy", c: ["#66BB6A", "#1B5E20", "#D84315"], tempt: "ride", lead: "Miss Roth said she'd 'just look at' the roller coaster. I heard her go by. Twice.", call: "Five times. I feel WONDERFUL. Which one of you is talking?",
        opts: ["Hold my arm", "Look at the horizon"], ok: 0, yes: "I'll take the arm in the middle.", sulk: "The horizon is the one doing it! …I'll follow your shoes." },
    { n: "Mrs. Oster", at: [77, 113], h: 0.4, c: ["#42A5F5", "#0D47A1", "#4E342E"], tempt: "sea", lead: "Mrs. Oster can't stop. She'll be somewhere with birds, and they'll be sitting nicely.", call: "Who can tell me what we do BEFORE we take somebody's bagel? …Yes, you, in the back.",
        opts: ["Class dismissed", "They're seagulls, Mrs. Oster"], ok: 0, yes: "Class dismissed! WALK, don't fly. …They never listen. I'm ready.", sulk: "They are TRYING. That's more than I get in third period." },
    { n: "Mrs. Weiss", at: [196, 87], c: ["#78909C", "#263238", "#CFD8DC"], tempt: "none", lead: "Mrs. Weiss likes to know how many of a thing there are. The boardwalk has a lot of boards.", call: "Four thousand one hundred and eleven. Four thousand one hundred and TWELVE. Don't. Talk.",
        opts: ["Wait for a round number", "Mrs. Weiss?"], ok: 0, yes: "…four thousand two hundred. Thank you. Nobody ever waits. I'll write it on my hand.", sulk: "…One. *looks at you for a long time* ONE. I hope you're pleased." },
    { n: "Miss Brody", at: [-118, 7.5], c: ["#212121", "#212121", "#212121"], tempt: "none", hide: true, lead: "Miss Brody is new. She saw me looking for people and she's hiding. From ME. On Surf Avenue, past the shops, badly.", call: "You don't see me. I'm a lamp.",
        opts: ["Nobody's in trouble", "I can see you"], ok: 0, yes: "Really? NOBODY? …She has a very loud clipboard.", sulk: "You can? …How do the children do it? I've been standing here an HOUR." },
    { n: "Mrs. Lieberman", at: [-20, 90], run: [-52, 118], c: ["#D32F2F", "#37474F", "#6D4C41"], tempt: "none", lead: "Mrs. Lieberman teaches gym. She isn't lost. She's on her ninth lap.", call: "Knees UP! Can't stop! Heart rate!",
        opts: ["Race you to the station", "Please stop running"], ok: 0, yes: "NOW you're talking! …You want me to go at the BACK? Fine. I'll be the motor.", sulk: "Stop? STOP? *jogs in place* I'll jog in place. In line. At you." },
    { n: "Miss Adler", at: [-60, 197], c: ["#FFCA28", "#5D4037", "#8D6E63"], tempt: "sea", lead: "Miss Adler teaches English. Find the farthest, windiest, most dramatic place there is.", call: "Leave me. I'm being a lighthouse.",
        opts: ["Every lighthouse needs a keeper", "Your hat blew off"], ok: 0, yes: "Oh, that's GOOD. Did you make that up? I'm using it. Lead on.", sulk: "I never had a hat. …You LIED. On a PIER. How literary. I'll come." },
];
export const TEMPTS = { food: { at: [21, 77], say: ["Is that MUSTARD?", "I'll catch up. I'm holding a place."] }, game: { at: [-24, 77], say: ["One ball. ONE.", "It's educational!"] }, ride: { at: [150, 80], say: ["It's calling me.", "Just the small hill!"] }, shop: { at: [-35, 77], say: ["Ooh. Junk.", "I'm only touching things."] }, sea: { at: [0, 104], say: ["The SEA, though.", "One toe. I'll be right back."] } };

// ══ 📄 the only copy ══ (pages.js, printer.js) nine chapters: six the wind has, three somebody is already reading.
export const PAGES = {
    field: { town: "midwood", x0: -122, x1: 12, z0: 235.4, z1: 240.6, home: [-62, 238.6] }, gusts: 24,       // the sidewalk of Avenue J the wind plays on · gusts before the wind starts keeping them
    shop: { town: "manhattan", local: [-70.8, 22], face: [-1, 0], name: "Druk & Sons, printers" },
    q: { town: "midwood", local: [49.2, 238], name: "The Q to Manhattan" },
    line: { chase: (n, w) => (n >= 9 ? "All nine chapters: back to Feivel" : `Chapters: ${n} of 9` + (w ? ` · ${w} in the wind` : " · somebody's reading the rest")), go: "Take the book to the printer in Manhattan", in: "Druk & Sons, down the steps" },
    gust: ["JUMP! They're over your head! So is chapter four, but JUMP!", "Here it comes again!", "The WIND! It has no respect for prose!", "Chapter two is in a TREE. No. It's out. It's running."],
    caught: { great: ["Got it! It's… I can't read a word of this.", "Chapter {k}! It bit me.", "Gotcha. A hundred pages of BUS.", "Chapter {k}. There's jam on it. The jam is his."], last: "That's the last one flying. The rest are being READ." },
    away: k => `There goes chapter ${k}. It's in New Jersey now. It'll be happy there.`,
    author: { hi: n => (n >= 9 ? "All nine! ALL NINE! …I'd like to change one word." : n ? `You have ${n}. There are nine. It's like watching somebody carry your children by the ankles.` : "Don't look at ME. Look UP!"),
        opts: { where: "Where are the rest?", go: "This is what there is. Let's print it", all: "All nine. Let's print it", back: "I'll keep looking", drop: "I can't do this job" },
        off: "Druk & Sons, in Manhattan. On Broadway. I'll go ahead. I can't watch you carry it.", none: "They're all in your arms. DON'T sneeze." },
    readers: {
        3: { who: "A man on Avenue J", at: [-102, 238.2], key: "npcMan", colors: { Top: "#546E7A", Bottom: "#37474F", Hair: "#424242" }, wear: ["specs"], lead: "Three went toward Coney Island Avenue. I saw a man catch it, and then I saw him sit DOWN with it.",
            says: "Shh. *turns a page* A woman just asked if anybody's sitting in the chair. I have to know.", opts: ["It's a goose", "I'll tell you if you give it back"], yes: "A GOOSE?! *gives you the chapter* I need to walk around the block.", no: "You'll tell me and THEN I'll… no. That's how my wife got the house. *reads faster* …All right. Here. A GOOSE?!" },
        6: { who: "The Gefilte Station", at: [-187, 237], key: "npcMan", colors: { Top: "#ECEFF1", Bottom: "#455A64", Hair: "#212121" }, wear: ["apron"], lead: "Six went by the fish store. I'm trying not to think about it. I'm thinking about it.",
            says: "This? This is my wrapping paper. Good paper. Thick. *holds up a carp* He's in the middle of a paragraph.", opts: ["Unwrap him. I'll bring you newspaper", "It's a masterpiece"], yes: "Newspaper I understand. *unwraps* Now the BOOK smells. That's between you and him.", no: "*reads the carp* '…so he hopped.' …He hopped? With one shoe? *wipes it carefully* Take it. Tell him the fish man cried." },
        8: { who: "Mrs. Tauber", at: [62, 239], key: "npcWoman", colors: { Top: "#AB47BC", Bottom: "#311B92", Hair: "#8D6E63" }, wear: [["scarf", "#CE93D8"]], lead: "Eight went the other way, past the bakery. If somebody's crying, that's either eight or the price of the babka.",
            says: "*sobbing* 'Your scarf,' he said. *blows her nose* 'YOUR SCARF.' Is there more? Please say there's more.", opts: ["One more chapter. I need this one", "It gets worse"], yes: "ONE more? *hugs it, gives it up* Go. Print it. I'll be first in line. I'll bring a chair.", no: "It gets WORSE? *gives it to you at arm's length* I have a weak heart. I'll buy two." },
    },
};
/** What each chapter begins and ends with: [first line, last line], one list a book. */
export const BOOKS = [
    [["The bus was right there.", "And the doors closed on his scarf."], ["He ran for eleven blocks, because the scarf was a gift.", "At the twelfth, the scarf gave up before he did."], ["Half a scarf is still a scarf, he told the woman on the bench.", "'Is anybody sitting there?' she asked, about the chair."],
        ["The chair, it turned out, was taken. By a goose.", "The goose was going to Cleveland. It was the only one who knew the way."], ["Geese don't follow roads. He learned this in a swamp.", "He came out of the swamp with one shoe and a strong opinion."], ["'One shoe?' said the shoemaker. 'I charge by the pair.'", "…so he hopped."],
        ["Hopping is slower than it looks, and it looks slow.", "Then he heard it behind him: the bus."], ["The driver rolled down the window. 'Your scarf,' he said.", "'Get in. I've been looking for you since page one.'"], ["Cleveland was closed.", "He sat down in front of it, to wait. THE END."]],
    [["This time he caught it. That's page two.", "There was one seat left, and somebody was in it."], ["It was his own suitcase.", "The suitcase would not move over."], ["He had packed it angry, and it remembered.", "At the first rest stop he bought it a ticket of its own."],
        ["The suitcase wanted the window.", "Outside the window, something was keeping up with the bus."], ["It was the same goose. You don't forget a walk like that.", "'Open the door,' said the driver, 'or it'll do it itself.'"], ["The goose sat down in front and put on its belt.", "For forty miles nobody spoke. Then somebody sneezed, in the luggage."],
        ["It was the shoemaker. He had the other shoe.", "He knelt down, and tried it on him."], ["It fit the driver.", "The bus slowed down. There was a sign ahead."], ["WELCOME TO CLEVELAND, it said. WE'RE OPEN.", "He stayed on the bus. THE END."]],
];
export const PRINT = {
    druk: { name: "Zalman Druk", emoji: "🖨️", color: "#37474F", colors: { Top: "#37474F", Bottom: "#263238", Hair: "#E0E0E0" }, wear: ["specs", "apron"] },
    hi: "A book? On PAPER? *shouts into the back* MOTTY! SOMEBODY HAS A BOOK! …There's no Motty. I like to say it. Put it on the table, in order. I print what I see.",
    ask: (k, last) => `Chapter ${k} ends: "${last}" So what's next?`, gap: k => `Chapter ${k} isn't here. So he goes from ${k - 1} to ${k + 1}. It happens to all of us.`,
    right: ["That follows.", "Now I want to know.", "*reads on* …Hm!"], wrong: ["…He was in a swamp and now he's in a chair? All right. It's modern.", "I don't get it. But I didn't get the last one either, and it won a prize.", "*prints the number on it anyway*"],
    miss: { ask: ks => `Chapter ${ks} isn't here. I can leave blank pages. Or somebody writes one. I have a pencil. I won't look.`, opts: ["Leave it blank", "Give me the pencil"], blank: "Blank. Very brave. People will say it's about loneliness.",
        q: ["So. How does it start?", "And then what?", "And how does it end?"], a: [["It was raining, but only on him.", "'You again,' said the soup.", "Nobody had fed the goose."], ["He told the truth, by accident.", "He bought a hat, and it was the wrong hat.", "Somebody's aunt got on."], ["And that was Tuesday.", "The goose never brought it up again.", "He would think of that hat for the rest of his life."]], done: "*reads it. reads it again* …WHO wrote this one?" },
    press: { ask: "She's from 1911. She's slow, she's loud, and she only answers to a rhythm. Pull when the ring closes. Ten pulls.", hint: "Pull the lever when the ring closes", good: ["*KA-CHUNK* Beautiful.", "*KA-CHUNK* She likes you."], off: ["*crunch* That one's a hat now.", "She BIT it.", "*kaff* Ink. On the ceiling. Again."], n: 10 },
    feivel: { all: "It's a book. *smells it* It smells like a BOOK. It has a BACK.", fish: "Why does chapter six smell like carp? …Leave it. It's better." },
    end: { great: "Nine chapters, in order, and I can READ it. I've never been able to read it. *counts out money with both hands* It's good! Did you know it's GOOD?", good: "It's a little out of order. So was he. Here. I'll stand. I've been sitting for eleven years.",
        so: "There's a man in it who wasn't there before, and the goose is missing. But it's a book. Here. Thank you.", flop: "It's… thin. It's a thin book. People like a thin book. Take this. I'm going to go lie down on the rest." },
    wrote: { good: ["The Midwood Shmooze", "🗞️", "BOOK OF THE YEAR? 'The long way to Cleveland' is slow, wet and mostly bus. But chapter {k}! Six lines! We cried. Mr. Lamm says he doesn't remember writing it."], bad: ["Feivel Lamm", "📄", "Somebody asked me about chapter {k}. In front of people. They asked me what the hat MEANS. I said, 'What do YOU think?' Now I'm a professor. Please don't ever tell anybody."] },
    later: { great: ["Feivel Lamm", "📄", "It sold eleven copies! One was my mother. TEN were strangers! One of them wrote to the goose."], good: ["Feivel Lamm", "📄", "A man on the bus was reading it. He missed his stop. I've never been so happy."], so: ["Feivel Lamm", "📄", "A reviewer said it 'arrives.' I'm framing it."], flop: ["Feivel Lamm", "📄", "It's holding up a table at the library. It's a GOOD table."] },
};

// ══ 🥘 a wedding for 400 ══ (wedding.js the errands, serve.js the evening)
export const WED = {
    boss: { town: "midwood", local: [119, -59], face: [0, 1] }, hall: { town: "midwood", local: [122.5, -60.6], name: "The ballroom's kitchen door" },
    line: { get: (n, arms) => `The wedding needs: ${n} of 4` + (arms ? " · your arms are full" : ""), bring: "All of it to the kitchen door", serve: "They're waiting. In there.", course: n => ["The first course", "The main course", "Dessert"][n] || "Feed them" },
    back: { some: n => ["Nothing yet? They're chewing the PROGRAMS.", "One thing. It's a start. It's a very small start.", "Two! I can stop hiding from the groom's mother.", "Three things. We could live with three. People have.", "All four?! Who ARE you?"][n],
        opts: { need: "What's still missing?", serve: "Let's feed them", back: "I'll get more", drop: "I can't do this job" }, full: "Put it by the stove! NOT on the cat!", in: "Aprons on the hook. Tables one to eight. Table six has a spreadsheet. In you go." },
    things: {
        hot: { icon: "🥘", what: "something hot", name: "Kugel Kingdom", at: [-114, 236.8], face: [0, 1], who: { name: "The Kugel King", key: "npcMan", colors: { Top: "#F9A825", Bottom: "#4E342E", Hair: "#424242" }, wear: ["chef"] }, need: "Something hot. Kugel Kingdom, on Avenue J. He calls himself a king, so bow a little.",
            says: "Four hundred portions? I have three hundred, and a grudge against that caterer. How do you want it?", opts: ["Can you make a hundred more?", "Cut them smaller"], yes: "For HIM I wouldn't. For the bride, I'll put on the other oven. *slams it* There. Four hundred. It's looking at you.", no: "Smaller? A kugel isn't a RUG. …Fine. Everybody gets a corner. It's a square, they ALL want a corner.", load: "Four hundred portions of kugel. My arms smell like Shabbos." },
        sweet: { icon: "🎂", what: "something sweet", name: "the bakery", at: [70, 239.4], face: [0, 1], who: { name: "Ruchie from the bakery", key: "npcWoman", colors: { Top: "#F48FB1", Bottom: "#880E4F", Hair: "#5D4037" }, wear: ["apron"] }, need: "Something sweet. The bakery on Avenue J, by the train. Whatever they have. If it's round, it's a cake.",
            says: "I have forty cakes. They ordered them for the Blumenfelds and it was called off. They all say MAZEL TOV SHMULI.", opts: ["Scrape off the SHMULI", "What's the groom's name? Dovi? Close enough"], yes: "Forty cakes. *hands you a spoon* You do that side. …Now it says MAZEL TOV and a hole. It's modern.", no: "Tonight he's Shmuli. It's one night. My husband was Murray for a whole weekend.", load: "Forty cakes. I'm a tower with feet." },
        carry: { icon: "🍽️", what: "something to carry it on", name: "Perl's Party Platters", at: [-124, -46.6], face: [0, -1], who: { name: "Perl", key: "npcWoman", colors: { Top: "#26A69A", Bottom: "#263238", Hair: "#BDBDBD" }, wear: ["specs"] }, need: "Something to carry it ON. Perl's Party Platters, Avenue M. She counts them when they come back. She counts them when they're in your HANDS.",
            says: "Platters? I have the good ones, china, from my mother. And I have paper ones, from a gas station. One of these you can drop.", opts: ["The good ones. I'll be careful", "Paper"], yes: "*wraps each one in a towel, and says its name* This is Bella. This is the one with the chip. Bring them HOME.", no: "Paper. With gravy. *shakes her head* Carry two at a time, dear. They fold. So do people.", load: "Eighty platters named after aunts. No pressure." },
        arms: { icon: "💪", what: "somebody with arms", name: "the minivan wash", at: [-195, -46.8], face: [0, -1], who: { name: "Three men from the minivan wash", key: "npcMan", colors: { Top: "#29B6F6", Bottom: "#1A237E", Hair: "#212121" }, wear: ["cap"] }, need: "Somebody with arms! The minivan wash, on Avenue M. They've cleaned under car seats. They've seen things. A wedding is nothing.",
            says: "Waiters? Us? We've got arms. We've got six of them. Do we eat before, or after?", opts: ["Before. Sit, I'll wait", "After"], yes: "*four minutes, no talking* …Okay. NOW we're waiters. We'll run over. Literally, we don't trust the van.", no: "After. Sure. No problem. *looks at the kugel in your eyes* We'll be fine.", load: "They're running there. In step. It's sort of beautiful." },
    },
    dent: ["The kugel shifted. I felt it shift.", "Something slid. It's either cake or it's not cake any more."],
    // the caterer's own truck
    truck: { sign: ["FORGET-ME-NOT", "CATERING"], look: "The caterer's truck. It's warm. It HUMS. Everything's in there.", opts: ["Pop the lock and take it all", "Leave it"], got: "Hot, sweet, platters, AND a man's lunch. I'm not proud. I'm efficient.", caught: "I forgot something in the— HEY! That's MY truck!", fine: "He called it in. Breaking into a truck, at a wedding, in an apron. It cost me {n}. The food is evidence now.", charge: "BREAKING INTO A CATERER" },
};
export const SERVE = {
    dishes: [[["soup", "the soup"], ["herring", "herring"], ["salad", "a salad"]], [["chicken", "the chicken"], ["kugel", "kugel"], ["pepper", "the stuffed pepper"]], [["cake", "cake"], ["ice", "ice cream"], ["fruit", "fruit"]]],
    calls: ["Ladies and gentlemen… the SOUP has arrived!", "Please find your seats! There's CHICKEN! I've SEEN it!", "And now, the reason we came: DESSERT!"],
    hint: "Take what they're asking for, bring it while it's hot", take: n => `Take ${n}`, give: n => `Serve ${n}`, ask: "What are you waiting for?",
    want: { soup: "Soup! We heard there was SOUP!", herring: "Is there herring? My husband only talks about herring.", salad: "Something green. For the doctor.", chicken: "Chicken. The leg. EVERYBODY wants the leg.", kugel: "Kugel. A corner piece. Don't tell the others.", pepper: "I'm the one who doesn't eat chicken. Hello. I'm used to this.", cake: "Cake! Who's Shmuli?", ice: "Ice cream, please, before it's soup.", fruit: "Just fruit. *looking at the cake* …Just fruit." },
    thanks: ["It's HOT! It's actually HOT!", "Finally! We'd started on the flowers.", "You're an angel. You have gravy on you.", "Table four is watching us eat. Good.", "What a pair of FEET on you."], cold: ["It's a cold soup? No. It's an OLD soup.", "Thank you. We'd forgotten what this was.", "It arrived! My son was single when we ordered."], wrong: ["That's not {n}. It's looking at me, but it's not {n}.", "Close. No."], full: "My arms are full. BOTH of them.", gone: ["Table {t} gave up. They're eating a candle.", "Table {t} is sharing one olive."],
    crash: ["MAZEL TOV! *crash*", "They danced right THROUGH it!", "That was Bella."], mendel: ["For my wife.", "For my OTHER wife. …It's a joke. Give me the plate.", "I'm not even married. It's delicious."], mendelN: "Uncle Mendel",
    mid: [{ who: "Table six, with a spreadsheet", emoji: "📋", says: "The bride's side got soup at 8:41. We got soup at 8:44. We're not upset. We're DOCUMENTING.", opts: ["Give him the good pen", "Ask him to count the forks"], a: ["*holds it to the light* A click pen. …I'll put 8:41 for everybody.", "Four hundred and six. There should be four hundred and eight. *stands up slowly* NOBODY LEAVES."], fx: ["calm", "busy"] },
        { who: "The caterer", emoji: "🧑‍🍳", says: "I'm back! I found it! It was in the truck. …What did I miss?", opts: ["Hand him a tray", "Tell him the wedding was yesterday"], a: ["*takes it* …This is good soup. Whose is it? …I'll do tables seven and eight.", "Yesterday? But the BAND is… *backs out slowly* Oy. I have to call my mother."], fx: ["help", "laugh"] }],
    end: { great: "Four hundred people, and nobody is hungry. Do you understand? NOBODY. The groom's mother said 'nice.' She's never said nice! *stuffs an envelope into your apron*", good: "They ate. They're loosening their belts. One of them is asleep in the flowers. Take it. Take a cake.", floor: "Everybody ate! Some of it was on the floor first. The FLOOR has never eaten so well. Here. You ran, you danced, you threw a kugel. Take this.", so: "Some of them ate. They're telling the others about it. It's becoming a STORY. Here. You did what you could.", flop: "They're ordering pizza. From the dance floor. …You ran around. I saw you run around. Here, for the running." },
};
