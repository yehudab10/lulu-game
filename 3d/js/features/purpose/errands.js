// features/purpose/errands.js — 🙋 STAGE 2c wired (the rows are pure data in asks.js). Adds the three errands to react
// (ctx.react.add — its picker, its walk-ups, its "Not now", its cooldowns; nothing new on screen) and keeps what she did
// about each yes: a yes is remembered from react:choice, and only what she does AFTER it counts —
//   🛒 shop:   a till at Glatt Mahal (market:shopping)
//   🍫 babka:  a chocolate babka at the bakery (shops:good)
//   🎉 simcha: walking into that week's simcha (purpose:simcha) — Ezzy is there in his squeaky shoes; the simcha's day
//              passing without her = "missed"
//   📦 package (stage 3c): in her suitcase on the way out → handed to Bracha in the sem's dorm; home with it = "missed"
// The open ones are pins on the 📱 Map (needs.js, a 7 Pro and up). Nothing here pays coins.
import { ctx, on, emit } from "../../core/ctx.js";
import { current } from "../interiors/engine.js";
import { suitcase } from "./suitcase.js";
import { handOver } from "./gifts.js";
import { L } from "./data.js";
import { store, saveSoon } from "../../core/save.js";
import { makeRows, ERRANDS, ASK_CHAINS, ASK_LINES } from "./asks.js";
import { thisWeek, weekOf, simchaAhead, GUESTS } from "./simcha.js";

const A = store("purposeAsks", {});            // { shop: { at, week, done } … }
const S = { live: () => false, added: false };
export const PKG = "pkg_birnbaum";
const live3 = () => S.live() && !!(ctx.purpose && ctx.purpose.stage && ctx.purpose.stage(3) && ctx.purpose.stage("3c"));

/** "open" | "done" | "missed" for an errand she said yes to ("open" when she hasn't). */
export function stateOf(id) {
    const a = A[id];
    if (!a) return "open";
    if (a.done) return "done";
    if (a.missed) return "missed";
    if (id === "simcha") {
        const tw = thisWeek(), { wd } = weekOf();
        if (a.week < tw.week || (a.week === tw.week && wd > tw.wd)) return "missed";
    }
    return "open";
}
/** 📦 Can the package go along? Her suitcase is out for a flight (a ticket, at home, not checked in) with room in it —
 *  and she isn't already carrying one. */
const flying = () => { try { return live3() && !(ctx.region && ctx.region.abroad) && suitcase.where === "hand" && suitcase.left > 0 && !suitcase.items().includes(PKG); } catch (e) { return false; } };
const P = { state: stateOf, ahead: () => simchaAhead(), flying };
export const ROWS = makeRows(P);

/** Her open errands (said yes, not done, not missed) → [{ id, icon, text, place }] — needs.js pins them. */
export function openAsks() {
    if (!S.live()) return [];
    const out = [];
    for (const [id, E] of Object.entries(ERRANDS)) {
        if (!A[id] || stateOf(id) !== "open") continue;
        // (a yes she already heard the "you forgot" for is closed — react's thread has ended)
        try { if (ctx.react && ctx.react.end && ctx.react.end(id)) continue; } catch (e) { /* */ }
        out.push({ id, icon: E.icon, text: E.text, place: E.place });
    }
    return out;
}

const did = id => { const a = A[id]; if (!S.live() || !a || a.done) return; if (id === "simcha" && a.week !== thisWeek().week) return; a.done = Date.now(); saveSoon(); };

