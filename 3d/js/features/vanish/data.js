// features/vanish/data.js — 🧳 GONE, AND VERY HAPPY: every word, person and place (roadmap 113; the lines: 3d/docs/next/DARK.md). PURE.
// WHAT HOLDS: Lulu couldn't hurt a fly, and never does. No weapon, no threat, no blood, no body: a tipped chair and an open window. Everybody who goes is a grown-up who has
// wanted to go for years. The joke is how bad she is at being frightening, and how small the reason is.
export const ID = "vanish";
export const SWITCH = { on: true };          // `?vanish=0` off for a page
/** Coins and days. ticket: a seat on TKA · home: a mustache and a folding table on Avenue J. */
export const TUNE = { half: 90, rest: 150, ticket: 90, home: 0, first: { mins: 18, day: 1 }, gap: [1, 2], waits: 4 };
/** Where the ones who ask stand (Midwood's local metres; h: which way they face). */
export const CORNERS = [{ x: -91.4, z: -70, h: 1.57, name: "Coney Island Avenue and M, by the wall" }, { x: 12.4, z: 161, h: -1.57, name: "E 15th and K, where the lamp's out" }, { x: -91.4, z: 60, h: 1.57, name: "Coney Island Avenue and L, behind the pole" }];

export const LULU = {
    couch: "I moved ONE couch.",
    yes: ["Okay. OKAY. I'm a professional. What's a professional do?", "Fine. I'll take care of it. …I'll take care of it NICELY."],
    walk: ["I'll just explain it to them. Frighteningly.", "I'm a very scary person. I'm a very scary person. Ooh, a sale."],
    after: ["I'm the most feared person in Midwood. I'd like a snack.", "Nobody was hurt. One chair was a little embarrassed."],
    no: "I don't do that! I do… couches.",
};
export const TEXT = { from: "A number she doesn't know", emoji: "🕶️", color: "#37474F",
    first: "They say you make people disappear. (Mrs. Feldman saw you with a couch.) I have somebody. {p}. I'm the one with the collar. Come alone. Wear something warm.",
    more: ["You did very good work for a friend of mine. She sleeps now. I have somebody too. {p}. Collar.", "I heard about you at the dentist. Everybody was talking, with their mouths open. {p}."],
    gone: "Forget it. We talked it over like adults. It's worse now, but we talked.", late: "I'm still at {p}. I've bought two newspapers. I've READ one." };
export const ASK = {
    label: "💬 SOMEBODY WITH A COLLAR", hint: "Psst. You. With the hair.",
    opts: ["What did they DO?", "How much?", "I'll take care of it", "I don't do that"], pay: "Half now. Half when there's a picture. {h} and {r}. I don't want to know how. I want to know THAT.",
    no: ["That's exactly what somebody would say who does it. …I respect that.", "Pity. You have the face for it. Nobody would ever suspect that face."],
    go: ["{t}. {a}. Don't tell me anything. Send me a card. Don't send me a card."],
};
/** The five. who asks: a (name, look, why) · t: the one who has to go · scare: how they take it · dream · items: what they won't leave without · names: what they could be called · meet: the first time she
 *  sees them over there (first: two lines, then every other time). hold: what the photo makes the client say. */
