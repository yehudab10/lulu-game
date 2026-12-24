// ─────────────────────────────────────────────────────────────────────────
//  features/kugel — 🥧 WHAT'S IN THE KUGEL? (roadmap 116, DARK.md number 5, ci/oneinch; ON, `?kugel=0` off). TUNKEL'S on Kings Highway in Midwood: people walk in, nobody walks out,
//  and the kugel is the best she ever ate. The neighbor has a theory. The truth is in the basement, washing dishes. Nobody is locked in: they're embarrassed.
//
//  data.js every word + number · rules.js the arithmetic, pure · state.js her save + his hours · street.js the front, the bicycles, Mrs. Zilberquit, who goes in and who comes out ·
//  set.js the dining room + the kitchen · room.js the dinner (day) and the creep to his humming (night) · cellar.js Local 12 · wash.js one plate by hand
//  ctx.kugel = { on, end, below, debug } · events kugel:went · ate · paid · saw · clue · key · caught · down · plate · freed · hush · secret · told · bought · read
//  Only sinks: nothing here pays a coin. The place and who walks in are the same for everybody (the world's clock); the story is hers. For two: friends.js (dishes side by side). Nothing in Dina's mode; shut on Shabbos / Yom Tov.
//  features/gone (ctx.gone), if it's there: whoever it says is at "kugel-basement" stands at the sink.
// ─────────────────────────────────────────────────────────────────────────
import { ctx, on, emit } from "../../core/ctx.js";
import * as D from "./data.js";
import { S, R, F, live, saveSoon } from "./state.js";
import * as Room from "./room.js";
import * as Cellar from "./cellar.js";
import * as Street from "./street.js";
import * as Friends from "./friends.js";

// (features/gone: somebody's loser, somebody's runaway, at the end of the sink. Told as the file loads: a saved row needs its place)
const basement = () => { try { if (ctx.gone && ctx.gone.addPlace && !ctx.gone.place("kugel-basement")) ctx.gone.addPlace("kugel-basement", Object.assign({ name: "a basement on Kings Highway", town: "midwood", region: "us", room: true, wear: ["apron"] }, D.L.gone)); } catch (e) { /* no gone */ } }; basement(); on("boot", basement);

/** What people make of it (features/react): the street saw her do it. */
on("kugel:told", () => { try { ctx.react.did("kugel:told", { trusted: 1, kind: 1 }, ["gold", "kvetchman"]); } catch (e) { /* no react */ } });
on("kugel:freed", () => { try { ctx.react.did("kugel:freed", { kind: 1 }, ["gold"]); } catch (e) { /* no react */ } });
on("kugel:bought", () => { try { ctx.react.did("kugel:bought", { kind: 1 }, ["kvetchman"]); } catch (e) { /* no react */ } });
on("kugel:ate", () => emit("stat", { id: "kugelAte", n: 1 }));

ctx.kugel = {
    get on() { return live(); }, get end() { return live() ? S.end : ""; },
    /** Has she been downstairs? · who still is (names) */
    get knows() { return S.down > 0; }, get below() { return live() ? R.below(S).map(c => c.name) : []; },
    debug: { D, S, R, F, Room, Cellar, Street, Friends, saveSoon,
        /** Everything as on the first day. */
        reset() { for (const k in S) delete S[k]; Object.assign(S, R.blank()); saveSoon(); Street.V.key = ""; },
        /** For the trailer: stand her in a moment. "day" | "night" | "cellar" */
        stage(what) { if (what === "cellar") return ctx.interiors[D.CELLAR].enter({ exit() { } }); Room.CUR.dark = what === "night"; return ctx.interiors[D.ROOM].enter({ exit() { } }); } },
};
