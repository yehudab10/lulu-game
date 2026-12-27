// features/story/main.js — the first file of 3d/story.html: is this the website, is the switch on, can this device draw? Then the stage.
import { storyAllowed } from "./gate.js";
if (!storyAllowed()) location.replace("./");
else {
    let ok = false; try { ok = !!document.createElement("canvas").getContext("webgl2"); } catch (e) { /* no */ }
    if (!ok) { document.getElementById("veil").style.opacity = 0; const n = document.getElementById("note"); n.textContent = "This browser can't show the story."; n.classList.add("on"); }
    else import("./stage.js").then(m => m.open()).catch(e => { console.error("[story]", e); const n = document.getElementById("note"); n.textContent = "The story didn't arrive. Tap to try again."; n.classList.add("on"); n.style.pointerEvents = "auto"; addEventListener("pointerup", () => location.reload()); addEventListener("keydown", () => location.reload()); });
}