export const CASES = {
    hum: {
        a: { name: "Zelig Fink", key: "npcMan", emoji: "🧥", color: "#5D4037", colors: { Top: "#5D4037", Bottom: "#212121", Hair: "#3E2723" }, pitch: ["It's my partner. Herschel Pomerantz. We have a mattress store. Twenty-two years.", "I need him… gone. You understand? GONE gone."],
            why: "He HUMS. One song. Twenty-two years. He doesn't know the end, so he starts again." },
        t: { name: "Herschel Pomerantz", key: "npcMan", emoji: "🎵", color: "#8E24AA", colors: { Top: "#8E24AA", Bottom: "#37474F", Hair: "#5D4037" }, x: -172.4, z: 92, h: 1.57, at: "E 8th Street, he's the one humming", hum: "🎵 Hm-hm-hmm… hm-hm… hmm? …Hm-hm-hmm…" },
        glad: ["Is this from Zelig? Oh, thank GOODNESS.", "Twenty-two years I sell mattresses. Do you know how I sleep? On a CHAIR."], dream: "I want to sell corn. By the sea. Outside, where nobody can say it echoes.", place: "tlv-corn",
        items: ["His pillow (he's never slept on it)", "Forty mattress tags, DO NOT REMOVE", "A tuba nobody knew about"], names: ["Ziggy Tropicana", "Hummus Herschel", "Captain Quiet"],
        meet: { first: ["It's {w}! I found out how the song ENDS! A lifeguard knew it!", "It was four more notes. Four! I cried into the corn. People said it's the best corn."], again: ["Listen. Hm-hm-hmm, hm-HMM. That's the end! Twenty-two years, and it goes UP!", "I sleep on the mattress now. On the FLOOR. Don't tell the industry."] },
    },
    minutes: {
        a: { name: "Mrs. Perl Zwiebel", key: "npcWoman", emoji: "🧣", color: "#6A1B4D", colors: { Top: "#6A1B4D", Bottom: "#263238", Hair: "#8D8D93" }, pitch: ["I'm the chairwoman of a building. I won't say which. It's that one.", "The secretary. Zelda Kanner. She has to stop. Permanently. And quietly, it's after nine."],
            why: "She reads the minutes. Of the last meeting. Out loud. All of them. Since 1994. We've never got to this year." },
        t: { name: "Zelda Kanner", key: "npcWoman", emoji: "📋", color: "#00897B", colors: { Top: "#00897B", Bottom: "#37474F", Hair: "#4E342E" }, x: -41, z: 52.4, h: 3.14, at: "Avenue L, with a clipboard", hum: "📋 …and the motion about the mop was tabled. Item nine. The OTHER mop…" },
        glad: ["Mrs. Zwiebel sent you? She… she finally READ one of my notes?", "I HATE the minutes! I've been trying to quit since 1995! It's in the minutes!"], dream: "I want to sell hats. You put it on, you look, you're happy. Nobody seconds it.", place: "tlv-hats",
        items: ["The minutes of 1994 (a souvenir)", "A gavel she isn't allowed to have", "The building's good mop"], names: ["Coco Tzippy", "Madame Chapeau", "Any Other Business"],
        meet: { first: ["Shhh! {w}! Look at me! I haven't written anything down since the airport!", "A man asked me what I did yesterday. I said \"I don't remember.\" It was GLORIOUS."], again: ["Try the pink one. No, don't tell me what you decided. Just WEAR it.", "Yesterday something happened. I couldn't tell you what. Isn't that wonderful?"] },
    },
    ladder: {
        a: { name: "Kalman Drucker", key: "npcMan", emoji: "🪜", color: "#33691E", colors: { Top: "#33691E", Bottom: "#3E2723", Hair: "#9E9E9E" }, pitch: ["Yudel Grossbard. Next door. I want him off the block. Off ALL the blocks.", "You'd do a favor for a man standing on a chair since 2009."],
            why: "He borrowed my ladder. 2009. Every day I ask, every day he says \"tomorrow\". My gutters are a FOREST." },
        t: { name: "Yudel Grossbard", key: "npcMan", emoji: "😅", color: "#EF6C00", colors: { Top: "#EF6C00", Bottom: "#455A64", Hair: "#212121" }, x: -56, z: 152.4, h: 3.14, at: "Avenue K, looking the other way", hum: "😅 Tomorrow! I said tomorrow! …Who's asking?" },
        glad: ["It's about the ladder. I KNEW it's about the ladder. Miss, I LOST the ladder. In 2009. That afternoon.", "You know what it is to cross the street for seventeen years? I have the calves of a DEER."], dream: "I want a place where you say \"tomorrow\" and they say \"sure, tomorrow\", and everybody goes to drink tea.", place: "jlm-tea",
        items: ["A very small ladder (it's not THE ladder)", "Seventeen birthday cards to Kalman, unsent", "His walking shoes"], names: ["Mr. Maybe Thursday", "Rafi Rungs", "Yudi Tomorrow"],
        meet: { first: ["{w}, please! And guess what I found. In a shed. On Agrippas Street. A LADDER. The same ladder!", "I don't know how. Don't ask how. I'm sending it back. Tomorrow."], again: ["Did I send the ladder? Tomorrow. Here that's a DATE.", "Somebody asked to borrow the ladder. I said no. I've never been so proud."] },
    },
    carrot: {
        a: { name: "Faigy Blum", key: "npcWoman", emoji: "💐", color: "#AD1457", colors: { Top: "#AD1457", Bottom: "#4E342E", Hair: "#6D4C41" }, pitch: ["I make weddings. Beautiful ones. And there's a caterer. Shprintza Glick.", "I want her out of this business. Out of this STATE. I'd carry her bags."],
            why: "She puts a carrot on everything. On the fish, fine. On the CAKE. On a BRIDE, once. Standing up." },
        t: { name: "Shprintza Glick", key: "npcWoman", emoji: "🥕", color: "#F57C00", colors: { Top: "#F57C00", Bottom: "#33691E", Hair: "#3E2723" }, x: 22, z: 137.6, h: 0, at: "Avenue K, holding a tray", hum: "🥕 It needs something. …It needs a carrot." },
        glad: ["Faigy wants me GONE? Finally! Somebody in this industry says something to my FACE! Through a stranger!", "It's not even me with the carrots! My mother did it. I'm frightened to stop. She might be watching."], dream: "I want to sell flowers. Flowers! It's a carrot that worked out.", place: "jlm-flowers",
        items: ["One carrot (a small one)", "The big ladle", "Three hundred little paper umbrellas"], names: ["Lily Definitely", "Rosa Nocarrot", "Madame Petunia"],
        meet: { first: ["{w}! Smell! That's a ROSE! Nobody's allergic, nobody's on a diet, nobody's uncle sent it back!", "I put one carrot in the window. For my mother. It sold in a MINUTE."], again: ["Every Friday there's a line around the corner, and not one of them says \"is there a kugel?\"", "Here. A flower. It goes with everything. …That's what my mother said about… never mind."] },
    },
    endings: {
        a: { name: "Dr. Moe Lichtig", key: "npcMan", emoji: "🦷", color: "#0277BD", colors: { Top: "#0277BD", Bottom: "#263238", Hair: "#616161" }, pitch: ["I'm a dentist. I'm a patient man. My receptionist, Nachum Tov, I need him to vanish.", "I'd do it myself, but I'd have to wait for an opening. …That was a joke. I'm very tired."],
            why: "He tells you the END. Of every book. Every movie. I've been on page one of the same novel since Passover." },
        t: { name: "Nachum Tov", key: "npcMan", emoji: "📚", color: "#5E35B1", colors: { Top: "#5E35B1", Bottom: "#5D4037", Hair: "#BF6A2E" }, x: -56, z: 237.6, h: 0, at: "Avenue J, reading somebody else's newspaper", hum: "📚 It was the cousin. Don't bother. It's always the cousin." },
        glad: ["Wait, don't tell me! You were sent by… the dentist! …I'm sorry. I can't HELP it.", "I read the last page first. Since I was a boy. I've never been surprised. Do you know how SAD that is?"], dream: "I want a job where I don't know how the day ends. Oranges! Who knows what's in an orange?", place: "tlv-juice",
        items: ["A mystery with the last page torn out", "A toothbrush (forty toothbrushes)", "The waiting room's one good magazine"], names: ["Mr. Surprise", "Nate O'Range", "Yoni Whoknows"],
        meet: { first: ["{w}! Listen! I'm reading a book from the BEGINNING! Page thirty! There's a MAN in it!", "Don't tell me what happens! I sit here and squeeze and I WONDER! I've never wondered!"], again: ["Page sixty. The man has a brother. I had to go lie down.", "Some of the oranges are bitter. You can't tell from outside! It's the best job in the WORLD!"] },
    },
};
export const ORDER = ["hum", "minutes", "ladder", "carrot", "endings"];
/** She tries to be frightening. Three tries, held and let go: early · on the mark · too long. */
export const SCARE = {
    label: t => `😠 FRIGHTEN ${t}`, prompt: ["Hold: look frightening", "Let go: say it"], start: ["Excuse me. I'm here to… *deep breath*", "Okay. This time with the eyebrows."],
    say: { early: ["You better— hic.", "I'm very… I'm VERY… what's the word?", "Boo? …Boo."], good: ["SOMEBODY WANTS YOU GONE. …Is that a new coat? It's NICE.", "You have ONE DAY! …Two. When's good for you?", "I make people DISAPPEAR! …Sorry. That was loud. Are you okay?"], long: ["GRRRR— *sneeze* …Excuse me.", "I'M A VERY DANGEROUS— ow. My neck.", "You'd better LEAVE or I'll— …I forgot. I had it. It was very good."] },
    back: { early: ["Do you need a glass of water?", "Take your time, sweetheart."], good: ["…That was almost frightening. Do the eyebrows again.", "Ooh. I got a chill. Here. In the elbow."], long: ["Bless you.", "Are you selling something? I'll take two."] },
    tell: "Fine. FINE. Somebody paid me. You're supposed to be GONE.",
};
/** After the relief. */
export const PLAN = { ask: "So how do we do this? I've never been gone before.", lulu: "I need a PICTURE. So it looks like something happened to you.", go: "Come up. Second floor. Don't mind the chair, I'll mind it.", label: "🚪 GO UP", ready: "Everything's packed. I've been packed since {y}.", years: ["1998", "Tuesday", "the bar mitzvah"] };

