// features/hustle — 🎼 MUSIC FOR A MOMENT (the tracks and the rooms' music are in js/score.js).
//
//   🚨 a police chase   'Left Lane Getaway' takes over from the trip's own music while cops are after her — in the car on
//                       LULU FM (a radio station she picked keeps playing: the DJ reads the news instead), and on foot.
//                       When the chase is over (she got away, talked her way out…) the music it replaced comes back.
//   🤫 a stranger's house   tiptoeing in: 'Tiptoe'. Waved in / a guest: the warm home theme. (The room engine puts the
//                       street's music back when she leaves.)
//
// It never fights anyone: it only replaces the plain driving / walking tracks, and a scene that sets its own music
// (court, the ER, a room…) simply wins.
import { ctx, on } from "../../core/ctx.js";
import * as A from "../../audio.js";
import { MOMENTS } from "../../score.js";
import { S as RADIO_SAVE, inCar } from "./radio.js";

const DRIVE = "../luludriving.mp3", WALK = "../walking.mp3";
const SC = { chase: false, log: [] };
const note = what => { SC.log.push({ what, t: +ctx.time.toFixed(1) }); if (SC.log.length > 12) SC.log.shift(); };
/** The plain "nothing special is happening" tracks a moment may replace. */
const plain = src => src === DRIVE || src === WALK || (!!src && !!ctx.G && src === ctx.G.music);
const world = () => (ctx.state === "playing" || ctx.state === "footRun") && !ctx.view;

on("cop:chase", e => { SC.chase = !!(e && e.active); });
on("run:start", () => { SC.chase = false; });
on("state", ({ to }) => { if (to === "title") SC.chase = false; });

/** Every frame (index.js, the "tick" hook). Cheap: two string compares when nothing is going on. */
export function scoreTick() {
    if (!ctx.enabled("hustle")) return;
    const cur = A.musicSrc();
    if (SC.chase) {
        if (!world() || !plain(cur)) return;
        if (inCar() && RADIO_SAVE.station !== "auto") return;          // her station keeps playing
        A.setMusic(MOMENTS.chase);
        note("chase");
    } else if (cur === MOMENTS.chase) {
        A.setMusic(ctx.state === "footRun" ? WALK : ((ctx.G && ctx.G.music) || DRIVE));
        note("chase over");
    }
}

// a stranger's house (features/homes): how she came in picks the music
on("homes:enter", e => {
    if (!ctx.enabled("hustle") || !e) return;
    A.setMusic(e.mode === "guest" ? MOMENTS.guest : MOMENTS.sneak);
    note(e.mode === "guest" ? "guest" : "sneak");
});

export const score = {
    /** What the score is doing (tests). */
    state() { return { chase: SC.chase, src: A.musicSrc(), log: SC.log.slice() }; },
};
