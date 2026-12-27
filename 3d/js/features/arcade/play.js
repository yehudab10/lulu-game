// features/arcade/play.js — WHILE A MACHINE HAS HER (the owner plays on a touch screen: an iPhone, a car's browser):
//   • the walk's controls are GONE — the touch stick, the jump pad, the pedals, the room's ✋ / 🚪 — so the whole picture is
//     the game's (the left half too); she's out of the picture (the camera is her eyes); one ✕ STEP AWAY button (touch),
//     ○ / Esc on a pad / keys; at the prize wall a 🎁 TRADE button too. All of it back the moment she steps away.
//   • THE SCOREBOARD: one big strip at the top while she plays — the game's own numbers (score, time / balls, tickets so far,
//     today's best), the controls said ONCE in a few words for the device in her hands (touch words on touch), a "+2" that
//     pops where she can see it, and at the end what she scored + the tickets the machine paid ON TO HER CARD.
// No pop-up: nothing here waits for a press; it's the HUD's own layer (pointer-events: none — taps go to the game).
import { css, on } from "../../core/ctx.js";
import { input, addTouchButton } from "../../input.js";

css("arcadeplay", `
@media (max-aspect-ratio: 1/1) { body.touch.arcade-play #touchExtra { bottom: max(20px, env(safe-area-inset-bottom)); } }          /* (in the corner: halfway up it stood right where a thumb taps "left" in the dance, and she walked out of the game) */
body.arcade-play #stickZone, body.arcade-play #footPad, body.arcade-play #touch .pedals,
body.arcade-play #touchExtra > button:not(#tx_arcAway):not(#tx_arcTrade), body.arcade-play .prompt, body.arcade-play #prompt { display: none !important; }
body.arcade-play #slot-right .int-meter, body.arcade-play #padHint { display: none !important; }
#arcBoard { position: fixed; left: 50%; top: calc(8px + env(safe-area-inset-top, 0px)); transform: translateX(-50%); z-index: 40; pointer-events: none;
  display: none; flex-direction: column; align-items: center; gap: 6px; width: max-content; max-width: calc(100vw - 150px); font-family: var(--font); }
body.arcade-play #arcBoard.on { display: flex; }
body.arcade-play #tripLabel { visibility: hidden !important; }      /* (the scoreboard hangs where the street sign / the room's plaque is) */
#arcBoard .row { display: flex; gap: 6px; flex-wrap: nowrap; justify-content: center; }
#arcBoard .cell { background: rgba(20,10,40,.86); border: 2px solid var(--ac, #FF4F9A); border-radius: 12px; padding: 2px 10px 3px; min-width: 52px;
  text-align: center; color: #fff; box-shadow: 0 0 12px rgba(255,79,154,.35); }
#arcBoard .cell b { display: block; font-size: 24px; line-height: 1.05; font-weight: 800; color: var(--ac, #FFE14F); font-variant-numeric: tabular-nums; }
#arcBoard .cell.long b { font-size: 15px; line-height: 1.65; } @media (min-width: 521px) { #arcBoard .cell.long b { white-space: nowrap; } } @media (max-width: 520px) { #arcBoard .cell.long b { line-height: 1.1; } }      /* (a prize's whole name: "Winter scarf (for a pet)" lay on her coins on a sideways phone) */
#arcBoard .cell small { display: block; font-size: 10px; font-weight: 700; letter-spacing: .08em; opacity: .85; text-transform: uppercase; }
#arcBoard .how { background: rgba(255,248,238,.93); color: #2B1B2E; border-radius: 999px; padding: 3px 14px; font-weight: 700; font-size: 14px;
  white-space: nowrap; transition: opacity .8s; max-width: calc(100vw - 150px); overflow: hidden; text-overflow: ellipsis; }
#arcBoard .how.gone { opacity: 0; }
#arcPop { position: fixed; left: 50%; top: 38%; transform: translate(-50%, -50%); z-index: 41; pointer-events: none; font: 900 54px var(--font);
  color: #FFE14F; text-shadow: 0 0 14px #FF4F9A, 0 3px 0 #3B1E5C; opacity: 0; }
#arcPop.go { animation: arcPop 1s ease-out both; }
@keyframes arcPop { 0% { opacity: 0; transform: translate(-50%, -30%) scale(.6); } 15% { opacity: 1; transform: translate(-50%, -50%) scale(1.15); }
  70% { opacity: 1; transform: translate(-50%, -80%) scale(1); } 100% { opacity: 0; transform: translate(-50%, -110%) scale(.95); } }
#arcEnd { position: fixed; left: 50%; top: 30%; transform: translateX(-50%); z-index: 41; pointer-events: none; display: none; text-align: center;
  background: rgba(20,10,40,.92); border: 3px solid #FFE14F; border-radius: 20px; padding: 10px 22px 12px; color: #fff; font-family: var(--font);
  box-shadow: 0 0 28px rgba(255,225,79,.45); max-width: calc(100vw - 40px); }
#arcEnd.on { display: block; animation: arcIn .25s ease-out both; }
#arcEnd .t { font-size: 15px; font-weight: 800; letter-spacing: .1em; color: #6FE3FF; }
#arcEnd .s { font-size: 30px; font-weight: 900; }
#arcEnd .k { font-size: 24px; font-weight: 900; color: #FFE14F; }
#arcEnd .c { font-size: 14px; font-weight: 700; opacity: .9; }
#arcEnd .l { font-size: 16px; font-weight: 800; color: #FFFFFF; font-style: italic; margin: 2px 0 4px; }
@keyframes arcIn { from { opacity: 0; transform: translate(-50%, 10px) scale(.92); } to { opacity: 1; transform: translateX(-50%) scale(1); } }
#arcPow { position: fixed; right: calc(14px + env(safe-area-inset-right, 0px)); top: 50%; transform: translateY(-50%); z-index: 40; pointer-events: none;
  width: 26px; height: min(46vh, 240px); border-radius: 14px; background: rgba(20,10,40,.86); border: 3px solid #fff; display: none; overflow: hidden; }
#arcPow.on { display: block; }
#arcPow .z { position: absolute; left: 0; right: 0; background: rgba(124,255,107,.45); border-top: 2px solid #7CFF6B; border-bottom: 2px solid #7CFF6B; }
#arcPow .f { position: absolute; left: 3px; right: 3px; bottom: 3px; border-radius: 8px; background: #FF4F9A; }
#arcPow .f.in { background: #7CFF6B; }
#arcPow::after { content: "POWER"; position: absolute; left: 50%; bottom: 9px; transform: translateX(-50%) rotate(180deg); writing-mode: vertical-rl; letter-spacing: 1.5px; font: 800 13px/1 var(--font); color: #fff; text-shadow: 0 0 3px #1D1530, 0 0 3px #1D1530; }          /* (it stands on its side: across, the bar cut it to "OWE") */
#arcArrows { position: fixed; inset: 0; z-index: 39; pointer-events: none; display: none; }
body.arcade-play #arcArrows.on { display: block; }
#arcArrows i { position: absolute; font: 900 44px var(--font); font-style: normal; color: rgba(255,255,255,.5); text-shadow: 0 0 10px #FF4F9A; }
#arcArrows .l { left: 18px; top: 50%; transform: translateY(-50%); } #arcArrows .r { right: 110px; top: 50%; transform: translateY(-50%); }
#arcArrows .u { left: 50%; top: 22%; transform: translateX(-50%); } #arcArrows .d { left: 50%; bottom: 14px; transform: translateX(-50%); }
@media (max-width: 520px) { #arcBoard { max-width: calc(100vw - 24px); top: calc(60px + env(safe-area-inset-top, 0px)); } #arcBoard .cell b { font-size: 20px; } #arcBoard .cell { min-width: 44px; padding: 2px 7px; } #arcBoard .how { font-size: 13px; white-space: normal; text-align: center; border-radius: 14px; line-height: 1.25; } }
`);

