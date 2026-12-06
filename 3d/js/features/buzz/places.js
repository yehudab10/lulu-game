// features/buzz/places.js — WHERE SHE GETS IT (each one a coin SINK; nothing here pays a coin):
//   🍺 the Thirsty Scholar: the old "liquid courage" spot is the bar's drink (interiors/bar.js calls ctx.buzz.bar)
//   🍸 the TKA Hotel's bar: Sid's ✋ gets a "something stronger" row (wrapped on interior:enter — nothing of the hotel edited)
//   ⚡ Shvitz on the makolet's shelf + 🍫 Bubbe's "special" brownies at Shmerel's van (the shops kit's EXTRA hook: the goods
//      stand on the shelf / the tailgate with their price tag; shops:good → take)
//   💊 "Zoom" from the Fixer only: a 📞 contact (a pack of 2, carried — 📱 💬 Messages › 💊 In her pocket to take one / get rid)
//   👩 Ima at dinner (day:home): one line when she comes home with drinks in her / the morning after.
import { ctx, on } from "../../core/ctx.js";
import { saveSoon } from "../../core/save.js";
import { buyExtra } from "../garage/buy.js";
import { current } from "../interiors/engine.js";
import { GOODS } from "../shops/data.js";
import { EXTRA } from "../shops/kit.js";
import { SUBS, LINES, HL } from "./data.js";
import { S, BZ, live, take, has, drinks, priceOf, stageOf, pick, fill, note } from "./index.js";

const SOL = { emoji: "🍸", color: "#8E1E3C" }, SID = { emoji: "🍸", color: "#C62828" };

// ── a drink at a bar (rt: the interiors room; who + style: the bartender) ──
async function drinkAt(rt, { who, style, base, lines, place }) {
    const price = priceOf("drink", base);
    if (!rt.pay(price)) { await rt.say(who, fill(LINES.solPoor, { n: price }), style); return null; }
    if (!rt.inHand) try { rt.luluHold("Beer"); } catch (e) { /* no prop here */ }
    const r = take("drink", { from: place });
    if (!r.ok) return r;
    if (rt.disposed) return r;
    // (landing 4: a habit — the bartender knows her order; past the ceiling — cut off, and out she goes)
    await rt.say(who, r.cut ? LINES.solCut : r.too ? pick(LINES.solToo) : r.stage >= 2 ? HL.solUsual : pick(lines), style);
    if (r.cut) { if (!rt.disposed) rt.leave(); return r; }
    // (the smart way home, taught where it's needed: the second drink + the first "too many")
    if (!rt.disposed && (r.n === 2 || (r.too && r.n === 3))) await rt.say(who, LINES.solAuto, style);
    return r;
}
/** The Thirsty Scholar's drink (interiors/bar.js' courage spot when this is on). (index.js puts these on ctx.buzz) */
export const bar = rt => drinkAt(rt, { who: "Sol", style: Object.assign({ person: rt.byId.bartender }, SOL), base: SUBS.drink.price, lines: LINES.sol, place: "the bar" });
export const barLabel = () => fill(drinks() >= 2 ? LINES.solTooMany : LINES.solMenu, { n: priceOf("drink") });

on("interior:enter", e => {
    if (!e || !live()) return;
    const rt = current();
    if (!rt || !rt.hots) return;
    try {
        if (e.id === "bar") {
            // 💪 Nerve: Big Schlomo steps aside
            const h = rt.hots.find(x => x.id === "bouncer");
            if (h && !h.__buzz) { const was = h.action; h.__buzz = true; h.action = r => (has("nerve") ? r.say("Big Schlomo", LINES.schlomoBack, { person: r.byId.bouncer, emoji: "🕴️", color: "#37474F" }) : was(r)); }
        }
        if (e.id === "hotelLobby") {
            // Sid's ✋: the usual, or something stronger (golden rule 13: she picks; the usual stays first)
            const h = rt.hots.find(x => x.id === "bar");
            if (h && !h.__buzz) {
                const was = h.action;
                h.__buzz = true;
                h.action = async r => {
                    const i = await r.choose("Sid (the bar)", "What'll it be?", ["🥤 A seltzer or a Shirley Temple", fill(LINES.hotelMenu, { n: priceOf("drink", SUBS.drink.hotel) }), "‹ Nothing"], { emoji: "🍸", person: r.byId.sid });
                    if (i === 0) return was(r);
                    if (i === 1) return drinkAt(r, { who: "Sid (the bar)", style: Object.assign({ person: r.byId.sid }, SID), base: SUBS.drink.hotel, lines: LINES.hotelSid, place: "the hotel" });
                };
            }
        }
    } catch (err) { console.error("[buzz] places", err); }
});

