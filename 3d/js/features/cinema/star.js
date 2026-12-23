// features/cinema/star.js — 🌟 THE WAY UP, down the stairs: Getzel, who makes the pictures (in the basement), hangs round the lobby with a megaphone. An extra in the next film, then a
// line, then the poster. She goes and SEES it: the room notices who's sitting in it, and that night is what makes her better known (ctx.broadway.seen: one fame for all of show business).
// It pays half a sandwich. THE SAVE (store "cinema"): star { r: how far she's got, n: shoots } · part { film: { r, k, p (premiere seen) } } · poster { film, pose, n }
import { ctx, emit } from "../../core/ctx.js";
import { saveSoon, shared } from "../../core/save.js";
import { spawnPerson } from "../../core/people.js";
import { portrait } from "../meta/portraits.js";
import { applause } from "../broadway/sound.js";
import { wear } from "../broadway/onstage.js";
import { H, STAR, ORDER } from "./data.js";
import { nextStart } from "./clock.js";
import { reel, POSTERS } from "./films/index.js";
import { PARTS } from "./films/parts.js";
import { M as MATES } from "./friends.js";
import { SFX } from "./score.js";
import { shoot } from "./shoot.js";
import { S } from "./state.js";
const WHO = "Getzel, who makes the pictures", pick = L => L[Math.floor(Math.random() * L.length)];
const L = {
    label: "📣 Talk to the man with the megaphone", first: "You haven't SEEN one yet? How can you be in it if you don't know how it ends? It ends fine. Go. Sit.",
    open: { 1: f => `YOU. You've got a face! I need somebody to walk through "${f}". Just walk. People can't walk, you know. They think they can.`, 2: f => `That WALK! I got a letter about that walk. "${f}" needs somebody to SAY something. Four, five words. I wrote them myself, on a napkin.`, 3: f => `They're asking who you are. That's the worst thing that can happen to a poster: it hasn't got you on it. "${f}". Come down, bring your face.` },
    fame: f => `Wait. You're the RADIATOR! From the Schmaltz! Forget walking. In "${f}" you get a LINE.`, again: f => `You're on every wall I've got. You want a new poster for "${f}"? The old one has a mustache on it. Somebody drew it. It was me.`,
    off: "She walked off! In the middle! …Leave the camera running. That was the best thing today.", pay: "Pay? Half a sandwich. It's MY sandwich. You want the half with the pickle?", opts: ["Come down and do it", "What does it pay?", "Not now"],
    done: { 1: f => `You're in it! I cut it myself. With scissors. Next time "${f}" is on, sit down and look for you.`, 2: f => `You SPOKE. In a PICTURE. My mother will ask who that is. Next time "${f}" is on: sit in the middle.`, 3: f => `It's drying. Next time "${f}" is on, it's hanging right there. With your NAME. I spelled it.` },
    seen: { 1: ["Hey. HEY. That's HER! She's sitting HERE!", "Wait, go back! That was the lady from row D!"], 2: ["She TALKED! In the PICTURE! And now she's just SITTING there!", "Say it again! Say the line! No? Not even once?"], 3: ["That's her on the POSTER! Don't look. LOOK!", "I'm sitting near the poster! I'm calling my sister!"] },
};
export const rung = f => (S.part && S.part[f] ? S.part[f].r : 0);
/** What he'd shoot now: { film, rung, how: "open" | "fame" | "again" }. Pure but for the clock. */
export function offer(next = nextStart().film, fame = ctx.broadway && ctx.broadway.fame ? ctx.broadway.fame() : 0) {
    const r = (S.star && S.star.r) || 0; if (!r && fame >= STAR.known) return { film: next, rung: 2, how: "fame" };
    const L_ = [next, ...ORDER.filter(f => f !== next)], f = L_.find(q => rung(q) < 3) || next; return rung(f) >= 3 ? { film: f, rung: 3, how: "again" } : { film: f, rung: Math.min(3, Math.max(r + 1 > 3 ? 3 : r + 1, 1)), how: "open" };
}
export function build(rt, B) {
    const p = rt.person("getzel", "npcMan", { x: 4.3, z: H.zw - 1.0, ry: Math.PI + 0.5 }, { name: WHO, collide: true, colors: { Top: "#6A3E12", Bottom: "#2A2A34", Hair: "#8A8A92" } }); wear(p.p, [["scarf", "#C62828"], ["cap", "#4E6A8A"], "tash"]);
    rt.hot({ id: "getzel", x: 4.0, z: H.zw - 1.9, r: 1.4, who: "getzel", label: L.label, action: r => talk(r, B) }); hang(rt, B);
}
async function talk(rt, B) {
    const person = rt.byId.getzel, say = (s, e = "📣") => rt.say(WHO, s, { emoji: e, person }); if (!S.nights) return say(L.first); const o = offer(), T = reel(o.film).title; let i = await rt.choose(WHO, (o.how === "open" ? L.open[o.rung] : L[o.how])(T), L.opts, { emoji: "📣", person }); if (i === 1) { i = (await rt.choose(WHO, L.pay, [L.opts[0], L.opts[2]], { emoji: "🥪", person })) === 0 ? 0 : 2; } if (i !== 0) return; return doShoot(rt, B, o);
}
export async function doShoot(rt, B, o) {
    const r = await shoot(rt, B, o); if (!r) { if (!rt.disposed) await rt.say(WHO, L.off, { emoji: "📣", person: rt.byId.getzel }); return null; } S.star = S.star || { r: 0, n: 0 }; S.star.r = Math.max(S.star.r, o.rung); S.star.n++; S.part = S.part || {}; const was = S.part[o.film] || { r: 0, k: 0, p: 0 }; S.part[o.film] = { r: Math.max(was.r, o.rung), k: r.k, p: 0 }; if (o.rung === 3) { S.poster = { film: o.film, pose: r.pose, n: ((S.poster && S.poster.n) || 0) + 1 }; } saveSoon(); emit("cinema:shot", { film: o.film, rung: o.rung, k: r.k }); emit("stat", { id: "filmParts", n: 1 }); hang(rt, B); if (rt.disposed) return; await rt.say(WHO, L.done[o.rung](reel(o.film).title), { emoji: "🎬", person: rt.byId.getzel }); return r;
}
// ── in the film ──
const me = rt => { const k = rt.lulu.obj.userData.personKey || "luluPerson", h = shared.get().luluHair; return spawnPerson(k, { plain: true, colors: h ? { Hair: h } : null }); };
const mateLook = m => { const w = m.who; return spawnPerson(w && w.pk ? w.pk : "luluPerson", { plain: true, colors: w && w.hc ? { Hair: w.hc } : null, outfit: w && w.ot && ctx.clothes ? ctx.clothes.decode(w.ot) : false }); };
export function tick(rt, B, o, dt) {
    const mine = B.role = o.film ? rung(o.film) : 0, f = B.film; if (!f || !B.fid || B.fid === "pre") return;
    // (who's in the house and in this picture: her first, then the others, each phone the same way round for itself)
    if ((B.castT = (B.castT || 0) - dt) <= 0 || B.castOf !== f) { B.castT = 0.7; const L_ = mine ? [{ rung: mine, name: "Lulu", make: () => me(rt), k: "me" }] : []; for (const [p, m] of MATES) if (m.role && p.obj.parent) L_.push({ rung: m.role, name: (m.who && m.who.name) || "A friend", make: () => mateLook(m), k: m.who ? m.who.uid : "?" }); L_.length = Math.min(3, L_.length); const key = L_.map(q => q.k + q.rung).join(); if (key !== (B.castOf === f ? B.castKey : "")) { B.castKey = key; try { f.recast(L_); } catch (e) { f.recast([]); console.error("[cinema] recast", e); } for (const h of f.hers) B.names[h.id] = f.F.cast[h.id]; } B.castOf = f; }
    // the first time she sees herself up there, everybody else sees her down here
    const P = S.part && S.part[o.film]; if (mine && P && !P.p && B.seated && !B.seat.balcony && o.phase === "film") { const t1 = bestAt(o.film, P.r); if (o.t > t1 + 1.9 && o.t < t1 + 6) { P.p = 1; const a = STAR.rungs[P.r - 1], d = ctx.broadway && ctx.broadway.seen ? ctx.broadway.seen(a.gain * (P.k || 0.6), a.cap) : 0; saveSoon(); const q = rt.lulu.obj.position; B.turn = { t: 0, d: 4.5, k: 1.6, x: q.x, z: q.z }; B.cap.say("Everybody", pick(L.seen[P.r]), 3.4, "#FFE082"); applause(3, 0.7); SFX.gasp && SFX.gasp(); B.premiere = { film: o.film, r: P.r, fame: d }; if (P.r === 3 && ctx.decor && ctx.decor.grant) ctx.decor.grant("art", "dent_poster"); emit("cinema:premiere", B.premiere); } }
}
/** The second of the best thing she does in it. */
export const bestAt = (id, r) => PARTS[id][r].cuts[0][0];

