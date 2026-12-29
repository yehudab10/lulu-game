// features/connect/tales.js — 🗣️ THE TALK OF THE TOWN, as data (ci/polish-connect, roadmap 92; the owner 2026-12-23: "Connecting
// everything together"). What she does in one place, said back to her by somebody in ANOTHER one. No system is announced: a
// person says it, once. The engine is talk.js; the pure rules are at the bottom (tested in node: scripts/tests3d/talkrules.js).
//
// A TALE: { id,
//   on: an event (or a list) + if(e) → bool   |   stat: a counter of the shared save (it went up)
//   big: 1 (small talk) · 2 (news) · 3 (everybody has heard)     → how long it is fresh (FRESH) and who picks it first
//   what: "rode the Krechtzer"  — after "Lulu …" and after "you …" ({her} → her / your, {she} → she / you, {herself})
//   marks / saw: what react makes of it (its five facts) + the CAST ids who saw it → the story travels to the group chat
//   not: rooms where nobody brings it up (it happened there)
//   say: { kind: [lines] } — kinds: KINDS below; `any` = everybody. A kind without a line of its own uses HOW[kind] + what.
//   v(e, c): what the line needs to know ({n}, {name}…) }
// Only what somebody could have SEEN: a clean, unseen crime is never here. Nothing about Torah, a holy place or a child as a
// joke; nobody real. A line is short enough for a bubble (≤ 120 characters) and never names a system.

/** Who is talking: a room's person, a passer-by, Ima. */
export const KINDS = ["street", "ima", "food", "bar", "law", "money", "hall", "shop", "travel", "desk", "gems", "art"];

/** How each kind brings up a tale it has no line of its own for. {what} is in the "you" form. */
export const HOW = {
    street: ["Wait. Aren't you the one who {what}?", "My sister-in-law says you {what}. Is it true? Don't tell me. Tell me.", "You {what}! I heard it from three people. Two of them were there."],
    ima: ["So. You {what}. I had to hear it from Mrs. Glick.", "I heard you {what}. I'm not saying anything. This is me not saying anything."],
    food: ["You {what}? Sit. You'll tell me while it's hot.", "Everybody in the line is saying you {what}. I said, she eats here."],
    bar: ["Word in here is you {what}. The stool's yours.", "Somebody at the end of the bar says you {what}. It gets better every time."],
    law: ["You {what}. It isn't illegal. I looked it up.", "We heard you {what}. The desk had a vote on whether to believe it."],
    money: ["I understand you {what}. I don't put that on a form. I just like to know.", "You {what}? Interesting. That's not on your statement."],
    hall: ["You're the one who {what}. There's no form for that. I checked twice."],
    shop: ["You {what}! I told my whole family I know you.", "Is it true you {what}? Take your time. Look around. But is it true?"],
    travel: ["You {what}? Even here we heard."],
    gems: ["*sighs* You {what}. A customer told me. I said, that's MY customer.", "So you {what}. I don't ask why. I ask what you wore."],
    art: ["I hear you {what}. Is it for sale?", "You {what}. People call that life. I would have put a rope around it."],
    desk: ["You {what}? People were talking about it by the coffee machine.", "Somebody upstairs says you {what}. Good. Keep it off the carpet."],
};

/** Real days a tale stays fresh, by `big`. */
export const FRESH = { 1: 2, 2: 5, 3: 14 };

const s = (id, stat, big, what, say, o = {}) => Object.assign({ id, stat, big, what, say }, o);
const e = (id, on, iff, big, what, say, o = {}) => Object.assign({ id, on, if: iff, big, what, say }, o);

/** What a tenant's story leaves behind (features/landlady: landlady:done { id: "tale:<key>" }). */
const TENANT = { earplugs: "bought a whole block earplugs", bochurim: "gave eleven bochurim somewhere to sleep", engaged: "got a tenant engaged on {her} own doorstep", namesake: "almost got a tenant's baby named Lulu",
    lollipop: "stood with the children in the lollipop strike", busstop: "put up a bus stop with no bus, and people are waiting", scales: "got a grown man into piano lessons", recital: "stole the show at a piano recital", heads: "put forty heads in a window", nuchem: "got Cousin Nuchem off the couch",
    softsection: "opened a store with a soft section", kugelmachine: "put hot kugel in a vending machine", pinnyroom: "gave Pinny with the broom a place to sleep", e4: "sent a sad nurse a note through a snack machine", zilber: "stood up for Mrs. Zilber's chair",
    fourcoins: "framed four coins nobody could explain", meeting: "ended a meeting that started on Tuesday", gerald: "saved a pothole named Gerald", line: "listened to a whole line of people at City Hall", potatolulu: "got a statue of {herself} made of potatoes",
    fanclub: "found out {she} had a fan club", gutter: "sent {her} own fan club bowling", jackets: "put {her} own face on nine pink jackets" };
const FIXED = { drip: "faucet", fuse: "lights", goat: "goat", crib: "crib", paint: "walls" };
const gelt = n => Math.round(n || 0).toLocaleString("en-US");
/** What her people get up to (features/bigshot: bigshot:beat { tale }). */
const PEOPLE_ = { stroller: "had {her} bodyguard search a stroller, and say sorry to it", junior: "made a baby Junior Security", pigeon: "walked {her} bodyguard past a pigeon, holding his sleeve", pigeonLoud: "told the whole avenue {her} bodyguard is scared of pigeons",
    guardguard: "hired a bodyguard for {her} bodyguard", sip: "let the man who carries {her} drink have a sip", leonard: "bought the cup man a cup that says Leonard", cuphat: "has a man with a drink on his head", cuphatHer: "walks around with a drink on {her} head", sorryPincus: "yelled 'sorry' at Mr. Pincus across the avenue",
    feitelCried: "sent a man who laughs for a living to cry with somebody", realLaugh: "explained a kugel joke to a grown man, slowly", feitelSpy: "sent {her} laugher to laugh at Avigail at the wrong time", spot: "got a parking spot for a man with no car", flowerpot: "stepped aside a second before the flowerpot",
    inspector: "had a building inspector following {her} since October", inspectorHome: "sent a building inspector home to his family", race: "had two men race down the block, one with a full cup", bridge: "has a bodyguard who is almost a bridge" };
