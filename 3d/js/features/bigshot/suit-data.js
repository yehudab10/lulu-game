// features/bigshot/suit-data.js — ⚖️ SUING EVERYBODY (landing 4): the lawyer, the tree, the bird (it wins), the bad review, and Everybody. Heard in Courtroom 2B
// (places/courts.js: a hearing is data). Every hearing has an answer nobody expected, and usually it costs her. {w} = what she said weighs: `good` answers
// make it cheaper, never free money. No real people, no real law, nothing holy; the bird is not hurt, the tree is not hurt, the court is a little hurt.
export const TUNE = { late: 25 };         // how much of what she's told to pay she still pays when she argued well (percent off, a good answer)

export const GIMPEL = {
    name: "Gimpel, Esq.", emoji: "📎", color: "#1565C0", look: { key: "npcMan", colors: { Top: "#1E3A6E", Bottom: "#1E3A6E", Hair: "#C98B3B" }, scale: 0.94 },
    sign: ["GIMPEL &", "GIMPEL", "somebody did", "SOMETHING to you"], label: "💬 Gimpel, Esq.", pin: "Gimpel & Gimpel", pinHint: "a lawyer who thinks somebody owes you",
    hail: { first: ["You! You have a CASE! I don't know what it is yet!", "Don't move! …Did you slip? Would you LIKE to have slipped?"], filed: ["They're waiting for us! Courtroom 2B! Bring your face!"], more: ["Nobody else wronged you today? The day is young."], all: ["Good news! You're being SUED! By EVERYBODY!"], done: ["I bought a boat. I named it after you. It leaks."] },
    hello: "Gimpel, of Gimpel and Gimpel. The other Gimpel is my mother. What did they do to you? Slowly. I bill by the sigh.",
    again: "Back! I kept your folder warm. Who is it now?",
    rows: { tree: n => `A tree. It drops leaves on my car · ${n} 💰`, bird: n => `A bird. It knows what it did · ${n} 💰`, review: n => `Two stars! Somebody gave ME two stars · ${n} 💰` }, bye: "‹ Nobody. I'm fine",
    fine: "FINE? *writes it down* 'Client claims to be fine.' We can use that.",
    takes: { tree: "A TREE. *takes off his glasses* Does it have assets? …It has a TRUNK. We file today.", bird: "Did it look at you, before? It LOOKED at you? *puts his hand on her arm* We're going to need a bigger folder.", review: "Two stars, out of how many? FIVE? …Sit down. I'm going to stand." },
    go: "Courtroom 2B, right up those steps. Whenever you want. The court has a lot of time. That's what's wrong with it.",
    broke: "My mother says no credit. She's on the other Gimpel's phone.", waiting: "We're filed! It's in 2B, up the steps. I'll be the one with the paper clip.",
    all: "Sit. The tree. The bird. The two stars. They talked. It's one paper now: EVERYBODY against LULU. …I've never been so proud. I'll do it for nothing.",
    allRows: ["Let them come", "‹ Can I be out of town?"], allNo: "You can. They'll wait. A tree is very good at waiting.",
    done: ["No more cases. You won once, by phone. Frame that.", "My mother asks about you. She asks what you're worth."],
};
export const FEE = { tree: 220, bird: 260, review: 180 };
export const LEAF = { win: "clean" };

