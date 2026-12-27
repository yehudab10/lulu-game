// features/space/after/paper.js: 🗞️ the Midwood Shmooze has a story with her in it: the board on the sidewalk (with a drawing) and the group chat, for a few days.
import { ctx } from "../../../core/ctx.js";
import * as NB from "../../careers/newsboard.js";
import { CHAT_EXTRA } from "../../react/index.js";
import * as R from "./rules.js";
import { TUNE, PAPER, BY } from "./after-data.js";
import { P } from "./people.js";

/** The story now: [head, text] | null. Made once a trip, the same as long as it's news. */
let made = { n: 0, s: null }; export function story() {
    if (P.quiet() || !R.fresh(P.S.last, TUNE.paper, P.now())) return null; const l = P.S.last; if (made.n === l.n) return made.s; const F = R.pools(l).filter(k => PAPER[k]);
    // (the same way a second time: another drawer that fits, so the paper isn't the same twice in a row)
    const k = F[l.n === 1 ? 0 : l.n % F.length]; made = { n: l.n, s: PAPER[k][l.n % PAPER[k].length] }; return made.s;
}
let pic = null;
/** The paper's own drawing: a round pot under three tablecloths, coming down over a fence and a cow. */
function draw() {
    if (pic) return pic.complete ? pic : null; const c = document.createElement("canvas"); c.width = 360; c.height = 240; const g = c.getContext("2d"), G = g.createLinearGradient(0, 0, 0, 240); G.addColorStop(0, "#9FC4D8"); G.addColorStop(1, "#F4E6C8"); g.fillStyle = G; g.fillRect(0, 0, 360, 240);
    g.fillStyle = "#8DA468"; g.fillRect(0, 196, 360, 44); g.strokeStyle = "#5B4638"; g.lineWidth = 3; for (let x = 6; x < 360; x += 34) { g.beginPath(); g.moveTo(x, 184); g.lineTo(x, 212); g.stroke(); } g.beginPath(); g.moveTo(0, 191); g.lineTo(360, 191); g.moveTo(0, 202); g.lineTo(360, 202); g.stroke();
    for (const [x, y, r, a] of [[112, 62, 46, -0.28], [180, 44, 50, 0], [248, 62, 46, 0.28]]) { g.strokeStyle = "#4A4A4A"; g.lineWidth = 1.4; for (const s of [-1, 0, 1]) { g.beginPath(); g.moveTo(x + s * r * 0.9, y + 8); g.lineTo(180, 128); g.stroke(); } g.save(); g.translate(x, y); g.rotate(a); g.beginPath(); g.moveTo(-r, 10); g.quadraticCurveTo(-r * 0.8, -r * 0.8, 0, -r * 0.8); g.quadraticCurveTo(r * 0.8, -r * 0.8, r, 10); for (let i = 0; i < 4; i++) g.quadraticCurveTo(r - (i + 0.5) * r / 2, 0, r - (i + 1) * r / 2, 10); g.closePath(); g.fillStyle = "#F8F2E4"; g.fill(); g.clip(); g.fillStyle = "rgba(200,60,45,0.55)"; for (let i = -4; i < 4; i++) { g.fillRect(i * 16, -60, 8, 90); g.fillRect(-60, i * 16, 120, 8); } g.restore(); }
    g.fillStyle = "#F6EEDC"; g.beginPath(); g.ellipse(180, 152, 34, 26, 0, 0, 7); g.fill(); g.fillStyle = "#D8432E"; g.fillRect(147, 156, 66, 8); g.fillStyle = "#23303A"; g.beginPath(); g.arc(180, 143, 8, 0, 7); g.fill(); g.strokeStyle = "#23303A"; g.lineWidth = 2; g.beginPath(); g.ellipse(180, 152, 34, 26, 0, 0, 7); g.stroke();
    g.fillStyle = "#F4EFE2"; g.fillRect(282, 196, 34, 16); g.fillRect(312, 188, 13, 12); g.fillStyle = "#3A3230"; g.fillRect(288, 196, 10, 9); g.fillRect(304, 202, 8, 10); for (const x of [285, 293, 306, 312]) g.fillRect(x, 212, 3, 10); pic = new Image(); pic.src = c.toDataURL("image/jpeg", 0.82); return null;
}
export function wire() {
    // (she goes first: a girl from the avenue beats an alderman; but a story about HER own trouble is the bigger one)
    const trouble = () => { try { const f = ctx.scandal && ctx.scandal.front(); return !!(f && f.s && f.s.who === "lulu"); } catch (e) { return false; } };
    if (NB.FRONT) NB.FRONT.unshift(() => { const s = trouble() ? null : story(); return s ? { head: s[0], by: BY, column: false, pic: draw() } : null; });
    CHAT_EXTRA.push(day => { const s = story(); return s ? [{ day, who: "kvetchman", text: `${s[0].toUpperCase()}. ${s[1]}`, paper: true }] : []; });
}
export const paperDebug = { story, draw, forget() { made = { n: 0, s: null }; } };
