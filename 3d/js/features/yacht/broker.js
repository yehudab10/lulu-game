// features/yacht/broker.js — 🛥️ Mr. Knotkin sells her a ship: the talk at his table, the name she paints on it, the moment it's hers, and the
// day he takes it back.
import { ctx, emit } from "../../core/ctx.js";
import { wallet, saveSoon } from "../../core/save.js";
import * as H from "../../hud.js";
import { css } from "../../core/ctx.js";
import { glyph } from "../../input.js";
import { say, choose } from "../../core/dialog.js";
import { checkText, tidyText, WHY } from "../accounts/rules.js";
import { WHO, L, NAMES, TRIAL, DUCK, BERTH, PRICE } from "./data.js";
import { SHIPS } from "./decks.js";
import { S, buy, letGo, next, pick, mine, note } from "./index.js";
import { priceOf, sellFor } from "./rules.js";
import { B, scene, refresh, put } from "./berth.js";
import * as SND from "./sound.js";
import { quack } from "./sound.js";

const W = WHO.knotkin, opt = p => ({ emoji: W.emoji, color: W.color, person: p });
export const BK = { force: {}, longer: [] };          // longer: neighbor.js — more rows for an owner: fn(p) → { label, act } | null
const rich = n => n.toLocaleString("en-US");

/** At the table: he asks what she needs (golden rule 13); every answer comes back here or lets her go. */
export async function table(p) {
    const o = opt(p), t = (tx) => say(W.name, tx, o); let first = true;
    for (let guard = 0; guard < 8; guard++) {
        const own = mine(), rows = [], acts = [], add = (l, f) => { rows.push(l); acts.push(f); };
        if (!own) {
            add(L.rows.buy(PRICE[0]), async () => {
                if (wallet.coins < PRICE[0]) { await t(pick(L.broke(PRICE[0]))); return false; }
                await say("", L.price[0], { emoji: "🧾", color: W.color });
                const i = await choose(W.name, L.sure(PRICE[0]), L.sureRows, o); if (i !== 0) { await t(L.phew[0]); return true; }
                const nm = await nameCard(0, PRICE[0]); if (!nm) return true; await take(0, nm, p); return true;
            });
            for (const f of BK.trial || []) { const r = f(p); if (r) add(r.label, r.act); }
            add(L.rows.look, async () => { await t(L.look[0]); return true; });
        } else {
            for (const f of BK.longer) { let r = null; try { r = f(p, t); } catch (e) { r = null; } if (r) add(r.label, r.act); }
            const back = sellFor(S.own, S.dents);
            add(L.rows.sell(back), async () => { const i = await choose(W.name, L.sellAsk(back), L.sellRows, o); if (i !== 0) return false; const nm = S.name; letGo("knotkin", back); H.setCoins(wallet.coins); SND.tone(988, 0.1, "square", 0.05); await t(L.soldBack[0]); await t(L.soldBack[1]); note("back", { nm }); return true; });
        }
        if (!S.duck) add(L.rows.duck(DUCK), async () => { if (!wallet.spend(DUCK)) { await t("Not even the duck. Come. Sit a minute."); return false; } H.setCoins(wallet.coins); S.duck = 1; saveSoon(); quack(); ctx.yacht.debug.showDuck && ctx.yacht.debug.showDuck(); await t(L.duck[0]); return false; });
        rows.push(L.rows.no);
        const hello = !first ? pick(["So?", "Anything else? I have time. I'm on a pier."]) : own ? pick(L.helloOwner(S.name)) : S.met.knotkin ? next("helloAgain", L.helloAgain) : L.hello[0];
        first = false; if (!S.met.knotkin) { S.met.knotkin = 1; saveSoon(); }
        const i = await choose(W.name, hello, rows, o); if (i < 0 || i >= acts.length) return;
        if (await acts[i]()) return;
    }
}
/** It's hers: the brush over FOR SALE, the horn, the boardwalk's groan. */
export async function take(tier, name, p) {
    const from = S.own; if (!buy(tier, name)) return false; H.setCoins(wallet.coins); SND.tone(784, 0.1, "square", 0.05); SND.tone(1047, 0.2, "square", 0.05, 0, 0.1);
    await say(W.name, L.sold(name)[0], opt(p));
    refresh(); const X = BERTH.x, Z = BERTH.z, ship = B.ship, L1 = SHIPS[tier].L, slide = from != null; let horned = 0, painted = !slide && ship && ship.userData.rename ? 0 : 1;
    if (!painted) ship.userData.rename("FOR SALE");
    const swap = () => { if (painted) return; painted = 1; ship.userData.rename(name); SND.noise(0.3, 0.05, 3000); };
    await scene([{ t: 0, cut: true, from: [X - 13, 3.4, Z - 5], look: [X + 4, 1.8, Z], fov: 46, rate: 0.9 }, { t: 3.6, cut: true, from: [-16, 3.3, 88], look: [X + L1 * 0.45, 5, Z], fov: 56, rate: 0.5 }], 8.2, t => {
        if (t > 1.3) swap(); if (t > 3.9 && !horned) { horned = 1; SND.horn(2.4, 0.4); emit("yacht:horn", { at: "bought" }); }
        if (slide && ship && ship === B.ship) { const k = Math.min(1, t / 6.4); B.away = k < 1 ? "arriving" : null; ship.position.x = X + 260 * Math.pow(1 - k, 2.2); }
    });
    if (ship === B.ship && ship) ship.position.x = X; B.away = null;
    return true;
}