const B = { el: null, row: null, how: null, key: "", howKey: "", howT: 0, on: false, pop: null, end: null, endT: 0, playing: () => false, trading: () => false };
function dom() {
    if (B.el) return;
    B.el = document.createElement("div"); B.el.id = "arcBoard";
    B.row = document.createElement("div"); B.row.className = "row";
    B.how = document.createElement("div"); B.how.className = "how";
    B.el.append(B.row, B.how); document.body.appendChild(B.el);
    B.pop = document.createElement("div"); B.pop.id = "arcPop"; document.body.appendChild(B.pop);
    B.end = document.createElement("div"); B.end.id = "arcEnd"; document.body.appendChild(B.end);
}
let buttons = false;
/** Once: the ✕ STEP AWAY + 🎁 TRADE touch buttons (the input's own column: they fire ○ back / ✋). */
export function playButtons(playing, trading) {
    B.playing = playing; B.trading = trading;
    if (buttons) return;
    buttons = true;
    addTouchButton({ id: "arcAway", emoji: "✕", label: "STEP AWAY", action: "back", visible: () => !!B.playing() });
    addTouchButton({ id: "arcTrade", emoji: "🎁", label: "TRADE", action: "interact", visible: () => !!B.trading() });
}
/** She's at a machine (true) or not: the body class that hides the walk's controls + shows the board. */
export function atMachine(on) {
    dom();
    if (on === B.on) return;
    B.on = on;
    document.body.classList.toggle("arcade-play", on);
    if (!on) { boardOff(); power(null); arrows(false); }
}
// (out of the room by any other way, the title screen, an arrest: the machine's look goes with it. It stayed, and with it no stick and no pedals on a phone until a reload)
on("state", ({ to }) => { if (to !== "interior" && B.on) atMachine(false); });
export const esc = s => String(s).replace(/[&<>]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]));
/** The scoreboard's numbers: [[label, value, colour?], …] (the game's own: score, time / balls, tickets so far, best). */
export function cells(list, color = "#FF4F9A") {
    dom();
    const k = JSON.stringify(list) + color;
    if (k === B.key) return;
    B.key = k;
    B.row.innerHTML = (list || []).map(([l, v, c]) => `<div class="cell${String(v).length > 12 ? " long" : ""}" style="--ac:${c || color}"><b>${esc(v)}</b><small>${esc(l)}</small></div>`).join("");
    show();
}
/** The controls, in a few words for the device in her hands — said once (it fades after a few seconds; a new line shows).
 *  HTML: the key caps are little spans. A friend's name in it is escaped by whoever writes the line. */
