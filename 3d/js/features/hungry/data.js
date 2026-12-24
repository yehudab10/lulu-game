// features/hungry/data.js — 🍽️ every word and number of THE RICH PEOPLE'S GAME (roadmap 114). No code in here that does anything.
// The lines (docs/next/DARK.md) bind every word: grown-ups only, nobody is hurt, nobody bets, nothing from any film or book.
export const SWITCH = { on: true };
export const ROOM = "hungrySeconds";
/** what leaving early costs (the coat) · the one envelope a save has for evening one · below this she is hungry · above this rung she's a guest */
export const N = { coat: 150, envelope: 600, broke: 400, rich: 3 };

export const HOUSE = { name: "The House", emoji: "🔔", color: "#4A2C5E" };
export const SWAIN = { name: "Mr. Swain", emoji: "🍽️", color: "#37474F", key: "npcMan", colors: { Top: "#17131B", Bottom: "#17131B", Hair: "#B8B4B0" }, wear: ["brows"] };
export const WAITERS = { key: "npcMan", colors: [{ Top: "#F4F1EA", Bottom: "#17131B", Hair: "#2A2226" }, { Top: "#F4F1EA", Bottom: "#17131B", Hair: "#6D4C41" }] };

/** The twelve, in the order the pot goes round (Lulu's place is after the sixth). take: ladles she / he pours · kind: −1 … 1 · how: what they do with a
 *  vote (nice: whoever was bad to people · sharp: whoever is dangerous · sheep: whoever most hands point at · odds: the likeliest) · vanish: suits them best. */
