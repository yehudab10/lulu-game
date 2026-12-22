// features/animals/jobs-data.js — ③ THE PETS HAVE JOBS + MRS. GANZ (roadmap 89): every number and line. jobs.js (dog, cat) · parrot.js · goose.js.
// Shown by what the animal DOES: no menu, no list, no level on the screen. Nothing here ever pays a coin (what a thief took comes back, that's all).
export const JOB = {
    // 🐕 the thief: how often it really gets him (the rest of the time it proudly brings back his hat). It learns by doing.
    dog: { odds: 0.55, learn: 0.12, best: 0.95, speed: 10.5, after: 0.9, moped: 1.2, mopedBark: 0.5 },
    nose: { r: 22, every: 2.5, wait: 9, gap: 25 },            // m from a door with something behind it · s between looks · s it sits there pointing · s between two
    scent: { from: 26, to: 90 },                              // m: a loose goat this far off is worth a bark
    cat: { charm: 6, gap: 14, mice: 0.55, micGap: 200, chase: 7.5 },      // s they look at the cat · s before it bothers again · chance a shop has a mouse · s between mice · s the chase lasts at most
    parrot: { keep: 3, day: 3, odds: 0.75, quiet: 600, gossip: 50, doorR: 10 },      // things it remembers · real days · chance it says one · s its beak is busy after a feeding · s between gossips · m from a door
};
/** How an animal in the car changes Malka's ticket: the chance she gives up. (goat: data.js › TUNE.malkaGivesUp) */
export const MALKA = {
    rabbit: { up: 0.5, yes: ["Is that a BUNNY? In a CAR? …I didn't see you.", "Look at the ears. LOOK at the ears. Go, before I come to my senses."], no: ["Very cute. My niece has two. Sign here."] },
    dog: { up: 0.35, yes: ["He licked the ink off. He licked it OFF.", "Okay, okay, down! Who's a good boy? Not your owner."], no: ["I'm a dog person. I'm also a ticket person."] },
    cat: { up: 0.4, yes: ["She's sitting on my pad. She's not moving. …You win.", "I can't write around a cat. Nobody can."], no: ["She looked at me like I'm the one double parked. Sign."] },
    parrot: { up: 0.25, yes: ["Did it just say my name? In my mother's VOICE? Drive away."], no: ["\"Two minutes, two minutes!\" So you heard her say it too.", "\"She does this every day!\" Thank you. Very helpful bird."] },
    goose: { up: 0.65, yes: ["Is that a GOOSE? No. They don't pay me goose money.", "She bit the PEN. Go. GO. Take her away."], no: ["I raised four boys. I'm not afraid of a goose. Sign."] },
};
export const J = {
    dog: {
        go: ["GET HIM! …Gently!", "Go! GO! Good boy, GO!"], got: ["GOOD dog! WHO got the bad man? YOU did!", "That's MY dog! Did everybody see? That's my DOG!"],
        hat: ["That's… his hat. You got his HAT.", "He's so proud. It's a hat. It's the wrong thing, but he's so proud."], hatHis: ["My HAT!", "Hey! That's my good beanie!"],
        door: ["What? What is it? …It's a door.", "He smells something. In THERE?", "That's not a food face. What's in that house?"], goat: ["What do you smell? …Goat? Is it GOAT?", "He's pointing. At… a goat? In Brooklyn?"],
        moped: ["He got a HAIRCUT off you! Good dog!"],
    },
    cat: {
        charm: ["Hello. …Whose cat are YOU?", "Moishe? Did we get a cat?", "Pss pss pss. Who let you in, mamaleh?", "Oh! A kitty. In my hallway. …Fine."],
        lulu: ["Best. Cat. EVER.", "Okay. Good. Keep doing that."],
        mouse: ["EEK! There! THERE! By the flour!", "Not a mouse. We don't have mice. What mouse?", "It's back! Everybody up on a chair!"],
        done: ["Forty traps I bought. FORTY. She LOOKED at it.", "Gone! Take a rugelach. Take one for her manager.", "Does she do Thursdays? I'll pay her in tuna."],
        shop: ["Out the door! Did you see? She walked him OUT.", "Don't tell the customers. Tell the CAT thank you."],
    },
    mouse: "…eep.",
};
/** 🦜 WHAT IT HEARD → what it says, in front of whoever is there, and what they make of it. ("told": the world heard it too.) */
export const HEARD = {
    sneak: { says: ["Shhh! Nobody saw us!", "Take your SHOES off! Take your SHOES off!", "The window! Go out the WINDOW!"], back: ["…Where did it hear THAT?", "What window. WHAT window?"], bad: true },
    lift: { says: ["Put it in the BAG! Put it in the BAG!", "He's not looking! He's not LOOKING!"], back: ["What's in the bag, sheifeleh?", "I'm looking now. Oh, I'm LOOKING now."], bad: true },
    secret: { says: ["Don't tell the INSPECTOR!", "Count it AGAIN! Count it AGAIN!"], back: ["Count WHAT again?", "I didn't hear that. My lawyer didn't hear that."], bad: true },
    arrest: { says: ["You have the right to a SANDWICH!", "Hands where I can SEE them!"], back: ["It's been arrested more than my cousin.", "I'd like to hear the rest of that story."], bad: true },
    guest: { says: ["Eat! You're so THIN!", "Such a nice girl! SUCH a nice girl!"], back: ["See? Even the bird says it.", "Somebody raised that bird right."] },
    fed: { says: ["More! MORE! It's a sin to waste!"], back: ["That's my mother. That's my mother's VOICE."] },
    chase: { says: ["PULL OVER! PULL OVER!", "Weee-ooo! Weee-ooo!"], back: ["I almost pulled over. I'm standing in a shop."], bad: true },
    home: { says: ["I KNOW what I saw! I KNOW what I saw!"], back: ["What did it see?"], bad: true },
};
/** …and what it picks up through a front door, out loud, on the sidewalk. */
export const GOSSIP = {
    empty: ["Nobody HOME! Nobody HOME!", "Back Tuesday! Key's under the MAT!", "Hello? HELLO? …Nobody!"],
    secret: ["Not by the WINDOW! Not by the WINDOW!", "SHHH! Put it in the WALL!", "If anybody asks, it's CATERING!"],
    scene: ["{name}! {name}! Oy, {name}!"],
    her: ["Don't say it so LOUD.", "I did not hear that. You did not say that.", "You are the worst spy."],
};
// ── 🪿 MRS. GANZ ──
export const GOOSE = {
    name: "Mrs. Ganz", shooR: 3.1, shooGap: [6, 13], thiefR: 13, speed: 8.2, near: 120, max: 3, standR: 2.6, machineR: 3.4, shopR: 8,
    ask: "🪿 Can I borrow the goose?", give: ["Mrs. Ganz? BORROW her? Sheifeleh, nobody borrows her. Ask if she'll have YOU.", "Take her. Please. Bring her back, don't bring her back, I'm not a policeman.", "She doesn't need a rope. Nobody ever told her what to do and I'm not starting."],
    back: "🪿 Here's Mrs. Ganz back", backSay: ["Already? …I mean, wonderful. Welcome home, Mrs. Ganz.", "She has a look on her. Who did she bite? Don't tell me."],
    menuSay: ["HONK.", "…", "*looks at you like you owe her money*"], menu: ["🤚 Pet her. Carefully.", "🛡️ Stay here and guard", "👉 Send her home", "✖ Never mind"],
    shoo: ["HISSSS!", "HONK!", "HONK HONK!"], flee: ["She BIT my briefcase!", "Whose GOOSE is that?!", "I'm going! I'm GOING!", "I pay rent on this sidewalk!", "Is it legal, that goose?"], kid: ["She's my FAVORITE.", "Do it to my BROTHER!"],
    her: ["Mrs. Ganz! He's a NEIGHBOUR!", "Sorry! She's from the country!", "She's very sweet. Once a year."],
    post: { car: ["Nobody touches the car. NOBODY.", "On the hood. Sure. It's your hood now."], machine: ["Guard the snacks. Don't EAT the snacks."], shop: ["Customers yes. Crooks no. …You're going to do it your way, aren't you."], spot: ["Guard… the sidewalk. Okay. It's never been safer."] },
    come: "🪿 COME, MRS. GANZ", petOther: "🪿 LOOK AT THE GOOSE", others: ["HISSSS.", "HONK."],
};
/** What rooms say to a goose (data.js › SAY has the others). */
export const SAY_GOOSE = {
    court: [["Is that goose under oath?", null, "Strike that. Strike HER. No. Don't strike her."], ["Remove the goose.", null, "…The goose may remain."]],
    city: [["Take a number.", null, "She took all the numbers."]], police: [["Sergeant, it's looking at me.", null, "Give it what it wants."], ["We could use one of those.", null, "She's hired. She outranks me."]],
    doctor: [["Who was bitten?", null, "Who's ABOUT to be bitten?"]], bank: [["We have a guard.", null, "We HAD a guard."]], food: [["Out! OUT! …Or stay. Stay is fine.", null, "Whatever she wants, it's on the house."]],
    fun: [["She got ID?", null, "Go in. Go in, ma'am. I didn't mean it."]], home: [["There's a goose on my good carpet.", null, "Nobody move. She can smell plastic covers."]],
    family: [["Lulu. Out. Not you. HER. …Okay, you.", null, "She sat in my chair. She's still sitting in my chair."]], lobby: [["Is she a guest?", null, "The best room. Give her the BEST room."]],
    pets: [["No. No. Not her. Not again.", null, "She's banned. She knows she's banned."]], shop: [["Everything's fine. Nobody make eye contact.", null, "Ten percent off if she stops doing that."]],
};
export const SAY_VOICE = { goose: ["HONK.", "Hsssss.", "HONK HONK."] };
