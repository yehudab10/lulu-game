// features/story/jerusalem2/toys.js — WHAT ONE PLAYS IN THIS CHAPTER, and with whom ({ play: "oven" } in the script). Whoever does nothing gets through all of it.
import { hear } from "../play/heard.js";
const GAMES = { ladder: () => import("../play/ladder.js"), oven: () => import("../play/oven.js"), stones: () => import("../play/stones.js"), roofs: () => import("../play/roofs.js"), bed: () => import("../play/bed.js") };
export const toys = {
    ...Object.fromEntries([["ladder", "ladder", "playLadder"], ["oven", "oven", "playOven"], ["stones", "stones", "playStones"], ["race", "roofs", "playRoofs"], ["bed", "bed", "playBed"]].map(([id, file, fn]) => [id, hear(id, () => GAMES[file]().then(m => m[fn]))])),       /* (play/heard.js goes around each of them: what one hears) */
    /** (nothing to play: Yose comes to her along the wall and spares one leg; in the middle he stands and holds his knee, sees that she's looking, and goes on as if nothing were the matter) */ limp: async () => async G => {
        const { puppet } = await import("../play/puppet.js"), f = G.folk.get("yose"), p = puppet(f.p, { base: "content:.2" }), o = f.p.obj, A = [f.x, f.z], B = [-1.7, 1.6], L = Math.hypot(B[0] - A[0], B[1] - A[1]), way = Math.atan2(B[0] - A[0], B[1] - A[1]), hers = G.her.p.obj; let t = 0, s = 0, ph = 0, rest = 0, bow = 0; f.walks = true;
        await G.until(dt => {
            t += dt; const still = s > L * 0.52 && rest < 2.1; if (still) rest += dt; const on = t > 0.5 && s < L && !still, bad = Math.max(0, Math.sin(ph)), v = on ? 0.62 - 0.44 * bad : 0; if (on) { ph += dt * 6.4; s = Math.min(L, s + v * dt); } f.x = A[0] + (B[0] - A[0]) * s / L; f.z = A[1] + (B[1] - A[1]) * s / L; f.pace = v;
            const to = s >= L ? 160 * Math.PI / 180 : way; f.h += Math.atan2(Math.sin(to - f.h), Math.cos(to - f.h)) * Math.min(1, dt * 3); bow += ((still && rest < 1.35 ? 1 : 0) - bow) * Math.min(1, dt * 5);
            p.side = on ? 0.26 * bad : p.side * (1 - Math.min(1, dt * 4)); p.lean = (on ? 0.05 + 0.16 * bad : 0) + bow * 0.62; p.body.position.y = -0.045 * (on ? bad : 0) - bow * 0.05;
            if (bow > 0.25) { const c = Math.cos(f.h), n = Math.sin(f.h); p.world.R = o.position.clone().set(f.x + n * 0.13 - c * 0.06, 0.40, f.z + c * 0.13 + n * 0.06); } else p.world.R = null;
            if (still && rest > 0.9 || s >= L) p.look(hers.position.x, 1.25, hers.position.z); else if (bow > 0.3) p.look(f.x + Math.sin(f.h) * 0.5, 0.2, f.z + Math.cos(f.h) * 0.5); else p.look(null); return t > 7.6 && s >= L;
        });
        f.walks = false; f.pace = 0; p.drop();
    },
    /** Yose's grasshopper */ hopper: () => import("../play/hopper.js").then(m => m.playHopper),
    /** Shimon across the street */ wave: () => import("../play/wave.js").then(m => m.playWave),
    /** the afternoon, with all of them in it */ home: () => import("../play/home.js").then(m => (G, b, X) => m.playHome(G, b, X, toys)),
};