export const CAST = [
    { id: "edna", name: "Mrs. Cripps", short: "Edna", key: "npcWoman", colors: { Top: "#F2A7BB", Bottom: "#8E6C8A", Hair: "#E4E0DA" }, wear: ["bun", "specs"], take: 1.9, kind: -1, how: "sharp", vanish: "tongs", f: 250,
        why: "Forty years I drove a school bus, sweetheart. Then I bought the bus. Nobody tells you what a bus eats.", hi: "Sit, sweetheart. You look thin. That's going to help me.", grab: "At my age you need your strength.", sip: "*slurp* Lovely. Is anybody not finishing?", no: "Oh, sweetheart. No.",
        thank: "How sweet of you. How FOOLISH.", spoon: "I knitted all evening. Ask my scarf.", out: "But I was so NICE to everybody!", miss: "Somebody was blocking the draft. Now there's a draft." },
    { id: "tannen", name: "Mr. Tannen", short: "Tannen", key: "npcMan", colors: { Top: "#7A8B99", Bottom: "#37474F", Hair: "#4E3B30" }, wear: ["specs", ["braces", "#5C6BC0"]], take: 1.0, kind: 0, how: "odds", vanish: "lights", f: 150,
        why: "I'm an actuary. I worked out exactly what everything costs. Then I had it all printed.", hi: "Thirteen chairs. One pot. I don't love it.", grab: "One ladle. Exactly one. Twelve people, twelve ladles.", sip: "It's correct.", no: "I took one. One is what there was.",
        thank: "That's generous. I'll have to do my numbers over.", spoon: "There are eleven of us. It's one in eleven. It's never one in eleven.", out: "Statistically, this was somebody else.", miss: "I counted us twice. I don't like either number.", hint: "Two empty bowls, and the rule has no answer. I'd love to see it. Not from here." },
    { id: "shmelke", name: "Shmelke Dunn", short: "Shmelke", key: "npcMan", colors: { Top: "#D9480F", Bottom: "#5D4037", Hair: "#8D4A24" }, wear: [["cap", "#33691E"]], take: 1.7, kind: -0.3, how: "sheep", vanish: "trap", f: 175,
        why: "I co-signed. For a man with a llama. *hic* It was a good llama.", hi: "I'm not nervous. *hic* I get those.", grab: "It's a small ladle. *hic* It is SO a small ladle.", sip: "*hic* Hot. Good. Hot.", no: "I would, but I *hic* already breathed on it.",
        thank: "For ME? Now I feel terrible.", spoon: "I didn't take it. *hic.* That was a real one. That was just AIR.", out: "Wait. I was going to say something. *hic*", miss: "I'm not looking over there. *hic*" },
    { id: "lazer", name: "Big Lazer", short: "Lazer", key: "npcMan", colors: { Top: "#3E7CB1", Bottom: "#263238", Hair: "#20202A" }, wear: ["beard"], take: 1.6, kind: 0.5, how: "nice", vanish: "chairOff", f: 95,
        why: "I moved a piano. I dropped it. It landed on a piano.", hi: "You need something carried, you tell me.", grab: "I'm a big guy. I'm sorry. I'm a big guy.", sip: "Is there bread? No? No.", no: "You give some, I give some. That's fair.",
        thank: "Nobody ever gave ME soup. I'm usually the one with the soup.", spoon: "In these hands? I'd have bent it.", out: "Okay. I'll walk. You don't have to carry me.", miss: "I could have held on to him. I had a hand free." },
    { id: "tamar", name: "Tamar Weill", short: "Tamar", key: "npcWoman", colors: { Top: "#4A148C", Bottom: "#212121", Hair: "#3B2314" }, wear: [["scarf", "#CFD8DC"]], take: 1.3, kind: -0.4, how: "sharp", vanish: "mail", f: 215,
        why: "I sued my own landlord. I won. He's my cousin. I represented him too.", hi: "Before anybody eats: does anyone have this in writing?", grab: "It didn't say one ladle. It said enough. I read things.", sip: "For the record, it needs salt.", no: "I'd have to charge you for it.",
        thank: "I accept, without admitting anything.", spoon: "Nobody has to answer that. I'm not answering that. Write that down.", out: "I object. I'd like that noted. Is anybody NOTING it?", miss: "Nobody signed anything about THAT." },
    { id: "malka", name: "Malka Strum", short: "Malka", key: "npcWoman", colors: { Top: "#80CBC4", Bottom: "#546E7A", Hair: "#C77B3B" }, wear: [["flower", "#FFF59D"]], take: 0.7, kind: 0.9, how: "nice", vanish: "clock", f: 260,
        why: "I play the harp. It's bigger than my apartment. We take turns being inside.", hi: "Your bib's crooked. There. We should at least look nice.", grab: "Somebody's after me. I'll have a little.", sip: "It tastes like somebody's grandmother is sorry.", no: "Here. Have half of what's left. It's two spoons.",
        thank: "Thank you. I'll remember that. I mean it, I remember things.", spoon: "If it's you, tell me quietly. I won't make a face.", out: "It's all right. Somebody water the harp.", miss: "His bib is still on the floor. Nobody's picking it up." },
    { id: "rivka", name: "Rivka Lamm", short: "Rivka", key: "npcWoman", colors: { Top: "#5C9EAD", Bottom: "#37474F", Hair: "#2A2226" }, wear: [["scarf", "#F48FB1"]], take: 0.5, kind: 1, how: "nice", vanish: "door", f: 225,
        why: "I'm a night nurse. I'm saving for a bakery. I've been saving for eleven years. I have an oven mitt.", hi: "Did you eat today? Don't lie to a nurse.", grab: "I ate on the bus. That's plenty.", sip: "Mm. Is everybody else all right?", no: "Take it. Really. I'm full. I'm always full.",
        thank: "Oh, you didn't have to. Give some to Nochum, he's asleep.", spoon: "You're pale. Sit. Whoever has it must feel awful.", out: "Make sure Nochum has a blanket.", miss: "Somebody should ask if he's all right. I asked. They said 'Who?'" },
    { id: "krantz", name: "The Great Krantz", short: "Krantz", key: "npcMan", colors: { Top: "#6A1B4D", Bottom: "#212121", Hair: "#17131B" }, wear: ["tophat", ["tash", "#17131B"]], take: 1.0, kind: 0.1, how: "sheep", vanish: "dumb", f: 130,
        why: "I'm a magician. My assistant vanished. For real. She's in Phoenix. She has a condo.", hi: "Watch my hands. Nobody ever watches my hands.", grab: "Observe: an ordinary ladle.", sip: "And the soup… is gone! Thank you.", no: "I could make it LOOK like I gave you some.",
        thank: "A volunteer! How wonderful.", spoon: "I can find it behind somebody's ear. It's always my ear.", out: "Ah. So THAT'S how it's d", miss: "Wires. It was wires. *looks up* There's no wires." },
    { id: "perel", name: "Perel Zucker", short: "Perel", key: "npcWoman", colors: { Top: "#C2185B", Bottom: "#4E342E", Hair: "#A1552B" }, wear: ["curlers"], take: 1.2, kind: -0.6, how: "sharp", vanish: "carpet", f: 280,
        why: "I sold a story about my neighbor. It was a wonderful story. It turned out to be about my other neighbor.", hi: "I know something about everybody here. I don't know YOU yet. Yet.", grab: "Did you see what Edna took? I saw what Edna took.", sip: "*slurp* I heard it's from a can.", no: "And what do I get to KNOW for it?",
        thank: "She gives soup. Why does she give soup? What does she WANT?", spoon: "I saw who. I'm not saying. Ask me what I'd like for it.", out: "I'll tell everybody! Who's everybody? Where am I g", miss: "I heard he went home. I heard he didn't. I'm the one who said both." },
    { id: "nochum", name: "Nochum Baum", short: "Nochum", key: "npcMan", colors: { Top: "#90A4AE", Bottom: "#455A64", Hair: "#5D4037" }, wear: [["nightcap", "#90CAF9"]], take: 0, kind: 0.4, how: "sheep", vanish: "carpet", f: 110, asleep: true,
        why: "I have three jobs. They're all at the same time. *yawns*", hi: "*snores* …with or without onions… *snores*", grab: "*snores, holding a spoon*", sip: "*snores*", no: "*snores. It could be a no.*",
        thank: "Mm? Soup? Is it still Tuesday?", spoon: "I was asleep. Ask anybody. Was I asleep?", out: "*snores* …five more minutes…", miss: "Did somebody leave? I just got here." },
    { id: "abish", name: "Old Mr. Abish", short: "Mr. Abish", key: "npcMan", colors: { Top: "#8D6E63", Bottom: "#4E342E", Hair: "#EDEAE4" }, wear: [["beard", "#EDEAE4"], ["bowler", "#5D4037", "#3E2723"]], take: 0.6, kind: 0.5, how: "odds", vanish: "paint", f: 105, host: true,
        why: "Me? I just like to have dinner with people. *smiles* You're all such good talkers.", hi: "You're new! Sit, sit. Do you like slides?", grab: "Don't worry about me. I know where they keep it.", sip: "They've changed the recipe since last time.", no: "Take, take! There's always more downstairs.",
        thank: "How lovely. Nobody ever passes me anything.", spoon: "This is my favorite part. Oh, not for YOU. I'm sorry.", out: "…", miss: "He'll be fine. He'll be bored. *coughs* Fine, I said." },
    { id: "zelnik", name: "Mr. Zelnik", short: "Zelnik", key: "npcMan", colors: { Top: "#2E7D32", Bottom: "#4E342E", Hair: "#6D4C41" }, wear: ["tash"], take: 0, kind: 0, how: "sheep", vanish: "dome", f: 160,
        why: "I invented a left-handed door. I made nine thousand.", hi: "Is that BREAD? They put out bread! What's everybody waiting for?", out: "What? It's a ROLL." },
];
export const byId = id => CAST.find(c => c.id === id);

