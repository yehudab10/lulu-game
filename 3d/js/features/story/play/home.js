// features/story/play/home.js — THE AFTERNOON AT HOME (3d/docs/story/script/2-fun-lines.md, 2). Nothing to do, for as long as she likes: she walks about, and whoever has something going on lets her in. No list, no count, no goal on the glass.
// The street door ends it. Whoever stands still for a while is called by Abba, and a while later they go; whoever plays on is called now and then, and nothing comes of it.
import { YOSE, SIZE, headOf } from "./hopper.js";
import { pantry } from "./heard.js";
import { AT, hisSukkah, hisLoaf, holds } from "./wave.js";
const DOOR = [1.5, -0.55], IDLE = 12, LAST = 7, CALLS = 150;
export async function playHome(G, b, X, toys) {
    const { THREE } = G, root = new THREE.Group(); G.piece.root.add(root); const { kit } = await import("./kit.js"), facts = X.facts; let K = kit(G, X, root); G.playing(false); await K.ready(); const larder = pantry(X.sound, G.chapter.folder), { grasshopper } = await import("../look/ovenwares.js"), V = (x, y, z) => new THREE.Vector3(x, y, z);
    // the grasshopper, when nobody is after it: in front of Yose, or wherever it was last. Every now and then it thinks better of it
    let pet = null, sits = 6; const petNow = () => { const r = new THREE.Group(); G.piece.root.add(r); pet = grasshopper({ size: SIZE }); r.add(pet.obj); K.lit(pet.obj); const on = facts.hop_on && facts.hop_on !== "yose" && K.has(facts.hop_on) ? facts.hop_on : null; pet.on = on; pet.r = r; pet.obj.position.copy(on ? headOf(K, V, on) : V(YOSE[0] + 0.42, 0, YOSE[1] + 0.3)); }, petStep = dt => { if (!pet) return; if (pet.on && !pet.away) pet.obj.position.copy(headOf(K, V, pet.on)); pet.step(dt); if ((sits -= dt) < 0 && !pet.on) { sits = 5 + Math.random() * 7; const a = Math.random() * 6.28; pet.hop(V(YOSE[0] + 0.45 + Math.sin(a) * 0.18, 0, YOSE[1] + 0.32 + Math.cos(a) * 0.18), { high: 0.3 }); K.p("yose").face("laugh", 1.2); } }, petGone = () => { if (!pet) return; pet.dispose(); pet.r.removeFromParent(); pet = null; }; petNow();
    // Shimon, in the opening of his own small sukkah across the street, making half a loaf last
    hisSukkah(G, K, G.piece.root).traverse(o => { if (o.isMesh) K.lit(o); }); let his = null; const hisNow = async () => { if (!K.has("shimon")) return; const l = await hisLoaf(G, K, G.piece.root); l.traverse(o => { if (o.isMesh) K.lit(o); }); K.who("shimon").pose("sit"); l.rest(); his = l; }; await hisNow(); const hisGone = () => { if (his) his.removeFromParent(); his = null; };
    // who has something going on, where, and what the button says
    const WHAT = [
        { at: [8.95, -2.6], near: 1.05, t: "Hold the ladder", play: "ladder", say: null },
        { at: [10.7, -5.35], near: 1.0, t: "Play stones", play: "stones", o: { spot: [10.7, -4.95, 180] } },
        { at: [YOSE[0] + 0.35, YOSE[1] + 0.2], near: 0.95, t: "Yose's grasshopper", play: "hopper", o: {} },
        { at: [AT[0] + 0.1, AT[1] - 0.15], near: 0.85, t: "Wave to Shimon", play: "wave", o: {} },
        { at: [1.95, -3.0], near: 1.1, t: "Help Abba bake", play: "oven", o: {}, hush: true },
    ];
    const settle = () => { G.camera.turn(G.her.face); G.shot(null, 0.8); G.walk(true); };
    /* (the light goes ahead of her: through the yard door, past the table, to the street) */ const on = () => { const { x, z } = G.her; return x > 7.1 ? [6.5, -4.0] : x > 2.7 && z < -2.4 ? [2.4, -4.1] : DOOR; }; let shown = false, idle = 0, all = 0, called = 0, since = 0, end = false, x0 = G.her.x, z0 = G.her.z, picked = null; settle();
    while (!end) {
        picked = null; await G.until(dt => {
            K.step(dt); petStep(dt); if (his) holds(G, K, K.p("shimon"), his.position); all += dt; since += dt; const moved = Math.hypot(G.her.x - x0, G.her.z - z0) > 0.05 || X.hold.down || Math.hypot(X.input.moveX, X.input.moveY) > 0.2; x0 = G.her.x; z0 = G.her.z; idle = moved ? 0 : idle + dt;
            const n = WHAT.map(w => ({ w, q: Math.hypot(G.her.x - w.at[0], G.her.z - w.at[1]) })).filter(n => n.q < n.w.near).sort((p, q) => p.q - q.q)[0]; { const w = WHAT.map(w => [Math.hypot(G.her.x - w.at[0], G.her.z - w.at[1]) - w.near, w]).sort((p, q) => p[0] - q[0])[0]; if (w[0] < 1.1) larder.near(w[1].play); } if (n) G.offer("use", n.w.t, () => { picked = n.w; }); else G.unoffer("use");
            // (Abba stands at the door, in thought already up there)
            if (!called && idle > IDLE || called && since > CALLS) { called++; since = 0; K.say(called % 2 ? "H28" : "H30", "happy:.7"); if (called === 1 && idle > IDLE) shown = true; } else if (called === 1 && idle > 3.2 && since > 3.2 && since - dt <= 3.2) K.say("H29", null); if (shown) G.mark = on(); if (called && idle > IDLE + LAST) end = true;
            if (Math.hypot(G.her.x - DOOR[0], G.her.z - DOOR[1]) < 0.95) end = true; return end || picked;
        });
        G.unoffer("use"); G.mark = null; if (!picked) break;
        // (what lies in the hub's own hands goes, the game brings its own)
        K.end(true); G.walk(false); await G.fade(1, 0.25); if (picked.hush) G.music(null); petGone(); hisGone(); const run = toys[picked.play], [f] = await Promise.all([run(), larder.ready(picked.play)]); X.hold.release && X.hold.release(); const p = f(G, { play: picked.play, ...picked.o }, X); G.fade(0, 0.35).catch(() => { }); await p; if (picked.hush) G.music("family", 2);
        const r2 = new THREE.Group(); G.piece.root.add(r2); K = kit(G, X, r2); G.playing(false); petNow(); await hisNow(); idle = 0; since = Math.min(since, CALLS - 40); settle();
    }
    petGone(); hisGone(); G.walk(false); K.end(true); facts.home_long = Math.round(all);
}
