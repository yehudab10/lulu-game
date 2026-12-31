// features/athome/fulllines.js — WHAT'S SAID IN THE FULL ROOM (docs/next/home/downthehall.md, 5.8 to 5.11). id: [who, words]; they go into the story's own list as soon as this file is loaded. Words change here and nowhere else.
import { SAY, WHO } from "../fivemin/lines.js";
import "./lines.js";
Object.assign(WHO, { clockman: ["MAN WITH A CLOCK", "#8fb4dc"], kid5: ["FROM THE DOOR", "#a9c8f0"] });          // (kid5: whoever ought to be in bed)
Object.assign(SAY, {
    // 5.8 "You found yours!" (foundyours2: without the good lamp)
    thereyouare5: ["peg", "There you are, love! The cake was stuck."], foundyours: ["connie", "You found yours! Isn't it good? I did the lamp!"], foundyours2: ["connie", "You found yours! Look at the little COUCH!"], bytheboiler: ["gus", "Who put the boiler next to me?"], youliked: ["connie", "You LIKE the boiler!"], youmovedme: ["lulu", "That's ME. You put me in there."], onaspoon: ["peg", "On a spoon, love. You were dry. Do you like it there?"], andplatz: ["lulu", "And Platz?"], alwayslookingup: ["winston", "She was always looking up. We thought, somebody should ask her in."], andyoudid: ["peg", "And you did."],
    // 5.9 the stop
    putitback: ["lulu", "Put it back. All of it."], yourself5: ["peg", "Put it back yourself, love. It's your turn."], whyisshewalking: ["lulu", "That's my Bubbe. Why's she WALKING?"], flagsyours: ["gus", "The flag's yours. Last Tuesday."], havenotpicked: ["connie", "They haven't picked up yet."], itneverdid: ["gus", "It never did THAT."], lookatthat: ["peg", "The bench came back once. We said, look at that."],
    // 5.10 and 5.11
    nosunthere: ["winston", "He never gets any sun there."], again5: ["kid5", "Again."], imeating5: ["clockman", "I'm EATING!"], alittleleft: ["connie", "That one on the corner. A little left."], whoseisthat: ["gus", "Whose pot is that?"], themother: ["peg", "The mother's. She comes every evening."], cantyoumove: ["gus", "Can't you move it?"], wevetried: ["peg", "We've tried."],
});
