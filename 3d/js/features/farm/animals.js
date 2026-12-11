// features/farm/animals.js — the farm's animals are DRAWN by ci/pets' animal kit (features/pets/rig.js): one data-driven
// builder + animator for every animal in the game. The farm never builds an animal of its own — it adds its species to
// the kit as data (species.js › defineFarmSpecies) and asks the kit for one (`make`).
//
// The kit's contract (3d/docs/next/ci-pets.md): defineAnimal(id, shape) · makeAnimal(id, { look, scale }) →
// { group, set(clip, opts), update(dt, speed), look(x, y, z), dispose() }.
// Until the kit is on main `KIT` is null: the herd still runs (places, ✋, the rules, the tests) — it just isn't drawn.
import * as THREE from "three";

let KIT = null, defined = false;
/** Hand the kit over (index.js does, once features/pets/rig.js exists) and define the farm's species on it. */
export function useKit(kit, defineSpecies) {
    KIT = kit && typeof kit.makeAnimal === "function" ? kit : null;
    if (KIT && !defined && defineSpecies) { try { defineSpecies(KIT); defined = true; } catch (e) { console.error("[farm] species", e); KIT = null; } }
    return !!KIT;
}
export const hasKit = () => !!KIT;

/** What the farm calls a pose → the kit's clip name (one table: fix here if the kit names one differently). */
export const CLIPS = { idle: "idle", walk: "walk", run: "run", eat: "eat", peck: "peck", sit: "sit", sleep: "sleep", happy: "happy", hop: "hop", swim: "swim", nibble: "eat", flap: "flap", look: "look", graze: "eat" };

/** One animal on screen: { group, pose(name), update(dt, speed), lookAt(x, y, z), dispose() } — or a bare group when the
 *  kit isn't there (so everything that hangs off an animal — its bubble, its ✋ — still has a place in the world). */
export function make(species, opts = {}) {
    let a = null;
    if (KIT) { try { a = KIT.makeAnimal(species, opts); } catch (e) { console.error("[farm] makeAnimal " + species, e); a = null; } }
    const group = a && a.group ? a.group : new THREE.Group();
    group.name = "Farm_" + species;
    let cur = "";
    return {
        group, drawn: !!a,
        pose(name, o) { if (name === cur) return; cur = name; if (a && a.set) try { a.set(CLIPS[name] || name, o); } catch (e) { /* a clip the kit doesn't have: it keeps its last */ } },
        get clip() { return cur; },
        update(dt, speed = 0) { if (a && a.update) a.update(dt, speed); },
        lookAt(x, y, z) { if (a && a.look) a.look(x, y, z); },
        dispose() { group.removeFromParent(); if (a && a.dispose) try { a.dispose(); } catch (e) { /* gone */ } },
    };
}
