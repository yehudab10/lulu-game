// features/story/jerusalem2/toys.js — WHAT ONE PLAYS IN THIS CHAPTER, and with whom ({ play: "oven" } in the script). Whoever does nothing gets through all of it.
import { hear } from "../play/heard.js";
const GAMES = { ladder: () => import("../play/ladder.js"), oven: () => import("../play/oven.js"), stones: () => import("../play/stones.js"), roofs: () => import("../play/roofs.js"), bed: () => import("../play/bed.js") };
export const toys = {
    ...Object.fromEntries([["ladder", "ladder", "playLadder"], ["oven", "oven", "playOven"], ["stones", "stones", "playStones"], ["race", "roofs", "playRoofs"], ["bed", "bed", "playBed"]].map(([id, file, fn]) => [id, hear(id, () => GAMES[file]().then(m => m[fn]))])),       /* (play/heard.js goes around each of them: what one hears) */
    /** (nothing to play: Yose comes the last steps and spares one leg) */ limp: async () => async G => {
        const { puppet } = await import("../play/puppet.js"), f = G.folk.get("yose"), p = puppet(f.p, { base: "content:.2" }), A = [f.x, f.z], B = [-1.7, 1.6], L = Math.hypot(B[0] - A[0], B[1] - A[1]); let t = 0, s = 0, ph = 0; f.walks = true;
        await G.until(dt => { t += dt; const on = t > 1.6 && s < L, bad = Math.max(0, Math.sin(ph)), v = on ? 0.42 - 0.24 * bad : 0; if (on) { ph += dt * 5.2; s = Math.min(L, s + v * dt); } f.x = A[0] + (B[0] - A[0]) * s / L; f.z = A[1] + (B[1] - A[1]) * s / L; f.pace = v; const to = on ? Math.atan2(B[0] - A[0], B[1] - A[1]) : s >= L ? 160 * Math.PI / 180 : f.h; f.h += Math.atan2(Math.sin(to - f.h), Math.cos(to - f.h)) * Math.min(1, dt * 3); p.side = on ? 0.15 * bad : p.side * (1 - Math.min(1, dt * 4)); p.lean = on ? 0.06 + 0.07 * bad : 0; return t > 8 && s >= L; });
        f.walks = false; f.pace = 0; p.drop();
    },
    /** the afternoon, with all of them in it */ home: () => import("../play/home.js").then(m => (G, b, X) => m.playHome(G, b, X, toys)),
};
