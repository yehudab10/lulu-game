// features/fivemin/waylines.js — WHICH WAY, IN WHOSE WORDS (wayword.js says them, spoken.js has them ready). Only names of lines: the words are in lines.js, each wording a line of its own and recorded whole.
const and = w => w.t - w.last < 14 && w.turned, block = w => w.turns > 1;          // ([id, when it's true]: only then. w: the Wayword)
export const SAYS = {
    mirel: { left: ["goleft", "makealeft", "wwnextl", "wwcornerl", ["wwandl", and]], right: ["goright", "makeright", "wwnextr", "wwcornerr", ["wwandr", and]], straight: ["wwgoing", "wwstraight", "wwtellyou"], missed: [["wwthatwas", block], "wwtheyalldo", "wwthatturn"], wrong: ["wwnotthis", "wwotherone"], round: ["wwotherway", "wwfromthere", "wwnohurry"], stop: ["wwhere", "wwheregood"], go: ["wwcango", "wwtellyou"], tol: ["wwtocornerl"], tor: ["wwtocornerr"] },
    lulu: { left: ["lwleftthink", "lwokayleft", "lwaleft"], right: ["lwrightknow", "lwokayright", "lwaright"], straight: ["lwstraight", "lwnotyet"], missed: ["lwmyturn", ["lwblock", block]], wrong: ["lwnotstreet"], round: ["lwotherway", "lwjusthere"] },
    accordion: { left: ["awleft3", "awslowleft"], right: ["awright3", "awslowright"], straight: ["awstraight3"], missed: ["awno3"], wrong: ["awnotthis"], round: ["awback3"], stop: ["awthere3"] },
};
/** Every line of whoever speaks. */
export const wayLines = (...who) => [...new Set(who.flatMap(w => Object.values(SAYS[w]).flat().map(q => (Array.isArray(q) ? q[0] : q))))];
