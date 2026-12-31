// features/athome/turnlines.js — WHAT'S SAID IN CHAPTER 6 (docs/next/home/yourturn.md). id: [who, words]; they go into the story's own list as soon as this file is loaded. Words change here and nowhere else.
import { SAY, WHO } from "../fivemin/lines.js";
import "./lines.js";
Object.assign(WHO, { sidewalk: ["SIDEWALK", "#d9c9b0"], baker: WHO.baker || ["BAKER", "#f0d9a8"], neighbor: WHO.neighbor || ["NEIGHBOR", "#e6b8c8"], lineman: ["MAN IN LINE", "#b9d0b0"] });
Object.assign(SAY, {
    // 6.1 Only the lamp
    onlythelamp: ["lulu", "Only the lamp. By the door. One minute."], fineeye: ["winston", "You have a very fine eye."], itpullsapart: ["winston", "It pulls apart, you know."],
    // 6.2 The sea
    callfirst: ["peg", "Call first, love. So they know."], comingup: ["connie", "Coney Island? You're coming up. Hold on to your towels."], isthisthebeach: ["sidewalk", "Is this still the beach?"], nowetfeet: ["baker", "No wet feet in the store!"], thatllbe: ["peg", "That'll be the mother."], oneminute6: ["lulu", "One MINUTE!"],
    // 6.3 A bow (goodevening6: the one who's head down; youare6: somebody else, right way up. Small, far away, friendly)
    yourstreet: ["lulu", "It's Lulu. Your street's going up. Hold your coffee."], goodevening6: ["sidewalk", "Good evening! You're upside down!"], youare6: ["sidewalk", "YOU'RE upside down!"], enoughforme: ["neighbor", "That's enough for me. Good night, everybody!"],
    // 6.4 Everything on the table
    aview: ["sidewalk", "We have a VIEW!"], doagain: ["connie", "Do the HOUSES again!"],
    // 6.5 "Miss, there's a line."
    theresaline: ["lineman", "Miss. There's a line."], madethesea: ["lulu", "I know. I made the sea."], nicesea: ["lineman", "It's a very nice sea. There's a line."], thatishers: ["winston", "That's hers, you know."], giveitback: ["lulu", "I'll give it back."],
    // 6.7 "What is it for?"
    ninehours: ["platz", "It has been seven o'clock for nine hours."], forwhat6: ["platz", "What is it for?"], lulu6: ["platz", "Lulu?"], inaminute: ["lulu", "In a minute."], itslate6: ["winston", "It's late."], isntlate: ["connie", "It ISN'T late. That's the trouble."], myturn: ["lulu", "It's MY turn."],
    // 6.9 It's stuck
    dontcomeout: ["peg", "They don't come out, love. That's why we stopped."], didntsay6: ["lulu", "You didn't SAY!"], didntask: ["peg", "You didn't ask, love."], enoughlove: ["peg", "That's enough for me, love."],
    // 6.6 seven o'clock
    leaveit6: ["street", "LEAVE it! Lulu! Leave it like THAT!"],
    // 6.10 (whispered; nothing comes after it)
    goodnight6: ["lulu", "Good night, Mrs. Adler."],
});
