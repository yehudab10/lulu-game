// features/ruckus — 🥊 THE RING, the DATA: the gym downstairs, its trainer, and everybody who gets in with her. Add an opponent = a row in FOES
// (a name, a look, a HABIT somebody can learn to read, lines). NO BETTING on the ring in any form, ever (the owner's word); nothing here pays coins.
import { restWord } from "../seasons/restword.js";
export const GYM = {
    id: "ruckusgym", name: "Pincus's Gym", town: "midwood", list: "avej",
    sign: ["PINCUS'S GYM", "downstairs · mind your head"], style: { bg: "#3B0D0D", fg: ["#FFD54F", "#FFF3E0"] },
    label: "🥊 DOWN TO PINCUS'S GYM", get shut() { return restWord(["CLOSED. Even Zlata rests on Shabbos.", "CLOSED. Go eat something with your family."]); },
};
/** falls: this many times down and it's over · half: m from the middle to the ropes · y: how high the ring stands · count: s between rounds */
export const RING = { falls: 3, half: 2.6, y: 0.4, jab: 3, near: 1.3, roll: 0.42, rollV: 6.2, cool: 0.12 };

/** The ladder, in order. w/m: the figure · grit: quick ones till they're down · nerve: how often a hit doesn't put them off a blow they've started ·  sp m/s · wind: s of wind-up she can see · cool: s between blows ·
 *  open: s wide open after a blow · block: how often a quick one (and a big one) meets their gloves while they stand square · dbl: a second blow
 *  right behind the first · feint: winds up and doesn't · charge: runs at her in a straight line · jab: how often it's only a small one */
export const FOES = [
    { id: "sorry", name: "Shmendrick Feld", nick: "The Apology", who: ["npcMan", { Top: "#90CAF9", Bottom: "#5D4037" }], grit: 3, nerve: 0.1, sp: 1.9, wind: 1.0, cool: [1.5, 2.3], open: 1.2, block: 0, jab: 0.5,
        hi: "Hi! I just want to say in advance: I'm SO sorry.", wind_: ["Sorry in advance!", "This is NOT personal!", "Excuse me—"], won: "Oh no. Oh NO. Are you okay? Do you want a tea?", lost: "Thank you! That was lovely! Sorry I fell!", note: "He says sorry first. Every time. That's your cue." },
    { id: "carpool", name: "Tzippy Katz", nick: "Carpool Lane", who: ["npcWoman", { Top: "#FFB300", Bottom: "#37474F" }], grit: 4, nerve: 0.3, sp: 2.3, wind: 0.85, cool: [1.5, 2.2], open: 1.7, block: 0.1, jab: 0.2, charge: true,
        hi: "I have FOUR minutes. I'm double-parked.", wind_: ["BEEP BEEP!", "MOVE IT, I'm LATE!", "COMING THROUGH!"], won: "Two minutes to spare! BYE!", lost: "…is that a TICKET on my car?!", note: "She only goes straight. So don't be there." },
    { id: "sneeze", name: "Zev Pollen", nick: "Gesundheit", who: ["npcMan", { Top: "#A5D6A7", Bottom: "#33691E" }], grit: 4, nerve: 0.45, sp: 2.1, wind: 1.05, cool: [1.2, 1.9], open: 1.4, block: 0.25, jab: 0.1, reach: 0.7,
        hi: "*sniff* Is there dust in here? There's dust in here.", wind_: ["Ah… AH…", "Hold on, I'm gonna… ah…", "Is that a CAT? Ah— AHH—"], blow: "CHOOOO!", won: "*honk* …excuse me. Did I win?", lost: "You knocked it right out of me! I can BREATHE!", note: "When it starts tickling him, get far away. Then come back." },
    { id: "lawyer", name: "Lenny Loophole", nick: "Objection", who: ["npcMan", { Top: "#263238", Bottom: "#263238" }], grit: 4, nerve: 0.6, sp: 2.0, wind: 0.8, cool: [1.4, 2.0], open: 1.5, block: 0.95, jab: 0.25,
        hi: "Before we begin, I'd like to read the terms.", wind_: ["OBJECTION!", "Pursuant to THIS—", "Let the record SHOW—"], won: "The defense rests. So should you.", lost: "I'll see you in SMALL CLAIMS! …once I can stand.", note: "Gloves up, all day. He only opens when HE swings. Wait for it." },
    { id: "dance", name: "Bernie Two-Step", nick: "Left Foot, Left Foot", who: ["npcMan", { Top: "#CE93D8", Bottom: "#4A148C" }], grit: 5, nerve: 0.7, sp: 2.9, wind: 0.62, cool: [0.8, 1.4], open: 0.9, block: 0.35, jab: 0.3, feint: 0.45,
        hi: "I learned this at three hundred weddings.", wind_: ["And ONE—", "And TURN—", "*jazz hands*"], won: "You lead beautifully. You FALL beautifully.", lost: "Ow. My good left foot. …my OTHER good left foot.", note: "Half of it is dancing. Don't fall for the dancing." },
    { id: "zlata", name: "Bubbe Zlata", nick: "The Zetz · champion since 1961", who: ["homesBubbe", null], grit: 7, nerve: 0.9, sp: 2.4, wind: 0.6, cool: [0.8, 1.3], open: 1.05, block: 0.5, jab: 0.15, dbl: 0.5, feint: 0.15,
        hi: "Mamele. You ate? Good. You'll need it.", wind_: ["This is for not CALLING.", "This one's my MOTHER'S.", "Stand up STRAIGHT."], won: "Now sit. I have soup in the car.", lost: "…FINALLY. Sixty years I'm waiting for somebody. Take the belt. My back is killing me.", note: "It never comes alone. After the first one there's another one. After THAT one: now." },
];

