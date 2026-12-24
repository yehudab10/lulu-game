// ─────────────────────────────────────────────────────────────────────────
//  features/oneinch — 📏 ONE INCH A NIGHT (roadmap 116, DARK.md number 6, ci/oneinch; ON, `?oneinch=0` off). Mr. Grubman owns a cold building and one warm house where nothing has
//  moved in forty years. At night, on homes' own engine, she moves ONE thing one inch and gets out. It stays where she left it. By day he measures.
//
//  data.js every word + number · rules.js three glasses (worn, fond, wise), the price, the three players: pure · state.js the save, WHICH door, the nights ·
//  inside.js her hands on it, the marks, the chalk, the sugar · street.js him and Mrs. Shpitz by day, the expert, the three ends · hers.js when he does it back
//  ctx.oneinch = { on, end, moves, debug } · events oneinch:heard · move · sugar · seen · morning · expert · end { how } · bought · truce · gift
//  One small hook in homes/house.js: a household's `nudge(room, name, p)` says where a piece stands. The deed is real estate's (`adopt`), once in a save.
//  Three ends: sells (and is glad) · likes (he keeps it, the heat goes on) · wise (he starts on HER things; a truce ends it). The joke is the house, never the man.
//  Nothing in Dina's mode; on Shabbos / Yom Tov he isn't out and nothing of his is moved by him.
// ─────────────────────────────────────────────────────────────────────────
import { ctx, on, emit } from "../../core/ctx.js";
import * as D from "./data.js";
import { S, R, F, live, saveSoon, household, rec } from "./state.js";
import * as Inside from "./inside.js";
import * as Street from "./street.js";
import * as Hers from "./hers.js";
import * as Friends from "./friends.js";

on("oneinch:bought", () => { emit("stat", { id: "oneinchBought", n: 1 }); });
on("oneinch:end", e => { try { if (e.how === "likes") ctx.react.did("oneinch:likes", { kind: 1 }, ["gold"]); if (e.how === "wise") ctx.react.did("oneinch:wise", { wild: 1 }, ["gold"]); } catch (x) { /* no react */ } });
on("oneinch:heard", () => { emit("stat", { id: "oneinchHeard", n: 1 }); });

ctx.oneinch = {
    get on() { return live(); }, get end() { return live() ? S.end : ""; }, get moves() { return S.moves; }, get door() { return S.id; },
    debug: { D, S, R, F, Inside, Street, Hers, Friends, household, rec, saveSoon,
        reset() { const id = S.id; for (const k in S) delete S[k]; Object.assign(S, R.blank()); S.id = id; saveSoon(); Street.V.key = ""; },
        /** For the trailer: as if she had been in n nights already, always for the worse (nice: for the better). */
        nights(n, nice = false) { const K = ["living:Couch", "living:Armchair", "living:TV", "living:FloorLamp", "living:Bookcase", "living:Plant", "living:CoffeeTable", "kitchen:Fridge", "kitchen:KitchenTable", "living:CoatRack"]; for (let i = 0; i < n; i++) { const k = K[i % K.length]; R.move(S, k, (nice ? 1 : -1) * R.nice(S, k)); R.morning(S); } saveSoon(); Street.V.key = ""; return S.end; } },
};