/** 🎩 Somebody important in a bib (ctx.power, rung 2 and up): the one who knows everybody's business says it. */
export const KNOWN = "I know YOU. You're SOMEBODY. The captain says hello to you! …So what are you doing on THIS side of the glass?";

/** 🎩 Mr. Swain in the street, with a silver dome. */
export const STREET = {
    label: "💬 Mr. Swain", call: ["You look hungry, madam.", "One place left at the table, madam.", "Dinner, madam? It's no trouble. It's no trouble for US."], bye: "We'll keep it warm. We keep everything warm.",
    pitch: "There is a dinner, madam. Twelve places. For people who owe more than they have. Whoever is still sitting at the end goes home with a very full envelope.",
    ask: "And the others? They're excused.", askLulu: "Excused to WHERE?", askNo: "…Do you have any allergies, madam?",
    opts: ["I'm hungry", "What happens to the others?", "‹ Not today"], fed: "Forgive me. You look as if you've eaten.", fedOpts: ["I haven't eaten since Tuesday", "‹ You're right, I ate"], fedSay: "*looks at her shoes* Tuesday. Of course, madam. People who lie do very well with us.",
    back: "Your chair is where you left it, madam. Your soup, less so.", backOpts: ["Sit back down", "‹ Not today"], holy: "The house is closed tonight, madam. Even the soup rests.",
    later: "Evening two is being laid, madam. There are more forks. Come back when you're hungry.", card: "A white card, madam. For later. You'd sit on the OTHER side of the glass.", out: "You've been excused, madam. Nobody is excused twice in one week. It's a rule. There's a form.",
    car: "This way. Mind your head. Mind everything.",
};

