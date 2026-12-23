// features/gallery/hum.js — 🎶 B-FLAT, WITH COMPRESSOR: the piece that hums, in the gallery and in her living room: louder the closer she is, and every ninth minute it
// stops for a while (with a shudder), and you find out how alone you are. A few quiet tones; nothing when she isn't near one.
import { ctx, hook } from "../../core/ctx.js";
import { tone } from "../interiors/fx.js";
import { HG } from "./hang.js";
import { R } from "./room.js";
export const HUM = { n: 0, quiet: false }; let t = 0;
hook("hud", dt => {
    if ((t -= dt || 0.016) > 0) return; t = 0.5; const rt = R.rt || HG.rt, set = R.rt ? R.art : HG.set; if (!rt || rt.disposed || !set || !set.items || ctx.paused || ctx.skipping) return; const me = rt.lulu.obj.position; let d = 9; for (const i of set.items) if (i.id === "hum" && !i.gone) d = Math.min(d, Math.hypot(i.x - me.x, i.z - me.z)); if (d > 6) return;
    const s = Date.now() / 1000 % 540, off = s > 505, was = HUM.quiet; HUM.quiet = off; const v = Math.pow(1 - d / 6, 1.4); if (off) { if (!was) for (let k = 0; k < 3; k++) tone(90 - k * 18, 0.09, "square", 0.05 * v, 50, k * 0.11); return; } t = 1.5; HUM.n++; tone(116.54, 1.9, "triangle", 0.05 * v); tone(58.27, 1.9, "sine", 0.08 * v); tone(233.1, 1.7, "sine", 0.012 * v, 0, 0.1);
});