/** Wire it. `live` = stage 2c is on for her right now. */
export function initErrands(live) {
    S.live = live;
    on("react:choice", e => {
        if (!e || !live()) return;
        for (const [id, E] of Object.entries(ERRANDS)) if (e.id === E.row && e.key === E.yes) { A[id] = { at: Date.now(), week: thisWeek().week, done: 0 }; saveSoon(); }
    });
    // 📦 the package (stage 3c): a yes puts it IN her suitcase (a slot) → handed to Bracha in the sem's dorm → done;
    //    home again with it still inside → it goes back to her mother ("missed"), never onto the shelf
    on("react:choice", e => { if (e && live() && e.id === ERRANDS.package.row && e.key === "yes") { if (!suitcase.stow(PKG).ok && A.package) { A.package.missed = Date.now(); saveSoon(); } } });
    on("abroad:home", () => { const a = A.package; if (suitcase.unstow(PKG) && a && !a.done) { a.missed = Date.now(); saveSoon(); } });
    on("purpose:case", e => { const a = A.package; if (e && (e.where === "unpack" || e.where === "lost" || e.where === "home") && a && !a.done && !a.missed && suitcase.unstow(PKG)) { a.missed = Date.now(); saveSoon(); } });
    on("interior:enter", e => {
        if (!e || e.id !== "semDorm" || !live3()) return;
        try {
            const rt = current(), h = rt && rt.hots.find(x => x.id === "semBracha");
            if (!h || h._purposePkg) return;
            h._purposePkg = true;
            const act = h.action, lab = h.label, has = () => live3() && !!A.package && stateOf("package") === "open" && suitcase.items().includes(PKG);
            h.label = r => (has() ? L.pkgLabel : typeof lab === "function" ? lab(r) : lab);
            h.action = async (r, hh) => {
                if (!has()) return act(r, hh);
                const sp = { who: "Bracha", emoji: "🎓", person: r.byId.bracha };
                const k = await r.choose("Bracha", L.pkgAsk, [L.pkgYes, L.giveNo], sp);
                if (r.disposed) return;
                if (k === 1) return act(r, hh);
                if (k !== 0 || !suitcase.unstow(PKG)) return;
                did("package");
                await handOver(r, "bracha", PKG, () => r.say("Bracha", L.pkgThanks, sp));
                emit("stat", { id: "purposePackages", n: 1 });
            };
        } catch (err) { console.error("[purpose] package", err); }
    });
    on("market:shopping", () => did("shop"));
    on("shops:good", e => { if (e && e.place === "bakery" && e.id === "babka") did("babka"); });
    on("purpose:simcha", () => did("simcha"));
    // Ezzy at the simcha she said she'd take him to
    GUESTS.push((rt, at) => {
        const a = A.simcha;
        if (!live() || !a || a.week !== thisWeek().week) return;
        // (react's own Ezzy — his name from its cast, one source: reactrules' name audit)
        let ez = null;
        try { ez = ctx.react && ctx.react.person ? ctx.react.person("yanky") : null; } catch (e) { ez = null; }
        const nm = (ez && ez.name) || "Ezzy";
        try { rt.person("ezzy", "npcKid", { x: at.DF + 0.5, z: 0.4, ry: 0.2 }, { name: nm, colors: { Top: (ez && ez.color) || "#1565C0", Bottom: "#37474F", Hair: "#4E342E" }, pose: {} }); } catch (e) { return; }
        rt.hot({ id: "purpose:ezzy", who: "ezzy", track: true, r: 1.2, label: `👦 ${nm}`,
            action: r => r.say(nm, "Squeak! Squeak! These shoes were MADE for this! Don't tell my mother I had three pieces of cake.", Object.assign({ person: r.byId.ezzy }, at.tag)) });
    });
    const add = () => {
        const R = ctx.react;
        if (S.added || !R || !R.add) return;
        S.added = true;
        try {
            for (const r of ROWS) R.add(Object.assign({}, r, { when: F => live() && r.when(F) }));
            for (const l of ASK_LINES) R.addLine && R.addLine(l);
            if (R.CHAINS) Object.assign(R.CHAINS, ASK_CHAINS);
        } catch (e) { console.error("[purpose] asks", e); }
    };
    on("boot", add);
}

export const ERRANDS_DBG = { A, ROWS, stateOf, openAsks, ERRANDS,
    reset() { for (const k of Object.keys(A)) delete A[k]; saveSoon(); } };
