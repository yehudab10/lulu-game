// features/athome/halllines.js — WHAT'S SAID IN 5.1 TO 5.6 (season 2, chapter 5; docs/next/home/downthehall.md). id: [who, words]; they go into the story's own list as soon as this file is loaded. Words change here and nowhere else.
import { SAY, WHO } from "../fivemin/lines.js";
WHO.platz ||= ["PLATZ", "#d9c39a"];
Object.assign(SAY, {
    // 5.1 A piece of cake
    emptyapartment: ["lulu", "There's an apartment. On my floor. It's empty."], haveacar: ["platz", "I have a car."], justlook: ["lulu", "You could just look at it."], tuesdayfour: ["platz", "Tuesday at four. I'll look at it."],
    // 5.2 "Yours first."
    yoursfirst: ["platz", "Yours first, please. For comparison."], fourdegrees: ["platz", "Four degrees. Leave it."], itsstraight: ["platz", "It's straight. I wouldn't have guessed."], isthatonpurpose: ["platz", "Is that on purpose? Leave it."],
    // 5.3 Nine floorboards (yesplatz: spare, not said unless somebody needs it)
    couldyouhelp: ["platz", "Could you help me, please."], whatisthisfor: ["platz", "What is this for?"], yesplatz: ["platz", "Yes."],
    // 5.5 Shoes
    theodora: ["platz", "It's Theodora."], lulu5: ["lulu", "Lulu."], itwasontheform: ["platz", "Yes. It was on the form."], meetingtonight: ["platz", "At eight there's a meeting. It says all welcome."], nobodygoes: ["lulu", "Nobody goes to that."], itsayscake: ["platz", "It says there is cake."],
    // 5.6 The last button
    itsme5: ["lulu", "I just wanted to say…"],
});
export { SAY, WHO };
