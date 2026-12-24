// features/wrecks/people.js — 🗣️ everybody who has something to say about a wreck, and every word of it. PURE (Node reads it too).
// A BUYER: { name, emoji, color, look (npcMan / npcWoman), colors, likes { fact: weight }, hates, fine { a way of doing a job that suits them: 0…1 },
//   pop: [what they say at the door while she works: a clue each], tour: { fact: line }, sum: [offer lines: low taste, middling, high],
//   deal: { ask, a: [[her answer, "good" | "plain" | "bad", theirs] …] }, door: what they say when she comes by later, back: they came about the ceiling }

export const BUYERS = {
    doors: { name: "The Tirnauers", one: "Mr. Tirnauer", emoji: "🚪", color: "#6D4C41", key: "npcMan", colors: { Top: "#6D4C41", Bottom: "#3E2723", Hair: "#9E9E9E" },
        mate: { key: "npcWoman", colors: { Top: "#8D6E63", Bottom: "#3E2723", Hair: "#5D4037" } },
        likes: { doors: 1, walls: 1.2, "k:door": 0.8 }, hates: { open: 1.3 }, fine: { walls: 1 },
        pop: ["Is it for sale? How many doors does it have? …Three. We had hoped for more. My wife is in the car, counting.", "People say, open it up, let in the light. What do you open, if there's no door? Leave the walls."],
        tour: { doors: "Another one! Chana, come see. It doesn't go anywhere. It's PERFECT.", walls: "A wall with a doorway in it. That's two for one.", open: "Where's the wall? Where do you KNOCK?", "k:door": "This door isn't from here. Neither are we. We'll take care of it." },
        sum: ["It's a nice house. We walked through it without touching a single handle.", "There are some doors. We'll be thinking about the ones there aren't.", "We went in and out of the bedroom for ten minutes. We've never been so happy."],
        deal: { ask: "We like it. But a house like this, you could just… walk in.", a: [["You can close it behind you", "good", "Close it behind us. …Did you hear that, Chana? She UNDERSTANDS."], ["That's the price", "plain", "A closed door. We respect that."], ["I could take the doors off", "bad", "Take them… Chana, don't listen. Don't listen!"]] },
        door: "Knock again! No, really, knock again. We take turns answering.", back: "Something is coming through the ceiling. Without knocking." },
    ghost: { name: "Mr. Gravitz", emoji: "🕯️", color: "#4A148C", key: "npcMan", colors: { Top: "#212121", Bottom: "#212121", Hair: "#ECEFF1" },
        likes: { dark: 1, flicker: 1.4, "k:portrait": 1, rawwood: 0.7 }, hates: { soft: 0.5, steady: 0.3 }, fine: { flicker: 1, rawwood: 1, paper: 0.8, pigeon: 0.7 },
        pop: ["Tell me the truth. Has anybody ever… stayed? After? I'm looking for a house with somebody in it.", "The light does that by itself? Don't fix it. PROMISE me you won't fix it. And something dark on the walls."],
        tour: { flicker: "It went out. It came back. It KNOWS I'm here.", dark: "I can't see a thing in here. Finally.", soft: "A person could sit down in this and feel fine. That's not what I came for.", "k:portrait": "He blinked. …Don't tell me he didn't blink.", rawwood: "Do that again. That creak. Slower.", steady: "The light works. Every time? …Every time. I see." },
        sum: ["It's very cheerful. I'm sorry. I felt nothing.", "There's a draft in the hall that I could learn to be afraid of.", "Something breathed behind me in there. It was me. But I didn't KNOW it was me."],
        deal: { ask: "Before I pay. Did anybody ever die here?", a: [["Nobody ever wanted to leave", "good", "Nobody ever wanted to… Take it. Take the money. Don't say anything else."], ["Not that I heard", "plain", "\"Not that you heard.\" Well. That leaves room."], ["It's completely normal", "bad", "Normal. I LIVE somewhere normal."]] },
        door: "Three knocks last night. I got up. Nobody! It's been the best month of my life.", back: "There's a drip at midnight. I thought: at last. It's a PIPE. You sold me a PIPE." },
    cry: { name: "Mrs. Weintraub", emoji: "🤧", color: "#EC407A", key: "npcWoman", colors: { Top: "#F48FB1", Bottom: "#6A1B9A", Hair: "#5D4037" },
        likes: { soft: 1, shag: 1, dry: 0.5 }, hates: { dark: 0.5, plain: 0.4 }, fine: { shag: 1, layers: 0.6 },
        pop: ["I'm only looking. *sniff* My mother had a carpet like that. You're not throwing it OUT?", "Something yellow. Something with a cushion. I don't ask for much. *sniff* I never ask for much. That's what everybody says about me."],
        tour: { soft: "It's so… *sniff*… it's so COMFORTABLE.", shag: "The CARPET! You KEPT it! *she lies down on it for a moment*", dark: "It's like the inside of a hat in here. *sniff*", plain: "There's nothing in it. It's like my refrigerator. *sniff*", dry: "It doesn't drip. My last house dripped. I dripped with it." },
        sum: ["*sniff* It's a lovely house for somebody who doesn't feel things.", "*sniff* I could cry here. Not every day.", "*crying* I'm not even bargaining yet. This is just how I AM."],
        deal: { ask: "*crying* I have… I only have… it's SO much… and my knee…", a: [["Cry back, louder", "good", "…Are you all right? …Sweetheart! Take it! Take the money! Do you have somebody at HOME?"], ["Hand her a tissue. Say the price again", "plain", "*honk* …It was worth a try. It works on the butcher."], ["Fine! I'll take some off!", "bad", "*stops at once* Thank you, dear. Where do I sign?"]] },
        door: "Come in, come in, I'm crying, it's nothing, it's the onions, it's the PRICE of onions.", back: "*crying* This time it isn't me. It's the CEILING." },
    quiet: { name: "Mr. Shtiller", emoji: "🤫", color: "#546E7A", key: "npcMan", colors: { Top: "#90A4AE", Bottom: "#455A64", Hair: "#616161" },
        likes: { quiet: 1, shag: 0.9, layers: 0.8, walls: 0.7, dry: 0.7, box: 0.4 }, hates: { pigeon: 0.8, cousins: 1.4, drip: 1, "k:clock": 0.8 }, fine: { shag: 1, layers: 0.9, walls: 1 },
        pop: ["(…is it for sale?) (Shh. Don't shout. I'm looking for somewhere you can't hear anything.)", "(Leave the carpet. Leave ALL the carpets. What is that? Is that a DRIP?)"],
        tour: { quiet: "(Listen.) …(No. LISTEN.) …(Nothing!)", shag: "(I jumped up and down. You didn't notice, did you? Carpet.)", layers: "(Carpet on carpet. Whoever lived here was a genius.)", drip: "(There's a drip. I can hear it from the bedroom. I could hear it from the CAR.)", pigeon: "(He said coo.)", cousins: "(There are SEVEN of them and they have a HOBBY.)", "k:clock": "(It ticks. It doesn't even tell the time, and it TICKS.)", walls: "(Walls. Good. The more the better.)" },
        sum: ["(I heard everything. I heard your shoes.)", "(It's almost quiet. That's the worst kind.)", "(I stood in the bedroom and I heard my own eyelids.)"],
        deal: { ask: "(It's a lot. Isn't it a lot?)", a: [["(whisper the same price)", "good", "(You whispered. In six months of looking, nobody ever WHISPERED. Done.)"], ["Nod, very slowly", "plain", "(…A fair answer.)"], ["ARE YOU KIDDING?", "bad", "(…OW.)"]] },
        door: "(Thank you for not ringing.)", back: "(plip.) …(plip.) …(PLIP.)" },
    modern: { name: "Shevy and Yanky", one: "Shevy", emoji: "🤍", color: "#26A69A", key: "npcWoman", colors: { Top: "#FAFAFA", Bottom: "#263238", Hair: "#3E2723" },
        mate: { key: "npcMan", colors: { Top: "#FAFAFA", Bottom: "#90A4AE", Hair: "#212121" } },
        likes: { plain: 1, open: 1.4, wood: 1.1, tubout: 0.5 }, hates: { shag: 0.8, "k:portrait": 0.6, soft: 0.4 },
        pop: ["Hi! Is this a space? We saw a space in a magazine. It had one chair and we cried.", "Can the wall go? We'd love for the wall to go. And something white. And real wood, not wood-colored wood."],
        tour: { plain: "There's NOTHING here. Yanky. Yanky! Look at all this nothing!", open: "You can see the stove from the bed. That's called FLOW.", wood: "Is this original? It's ORIGINAL. I'm taking my shoes off for the floor.", shag: "The carpet has… hair.", "k:portrait": "Is that a relative? Does he come with it?", soft: "It's very cozy. We're not really cozy people. We're trying to be.", walls: "And the wall is… staying?" },
        sum: ["It's a home. We were looking for a space.", "We see what you were going for! We wish you'd gone.", "We don't deserve this. We're going to be so uncomfortable here."],
        deal: { ask: "It's a bit over what my father-in-law said.", a: [["I have somebody at four who's also newlywed", "good", "Four? FOUR? Yanky, call Tatty. Tell him it's a SPACE."], ["It's original", "plain", "It's… yes. It is. It's original."], ["You could rent out the closet", "bad", "There's a CLOSET? We don't want things we'd have to put IN something."]] },
        door: "We bought a second chair. We're fighting about it.", back: "There's a spot on the ceiling. It's beige. We don't HAVE beige." },
    fish: { name: "Miss Karpel", emoji: "🐟", color: "#00838F", key: "npcWoman", colors: { Top: "#4DB6AC", Bottom: "#37474F", Hair: "#CFD8DC" },
        likes: { chat: 1, carp: 1.2, pigeon: 0.6, lease: 1, box: 0.5, "k:goose": 0.6 }, hates: {}, fine: { tubin: 0.8, board: 1, pigeon: 0.9, lease: 1 },
        pop: ["Does anybody live here? I don't mind if somebody lives here. I'd like somebody to talk to who doesn't interrupt.", "Two chairs. Facing. That's all a person needs. And a good listener. He can be a bird."],
        tour: { chat: "Two chairs! I'll sit here, and… well. I'll sit here.", carp: "Hello, dear. *the fish looks at her* …Oh, she's a very good listener.", pigeon: "Coo yourself! How long have you been here? …I see. And before that?", lease: "He has a LEASE? Then he's staying. Then I'm not alone. Then I'm sitting down for a minute.", box: "He's just outside? I'll leave the window open. For the both of us.", "k:goose": "HONK. …That's funny. My sister says that." },
        sum: ["It's a very nice empty house. I have one.", "There's a bit of company. I'd manage.", "I've only been here ten minutes and I've already told somebody everything."],
        deal: { ask: "Would you say I'm paying too much? You may say. I like it when people say.", a: [["Sit down, tell me about it", "good", "…Nobody's said that to me since 1994. Here. Take it. And take a cookie."], ["It's a fair price", "plain", "It's fair. You have an honest face. A bit of paint on it."], ["I'm in a hurry", "bad", "Oh. Yes. Everybody is. Of course."]] },
        door: "We were just talking about you! …Me and the bird.", back: "The ceiling started talking too. It only ever says one thing. It says plip." },
    prof: { name: "Professor Altman", emoji: "🔎", color: "#795548", key: "npcMan", colors: { Top: "#8D6E63", Bottom: "#4E342E", Hair: "#EEEEEE" },
        likes: { old: 1, tubin: 1.1, paper: 1.3, layers: 0.9, "k:clock": 0.7, walls: 0.4 }, hates: { open: 1, plain: 0.6, wood: 0.3 }, fine: { tubin: 1, board: 0.7, paper: 1, layers: 0.9, shag: 0.8, walls: 1 },
        pop: ["Touch NOTHING! …Sorry. Is it for sale? Under that carpet there may be another carpet. Under that one there may be NEWS.", "A bathtub, in the kitchen. Where it belongs! They all took them out. The barbarians. You wouldn't."],
        tour: { old: "Nineteen sixty-two. Spring. A Tuesday, I'd say.", tubin: "In SITU! The tub is in SITU! My wife will want to eat next to it.", tubout: "And here there was a… no. Don't tell me. I can see the marks.", paper: "\"MAN BUYS HOUSE, REGRETS IT.\" Page ONE! And you WALKED on it!", layers: "Orange over green over brown. It's like reading a tree.", "k:clock": "Ten past four. Something happened at ten past four.", plain: "Somebody has been here with an eraser.", open: "There was a wall there. I can feel it." },
        sum: ["It was a wonderful house. I'm sorry for its loss.", "There are some survivors. The skirting board looked at me.", "It's all still HERE. I'd like to move in and not move anything."],
        deal: { ask: "The price seems rather… contemporary.", a: [["It comes with the dust", "good", "With the… ORIGINAL dust? …Where do I sign. Do you have an old pen?"], ["It's been that price since 1962", "plain", "Hm! That's not true. But it's a lovely thing to say."], ["I can have it renovated by Thursday", "bad", "GET AWAY from the skirting board!"]] },
        door: "I found another newspaper under the newspaper. Come in. Don't step anywhere.", back: "The ceiling came down on 1962. All of it. The whole YEAR." },
};
export const GETZEL = { name: "Cousin Fishel", emoji: "🧢", color: "#F9A825", key: "npcMan", colors: { Top: "#F9A825", Bottom: "#4E342E", Hair: "#212121" },
    hi: ["Don't tell me anything! I'll take it! How is it? DON'T TELL ME!", "Cash. No looking. If I look, I'll know, and if I know, it's worth less."],
    done: "Beautiful. I'll sell it to somebody who also doesn't look. We're a very old family." };

