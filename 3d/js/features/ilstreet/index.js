// features/ilstreet — 🇮🇱 ISRAEL'S STREETS (roadmap 109, ci/il-street; the shared plan 3d/docs/next/ISRAEL2.md, this part's notes
// 3d/docs/next/ci-il-street.md): 🧆 the falafel war on Yaffo · 🚪 a few real shops behind painted doors · ❄️ one flake.
//   data.js switches + numbers · rules.js the arithmetic (pure) · stands.js the two stands · shift.js behind the counter ·
//   sneak.js the street at night · war.js the story · lines.js the words · shops.js the doors · rooms.js + games.js behind them ·
//   shoplines.js their words · life.js somebody walks up ·
//   sky.js Israel's weather, pure (ctx.region.weather / .snow) · snow.js the day it snows · flakelines.js its words
// ctx.ilstreet { on, war, debug }
import { ctx } from "../../core/ctx.js";
import { addPiece } from "../jerusalem/index.js";
import { SWITCH } from "./data.js";
import { buildStands } from "./stands.js";
import { warDebug, FW, WAR } from "./war.js";
import { shopsDebug } from "./shops.js";
import { lifeDebug, LF } from "./life.js";
import { snowDebug, SN } from "./snow.js";

addPiece("falafel", buildStands);
// (?flake=1: it's snowing in Jerusalem on this page — a look, a test)
if (typeof location !== "undefined" && new URLSearchParams(location.search).get("flake") === "1") snowDebug.now(0);
LF.busy = () => WAR.busy || !!warDebug.SH.on || SN.busy || (!!SN.phase && SN.phase !== "melt");          // (nobody asks the way to the shuk while it snows)
ctx.ilstreet = { on: SWITCH, get war() { return { lead: FW.lead, peace: !!FW.peace, own: FW.own }; }, debug: Object.assign(warDebug, { shops: shopsDebug, life: lifeDebug, snow: snowDebug }) };