/** The room. good: what makes a picture · bad: what gives it away. */
export const ROOM = { name: "An apartment on the second floor", short: "the apartment", title: "🧳 Second floor, in the back", tagline: "nothing happened here yet",
    good: { chair: ["TIP THE CHAIR", "PICK THE CHAIR UP"], window: ["OPEN THE WINDOW", "CLOSE THE WINDOW"], plate: ["DROP THE KUGEL", "PICK UP THE KUGEL"], shoe: ["LEAVE ONE SHOE", "TAKE THE SHOE BACK"], frame: ["CROOKED, A LITTLE", "STRAIGHTEN IT"], lamp: ["LAY THE LAMP DOWN", "STAND THE LAMP UP"] },
    bad: { suitcase: ["HIDE THE SUITCASE", "BRING THE SUITCASE BACK"], poster: ["TAKE THE POSTER DOWN", "PUT THE POSTER BACK"], note: ["TAKE THE NOTE", "PUT THE NOTE BACK"] },
    saw: { chair: ["Sorry, chair.", "That chair was my AUNT's. …Good. Tip it."], window: ["Ooh, drafty. Very mysterious.", "The curtain! That's what does it. A curtain that KNOWS something."], plate: ["Not the KUGEL!", "Nobody leaves kugel. That's how they'll know."], shoe: ["ONE shoe. Nobody goes anywhere with one shoe.", "Chilling. It's a loafer, but chilling."], frame: ["Two degrees. That's a STRUGGLE.", "Now I want to fix it. That's art."], lamp: ["Gently. It's a rental.", "A lamp on the floor. I've got goosebumps and it's my lamp."],
        suitcase: ["Right. If I'm gone, where am I going with a suitcase.", "Behind the couch. Nobody looks behind a couch."], poster: ["But it's such a nice beach.", "All right, all right. It was motivational."], note: ["I only wanted people should know.", "It said \"Back never.\" I thought it was clear."] },
    much: "That's a lot of… everything. It looks like I'm MOVING.", cam: "LOOK THROUGH THE CAMERA", hint: "Fix the room so it looks like something happened. Then the camera.", vf: ["Take the picture"], peek: ["Did you take it?", "Now?", "Is it over?", "Should I scream? I can scream.", "How do I look? …Right. Right."], hide: "I'll stand behind the screen. I won't look. I'll look a LITTLE.",
    note: ["GONE TO", "ISRAEL.", "BACK NEVER."], poster: "SUN! SEA! NOBODY YOU KNOW!",
    after: { great: ["Oh. Oh, that's terrible. I'm so SORRY for me.", "I miss me already."], good: ["That's good! I'd worry. I'd bring somebody a cake."], so: ["It's a picture of a room. Something happened in it. Maybe a nap."], bad: ["Miss. I'm IN it. I'm waving.", "That's not a mystery. That's a REAL ESTATE listing."] },
    seen: { him: "And I'm in it. In the back. Smiling.", suitcase: "You can see the suitcase.", poster: "You can see the beach poster.", note: "You can READ the note.", much: "It's a bit much. It looks like I own a circus.", empty: "But what HAPPENED? It's just a room." }, keep: ["That's the one", "One more"],
    pack: "The suitcase shuts if I take ONE more thing.", fits: "It shuts! Sit on it. …It shuts.", rename: "And I need a new name. Something nobody would ever think of.", named: ["{w}. {w}! I feel taller.", "\"{w}, your table's ready.\" Yes. YES."],
    where: "Where do you send me?", places: { dream: "{p}: what they always wanted · {c} 💰", other: "{p} · {c} 💰", home: "Avenue J, with a mustache · free" }, sent: { dream: ["You REMEMBERED. Nobody remembers what I say.", "I'm going to CRY. In a mustache."], other: "It's not what I dreamed. But I'll dream it over there.", home: "Avenue J. That's… four blocks. With a MUSTACHE. …You're sure?" }, poor: "Tickets cost money, sweetheart. Everything costs money. Even being gone.",
    bye: "If anybody asks: you never saw me. If nobody asks… tell somebody to ask." };