const Q = (text, options) => ({ choose: { who: "lulu", text, options: options.map(([label, reply, good]) => ({ label, good: !!good, then: [reply] })) } });
/** The hearings: steps as places/courts.js plays them ("ruling" = index's: what she pays, what it leaves behind). Who's who: CAST in suits.js. */
export const CASES = {
    tree: { title: "LULU v. A TREE", label: "⚖️ Lulu against a tree. Go in", docket: "📋 NOW: Lulu v. a Tree (the tree is early)", pay: 120, tale: "sued a tree",
        steps: [
            ["bailiff", "Lulu against a tree. The tree was asked to rise. The tree is as risen as it gets."], ["gimpel", "Your honor! My client parked a CLEAN car. She came back to a SALAD."],
            ["grossman", "I'm Mr. Grossman. It's my tree. It asked me to speak. It's shy."], ["tree", "*rustles*"], { do: "gavel" }, ["judge", "I'll allow the rustling. Miss Lulu, what did the tree DO?"], { do: "luluToStand" },
            Q("What did the tree do?", [["It threw leaves at my car. Nine hundred", ["judge", "Threw. Or let go?"]], ["It stood there. LOOKING at me", ["grossman", "It's a tree! That's the whole JOB!"]], ["It started it", ["judge", "In what year? …The file says 1911."], true]]),
            ["grossman", "May I? She parked UNDER it. Thirty-one times. In July. For the SHADE. Did she pay for the shade? Did anybody say thank you to the shade?"], ["gimpel", "Objection! Shade is… *looks through his papers* …is shade free? Does anybody know if shade is free?"],
            Q("Well? The shade?", [["Thank you, tree", ["tree", "*rustles, softly*"], true], ["I have an umbrella for that", ["grossman", "You hear that? You HEAR how she talks to it?"]], ["I never asked for shade", ["judge", "Nobody asks. That's what makes it shade."]]]),
            { do: "gavel" }, ["judge", "I've counted the leaves. My clerk counted them too, he's outside, he's still counting. A thing somebody gives you, without being asked, is a GIFT."], ["judge", "Nine hundred leaves. Nine hundred gifts. And there's a tax on gifts."], { do: "ruling" }, ["gimpel", "We'll appeal! …To whom? Is there a bigger tree?"], { do: "luluToGallery" }, ["tree", "*rustles. it sounds like applause.*"] ],
        after: { gimpel: "We didn't lose. We were TAXED. It's a completely different folder." } },
    bird: { title: "LULU v. A BIRD", label: "⚖️ Lulu against a bird. Go in", docket: "📋 NOW: Lulu v. a Bird (bring crumbs)", pay: 200, tale: "lost a lawsuit to a bird",
        steps: [
            ["bailiff", "Lulu against a bird. All rise. Not you, sir. *to the ceiling* SIR."], ["gimpel", "Your honor, on Tuesday, at eleven, my client wore a new sweater. At eleven-oh-one, she did not have a new sweater."], ["bird", "Coo."], ["taub", "Mrs. Taub, for the bird. My client denies it. My client also says it was a very good shot."],
            { do: "gavel" }, ["judge", "Is that the bird? How do we know it's THAT bird?"], { do: "luluToStand" },
            Q("How do you know it was him?", [["I know that face", ["taub", "Let the record show the bird turned its head. Let the record show the OTHER side is different."]], ["He's laughing at me", ["bird", "Coo. Coo coo."]], ["Ask him where he was on Tuesday", ["judge", "Counsel? Where was he on Tuesday?"], true]]),
            ["taub", "He was at WORK, your honor. He's a messenger. Three generations. His grandfather carried a letter over an ocean. What did the plaintiff ever carry?"], ["gimpel", "She carries a… she has a man who… *sits down* No more questions."],
            Q("What do you say to the bird?", [["I'm sorry about your grandfather", ["bird", "Coo."], true], ["It was a very nice sweater", ["judge", "It's in evidence. It's… yes. It WAS a nice sweater."]], ["Do you know who I AM?", ["taub", "He does. He says he aimed."]]]),
            { do: "bow" }, { do: "gavel" }, ["judge", "I've sat here twenty-six years. Nobody ever looked me in the eye as long as that bird. I find for the BIRD."], { do: "ruling" }, ["judge", "And he gets the bench by the front steps. In writing. Nobody sits on it. Not me either. I've checked."], ["bird", "COO."], { do: "luluToGallery" }, ["gimpel", "Between us? He had the better lawyer. I gave him my card. He ate it."] ],
        after: { gimpel: "The bird asked if I'm free Thursdays. As HIS lawyer. I have a mortgage, Lulu." } },
    review: { title: "LULU v. TWO STARS", label: "⚖️ Lulu against two stars. Go in", docket: "📋 NOW: Lulu v. Two Stars (author unknown)", pay: 60, tale: "sued a bad review, and it was {her} own mother",
        steps: [
            ["bailiff", "Lulu against two stars. The person who wrote it is here. She asked for a bag."], ["gimpel", "I'll read it out, your honor. I've had it laminated. 'LULU. Two stars. Nice girl. Doesn't CALL.'"], ["bag", "It's a fair review."], { do: "gavel" }, ["judge", "Miss Lulu. Is it true? Do you not call?"], { do: "luluToStand" },
            Q("Do you not call?", [["I text!", ["bag", "She sends a picture of a THUMB. What am I supposed to do with a thumb?"]], ["I was going to call today", ["bag", "She was going to call today. She was going to call TUESDAY."], true], ["Who IS that?", ["bag", "Who is that. You hear? 'Who is that.' Eighteen years."]]]),
            ["gimpel", "Wait. 'Eighteen years'? Your honor, I'd like to see what's in the bag."], ["bag", "I'm not ready. My hair isn't ready."], ["judge", "Madam. The bag."], { do: "unbag" }, ["lulu", "…IMA?!"], ["ima", "What? It's an honest review! I gave a star for the hair and a star because I'm your mother!"], ["gimpel", "Your honor, my client is suing her… I'd like to be excused. My mother is watching this."],
            Q("Ima. TWO stars?", [["I'll come for supper. Tonight", ["ima", "Tonight? I'll make the… it's nothing, it's already made. It's been made since Sunday."], true], ["What do I need for three?", ["ima", "Three is a phone call. Four is supper. FIVE is grandchildren."]], ["You wore a BAG on your head?", ["ima", "It's a GOOD bag. It's from the nice store."]]]),
            { do: "gavel" }, ["judge", "I've heard enough. I sentence the plaintiff to one telephone call. To be served at once. *looks at his own phone* Court is… give me a minute. *dials* …Mama?"], { do: "ruling" }, { do: "luluToGallery" }, ["bailiff", "*wipes his eyes* All rise. Everybody call somebody."] ],
        after: { gimpel: "I called my mother. From the stairs. She billed me." } },
    all: { title: "EVERYBODY v. LULU", label: "⚖️ Everybody against Lulu. Go in", docket: "📋 NOW: Everybody v. Lulu (standing room only)", pay: 500, tale: "got sued by Everybody",
        steps: [
            ["bailiff", "Everybody against Lulu. If you're Everybody, the seats are on the left."], ["taub", "Your honor. I speak for the bird, the tree, Mr. Grossman, a man she put on a sidewalk over a FRY, and a lady who only wanted to buy a stamp."], ["tree", "*rustles*"], ["bird", "Coo."], ["ima", "I'm not suing. I'm only here to watch. I brought soup."],
            { do: "gavel" }, ["judge", "Miss Lulu. This paper says you walked into this town and asked everybody in it the same question."], ["judge", "Would you like to ask it here?"], { do: "luluToStand" },
            Q("The question?", [["Do you know who I am?", ["judge", "Yes. We ALL do. That's why we're here."]], ["I'm sorry. All of you", ["taub", "All? She said ALL. The bird would like it in writing."], true], ["I'm suing you BACK", ["gimpel", "*already writing* All of them? By NAME? I'm going to need another tree."]]]),
            ["grossman", "She waved at me. Yesterday. From behind four men. It was a nice wave."], ["bird", "…Coo."], ["ima", "She called me. Twice. Once by accident."],
            Q("Anything else, before I decide?", [["Everybody's invited. Pizza, on me", ["judge", "Let the record show the court is hungry."], true], ["I'd like my bench back", ["bird", "COO."]], ["I rest my case. Lemel, my drink", ["judge", "Is that raspberry? …I'm not allowed to ask that."]]]),
            { do: "gavel" }, ["judge", "Guilty. Of what, we'll find something. Everybody gets a coin. She'll need… bailiff, how many is everybody?"], { do: "ruling" }, ["judge", "And Miss Lulu? I know who you are. You're the girl who parks crooked and comes back to straighten it. Go home. There's soup."], { do: "luluToGallery" }, ["tree", "*rustles. everybody hears it.*"] ],
        after: { gimpel: "Sued by EVERYBODY. Do you know how rare that is? I'm putting it on the truck. I'm buying a truck." } },
};
export const RULING = { tree: n => `Gift tax: ${n} coins. The clerk takes it in leaves, but he'd rather not.`, bird: n => `${n} coins in damages. For the bird's feelings. He has several.`, review: n => `${n} coins, for the bag. The bag is a nice bag.`, all: n => `${n} coins. One for Everybody. It comes out very even. I'm surprised too.`, none: "She has nothing in her pocket. I can see it from here. Pay the court with one nice day." };
/** Ima, afterwards. */
export const IMA = { review: "I changed the review. FOUR stars. 'Came to court. Looked tired. Hugged me in front of a judge.' Supper is at seven.", all: "You left the soup in the courtroom. The judge finished it. He asked for the recipe. I said it's evidence." };
export const BENCH = ["THIS BENCH", "BELONGS TO", "A BIRD", "by order of the court"];
export const BIRD_SAYS = ["Coo.", "Coo. *checks his bench*", "…Coo?"];
export const BIRD_LULU = ["Good afternoon, your honor.", "I'm not sitting. I'm just LOOKING at it.", "He has better posture than me."];
