// features/space/orbit/ride.js: 🎫 what the rest of the game knows of a ride before there is one: the record of the one she is on (RD.on), where she sits, where the camera stands, how somebody speaks up there.
// The ride itself (trip.js, its rooms, Earth, the station, the way home: 280 KB of source, and the ship's own measures) comes late: load() in index.js, when she is on the site. Nothing here may import those.
import { ctx } from "../../../core/ctx.js";
import { SEAT } from "./orbit-data.js";

/** the ride she is on; what the last one cost */
export const RD = { on: null, last: null };
export const tall = () => ctx.camera.aspect < 0.8, SEATED = [-SEAT.x, SEAT.y - 0.62, SEAT.z + 0.05];
export const say = (r, who, t, s = 2.6, y = 0.42) => { if (!t || r.hushT > 0) return; try { ctx.foot.clearSay && ctx.foot.clearSay(who); ctx.foot.say(who, t, s, { own: true, y }); } catch (e) { /* nobody to say it over */ } };
export const lulu = (r, t, s) => { if (!t) return; r.act.talk(Math.min(2.4, 0.4 + t.length * 0.05)); say(r, r.head, t, s, 0.28); };
/** [where the camera is, what it looks at, how wide], by the shape of the screen */
export const SHOT = {
    straps: t => (t ? [[-0.36, 0.02, -1.62], [-0.62, -0.50, 0.42], 58] : [[0.42, 0.02, -1.45], [-0.46, -0.46, 0.42], 50]),
    count: t => (t ? [[-0.30, 0.10, -1.42], [-0.60, -0.28, 0.42], 56] : [[0.30, 0.10, -1.35], [-0.38, -0.26, 0.5], 50]),
    face: (t, x) => (t ? [[-0.38, 0.22, -1.62], [-0.60, -0.18, 0.42], 60] : [[0.55, 0.22, -1.52], [-0.30, -0.12, 0.42], 54]),
    /** out of her own eyes: her two gloves, the pencil on its string, the window */
    glass: t => (t ? [[-0.62, 0.0, 0.42], [-0.42, -1.10, -3.0], 82] : SHOT.beside(t)),
    /** from the side: she, and the window with what is in it (a wide screen has room for both; a tall one goes by it on the way) */
    beside: t => (t ? [[1.30, 0.34, -0.15], [-1.20, -0.20, -1.20], 74] : [[1.75, 0.46, -0.30], [-0.95, -0.12, -1.42], 62]),
    /** close: her face, and what the window puts on it */
    light: t => (t ? [[-0.05, 0.12, -1.0], [-0.68, -0.16, 0.42], 62] : SHOT.beside(t)),
    /** over her couch, at the window */
    over: t => (t ? [[-0.40, 0.60, 1.50], [-0.32, -0.30, -2.4], 72] : [[1.15, 0.30, 0.75], [-0.80, -0.30, -1.0], 62]),
    wonder: t => (t ? [[0.02, 0.36, -1.55], [-0.62, -0.10, 0.42], 60] : [[0.55, 0.40, -1.55], [-0.52, -0.02, 0.42], 54]),
    rise: t => (t ? [[1.62, 0.50, 0.75], [-0.62, -0.20, -0.35], 66] : [[1.75, 0.55, 0.95], [-0.45, -0.05, -0.55], 58]),
    window: t => (t ? [[0.12, 0.46, -2.12], [0.05, 0.225, -3.1], 75] : [[0.13, 0.32, -1.24], [0.06, 0.25, -3.1], 57]),
    glued: t => (t ? { p: [-0.34, -1.66, -2.52], r: [0.10, -0.12, 0.10] } : { p: [-1.02, -1.25, -2.15], r: [0.30, -0.42, 0.0] }),
};