/** Back at the corner, with the picture. */
export const SHOW = { label: "📷 SHOW THE PICTURE", wait: "Do you have it? Don't say it. Show it.", look: ["Let me see. Hold it STILL. …", "Don't tell me. Don't tell me. …Hm."],
    /* (only what's really in her picture) */ sees: { plate: "…The kugel. {n} left the KUGEL. …I didn't think it would look like that.", shoe: "One shoe. …I feel terrible. I feel WONDERFUL. I feel terrible.", window: "The window. That curtain. …It's as if the curtain MISSES {n}.", lamp: "The LAMP is lying down. {n} loved that lamp. …I think. We never discussed lamps.", chair: "The chair. Somebody should pick up that chair. …Not me. I'm not going in there.", frame: "That picture's crooked. {n} would NEVER. …Oh, this is serious." },
    good: ["That's {n}'s apartment, all right. Something went on there. Good. GOOD.", "Mm. Mm-hm. Say no more. Please, say no more."],
    so: "This is a photograph of a CARPET, miss.", seen: { him: "Is that a HEAD? Behind the screen? It's SMILING.", suitcase: "Why is there a suitcase? Who gets vanished with LUGGAGE?", poster: "There's a poster. With a BEACH.", note: "\"Gone to Israel. Back never.\" …It's SIGNED.", much: "What happened there, a tornado? For ONE person?", empty: "Nothing's happened! It's cleaner than MY house!" },
    argue: ["That's… an artistic choice", "It's an old picture. From BEFORE", "Fine. Half"], won: ["…Art. My nephew does art. Fine. Take it.", "Before. After. All right. I'm too tired to be cheated properly."], lost: ["I wasn't born yesterday, and neither was that picture. Half."], bad: "For this I give you what I'd give a photographer. Nothing. Keep the first half. Buy a CAMERA.",
    pay: ["Here. We never met. If we meet, we never met.", "Here. The rest. I'm going to go sit in the quiet."] };
