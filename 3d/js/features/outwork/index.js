// features/outwork — 🧰 OUT TO WORK (roadmap 105 B, ci/earnown; plan + hand-over: 3d/docs/next/ci-earnown.md): the dear toys earn a little, when SHE works them.
//   data.js numbers + every word · rules.js the arithmetic (pure) · state.js the save, the purse · street.js who stands on the street with a job
//   boat.js her ship for a party · sky.js a nervous passenger · film.js a film in her place · parade.js her cars behind a band · friends.js what her group sees
// ctx.outwork = { on, worth(kind), debug } · events: outwork:done { kind, q, n, word }
import { ctx, hook } from "../../core/ctx.js";
import { saveSoon } from "../../core/save.js";
import * as R from "./rules.js";
import { S, OW, live, worth, paid } from "./state.js";
import * as street from "./street.js";
import * as boat from "./boat.js";
import * as sky from "./sky.js";
import * as film from "./film.js";
import * as parade from "./parade.js";

const today = () => (ctx.realestate && ctx.realestate.today ? ctx.realestate.today() : Math.floor(Date.now() / 864e5));
/** People forget: by the clock of her playing, and overnight. */
export function tick(dt) { if (!live()) return; const d = today(), n = S.day == null ? 0 : d === S.day ? 0 : 1; if (S.day !== d) { S.day = d; saveSoon(); } if (n || /^(footRun|playing|interior)$/.test(ctx.state || "")) R.forget(S.thin, dt, n); }
let acc = 0; hook("hud", dt => { if ((acc += dt) < 1) return; const d = acc; acc = 0; tick(d); });
ctx.outwork = { get on() { return live(); }, worth, sendParade: null, debug: { S, OW, R, tick, paid, street, boat, sky, film, parade } };
