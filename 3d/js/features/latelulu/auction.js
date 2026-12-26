// features/latelulu/auction.js — 🔨 WHAT SHE LEFT, in the same ballroom, once Nebech has paid: her own things on the stage, one after the other, and the neighbors with their hands up. She sits at the back in a
// mustache and bids for her own ship. A press = her hand up; three quiet beats = gone. What she wins is hers again (ctx.estate.give), what she lets go is gone; half of the money reaches whoever collects for her.
import { wallet, saveSoon } from "../../core/save.js";
import { ctx, emit, on, hook } from "../../core/ctx.js";
import * as H from "../../hud.js";
import { rumble } from "../../input.js";
import { sfx, tone, noise } from "../interiors/fx.js";
import { film } from "../interiors/film.js";
import { STAGE, MIC } from "../gala/hall.js";
import { sign } from "../wallst/kit.js";
import { L, WHO, AUCTION as T } from "./data.js";
import * as M from "./sums.js";
import { photo, sketch, crop, ground } from "./pics.js";
import { S, live, holy, noticed, pick, roll, note, lap } from "./index.js";

export const AU = { on: null, force: {} };          // (tests: force.max = his last word 0…1 · force.bid = "all" | "none" · force.fast)
const fmt = n => `${Math.round(n).toLocaleString("en-US")} 💰`, esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c])), SHOWN = 6;
export const waiting = () => live() && S.step === "rich" && !holy() && S.lots.some(l => !l.got);
const up = p => p + Math.max(1, Math.round(p * 0.1 / (p > 5000 ? 100 : p > 500 ? 10 : 1)) * (p > 5000 ? 100 : p > 500 ? 10 : 1));
const hers = q => M.split(q, S.pol ? S.pol.who : "glick").hers;
/** Her part of whatever has been hammered down and not paid out yet → coins. */
function payOut() { const n = hers(S.due * M.N.auction.estate); S.due = 0; if (n > 0) { wallet.add(n); H.setCoins(wallet.coins); H.toast(`+${fmt(n)}`, "gold"); } S.got += n; saveSoon(); return n; }
// (she was called away in the middle, or the app was shut: what was sold is still paid, as soon as she's back on her feet)
let pT = 0; hook("hud", dt => { if ((pT += dt || 0) < 1) return; pT = 0; if (S.due > 0 && !AU.on && live()) payOut(); });
/** The dearest few are called out, one by one; the rest goes in one box, quietly. */
export async function auction(rt, SEAT, bar) {
    if (AU.on || !waiting()) return; const A = AU.on = { i: 0, won: 0, sold: 0 }, E = rt.data.late, o = rt.lulu.obj, F = film(rt); rt.lock = true; o.position.set(SEAT.x, 0.02, SEAT.z); o.rotation.y = 0; rt.luluPose = { sit: true }; const knees = lap(rt.lulu);
    const e = bar(`<p></p><button></button>`), P = e.querySelector("p"), B = e.querySelector("button"); let hand = false; B.addEventListener("pointerdown", q => { q.preventDefault(); hand = true; }); B.style.visibility = "hidden";
    const stage = { pos: [MIC.x + 2.4, STAGE.y + 1.7, MIC.z - 4.4], look: [MIC.x + 1.1, STAGE.y + 1.0, MIC.z], fov: 46, up: { pos: [MIC.x + 1.5, STAGE.y + 2.1, MIC.z - 8.6], look: [MIC.x + 1.45, STAGE.y + 1.0, MIC.z], fov: 54 } }, back = { pos: [SEAT.x + 1.3, 1.9, SEAT.z - 2.3], look: [0.4, 1.35, 5], fov: 48, up: { pos: [SEAT.x + 0.8, 2.2, SEAT.z - 2.9], look: [1.6, 1.15, 4], fov: 60 } };
    const front = { pos: [SEAT.x + 0.75, 1.42, SEAT.z - 2.0], look: [SEAT.x - 0.1, 1.34, SEAT.z], fov: 44, up: { pos: [SEAT.x + 0.55, 1.42, SEAT.z - 2.4], look: [SEAT.x, 1.12, SEAT.z], fov: 52 } };          /* (she waves over her shoulder: it is her face the lens wants) */ let look = 0; const man = rt.person("hammer", "npcMan", { x: MIC.x, z: MIC.z, ry: Math.PI, y: STAGE.y }, { name: T.who, colors: { Top: "#4E342E", Bottom: "#212121", Hair: "#BDBDBD" }, collide: false, faceLulu: false }); let card = null; const wait = s => rt.wait(AU.force.fast ? Math.min(0.06, s) : s);
    try {
        F.to(stage, { k: 3 }); P.innerHTML = `<b>${T.who}:</b> “${pick(T.hello)}”`; man.pose = { talk: true }; await wait(3); if (rt.disposed) return;
        const list = S.lots.filter(l => !l.got), shown = list.slice(0, SHOWN), rest = list.slice(SHOWN);
        const SRC = {}, IMG = A.pics = {}, load = (l, u) => { if (!u || SRC[l.id] === u) return; const m = new Image(); m.onload = () => { try { IMG[l.id] = crop(m); } catch (e) { IMG[l.id] = m; } if (A.lot === l && A.redraw) A.redraw(); }; SRC[l.id] = u; m.src = u; }; for (const l of shown) load(l, photo(l.id, u => load(l, u)));
        for (const [i, lot] of shown.entries()) {
            A.i = i; A.lot = lot; if (card) card.removeFromParent && card.removeFromParent(); const c = sign(rt, 2.5, 1.58, MIC.x + 1.95, STAGE.y + 1.25, MIC.z - 0.3, Math.PI, (g, w, h) => { g.fillStyle = "#FFF8E1"; g.fillRect(0, 0, w, h); g.fillStyle = "#8a5a2b"; g.fillRect(0, 0, w, h * 0.2); g.fillStyle = "#fff"; g.textAlign = "center"; g.font = `800 ${h * 0.13}px Fredoka, Arial, sans-serif`; g.fillText(`LOT ${i + 1}`, w / 2, h * 0.15); const m = IMG[lot.id], bh = h * 0.56; if (m) { ground(g, lot.id, w * 0.06, h * 0.22, w * 0.88, bh); const k = Math.min(w * 0.8 / m.width, bh * 0.86 / m.height); g.drawImage(m, w / 2 - m.width * k / 2, h * 0.22 + (bh - m.height * k) / 2, m.width * k, m.height * k); } else sketch(g, lot.id, w / 2 - bh * 100 / 140, h * 0.22, bh * 100 / 70, bh); g.fillStyle = "#3E2723"; g.font = `900 ${h * 0.15}px Fredoka, Arial, sans-serif`; g.fillText(lot.name, w / 2, h * 0.93, w * 0.92); }, true); card = c && (c.mesh || c); A.redraw = () => { try { if (c.redraw) c.redraw(); } catch (e) { /* gone */ } };
            const top = M.last(lot.worth, AU.force.max ?? roll("bid" + i)), who = pick(T.neighbors); let price = M.opens(lot.worth), mine = false, beat = 0, t = 0, his = price; P.innerHTML = `<b>${T.lot(i + 1, shown.length)}: ${esc(lot.name)}.</b> ${T.open(fmt(price))}`; F.to(stage, { k: 6 }); await wait(1.8); if (rt.disposed) return; F.to(back, { k: 6 }); B.style.visibility = ""; hand = false;
            const next = () => up(price), paint = () => { const n = next(); B.textContent = mine ? T.yours : wallet.coins >= n ? T.raise(fmt(n)) : T.short; B.disabled = mine || wallet.coins < n; }; paint();
            await rt.runMode({ up: false, prompt: "", update(r, dt, q) {
                t += dt; if (look > 0 && (look -= dt) <= 0) F.to(back, { k: 6 }); if (AU.force.bid === "all" && !mine && t > 0.1) hand = true; if ((q.interact || q.confirm) && t > 0.25) hand = true; const len = AU.force.fast ? 0.3 : 1.5;
                if (hand && !mine && wallet.coins >= next()) { price = next(); mine = true; beat = 0; t = 0; rt.lulu.act("wave"); F.to(front, { k: 9 }); look = 1.3; tone(620, 0.08, "triangle", 0.1); rumble(0.2, 0.2, 60); P.innerHTML = `<b>${esc(lot.name)}.</b> ${T.man(fmt(price))}`; paint(); }
                hand = false; if (t < len) return false; t = 0;
                if (mine && next() <= top) { price = next(); mine = false; beat = 0; his = price; tone(440, 0.08, "triangle", 0.08); P.innerHTML = `<b>${esc(lot.name)}.</b> ${T.other(who, fmt(price))}`; if (E && E.M) E.M.laugh = 0.4; paint(); return false; }
                beat++; if (beat < 3) { P.innerHTML = `<b>${esc(lot.name)}, ${fmt(price)}.</b> ${T.going[beat - 1]}`; return false; } return true;
            } }); void his; if (rt.disposed) return; B.style.visibility = "hidden"; noise(0.08, 0.3, 300); tone(150, 0.12, "square", 0.12, 90);
            if (!mine && !(price >= top)) price = Math.max(price, top);          // (nobody stopped them: they went on among themselves)
            if (mine && wallet.spend(price)) { lot.got = "her"; S.loud -= price; H.setCoins(wallet.coins); if (ctx.estate) ctx.estate.give(S.snap, lot.id); A.won++; noticed(0.5, "bought"); P.innerHTML = `<b>${T.sold(fmt(price))}</b> ${pick(T.toHer)}`; sfx.coin(); }
            else { lot.got = "sold"; lot.to = who; if (ctx.estate) ctx.estate.letGo([lot.id]); P.innerHTML = `<b>${T.sold(fmt(price))}</b> ${T.toThem(who)}`; } lot.at = price; A.sold += price; S.due += price; saveSoon(); if (E && E.M) E.M.clap = 0.8; await wait(2.2); if (rt.disposed) return;
        }
        for (const l of rest) { l.at = Math.round(M.last(l.worth, Math.random())); l.got = "sold"; A.sold += l.at; S.due += l.at; if (ctx.estate) ctx.estate.letGo([l.id]); } if (rest.length) { saveSoon(); F.to(stage, { k: 5 }); P.innerHTML = `<b>${T.who}:</b> “${T.box(rest.length)}”`; await wait(2.6); }
        const n = payOut(); note("auction", { sold: A.sold, won: A.won, n }); emit("late:auction", { sold: A.sold, won: A.won, n }); e.style.visibility = "hidden"; if (!rt.disposed) await rt.say(S.pol ? WHO[S.pol.who].name : T.who, T.money(fmt(n)), { emoji: "💼" });
    } finally {
        // (she got up in the middle: what was called is settled, the rest is still waiting for her tomorrow)
        AU.on = null; rt.luluPose = null; knees(); e.remove(); if (!rt.disposed) { F.off(); rt.lock = false; o.position.set(SEAT.x - 1.3, 0, SEAT.z - 0.4); man.p.obj.visible = false; }
    }
}
on("interior:leave", () => { AU.on = null; });