/** 💬 the chip under the hearts. */
export const LINE = { find: "🧳 {t} · {a}", scene: "🧳 {t} is waiting upstairs", show: "📷 Show {c} the picture" };

/** 📮 What comes after. trip: the client books a vacation where the vanished one is · seen: he saw them, with a mustache, on Avenue J · card: too many of them in one town, somebody wrote home.
 *  {a} the client · {n} the one who went, first name · {t} whole · {p} the town · {o} another town */
export const AFTER = {
    text: { trip: "I've been so relaxed since. I'm taking a vacation! First one in my life. {p}! Leaving in a few days. Is it nice there? You know anybody there?", seen: "Miss. I just bought an umbrella on Avenue J. From a mustache. The mustache KNEW my name. Come to the corner. Now.", card: "I got a postcard. From {n}. \"Having a wonderful time, tell nobody.\" It's SIGNED. It has a HEART. Come to the corner." },
    open: { trip: "Look! A ticket to {p}! I'm going to lie on my back and think about nobody!", seen: "I know that VOICE for twenty years, miss. The mustache was coming OFF.", card: "\"Having a wonderful time.\" So let me ask you. Do vanished people have… stamps?" },
    label: { trip: "🧳 A VACATION?!", seen: "☂️ ABOUT THE UMBRELLA", card: "📮 ABOUT THE POSTCARD" }, ask: "Well? Say something.",
    opts: { truth: "Tell the truth", trip: "{p}? Terrible. Go to {o}!", seen: "That's… a cousin", card: "It's a very OLD card", back: "Here's your money back · {c} 💰" },
    truth: ["…So {n} is FINE?", "All this time I thought I was a terrible person. I couldn't even ENJOY it. …Is it warm there?", "Call. Call! Before I change my mind. No. YOU hold the phone."],
    call: { hum: ["{a}? …It's Herschel. I found out how the song ends.", "…How does it end? No, sing it. SING it, you lunatic. …Oh. Oh, that's NICE."], minutes: ["Mrs. Zwiebel? I'm not reading you anything. I just called to say hello.", "Zelda? The building's so QUIET. Nobody knows what happened last month. We had the same meeting TWICE."], ladder: ["Kalman? It's Yudel. I found your ladder. …I'll send it tomorrow.", "Tomorrow! Seventeen years and he says TOMORROW! …Keep the ladder. Did you EAT today?"], carrot: ["Faigy, it's Shprintza. I sell flowers now. No carrots.", "None? …I made a wedding Sunday. It was beautiful. It needed a carrot. I CRIED."], endings: ["Doctor? It's Nachum. I'm on page ninety. Don't tell me anything!", "Nachum. I finished mine. It WAS the cousin. …It was wonderful not knowing. For one whole page."] },
    peace: ["So I paid for {n}'s vacation. Fine. FINE. Give me back {c} for the shock, and we're even.", "They're speaking. Two people who weren't speaking. Who's going to believe me? I'm the FRIGHTENING one."],
    fooled: ["Really? {o}? …You're a very good girl. Everybody says you're a criminal, and I say: she's a travel agent.", "A cousin! Same voice. Same mustache. Genes are a terrible thing.", "Old. OLD. From before. Of course. The mail in this country."], caught: ["No. NO. I can hear you thinking, miss. Half my money. Here, in the hand.", "Do I look like I came down in the last rain? HALF."], poor: "With what? You have nothing. I'll take what there is.",
    refund: "I don't want to know. I want to not know, PROPERLY. …Thank you. You're an honest criminal.",
    late: { trip: "I'm on the beach. I bought something from a cart. From WHOM, do you think? We both screamed. I want my money back. (The view is lovely.)", seen: "I went back for a second umbrella. We TALKED. {n} told me everything. I want my money back. AND for the umbrellas.", card: "A second card came. With a PHOTOGRAPH. Everybody's in it. I want my money back. And a stamp." },
    /* (said by people after "They say") */ clue: { trip: "somebody came back from vacation screaming, with a tan", seen: "an umbrella man on Avenue J has a mustache that comes off", card: "vanished people send postcards. With hearts" }, sloppy: { him: "there's a picture going round of a room with somebody smiling in it", suitcase: "somebody disappeared with luggage", poster: "somebody disappeared from under a beach poster", note: "somebody disappeared and signed for it", much: "an apartment was wrecked very, very neatly", empty: "somebody disappeared and left the place cleaner" }, her: ["I'm going to need a bigger mustache.", "It was a good business. It was a nice, quiet, terrible business."],
    warn: ["{a}?! Coming HERE?! With a SUITCASE?! What do I do? I only have ONE mustache!", ["Move to {o}, tonight", "Stay. Say hello to him"], "{o}! I'll be on the last bus. Tell the corner I loved it. I mean the CART.", "Say HELLO? …You know what? Maybe I will. I have nothing to hide. I have EVERYTHING to hide. I'll wave."],
    town: { telaviv: "Tel Aviv", jerusalem: "Jerusalem", midwood: "Avenue J" }, line: "🧳 {a} wants a word. {p}",
};

/** 👯 One makes the room, the other takes the picture. {f} the friend · {a} the client / the street */
export const PAIR = { title: "Make somebody disappear", blurb: "One messes up the room, the other takes the picture. Half of the second half is yours.", why: "Nobody's waiting to disappear right now.", ask: "Just you? Or did you bring a photographer?", opts: ["Just me", "A friend takes the picture"], asked: "I asked. Whoever says yes gets the camera.",
    hers: "📷 {f} takes the picture. You make the mess.", theirs: "📷 You take the picture. {f} makes the mess.", up: "🚪 GO UP TO {f}", line: "📷 {f} needs a photographer: {a}", lineWait: "📷 {f} is showing your picture to the client", sentIt: ["Got it! …Did I get it? Show them.", "That's the one. I felt it in my ELBOW."], took: "{f} took this.", done: "📷 They took your picture. Now the client has to believe it.", left: "📷 That's it for the picture. The camera stays.", paid: "📷 {a} paid. Half of it is yours: your picture did it." };
