// ─────────────────────────────────────────────────────────────────────────
//  features/play — the playground: "more interactive, more beauty, more fun".
//
//   📸 photo.js     Photo mode (📱 Camera + the title): free orbit camera, filters,
//                   frames (postcard / hearts / polaroid / WANTED), Lulu poses,
//                   save a PNG, a little album of the last 6 shots
//   🪙 gelt.js      her old golden dreidels → coins, once (the road's dreidels are gone —
//                   their spots are ordinary road coins now, spots.js)
//   🛹 ramps.js     Stunt ramps: visual jump arc, swooping camera, slow-mo,
//                   mid-air spins, LEAPFROG over traffic, springy landings
//   spots.js        where ramps / parked trucks / coin patterns go in each road chunk
//   poses.js        Lulu's photo poses · frames.js the photo looks · fx.js confetti + sparkles
//
//  Random roadside content is gated by ctx.enabled("play") (tests opt in with
//  ?test&enable=play). Service for tests / other features: ctx.play.
// ─────────────────────────────────────────────────────────────────────────
import { ctx } from "../../core/ctx.js";
import { LANES_OURS } from "../../world.js";
import { SAVE } from "./common.js";
import { J, ramps, RAMP } from "./ramps.js";
import { placeRamp, placeTruck, chunkAt, COIN_KEEP } from "./spots.js";
import { geltDebug } from "./gelt.js";
import { photo, openPhoto } from "./photo.js";
import { poseDebug } from "./poses.js";

const lane = d => LANES_OURS.reduce((a, l) => Math.abs(l - d) < Math.abs(a - d) ? l : a, LANES_OURS[0]);

ctx.play = {
    get save() { return SAVE; },
    /** The jump: { y, air, airT, spin, leaps, jumps, lastAir, lastSpin, lastClean, … } */
    jump: J,
    photo,
    openPhoto,
    debug: {
        /** A stunt ramp `ahead` metres in front (centre), lane d (default: her lane). */
        spawnRamp(ahead = 50, d = null) {
            const s = ctx.car.s + ahead, ch = chunkAt(s);
            return !!placeRamp(ch, ctx.world, s, d == null ? lane(ctx.car.d) : d, ch ? ch.k : -1);
        },
        /** A parked truck on the right shoulder (its tucked-away coins only come with a chunk's own build). */
        spawnTruck(ahead = 60) {
            const s = ctx.car.s + ahead, ch = chunkAt(s);
            if (ch) placeTruck(ch, ctx.world, s, ch.k);
            return !!ch;
        },
        pose: poseDebug,
        /** The road coins the planner laid on the old dreidel spots, in the built chunks: [{ k, i, s, d, value, play }] */
        coins() { const out = []; for (const ch of ctx.world.chunks.values()) (ch.coins || []).forEach((c, i) => { if (c.play) out.push({ k: ch.k, i, s: c.s, d: c.d, value: c.value, play: c.play, taken: c.taken }); }); return out; },
        get ramps() { return ramps; },
        RAMP, COIN_KEEP, gelt: geltDebug,
    },
};


