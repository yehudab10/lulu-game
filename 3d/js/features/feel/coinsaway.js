// features/feel/coinsaway.js — the road's coins aren't drawn round her car while a scene plays there (a police stop, an arrest,
// a talk at the window): the officer walked straight through them, and one the size of a wheel hung in front of his face. They are
// not taken: the moment the scene is over they are back. (core/coin.js › coinPose reads `under`, as features/coach does.)
import { ctx, hook } from "../../core/ctx.js";

export const SCENES = new Set(["lawBust", "lawStop", "lawArrest", "fedsCalm", "communityScene", "underworldDeal", "storyTalk"]);
const R = 45;
const near = (q, p) => (q.x - p.x) * (q.x - p.x) + (q.z - p.z) * (q.z - p.z) < R * R;
hook("tick", () => {
    if (!SCENES.has(ctx.state) || !ctx.car || !ctx.world) return;
    const p = ctx.car.pos, T = ctx.town && ctx.town.active ? ctx.town.coins : null, W = ctx.world;
    if (T) { for (const q of T) if (near(q, p)) q.under = (ctx.time || 0) + 0.25; }
    else if (W.chunks) for (const c of W.chunks.values()) if (c.coins && c.s0 < ctx.car.s + 60 && c.s1 > ctx.car.s - 60) for (const q of c.coins) if (near(q, p)) q.under = W.time + 0.25;
});
