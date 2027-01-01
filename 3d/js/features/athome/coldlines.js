// features/athome/coldlines.js — WHAT'S SAID IN CHAPTER 7 (docs/next/home/cold.md). id: [who, words]; they go into the story's own list as soon as this file is loaded. Words change here and nowhere else. Every line has its voice already.
import { SAY, WHO } from "../fivemin/lines.js";
import "./lines.js";
Object.assign(WHO, { sidewalk: WHO.sidewalk || ["SIDEWALK", "#d9c9b0"], neighbor: WHO.neighbor || ["NEXT DOOR", "#b9c7e6"] });
Object.assign(SAY, {
    // 7.1 Who's that?
    gotcake: ["peg", "She's got cake on her chin, love."], thatsme7: ["lulu", "That's ME."],
    // 7.2 "Stop helping!"
    gentle7: ["lulu", "I'm being GENTLE!"], stophelping: ["connie", "Stop HELPING!"], noleg: ["gus", "There's no leg on this end."],
    // 7.3 The edge
    foryoutoo: ["lulu", "It works for YOU?"], takehandsoff: ["peg", "Love. Take your hands off."],
    // 7.4 Uphill (goodevening7, 7b, 7c: three men at three dinners, with their mouths full)
    nojacket: ["ima", "You're out without a JACKET."], goodevening7: ["man", "Good evening."], goodevening7b: ["man", "Good evening."], goodevening7c: ["man", "Good evening."],
    // 7.5 "You do the left."
    needsweight: ["platz", "It needs weight. Up here."], dotheleft: ["platz", "No. You do the left."], pullyourhouse: ["lulu", "It's Lulu. We're pulling your house. So you know."], thankyou75: ["lulu", "Thank you."], hornsallowed: ["platz", "Horns are allowed."], aleg7: ["six", "This is a leg."], needaleg: ["six", "Now I need a leg."],
    // 7.6 Cold soup
    gottencold: ["ima", "It's gotten cold."], wholetime: ["lulu", "You walked the whole TIME?"], inthearea: ["ima", "I was in the area."], shouldbesix: ["ima", "There should be six."], itiseight: ["platz", "It is eight. There's a meeting."], clearatable: ["ima", "Go on up. Clear a table."],
    // 7.8 A "The big one."
    lobby6: ["kaminer", "Lobby."], thebigone: ["lulu", "The big one."], forthepainters: ["kaminer", "Are the painters here?"], thepaintersarehere: ["lulu", "Yes."], myhouse7: ["sidewalk", "That's my HOUSE!"], takeit7: ["peg", "Take it, love. It's yours."], goodnighther: ["neighbor", "Good night."], goodnighthis: ["sidewalk", "Good night."], didyouknow: ["platz", "Did you know?"], sinceyesterday: ["lulu", "Since yesterday."], didntshelikeit: ["peg", "Didn't she like it?"],
    // 7.8 B The chair (heresatable: through the floor)
    heresatable: ["ima", "Here's a table!"], needsdusting: ["gus", "It needs dusting. Thursdays. Leave the cars ON."], isthisaman: ["platz", "Seven o'clock tomorrow. I have two chairs."], oneminute7: ["lulu", "One minute."],
    // 7.8 C "Is anybody using this?"
    usingthis: ["ima", "Is anybody using this?"], sitalready: ["ima", "Sit. Everybody. It's cold already."],
});
