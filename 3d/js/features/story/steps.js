// features/story/steps.js — WHAT ONE HEARS OF WHO WALKS: a step when a foot comes down (a real body's own feet; the gray ones by the way they've gone), on the ground that is under it, softer farther off.
// In chapter.js: steps: { stone: ["step-stone-1", …], "stone-bare": [...], earth: [...] } (files in the chapter's sound folder; "…-bare" = without shoes, when there is one) ·
// feet: { her: "weak" } in a scene: those feet sound like that table, whatever they walk on (steps: { weak: […] }) ·
// floors: { home: ["earth", { in: [x0, z0, x1, z1], is: "stone" }, …] } per piece: the ground, and rectangles of another (the last one that fits). No table, no steps.
const FAR = 11, WALK = 0.62;
export const floorAt = (F, x, z) => { let is = null; for (const f of [].concat(F || [])) if (typeof f === "string") is = f; else if (x >= f.in[0] && x <= f.in[2] && z >= f.in[1] && z <= f.in[3]) is = f.is; return is; };
/** all the files a piece can need */
export const stepsOf = (chapter, piece, feet) => { const F = [].concat((chapter.floors || {})[piece] || []).map(f => f.is || f), S = chapter.steps || {}; return [...new Set([...F, ...Object.values(feet || {})].flatMap(k => [...(S[k] || []), ...(S[k + "-bare"] || [])]))]; };
export function makeSteps({ chapter, G, sound }) {
    const S = chapter.steps, was = new WeakMap(), P = { x: 0, y: 0, z: 0 };
    return S ? (dt, feet) => {
        if (!dt) return; const c = G.camera && G.camera.cam ? G.camera.cam.position : P;
        for (const f of [G.her, ...G.folk.values()]) {
            const v = f === G.her ? f.speed || 0 : f.p.obj.userData.speed || 0, a = f.p.actor; let w = was.get(f); if (!w) was.set(f, w = { n: 0, d: 0 }); if (!f.p.obj.visible) continue;
            let down = false; if (a && a.ph !== undefined && a.sp !== undefined) { const n = Math.floor((a.ph + 0.02) * 2) % 2; down = n !== w.n && a.sp > 0.12; w.n = n; } else { w.d += v * dt; if (v < 0.05) w.d = WALK * 0.6; else if (w.d > WALK) { w.d -= WALK; down = true; } } if (!down) continue;
            const own = feet && feet[f === G.her ? "her" : f.id], k = own && S[own] ? own : floorAt((chapter.floors || {})[G.piece && G.piece.id], f.x, f.z), bare = !(f.p.shod || a && a.wears), L = k && (bare && S[k + "-bare"] || S[k]); if (!L) continue;
            const d = Math.hypot(f.x - c.x, (f.y || 0) + 1 - c.y, f.z - c.z); if (d < FAR) sound.vary(L, (f === G.her ? 0.34 : 0.28) * Math.min(1, 0.55 + v * 0.4) * (1 - d / FAR) ** 1.2);
        }
    } : () => { };
}