export const PINCUS = {
    name: "Mrs. Pincus", emoji: "📣", color: "#B71C1C",
    first: "So you're the one from Avenue J. I hear you, I hear ABOUT you. Down here we do it properly: gloves like pillows, ropes, a bell. Three times on the floor and it's over. Nobody gets hurt and nobody BETS. Not even a kugel.",
    how: "Tap: a quick one. Hold: the big one, but it takes a minute and they can see it. ROLL when it's coming. The rest is listening.",
    pick: "Who do you want?", busy: "One at a time! This isn't a kiddush.", bell: ["DING!", "*DING* Box! Nicely!"], again: "Again? Sit a minute. …fine.",
    count: ["ONE!", "TWO!", "THREE! That's it! Everybody out!"], down: ["Up! UP! I didn't say lunch!", "One… two… four… who's counting?", "On your feet! The floor is DIRTY!"], up: ["Good! Now do it on PURPOSE.", "Hit him where he ISN'T! …no. Where he IS.", "Your left! Your OTHER left!"],
    won: ["Nu. Not bad. Drink something.", "I've seen worse win. I've seen worse win a LOT."], lost: ["You had it. Then you didn't. Come back.", "What did I say? LISTEN to them. They tell you when."],
    belt: "Since 1961 nobody. NOBODY. *wipes her eyes with a towel* It's allergies. Take it. It goes on a WALL, not on a DRESS.", champ: "The champion! Wipe your feet.", gentle: "Gentle today? Good. We have pillows. Everybody gets a pillow.",
    pan: "The {what} stays with me. You'll get it back.",
};
export const CROWD = {
    murray: ["I sparred with Zlata once. In 1974. I still hear the bell.", "I come for the sauna. There is no sauna.", "In my day the ropes were REAL rope.", "She used to be a girl like you. Then she bought the handbag."],
    rope: ["Four hundred and… you made me lose count.", "It's good for the heart. It's terrible for the downstairs neighbors. We ARE the downstairs neighbors."],
    shout: ["LEFT! No! The other one!", "Duck! …I said DUCK!", "Ooooh!", "That's going in the newsletter!", "My mother hits harder! My mother's IN there!"],
    bag: ["*THWUMP* The bag had it coming.", "It swings back. Rude.", "*hugs the bag* Round two."],
};
export const SIGNS = [["NO BETTING", "not even a kugel"], ["ZLATA vs. THE STOVE", "1961 · one round"], ["THE MGMT. IS NOT", "RESPONSIBLE FOR HATS"]];
