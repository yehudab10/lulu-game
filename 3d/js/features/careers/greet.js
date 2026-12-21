// features/careers/greet.js — 👋 THE TOWN KNOWS HER JOB (ci/careers-world; the owner 2026-12-20: "more immersive around the
// game"). When she holds a role, the people she walks past say so — a line from a passer-by inside react's shared speech
// turn (ctx.react.addLine with `when`: one line every 80–150 s on foot, never a pop-up, never two people at once). On a
// shift the lines are about the work; off it, about who she is now. Her rank shows ("Sergeant!"). The family's lines
// are nervous; the guru's only where THE 18+ SWITCH is on (the role itself is off elsewhere). Pays nothing, saves nothing.
import { ctx, on } from "../../core/ctx.js";
import { live, has, rank, S } from "./engine.js";

/** role → { on: lines while she's on a shift in it, off: lines while she holds it, rank: { n: lines from rank n } }. */
export const GREET = {
    cop: {
        on: ["Go get 'em, Officer!", "Officer! Somebody's double-parked on Avenue J. It's me. I'm moving.", "Is that the new officer? She waved at me!"],
        off: ["Evening, Officer Lulu.", "My cousin says you found his kugel tray. Thank you!", "Don't worry, I'm walking. Slowly. Legally."],
        rank: { 3: ["Sergeant! Good to see you, Sergeant."], 5: ["Lieutenant! My boy wants to be you when he grows up."] },
    },
    nurse: {
        on: ["Nurse! My knee makes a noise. Is that normal?", "There goes the nurse. Somebody fainted again?"],
        off: ["That's the nurse who fixed Bubbe's \"heart\"!", "Nurse Lulu! I'm drinking water. Look. Water."],
        rank: { 4: ["The paramedic! I heard the siren. My dog sang along."] },
    },
    clerk: {
        on: ["Is the window open? Tell me the window is open."],
        off: ["You stamped my form! Best day of my life.", "Look, it's the lady from window two. Hello!"],
    },
    lawyer: {
        on: ["Go win one, Counsellor!"],
        off: ["Counsellor! Got a card? Asking for a cousin.", "That's the lawyer who got Pincus his bench back."],
    },
    judge: {
        on: ["Your Honour! I'm parking legally. Look. Legally."],
        off: ["Good evening, Your Honour.", "The judge! Everybody, act normal."],
    },
    farmer: {
        off: ["Are those your cucumbers at the market? Crunchy!", "The farmer! Got any tomatoes? No? Next week?"],
    },
    reporter: {
        on: ["Don't put me in the Shmooze! …Unless it's nice."],
        off: ["I read your story! I read it twice!", "The reporter! Quick, look busy."],
    },
    advisor: {
        off: ["You tell the mayor: the pigeons. Do something about the pigeons.", "The mayor's advisor! Ask him about my pothole."],
    },
    bt: {
        off: ["That's the lady who taught Mendy to wait his turn!", "Thank you for the sticker chart. It WORKS."],
    },
    bcba: {
        off: ["Our behaviour lady! The sticker chart is still on the fridge."],
    },
    mafia: {
        off: ["I'm paid up! …Am I paid up?", "Nice tracksuit. Very… nice. Have a good day!"],
    },
    attendant: {
        off: ["The arcade lady! Got any extra tickets? Kidding. Mostly."],
    },
    guru: {
        off: ["The Kvell lady! My cousin bought the Starter Kit.", "Is it true about the Essential Schmaltz? Asking for my aunt."],
    },
};

const dina = () => { const G = ctx.G || {}; return G.mode === "dina" || /^dina/.test(ctx.state || ""); };
/** Is this line one she should hear now? (k = on | off | rank n) */
function fits(id, k, n) {
    if (!live() || dina() || !has(id)) return false;
    const sh = S().shift, on = !!sh && sh.role === id;
    if (k === "on") return on;
    if (k === "off") return !sh;
    return rank(id) >= n && !sh;
}
/** Every line she could hear right now (tests). */
export function greetNow() {
    const out = [];
    for (const [id, g] of Object.entries(GREET)) {
        for (const k of ["on", "off"]) for (const l of g[k] || []) if (fits(id, k)) out.push(l);
        for (const [n, ls] of Object.entries(g.rank || {})) for (const l of ls) if (fits(id, "rank", +n)) out.push(l);
    }
    return out;
}
on("boot", () => {
    const R = ctx.react;
    if (!R || !R.addLine) return;
    for (const [id, g] of Object.entries(GREET)) {
        for (const k of ["on", "off"]) for (const l of g[k] || []) R.addLine({ line: l, when: () => fits(id, k), careers: id });
        for (const [n, ls] of Object.entries(g.rank || {})) for (const l of ls) R.addLine({ line: l, when: () => fits(id, "rank", +n), careers: id });
    }
});

export const greetDebug = { GREET, greetNow, fits };
