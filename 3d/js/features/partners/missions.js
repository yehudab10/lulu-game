// features/partners — the crimes for two as 👯 › Missions (ci/friends stage 2, step 3: ctx.group.invitable). They still
// happen the way they always did — by DOING them, each on her own screen (index.js); the mission is the invitation +
// the plan. ci/crimefix (owner, 2026-11-29: "difficult to understand how to do something … together"): instead of a
// 5-second banner, the plan STAYS on the objective line until it's done — what to do in plain words, where her partner is
// — and ❚❚ › Stop <the mission> backs out (no penalty: nothing was at stake yet). Done (partners:job) → the line goes.
import { ctx, on, hook, css, addMenuItem } from "../../core/ctx.js";
import * as H from "../../hud.js";
import { PAY } from "./index.js";

const half = k => Math.floor(PAY[k].pot / 2);
const LIFE = ctx.TEST ? 600 : 300;           // s the plan stays up if nothing happens
const defs = () => [
    { id: "partners.dare", kind: "dare", icon: "🎲", title: "Double dare", blurb: `Break the same rule together. You each get ${half("dare")} coins.`,
      line: "Run the same stop sign or speed trap a few seconds apart." },
    { id: "partners.grab", kind: "grab", icon: "🚗", title: "Flag & grab", blurb: "One of you stops a car, the other takes it.",
      line: "One of you waves a car down (✋ by the road). The other takes it." },
    { id: "partners.ring", kind: "ring", icon: "🔔", title: "Ring & sneak", blurb: "One of you sneaks into a house, the other rings the bell.",
      line: "One of you sneaks into a house. The other rings its bell." },
];                                  // (built at boot: index.js imports this file, so PAY isn't ready while it loads)
const why = () => {
    if (!ctx.enabled("partners") || !ctx.law) return "This is off right now.";
    const p = ctx.party, k = p && p.active && p.activity && p.activity.k;
    return k === "roam" || k === "trip" ? "" : "You can only do this with friends.";
};

css("partners-plan", `
.pz-plan { display: none; flex-direction: column; align-items: center; gap: 3px; pointer-events: none; margin-top: 6px; }
.pz-plan.on { display: flex; }
.pz-plan b { background: rgba(33,18,46,.84); color: #FFE082; border-radius: 999px; padding: 5px 16px; font-weight: 700; font-size: 15px; white-space: nowrap; border: 2px solid #7E57C2; }
.pz-plan small { background: rgba(255,248,238,.9); color: var(--ink, #2b1b2e); border-radius: 12px; padding: 2px 12px; font-weight: 600; font-size: 12px; white-space: normal; width: max-content; max-width: min(84vw, 560px); text-align: center; line-height: 1.25; }
@media (max-width: 560px) { .pz-plan b { font-size: 12px; padding: 4px 10px; } .pz-plan small { font-size: 10px; } }
body.tv .pz-plan b { font-size: 24px; padding: 8px 24px; } body.tv .pz-plan small { font-size: 18px; }
`);
const M = { on: null, el: null, t: 0, txt: "" };
function chip() {
    if (M.el && M.el.isConnected) return M.el;
    M.el = document.createElement("div");
    M.el.className = "pz-plan";
    M.el.innerHTML = "<b></b><small class=\"hud-secondary\"></small>";
    const slot = H.hudSlot("center");
    if (slot) slot.appendChild(M.el);
    H.objective(M.el, { prio: H.OBJ.mission, id: "partners", icon: "🔗" });
    return M.el;
}
const nameOf = uid => { try { return ctx.party.displayName(uid); } catch (e) { return "your partner"; } };
function where(uid) {
    const rc = ctx.party && ctx.party.remoteCar ? ctx.party.remoteCar(uid) : null, me = ctx.foot && ctx.foot.active && ctx.foot.pos ? ctx.foot.pos : ctx.car && ctx.car.pos;
    if (!rc || !rc.shown || !me) return `${nameOf(uid)} is somewhere else.`;
    const d = Math.hypot(rc.x - me.x, rc.z - me.z);
    return d < 30 ? `${nameOf(uid)} is right here.` : `${nameOf(uid)} is ${Math.round(d)} m away.`;
}
/** The plan's line: what to do (this crime's) + where her partner is. */
function paint() {
    const m = M.on, el = chip();
    if (!m) { if (el.classList.contains("on")) el.classList.remove("on"); M.txt = ""; return; }
    const t1 = `${m.def.icon} ${m.def.title} with ${nameOf(m.with)}`, t2 = `${m.def.line} ${where(m.with)}`;
    const k = t1 + "|" + t2;
    if (k !== M.txt) { M.txt = k; el.querySelector("b").textContent = t1; el.querySelector("small").textContent = t2; }
    el.classList.add("on");
}
function start(def, { members, me }) {
    const others = members.filter(u => u !== me);
    if (!others.length) return;
    M.on = { def, with: others[0], until: performance.now() + LIFE * 1000 };
    paint();
}
export function stopPlan() { M.on = null; paint(); }
// done (index.js pays it), the partner left, the party ended, or it ran out of time → the line goes
on("partners:job", e => { if (M.on && e && e.kind === M.on.def.kind) stopPlan(); });
let acc = 0;
hook("hud", dt => {
    if (!M.on) return;
    if ((acc += dt || 0) < 0.5) return;
    acc = 0;
    const p = ctx.party;
    if (!p || !p.active || !p.members().includes(M.on.with) || performance.now() > M.on.until) { stopPlan(); return; }
    paint();
});
addMenuItem("pause", { id: "partnersStop", order: 86, cls: "alt", label: () => (M.on ? `${M.on.def.icon} Stop the ${M.on.def.title.toLowerCase()}` : ""), visible: () => !!M.on, action: () => stopPlan() });

let reg = false;
function register() {
    if (reg || !ctx.group || !ctx.group.invitable) return reg;
    for (const d of defs()) ctx.group.invitable({ id: d.id, icon: d.icon, title: d.title, blurb: d.blurb, max: 2, canStart: why, start: o => start(d, o) });
    return (reg = true);
}
on("boot", register);
on("boot", () => { if (ctx.partners) ctx.partners.plan = planDebug; });
export const planDebug = { M, start: (id, o) => { const d = defs().find(x => x.id === id); if (d) start(d, o); return !!d; }, stopPlan };