// ── the shelf: Shvitz at the makolet, the brownies at Shmerel's van ──
const SHELF = { makolet: "shvitz", black: "brownie" };
Object.assign(GOODS, {
    shvitz: { icon: "⚡", name: "\"Shvitz\" energy shot", get price() { return priceOf("shvitz"); }, does: "⚡ runs faster + nitro refills fast for 6 min · then jittery, then a crash", look: "cup", buzz: true },
    brownie: { icon: "🍫", name: "Bubbe's \"special\" brownie", get price() { return priceOf("brownie"); }, does: "🍫 slow-motion timing for 12 min · hungry · then sleepy", look: "babka", buzz: true },
});
EXTRA.push(place => (live() && SHELF[place] ? [SHELF[place]] : []));
on("shops:good", e => {
    if (!e || !GOODS[e.id] || !GOODS[e.id].buzz) return;
    const r = take(e.id, { from: e.place === "black" ? "Shmerel's van" : "the makolet" });
    if (r.ok) note("shelf", { id: e.id, price: e.price });
});

// ── 💊 the Fixer (a 📞 contact) ──
export function buyZoom() {
    if (!live()) return { ok: false, why: "off" };
    if (S.pills >= SUBS.zoom.pack * 2) return { ok: false, why: "full" };
    const price = priceOf("zoom");
    const r = buyExtra("good", "zoom", price);
    if (!r.ok) return { ok: false, why: "poor", price };
    S.pills += SUBS.zoom.pack;
    // (a pack is real or a dud — both pills; the Fixer is not an honest man)
    S.fake = BZ.force.fake != null ? !!BZ.force.fake : Math.random() < SUBS.zoom.fake;
    saveSoon();
    note("zoomBuy", { price, fake: S.fake });
    return { ok: true, price };
}
function fixerRender(el) {
    const p = priceOf("zoom");
    el.innerHTML = `<div class="lp-card lp-hero"><span class="lp-av" style="background:#263238">🕶️</span><span class="lp-tx"><b>The Fixer</b><small>${LINES.fixerTag}</small></span></div>`
        + `<p class="lp-note">"Zoom." Keeps you up all night. No jet lag after a flight. Don't fly with it. Don't get stopped with it. Maybe it works.</p>`
        + (stageOf("zoom") >= 2 ? `<p class="lp-note">🕶️ "${HL.fixerRegular}"</p>` : S.marks.zoom && stageOf("zoom") === 0 ? `<p class="lp-note">🕶️ "${HL.fixerClean}"</p>` : "")
        + `<button class="btn lp-row" id="bzZoom"><span class="lp-av">💊</span><span class="lp-tx"><b>A pack of "Zoom" (2) · ${p} 💰</b><small>${S.pills ? `you're carrying ${S.pills}` : "carried in her pocket until she takes one"}</small></span></button>`
        + `<p class="lp-fine" id="bzSaid"></p>`;
    const b = el.querySelector("#bzZoom");
    if (b) b.addEventListener("click", () => {
        const r = buyZoom();
        const said = r.ok ? LINES.zoomBuy : r.why === "full" ? LINES.zoomNone : fill(LINES.zoomPoor, { n: p });
        fixerRender(el);
        const s = el.querySelector("#bzSaid"); if (s) s.textContent = said;
    });
}
on("boot", () => {
    try {
        if (ctx.community && ctx.community.addContact) ctx.community.addContact({ id: "fixer", icon: "🕶️", name: "The Fixer", tag: "knows a guy", color: "#263238",
            when: () => live() && !!ctx.underworld, render: fixerRender });
    } catch (e) { console.warn("[buzz] fixer", e); }
    try {
        if (ctx.phone && ctx.phone.addPin) ctx.phone.addPin({ id: "buzzPocket", order: 56, visible: () => live() && S.pills > 0,
            row: () => ({ icon: "💊", color: "#455A64", title: LINES.pocketTitle, sub: `${S.pills} × "Zoom"` }),
            render(el, api) {
                el.innerHTML = `<p class="lp-note">💊 ${S.pills} × "Zoom" — a cop who searches her finds them; JFK's scanner always does.</p>`
                    + `<button class="btn lp-row" id="bzTake"><span class="lp-av">💊</span><span class="lp-tx"><b>${LINES.take}</b><small>no sleep needed · no jet lag (if it's real)</small></span></button>`
                    + `<button class="btn lp-row" id="bzFlush"><span class="lp-av">🚽</span><span class="lp-tx"><b>${LINES.flush}</b><small>no refund. The Fixer doesn't do refunds.</small></span></button>`;
                el.querySelector("#bzTake").addEventListener("click", () => { const r = take("zoom", { from: "the Fixer" }); if (r.ok) note("said", { text: r.dud ? LINES.zoomDud : pick(LINES.zoomTake) }); if (api) { if (S.pills > 0) api.refresh(); else if (api.close) api.close(); } });
                el.querySelector("#bzFlush").addEventListener("click", () => { S.pills = 0; S.fake = false; saveSoon(); note("flush", {}); if (api && api.close) api.close(); });
            } });
    } catch (e) { console.warn("[buzz] pocket", e); }
});

// ── 👩 Ima at dinner ──
on("day:home", () => {
    if (!live() || !ctx.phone || !ctx.phone.text) return;
    const msg = has("drunk") || drinks() >= 3 ? LINES.imaDrunk : has("hangover") ? LINES.imaHung : "";
    if (!msg) return;
    try { ctx.phone.text({ from: "Ima", emoji: "👩", color: "#EC407A", msg, dur: 5 }); note("ima", { msg }); } catch (e) { /* no phone */ }
});
