// features/telaviv/fire.js — 🔥 THE KUMZITZ ON THE SAND (ci/polish-away): after dark (never on Shabbos, never in the rain) a dozen
// people sit round a fire by the water. A guitar she hears from the promenade; sit down in the gap they leave (✋, beach.js) and
// somebody tells a story: a different one each evening she comes, five lines each, then the next voice. Nobody asks for
// anything, nothing pays. Every number + word here. One player hears it on her own screen (a bubble over a person of the ring).
import * as THREE from "three";
import { ctx, emit } from "../../core/ctx.js";
import { store, saveSoon } from "../../core/save.js";
import { toWorld } from "../town/plan.js";
import { tone } from "../interiors/fx.js";

const SAVE = store("tlvFire", { told: 0 });
export const TUNE = { hear: 60, near: 6.5, gap: 4.2, rest: 9, chord: 2.4 };
/** Each evening's story: who tells it (his place in the ring, 0–10) and how it goes. */
export const STORIES = [
    { at: 2, say: ["So my cousin buys a boat. He lives in Be'er Sheva.", "It's the desert. There is no water. We TOLD him there's no water.", "He says: 'That's why it was cheap.'", "He sits in it every Friday. In the parking lot. With a hat.", "And the worst part? It's very relaxing. I go now too."] },
    { at: 8, say: ["I lost my keys on this beach. Eleven years ago.", "Every night I come and look for them. A little to the left each time.", "I found four phones, a wedding ring and a man named Shuki.", "The ring we gave back. Shuki came to live with us.", "The keys were in my other pants. Don't tell my wife I know."] },
    { at: 5, say: ["My grandmother swam here every morning till she was ninety-two.", "The lifeguard was afraid of her. Everybody was afraid of her.", "One day there's a jellyfish. She looks at it. It goes home.", "She said, 'The sea and I have an arrangement.'", "On her birthday we all go in. It's always flat that day. Always."] },
    { at: 1, say: ["You know why the ice coffee here is a slushie?", "A machine broke. In the eighties. The man was too lazy to fix it.", "He says, 'It's a new kind.' People stood in a LINE.", "Forty years later, he still hasn't fixed it.", "He has three houses."] },
    { at: 9, say: ["I once waited for a bus so long that I got married.", "She was also waiting. Same bus. Line five.", "First we complained together. That's how you know it's serious.", "Two hours. By then we'd agreed on the names of the children.", "The bus came. We let it go. We weren't finished."] },
    { at: 4, say: ["When I was a boy I put a letter in a bottle. I threw it far.", "'To whoever finds this: come visit.' And my address.", "Thirty years, nothing. Then a knock on the door.", "A man from Cyprus. With the bottle. And SUITCASES.", "He stayed for lunch. That was in March. He makes a very good salad."] },
    { at: 7, say: ["My cat walks to work with me. I didn't ask her to.", "She waits outside eight hours. The people bring her tuna.", "Last week the boss says one of us is getting a raise.", "I've been there nineteen years.", "She was very decent about it. She shares."] },
];
const HERS = ["Nobody asked my name. They just moved over.", "One guitar, four chords, eleven people who know different words.", "Somebody handed me a potato from the fire. Best meal in Israel."];
// (four chords, round and round: Am F C G, plucked)
const CHORDS = [[220, 261.6, 329.6, 440], [174.6, 220, 261.6, 349.2], [196, 261.6, 329.6, 392], [196, 246.9, 293.7, 392]];
export const FS = { t: 0, c: 0, line: -1, story: null, wait: 0, mine: false, anchor: null };

const shabbos = () => { try { return !!(ctx.il && ctx.il.shabbosIL && ctx.il.shabbosIL()); } catch (e) { return false; } };
export const fireRests = shabbos;
/** Once a frame from the beach, while the fire burns (lit) or not; F = where it is, L = her place (town-local), seated = in a seat. */
export function fireTick(dt, lit, F, L) {
    const d = L ? Math.hypot(L.x - F.x, L.z - F.z) : 999;
    if (!lit || d > TUNE.hear) { FS.story = null; FS.line = -1; FS.mine = false; return; }
    FS.t -= dt;
    if (FS.t <= 0 && !ctx.paused) {
        FS.t = TUNE.chord; const v = 0.034 * (1 - d / TUNE.hear) ** 1.5, C = CHORDS[FS.c++ % 4];
        [0, 1, 2, 3, 2, 1].forEach((k, i) => tone(C[k], 0.9, "triangle", v * (i ? 0.7 : 1), 0, i * 0.3));
    }
    if (d > TUNE.near || ctx.dialogOpen || ctx.state !== "footRun" || !ctx.foot || !ctx.foot.say) return;
    if (!FS.story) { FS.story = STORIES[(SAVE.told | 0) % STORIES.length]; FS.line = -1; FS.wait = 2.2; }
    if ((FS.wait -= dt) > 0) return;
    if (!ctx.useit || !ctx.useit.sitting) { FS.wait = 0.5; return; }                 // (they tell it to whoever sits down)
    const S = FS.story;
    if (++FS.line < S.say.length) {
        const a = Math.PI * 1.5 + (S.at + 1) * Math.PI * 2 / 12, r = 2.35 + (S.at % 2) * 0.25, w = toWorld(F.x + Math.cos(a) * r, F.z + Math.sin(a) * r, {});
        const A = FS.anchor || (FS.anchor = new THREE.Object3D()); A.position.set(w.x, -0.55, w.z); A.updateMatrixWorld(true); if (A.parent !== ctx.scene) ctx.scene.add(A);
        ctx.foot.say(A, S.say[FS.line], TUNE.gap - 0.3); FS.wait = TUNE.gap;
    } else if (!FS.mine) {
        FS.mine = true; ctx.foot.say(ctx.foot.obj, HERS[(SAVE.told | 0) % HERS.length], 3.4);
        SAVE.told = (SAVE.told | 0) + 1; saveSoon(); emit("telaviv:fire", { n: SAVE.told }); emit("stat", { id: "tlvFire", n: 1 }); FS.wait = 9999;       // (one an evening: the next time she comes, the next one)
    }
}
export function fireGone() { if (FS.anchor) FS.anchor.removeFromParent(); FS.story = null; FS.line = -1; FS.mine = false; }