/** The house's own people, on the lawn. {mil}: where they are now. */
export const SELLER = {
    sign: ["HOUSE.", "MOSTLY."],
    hail: ["Psst! You like houses? …You like MOST of a house?", "It's not for sale because it's bad! It's for sale because it's TERRIBLE!", "Don't lean on that. Don't lean on ANYTHING."],
    hello: ["It's a good house. It's got walls, it's got a roof, on some days it's got both.", "We raised a family in there. The family's fine. They're at my mother-in-law's. We're ALL at my mother-in-law's. Please buy it."],
    what: { junk: "There are some things in it. We don't know whose. They were there when WE came.", carpet: "The carpet's nice. The carpet under it's nice too.", wall: "One of the walls is holding something up. We always meant to find out which.", leak: "It only rains in the kitchen. The rest of the house is DRY.", lights: "You turn on the lamp, it rings the doorbell. You get used to it. We don't open the door at night any more.", tub: "There's a bathtub in the kitchen. There's a fish in the bathtub. Her name is Shirley. It's a long story. It was going to be a short one.", pigeon: "There's a pigeon in the bedroom. He has a lease. We lost in court." },
    ask: "{n} coins. Don't bargain, I'll say yes and my wife will know.",
    deal: "MAZEL TOV! No, no, don't open it yet. Wait till we've gone around the corner.",
    poor: "You've got {have}. I'd take it. My mother-in-law wouldn't.",
    free: "You buy it like it is. What you put into it is yours, and what somebody pays for it is what they LIKE. Ask them. People tell you, if you're holding a hammer.",
    later: ["It's four of us on one pull-out couch. She irons at SIX. How's the house?", "Tell the house I said hello. Don't tell it where we are.", "She re-washes the cups. After I wash the cups. How are YOU?"],
    gone: ["Somebody bought it already. A man in a cap. He didn't look at it. He said that was the whole trick."],
};
export const REALTOR = { row: "Anything falling down?", yes: ["*sigh* There's one. I don't show it to people. I show people the OTHER side of the street.", "It's at {address}. The family's on the lawn. If you go, don't mention me. I have a reputation. I'd like to keep having it."],
    no: "Falling down? Nothing today. Houses fall down when THEY'RE ready. …I could ask around. Somebody whose house is only leaning. They'd want more for it.", askAround: "Ask around", wait: "I'll wait till one falls down", found: "I made one call. He was insulted. Then he asked how much. It's {address}, and he wants more than it's worth, because now he KNOWS somebody wants it.", hers: "You've got one falling down already, sweetheart. One at a time is a hobby. Two is a cry for help. …You want me to ask around ANYWAY?" };
