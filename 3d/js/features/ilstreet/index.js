// features/ilstreet — 🇮🇱 ISRAEL'S STREETS (roadmap 109, ci/il-street; the shared plan 3d/docs/next/ISRAEL2.md, this part's notes
// 3d/docs/next/ci-il-street.md): 🧆 the falafel war on Yaffo · 🚪 a few real shops behind painted doors · ❄️ one flake.
//   data.js switches + numbers · rules.js the arithmetic (pure) · stands.js the two stands · shift.js behind the counter ·
//   sneak.js the street at night · war.js the story · lines.js the words
// ctx.ilstreet { on, war, debug }
import { ctx } from "../../core/ctx.js";
import { addPiece } from "../jerusalem/index.js";
import { SWITCH } from "./data.js";
import { buildStands } from "./stands.js";
import { warDebug, FW } from "./war.js";

addPiece("falafel", buildStands);
ctx.ilstreet = { on: SWITCH, get war() { return { lead: FW.lead, peace: !!FW.peace, own: FW.own }; }, debug: warDebug };
