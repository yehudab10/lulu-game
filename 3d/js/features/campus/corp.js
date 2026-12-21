// features/campus/corp.js — 🏢 Kumquat on ci/corporate's ctx.corp (roadmap 72 A's contract: 3d/docs/next/ci-corporate.md §2).
// Feature-detected: while ctx.corp isn't there (its branch hasn't landed) the park simply has no jobs desk — Tova says
// "soon". When it is: Kumquat is ONE company row (its own ladder names, its seeded books a stock market can price later),
// Tova's "Working here" opens ctx.corp.desk(rt, "kumquat") (hiring / her job — rule 13: it asks), and a leaked prototype
// moves the books (lab.js → effect). Shifts in the park's own rooms wait for corporate's runner hook (asked for: a work row's
// `at: "campus:<room>"`).
import { ctx, on } from "../../core/ctx.js";

export const KUMQUAT = {
    id: "kumquat", name: "Kumquat", short: "Kumquat", kind: "phone maker", icon: "🍊", lap: 2745, home: "hw:campus",
    colors: { brand: "#FF8A3D", ink: "#2B2F33", wall: "#F7F8FA", accent: "#43A047" },
    sign: ["KUMQUAT", "phones · Kumquat Park"], tagline: "Think orange.",
    ladder: ["Maven", "Campus guide", "Keynote crew", "Engineer", "CEO"],
    books: { income: 64000, costs: 52000, rep: 78, staff: 420, owes: 900, wobble: 0.05 },
    boss: "Mr. Zev Pomeranc", deskWho: "Tova (reception)",
    /** ci/corporate: her shifts count as "in town" while she is at the park (careers env › placeOk) */
    at: () => !!(ctx.campus && ctx.campus.at(260)),
};
let added = false;
/** Register Kumquat with ctx.corp (once, when it's there). → the row or null */
export function corpReady() {
    const C = ctx.corp;
    if (!C || !C.addCompany) return null;
    if (!added) { try { added = !!C.addCompany(KUMQUAT); } catch (e) { added = false; } }
    return added ? KUMQUAT : null;
}
on("boot", () => { corpReady(); });
/** Tova's desk: corporate's hiring / my-job menu, or null when there's no corporate yet. */
export function openDesk(rt) {
    if (!corpReady() || !ctx.corp.desk) return null;
    try { return ctx.corp.desk(rt, KUMQUAT.id); } catch (e) { console.error("[campus] corp desk", e); return null; }
}
/** Move Kumquat's books (her deed): { income, costs, rep, owes } — nothing when there's no corporate. */
export function corpEffect(fx, why) {
    if (!corpReady() || !ctx.corp.effect) return null;
    try { return ctx.corp.effect(KUMQUAT.id, fx, why); } catch (e) { return null; }
}