export const TALES = [
    // ── 🔎 where is everybody? (features/missing) ──
    e("misSolved", "missing:solved", x => x.how === "told", 3, "found out where everybody is", { street: ["You proved it was the ELEVATOR! I take the stairs now. I live on the ground floor.", "It was the elevator. You said so. You didn't? Well, it's what I heard."], ima: ["Everybody says you solved it, and everybody says something else. So who's right? Don't tell me. Eat."], law: ["We closed the case about the elevator. There was no case. We opened one so we could close it."], hall: ["The elevator has asked for a lawyer."] }),
    e("misHome", "missing:bureau", x => x.how === "home", 2, "brought somebody home for one day to yell at everybody", { street: ["He came back, he yelled, he left! It was like the old days, but SHORT.", "I heard it was his twin. The twin is the loud one."], ima: ["You paid a man's ticket so he could yell at us? …He looked well. He ate."] }),
    e("misFound", "missing:bureau", x => x.how === "give" || x.how === "found", 2, "had something to do with somebody being found", { street: ["They FOUND one! In a hat! They say the hat did it.", "He was never lost, he says. He was busy. I'm busy too, does anybody look for ME?"], food: ["Found! And the first thing he asks is, is my table free. It isn't. It never was his."] }),
    e("misMedal", "missing:bureau", x => x.how === "credit", 2, "got a very small medal", { street: ["Is that the medal? Where? …Oh, THERE."], ima: ["A medal! I put it on the refrigerator. It fell behind the refrigerator."], law: ["You got a medal from people who don't exist. We looked them up. There's a pastry on file."] }, { marks: { crooked: 1 } }),
    e("misHalf", "missing:bureau", x => x.how === "half", 1, "told somebody in a gray skirt something about pickles", { street: ["The lady who never ate her pastry is gone. NOW who's gone? See? It doesn't stop."], food: ["She finally ate it. The whole thing. Then she cried and paid."] }),
    e("misCurtain", "missing:named", x => x.how === "open", 2, "opened three curtains in front of the whole avenue", { street: ["Behind the third one there was a MAN. Eating EGG. I'll never forget it."], shop: ["Everybody wants curtains now. I sell shoes. They ask me if the shoes come in plaid."] }),
    e("misRug", "missing:rugelach", x => x.how === "name", 1, "had a name read out at the bus stop", { street: ["The mailman says somebody's FINE. With a rugelach. Who sends ONE rugelach?"], food: ["ONE rugelach. By airmail. I'd have given them a dozen."] }),
    e("lookBagel", "missing:look", x => x.how === "helped", 2, "got a man from Cleveland a bagel in peace", { street: ["That was you with the doormat man? He waved at me. I don't know him. It was LOVELY."], food: ["The one from Cleveland? He ate it standing up. With his eyes closed. You did that."], ima: ["You walked a stranger past the whole avenue so he could have a bagel? …Good. Was it warm?"] }),
    e("lookHired", "missing:look", x => x.how === "exposed", 2, "paid a doormat man to be somebody else", { street: ["Next time hire somebody RUDE. We'd have believed it."], ima: ["You RENTED a person, Lulu?"], law: ["Is it against the law to be Herschel? We looked. It should be."] }, { marks: { crooked: 1 } }),
    e("lookTold", "missing:look", x => x.how === "ruined", 2, "pointed at an innocent man and yelled", { street: ["He only wanted a bagel. We gave him four ladders. YOU pointed."], ima: ["He came for a BAGEL, Lulu."], food: ["That man never got his bagel. I think about it when I slice."] }, { marks: { feared: 1 } }),
    // ── 🫶 the people who ask for her (features/regulars) ──
    e("regHat", "regulars:end", x => x.id === "zelda", 2, "heard how Mrs. Nachman won at checkers before anybody", { street: ["Mrs. Nachman WON? After forty-two times? And she told YOU first?"], food: ["Mrs. Nachman was in, with a man, in a new hat. She said you'd know."] }),
    e("regBoat", "regulars:end", x => x.id === "bashie", 2, "brought the rope for the boat that went out of a window", { street: ["A BOAT went out of a window on Avenue J. They say you brought the bell."], ima: ["Bashie built a boat in her living room, and you KNEW? And you told me it was 'a big order'?"] }),
    e("regToast", "regulars:end", x => x.id === "motche", 1, "knows what Motche did with the bread", { shop: ["Motche came in and didn't return anything. He just smiled. What did you DO to him?"] }),
    e("regLamp", "regulars:end", x => x.id === "ruchel", 2, "fed a night nurse until she got engaged", { street: ["Ruchel's engaged! She says it's thanks to a lamp and your deliveries."], ima: ["Ruchel, from nights, is engaged. She wants you at the wedding. It's at six in the morning."] }),
    // ── 👀 what started on her computer (features/weave) ──
    e("wvCard", "weave:paper", x => x.kind === "name" && x.phase === "caught", 2, "told a policeman {she} was somebody else, with a card", { law: ["We have your card on the wall. Mildred, is it? She's very flat."], street: ["They say you have ANOTHER name. Is she nicer?"], ima: ["The police called for a Mrs. Applebaum. I said, there's no Applebaum. Then I heard you COUGH."], hall: ["Which one of you came in today? We'd need a form for each."] }, { marks: { crooked: 1 }, saw: ["feldman"] }),
    e("wvFlower", "weave:flower", x => x.phase === "heard", 3, "went for a walk with a flower that listens", { street: ["Nice flower. …I didn't say anything. I'm saying it to the flower: I didn't say ANYTHING.", "Is that a daisy? My cousin stopped talking near daisies."], bar: ["No flowers at the bar. It's a new rule. It's about you."], law: ["Somebody upstairs drew you a thank-you card. I'm not allowed to say what for. It has a daisy on it."], ima: ["You wore a flower? For a WALK? With a MAN? …Oh. For the GOVERNMENT. Fine. Next time a nice one."] }),
    e("wvTold", "weave:flower", x => x.phase === "told", 2, "shouted about kugel into a flower", { street: ["You told him about the flower. In the middle of the street. In KUGEL. We heard. Good girl."], food: ["Pepper, you told the flower. How MUCH pepper?"], bar: ["Whoever talks kugel to a daisy drinks here."] }),
    e("wvChair", "weave:chair", x => x.how === "sorry", 2, "said sorry for a parking spot", { street: ["You APOLOGIZED? For a SPOT? In BROOKLYN? People are coming out to see the place."], law: ["Eleven years I'm on parking. Nobody ever said sorry. We're naming the meter."], ima: ["Mr. Spatz called me. He cried. You said sorry about March. I didn't know about March."] }),
    e("wvCouch", "weave:couch", x => x.how !== "sit", 1, "got Tova's brother-in-law off the couch", { street: ["He STOOD UP? Tova's brother-in-law? On his FEET?"], hall: ["The new night guard says you sent him. He walks round so nicely. He waves at the mayor's picture."] }),
    e("wvKugel", "weave:printed", x => x.id === "kugel", 2, "sent the newspaper {her} Bubbe's kugel instead of the scandal", { street: ["I made your Bubbe's kugel! From page one! My husband asked for seconds. He never asked for firsts."], food: ["Everybody comes in and says, like in the paper. I read the paper. It needs an egg."], ima: ["My mother's kugel. On PAGE ONE. Forty years she told nobody. She told nobody LOUDLY."] }),
    e("wvMe", "weave:printed", x => x.id === "me", 2, "was in the paper with cucumbers on {her} eyes", { street: ["Did they work? The cucumbers? You looked very rested. On page six."], shop: ["We're out of cucumbers. Since the paper. Thank you for that."] }),
    e("wvBook", "weave:printed", x => x.id === "book", 3, "mailed the newspaper {her} own second set of books", { street: ["You sent it YOURSELF? 'See attached'? I sent a thumb once. It was only a thumb."], money: ["I read it. In the paper. The arithmetic was lovely. That's the only thing I'll say in front of the carpet."], ima: ["TWO books? You couldn't finish one in school."] }),
    e("wvLooked", "weave:burned", x => x.n >= 1, 2, "looked a family up before they had a guest", { street: ["You looked ME up yet? I'm in there. I'm home Tuesdays. I'm ALWAYS home Tuesdays.", "It says who looked, you know. Under the picture. In PINK."], law: ["A family says you looked at them on EVERYBODY. Looking isn't illegal. Then somebody ate their kugel. That's a pattern."] }, { marks: { crooked: 1 } }),
    e("wvBait", "weave:bait", x => x.bite, 1, "answered an ad from a man in a false mustache", { street: ["The one with the MUSTACHE? He bought gum from me. He asked for a receipt. For GUM."], bar: ["Nine to five, he was open. A criminal. NINE TO FIVE. And you went."] }),
    e("wvToldOn", "weave:toldOn", null, 2, "wrote on EVERYBODY where somebody was hiding", { street: ["He was HAPPY there. He had a hat. And you wrote it UNDER HIS PICTURE.", "If I ever go somewhere, I'm not telling you where. I'm just saying. I'm going to the drugstore."], bar: ["We don't tell you where the bathroom is any more."], ima: ["His mother-in-law thanked you. That's how I know it was wrong."] }),
    // ── 🪟 Window 4 and the guys (features/misrad, features/guys) ──
    e("misChair", "misrad:chair", null, 3, "got a permit for a chair", { street: ["You have a CHAIR in Jerusalem? With a PERMIT? I've been standing for forty years!"], ima: ["Ruchie says you got a paper out of Window 4. Window FOUR. I told the whole building."], hall: ["You did Window 4? In Jerusalem? *stands up* We talk about that window."], food: ["Sit! Oh, you have your own chair, I hear. With a plate. Sit anyway."], law: ["A permit for ONE chair. I'd like to shake that hand."] }),
    e("misPaper", "misrad:done", x => x.paper !== "chair" && x.paper !== "errand" && !x.fake, 2, "got a paper with two stamps out of Jerusalem", { hall: ["TWO stamps? On the same DAY? What did you bring them?"], ima: ["You waited in a line? YOU? For a paper? Who are you?"] }),
    e("misPotato", "misrad:potato", x => x.how === "caught", 2, "cut a government stamp out of a potato", { street: ["Is it true about the potato? Was it a lion? They say it was a dog."], food: ["I heard. I only have one question. Russet or red?"], ima: ["A POTATO, Lulu? We EAT potatoes."], law: ["We got a letter about a potato. It's on the wall now. We're very proud of the letter."] }, { marks: { crooked: 1 } }),
    e("guyTable", "guys:done", x => x.id === "zvika", 1, "carried an old man's table up three floors", { street: ["You carried ZVIKA'S table? He told somebody, who told somebody, who told my cousin."], ima: ["You carry furniture for strangers in Jerusalem, and at home there's a laundry basket on the stairs since Monday."] }),
    e("guySour", "guys:sour", null, 1, "used somebody's name in Jerusalem once too often", { street: ["You said his name TWICE? You don't say it twice!"], ima: ["Ruchie says somebody isn't speaking to you. In Israel. You were there for four DAYS."] }, { marks: {} }),
    // ── 🧳 gone, and very happy (features/vanish) ──
    e("vanished", "vanish:done", x => x.n > 0, 3, "made {name} disappear, they say", { street: ["That's HER. With {name}. …She has such a sweet face. It's always the sweet face."], ima: ["Somebody told me you make people disappear. I said, my daughter can't make a LAUNDRY BASKET disappear."] }, { marks: { crooked: 1 }, saw: ["feldman"] }),
    e("vanishedPeace", "vanish:after", x => x.how === "peace", 3, "got {client} and {name} speaking again", { street: ["You're the one who got those two to talk! After all those years! And everybody said you were a CRIMINAL."], ima: ["Two people are speaking because of you. That I raised. The other thing, your father raised."] }, { marks: { kind: 1 }, saw: ["feldman"] }),
    // ── 💼 the very big jobs (features/bigjobs) ──
    e("bigPiano", "bigjobs:done", x => x.id === "piano" && x.n > 0 && !x.window, 3, "carried a piano up to a fifth floor", {
        street: ["My cousin lives in 3B. She says the piano went by her door ALIVE.", "You're the piano girl! Can you do a couch? …It's a small couch."], ima: ["A PIANO? Up FIVE floors? You can't bring in the groceries in one trip."], food: ["Eat. Whoever carries a piano gets the big plate."], shop: ["I heard it played the whole way up. What was the song? My husband can't stop humming something."], money: ["I hear you move pianos. That's an honest business. I'd like to see one."] }, { marks: { trusted: 1 }, saw: ["feldman"] }),
    e("bigPianoWindow", "bigjobs:done", x => x.id === "piano" && x.n > 0 && x.window, 3, "flew a piano in through a window", {
        street: ["I looked up. There was a PIANO. I went home. I lay down.", "Was that you with the flying piano? My pigeons haven't come back."], ima: ["Mrs. Glick says she saw a piano in the air. I told her to drink water. …Lulu?"], law: ["Is there a law about a piano in the air? I looked. There's one about a cow."], bar: ["To the lady who hung a piano out a window. It's got a ring to it. It had several."] }, { marks: { wild: 1 }, saw: ["feldman", "gold"] }),
    e("bigPianoSwap", "bigjobs:done", x => x.id === "piano" && x.caught, 2, "tried to swap somebody's grandmother's piano", { street: ["A price tag. In the PIANO. I'm not judging. I'm telling everybody."], ima: ["Somebody ELSE'S piano, Lulu? She knew her grandmother's piano. You'd know mine. You'd know it by the kugel."] }, { marks: { crooked: 1 }, saw: ["gold"] }),
    e("bigTeachers", "bigjobs:done", x => x.id === "teachers" && x.home >= 9, 3, "walked {n} teachers off Coney Island in one line", {
        street: ["You found Mrs. Fuchs? She taught my husband. She's STILL disappointed.", "I saw the line go by. I almost got in it."], ima: ["You brought back all those teachers? They couldn't get you to sit down for six years, and now THEY follow YOU."], food: ["One of your teachers had nine franks. She said it was for the class."], hall: ["Eleven of them, holding a rope. I stood up. I don't know why. I put out my gum."] }, { v: x => ({ n: x.home === 11 ? "eleven" : x.home === 10 ? "ten" : "nine" }), marks: { kind: 1, trusted: 1 }, saw: ["feldman"] }),
    e("bigTeachersSome", "bigjobs:done", x => x.id === "teachers" && x.home < 9, 2, "lost half a staff at Coney Island", { street: ["My son has a substitute. For everything. Since you went to Coney Island."], ima: ["They're teachers, Lulu. They'll find their way home. They'll be marking you the whole time."] }),
    e("bigTwelfth", "bigjobs:done", x => x.id === "teachers" && x.tw && x.g !== "flop", 2, "brought back twelve teachers out of eleven", { street: ["The twelfth one teaches my daughter fourth grade. She's the best one they have. Nobody knows where she's from."], desk: ["Twelve out of eleven. That's 109 percent. Upstairs wants to know how."] }),
    e("bigPages", "bigjobs:done", x => x.id === "pages" && x.n > 400, 2, "caught a nine-hundred-page book out of the air", {
        street: ["I had chapter six in my yard for an hour. The goose! What happens with the GOOSE?", "I'm reading it. He hasn't caught the bus yet. Don't tell me."], ima: ["You ran down Avenue J after a man's PAPERS? …Was he single? I'm only asking."], shop: ["You can have the bag for free. You catch things."], travel: ["I read it on the way here. I missed my stop. I think that's how he wants it."] }, { marks: { kind: 1 }, saw: ["feldman"] }),
    e("bigWrote", "bigjobs:done", x => x.id === "pages" && x.wrote > 0, 2, "wrote a chapter of somebody else's book", { street: ["Chapter {n} is the only good one. It doesn't sound like him. It sounds like somebody I know."], desk: ["Everybody upstairs is quoting that book. The part with the hat."] }, { v: x => ({ n: x.wrote }) }),
    e("bigWedding", "bigjobs:done", x => x.id === "wedding" && /good|great/.test(x.g), 3, "fed a wedding for four hundred with {her} own two hands", {
        street: ["My sister was at table six! They're still talking about 8:41.", "Four hundred people! I can't get four to sit down."], ima: ["Four hundred. By YOURSELF. And when I ask you to set the table?"], food: ["I heard. Four hundred covers, one girl. Sit. TODAY I serve you."], hall: ["You did the Zelcer wedding. We've had nine weddings since, and everybody asks, will the girl be there?"], bar: ["You carried soup through a dance floor? Your money's no good till Tuesday."] }, { marks: { trusted: 1, kind: 1 }, saw: ["feldman", "gold"] }),
    e("bigShmuli", "bigjobs:done", x => x.id === "wedding" && x.shmuli, 2, "got a groom called Shmuli for the rest of his life", { street: ["His name is Dovi. EVERYBODY calls him Shmuli. It was on forty cakes."], food: ["Shmuli was in! Nice boy. It isn't his name, but he comes to it."] }),
    // ── 🕴️ the people who walk behind her (features/bigshot) ──
    e("bigshotFour", "bigshot:hire", x => x.n === 4, 2, "walks around with four men and a cup", {
        street: ["I saw you with four men behind you. My husband said, 'That's somebody.' I said, 'That's LULU.'", "Is it true one of them only LAUGHS? What does that pay?"], ima: ["Four men are following you. Are they eating? Bring them. Not all at once."],
        food: ["You need a table for one, or for one and the gentlemen?"], bar: ["Your friend in the suit checked my stools. ALL of them. He passed two."], hall: ["Is that one with you? The gray one? He's been in our hallway since October."], shop: ["Your people can wait outside. The one with the cup can come in. He looks thirsty."],
        money: ["Four salaries, and one of them holds a soda. I don't judge. I add."] }, { marks: { wild: 1 }, saw: ["gold", "rubin"] }),
    e("bigshotBeat", "bigshot:beat", x => !!PEOPLE_[x.tale], 2, "{n}", {}, { v: x => ({ n: PEOPLE_[x.tale] }) }),
    e("bigshotBought", "bigshot:bought", () => true, 3, "bought {name} because {who} was rude to {her}", {
        street: ["Is it true? {who} was rude, so you bought the STORE? My landlord is rude. Just saying.", "I went in to see. He was rude to me too. It was WONDERFUL. Don't change him."], ima: ["You bought a store because the man said something? What did he say? …Oh. No, then you had to."],
        shop: ["Welcome! Welcome! We are VERY nice here. Everybody here is very nice. Ask anybody.", "I gave you the good price. I want you to remember I gave you the good price."], food: ["The kitchen says hello. Everybody says hello. We're a very friendly place. Please."],
        money: ["You paid HOW much over? For an insult? …It must have been some insult."], hall: ["Change of owner, reason: 'He was rude.' There's no box for that. I drew one."] }, { v: x => ({ name: x.name, who: x.who }), marks: { feared: 1 }, saw: ["gold", "kvetchman"], not: ["storefront"] }),
    e("bigshotZero", "bigshot:shop", x => x.tale === "zero", 1, "framed a zero", { money: ["You FRAMED it? The zero? I've been looking for a client like you since school."], shop: ["I went to see the zero. It's a very good zero. Clean."] }),
    e("bigshotYes", "bigshot:shop", x => x.tale === "yes", 1, "gave {her} own store away by mistake and won it back", {}),
    e("bigshotFry", "bigshot:fry", x => x.end !== "pizza", 3, "rented out all of {name} for one french fry", {
        street: ["I was at the window! I saw the fry! It was a small one.", "You rented a RESTAURANT for a FRY? How was it? …No. HOW WAS IT?"], ima: ["One french fry. For a whole restaurant. We have potatoes, Lulu. We have a SACK of them."], law: ["We got eleven calls about a fry. None of them was a crime. We checked."],
        bar: ["You want the stool, or you want to rent it?"], shop: ["Look around, take your time. You're not going to rent the place, are you? …Are you?"], hall: ["Eleven people on a sidewalk is a gathering. It needs a form. It was for a FRY?"], money: ["I saw the receipt. 'Restaurant, one. Fry, one.' I didn't know which column."] }, { v: x => ({ name: x.place }), marks: { wild: 1 }, saw: ["moti", "gold", "kvetchman"], not: ["shopsPizza"] }),
    e("bigshotFryPizza", "bigshot:fry", x => x.end === "pizza", 3, "bought pizza for everybody she threw out", {
        street: ["You threw me out of a pizza shop and then you bought me a pizza. I don't know how I feel. I feel FULL."], ima: ["You threw them out AND you fed them? …That's how I raised you. Half of that is how I raised you."], food: ["Eleven pies, she ordered, through a window. Come any time. Come alone. Come with eleven people."] }, { marks: { kind: 1, wild: 1 }, saw: ["moti", "gold"], not: ["shopsPizza"] }),
    e("bigshotSuit", "bigshot:suit", x => x.id !== "all", 2, "{n}", {
        street: ["My cousin was in the courtroom. She said the other side didn't say a WORD and it was still close."], ima: ["You have time to go to court? You have time to go to court and you don't have time for lunch?"], law: ["We don't take sides. We gave him some crumbs. That's not a side."],
        hall: ["The clerk is still filing it. He asked which drawer. There's no drawer."], money: ["You paid a lawyer AND you paid the court? For THAT? I'd have told you no for half."], shop: ["Look, whatever I did, I'm sorry. Don't sue."] }, { v: x => ({ n: x.tale }), marks: { wild: 1 }, saw: ["gold", "kvetchman"] }),
    e("bigshotAll", "bigshot:suit", x => x.id === "all", 3, "{n}", {
        street: ["I was on the paper! I'm EVERYBODY! Page four!", "I didn't sue you. My name was on it. My wife signed. She said it was a petition for soup."], ima: ["The judge has my container. I want it back. It's the good container."], food: ["I was a plaintiff. No hard feelings. You want the usual?"],
        hall: ["'Everybody' isn't a legal person. We looked it up. Everybody looked it up."], law: ["We were on it too. All of us. It was a slow day."], money: ["One coin each. I got mine. I'm not spending it. I'm FRAMING it."] }, { v: x => ({ n: x.tale }), marks: { wild: 1 }, saw: ["gold", "kvetchman", "rubin"] }),
    e("bigshotSpoons", "bigshot:spoons", x => x.end === "kept" || x.end === "shomrim", 2, "{n}", { ima: ["We don't talk about the spoons in this house. We talk about them in the driveway."] }, { v: x => ({ n: x.end === "kept" ? "let {her} own staff keep {her} mother's spoons" : "had {her} mother's spoons brought home with a siren" }) }),
    // ── 🫱 her houses and the people in them (features/landlady) ──
    e("landladyFix", "landlady:done", x => !!FIXED[x.id], 1, "went and fixed a tenant's {n} {herself}", {
        street: ["My landlord hasn't seen my faucet since the wedding. YOU went with a wrench. Do you have anything free?"], ima: ["You fixed a tenant's {n}? With your HANDS? The one in our bathroom has been waiting since Purim."],
        shop: ["You're the landlady who comes herself! With the wrench! My brother didn't believe there was one."], hall: ["We have a file for landlords who don't fix things. It's a room. You're not in it. Nice to meet you."] }, { v: x => ({ n: FIXED[x.id] }), marks: { kind: 1, trusted: 1 }, saw: ["gold"] }),
    e("landladyTenant", "landlady:done", x => !!TENANT[String(x.id).slice(5)], 2, "{n}", {}, { v: x => ({ n: TENANT[String(x.id).slice(5)] }) }),
    e("landladyWon", "landlady:done", x => x.id === "auction", 2, "outbid Mrs. Luxenbaum for {name}", {
        money: ["{n} for a house, on a lawn, by shouting. We have forms for that. But I hear it was beautiful."], food: ["You outbid BLIMA LUXENBAUM? She was in here after. She ordered a whole pie and didn't measure it."],
        ima: ["You SHOUTED on a lawn? In front of the neighbors? …Did you win? Good."], bar: ["Drinks are on… no. But I'll say this. Nobody beat that lady in thirty years."] }, { v: x => ({ n: x.n, name: x.name }), marks: { wild: 1, trusted: 1 }, saw: ["gold", "rubin"] }),
    e("landladyBluff", "landlady:done", x => x.id === "bluff", 2, "made Mrs. Luxenbaum pay {n} for a house", {
        street: ["You kept bidding, and then you just… STOPPED? My husband fell off the fence. He was on the fence to see better."], money: ["Mrs. Luxenbaum was in about a loan. She said your name. She didn't say it nicely."] }, { v: x => ({ n: x.n }), marks: { wild: 1 }, saw: ["gold", "rubin"] }),
    e("landladyPeace", "landlady:done", x => x.id === "peace", 3, "made peace with Mrs. Luxenbaum", {
        street: ["Blima Luxenbaum smiled at me. On the STREET. What did you do to her?"], ima: ["Mrs. Luxenbaum called. She said you're a mensch. I said, I know, I made her."], hall: ["The Luxenbaum complaints stopped. We had a person just for that. He's painting now."] }, { marks: { kind: 2 }, saw: ["gold", "rubin", "feldman"] }),

    // ── 🐐 rich people's crimes (features/richcrime) ──
    e("vestDone", "richcrime:service", x => x.phase === "done" && !x.lola, 2, "picked up litter in an orange vest", {
        street: ["You're the one in the vest! My street has never been so clean. Do something else illegal!", "I dropped a cup yesterday and thought of you. I picked it up. I'm a changed woman."], ima: ["Mrs. Glick saw you on the avenue in an orange vest, bending. She said your posture was beautiful. I said thank you."],
        food: ["You picked my napkins off the sidewalk. Personally. Sit, sit. Use a plate."], law: ["Mrs. Wasserman wrote 'satisfactory.' We framed the form. Nobody here has seen one."], hall: ["You did your hours? All of them? There's a stamp for that. I've never used it. It's still wet from 1994."],
        shop: ["I'd offer you a bag, but I hear you bring your own."] }, { marks: { kind: 1, trusted: 1 }, saw: ["gold"] }),
    e("lolaSigns", "richcrime:lola", x => x.phase === "done" && x.how === "signs", 2, "signed forty-one autographs in an orange vest", {
        food: ["You bought pizza for the whole line! In a vest! You cried! Don't you remember? You were TALLER."], ima: ["You signed Mrs. Glick's grocery list. She's framing it. Since when do you dot your U with a heart?"], shop: ["You signed my window. I'm not washing it. It says 'Lolu.' Is that how you spell it?"] }, { marks: { wild: 1 }, saw: ["gold"] }),
    e("lolaStar", "richcrime:lola", x => x.phase === "done" && x.how === "star", 2, "carried a couch up three flights", {
        ima: ["You carried Mrs. Glick's COUCH? You can't carry a plate to the sink!"], street: ["You're so STRONG now! Come, I have a piano. It's a small piano."] }, { marks: { kind: 1 }, saw: ["gold"] }),
    e("lolaPaper", "richcrime:lola", x => (x.phase === "done" && x.how === "photo") || (x.phase === "seen" && x.how === "caught"), 3, "got seen in two places at once", {
        street: ["Which one are you?", "I saw the both of you. The other one says hello more."], ima: ["The Shmooze has you on page one TWICE. I bought two copies. One for each."], law: ["We have you on file two times now. Which one of you pays the parking tickets?"],
        food: ["Table for one? Or are you… expecting yourself?"], hall: ["There are two of you? Then that's two forms."] }, { marks: { crooked: 1, wild: 1 }, saw: ["gold", "kvetchman"] }),

    e("isleOut", "richcrime:hidden", x => x.phase === "found" && x.how !== "tax", 3, "bought an island with a goat on it", {
        street: ["An ISLAND? I don't have a second bathroom.", "Is the goat taking tenants?"], ima: ["You bought an island. With what? With WHAT, Lulu? …Is there a kitchen?"], food: ["Our best customer has an island. I'm putting the goat on the wall. We asked for a photo. He ate it."],
        law: ["We don't do islands. That's a man named Ziffer. He's very nice. That's what's scary."], money: ["I hear there's a branch we don't know about. With a goat. Is he hiring?"], hall: ["You'd need form 60 for an island. We have one. The goat ate the other."],
        travel: ["We don't fly to yours. There's no landing strip. There's a goat."] }, { marks: { crooked: 1, wild: 1 }, saw: ["gold", "kvetchman"] }),
    e("islePaid", "richcrime:hidden", x => x.phase === "settled" && x.how === "pay", 2, "walked up to the tax man and just paid", {
        money: ["You PAID? By yourself? On the sidewalk? We've been telling it to the trainees."], ima: ["You paid what you owe. Out loud. I told the whole block. I told people who don't live on the block."], law: ["Ziffer came by. He was HUMMING. What did you do to him?"],
        hall: ["You're the one with the sticker! Can I see it? …It's smaller than I thought."] }, { marks: { trusted: 2 }, saw: ["gold"] }),

    e("dudiProf", "richcrime:cousin", x => x.phase === "end" && x.how === "wonder", 2, "got Cousin Dudi into Kollege, and he's a professor", {
        ima: ["Dudi is a PROFESSOR. DUDI. Your aunt called me crying. I called her back crying. We're still on the phone."], street: ["Your cousin counts pigeons for a LIVING now? I've been doing it for free!"], food: ["Your cousin comes in for our crusts. A professor! He tips in feathers."], desk: ["My son's in your cousin's class. It's on the roof. He's never been so happy."] }, { marks: { kind: 1 }, saw: ["gold", "feldman"] }),
    e("dudiFlood", "richcrime:cousin", x => x.phase === "end" && x.how === "flood", 2, "got Cousin Dudi into Kollege, and he flooded the library", {
        ima: ["Your aunt isn't speaking to me. She's speaking to me about how she isn't speaking to me. A LIBRARY, Lulu."], street: ["I had a book out from that library. It's a sponge now. It's a better sponge."], hall: ["Water damage, library, one bathtub. We had to print a new form."] }, { marks: { wild: 1 }, saw: ["gold"] }),
    e("dudiHem", "richcrime:cousin", x => x.phase === "found", 3, "put {her} cousin in a rowing picture on a bedsheet", {
        street: ["The river has a HEM! I'm hanging it on my fridge!", "Do you know what thread count that river is?"], ima: ["That's MY bedsheet, Lulu. I know that sheet. I was looking for that sheet."], shop: ["We sell that river. Queen size. It comes with pillowcases."], food: ["Is that a NOODLE in the boat?"], desk: ["The rowing coach saw the picture. He's lying down."] }, { marks: { crooked: 1 }, saw: ["gold", "kvetchman"] }),

    // ── 🥧 what's in the kugel? (features/kugel) ──
    e("kugelTold", "kugel:told", () => true, 3, "found out what's in the kugel, and it was potatoes", {
        ima: ["Six years they washed DISHES? And nobody called their mothers? …You ate there? How was it? Better than mine? Don't answer."], street: ["My uncle Vogel came home! He said they were out of milk. SIX YEARS.", "So it was potatoes. I'm relieved. I'm also a little disappointed. Don't tell anybody."],
        food: ["You're the one who opened Tunkel's basement? My dishwasher asked me for a union."], bar: ["Everybody on Kings Highway is home for supper tonight. It's very quiet in here. I blame you."], law: ["We had eleven files on that restaurant. We closed them. Then we went and had the kugel."] }, { saw: ["gold", "kvetchman"], marks: { trusted: 1, kind: 1 } }),
    e("kugelFreed", "kugel:freed", () => true, 2, "paid somebody's kugel bill and brought them home", {
        street: ["A person walked OUT of Tunkel's! I saw it! They were blinking!", "Somebody came out of that place. In an APRON. He asked me what year it is. He looked happy about it."], ima: ["You paid a stranger's bill? For KUGEL? I make kugel. For nothing. Every week. For people who don't call."] }, { saw: ["gold"], marks: { kind: 1 } }),
    e("kugelOwn", "kugel:bought", () => true, 3, "bought the restaurant nobody came out of", {
        ima: ["You bought THAT place? So now if somebody doesn't come out, they'll ask ME."], street: ["You own Tunkel's now? I went in, I ate, I came out. My wife was at the door with a stopwatch."], money: ["A restaurant where people pay and leave. It's unusual for that address. We've made a note."], shop: ["You put everybody on WAGES? Mine found out. Thank you so much."] }, { saw: ["kvetchman"], marks: { kind: 1 } }),
    // ── 📏 an inch a night (features/oneinch) ──
    e("inchSold", "oneinch:bought", () => true, 3, "bought old Grubman's house, the one that moves", {
        street: ["Grubman SOLD? Forty years he wouldn't move a CHAIR! He walked past me whistling.", "You live in the house that walks? Does it walk far? Does it come back?"], ima: ["You bought Grubman's house? Is it straight? I put my cup down there once and it was straight. …He says it isn't any more."],
        money: ["The Grubman house. The surveyor measured it three times. He got three houses."], shop: ["Mr. Grubman was in. He bought nails. ALL the nails."], hall: ["That house has moved an inch on our map. We're blaming the map."] }, { saw: ["gold", "kvetchman"] }),
    e("inchLikes", "oneinch:end", x => x.how === "likes", 2, "has a neighbor with a house that moves by itself", {
        street: ["Grubman invited me IN. We sat. We waited. The lamp was in a very good mood.", "He turned everybody's heat on! He says the couch changed, so he can change."], food: ["Grubman ordered cake for his HOUSE. It had been a good week, he said."] }, { saw: ["gold"], marks: { kind: 1 } }),
    e("inchWise", "oneinch:end", x => x.how === "wise", 2, "was moving a man's couch at night, one inch at a time", {
        street: ["Every night? One INCH? I asked him what he's going to do to you. He showed me his thumb and finger. Like this.", "Is your door mat straight? I'm only asking. He was on your street."], ima: ["Who moved my chair? …Lulu. Who moved my CHAIR?"] }, { saw: ["gold"], marks: { wild: 1 } }),
    // ── 🛖 the hole in Lakewood (features/bunker) ──
    e("bunkerBought", "bunker:bought", () => true, 2, "bought a hole in the ground in Lakewood", {
        ima: ["You bought a HOLE? With WHAT, a ladder? Is it damp? Is there a bathroom? ONE? …Which bed is mine."], street: ["You bought one of Mendy's holes! What's coming? He won't tell me either. He just looks at me and nods."],
        money: ["A hole. On the form there's a line for 'property' and a line for 'other.' I put it on both."], food: ["I hear you have a hole. Does it have a kitchen? I'll cater. How do I get the soup down a ladder?"], hall: ["Lower Lakewood isn't on our map. It's UNDER our map. We had a meeting. Nobody wanted to look."],
        shop: ["Somebody told me you live underground now. You look very well for it."] }, { saw: ["gold", "rubin"], marks: { wild: 1 } }),
    e("bunkerMan", "bunker:man", x => x.how === "stays", 2, "let a man in pajamas stay in {her} bunker", {
        ima: ["There's a MAN in your hole? …He makes soup? What kind of soup? …Ask him what he puts in it."], street: ["My uncle Pfeffer went for a can of soup in March. Pajamas. If anybody has seen him. …YOU have? Is he eating?"] }, { saw: ["gold"], marks: { kind: 1 } }),
    e("bunkerOut", "bunker:man", x => x.how === "out", 2, "threw a man in pajamas out of a hole", {
        street: ["A man in pajamas told me about you. He had a light bulb. He showed it to me."], bar: ["Fellow in pajamas was in. Ordered soup. Said it wasn't Tuesday's. Said your name. Not nicely."] }, { saw: ["gold"], marks: { cold: 1 } }),
    e("bunkerFull", "bunker:dug", x => !!x.all, 3, "put a bowling lane under Lakewood", {
        street: ["A bowling lane. UNDERGROUND. My floor went 'boom' and my husband said, that's Lulu, she's got a spare."], shop: ["You have a cinema in a hole and I have a window that doesn't close. No, no. I'm happy for you."], ima: ["Five rooms down there and you can't come up here for supper? The ladder goes both ways, Lulu."] }, { saw: ["gold", "rubin"], marks: { wild: 1 } }),

    e("bunkerList", "bunker:list", x => x.first && x.n > 0, 2, "made a list of who gets saved", {
        street: ["There's a list, and eleven people on it. I'm not on it. My wife is asking me why. MY wife isn't on it either."], shop: ["I saw the list. Everybody saw the list. It's a very small list, isn't it?"], money: ["Eleven beds. That's a supply problem. I'd have charged."], law: ["We got a call about a list. We came, we looked, we weren't on it. Case closed. Coldly."] }, { saw: ["gold", "rubin"], marks: { wild: 1 } }),
    e("bunkerAlone", "bunker:list", x => x.first && !x.n, 3, "got eleven beds and put only {herself} on the list", {
        street: ["Eleven beds and she wrote down ONE name. Hers. I heard it's a very neat list."], ima: ["Eleven beds. One name. I read it twice. I thought maybe it was a PAGE two."] }, { saw: ["gold", "rubin"], marks: { cold: 2 } }),
    e("bunkerCousin", "bunker:cousin", x => x.how === "bath", 2, "put {her} cousin Hershel in the only bathroom", {
        street: ["Your cousin Hershel lives in your BATHTUB? He told me himself. He's very happy. He says the acoustics."], ima: ["Hershel called. From the bath. He says people knock. He's never had so many visitors."] }, { saw: ["gold"], marks: { kind: 1 } }),
    e("bunkerNapkin", "bunker:sold", x => x.how === "on", 1, "honored a napkin", { shop: ["A man bought a bed in your hole on a NAPKIN and you let him in? Do you take napkins here too? No reason."] }, { saw: ["gold"], marks: { kind: 1, trusted: 1 } }),
    // ── 💧 the clinic with a waterfall (features/bunker, step 4) ──
    e("foreverStill", "bunker:still", () => true, 2, "paid to have a face that doesn't move", {
        ima: ["Mrs. Glick asked me if you're angry at her. I said no. She said, then why did she LOOK at me like that? Two days, Lulu."], street: ["I waved at you the other day. You gave me NOTHING. I went home and thought about my life."], shop: ["You were in with the face. I gave you a discount. I thought you were negotiating."],
        money: ["When you came in with that face we approved everything. We were afraid."] }, { saw: ["gold", "rubin"], marks: { wild: 1 }, not: ["foreverish", "evenlonger"] }),
    e("foreverAge", "bunker:birthday", x => x.age === 23, 2, "turned 23. Again", {
        ima: ["Twenty-three. I have a daughter who's twenty-three, and she's OLDER than you were on Sunday."], street: ["Mazel tov on your twenty-three! I've been thirty-nine since the bridge was one lane."], food: ["I heard twenty-three candles, and they lit up AGAIN? Three times? What do they put in there? I want some for the ovens."] }, { saw: ["gold"], marks: { wild: 1 }, not: ["foreverish", "evenlonger"] }),
    e("foreverNo", "bunker:birthday", x => x.age === 18, 2, "paid for a birthday and stayed eighteen", {
        ima: ["You told them the truth, at your own party, with a cake in front of you. That's MY daughter."], street: ["They offered you twenty-three and you said no, eighteen? With witnesses? I'd have taken it."] }, { saw: ["gold"], marks: { kind: 1 }, not: ["foreverish", "evenlonger"] }),
    e("foreverOld", "bunker:birthday", x => x.age === 104, 2, "turned a hundred and four", {
        ima: ["A hundred and four, she tells them. So who am I? The BABY?"], street: ["You're a hundred and four? You carry it beautifully. What do you eat?", "I gave you my seat. Then I thought, wait."], hall: ["We have a letter for people who turn a hundred. You're four years late. Sign here."] }, { saw: ["gold", "rubin"], marks: { wild: 1 }, not: ["foreverish", "evenlonger"] }),
    e("foreverSoup", "bunker:truth", () => true, 3, "got two brothers back together over soup", {
        street: ["The Wasserfall boys crossed the avenue. For each other. NINE years. Over split pea.", "You told him it was SOUP? I've been paying a hundred and forty for that. …Can I still get it in the arm?"], ima: ["Mrs. Wasserfall called me and cried. Then she gave me the recipe. Then she called back and changed it."],
        food: ["People come in now and ask is my soup medical. It is NOT medical. It's better."] }, { saw: ["gold", "rubin"], marks: { kind: 2 }, not: ["foreverish", "evenlonger"] }),
    // ── 🖼️ the art gallery on Broadway (features/gallery) ──
    e("artBought", "gallery:bought", x => x.price >= 2000 && !["ext", "ficus", "bench"].includes(x.id), 2, "bought a painting from that place with the potato", {
        ima: ["{n} coins for a PICTURE? Your cousin draws. She draws for FREE. She draws on the wall, but still.", "You bought art. Fine. It's nice to have something to dust."], street: ["Is it true what you paid for that picture? My husband paints. He paints garages. He'd do you a garage."],
        food: ["You paid {n} for a painting? Here. A napkin. I spilled on it myself. For you, four."], money: ["Art. We have a column for that. It's called \"other.\""], bar: ["Somebody says you bought a picture upside down. No, YOU were fine. The picture."] }, { v: x => ({ n: Math.round(x.price).toLocaleString("en-US") }), not: ["nuGallery"] }),
    e("artExt", "gallery:bought", x => x.id === "ext", 2, "bought a gallery's fire extinguisher as art", {
        ima: ["A fire extinguisher. For three thousand. We have one. It's under the sink. It's ALSO red."], law: ["The gallery on Broadway has no fire extinguisher. They say it's in your living room. With a lamp on it."], street: ["You bought the fire extinguisher?! …I always liked that one."] }, { not: ["nuGallery"] }),
    // ── 🏚️ houses that were falling down (features/wrecks) ──
    e("wreckBought", "wrecks:bought", () => true, 1, "bought a house that's falling down", {
        ima: ["You bought WHICH house? The one that LEANS? …You'll need a sandwich. I'll bring you a sandwich.", "Mrs. Glick says you're on a roof. Tell me you're not on a roof."], street: ["You bought the crooked one? I had five coins on it falling to the left."], money: ["We don't lend on that house. We cross the street when we walk past that house."] }, { v: x => ({ address: x.address }), marks: {} }),
    e("wreckSold", "wrecks:sold", x => x.net > 600 && !x.lie, 2, "fixed a wreck with {her} own hands and sold it to {name}", {
        ima: ["You fixed a HOUSE. With your hands. And in your room there's a lamp that hasn't worked since you were nine."], street: ["I walked past {address} and I didn't recognize it. I thought I was lost. I was lost for an hour. It's beautiful.", "{name} can't stop talking about the house. And that's somebody who never STARTS."], money: ["You made {net} on that house. My brother-in-law flips houses. He flips them the wrong way up."], shop: ["You're the one who fixed {address}? I have a door that sticks. I'm just saying."] }, { v: x => ({ name: x.name, address: x.address, net: Math.round(x.net).toLocaleString("en-US") }), marks: {} }),
    e("wreckBack", "wrecks:back", x => x.how === "denied", 3, "painted over a leak and said \"what leak?\"", {
        ima: ["A person came to my door about a ceiling. MY door. I gave them soup. They put it under the drip."], street: ["\"What leak?\" The whole block says it now. Somebody's car wouldn't start. He looked at it and said, what car?"], law: ["We have your ceiling in the evidence room. We had to put a bucket under it."] }, { v: x => ({ name: x.name }), marks: {} }),
    e("wreckRight", "wrecks:back", x => x.how !== "denied", 2, "came back and made a leaky ceiling right", { street: ["{name} says you came BACK. With a wrench. Nobody comes back. I had a plumber in 1988, I'm still waiting."] }, { v: x => ({ name: x.name }), marks: {} }),
    e("wreckKept", "wrecks:kept", () => true, 2, "kept a house {she} fixed {herself}", { ima: ["It's a real house now. I sat in it. Nothing fell. I was almost disappointed."], street: ["You kept it! Good. After all that hammering I'd feel strange with somebody else in there."] }, { marks: {} }),
    // ── 🧰 what she owns, out to work (features/outwork) ──
    e("outBoat", "outwork:done", x => x.kind === "boat" && x.q > 0.6, 2, "gave somebody a party on {her} ship and steered it {herself}", {
        ima: ["You drove a WEDDING on a boat? A birthday? On a boat, what's the difference. Did you eat?"], street: ["My cousin was on your ship! He says it's the best party he was ever green at.", "The horn! We heard the horn in FLATBUSH. My wife said, that's either Lulu or the end."] }, { marks: {} }),
    e("outSky", "outwork:done", x => x.kind === "sky" && x.q > 0.6, 2, "flew Mr. Bibber, who is afraid of everything", {
        street: ["Mr. Bibber told everybody he FLEW. He's telling the bus driver now. Every bus driver.", "You took Bibber UP? He doesn't go upstairs."], ima: ["Mrs. Bibber called. She wants to know what you did to him. He's CHEERFUL."] }, { marks: {} }),
    e("outFilm", "outwork:done", x => x.kind === "film", 2, "had a film made in {her} house", {
        ima: ["A film? In that house? Did you at least wash the CUP? The whole world will see the cup."], street: ["I saw them carry a lamp out of your place. I waved. I think I'm in it.", "They made a film at yours? Is it the sad one? With the pot? I cried and I haven't SEEN it."] }, { marks: {} }),
    e("outParade", "outwork:done", x => x.kind === "parade" && x.q > 0.4, 2, "drove {her} cars down Avenue K behind a band", {
        street: ["That was YOUR parade? I caught a candy with my hat. I'm keeping the hat like this.", "What was the parade FOR? Nobody knows. I'm not complaining. I had a flag."], law: ["You had a permit for that parade. I checked. I was very disappointed. Then I got candy."], ima: ["I saw you on the avenue. You didn't wave. You waved at EVERYBODY and you didn't wave at me. I was behind the tuba."] }, { marks: {} }),
    // ── 😈 her terrible businesses (features/evil): what the street saw of them ──
    e("evilRaid", "evil:end", x => x.how === "raid", 3, "ran {name} until somebody came with a notebook", {
        street: ["That was YOU? I bought two! I gave one to my mother-in-law! …Is it bad that I'd buy a third?"], ima: ["A lady with a notebook was here. She asked what my daughter does. I said, she's in BUSINESS. She wrote it down.", "You had a shop, and you didn't tell me, and it was a CRIME. The shop I could have told Mrs. Glick about."],
        money: ["We closed your business account. We didn't know you had one. It was under \"Pickle\"."], law: ["There's a photo of your shop in the training book. Chapter one. It's called \"No\"."], bar: ["Word is you had a good thing going. Word is it's gone. First seltzer's on me."] }, { v: x => ({ name: x.name }), marks: {} }),
    e("evilMob", "evil:end", x => x.how === "mob", 3, "had {her} whole shop carried off by {her} own customers", {
        street: ["I've got your counter! It's in my kitchen. It's a very good counter. No hard feelings."], ima: ["Mrs. Glick has a shelf in her hall that says THE CURE. She says it's from you. She says you'll know."], shop: ["They took the DOOR? In thirty years nobody ever wanted my door."], food: ["A lady came in with your cash register under her arm. She paid with it."] }, { v: x => ({ name: x.name }), marks: {} }),
    e("evilSold", "evil:end", x => x.how === "sold", 2, "sold {name} to somebody worse", { street: ["New people have your old shop. They smile more. I miss you."], money: ["You sold in time. That's either a talent or a symptom."] }, { v: x => ({ name: x.name }), marks: {} }),
    e("evilSorry", "evil:end", x => x.how === "sorry", 3, "closed a crooked shop and gave everybody their money back", {
        street: ["You gave it BACK? All of it? My husband framed the coin. He's never been given a coin back.", "I was so angry at you. I had a whole speech. Now I have fourteen coins and no speech."], ima: ["You did a terrible thing, and then you fixed it. The first part I'm not discussing. The second part I told everybody."],
        law: ["You paid them back before we came. We had the car running. We had to go and get ice cream."], shop: ["Word is you're honest now. Since Tuesday. Welcome. It's quieter."], bar: ["Never seen it done. Giving it back. The whole bar went quiet. Somebody clapped."] }, { v: x => ({ name: x.name }), marks: {} }),
    e("evilGoose", "evil:open", x => x.id === "geese", 1, "opened a charity for one goose", { street: ["Shoes for GEESE? I gave ten coins. My own boots have a hole. What's WRONG with me?"], ima: ["A charity! My daughter! …For geese. …Which geese? …ONE goose?"], food: ["Your goose was in here. Barefoot. She paid. She left a tip. Better than your director."] }, { marks: {} }),
    e("evilAunts", "evil:open", x => x.id === "aunts", 1, "got every aunt on the avenue into leggings", { street: ["My aunt called. She's under your aunt now. I don't know what it means, but I bought six pairs."], ima: ["Aunt Fruma is at my door with a box. She says it's YOUR box. She says she's Silver. Lulu. What did you DO?"], shop: ["Every aunt who walks in here tries to sell me something. I'M the shop!"] }, { marks: {} }),
    e("evilCells", "evil:open", x => x.id === "cells", 1, "opened a jail with room service", { street: ["My brother-in-law's in your jail. For a hat. We're very happy. Take your time."], ima: ["Mrs. Glick was locked up for WAITING. She says the pillow was lovely. She wants to know what I pay for mine."], law: ["You've got a jail? WE'VE got a jail. Yours has mints. We're having a meeting about it."] }, { marks: {} }),
    e("evilHedge", "evil:work", x => x.id === "balloons", 1, "sold balloons to both sides of the hedge", { street: ["I saw you on E 8th with two crates. One for each. I said to my wife: that's a genius, or that's a criminal."], ima: ["You're wet. It isn't raining. I'm not asking."] }, { marks: {} }),
    e("evilPotato", "evil:open", x => x.id === "potatoes", 2, "bought every potato in town", { food: ["You want fries? You want FRIES? From WHAT? Look at me. From WHAT?"], ima: ["I went to three stores for a potato. THREE. A man told me my own daughter has them. I made rice. I cried in the rice."], street: ["I've got one potato left from last week. I show it to people. For a coin."], shop: ["Not one potato since Tuesday. A lady bought a picture of a potato off my wall."] }, { marks: {} }),
    e("evilRetreat", "evil:open", x => x.id === "retreat", 1, "opened a retreat that takes minivans", { street: ["My husband came home from your retreat. On FOOT. He's so calm I can't stand it."], ima: ["You teach people to breathe? You were born blue. I taught YOU."], money: ["Eleven minivans changed hands on one block. All signatures very wobbly. All very happy."] }, { marks: {} }),
    // ── 🩺 Dr. Lulu (features/drlulu): faces get about ──
    e("drWow", "drlulu:face", x => x.v === "wow" && !x.kind, 1, "gave {n} a new face, and it's better", { street: ["{n} went by with a new face. I said hello twice. Once for each.", "Is it true you do foreheads? I'm asking for a friend. This friend. ME."], ima: ["You're a DOCTOR? I told Mrs. Glick. She asked of what. I said, she's a DOCTOR, don't be jealous."], food: ["{n} came in with that face and I gave out free bread. I don't know why. It's a face you give bread to."], money: ["{n}'s picture doesn't match {n} any more. We've got a form for that now. Because of YOU."] }, { v: x => ({ n: x.name }), marks: {} }),
    e("drAwful", "drlulu:face", x => x.v === "awful" && !x.kind, 2, "did something to {n}'s face", { street: ["I saw what you did to {n}. I walked into a pole. Out of respect."], ima: ["{n}'s mother called me. She was crying. Then I saw it, and I also cried. A little bit it was laughing."], law: ["We had a report of a stranger in {n}'s kitchen. It was {n}."], shop: ["{n} tried on a hat. The hat didn't want to."] }, { v: x => ({ n: x.name }), marks: {} }),
    e("drGoldie", "drlulu:face", x => x.kind === "famous" && x.q >= 0.8, 3, "made Goldie Glick look exactly like {her}", { street: ["I just told you a secret on the corner! …That was Goldie GLICK? From TELEVISION? Now it's on TELEVISION!"], ima: ["You came for lunch, you said thank you, you washed the plate. I said, that's not my daughter. It was Goldie Glick!"], law: ["We stopped you twice today. One of you was polite. We let that one go."] }, { marks: {} }),
    e("napLove", "bossnap:done", x => x.how !== "caught", 2, "ran {co}'s biggest meeting with a lampshade on", { street: ["I hear {sir} said eleven words and everybody cried. I also hear the lamp had pink shoes."], ima: ["You sat behind a sleeping man for an hour? Did you put a blanket on him?"], money: ["{co} had a very big day. Nobody can tell me what was said. Everybody says it was GENIUS."], food: ["{sir} came in for lunch. He slept through the soup. I agreed to everything."] }, { v: x => ({ co: x.company, sir: x.sir }), marks: { wild: 1 } }),
    e("napCaught", "bossnap:done", x => x.how === "caught", 2, "was found inside {sir}'s sleeves", { street: ["They found you in his JACKET? With him in it?"], ima: ["A lamp. You told them you're a LAMP. I didn't raise a lamp."], law: ["Impersonating a boss isn't in the book. Impersonating a lamp isn't either. We checked. Twice."] }, { v: x => ({ sir: x.sir }), marks: { wild: 1 } }),
    e("evilCouch", "evil:work", x => x.id === "loans", 1, "carried a couch down the street with a man on it", { street: ["I saw you with that couch. He WAVED at me. I waved back. What are the rules?"], ima: ["You were seen lifting furniture. With a person on it. Your BACK, Lulu."] }, { marks: {} }),

    e("bunkerLeaf", "bunker:drill", x => x.how === "told" || x.how === "morning", 3, "kept ten people underground because of a leaf blower", {
        street: ["All night I was on a top bunk between a cop and a bowling man. Because of a LEAF. Best I've slept in years."], ima: ["So it was a leaf. I packed eleven sweaters for a LEAF, Lulu."], food: ["I sat in a hole till morning with my hand in Sheldon's hand. For a leaf. We don't talk about it. He waved at me today."],
        law: ["The report says: 'leaf.' That's the whole report. I was there. I wrote it twice so it looks longer."], shop: ["Mr. Fleisher came in. He said he has a new blower. A bigger one. He's so proud. I didn't say a word."] }, { saw: ["gold", "rubin"], marks: { wild: 1 } }),
    e("bunkerSecret", "bunker:drill", x => x.how === "secret", 3, "knew it was a leaf blower and let them sing till morning", {
        street: ["You KNEW? All night? I told that room things I never told my doctor. …Do it again sometime."], ima: ["You knew, and you let us sit there. Your father SANG, Lulu. Thirty years he hasn't sung. Don't tell him I told you."], bar: ["They say you knew all along. I'd have done the same. I DO the same. It's called a bar."] }, { saw: ["gold", "rubin"], marks: { wild: 1, kind: 1 } }),
    e("bunkerLeft", "bunker:drill", x => x.how === "left", 2, "climbed out of {her} own bunker and left everybody in it", {
        street: ["You went up. In the middle. We sang a song about you. I still know the second verse."], ima: ["You left your mother in a hole with a mayor."] }, { saw: ["gold", "rubin"], marks: { cold: 1 } }),

    // ── 🚪 at her own door (guests.js) ──
    e("guestParty", "guests:tale", x => x.id === "guestParty", 3, "had a surprise party and suspected nothing", {
        street: ["I was at your party! By the window. I was the coat. The coat was me. It was a full house."], ima: ["The whole STREET was in your house. And you had clean towels. I checked. I cried a little into one."],
        food: ["We made the cake for your party. Six people came in to tell me it was a secret. In a line."], law: ["Knish came back from your party with frosting on his badge. He says it's evidence."],
        shop: ["They were in here a week, whispering about balloons. I said, she'll never guess. You never guessed!"] }),
    e("guestClean", "guests:tale", x => x.id === "guestClean", 1, "stayed out of trouble a whole week", {
        law: ["A week without you. We got so much done. It was awful."], ima: ["Officer Knish told me you're CLEAN. I said, she was always clean. It's her driving that's dirty."], street: ["I heard the police came to your house to say NOTHING happened. My husband wants that too."] }),
    e("guestStore", "guests:tale", x => x.id === "guestStore", 1, "filled {her} shelves because {she} said {she} would", {
        street: ["Mrs. Shtark says your store keeps its word. Mrs. Shtark doesn't say that about her own SON."], food: ["I hear your shelves are full. Good for you. Not TOO full. I also sell things."], shop: ["You promised a customer, and then you did it? You're making the rest of us look bad."] }),
    e("guestPlate", "guests:tale", x => x.id === "guestPlate", 1, "brought the neighbor's plate back", {
        street: ["You gave Mrs. Fefferkorn her plate back? CLEAN? She held it up on the stoop. For everyone."], ima: ["Mrs. Fefferkorn called me about a plate. Eleven minutes. I raised you right. That's what she said. I wrote it down."],
        food: ["You're the one who returns plates! I have four trays out in this neighborhood. FOUR. Could you talk to people?"] }, { marks: { kind: 1, trusted: 1 }, saw: ["rubin"] }),
    e("guestNoPlate", "guests:tale", x => x.id === "guestNoPlate", 1, "kept the neighbor's plate", {
        street: ["I'd invite you in for cake, but I hear plates go in and they don't come out."], food: ["For you, a paper plate. It's nothing personal. I heard about the blue flowers."], ima: ["What did you do with that woman's PLATE, Lulu? Her mother is ninety-one."] }, { marks: { crooked: 1 }, saw: ["rubin"] }),
    e("guestPet", "guests:tale", x => x.id === "guestPet", 1, "got Mr. Pressburger to talk to an animal", {
        street: ["Pressburger is SMILING. At a WINDOW. What did you do to him?"], ima: ["Mr. Pressburger likes your pet? He doesn't like ME, and I brought him kugel."] }),
    e("repo", "bank:loan", x => x.phase === "repo", 2, "had {her} car taken back by the bank", {
        street: ["They came for your car with a HOOK. On a Tuesday. In front of everybody. I waved. I didn't know what else to do."],
        ima: ["A truck took your car. The driver said good morning. PAY, Lulu, before he says good night."],
        money: ["The car's with the dealer. It's comfortable. Catch up, and it comes home. We're not animals."], food: ["You WALKED here? Sit. Whoever loses a car gets a chair."] }),
    e("carPaid", "bank:loan", x => x.phase === "paidOff" && /^car/.test(x.id || ""), 2, "paid off {her} car", {
        street: ["You paid off your CAR? I'm fifty-eight and I've never met anybody. Can I touch the hood?"], ima: ["Paid off! The whole car! Down to the little mats! I told Mrs. Glick before you got here."],
        money: ["Paid in full. We rang the little bell. We don't have a bell. Gitty said 'ding'."] }),
    e("guestCrayon", "guests:done", x => x.id === "fayge" && x.i === 0, 1, "let her niece draw on the wall", {
        ima: ["Chani drew you on a WALL? When you were two you drew your father on the car. He drove it like that for a year."] }),

    e("favor", "connect:favor", x => x.st === "over", 1, "{n}", {}, { v: x => ({ n: x.did }), marks: { kind: 1 }, saw: ["rubin"] }),

    // ── 🎡 Coney Island ──
    // ── 🛥️ a yacht that's too big (features/yacht) ──
    e("yachtBuy", "yacht:bought", x => true, 3, "bought a yacht and parked it in front of the ocean", {
        ima: ["A BOAT, Lulu. You can't keep a goldfish and you bought a BOAT. Who's going to dust it?"], money: ["Regarding the yacht. I made a chart. The line goes down. I turned the chart around. It still goes down."], street: ["My cousin in Brighton says there used to be an ocean. Now there's your boat."],
        food: ["You're the yacht! Sit! You want it here, or should I row it out to you?"], bar: ["Captain's in! …That's you. You're the captain. No? There's a DIFFERENT captain?"], shop: ["You have a yacht and you're asking what the socks cost? THAT'S how you have a yacht."] }, { marks: { wild: 1 }, saw: ["gold", "rubin"] }),
    e("yachtHorn", "yacht:horn", x => x.at === "sea", 2, "blew a ship's horn and set off every car alarm in Brooklyn", {
        street: ["Was that YOU? My Buick hasn't stopped since. I drive it like that now."], ima: ["The whole block's alarms went off. I said to Abba, that's Lulu. He said, how do you know? I said, a mother knows."], law: ["Nine hundred calls. Nine hundred. We wrote 'boat' on all of them."], hall: ["There's a form for noise. For THIS they're printing a second page."] }, { marks: { wild: 1 } }),
    e("yachtPier", "yacht:hit", x => x.what === "pier", 2, "drove a yacht into the pier", { food: ["I hear you hit the PIER. How do you hit a pier? It's the only thing out there that doesn't move."], law: ["The pier gave a statement. It said 'crunch'."], bar: ["To the pier. It never saw you coming. Everybody else did."] }),
    e("yachtTow", "yacht:towed", x => x.on, 2, "got a whole yacht towed", { money: ["Four tugs. I didn't know a person could owe four tugs."], street: ["I got my Honda towed once. You got a SHIP towed. I feel better."] }),
    e("yachtDinner", "yacht:dinner", x => x.n === 1, 1, "had the whole family to dinner on a boat", { ima: ["That was very nice, on the boat. I brought home nine containers. There was a kitchen there, did you see? With PEOPLE in it."] }),
    e("yachtLanger", "yacht:langer", x => x.end === "tea", 2, "asked the lonely man with the longer yacht over for kugel", { street: ["That Langer, with the binoculars? He waved at me from a TUB. He was smiling. What did you put in the kugel?"], ima: ["I heard you had the neighbor over. THAT'S what the table is for."] }, { marks: { kind: 2 } }),
    e("yachtBenches", "yacht:petition", x => x.end === "benches", 2, "bought the boardwalk benches taller than {her} boat", { street: ["The benches! I sat down and I couldn't get off. It was the best afternoon of my life."] }, { marks: { generous: 1 } }),
    e("yachtDone", "yacht:sold", x => x.how === "knotkin", 2, "sold {her} yacht, and the ocean came back", { money: ["You sold the yacht. I framed the receipt."], ima: ["You sold it. Good. I didn't sleep one night with that boat. I was listening for the water."] }),
    e("krechtzer", "coneypark:ride", x => x.id === "krechtzer", 2, "rode the Krechtzer and screamed the whole way", {
        street: ["That was YOU on the Krechtzer? I heard you from the boardwalk. My ice cream heard you."],
        ima: ["The Krechtzer?! That thing is older than your Zeidy, and it creaks more. …Was it fun?"],
        food: ["You went on the Krechtzer? Wait ten minutes before you eat. Trust me. We've had incidents."],
        law: ["We got four calls about screaming at Coney. I said, that's not a crime, that's Lulu."] }, { marks: { wild: 1 }, saw: ["yossi"] }),
    e("wheel", "coneypark:ride", x => x.id === "wheel", 1, "went up in the Gantze Wheel", {
        street: ["Somebody waved at the whole borough from the top of the Gantze Wheel. That was you?"], ima: ["From the top of that wheel you can see our roof. Did you see the gutter? Tell your father about the gutter."] }),
    e("skee", "coneypark:game", x => x.id === "skee" && x.place === 1, 1, "won the Great Herring Dash", {
        food: ["The herring champion! Your herring's name was on everybody's lips. Not literally."], bar: ["Won the Herring Dash, I hear. A fish carried you. No shame in it."] }, { marks: { wild: 1 }, saw: ["yanky"] }),
    e("chopper", "chopper:down", x => !x.round && x.how !== "pool" && (x.at === "lakewood" || x.at === "midwood"), 2, "took a helicopter to go to the next town", {
        ima: ["A helicopter. To LAKEWOOD. The bus goes to Lakewood, Lulu. The bus has a seat with your name on it."], travel: ["You took Hoch's helicopter? With Hoch? Were his eyes open? No. Don't tell me."], any: ["You flew to Lakewood? My cousin took the bus the same minute. They met at the pizza shop."] }),
    e("chopperjfk", "chopper:down", x => x.at === "jfk", 2, "took a helicopter to the airport", {
        ima: ["You flew to the AIRPORT. That's where people go TO fly, Lulu. You did it in the wrong order."], travel: ["By helicopter to JFK, and then what, a taxi home? I like it. I'd have sold you a suitcase."], any: ["You flew to the airport? My brother-in-law drove. He's still looking for the parking."] }),
    e("chopperyacht", "chopper:down", x => x.at === "coney", 3, "landed a helicopter on {her} own yacht", {
        ima: ["You flew in a helicopter to a BOAT. Pick one, Lulu. A person picks one."], money: ["A helicopter, on a yacht. I'm not jealous. I'm lying down for a different reason."], any: ["You landed on your own ship? Did it say thank you? For that money it should say thank you."] }),
    e("choppercity", "chopper:down", x => !x.round && x.at === "manhattan", 2, "flew to Manhattan in a helicopter", {
        ima: ["To MANHATTAN. In the air. With all those buildings standing there. You couldn't take the Q like a person?"], money: ["You came in by helicopter? On Gelt Street they saw. One man took his feet off the desk."], any: ["Through a CLOUD? What's it like in there? …Damp? I always thought damp."] }),
    e("goldcar", "gold:plated", () => true, 2, "had {her} car dipped in gold", {
        ima: ["GOLD, Lulu? The car? Your father drives a car with a coat hanger in it."], law: ["The gold one is yours? Good. I wanted to know who I'll be looking for when it's gone."], money: ["Gold holds its value. Gold on a car holds the car back."], any: ["That was YOUR car? I fixed my hair in it at the light."] }),
    e("goldtoilet", "gold:toilet", () => true, 1, "bought a gold toilet", {
        ima: ["Mrs. Glick says there was a truck, and a toilet, and it said good evening to her."] }),
    e("chopperpool", "chopper:down", x => x.how === "pool", 2, "landed a helicopter in a wading pool", {
        ima: ["In a wading pool, Lulu. There was a DUCK in it."], law: ["A helicopter in a wading pool. I looked for the form. There's a form for the duck."], any: ["Was that you, in the pool? With the helicopter? The duck is fine. People were asking."] }),
    e("gull", "coney:gull", x => x.got, 1, "lost {her} lunch to a seagull", {
        street: ["The seagull took it right out of your hand! I have it on video. Slow motion."], food: ["I heard about the seagull. This one I'm wrapping double."], ima: ["A BIRD ate your lunch? Sit down. I made too much anyway."] }),
    // 🧂 📄 (ci/il-sea)
    e("onpaperKeys", "onpaper:keys", () => true, 2, "got the keys to a flat from a contractor, on a weekday", {
        street: ["You got KEYS? From a contractor? Actual keys? Show me. No, show me SLOWLY."], ima: ["My daughter has an apartment in Tel Aviv! On the sixth floor! I told the whole bakery. How many bedrooms? For guests. For me."] }),
    // 🏢 (features/apartments: whoever could buy the cheapest one and has no home of her own hears of it, once)
    e("parkwayArms", "apartments:cheap", () => true, 2, "should look at the building on Ocean Parkway", {
        ima: ["The Parkway Arms, on Ocean Parkway. An elevator! The small apartments start at {n}. I'm not saying move out. I'm saying I looked."], street: ["You still live with your mother? The Parkway Arms has little apartments, from {n}. With an elevator. I'm just saying."],
        any: ["The Parkway Arms on Ocean Parkway has small apartments from {n} coins. Cheapest door in Midwood. My cousin looked at one. He's still looking."] }, { v: x => ({ n: gelt(x.n) }) }),
    e("onpaperGone", "onpaper:gone", () => true, 1, "bought an apartment from a man who never came back", {
        street: ["The contractor went to a meeting? My brother-in-law is ALSO waiting for that meeting."], ima: ["He took his CHAIR? Lulu. When they take the chair, it's over."] }),
    e("deadseaEyes", "deadsea:sting", x => x.ev === "out", 1, "got the Dead Sea in {her} eyes", {
        street: ["You put your FACE in? In THAT sea? My cousin did that. He still squints at soup."], food: ["I heard about your eyes. I'm not putting pepper on this one."], ima: ["The Dead Sea! In your EYES! I told you. I wasn't there, but I told you."] }),
    e("deadseaBoo", "deadsea:mud", x => x.ev === "boo", 2, "stood very still, covered in mud, and scared a tour group", {
        street: ["There's a tour group that won't go near statues any more. That was you?"], ima: ["Mrs. Fruchter's nephew was in Israel. A statue yelled at him. It had your SHOES."] }),
    s("coneySun", "coneySunsets", 1, "stayed for the sunset at Coney", { ima: ["Mrs. Fruchter saw you on the boardwalk at sunset, sitting quietly. She called to ask if you're sick."] }),

    // ── 🎭 the stage, the screen, the mic ──
    s("onStage", "onStage", 2, "was up on the stage at the Schmaltz", {
        food: ["You were on STAGE! My wife cried. At the ticket price, but also at you."], money: ["I saw you at the Schmaltz. Lovely. We don't lend to actors, but lovely."],
        shop: ["I know you from the THEATER! Which one were you? No, wait. The radiator!"], law: ["My captain saw your show. He says you should turn yourself in for the second act."] }, { marks: { wild: 1 }, saw: ["feldman"], not: ["schmaltz"] }),
    s("ownShow", "ownShows", 3, "put on {her} own show on Broadway", {
        street: ["A whole show, with your NAME on it? I told everybody I used to see you buy milk."], money: ["You produced a show? With your own money? …May I ask, is there any left?"],
        hall: ["The one with the show! My sister wants to be in the next one. She can't sing. You should know that first."] }, { marks: { wild: 1, trusted: 1 }, saw: ["rubin", "gold"], not: ["schmaltz"] }),
    e("comedyKill", "comedy:played", x => x.q === "kill" || x.q === "good", 2, "made the whole Potato Cellar laugh", {
        street: ["Say something funny! …No? They told me you were funny."], bar: ["You were at the Cellar with a microphone, and they LAUGHED. In here we only laugh at people."],
        ima: ["You stood up in a basement and told jokes about ME? …Did they laugh? Which one?"], food: ["The comedian! Do the one about the mother. My mother's in the back, she wants to hear it."],
        law: ["So you're funny now. Try one on the sergeant. He hasn't laughed since the budget."] }, { marks: { wild: 1 }, saw: ["schlomo"], not: ["potatoCellar"] }),
    e("comedyDie", "comedy:played", x => x.q === "die", 1, "died on stage at the Potato Cellar", {
        bar: ["Heard about the Cellar. It happens. A man in there once got booed by his own shoes."], ima: ["They didn't laugh? They have no taste. It's a basement! Eat something."], street: ["I was there last night. At the Cellar. …I clapped. I want you to know I clapped."] }, { saw: ["schlomo"], not: ["potatoCellar"] }),
    s("film", "filmParts", 2, "got into a movie at the Dent", {
        street: ["You were in the MOVIE! Behind the man, next to the lamp! I screamed!"], ima: ["I bought eleven tickets. I pointed at the screen. They asked me to stop pointing."],
        food: ["The movie star! For you, the good napkins."], shop: ["I saw you in the picture! In that one you should have worn something of ours."] }, { marks: { trusted: 1 }, saw: ["malka", "moti"], not: ["dent"] }),
    s("busk", "footBuskCheers", 1, "danced for a crowd on the sidewalk", { street: ["You dance on the SIDEWALK. In shoes like that. I respect it."] }),
    e("billboard", "adspend:face", () => true, 2, "was on the big screen in Times Square-ish", {
        street: ["Your FACE! Forty feet high! You could see what you had for breakfast!"], ima: ["They put you on a building, and your hair like that? You couldn't call me first?"],
        money: ["I saw you on the screen by the square. Very large. Is it steady work?"], shop: ["You're the girl from the SCREEN! Stand by the window a minute. Just stand there. It's good for business."] }, { saw: ["yossi", "gold"] }),
    e("ball", "timessq:midnight", () => true, 2, "was under the ball at midnight", { street: ["You were there when the ball came down! I saw the back of your head! I knew it from the hair."] }),

    // ── 🏃 sports, games, silly things ──
    e("lanes", "lanes:over", x => x.total >= 150, 2, "bowled a {n} at the Lanes", {
        street: ["A {n}! At the Lanes! Sheldon has been telling people like it was his."], bar: ["A {n}, they say. Around here nobody breaks 90 and we blame the floor."], ima: ["A {n}? Is that good? Sheldon's mother says it's good."] }, { v: x => ({ n: x.total }), marks: { trusted: 1 }, saw: ["sheldon"], not: ["lanes"] }),
    s("jackpot", "arcadeJackpot", 1, "emptied the ticket machine at the arcade", { street: ["My nephew says you emptied the ticket machine. He's eight. You're his hero. Buy him a slush."] }, { saw: ["yanky"], not: ["arcade"] }),
    s("ringWin", "ringWins", 2, "won a fight at Pincus's Gym", {
        street: ["I heard about the ring. I'm crossing the street now. Out of RESPECT."], ima: ["Boxing. My daughter, boxing. …Did you WIN? Not that it matters. Did you?"],
        bar: ["Heard you won at Pincus's. Big Schlomo wants to shake your hand. Carefully."], law: ["You're the one who won at Pincus's. Good. Keep it in the ring, champ."], food: ["Champ! Extra protein. It's cheese. It's all cheese."] }, { marks: { feared: 1 }, saw: ["pincus", "schlomo"], not: ["ruckusgym"] }),
    s("raceWin", "partyWins", 1, "won a race on the highway", { bar: ["Fast, they tell me. Slow down when you order."], law: ["We hear you won a race. We didn't hear WHERE. Let's keep it that way."] }),
    s("parking", "parkingMaster", 2, "parked like a master", { street: ["YOU'RE the parker! My husband talks about that spot. He dreams about it."], shop: ["They say you can park anything anywhere. Can you come outside with me for one second?"] }, { marks: { trusted: 1 }, saw: ["grossman"] }),
    s("freeThrows", "useitFreeThrows", 1, "shot hoops in the schoolyard", { street: ["I saw you at the hoop! You need to bend the knees. Everybody needs to bend the knees."] }, { saw: ["yanky"] }),
    s("geese", "duckParades", 1, "stopped traffic for some ducks", { street: ["You stopped a whole STREET for ducks. My soup got cold. It was worth it."], law: ["Stopping traffic for ducks. Technically I should. I'm not going to."] }, { marks: { generous: 1 }, saw: ["pincus"] }),

    // ── 🐐 animals ──
    e("adopt", ["petstore:adopt", "pets:adopt"], () => true, 2, "took home a pet called {name}", {
        street: ["You got a pet! {name}! That's a name? That's a NAME."], ima: ["An animal in the house. {name}. Does {name} eat brisket? I'm only asking. It's on the counter."],
        food: ["I heard about {name}. Here. For {name}. Don't you eat it. I know you."] }, { v: x => ({ name: (x.pet && x.pet.name) || x.name || "the little one" }), marks: { generous: 1 }, saw: ["yanky"], not: ["petstore"] }),
    s("showWin", "petShows", 2, "showed a pet at the pet show", { street: ["You were in the pet show! My sister's canary was ROBBED. But mazel tov."] }, { not: ["petShow", "petstore"] }),
    e("goatHome", "animals:home-safe", () => true, 2, "caught the goat that got out and walked it home", {
        street: ["The GOAT lady! It ate my begonias. I'm not angry. Were they good? Did it say?"], food: ["You caught that goat? It ate my specials board! TWO specials!"], hall: ["The goat. There's a file. It's a long file. Part of it is missing. It ate it."],
        ima: ["You walked a GOAT home. Wash your hands. Then wash them again."], law: ["You're the one who brought the goat in. It's more than my partner managed."] }, { marks: {}, saw: ["pincus", "moti"] }),
    s("eggs", "farmPets", 1, "was out at Kugel Acres with the animals", { ima: ["You smell like a farm. Shoes OFF. …Did you bring eggs?"], food: ["You were at the farm? Next time ask what they want for a dozen. My guy is a thief."] }, { marks: { generous: 0 } }),

    // ── 🤝 good deeds ──
    s("helped", "communityHelped", 1, "stopped to help a stranger", {
        street: ["You helped that lady with the flat! She's my cousin! Everybody's my cousin!"], ima: ["A woman I don't know called to thank me for raising you. I cried. Eat."], food: ["You're the one who stops for people. The soda's on me. I mean it. Not the big one."] }, { marks: {}, saw: ["feldman"] }),
    e("snatcher", "heist:snatch", x => x.phase === "caught", 2, "ran down a purse snatcher", {
        street: ["You CAUGHT him! In that skirt! I was going to run also. I was about to."], law: ["That's your second job, catching our snatchers? We could use the overtime back."], ima: ["You CHASED a thief? What if he turned AROUND? …I told everyone. They're very impressed."],
        shop: ["The one who caught the snatcher! In my store you never wait in line."] }, { marks: { trusted: 1 }, saw: ["pomerantz", "grossman"] }),
    e("foil", "heist:robbery", x => x.phase === "foiled", 3, "stopped a robbery", {
        street: ["You stopped a ROBBERY! What was going through your mind? Nothing? That's what I thought."], ima: ["I had the TV on. They said 'a local girl.' I said to the TV: put on a SWEATER."],
        money: ["You're the young lady from the robbery. From the good side of it. Whatever you need, you ask for me."], law: ["Nice work on that robbery. I wrote 'a civilian.' The captain crossed it out and wrote 'Lulu.'"],
        shop: ["You stopped those robbers! With what? With your FACE? Take a candy. Take two."] }, { marks: { trusted: 1 }, saw: ["teller", "pomerantz"] }),
    s("returned", "airportBagsReturned", 1, "gave back a lost suitcase at JFK", { travel: ["You're the one with the suitcase! The man cried. He had a kugel in there."] }, { marks: { trusted: 1 } }),
    e("chessed", "sem:chessed", () => true, 1, "went to sit with Mrs. Ganz", { ima: ["Mrs. Ganz's daughter called me from Jerusalem to say what a daughter I have. I said: which one?"], travel: ["You visit Mrs. Ganz? She tells everyone. She makes you taller every time."] }, { marks: { generous: 1 }, saw: ["ruchie"] }),
    e("seat", "subway:seat", () => true, 1, "gave up {her} seat on the Q", { street: ["You gave up your SEAT. On the Q. At rush hour. I told my children there are still people."] }, { marks: {}, saw: ["feldman"] }),

    // ── 💼 work ──
    e("shift", "earn:shift", x => x.phase === "done", 1, "worked a shift on the avenue", { street: ["I saw you in the apron! It suits you. Everything suits you when you work."], ima: ["Mrs. Glick saw you WORKING. She called me. We were both sitting down, thank God."] }, { marks: { trusted: 0 } }),
    e("hired", "careers:role", x => x.how === "hired" && x.rank > 0, 2, "got a real job", {
        street: ["A real job! With a badge and a chair? My son has neither."], ima: ["A JOB with a TITLE! I'm not crying. I'm calling everybody, and then I'm crying."], food: ["Working girl! What do you want on it? You've got a salary now, live a little."],
        money: ["Employed! Wonderful. That's my favorite word. It goes right on the first line."] }, { marks: { trusted: 1 }, saw: ["ima", "rubin"] }),
    e("promoted", ["careers:role", "corp:promote"], x => x.how === "promoted" || x.rung > 0, 2, "got promoted", {
        street: ["Promoted! Look at you. You're walking like it, too."], ima: ["Promoted. Of course. I said it the day you were born. I said: this one, management."], food: ["The boss is here! Move, everybody, the boss is here. What can I get you, boss?"],
        money: ["I hear there's a new title. Titles come with numbers. I like numbers."], bar: ["Promoted? Then the round's on you. I don't make the rules. I do, actually."] }, { marks: { trusted: 1 }, saw: ["ima"] }),
    e("fired", ["careers:role"], x => x.how === "fired", 2, "got fired", {
        street: ["I heard about the job. Their loss! …What did you DO?"], ima: ["Fired. So? Your uncle was fired from four places, and today he owns one of them. Sit."], bar: ["Fired, huh. This one's half price. You can have the bottom half."],
        food: ["They let you go? Here. On the house you can't afford. Eat."], money: ["I understand there's been a change in your… employment. We'll just leave that box empty for now."] }, { marks: { trusted: -1 }, saw: ["rubin"] }),
    s("grad", "kollegeGraduated", 3, "graduated", {
        street: ["Mazel tov, the graduate! What did you study? Don't explain it. Just mazel tov."], ima: ["The diploma is on the wall. The wall is in the living room. People walk in and it's the first thing."],
        food: ["A graduate! Now you can read the menu to my father-in-law."], hall: ["Congratulations on the degree. You'll still need the form."] }, { marks: { trusted: 1 }, saw: ["ima", "rubin"], not: ["kollege"] }),
    e("madeApp", "appschool:done", x => x.first && x.les === "home", 2, "made an app", {
        street: ["You made an APP? My phone won't even open the flashlight. Make me a flashlight."], ima: ["Mrs. Kern called. She says your button works. She never calls. I'm putting it on the fridge. How do I put it on the fridge?"],
        food: ["I hear you make apps now. Make one that tells people the pie is hot. They never believe me."], money: ["An app. My nephew has an app. He also has a second mortgage. Yours sounds better."], shop: ["You're the one with the app! Does it know where MY home is?"] }, { marks: { trusted: 1 }, saw: ["ima", "rubin"], not: ["appsGreenhouse"] }),
    e("semGrad", "purpose:graduated", () => true, 3, "finished {her} year in Jerusalem", { street: ["A whole YEAR in Jerusalem! Say something in Hebrew. …That's 'falafel.' Good enough."], ima: ["A year away and she comes back thinner. I'm fixing it. Sit."] }, { marks: { trusted: 1 }, saw: ["ima", "ruchie"] }),
    e("byline", "careers:news", () => true, 1, "wrote a story in the Shmooze", { street: ["I read your story in the Shmooze! You spelled my cousin's name wrong. She's thrilled."], hall: ["You write for the Shmooze. I have no comment. That's not a comment."] }, { saw: ["kvetchman"] }),
    e("election", "careers:election", x => x.phase === "shown" && x.won, 3, "won the election", {
        street: ["Madam MAYOR! There's a pothole outside my house. I named it. Its name is your name now."], ima: ["My daughter the MAYOR. The garbage still goes out on Tuesday. Even for the mayor."], food: ["Your Honor! For you, a corner slice. Everybody wants the corner. That's politics."],
        law: ["Madam Mayor. The boys painted the bench. Don't sit on the bench."], bar: ["The mayor drinks here! Somebody hide the thing. YOU know the thing."] }, { marks: { trusted: 1 }, saw: ["ima", "kvetchman", "teitelbaum"], not: ["cityhall"] }),
    e("lostRace", "careers:election", x => x.phase === "shown" && !x.won, 2, "ran for mayor and lost", { street: ["I voted for you. …I MEANT to vote for you. There was a line."], ima: ["They don't deserve you. The other one has a weak chin. Eat."], bar: ["You ran, you lost, you're here. That's every great leader I've ever poured for."] }, { saw: ["kvetchman"] }),

    // ── 🏢 money and big business ──
    e("bell", "ipo:bell", () => true, 3, "rang the bell on Gelt Street", {
        street: ["You rang the BELL! With the confetti! Lend me five dollars. I'll buy a share."], ima: ["You sold pieces of your company to STRANGERS? Which piece? …Did you wear the good shoes?"],
        food: ["A public company! I bought one share. I check it every hour. You're down a penny. What HAPPENED?"], money: ["I watched your bell this morning. I rang the little one here on the desk. It isn't the same."],
        shop: ["The one from the Exchange! I should charge you more. I'm not saying I will. I'm saying I should."] }, { marks: { trusted: 1 }, saw: ["teller", "sal", "kvetchman"] }),
    e("ipoCaught", ["ipo:caught", "finance:caught", "corp:caught"], () => true, 3, "got caught cooking the books", {
        street: ["Is it true about the books? I don't even know what books. I just heard 'the books.'"], ima: ["They said it on the RADIO, Lulu. I turned it off. Then I turned it back on. Sit down."],
        money: ["We'll… need two signatures from you from now on. Both of them yours. In front of me."], law: ["The Commission called. They used a lot of words. You owe somebody a very big apology."],
        food: ["You pay cash today, yes? It's nothing personal. It's a little personal."] }, { marks: {}, saw: ["kvetchman"] }),
    e("chair", "corp:chair", () => true, 3, "took over the big chair", { street: ["You run the whole COMPANY? My nephew works there! He's terrible! Keep him!"], ima: ["The boss of a company. And who made you practice on your brothers and sisters? You're welcome."], money: ["Madam Chair. Would you like the good pen?"] }, { marks: { trusted: 1 }, saw: ["ima", "kvetchman"] }),
    e("shopOpen", "playershops:open", () => true, 3, "opened {her} own shop", {
        street: ["The new store is YOURS? I looked in the window. I liked it. I didn't buy, but I liked it."], ima: ["A store! I'm sending everybody. I told them: don't bargain with my daughter. Bargain a little."], food: ["A neighbor in business! Advice: never let your brother-in-law near the register."],
        money: ["A business owner. Bring me the receipts in a shoebox. Everybody uses a shoebox."] }, { marks: { trusted: 1 }, saw: ["moti", "rubin"], not: ["playershop"] }),
    e("house", "realestate:owner", x => x.to === "lulu", 3, "bought a house", {
        street: ["You BOUGHT it? In this market? What did you pay? Don't tell me. TELL me."], ima: ["Your own house. So far from me. Four blocks! I'm bringing curtains."], food: ["A homeowner! Now you can complain about the taxes with the rest of us."],
        money: ["A property! Congratulations. You are now interesting to us."], hall: ["A homeowner. Welcome. You'll be hearing from us. Every year."] }, { marks: { trusted: 1 }, saw: ["lefkowitz", "gold"] }),
    e("lostHouse", "realestate:owner", x => x.from === "lulu" && x.why === "foreclosed", 3, "lost {her} house to the bank", { street: ["I heard about the house. I'm so sorry. Is the washing machine still in it?"], ima: ["Your bed is made. I never unmade it."], bar: ["Banks. Sit. This one's on the house. Sorry. Bad choice of words."] }, { saw: ["lefkowitz", "teller"], not: ["bank"] }),
    s("route", "routeMachines", 1, "put out a vending machine", { street: ["That machine on the corner is YOURS? It took my dollar. I'm not upset. I'd like to talk about it."], food: ["You put a snack machine on my block. We're still friends. We're friends with a machine between us."] }),
    e("hits", "adspend:result", x => x.kind === "hit", 2, "made an ad everybody is humming", { street: ["That ad of yours is stuck in my HEAD. Get it OUT."], shop: ["Your ad! My husband sings it in the shower. I've had enough. How much for one like that?"] }),
    e("ride", "works:open", () => true, 3, "built something and opened it", { street: ["You BUILT that? I stood on it. I jumped on it. It held. Mazel tov."], ima: ["I went to see what you built. I told the whole line I'm your mother. They let me go first."], hall: ["The thing you built. It has a permit? …I'll pretend I asked."] }, { marks: { trusted: 1 }, saw: ["lefkowitz", "yanky"] }),
    e("idea", "bigidea:end", x => x.st === "stands" && !x.by, 3, "talked the whole town into {her} idea", { street: ["Your idea! I was against it. I'm for it now. Ask me tomorrow."], hall: ["Your… idea. We had to buy a new folder."], bar: ["Half this bar is for your idea and half against. I sell to both. Keep having them."] }, { saw: ["kvetchman", "teitelbaum"] }),
    // ── 💎 the jeweler (features/jewels): what she WEARS people notice there (notice.js); here is what happened to it ──
    e("jewelBought", "jewels:own", x => x.paid >= 600, 2, "bought {name} from the jeweler on Gelt Street", {
        money: ["{n} coins to a jeweler, and you walk in shining. I connected the two. It's what I do here."], law: ["That from Karatnik's? As the police, I say: get it insured. As a person, I say: WOW."],
        art: ["You wear it. I would have hung it. We're both right. I'm more right."] }, { not: ["luluHome", "jewelsShop"], v: (x, c) => ({ n: gelt(x.paid), name: c.piece(x.id) }) }),
    e("jewelStolen", "jewels:stolen", () => true, 2, "had {name} taken right off {her} in the street", {
        street: ["They took it right OFF you? I saw him go. He ran like a man who knows what it costs."], ima: ["In the STREET? Off your own neck? Are you all right? …Was it the nice one?"],
        law: ["About the jewelry. We have a description: a man, running. We have eleven of those. Was it insured?"], gems: ["I heard. I sat down when I heard. He'll try to sell it. They always come to ME. I'll sigh at him till he cries."] }, { v: (x, c) => ({ name: c.piece(x.id) }) }),
    e("jewelLoan", "jewels:loan", () => true, 1, "left {name} with the jeweler for a few days", {
        money: ["You borrowed from the JEWELER? I'm right here. I have a pen. I have a chair."], bar: ["Everybody's got something sitting at Karatnik's. Mine's a tooth."] }, { not: ["jewelsShop"], v: (x, c) => ({ name: c.piece(x.id) }) }),
    e("jewelSold", "jewels:sold", () => true, 1, "sold {name} back to the jeweler", {
        ima: ["You sold it? Do you need money? You'd TELL me if you need money. …Do you need soup?"], art: ["You sold the little stones. Good. Now you have a neck again. A neck is also a line."] }, { not: ["jewelsShop"], v: (x, c) => ({ name: c.piece(x.id) }) }),
    e("jewelCase", "jewels:case", x => x.caught, 3, "got caught with a hand in the jeweler's case", {
        ima: ["Your HAND was in his CASE? He fixed my mother's clasp! I have to send him a cake now. A big one."], shop: ["Hello! Hands where I can… I'm joking. I'm not joking. Hello!"], art: ["You put your hand in another man's glass. Here everything is behind a rope. The rope is watching you."] }, { not: ["jewelsShop"], marks: { bold: 1 }, saw: ["gold"] }),
    e("chopperBought", "chopper:bought", () => true, 3, "bought a helicopter from a man who's afraid of it", {
        ima: ["A HELICOPTER. Where will you put it? You don't put away SOCKS."], money: ["You own a helicopter. It has its own page now. The page flaps."], gems: ["A helicopter. So: nothing that dangles. *sighs* Everything I have dangles."], street: ["That was YOU over my roof? I was on the roof! I waved! I was in a robe!"] }),
    e("chopperGone", "chopper:lost", () => true, 2, "had {her} helicopter carried down the stairs in pieces", {
        street: ["They took your helicopter out by the stairs. I held the door. I have a small piece. Do you want it?"], ima: ["So it's gone. I slept, Lulu. The first night. I'm sorry. I SLEPT."] }),
    e("artGone", "gallery:stolen", () => true, 2, "had the art stolen right off {her} wall", {
        law: ["We looked at your wall. There's a clean square on it. Officer Blum thought the square was the painting."], art: ["Gone? So now there's a square where it was. …Don't paint over it. That's worth more."], ima: ["They took the PICTURE? And left the television? What kind of a thief is that?"] }),
    e("laptop", "computer:buy", x => ["togo", "slice", "zest"].includes(x.id), 1, "carries a computer around in a bag", {
        ima: ["A computer in a BAG. And if it falls? And if YOU fall? Sit when you use it."], food: ["You're that girl with the computer. You can sit here with it. One slice an hour. That's the rent."] }, { not: ["dreidelStore"] }),
    // ── 🥂 the gala about herself (features/gala) ──
    e("galaFight", "gala:done", x => /spat|brawl/.test(x.kind), 3, "gave a gala where {a} and {b} fought in a cake", {
        street: ["Is it true somebody went into the TUBA? My brother-in-law was at that table. He's still in the suit. It's stuck."], ima: ["{a} and {b}. With CAKE. I had two trays of kugel right there and nobody threw one. I don't know how to feel."],
        law: ["A cake is not a weapon. Eleven cakes, we had a meeting."], bar: ["Your gala, they fought over chairs? In here they at least fight over something."], hall: ["For your next evening there's a form. It's for the chairs. They asked for it themselves."], money: ["{n} coins for charity. I saw what the chairs cost. I had to sit on one."] },
        { v: x => ({ a: x.a, b: x.b, n: x.n }), marks: { wild: 2 }, saw: ["gold", "schlomo"] }),
    e("galaQuiet", "gala:done", x => x.kind === "boring", 2, "gave a gala where nothing happened at all", {
        street: ["Twelve of those people in one room and NOBODY fought? How did you seat them? Do you do weddings?"], ima: ["It was so quiet I heard the fish. You did that. I'm very proud. Next time a little noise."], bar: ["Nobody fought? At a gala? What did they charge for?"], hall: ["We'd like to see your seating chart. The Council would like to see it. Both sides."] }, { marks: { trusted: 1 }, saw: ["gold"] }),
    e("galaBrink", "gala:done", x => x.kind === "brink", 2, "made {a} and {b} make up, in a speech", {
        street: ["{a} and {b} had COFFEE. I walked past twice to make sure."], ima: ["You said three words and they stopped fighting. At home I say three hundred."] }, { v: x => ({ a: x.a, b: x.b }), marks: { kind: 2, trusted: 1 }, saw: ["gold", "rubin"] }),
    e("galaLeft", "gala:done", x => x.kind === "left", 2, "walked out of {her} own gala", { ima: ["You LEFT your own party? I stayed till the end. Somebody had to hold the tray."], street: ["I heard you left your own party. That's the best part of a party. Good for you."] }),
    e("galaRaised", "gala:done", x => x.cost >= 100000, 3, "spent {cost} to raise {n} for {cause}", {
        money: ["{cost} out, {n} in. I framed the page. New people here have to look at it."], food: ["{cost} for an evening? Here you could eat until 2140."], bar: ["{n} coins for {cause}. I'd have given fifty just to not hear the speech."] }, { v: x => ({ cost: Number(x.cost).toLocaleString("en-US"), n: x.n, cause: x.cause }) }),
    e("galaCar", "gala:car", x => x.end !== "left", 3, "gave {her} car a birthday party, with 400 people", {
        street: ["Four hundred people. For a CAR. I was one of them. I cried at the candles."], ima: ["Everybody tells me what a beautiful party your car had. Everybody. In the bakery. In the bank."], shop: ["Is that the car? The CAR car? Can I… no. I'll wave. *waves at it*"], law: ["That's the birthday car? Drive carefully. Not you. Her. The car."], bar: ["My cousin was in the band. He says the car was very nice about it."] }, { v: x => ({ name: x.name }), marks: { wild: 2, kind: 1 }, saw: ["gold", "schlomo"] }),
    e("galaCarRan", "gala:car", x => x.end === "runs", 2, "had {her} car run away from its own birthday", { street: ["It went past my window with the ribbon still on. Then the people. Then the cake."], money: ["Two walls. I insured both. One of them twice."] }),
    e("hungryStayed", "hungry:done", x => x.how === "interval", 3, "sat through a dinner where people kept getting excused", {
        street: ["You were at that house? With the GLASS? My cousin went for dinner there. He called to say it's running long. He whispered it."], ima: ["You sat at a table with twelve strangers and nobody asked if you wanted more? I would have asked."], bar: ["A guy in tails came in here once. Ordered soup to go. I don't do soup. He WAITED."],
        law: ["{a}? The door fellow? He sold us one for the station. We've been pushing it since Tuesday."], money: ["They wrote to me too. A white card. I said I'd eaten."] }, { v: x => ({ a: x.a, b: x.b }), marks: { wild: 1 } }),
    e("hungryDessert", "hungry:done", x => x.how === "dessert", 3, "served dessert after nineteen years", {
        street: ["My cousin went to a dinner that ran LONG. He's two sizes bigger and he can't look at a duck. He says you brought out the cake."], ima: ["Everybody was too polite to ask for dessert, and MY Lulu picked up the lid. I told the whole building."], bar: ["Eleven people came in here in bibs and ordered nothing. They just sat there, NOT eating. Beautiful."], law: ["Eleven people came in to complain about one duck. There's no form for a duck. I made one."] }, { marks: { kind: 2 } }),
    e("hungryWon", "hungry:done", x => x.how === "won", 3, "won a dinner while everybody else was still eating", {
        street: ["You WON? And the others? …Still on the potatoes? Why are you looking at your shoes?"], ima: ["You won. Mazel tov. And nobody brought those people a dessert?"], money: ["Last at the table. I respect it. I wouldn't sit next to it."] }),
    e("hungryUp", "hungry:done", x => x.how === "guest" && x.side === "guest", 2, "paid to watch other people's dinner", { street: ["Two thousand five hundred to WATCH soup? Watch mine. I'll do it for ten."], bar: ["You sat on the good side of the glass? How were the olives? …They count them?"], ima: ["You want to look at somebody eating? Sit. Look at your cousin."] }),
    e("hungryTold", "hungry:done", x => x.how === "told", 3, "told everybody about the house with the glass", { law: ["We went in to inspect. They sat us down. The potatoes were very good. I shouldn't tell you that."], ima: ["You saw something and you opened your mouth. THAT you got from me."], street: ["You TOLD? My brother-in-law is an inspector. He's on course nine. He sends regards."] }),
    e("hungryLever", "hungry:done", x => x.how === "hosted", 2, "runs a dinner with a lever", { street: ["*takes one step back* …You're not going to say 'excused', are you?"], bar: ["Whatever you want tonight. On me. Just don't say my name in that voice."] }),
    e("hungryRaided", "hungry:done", x => x.how === "raided", 3, "ran the house nobody leaves hungry, and was pointed at", { law: ["Eleven people pointed at you at the same moment. I've been a cop for thirty years. I got goosebumps."], ima: ["A LEVER, Lulu?"], money: ["The margins were good. The potatoes, I'd have negotiated."] }),
    e("hungryCarried", "hungry:done", x => x.carried && x.evening === 2, 2, "carried a sleeping man across a room full of soufflés", { bar: ["You carried Nochum? The one with three jobs? He sleeps here Tuesdays. At table four. Can you come Tuesdays?"], ima: ["On your BACK? You can't carry one bag from my car!"] }),
    e("hungryKind", "hungry:done", x => x.gave && x.how !== "left", 2, "gave away {her} soup at a table where everybody was hungry", { ima: ["You gave him your SOUP? …Good. Sit. I'm making you soup."], street: ["I heard you gave a sleeping man your soup. I sleep too, you know. I sleep all the time."] }),
    e("hungryPocket", "hungry:done", x => x.planted, 2, "put a silver spoon in somebody else's pocket", { street: ["*checks both pockets* …Sorry. You hear things."], law: ["A spoon isn't a crime. A spoon in a POCKET is a whole form."], bar: ["*counts the spoons* No offense."] }),
    e("hungryTable", "hungry:table", x => (x.how === "stayed" || x.how === "excused") && x.n > 0, 2, "had dinner with {pals} and a spoon", { ima: ["You took your FRIENDS to that house? And you all came back? And you're still friends? …Sit. Bring them."], street: ["You and {pals}, at that dinner? Who had the spoon? …You can tell me. I won't tell them. Who?"], bar: ["I heard it from {pals}. You all went to dinner. Everybody says it like 'dinner'."] }, { v: x => ({ pals: x.with }) }),
    e("hungryTook", "hungry:table", x => x.how === "took" && x.n > 0, 3, "took the whole cake while {pals} left it in the middle", { ima: ["One cake. ONE. And you TOOK it? In front of your friends? I raised a fork."], street: ["*holds the pastry a little further away* I heard about the cake."], bar: ["{pals} told me. The cake. I'd have taken it too. I wouldn't have told anybody."] }, { v: x => ({ pals: x.with }) }),
    e("hungryLeft", "hungry:done", x => x.how === "left", 1, "walked out of a dinner and paid for a coat {she} never had", { ima: ["You left before the soup was finished? And they sold you a COAT?"] }),
    e("party", "highlife:party", () => true, 2, "threw a party everybody is still talking about", { street: ["I heard about the PARTY. I wasn't invited. I'm fine. I'm FINE."], bar: ["That party of yours emptied my bar for a night. Next time hire my bartender. It's me."], law: ["We had nine noise complaints about your party. Two of them were from people AT it."] }, { marks: { wild: 1 }, saw: ["gold"] }),
    e("penthouse", "highlife:penthouse", x => x.on, 3, "moved into a penthouse", { street: ["A PENTHOUSE. Do you still buy milk like a person?"], ima: ["The elevator opens in the APARTMENT? So who do I say hello to in the hall?"] }, { saw: ["lefkowitz"] }),
    e("bigwin", ["casino:jackpot"], x => x.win >= 500, 2, "won {n} at the casino", {
        street: ["{n}! In ONE night! I also have a system. My system is I stay home."], ima: ["You won. Good. Now you stop. That's how winning works: you STOP."], money: ["A deposit that size, in chips. The chips we can't take. We did try."], food: ["The big winner! Today you can afford the olives."] }, { v: x => ({ n: x.win.toLocaleString("en-US") }), saw: ["lenny", "sal"], not: ["casino"] }),
    s("lottoWin", "lottoWins", 1, "won on a scratch ticket", { street: ["You won on a ticket! From WHICH store? What time? Which HAND did you scratch with?"] }),

    // ── 🚓 trouble (only what people saw) ──
    e("booked", "law:booked", () => true, 2, "spent a night in a cell", {
        street: ["You were ARRESTED? What's it like? Is there really only one blanket?"], ima: ["A night in a CELL. Did they feed you? What did they feed you? …Dry? They gave it to you DRY?"], food: ["First meal out? I'll make it a good one. Don't tell me what they gave you in there."],
        money: ["We heard. The bank forgives. The computer doesn't. Give it a week."], shop: ["You can look around. I'll just… stand here. Next to you. While you look."], hall: ["You're back. We kept your place in line. We're a government. The line didn't move."] }, { marks: {}, saw: ["pomerantz"], not: ["police"] }),
    e("escaped", "cop:chase", x => !x.active && x.result === "escaped", 2, "outran the police", {
        street: ["Six cars! I counted! You went past my window like a DRYER on the loose!"], bar: ["I didn't see you, you weren't here, and that isn't your car outside. What'll it be?"], ima: ["The police drove past the house four times looking for a girl who looks like you. I gave them cake."],
        food: ["Eat fast. I say that to everybody today. No reason."] }, { marks: {}, saw: ["yossi", "knish"], not: ["police"] }),
    e("stateline", "feds:cross", x => x.stars >= 2, 2, "drove over the state line with the police behind {her}", {
        street: ["They STOPPED? At a line? I've been stopping at lines my whole life, nobody ever told me about the other side."], bar: ["I hear New Jersey is nice this time of day. For some people. In a hurry."], ima: ["Two states, Lulu. Two. One wasn't enough to be late for supper in?"], law: ["We have a cousin on the other side of that line. We had supper with him. We talked about you."] }, { marks: {}, not: ["police"] }),
    e("jailbreak", "law:release", x => x.how === "escape", 3, "walked out of jail without asking", { street: ["You broke OUT? How? Don't tell me, they'll ask me. Was it a spoon?"], bar: ["The great escape herself. Sit with your back to the wall. That's the good wall."], ima: ["They have your picture up. It's not even a nice picture. I called to complain."] }, { marks: {}, saw: ["knish", "schlomo"], not: ["police"] }),
    e("bust", "heist:job", x => x.phase === "busted", 3, "got caught robbing a bank", { money: ["You may stand. THERE. Behind the plant. And your hands stay on the plant."], ima: ["A BANK, Lulu. We have a savings account there. How do I show my face at the savings account?"], street: ["Is it true about the bank? They say you held the door for a lady on the way out. That's nice, at least."], shop: ["Oh. It's you. Hello. The register is empty. I just remembered. It's empty."] }, { saw: ["teller", "kvetchman"], marks: {} }),
    s("lifted", "shopsLiftedSeen", 1, "left a store without paying", { shop: ["Pockets. I'm not saying anything. I'm just saying: pockets."], food: ["You pay first today. No reason. There's a reason."], ima: ["The man from the store called. I paid him. We are not discussing it. We are going to discuss it."] }, { marks: {}, saw: ["rubin"] }),
    e("fare", "subway:ticket", () => true, 1, "got a ticket for jumping the turnstile", { law: ["The turnstile, huh? The transit boys sent us a drawing. You had good height."], street: ["Three dollars, and you JUMPED. In a skirt! The form was excellent."] }, { saw: ["grossman"], marks: {} }),
    s("shooed", "crimeJaywalkSprees", 1, "crossed the avenue like it was {her} living room", { street: ["You cross like my grandmother. She's ninety-one. She's never been hit. They're AFRAID of her."] }, { marks: {} }),
    s("wreckIt", "carsTowed", 1, "had {her} car towed", { street: ["They towed you? It's a ritual. Now you live here."], food: ["Tuvia got your car? He got mine also. He sends my wife a card every year."], money: ["Towed? I'd ask how much, but I saw your balance move."] }),
    s("disguise", "refugeHid", 1, "hid in somebody's back room", { food: ["You need the back door today, you use the back door. I didn't say that. The oven said it."] }, { marks: {} }),
    s("notary", "cityhallProtests", 1, "marched on City Hall with a sign", { street: ["I saw you with the SIGN! I couldn't read it. I chanted anyway."], hall: ["You were outside yesterday. With the drum. We could hear the drum in the vault."] }, { marks: { wild: 1 }, saw: ["teitelbaum", "kvetchman"] }),
    s("wrecks", "footKnockouts", 1, "got knocked flat in the street", { ima: ["Mrs. Glick says you were lying in the ROAD. Show me your head. Turn. Other way. Fine."], street: ["You went down like a wardrobe! I almost called. Then you got up! Then I clapped."] }, { marks: {} }),
    e("er", "er:admit", () => true, 2, "was in the emergency room", { ima: ["The HOSPITAL called me. Do you know what it does to a mother when the HOSPITAL calls? Soup. Now."], food: ["Out of the hospital already? Soup. It's not a question."], street: ["You were in the hospital! You look good! You look TERRIBLE, but good!"], bar: ["Hospital, I hear. Water for you. It comes in the nice glass."] }, { saw: ["drFeh"], marks: {}, not: ["hospital"] }),

    // ── 🚗 cars ──
    e("newCar", "shops:car", x => x.how === "bought" || x.how === "financed", 2, "bought a new car", { street: ["New CAR! Honk it! Don't honk it, the baby's sleeping. …Honk it a little."], ima: ["A new car. Very nice. Where does the food go? I'm asking where the FOOD goes."], food: ["Is that yours outside? Move it a little. No, leave it. It's good for business."], money: ["A new car. I noticed. We always notice."] }, { marks: {}, saw: ["grossman", "yossi"] }),
    e("evCar", "dealers:ev", x => x.price > 0, 2, "bought a car you plug in like a toaster", { street: ["You bought the ELECTRIC one? So where do you put the gas? Nowhere? I don't like it."], ima: ["You plug it IN? Not in my kitchen. The oven and the car, together? The lights will go."] }, { saw: ["grossman"] }),
    e("haggle", "dealers:haggle", x => x.phase === "deal" && x.sticker > 0 && x.price <= x.sticker * 0.85, 2, "beat Sal Mazel down on a price", { street: ["You got money off SAL? Take me with you. I'll wait in the car. I'll cry if you need."], bar: ["Sal was in here. He says you robbed him. He was smiling. He never smiles."], shop: ["You're the haggler. The tag is the tag. …What were you thinking of offering?"] }, { marks: { feared: 1 }, saw: ["sal"] }),
    e("rescued", "fuel:rescue", x => x.act === "done", 1, "ran out of gas on the highway", { street: ["Out of gas! On the HIGHWAY! It has a needle, darling. The needle is a hint."], ima: ["The Chaverim man says you ran out of gas. AGAIN, he said. He said AGAIN, Lulu."] }),
    s("dentCar", "potholes", 1, "found every pothole on the avenue", { street: ["You drive like you're looking FOR them. The potholes. You find them all."] }),
    s("breakout", "impoundBreakClean", 2, "got {her} car back from the lot the short way", { bar: ["Tuvia's one car short this morning. I didn't ask. You didn't answer. Good talk."] }, { marks: {} }),

    // ── ✈️ away ──
    e("falafelPeace", "ilstreet:peace", () => true, 3, "ended a nineteen-year falafel war", {
        street: ["You're the one who got the falafel brothers TALKING? My sister and I haven't spoken since a kugel. Are you free Sunday?"], ima: ["Ruchie says two men on Yaffo are arguing about parsley and it's because of YOU. I've never been so proud of parsley."],
        food: ["Heard about you and the falafel brothers. Nineteen years! Over SALT! …Is mine too salty? Be honest. Don't be honest."], travel: ["You eat at the brothers' on Yaffo? They SHARE an apron now. My cousin cried in the line."] }),
    e("israel", "abroad:landed", x => x.dir === "back" || x.dir === "home", 2, "just got back from Israel", {
        street: ["You were in ISRAEL! How was the weather? How was the food? How's my cousin? You didn't see him?"], ima: ["You're HOME. You're thin. You're tan. You're thin. Sit. What did Ruchie feed you, air?"],
        food: ["Back from Israel! So now my falafel isn't good enough. Go on. Say it."], shop: ["You just got back! You still have the sand in your shoes. Now it's on my floor. Welcome home."], money: ["Welcome back. Your card was in Jerusalem at two in the morning. We worried."] }, { saw: ["ima"] }),
    // (features/iltrouble: the station on Yaffo — how it ended, never what she did)
    e("ilJudge", "iltrouble:free", x => x.how === "free", 2, "argued with a judge in Jerusalem and won", { ima: ["You WON? Against a judge? In JERUSALEM? …You never win with me. Practice more."], law: ["Judge Pilpel let you go? We send people to her as a WARNING."], bar: ["You out-talked Pilpel. My cousin went in there about a bicycle and came out engaged."] }),
    e("ilCrates", "iltrouble:free", x => x.how === "scrubbed", 1, "scrubbed crates in the shuk in Jerusalem", { ima: ["Ruchie saw you scrubbing crates. In the shuk. With a BRUSH. At home I ask for one plate."], food: ["You did the corners? On a tomato crate? You want a job?"] }),
    e("ilCake", "iltrouble:free", x => x.how === "slipped", 2, "left a police station in the middle of the birthday cake", { ima: ["You left a birthday without saying goodbye. To POLICEMEN. I raised you better. …What kind of cake?"], law: ["We've got a drawing of you. Mizrahi faxed it. You're holding a cake. It's a good likeness of the cake."] }),
    // (features/ilbeach: chairs on a free beach — what everybody on the sand could see)
    e("ilRow", "ilbeach:open", x => (x.chairs | 0) >= 6, 2, "roped off a beach in Tel Aviv", { ima: ["You sold somebody a seat. On a BEACH. In front of the SEA. …How much is Row A?"], food: ["You're Row A! My brother-in-law sat in Row C. He's still talking about the view."], money: ["You charged for sand. I've been in this business thirty years and I never thought of SAND."] }),
    e("ilParty", "ilbeach:party", () => true, 2, "threw a beach birthday for twenty strangers", { ima: ["Tzila sent a picture. You're on a beach with twenty people in hats. WHOSE birthday, Lulu. I know all the birthdays."], law: ["There's an inspector in Tel Aviv who says it was the nicest birthday he ever raided."] }),
    e("dinnerOut", "dinner:done", () => true, 2, "had dinner at What There Is, in Jerusalem", {
        street: ["You ate at What There Is? What was there?", "You ate by Savta Flora! Did Nissim smile? Did he CHARGE you?"], ima: ["Ruchie says you ate OUT. In Jerusalem. By somebody else's grandmother. …Was it good? Don't tell me."],
        food: ["You ate eight salads in one sitting? In my store you can't finish one. I'm not hurt."] }, { saw: ["ima", "ruchie"] }),
    s("manhattan", "manhattanTolls", 1, "went into Manhattan", { street: ["You went into the CITY? On purpose? How much was parking? No. Don't. My heart."], ima: ["Manhattan. Did you hold your bag? In FRONT?"] }),
    e("legend", "subway:legend", () => true, 2, "met the one they tell stories about on the Q", { street: ["You SAW him? On the Q? I've been riding forty years! FORTY!"] }, { saw: ["yossi"] }),
    s("coachTrip", "coachRides", 1, "took the coach to Lakewood", { street: ["You took the Mazel Trails? Did you sit by the window? By the bathroom? I'm sorry."] }),
    s("soldierBench", "soldiersBench", 1, "sat with some soldiers over a cold drink", { ima: ["Ruchie says you bought the soldiers drinks. That's all. I just wanted to say I heard."] }, { marks: { generous: 1 }, saw: ["ruchie"] }),
    s("hotelNight", "hotelNights", 1, "slept at the TKA Hotel", { ima: ["You have a BED. Here. With a blanket I washed. And you pay to sleep near airplanes?"] }, { not: ["hotelLobby"] }),
    s("tours", "tours3d", 1, "gave a tour like a professional", { street: ["You're the tour girl! Is it true, what you said about that building? You made it up? I LOVED it."] }),

    // ── 🏠 around the house ──
    s("cooked", "homeCooked", 1, "cooked a real supper", { ima: ["You COOKED? And nobody called the fire department? I'm so proud I could sit down."], street: ["What were you cooking? I smelled it from my porch. I stood there. For a while."] }),
    e("dayHome", "decor:dinner", x => !!x.first, 1, "sat down to dinner with {her} family", { street: ["Your mother told me: you came home for DINNER. Sat down. Ate. My son eats over the sink."], food: ["Your mother was in. She says you had supper at home last night. She said it to everybody on the line."] }, { saw: ["ima", "rubin"], marks: {} }),
    s("simcha", "purposeSimchas", 1, "danced at the family simcha", { street: ["You danced at the simcha! They had to move a TABLE!"], ima: ["Everybody asked who's the girl who danced. I said, that's mine. I took credit for the feet."] }, { saw: ["gold"], marks: {} }),
    // ── 🛸 the thing that isn't a car (features/roadster) ──
    e("luftBought", "roadster:bought", x => x.how !== "night", 3, "bought something that isn't a car, and it says so on the back", {
        street: ["Is that YOURS? The white one? It looked at me. I said good morning. I don't know why.", "What is it? My husband says a boat. I say a tooth."], ima: ["It says NOT A CAR on the back, Lulu. So what did you BUY? …A BROOM? With what money, a broom?"],
        shop: ["I saw you park. All of you, straight down. Next time warn the melons."], food: ["You came in that? It's humming at my window. Does it want something? I have a knish."], bar: ["Your ride's outside. It's breathing. I put out a bowl of water."],
        money: ["I have here one broom, two hundred and something thousand. I asked my manager what drawer. He went home."], law: ["We had a meeting about it. The meeting was one word. The word was 'what'."], hall: ["We have a drawer for cars, a drawer for boats, and a drawer for you."] }, { marks: { wild: 1 }, saw: ["gold", "kvetchman"] }),
    e("luftFirst", "roadster:land", x => x.top > 3 && x.g !== "bad" && x.g !== "lost", 2, "drove over people. OVER, not over", {
        street: ["You went over my head! With wheels! I saw the bottom. It's a very clean bottom. For a car.", "My son looked up and said, 'Ma, a car.' I said cars don't go there. I apologized to him."], ima: ["Mrs. Glick was hanging laundry. You went by at the height of the laundry. She has a tire mark on a pillowcase."],
        travel: ["You flew? Without a ticket? Without a seat that goes back? …How's the legroom?"], law: ["Somebody called about a flying car. We told him to lie down. Now I should lie down."], food: ["You left my window and you went UP. The line lost its appetite. Then it came back. They're fine."] }, { marks: { wild: 1 }, saw: ["rubin"] }),
    e("luftBad", "roadster:land", x => x.g === "bad", 1, "came down out of the sky and it wasn't gentle", {
        street: ["I heard the bang from the kitchen. My lamp still swings. It's nice, actually."], ima: ["You FELL? In a CAR? How do you fall in a car? A car is already down!"], shop: ["You dropped something on the avenue yesterday. It was you."] }, { marks: { wild: 1 }, saw: ["yanky"] }),
    e("luftRope", "roadster:rope", () => true, 2, "had to be pulled out with a rope, {her} and the flying car", { street: ["Chaverim came with a ROPE. For you. They sang while they pulled. I joined in."], ima: ["They have a rope with your name on it now. A label. They showed me. I said it's very neat writing."] }, { marks: { wild: 1 }, saw: ["yanky"] }),
    e("luftPaper", "roadster:paper", x => x.phase === "caught", 2, "told a policeman {her} car was a {n}", { law: ["We hung your paper in the break room. Next to the raccoon with the badge."], ima: ["You told an officer it's a {n}? Lulu. Your cousin has a {n}. It doesn't have SEATS."], street: ["A {n}! I told it at supper. We had to stop supper."] }, { v: x => ({ n: { boat: "boat", copter: "helicopter", mower: "lawnmower" }[x.kind] || "boat" }), marks: { crooked: 1 }, saw: ["gold"] }),
    e("luftPermit", "roadster:permit", () => true, 2, "waited three days for three stamps, and got them", { hall: ["You're the one with form 88-F. We printed one, in 1994, as a joke. Congratulations."], law: ["You have the PAPER? The real one? …Can I hold it?"], ima: ["Three stamps. My daughter. Your father has been waiting for ONE since the wedding."] }, { marks: { trusted: 1 } }),
    e("luftNight", "roadster:night", x => x.phase === "away", 3, "told a door {she} was an update", {
        street: ["A door called the police. A DOOR. I've had mine for thirty years, it never called anybody."], ima: ["You told a door you're an update? You don't even LIKE updates! You press 'later'! I've seen you!"], law: ["We took a statement from a door. It was very open. The tape is on the wall now."], shop: ["If you take something here, tell ME you're an update. I also want one."], bar: ["To the lady who hummed! …I can hum too. Nobody gives me a car."] }, { marks: { crooked: 2, wild: 1 }, saw: ["gold"] }),
    e("luftBack", "roadster:night", x => x.phase === "back", 2, "had the white thing taken back, on a truck, under a blanket", { street: ["They took it away with a BLANKET on it. Like a parrot. I waved."], ima: ["It's gone? Good. …It used to breathe under my window. I didn't sleep last night. Too quiet."] }, { marks: { wild: 1 }, saw: ["yanky"] }),
    e("luftSold", "roadster:evening", x => x.phase === "sold", 2, "bought it standing up, in front of a hat", { street: ["You outbid the HAT? Nobody outbids the hat. What does it look like, up close, disappointed?"], money: ["You bid against a man with two phones. One of them was me. I'm very sorry. I got carried away."], food: ["They served kugel out of a cart and then you drove at the cart. I'd have made less kugel."] }, { marks: { wild: 1 }, saw: ["gold"] }),
    e("luftField", "roadster:field", x => x.phase === "done" && x.best && x.t < 36, 1, "beat a chicken around Getzel's field", { street: ["Faster than the CHICKEN? I had money on the chicken."], food: ["You were at Getzel's? How's the cow? She used to come here. Long story. Short cow."], ima: ["In a field, with a cow, in the AIR. Did the cow at least have a sweater?"] }, { marks: { wild: 1 } }),
    e("luftToll", "manhattan:toll", x => x.how === "over", 2, "went over the toll", { street: ["You went OVER the booth? What does over cost? They should have a sign."], money: ["Eight coins you saved. In a car for a quarter of a million. I respect that. I'm scared of it, and I respect it."] }, { marks: { crooked: 1, wild: 1 } }),
    // ── 📦 the raid (features/computer/raid.js) ──
    e("raided", "computer:raid", x => x.stage === "taken", 3, "had the Bureau carry {her} computer out of the house", {
        street: ["They took your computer in a CRATE? I saw the crate. I said to my husband, that's a good crate.", "Two agents, one toaster. The whole block is hiding its blenders."], shop: ["I heard they labeled a toaster. I put mine in the closet. Just until it's over."],
        food: ["They came to you at breakfast? With a crate? And your mother gave them SOUP? That's a woman."], bar: ["Quiet week for you, huh. No computer. Read a book. We have one. It's holding up the table."],
        law: ["The Bureau, huh. They labeled our coffee machine once. We never got over it."], money: ["We saw nothing on your account about a computer. Officially. Unofficially: a TOASTER?"] }, { saw: ["ima"], not: ["luluHome"] }),
    e("hands", "hands:moment", x => x.mine && !x.late && x.n > 1, 2, "helped carry something enormous in the street", { street: ["That was YOU in the picture! With the others! I'd have helped. I had a sandwich."], ima: ["I saw you in the Shmooze, LIFTING. With your back. Whose idea was that?"], food: ["You were in the paper with your sleeves up! Sit. People who carry eat first."] }),
    e("raidDoor", "computer:raid", x => x.stage === "door", 2, "shut the door on two agents and a crate", { street: ["You shut the door on them? On their FACE? They stood there with the crate for ten minutes. I brought out chairs."], bar: ["You closed the door on the Bureau. Sit. No, that stool. That's the good stool."] }, { not: ["luluHome"] }),
    s("shabbos", "shabbosMade", 2, "made it home before candle-lighting", { ima: ["You came home on TIME for Shabbos. I looked at the clock. I looked at you. I looked at the clock."] }),
];

