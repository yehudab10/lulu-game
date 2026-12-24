// features/rental/data.js — 🚗 THE WORST RENTAL CAR IN ISRAEL, its words (roadmap 110 part 15, ci/il-road). Its numbers: rules.js.
export const SWITCH = { on: true };        // (?rental=0)
export const ROOM = "rentalLot", NAME = "Shuki's Rental";
/** The car: slow, soft, and it leans to the left like an old man listening. */
export const CAR = { paint: { Body: "#E9E1C8", BodyLight: "#F4EFDD", BodyDark: "#B9AF93" }, stats: { top: 0.72, acc: 0.72, grip: 0.86, brake: 0.8 }, pull: -0.035 };
export const SHUKI = { name: "Shuki", key: "npcMan", colors: { Top: "#D98A3A", Bottom: "#2E3A44", Hair: "#2B2320" }, emoji: "🚗", color: "#C9742A" };

export const LOT = {
    title: "SHUKI'S RENTAL", tag: "the car is included",
    street: "🚗 RENT A CAR FROM SHUKI", rest: ["It's a day of rest.", "You left the car where it stood. You sat. You sang. The stars came out."], streetAsk: "You want a car? I HAVE a car. It's not here. Come, I'll take you, it's two minutes. It's not two minutes.", streetRows: ["Take me there", "Not now"],
    hello: ["Welcome! You'll love the car. Don't slam the door. Don't close the door.", "You came back! You liked the car? No? Then why... never mind. Welcome!"],
    out: "You're back! And the CAR is back! Both! Mazal, I won a bet with myself.",
    rows: (p, dep) => [`Rent the car · ${p + dep} 💰<small>${dep} of it is a deposit. You get it back. In theory</small>`, "What's wrong with it?", "Not now"],
    wrong: ["Wrong? Nothing's wrong! It has CHARACTER. It pulls to the left. So you go right. You meet in the middle.", "The light on the dashboard is always on. It's not a warning. It's decoration.", "The horn is a goat. Long story. The goat's fine."],
    broke: "No deposit, no car. I'm not a hard man. My brother-in-law is a hard man. I'm afraid of him.",
    insure: "And insurance? The FULL one. It covers everything. Except the car.", insureRows: p => [`The full one · ${p} 💰`, "No, thank you"], insured: "Smart. If a camel does something, you're covered. Only camels. It's in small letters. It's in NO letters.", notInsured: "Brave. My last customer was brave. Nice man. He takes the bus now.",
    scratches: "Now we walk round it. I count, you nod. One, two... forty-one scratches. I have a photo of each one. Do YOU?",
    photoRows: ["I'm taking my own pictures", "I trust you"], trust: "She TRUSTS me! Nobody told her anything!", photoHow: "Point at a scratch and take it", photoDone: n => (n >= 41 ? "Forty-one of forty-one. ...Who ARE you?" : n >= 25 ? `${n} pictures. You're one of THOSE. Fine. Fine!` : n >= 10 ? `${n}. Not bad. Not forty-one.` : `${n}! Beautiful pictures. One of them's my foot.`),
    keys: "Here's the key. It opens the car next to it too, but that one isn't mine. The road goes south. At Kilometer 101 there's food. Go, go!",
    desk: n => `So. We look. We look... HERE. What's this? Scratch number ${n}! This is new!`,
    deskRows: { photo: "Show him the picture", noPhoto: "I didn't do that!", pay: p => `Pay for it · ${p} 💰`, milk: "Give him a bag of The Milk", favor: "I know a guy...", camel: "It was a camel" },
    photo: "...That's my scratch. In MY light. With my shoe in the corner. ...You're good. You want a job? No? Here's your deposit.",
    argue: [["Forty-one, forty-two, who's counting? YOU'RE counting? Nobody ever counted!", true], ["\"I didn't do it.\" You know who says that? Everybody who did it.", false], ["Look me in the eye. ...You've got honest eyes. I hate that. Forget the forty-two.", true], ["Then who did it, the CAR? It hurt ITSELF?", false]],
    milk: "Is that... is it still COLD? *sits down on the bumper* What scratch? There's no scratch. I see a very beautiful car.",
    camel: "A camel? You had the full insurance? ...She had the full insurance. First time in eleven years. I don't even have a form.",
    camelNo: "A camel! Lovely. And no insurance. Everybody's got a camel, nobody's got a paper.",
    hits: (n, p) => `And these ${n} ARE yours. I can see the road's paint on them. ${p} coins. That's not me, that's the paint.`, noHits: "And no new ones. Not one. I don't know how to feel.", camera: p => `And they sent me this. From the camera on the road. You look nice. ${p} coins, and you can keep the picture.`,
    back: n => `Here's your deposit. ${n} coins. Count it. I counted it. Count it.`, backNone: "The deposit's finished. It was a good deposit.", owe: "You're short. It's fine. I'll write it on the wall. The wall remembers.",
    mirror: "Where's the MIRROR? ...It fell off by itself? It always does that. I glue it on with chewing gum. Mint.",
    lateLetter: "SHUKI: Where is my car. I'm not angry. I'm not NOT angry. It's at Kilometer 101? With the camel? She likes it there. The car I mean. Bring it back, I miss it. The deposit doesn't.",
    noGas: "Six coins, motek. No? The van's over there. The van always has gas.", door: "Leave the lot", keysRow: "🔑 Drive", outRow: "Give the car back",
};
export const MILKRUN = {
    ask: "You have a CAR? Listen. In the city they cry for The Milk. Take some crates up. Careful in the bends, it bursts. Fast, it gets warm. Careful AND fast.",
    rows: (p, max) => [1, 2, 3, 4, 6].filter(n => n <= max).map(n => `${n} crate${n > 1 ? "s" : ""} · ${n * p} 💰<small>${n > 4 ? "two of them on the roof. We don't talk about the roof" : n === 4 ? "that's a full car" : n === 1 ? "on your lap, like a baby" : "in the back"}</small>`),
    go: "Go! I turned the air conditioning on for them. Not for you. For them.", has: "You've got my milk in the car! Why are you standing here TALKING to me?",
    buyers: "The city", sold: (n, c) => `${n} bags. ${c} coins. They didn't even say hello. They just drank.`, soldFew: n => `${n} whole bags. The rest is in the carpet. The carpet's very popular.`, none: "Not one bag. The back seat drank it all.", tired: "They've had a lot today. They'll be thirsty again. Give them time to miss it.",
    burst: ["PSHHT. That was one.", "Something's dripping. It's not the car. It IS the car now.", "The bend took one. Slower, slower!", "The back seat's drinking."], warm: "It's getting warm back there...",
};
/** Said on the road: [who, line]. who: gps (she only knows one direction), radio (one station), lulu, driver (somebody else's window). */
export const ROAD = {
    start: [["gps", "At the next opportunity, turn around."], ["gps", "Drive straight for four kilometers. I'll be quiet. I won't."], ["radio", "...and that was forty minutes about parking. Next: a listener from Kfar Hummus, also about parking."]],
    gps: ["Turn around when possible.", "Recalculating. Recalculating. I'm not angry.", "You have arrived. ...No? Then I don't know.", "In three hundred meters, stay calm.", "There's a faster way. I'm not saying where.", "Turn left into the sea.", "Turn around. I left the stove on."],
    radio: ["...so he parks on MY side. So what did I do? I also parked on my side. Now nobody can get out.", "...it's thirty-eight degrees and it'll feel like your mother-in-law...", "...our next guest hasn't stopped talking since the last program...", "...traffic: yes..."],
    red: [["driver", "NU?!"], ["lulu", "It's still RED!"], ["driver", "It's almost not red!"]], green: ["He honked before the green. How did he KNOW?", "It was green for a tenth of a second and I'm already late."], ran: ["driver", "THAT'S how you drive! ...Don't do that!"],
    reverse: [["lulu", "He's driving BACKWARDS. On the shoulder!"], ["driver", "I missed my exit! I'm going back to it! Good morning!"]], reverseHand: ["driver", "She waved! A nice person! What are you doing on THIS road?"],
    tractor: ["driver", "What's the hurry? The field isn't going anywhere."], tailgate: ["Move, MOVE! I'm late for sitting!", "Is that thing PARKED?", "Lady! The gas is on the right!"], tailgateHand: ["Okay! OKAY. One moment. I can wait one moment. ...That was the moment.", "She did THE HAND. ...Respect. I'll wait."],
    cut: ["He didn't signal!", "Signal? A signal is telling strangers your plans."], camels: [["lulu", "Camels! On the road! ...Take your time."], ["lulu", "The one in front looked at my car. She felt sorry for it."]], camelHonk: "She sat down. I honked and she SAT DOWN.", camelHand: "I did the hand. She... nodded? They're moving!", camelRub: "She's scratching her behind on my car. That's a scratch. That's a scratch from a SCRATCH.", camelStop: "The car stopped by itself. Even the CAR is afraid of her.",
    mattress: ["lulu", "That's a mattress. That's a mattress on the ROAD."], mattressHit: "That was the softest accident of my life.", melons: ["driver", "MY MELONS! Rachel! RACHEL!"], melonHit: "It's in the wipers. It's delicious.", camera: ["lulu", "Did somebody just take my PICTURE?"],
    mirror: ["lulu", "The mirror fell off. We weren't even doing anything!"], dry: ["lulu", "Oh. So that light WASN'T decoration."], dryStop: "✋ Wave at somebody", tractorMan: ["driver", "Shuki's car, huh? I keep a can just for Shuki's cars. Five coins. For the can. The gas is a gift."], fixed: ["lulu", "It's alive! It coughed and it's ALIVE."],
    hit: ["That's scratch forty-two.", "Forty-three. He won't notice. He'll notice.", "The bumper waved goodbye."], k101: "Stop at Kilometer 101", lot: "Give Shuki his car", end: "Sit on the lowest bench",
    turn: ["lulu", "Okay, okay, turning around. The GPS is going to be unbearable."], gpsTurn: ["gps", "FINALLY."], hand: { thanks: "🫱 thank you", wait: "🤌 one moment", what: "🤲 what was THAT?", hi: "👋 good morning" },
};
export const BENCH = { say: ["It's the lowest bench in the world. From here everything is up.", "The water's so still it looks like it's waiting for somebody to say something.", "I drove a goat to the bottom of the world. Ima's going to ask if I ate."], go: "Down to the beach", stay: "Sit a while", back: "Back to the car" };
export const HOW = { touch: "Steer · GAS · ✋ is a whole language", pad: "Left stick steers · RT gas · LT brake · {interact} the hand · {honk} the goat", keyboard: "Arrows drive · E: the hand · H: the goat" };
