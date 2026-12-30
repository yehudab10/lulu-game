// features/fivemin/choice.js — WHAT SHE CAN ANSWER. A few words on the picture, in the look of the talk (talk.js): a finger, 1 to 4, the arrows and Enter, a pad's cross and A. No clock, no heading, nothing already marked.
//   ask([[id, "words"], …], { spots: [{ id, at: Vector3 }] }) → Promise<id>       spots: ✋ on a thing in the picture (also reached with the arrows); pick(id) answers from outside; drop() takes it away unanswered
// The words are lines.js › ANSWER. What Lulu then says is an ordinary line, said by the beat.
import * as THREE from "three";
import { ctx } from "../../core/ctx.js";
import { input } from "../../input.js";
import { iconEl } from "../../core/icons.js";
let A = null, el = null; export let last = null;
const _v = new THREE.Vector3();
function box() {
    if (el) return el; const st = document.createElement("style");
    st.textContent = `#smAsk{position:fixed;inset:0;pointer-events:none;z-index:31;font:600 20px/1.2 Fredoka,system-ui,sans-serif}
#smAsk .row{position:absolute;left:50%;transform:translateX(-50%);bottom:calc(env(safe-area-inset-bottom,0px) + 26px);display:flex;gap:12px;justify-content:center;width:max-content;max-width:calc(100vw - 32px);flex-wrap:wrap}
#smAsk button{pointer-events:auto;font:inherit;color:#fdf6e6;background:rgba(8,12,22,.72);border:0;border-radius:16px;min-height:56px;padding:12px 24px;margin:0;cursor:pointer;text-align:center;text-wrap:balance;opacity:0;transform:translateY(8px);transition:opacity .22s,transform .22s,box-shadow .12s,background .12s;touch-action:manipulation;-webkit-tap-highlight-color:transparent}
#smAsk.on button{opacity:1;transform:none}#smAsk button.lit{box-shadow:0 0 0 3px #fdf6e6;background:rgba(8,12,22,.88)}#smAsk button:active{background:rgba(52,60,80,.9)}#smAsk .mute{font-style:italic;color:rgba(253,246,230,.86)}
#smAsk .spot{position:absolute;min-height:52px;width:52px;padding:0;border-radius:50%;display:grid;place-items:center;margin:-26px 0 0 -26px;background:rgba(8,12,22,.55)}#smAsk .spot svg{display:block}
@media (max-aspect-ratio:1/1){#smAsk .row{flex-direction:column;width:min(420px,calc(100vw - 40px));bottom:calc(env(safe-area-inset-bottom,0px) + 34px)}}
@media (min-aspect-ratio:1/1) and (max-width:900px){#smAsk .row{flex-wrap:nowrap;gap:9px;bottom:calc(env(safe-area-inset-bottom,0px) + 16px)}#smAsk button{font-size:17px;padding:10px 16px;min-height:52px}}`;
    document.head.appendChild(st); el = document.createElement("div"); el.id = "smAsk"; document.body.appendChild(el); return el;
}
export const asking = () => !!A;
/** Where in the picture the thing a hand is on is: -1 … 1 across, more is outside. */
export const across = id => { const s = A && A.spots.find(q => q.id === id); return s && s.x != null ? s.x : 9; };
/** A press counts by now. */
export const ready = () => !!A && A.t > 0.25;
/** o.quick: seconds before a press counts (a finger that was still on the gas shouldn't answer) */
export function ask(list, o = {}) {
    drop(); const b = box(); b.innerHTML = ""; const row = document.createElement("div"); row.className = "row"; b.appendChild(row); last = null; const all = [];
    const put = (id, text, to, cls) => { const q = document.createElement("button"); q.type = "button"; q.dataset.id = id; q.className = cls || ""; q.textContent = text; const press = e => { e.preventDefault(); if (ready()) pick(id); }; q.addEventListener("click", press); q.addEventListener("pointerup", e => { if (e.pointerType === "touch") press(e); });      // (a second finger, while the first is still on the gas, never makes a click)
         to.appendChild(q); all.push({ id, q }); return q; };
    for (const [id, text, mute] of list) put(id, text, row, mute ? "mute" : ""); const spots = (o.spots || []).map(s => { const q = put(s.id, "", b, "spot"); q.setAttribute("aria-label", s.says || "Sit down"); q.appendChild(iconEl("hand", { size: 32 })); return { ...s, q }; });          // (drawn, the same hand as on the game's own buttons)
    return new Promise(res => { A = { all, n: list.length, spots, res, t: 0, i: -1, quick: o.quick ?? 0.5 }; addEventListener("keydown", digit); requestAnimationFrame(() => { if (A) b.classList.add("on"); }); });
}
const digit = e => { const n = +e.key; if (A && !ctx.paused && A.t > A.quick && n >= 1 && n <= A.n) { e.preventDefault(); pick(A.all[n - 1].id); } };
export function pick(id) { if (!A) return; const a = A; drop(); last = id; a.res(id); }
export function drop() { if (!A) return; A = null; removeEventListener("keydown", digit); if (el) { el.classList.remove("on"); el.innerHTML = ""; } }
const light = i => { A.i = i; A.all.forEach((a, k) => a.q.classList.toggle("lit", k === i && input.device !== "touch")); };
/** Every frame, by the place it belongs to: the story's time. */
export function tick(dt) {
    if (!A || ctx.paused) return; A.t += dt; const P = input.pressed, w = innerWidth, h = innerHeight; for (const s of A.spots) { _v.copy(s.at).project(ctx.camera); const on = _v.z < 1 && Math.abs(_v.x) < 2; s.x = _v.z < 1 ? _v.x : 9; /* (the picture is still on its way there when the answers come: the hand waits at its edge) */ s.q.style.display = on ? "" : "none"; s.q.style.left = Math.max(34, Math.min(w - 34, (_v.x + 1) / 2 * w)) + "px"; s.q.style.top = Math.max(120, Math.min(h * 0.72, (1 - _v.y) / 2 * h)) + "px"; }
    if (A.t < A.quick) return; const n = A.all.length, step = P.down || P.navRight || P.right ? 1 : P.up || P.navLeft || P.left ? -1 : 0;
    if (step) light(A.i < 0 ? (step > 0 ? 0 : A.n - 1) : (A.i + step + n) % n); else if ((P.confirm || P.interact) && A.i >= 0) pick(A.all[A.i].id); else if (P.confirm || P.interact) light(0);
    P.confirm = P.interact = P.up = P.down = P.navLeft = P.navRight = false;
}
