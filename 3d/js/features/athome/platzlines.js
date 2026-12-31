// features/athome/platzlines.js — WHAT'S SAID IN 4.1 AND 4.2 (season 2, chapter 4; docs/next/home/platz.md). id: [who, words]; they go into the story's own list as soon as this file is loaded. Words change here and nowhere else.
import { fade } from "../fivemin/stage.js";
import { SAY, WHO } from "../fivemin/lines.js";
WHO.platz ||= ["PLATZ", "#d9c7a0"]; WHO.nurse ||= ["NURSE", "#a9d8e0"];
Object.assign(SAY, {
    // 4.1 Four minutes
    fourminutes4: ["platz", "You have four minutes. Please don't lean on that."], signinfront: ["lulu", "There's a sign in front of my house. It took everybody's car."], whatisitfor: ["platz", "What is it for?"], idontknow4: ["lulu", "I don't know! That's why I came!"], itdoesntsay: ["platz", "It doesn't say."], youdrive: ["platz", "You drive. I look."],
    // 4.2 Six thirty-eight · Double-parked
    standhere: ["platz", "Stand here, please. Look like a car."], everyevening: ["nurse", "Every evening there's a spot! I'm so lucky!"], sixfortyone: ["platz", "It's six forty-one. Get in, please."], doubleparked: ["platz", "I was double-parked."] });
/** A scene of this chapter is over: it goes dark. o.then: what comes next begins in the dark (ch10.js) · o.empty: a trial, and it's light again */
export function leaves(o, secs = 0.8) { if (!o.then && !o.empty) return; void fade(1, secs).then(() => { if (o.then) o.then(); else { o.empty(); fade(0, 0.6); } }); }
