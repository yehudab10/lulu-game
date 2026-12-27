// features/ball — 🏀 EVERY HOOP PLAYS (ci/playable-out, the owner 2026-12-27: "things already in the game … playable, for example a basketball
// court"). She walks up to a hoop, the ball lies there, ✋ picks it up; she dribbles where she walks, holds ✋ and lets go in the green, gets her
// own rebound. No menu, no mode: walking off ends it. 21 at the chalk mark, one-on-one with whoever stands at the court, H-O-R-S-E at Lakewood's
// board (useit/horse.js, with her own hands now). A friend at the hoop sees the same ball and the same score and just joins in.
//   index.js   this: finds the nearest hoop twice a second, loads the rest when she's near one (nothing of it is in the first drive)
//   sites.js   every hoop in the world · rules.js the ball's flight, the meter, 21, one-on-one (pure) · folk.js who plays, how well, what they say
//   game.js    the ball, her hands, the shot, the local · look.js what is drawn · wire.js friends (d.x.bk) and strangers
//   ctx.ball { on, site, holding, shootFrom(at, site, cb) (useit/horse.js: a shot by hand from a spot), debug }
// Nothing pays (golden rule 5): firsts, her records, the chalk under the hoop.
import { ctx, on, hook } from "../../core/ctx.js";
import { store } from "../../core/save.js";
import { nearest } from "./sites.js";
import { holyNow } from "../storefronts/hours.js";

export const SWITCH = { on: !(typeof location !== "undefined" && /[?&]ball=0\b/.test(location.search)) };
export const S = store("ball", { shots: 0, made: 0, streak: 0, far: 0, best21: 0, beat: {}, lost: {}, tip: 0 });
export const B = { game: null, coming: null, t: 0, tries: 0, holy: null };
const ready = () => SWITCH.on && ctx.enabled("ball");
/** No ball games on Shabbos and Yom Tov: the ball is put away. */
export const holy = () => (B.holy != null ? B.holy : (() => { try { return holyNow(); } catch (e) { return false; } })());
const here = () => (ready() && ctx.state === "footRun" && ctx.foot && ctx.foot.active && ctx.foot.pos && !(ctx.G && ctx.G.mode === "dina") ? ctx.foot.pos : null);

hook("prerender", dt => {
    if (!ready() || ctx.paused) return;
    B.t -= dt || 0.016;
    if (B.t <= 0) {
        B.t = 0.5;
        const P = here(), site = P && !holy() ? nearest(P, 42) : null;
        if (site && !B.game && !B.coming && B.tries < 3) B.coming = import("./game.js").then(m => { B.game = m; B.coming = null; }).catch(e => { B.coming = null; B.tries++; console.error("[ball]", e); });
        if (B.game) B.game.look(site, P);
    }
    if (B.game) B.game.tick(dt || 0.016);
});
on("town:leave", () => { if (B.game) B.game.look(null, null); });
on("run:start", () => { if (B.game) B.game.look(null, null); });

const NONE = [];
ctx.ball = {
    get on() { return ready(); },
    /** The hoop she's at (sites.js) | null · she has the ball in her hands · a shot by hand from a spot (→ false: not loaded yet) */
    get site() { return B.game ? B.game.G.site : null; },
    get holding() { return !!(B.game && B.game.holding()); },
    shootFrom(at, cb) { return !!(B.game && B.game.shootFrom(at, cb)); },
    get debug() { return { B, S, nearest, G: B.game && B.game.G, game: B.game }; },
};
// (strangers near her: the ball in her hands, and up in the air — a puppet on the update she sends anyway)
on("boot", () => {
    if (!ctx.mp || !ctx.mp.showMine) return;
    ctx.mp.showMine("ball_low", { model: "ballProp", y: 0.8, source: () => (B.game ? B.game.mine(0) : NONE) });
    ctx.mp.showMine("ball_up", { model: "ballProp", y: 2.7, source: () => (B.game ? B.game.mine(1) : NONE) });
});
