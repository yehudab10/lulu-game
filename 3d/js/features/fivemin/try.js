// features/fivemin/try.js — ONE THING BY ITSELF, to put a real thumb on it: storymode.html?storymode=1&try=write (the cart and a street), &try=push (the cart, walking), &try=run (over parked cars), &try=soup (6.4, all of it). Straight into it, out with "Back to the game"; the story's own place, its facts and its save stay as they are.
import { ctx, addMenuItem, setState } from "../../core/ctx.js";
import * as H from "../../hud.js";
import * as stage from "./stage.js";
import { icon } from "../../core/icons.js";
const THINGS = { door: () => import("./comein.js"), write: () => import("./write.js"), push: () => import("./trail.js"), run: () => import("./overcars.js"), rope: () => import("./rope.js"), who: () => import("./thirtynine.js"), five: () => import("./rope.js").then(m => m.SETS.promise), soup: () => import("./soup.js").then(m => m.SETS.soup), out: () => import("./everybody.js"), rise: () => import("./lastrise.js"), tow: () => import("../athome/tow.js"), forty: () => import("../athome/forty.js"), button: () => import("../athome/newbutton.js"), graycar: () => import("../athome/graycar.js"), platz: () => import("../athome/platzdrive.js"), carspot: () => import("../athome/carspot.js"), doublepark: () => import("../athome/doublepark.js"), platzroom: () => import("../athome/platzroom.js").then(m => m.SETS.platzroom), sandwich: () => import("../athome/sandwich.js"), coldsoup: () => import("../athome/coldsoup.js"), thatone: () => import("../athome/thatone.js"), cake: () => import("../athome/cake.js") };
/** Which one this page was opened for: "door", "write", "push", "run", "rope", "five", "who", "soup", "out", "rise", "tow", "forty", "button", "graycar", "platz", "carspot", "platzroom", "doublepark", "sandwich", "thatone", "coldsoup", "cake", or "" for everything else there might be in the address. */
export const wanted = (() => { const q = new URLSearchParams(location.search), w = q.get("try"); return q.get("storymode") === "1" && Object.hasOwn(THINGS, w || "") ? w : ""; })();
/** In the place of the first page. door: back to the game */
export async function start(door) {
    stage.fade(1, 0); H.hideScreen(); addMenuItem("pause", { id: "title", order: 90, group: "exit", label: () => `${icon("home")} Back to the game`, action: door });
    try {
        const M = await THINGS[wanted](); await M.need(); if (ctx.state !== "title") return;
        await M.enter({ free: true, empty: () => H.showScreen("", [{ label: "Play it again", action: () => { H.hideScreen(); stage.fade(1, 0.5).then(() => setState("title")); } }, { label: "Back to the game", cls: "ghost", action: door }], { cls: "sm-title" }) }); stage.fade(0, 1.2);
    } catch (e) { console.error("[story] try", wanted, e); stage.fade(0, 0); door(); }
}