/** 💎 Mr. Karatnik and 🖼️ Mr. Nu about what she did in all the OTHER places money goes (their rooms sell; here they're only people who heard). */
const HEARD = {
    gems: {
        yachtBuy: "A yacht. *sighs* Nobody looks at your ears on a yacht. They look at the yacht. So: bigger earrings.",
        yachtPier: "You hit the pier. In a yacht. Were you wearing something of mine? …Don't tell me. Turn your head. The other way.",
        goldcar: "You dipped the CAR in gold. Forty years I work in gold. I never once thought: the car.",
        luftBought: "It's white, it hums, and it cost more than my window. *sighs* And you wear THOSE earrings in it?",
        goldtoilet: "A gold toilet. *a very long sigh* For this my father sent me to school.",
        galaFight: "Your gala, with the cake. One of my earrings was IN that cake. A lady called me from the table.",
        galaCar: "A birthday party for the car. What did it wear? …Next time you come to me FIRST.",
        bigshotFour: "Four men behind you. One is for the necklace. The other three, that's vanity. I sell vanity. I know it when I see it.",
        artBought: "{n} coins for a painting. With no stones in it. I asked twice. With NO stones in it.",
        bunkerBought: "A bunker? Take pearls. Pearls like the damp. They're the only ones of us who do.",
        raided: "The Bureau was in your house? They were here once. They bought a watch. They labeled it.",
        isleOut: "I hear there's an island. And a goat. Does the goat… no. I'm not going to ask what the goat wears.",
    },
    art: {
        yachtBuy: "A ship in front of the ocean, so nobody can see the ocean. THAT is a statement. Who's the artist?",
        goldtoilet: "The gold toilet. Is it a toilet? Is it a question? Don't sit on it. Buy a second one, for sitting.",
        luftBought: "It says NOT A CAR, on a car. I've waited my whole life for somebody to do that. Without a grant.",
        goldcar: "A gold car. It says: I have a car. It says: do I? I'd have parked it indoors, with a rope.",
        galaFight: "A fight in a cake, at your own evening. I'd have shown it for two weeks. Nobody would clean it up.",
        bigshotZero: "You framed a ZERO. *takes off his glasses* Eleven artists in this building and nobody thought of it.",
        bigshotFry: "A whole restaurant, empty, for one french fry. I have a potato. You and I should have met sooner.",
        evilPotato: "You bought every potato in town. Do you know what MINE is worth now? I didn't sleep. From joy.",
        bunkerBought: "A room under the ground. No windows. Nobody may come in. It's the best gallery in New Jersey.",
        raided: "They put your computer in a crate, with a label. That's an installation. They don't know it. I know it.",
        isleOut: "One island, one goat. No visitors. …The restraint.",
    },
};
for (const kind in HEARD) for (const id in HEARD[kind]) { const t = TALES.find(x => x.id === id); if (t) t.say[kind] = [HEARD[kind][id]]; }