export function how(text) {
    dom();
    const h = !text ? "" : typeof text === "string" ? text : input.device === "touch" ? text.touch : input.device === "gamepad" ? text.pad : text.keys;
    if (h !== B.howKey) { B.howKey = h; B.how.innerHTML = h || ""; B.how.classList.toggle("gone", !h); B.howT = performance.now(); show(); }
    else if (h && performance.now() - B.howT > 6000 && !B.how.classList.contains("gone")) B.how.classList.add("gone");
}
/** The power meter (hold-and-let-go games): p 0..1 (null = gone), sweet = [lo, hi] — the green band she aims for. */
let powEl = null;
export function power(p, sweet = null) {
    if (!powEl) { powEl = document.createElement("div"); powEl.id = "arcPow"; powEl.innerHTML = '<div class="z"></div><div class="f"></div>'; document.body.appendChild(powEl); }
    const on = p != null && B.on;
    powEl.classList.toggle("on", on);
    if (!on) return;
    const z = powEl.firstChild, f = powEl.lastChild;
    if (sweet) { z.style.display = ""; z.style.bottom = `${sweet[0] * 100}%`; z.style.height = `${(sweet[1] - sweet[0]) * 100}%`; } else z.style.display = "none";
    f.style.height = `calc(${Math.max(2, p * 100)}% - 6px)`;
    f.classList.toggle("in", !!(sweet && p >= sweet[0] && p <= sweet[1]));
}
/** The dance pad's four tap zones on touch: faint arrows at the screen's edges (a tap goes to the game). */
let arrEl = null;
export function arrows(on) {
    if (!arrEl) { arrEl = document.createElement("div"); arrEl.id = "arcArrows"; arrEl.innerHTML = '<i class="l">◀</i><i class="r">▶</i><i class="u">▲</i><i class="d">▼</i>'; document.body.appendChild(arrEl); }
    arrEl.classList.toggle("on", !!on && input.device === "touch");
}
function show() { B.el.classList.toggle("on", !!B.row.children.length || !!B.howKey); }
export function boardOff() { if (B.el) { B.el.classList.remove("on"); B.key = ""; B.howKey = ""; B.row.innerHTML = ""; B.how.textContent = ""; } }
/** "+2" where she can see it. */
export function pop(text, color = "#FFE14F") {
    dom();
    B.pop.textContent = text; B.pop.style.color = color;
    B.pop.classList.remove("go"); void B.pop.offsetWidth; B.pop.classList.add("go");
}
/** The end: what she scored + the tickets the machine paid (already on her card). Goes by itself. */
export function endCard(title, score, tickets, card, line = "") {
    dom();
    B.end.innerHTML = `<div class="t">${esc(title)}</div><div class="s">${esc(score)}</div>${line ? `<div class="l">${esc(line)}</div>` : ""}<div class="k">+${esc(tickets)} 🎟️</div><div class="c">on your card: ${esc(card)} ${String(card) === "1" ? "ticket" : "tickets"}</div>`;
    B.end.classList.add("on");
    clearTimeout(B.endT); B.endT = setTimeout(() => B.end.classList.remove("on"), 3200);
}
/** Is the end card up? (the room's speech bubbles keep out from behind it meanwhile — index.js) */
export const endUp = () => !!(B.end && B.end.classList.contains("on"));
export function endOff() { if (B.end) { clearTimeout(B.endT); B.end.classList.remove("on"); } }
export const fmtN = n => Number(n || 0).toLocaleString("en-US");
