// features/farm/animals.js — the farm's animals are DRAWN by ci/pets' animal kit (features/pets/rig.js): one data-driven
// builder + animator for every animal in the game. The farm never builds an animal of its own — it adds its species to
// the kit as data (species.js › defineFarmSpecies) and asks the kit for one (`make`).
//
// The kit: defineAnimal(id, shape) · makeAnimal(id, { look, scale }) → { group, plan, clips, clip, set(clip, opts),
// move(speed), update(dt), lookAt(v3 | null), wag(0..1), dispose() } (features/pets/rig.js).
// Without a kit (`KIT` null) the herd still runs (places, ✋, the rules, the tests) — it just isn't drawn.
import * as THREE from "three";

let KIT = null, defined = false;
/** Hand the kit over (index.js does, once features/pets/rig.js exists) and define the farm's species on it. */
export function useKit(kit, defineSpecies) {
    KIT = kit && typeof kit.makeAnimal === "function" ? kit : null;
    if (KIT && !defined && defineSpecies) { try { defineSpecies(KIT); defined = true; } catch (e) { console.error("[farm] species", e); KIT = null; } }
    return !!KIT;
}
export const hasKit = () => !!KIT;

/** What the farm calls a pose → the kit's clip, by the animal's plan (the kit plays an unknown one as its idle). */
const POSE = {
    quad: { idle: "idle", graze: "eat", eat: "eat", peck: "sniff", look: "idle", sit: "lie", sleep: "sleep", happy: "happy", nibble: "eat", hop: "idle" },
    bird: { idle: "idle", graze: "peck", eat: "eat", peck: "peck", look: "idle", sit: "idle", sleep: "sleep", happy: "happy", nibble: "peck", hop: "idle", swim: "idle" },
};
/** …and the poses that are just "it's going somewhere": the kit picks the gait from its ground speed (`move`). */
const GAIT = new Set(["walk", "run", "swim", "flap"]);
const _look = new THREE.Vector3();

/** One animal on screen: { group, pose(name), update(dt, speed), lookAt(x, y, z) | lookAt(null), happy(), dispose() } — or
 *  a bare group when the kit isn't there (so everything that hangs off an animal — its bubble, its ✋ — still has a place). */
export function make(species, opts = {}) {
    let a = null;
    if (KIT) { try { a = KIT.makeAnimal(species, opts); } catch (e) { console.error("[farm] makeAnimal " + species, e); a = null; } }
    const group = a && a.group ? a.group : new THREE.Group();
    group.name = "Farm_" + species;
    const map = (a && POSE[a.plan]) || POSE.quad, sit = opts.sit || null;
    let cur = "", flap = 0;
    return {
        group, drawn: !!a, animal: a,
        pose(name) {
            if (name === cur) return;
            const was = cur; cur = name;
            if (!a) return;
            if (name === "flap" && was !== "flap" && a.clips.flap) a.set("flap", { restart: true, then: "idle" });     // (a hen bolting: one burst of wings)
            if (GAIT.has(name)) return;
            a.set(name === "sit" && sit ? sit : map[name] || name, name === "happy" ? { restart: true } : undefined);
        },
        get clip() { return cur; },
        update(dt, speed = 0) {
            if (!a) return;
            if (GAIT.has(cur) && speed > 0.05 && !(cur === "flap" && a.clip === "flap")) a.move(speed);
            else if (!GAIT.has(cur) && (a.clip === "walk" || a.clip === "trot" || a.clip === "run" || (a.clip === "hop" && cur !== "hop"))) a.set(map[cur] || "idle");
            a.update(dt);
        },
        lookAt(x, y, z) { if (a) a.lookAt(x == null ? null : _look.set(x, y, z)); },
        wag(v) { if (a && a.wag) a.wag(v); },
        dispose() { group.removeFromParent(); if (a && a.dispose) try { a.dispose(); } catch (e) { /* gone */ } },
    };
}