/** What people in the street and her family heard (connect/tales.js, connect/leads.js). */
export const HEARD = { lead: ["There's a house on {street} that's coming down by itself. The people are standing on the lawn. For what they're asking, I'd buy it for the doorknobs.", "You're good with your hands? Go look at the house with the crooked sign. You can see the kitchen from the street. You shouldn't be able to."] };

/** Lulu, while she works. */
export const HER = {
    in: ["Wow. It's worse from the inside. It's worse from EVERY side.", "Okay. It's a house. It has a floor. I'm on it. That's a start."],
    holy: "Not today. It's been falling down since 1962. It can wait till after.",
    coins: "I need {n} coins for that. I've got {have}. The house looks at me like it knew.",
    done: ["That's fixed. That's actually FIXED. By ME.", "Look at that. I did that. Somebody should tell Ima.", "I'm covered in it. I love it."],
    all: "I think that's everything. It looks like somebody could LIVE here. On purpose.",
    sold: "I sold a house. I bought half a house and I sold a HOUSE.",
    keep: "This one's mine. I know what's behind every wall. I PUT it there.",
};
/** The upstairs neighbor, who comes with the wrong wall. */
export const PINSKY = { name: "Mr. Pinsky", emoji: "🪑", color: "#8D6E63", key: "npcMan", colors: { Top: "#5E8C7A", Bottom: "#5D4037", Hair: "#BDBDBD" },
    fall: "HELLO? …Hello! I live up here! I can SEE you! Is that my FLOOR?", ask: "Do something, please. I'm holding on to the radiator. We're not that close, the radiator and me.",
    beam: "Ahh. That's a beam. I haven't stood this straight since the army.", broom: "Is that… is that a BROOM? …All right. I'll walk on the other side. I'll tell my wife we're dieting.", wait: "Take your time. I've got my feet on 1962." };