// ── on the wall ──
const ART = { cv: null, key: "", wait: null };
/** Her poster, drawn once a look (a canvas), or null while there's none / it isn't ready. */
export function poster(done) {
    const P = S.poster; if (!P || !POSTERS[P.film]) return null; const s2 = shared.get(), key = [P.film, P.pose, P.n, s2.luluHairStyle, s2.luluHair].join(); if (ART.key === key && ART.cv) return ART.cv; if (ART.wait !== key) { ART.wait = key; portrait(s2.luluHairStyle ? "luluPerson_" + s2.luluHairStyle : "luluPerson", { colors: s2.luluHair ? { Hair: s2.luluHair } : null, size: 360, yaw: { hero: 0.5, soup: 0, far: -0.75 }[P.pose] || 0.3, frame: 0.3 }).then(u => { if (!u) return; const im = new Image(); im.onload = () => { ART.cv = paint(P, im); ART.key = key; if (done) done(ART.cv); }; im.src = u; }); } return null;
}
function paint(P, im) {
    const c = document.createElement("canvas"); c.width = 512; c.height = 748; const g = c.getContext("2d"), w = c.width, h = c.height; POSTERS[P.film](g, w, h); const q = g.createRadialGradient(w / 2, h * 0.55, w * 0.1, w / 2, h * 0.55, w * 0.62); q.addColorStop(0, "rgba(255,236,170,.95)"); q.addColorStop(0.6, "rgba(255,190,90,.55)"); q.addColorStop(1, "rgba(255,190,90,0)"); g.fillStyle = q; g.fillRect(0, h * 0.22, w, h * 0.7); g.save(); g.translate(w / 2, h * 0.57); g.rotate({ hero: -0.06, soup: 0, far: 0.07 }[P.pose] || 0); const z = w * 0.94; g.shadowColor = "rgba(20,8,20,.75)"; g.shadowBlur = 22; g.drawImage(im, -z / 2, -z / 2, z, z); g.restore();
    const b = g.createLinearGradient(0, h * 0.74, 0, h); b.addColorStop(0, "rgba(16,6,16,0)"); b.addColorStop(0.45, "rgba(16,6,16,.92)"); b.addColorStop(1, "rgba(16,6,16,1)"); g.fillStyle = b; g.fillRect(0, h * 0.74, w, h * 0.26); g.textAlign = "center"; g.textBaseline = "middle"; for (const [s, y, k, col] of [["and with", 0.845, 0.028, "#F3E3C2"], ["LULU", 0.9, 0.095, "#FFE082"], [{ hero: "she was in the building", soup: "she also had the soup", far: "she's looking at the bus" }[P.pose] || "", 0.962, 0.03, "#FFFFFF"]]) { g.font = `700 ${k * h}px Georgia, serif`; g.fillStyle = col; g.fillText(s, w / 2, y * h); } return c;
}
/** The lobby: her film's frame has her on it. */
export function hang(rt, B) {
    const P = S.poster, D = B.D; if (!P || !D.posters) return; const put = c => { if (rt.disposed || !c) return; const m = D.posters[P.film], g = m.material.map.image.getContext("2d"); g.drawImage(c, 0, 0, m.material.map.image.width, m.material.map.image.height); m.material.map.needsUpdate = true; B.hung = P.film; }; for (const f in D.posters) if (f !== P.film && B.hung === f) { const m = D.posters[f], i = m.material.map.image; POSTERS[f](i.getContext("2d"), i.width, i.height); m.material.map.needsUpdate = true; } const c = poster(put); if (c) put(c);
}
