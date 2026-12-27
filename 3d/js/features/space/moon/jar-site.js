// features/space/moon/jar-site.js: 🫙 the jars that people of the site left up there: found when nobody else's is waiting (or the relay has none to give), one a trip, each once. And what is said about jars (3d/docs/words.md: a character's mouth).
/** s: its own number for good (the save has them) · th: jar-data.js › THINGS · u: who · t: the note, in their own words · at: where (metres) */
export const SITE_JARS = [
    { s: 1, th: 0, u: "Faivish", t: "This button holds nothing. I checked. There's always one piece left over and this time it's a button. Also I painted the bottom of the ship. Nobody ever looks. Did you look?", at: [6.5, 31.5] },
    { s: 2, th: 5, u: "Mrs. Besen", t: "A slice for the next one. Don't eat it, it's from the winter. I won't say which winter. And wipe your boots before you go back in. I'll know.", at: [21, 16.5] },
    { s: 3, th: 3, u: "Zanvil", t: "They said nobody will ever read this. So here it is: I lost the list in March. I just wave everybody in. Now you know, and the moon knows.", at: [-19.5, 36] },
    { s: 4, th: 6, u: "Mrs. Tzenner", t: "ONE sock. It was in the suit when they gave it back to me. It isn't mine. If you are missing one, come to the office and we will not discuss it.", at: [-6.5, 41] },
    { s: 5, th: 1, u: "Reb Zev", t: "My grandson asked me what there is up there. I told him, whatever you bring. So he sent a marble. He has eleven more. He counted them twice.", at: [28, 31] },
    { s: 6, th: 7, u: "Breindy", t: "He sat on the shelf in the gift shop for two years and nobody bought him. I thought, he should get out a little. Tell him he looks good.", at: [-28, 26] },
    { s: 7, th: 2, u: "Mr. Vayter", t: "People ask me what it cost. Nobody asks if I was scared. I was. I ate four of these on the way up. This is number five. You have it.", at: [11, 43] },
    { s: 8, th: 4, u: "Getzel", t: "This isn't from the moon. It's from my field. It broke my plow, so I wanted it as far away as possible. Please leave it there.", at: [-24, 47] },
];
export const siteJar = s => SITE_JARS.find(j => j.s === s) || null;

export const JL = {
    // on her hand
    open: "Pick up the jar", lid: "Turn the lid", take: "Take the empty jar", mineAgain: "Take your jar", write: "Write a note", leave: "Leave it here", go: "Go on writing",
    see: ["Something's shining. Over there.", "That's not a star. Stars don't have lids."], got: ["Somebody was here. And they had pickles.", "It's a jar. There's a note in it!"], stuck: "It's stuck. It's always stuck. Even here.", gone: "…It's empty. Somebody was faster.", wet: "The ink ran. I can't read a word. But look what's in it!", outOf: "You took this note out of the book.", bare: "No note. Just this. That's also a hello.",
    mine: ["I'm keeping this.", "It's going on my shelf."], tookR: "Miss Lulu? You took. Did you also put?", took: ["And I left nothing? Ima didn't raise me like that. Next time.", "I should also leave something. That's how it works."],
    empty: ["The pickles are gone. The jar isn't.", "A good jar you don't throw out."], noname: "And who do I sign it from? First I need a player name. That's in Settings, under Your name.", full: "Three of mine are still standing around up here. First somebody has to find one.", shut: "No more notes from me for now. Somebody wants to look at the last ones first. I can still leave something.", nonet: "No signal. The jar waits, I wait.",
    shutIn: "It's closed. Now where would somebody look?", bye: ["Bye. Be good. Somebody will come.", "There. Somebody's going to be very surprised."], back: "Where was I? I was writing.", no: "It won't close. Something I wrote doesn't fit.", home: "I still have the jar! I never put it down!", spot: "Not here. Somebody will trip over it.",
};
export const SHORTJ = { "Pick up the jar": "Pick it up", "Take the empty jar": "Take the jar", "Write a note": "Write", "Go on writing": "Go on" };
/** Gray in the empty field: an example, never something to pick */
export const HINT = ["It's very quiet here. I ate lunch and talked to a chicken…", "If you find this: I was here, and I waved…", "I walked all the way to the rim. There's more moon behind it…"];
/** 📱 */
export const NEWS = { from: "Moon mail", emoji: "🫙", color: "#5C6BC0", line: n => `${n} opened your jar on the moon.`, some: "Somebody opened your jar on the moon." };