// ── the pure rules (no ctx, no page) ──────────────────────────────────────
/** "rode in {her} car" → her / your form, with the tale's own values. */
export function fill(text, v = {}, you = true) {
    const w = you ? { her: "your", she: "you", herself: "yourself" } : { her: "her", she: "she", herself: "herself" };
    let out = String(text).replace(/\{(\w+)\}/g, (m, k) => (k in w ? w[k] : v[k] != null ? String(v[k]) : ""));
    out = out.replace(/\{(her|she|herself)\}/g, (m, k) => w[k]);      // (a {hole}'s own words may say {her} too)
    if (you) out = out.replace(/\b(you) was\b/gi, "$1 were");
    return out;
}
export const byId = id => TALES.find(t => t.id === id) || null;
/** Fresh enough to bring up? rec { id, at } */
export const fresh = (rec, now) => { const t = byId(rec.id); return !!t && now - rec.at < (FRESH[t.big] || 2) * 86400000; };
/** Every line a speaker of `kind` has for a tale, its own first → [{ key, text }] (key = what "said already" remembers). */
export function linesOf(rec, kind) {
    const t = byId(rec.id);
    if (!t) return [];
    const own = (t.say && (t.say[kind] || t.say.any)) || [];
    const how = HOW[kind] || HOW.street;
    const L = own.map((x, i) => ({ key: kind + i, text: fill(x, rec.v) }));
    if (!own.length) { const i = (rec.id.length * 7 + kind.length) % how.length; L.push({ key: kind + "h", text: fill(how[i].replace("{what}", t.what), rec.v) }); }
    return L;
}
/**
 * Which tale does this person bring up? The biggest first, then the newest; one she hasn't heard from this KIND of person
 * yet, not where it happened, and not in the first seconds after it (news needs a moment to travel).
 * recs [{ id, at, v, said: [keys] }] · o { kind, room, now, minAge } → { rec, key, text } | null
 */
export function pickTale(recs, o) {
    const now = o.now, L = [];
    for (const r of recs) {
        const t = byId(r.id);
        if (!t || !fresh(r, now) || now - r.at < (o.minAge || 0) || (o.room && (t.not || []).includes(o.room)) || (o.room && r.room === o.room)) continue;
        if (o.min && t.big < o.min) continue;
        for (const l of linesOf(r, o.kind)) if (!(r.said || []).includes(l.key)) { L.push({ rec: r, key: l.key, text: l.text, big: t.big, own: !l.key.endsWith("h") }); break; }
    }
    L.sort((a, b) => (b.own - a.own) || (b.big - a.big) || (b.rec.at - a.rec.at));
    return L[0] || null;
}