/** Shirley and the pond. */
export const SHIRLEY = { sign: ["DO NOT EAT SHIRLEY", "she was for Pesach. 1998"], hello: "She's looking at me. …She's looking at me like I'm the one in the tub.", pond: "Mrs. Fishbein next door has a pond. She's been asking since 1998.", there: ["She's in! She did a lap. She did a VICTORY lap.", "Mrs. Fishbein is crying. The other fish are moving over."], spill: ["Sorry! Sorry, Shirley!", "That was half the bucket. She's making a FACE.", "She got my shoe wet on PURPOSE."],
    bath: "The door says BATHROOM. There's a kitchen table in it. …They SWAPPED them. They just swapped them.", board: "A board on top. It's a table with a fish in it. People in Manhattan pay EXTRA for that." };
/** The pigeon and his papers. */
export const PIGEON = { lease: "\"This is to certify that THE PIGEON is a tenant in good standing since 2011. Any attempt to shoo shall be answered in kind.\" It's STAMPED.", shoo: ["He left. …He's back. He brought a cousin.", "That's four. They're looking at the closet space.", "They're all here now. One of them has a suitcase. It's a crust. He's carrying it like a suitcase."], sign: "I signed. He walked on the ink. I think that's how he signs.", box: ["He looked at it. He looked at ME. He moved in with one straw.", "It has a porch. He's standing on the porch. He's telling people to get off his lawn."] };
/** What the wires do when they go to the wrong screw. */
export const WIRES = { screws: ["LAMP", "BELL", "?"], wrong: { bell: "DING DONG. …Nobody's there. It's me. I'm the one who's there.", radio: "(a rumba, from 1961) …The wall is playing a rumba. The wall has been WAITING to play a rumba.", dark: "POP. Everything's off. The house next door's off too. Sorry! SORRY!" }, ok: "LIGHT! And no doorbell! I'm an electrician. Don't tell an electrician." };
/** What is under a carpet. */
export const UNDER = { green: "There's another carpet under it. Green. It looks up at me like I woke it.", brown: "ANOTHER one. Brown. How high was this ROOM?", paper: ["\"MAN BUYS HOUSE, REGRETS IT.\" Nineteen sixty-two. Page one.", "They wallpapered the floor with the NEWS."], wood: "WOOD! Real wood! Somebody covered this up on PURPOSE? For SIXTY YEARS?", polish: "It's a machine that polishes floors. I hold on. That's my part." };
/** The buyer who came back. */
export const BACK = { sms: "Lulu? It's {name}, from {address}. Could you come by. Bring a bucket. Bring YOUR bucket.", ask: "You painted over it. It isn't a leak any more, it's a FEATURE. What are you going to do?", askBroom: "There's a BROOM holding up Mr. Pinsky. He came down to introduce himself. All the way down.",
    fix: "Give me an hour and a wrench", pay: "Here's money for a real plumber · {n} 💰", deny: "What leak?", fixed: "It's dry. It's REALLY dry. …You could have done that the first time, you know.", paid: "All right. That's decent. I'll tell people you came. I'll also tell them why.", denied: "\"What leak.\" …Fine. We'll let a judge look at it. I'll bring the ceiling.",
    late: "I waited. I bought an umbrella. Now I've bought a lawyer. He's under the umbrella with me." };
