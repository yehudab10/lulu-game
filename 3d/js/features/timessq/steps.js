// features/timessq/steps.js — 🟥 THE RED STEPS: she sits on them with everybody else and watches the screens (useit's seats: ✋ SIT, the stick gets her up;
// a friend sits beside her, 0 messages). The lens goes behind her shoulder and looks up the square, at the tower and the ball.
import { ctx, on } from "../../core/ctx.js";
import { STEPS, TOWER } from "./layout.js";
import { T, timessqOn } from "./state.js";

const SEAT0 = 3900, XS = [-7.2, -4.4, -1.6, 1.6, 4.4, 7.2], ROWS = [10, 9, 8];          // (seat numbers are read by whoever is in this town: Tel Aviv + Coney have their own 3900s)
/** The places kept free for players (and nobody's head right in front of one): [{ x, row, id }] (town-local). */
export const SEATS = ROWS.flatMap((row, r) => XS.map((x, i) => ({ x: STEPS.x + x + (r % 2 ? 0.9 : 0), row, id: SEAT0 + r * XS.length + i })));
export const taken = (x, row) => SEATS.some(s => row >= s.row && Math.abs(s.x - x) < 0.8);
let list = null, at = null;
function seats() {
    if (!T.P || !timessqOn()) return null; const O = ctx.manhattan.origin; if (list && at === O) return list; at = O; const tall = ctx.camera.aspect < 1;
    return (list = SEATS.map(s => { const x = O.x + s.x, y = (STEPS.n - s.row - 1) * STEPS.rise, z = O.z + STEPS.z0 + s.row * STEPS.run + 0.22;
        return { x, z, rot: 0, y, kind: "bench", id: s.id, seat: 0.18, label: "🟥 SIT ON THE STEPS", stand: { x, z: O.z + STEPS.z0 + STEPS.n * STEPS.run + 0.7 }, first: "tsqSteps", firstText: "Your first sit on the red steps",
            cam: { from: { x: x + (s.x > STEPS.x ? -1.1 : 1.1), y: y + (tall ? 3.0 : 2.75), z: z - (tall ? 4.4 : 3.9) }, look: { x: O.x + STEPS.x + (TOWER.cx - STEPS.x) * 0.24, y: tall ? 6 : 3.4, z: O.z + STEPS.z0 + 45 } } }; }));
}
on("boot", () => { if (ctx.useit && ctx.useit.seats) ctx.useit.seats(seats); });
on("timessq:gone", () => { list = null; });