export const L = {
    title: "SECONDS",
    sign: ["NOBODY LEAVES", "HUNGRY"],
    bibs: "Good evening. Bibs, please.", bibLulu: "Mine says '7'.", doors: "The doors are shut so the soup stays warm.",
    look: { glass: "People in evening clothes. They don't wave. They CHEW.", sign: "Nobody leaves hungry. That's nice. Why is there a lock on it?", chair: "A very big chair. With nobody in it. They dust it, though.", clock: "It's five to eight. It's been five to eight since I came in.", door: "Locked. From OUR side. The key's in it. It doesn't turn." },
    sit: "Find my place", find: "Seven's at the end of the table.",
    thirteen: ["Welcome to Seconds. You all owe more than you have. We have more than we can eat.", "Somebody will go home rich. Nobody will go home hungry.", "…Oh dear. We are thirteen. Thirteen at a table is bad luck."],
    bread: "Mr. Zelnik. That is not your roll.", thanks: "Thank you for coming, {who}. You are excused.",
    twelve: ["Twelve. How nice.", "Dinner is served."],
    // after somebody has gone: who says what (nobody knows)
    hush: ["…Where'd he go?", "There was a man there. There was a MAN there.", "Did they take the CHAIR?", "Nobody touch the bread."], hushHer: ["…Where'd she go?", "She was sitting RIGHT THERE.", "Did they take the CHAIR?", "I'm not hungry anymore."],
    soup: { rule: "There is enough for everyone. Whoever has the emptiest bowl is excused.", turn: "The pot's here. Six people haven't had any.", pour: "Hold to pour", pass: "PASS IT ON", passed: ["Pass it. Before I think.", "That's enough. Is that enough?"], none: "Lulu passes the pot without taking any.", noneLulu: "I'll… have the bread. Oh. Right.",
        share: "They clear the plates in a minute.", give: "Hold to pour some of yours into {who}'s bowl", pick: "Turn to pick a bowl", ask: "Ask {who} for some", done: "I'M DONE", clear: "Spoons down, please.", dry: "That's all I have. That was my soup.",
        lowest: "The emptiest bowl belongs to…", abish: ["The emptiest bowl belongs to Mr. Ab…", "…Mr. Abish's bowl is deeper than it looks. We'll look again."], tie: ["Two empty bowls.", "…One moment. The House is thinking.", "The rule says the emptiest. It doesn't say what if there are two. So: the FULLEST."], her: "The emptiest bowl belongs to number seven." },
    parlor: { say: "You may leave the table. Nobody may leave the house.", first: ["We're one less. I can hear it.", "I should see who's who, before… whatever's next."] },
    spoon: { rule: ["A silver spoon is missing. It is in somebody's pocket.", "Ring the bell when you're ready. Then everybody points. One at a time is so slow."], find: "*pats her pocket* …Oh no. It's in MINE. I didn't PUT it there!",
        bell: "Ring the dinner bell", bellSure: "Ring it now?", bellOpts: ["Ring it", "‹ Not yet"], tray: "Slip the spoon onto the tray", trayOk: "Clink. Nobody. NOBODY saw that.", slip: "Slip the spoon into {who}'s pocket", slipOk: "It's in. I'm a terrible person. It's IN.", caught: ["Was that YOUR hand?", "She's got her hand in a pocket! It isn't her pocket!"], letgo: "Somebody's looking.",
        own: "Hold up the spoon", ownSay: "It's me. It was in my pocket. I don't know why. HERE.", ownHouse: "Honesty. …We hadn't laid a place for that.", asked: "{who} leans in: \"Is it you?\"", askOpts: ["\"It's in my pocket.\"", "\"It isn't me.\"", "\"I think it's {b}.\""], know: ["Then put it somewhere. Not in me.", "*whispers* I didn't hear that. I heard it, but I didn't."], tells: "Everybody! She just TOLD me!", lie: ["Hm. You blinked.", "I believe you. I want to believe SOMEBODY."], blame: ["{b}? …Now that you say it.", "{b}! I KNEW it. I didn't, but I do now."],
        pockets: "Pockets, please.", hers: "The spoon is in number seven's pocket.", theirs: "The spoon is in {who}'s pocket.", none: "The spoon is… on the tray. It was on the tray the whole time? …Point anyway.", point: "Everybody will point. Now.", aim: "Turn to pick somebody", act: "Point at {who}", hold: "Everybody's looking at who she'll pick.", most: "That's {n} for {who}.", mostHer: "That's {n} for number seven.", friend: "Not her. She gave me soup." },
    after: { end: ["The first evening is over. You were lovely company, all of you.", "You may go home tonight. There's a little something in an envelope. For tomorrow, come hungry."], swain: "Six hundred, madam. And a mint. Don't open the door too fast, they like to watch.", again: "The envelope is only for the first time, madam. The mint is every time.", behind: "*looks up* …That one at the back. In the tailcoat. Doesn't he look like…? No.", behindHer: "*looks up* …That one at the back, in pearls. Doesn't she look like…? No.", home: "Go home" },
    leave: { ask: "Leaving us, madam? Of course. Nobody is kept. It's {n} for the coat.", noCoat: "I didn't HAVE a coat.", opts: ["Pay {n} and go", "‹ Sit back down"], short: "Then we'll keep the coat.", who: ["She's LEAVING? She can LEAVE?", "Take me with you. No? No."] },
    chute: { say: "Thank you for coming, number seven. You are excused.", her: "Excused WHERE? What does that MEAN, exc", who: "A lady with a mountain of napkins", land: ["Oh! You're early, hon. …You came down the NAPKIN chute.", "The others go down the other one. You didn't see any others? Good. Neither did I.", "Here. Soup to go. Back door's behind the sheets."], lulu: "What's down the OTHER one?", no: "*folds a napkin, very slowly* …Dessert, hon. Someday." },
};
/** 🕵️ Paper, phone, Ima, after. */
export const NEWS = {
    zelnik: { head: "NINE THOUSAND DOORS, NO ZELNIK", say: "The inventor of the left-handed door hasn't been home. Neighbors say the door was open. On the wrong side." },
    zelnikOut: { newName: "Menashe Left", first: ["You! From the soup! …Shh. I'm Menashe Left now.", "They put me at a table that NEVER ENDS. Course nine, there was a door. It opened the wrong way. MY way.", "The others? Still eating. Don't tell them it's good here."], again: ["I sell corn. From the left.", "If you see a silver dome, you never saw me."] },
    ima: { interval: "You were out to dinner and you came home HUNGRY? What kind of a house is that? I'm bringing kugel. Who's Nochum?", excused: "Your sleeve smells like laundry and you have soup in a napkin. I'm not asking. I'm asking. What happened?", left: "Mrs. somebody says you left a dinner in the middle without a coat. You have a coat? You left a COAT?" },
    house: { interval: "Thank you for coming. Your chair misses you. Evening two is being laid.", excused: "You were excused. We hope you enjoyed being here. Did you enjoy it here? Please circle one: Yes.", left: "We have your coat. It isn't yours. We have it anyway." },
};
