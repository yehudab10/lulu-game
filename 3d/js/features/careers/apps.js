// features/careers/apps.js — 📲 the "Your work" rows for apps on the Kumquat phones (roadmap 63 × 64; plan §12 of
// 3d/docs/next/ci-careers.md). The rows' facts live in apps/sdktable.js (the docs read them); careers gives the code.
// Looking only: no row clocks in, pays, rules or touches another player. Empty / nothing when careers is off.
import { ctx, on } from "../../core/ctx.js";
import { SDK_ROWS } from "../apps/sdktable.js";
import { appRoles, appShift, appCalls, appLedger } from "./engine.js";

const FN = { "job.roles": appRoles, "job.shift": appShift, "job.calls": appCalls, "job.ledger": appLedger };

on("boot", () => {
    const add = ctx.apps && ctx.apps.sdk && ctx.apps.sdk.add;
    if (!add) return;
    for (const row of SDK_ROWS) if (FN[row.name]) add(Object.assign({}, row, { fn: FN[row.name] }));
});