// ── the name: it's painted on the stern as she types ──
css("yacht-name", `
.yn-card { max-width: min(520px, 94vw) !important; } .yn-stern { width: 100%; max-width: 440px; border-radius: 14px; display: block; margin: 6px auto 10px; }
.yn-ideas { display: flex; flex-wrap: wrap; gap: 6px; justify-content: center; margin-bottom: 8px; } .yn-ideas .btn { font-size: 14px; padding: 7px 12px; width: auto; margin: 0; }
.yn-in { width: 100%; box-sizing: border-box; font: 700 18px var(--font); padding: 10px 14px; border-radius: 14px; border: 2px solid #1E5A8A55; text-align: center; background: #fff; color: #2b1b2e; } .yn-why { min-height: 1.3em; margin: 6px 0 2px; font-size: 14px; color: #B71C1C; text-align: center; } .yn-why.ok { color: #1B7F3B; }
@media (max-height: 480px) { .yn-card .yn-why { min-height: 0; margin: 2px 0; } .yn-card .btn:not(.nav) { margin: 3px auto; } .yn-stern { max-width: 165px; margin: 2px auto 6px; } .yn-card h2 { font-size: 20px; margin: 0; } .yn-ideas .btn { padding: 5px 10px; font-size: 13px; }
  .card.yn-card .menu { flex-direction: row; justify-content: center; gap: 10px; margin-top: 4px; } .card.yn-card .menu .btn { width: auto; flex: 0 1 auto; margin: 0; padding: 9px 20px; font-size: 16px; } }          /* (Buy it over Not now: the way out was cut in half) */`);
