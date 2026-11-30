// 🎞️ PROPS THAT MOVE (ci/animate — the owner: "Anything that doesn't have animation should be added"): the things in the
// world that used to pop or stand still, given a short motion with core/anim.js (ctx.anim) — never longer than ~0.5 s,
// never blocking her, skipped (not popped) when far or over the graphics level's budget. The work list is
// 3d/docs/qa/animate-audit.md › "Still static after ci/roomuse + ci/useit".
//
// Doors (OFF — PROPS.doorSwing): walking out of a building, ctx.anim.door would swing a slab in the wall's colour over a
// dark doorway behind her. Tried 2026-11-30 and switched off: the town's facades differ too much (colonnades, glass
// shopfronts, doorways already baked open) for one overlay to look right — the real fix is the town kit keeping its
// door panels as their own instanced mesh so each real door can turn (a town-engine change, proposed).
import { ctx, on } from "../../core/ctx.js";
import { flags } from "./flags.js";

export const PROPS = { doors: 0, on: true, doorSwing: false, flags };
ctx.props = PROPS;

on("foot:outOfDoor", e => {
    if (!PROPS.on || !PROPS.doorSwing || !ctx.anim || !ctx.anim.door) return;
    // the wall is right behind her: look back along the way she faces
    const g = ctx.anim.door({ wall: { x: e.x, z: e.z, dir: { x: -e.nx, z: -e.nz }, reach: 9 }, from: "open", dur: 0.45, hold: 0.7 });
    if (g) PROPS.doors++;
});