export function paintStern(cv, name) {
    const g = cv.getContext("2d"), w = cv.width, h = cv.height; const s = g.createLinearGradient(0, 0, 0, h); s.addColorStop(0, "#BFE3F7"); s.addColorStop(0.55, "#E4F3FB"); g.fillStyle = s; g.fillRect(0, 0, w, h); g.fillStyle = "#2B85B4"; g.fillRect(0, h * 0.8, w, h);
    g.fillStyle = "#FFFFFF"; g.beginPath(); g.moveTo(w * 0.1, h * 0.2); g.lineTo(w * 0.9, h * 0.2); g.lineTo(w * 0.86, h * 0.84); g.lineTo(w * 0.14, h * 0.84); g.fill(); g.fillStyle = "#FF4FA3"; g.fillRect(w * 0.105, h * 0.27, w * 0.79, h * 0.035); g.fillStyle = "#B98A55"; g.fillRect(w * 0.04, h * 0.82, w * 0.92, h * 0.05);
    g.textAlign = "center"; g.textBaseline = "middle"; let z = h * 0.26; do { g.font = `italic 800 ${z}px Fredoka, Georgia, serif`; z -= 2; } while (g.measureText(name || "?").width > w * 0.7 && z > 12); g.fillStyle = "#FF4FA3"; g.fillText(name || "", w / 2, h * 0.51); g.font = `700 ${h * 0.075}px Fredoka, Arial, sans-serif`; g.fillText("NEW YORK-ISH", w / 2, h * 0.72);
}
export const nameOf = raw => { const text = tidyText(raw), k = checkText(text, 18); return { text, why: k ? WHY[k] || WHY.rude : "" }; };
export function nameCard(tier, price, start = "") {
    return new Promise(res => {
        if (BK.force.name) { res(BK.force.name); return; }
        if (!ctx.foot || !ctx.foot.script || H.screenOpen()) { res(null); return; }
        let open = true; const done = v => { if (!open) return; open = false; H.hideScreen(); res(v); }, esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
        const pool = NAMES.slice().sort(() => Math.random() - 0.5).slice(0, 4), first = start || pool[0];
        const card = H.showScreen(`<h2>${L.name}</h2><canvas class="yn-stern" id="ynStern" width="560" height="260"></canvas><div class="yn-ideas">${pool.map((s, i) => `<button class="btn nav" id="ynIdea${i}" data-t="${esc(s)}">${esc(s)}</button>`).join("")}</div><input class="yn-in nav" id="ynIn" maxlength="18" placeholder="${esc(L.namePlaceholder)}" autocomplete="off" spellcheck="false" enterkeyhint="done" value="${esc(first)}"><p class="yn-why" id="ynWhy"></p>`,
            [{ label: price ? `Buy it · ${rich(price)} coins` : "Paint it", id: "ynUse", action: () => use() }, { label: `Not now ${glyph("back")}`, id: "ynBack", cls: "alt", action: () => done(null) }], { onBack: () => done(null), cls: "yn-card", focus: "ynIdea0" });
        const cv = card.querySelector("#ynStern"), inp = card.querySelector("#ynIn"), why = card.querySelector("#ynWhy");
        const show = () => { const d = nameOf(inp.value); paintStern(cv, d.why ? "" : d.text); why.textContent = inp.value.trim() ? d.why : ""; return d; };
        const use = () => { const d = show(); if (!inp.value.trim()) { why.textContent = "It needs a name. It's too big not to have one."; H.setFocus("ynIn"); return; } if (!d.why) done(d.text); };
        card.querySelectorAll("[data-t]").forEach(b => b.addEventListener("click", () => { inp.value = b.dataset.t; show(); SND.tone(520, 0.05, "triangle", 0.05); H.setFocus("ynUse"); }));
        inp.addEventListener("keydown", e => { e.stopPropagation(); if (e.key === "Enter") { e.preventDefault(); use(); } if (e.key === "Escape") inp.blur(); }); inp.addEventListener("click", () => inp.focus()); inp.addEventListener("input", show); show();
        BK.card = { use, input: inp, close: () => done(null) };
        ctx.foot.script({ update(dt, P) { if (!open) return false; if (!H.screenOpen() || !H.screenCard().querySelector("#ynStern")) { open = false; res(null); return false; } H.menuInput(P); return true; }, abort() { if (open) { open = false; if (H.screenOpen() && H.screenCard().querySelector("#ynStern")) H.hideScreen(); res(null); } } });      // (the title screen with the card up: he never talked again)
    });
}
Object.assign(ctx.yacht.debug, { BK, table, take, nameCard, paintStern });
