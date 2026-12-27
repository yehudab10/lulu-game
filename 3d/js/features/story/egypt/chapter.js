// features/story/egypt/chapter.js — CHAPTER 1, Atara (3d/docs/story/script/1-egypt.md, on ci/story-script). Being built: gray boxes for the room, gray people, the script's own words. What comes from the places and look sessions takes the place of these, piece by piece.
import * as THREE from "three";
import { tablePiece } from "../table.js";
import { grayPerson } from "../figure.js";
import { lamb } from "./lamb.js";
import { THINGS } from "./things.js";
import script from "./script.js";
const LIES = [[/patch/, "#7d5a3c"], [/lambstraw/, "#dcc06a"], [/hearth/, "#8f4a2c"], [/strip/, "#6b5a45"], [/./, "#d8c188"]], ALSO = {      // (places of ours: where things of the first scene lie, and the way home from the field)
    baby_mat: [-1.2, -1.3, 90, 0.04], in_bowl: [-2.2, -2.7, 0, 0.06], bowl: [-2.2, -2.7, 0, 0], sandals_on: [-1.0, -7.05, 90, 0.29], bundle: [-0.45, -5.9, 0, 0], opened: [-0.75, -5.55, 0, 0.03], nail: [-4.5, -1.3, 0, 1.6], in_door: [-3.15, -7.2, 90, 1.0], sniff1: [-1.6, -1.2], sniff2: [-0.75, -3.6], sniff3: [-3.9, -6.6], stone: [-2.5, -3.3, 0, 0.02], cheese_wall: [-0.5, -5.0, 90], sandals_her: [-1.35, -6.35, 180], out_back: [-3.3, -9.4, 180], work: [-0.95, -4.33, 0, 0.02], watch: [-1.75, -3.6, 130], lamb_dust: [-2.1, -4.6, 80], home1: [-12, -30], home2: [-9, -15], home3: [-7, -10.4], home4: [0.2, -10.3], home5: [3.1, -9.7], long1: [9.8, -10.2, 90], long2: [10.6, -2, 180], heap: [2.5, -8.2, 20, 0.03], street1: [-4.6, 1.3, 90], man: [-5.4, 1.2, 90], ringed: [-6.6, 0.95, 40], third: [-7.6, 1.6, 90], chanan_street: [-4.3, 1.9, 200], hadas_street: [2.3, 1.55, 200], bowl_noon2: [-1.35, -2.75, 0, 0], in_noon: [-1.35, -2.75, 0, 0.06], chest_scarf: [0.55, -5.98, 12, 0.44], sit_ear: [-0.42, -3.35, 200], slide0: [-1.0, -5.9, 60], home_street: [-3.0, 1.6, 90], between: [1.58, -5.22, 90, 1.0], dish_m: [0.95, -3.35, 0, 0.05], her_lamb: [-3.2, -3.3, 90], lamb_first: [-2.05, -3.3, -90] };
/** The table's row, what lies on its floors, the frames of its doors. */
function row() {
    const p = tablePiece("row.json", "row", { ground: "#b39a6b" });
    return { ...p, *build(a) {
        const T = a.models.row.json, mine = b => b.id === "a_bundle", r = yield* p.build({ ...a, models: { ...a.models, row: { json: { ...T, blocks: T.blocks.filter(b => !mine(b)) } } } }), parts = [...T.blocks.filter(b => b.piece === "row" && b.kind === "ground" && b.id !== "a_bowl").map(b => ({ ...b, color: LIES.find(l => l[0].test(b.id))[1] })), ...T.sets.frames.parts], M = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ roughness: 1 }), parts.length), m = new THREE.Matrix4(), c = new THREE.Color(); yield;
        parts.forEach((b, i) => { M.setMatrixAt(i, m.makeScale(b.w, b.h, b.d).setPosition(b.x, (b.y || 0) + b.h / 2, b.z)); M.setColorAt(i, c.set(b.color)); }); M.receiveShadow = true; M.frustumCulled = false; a.piece.root.add(M); yield;
        // the stubble: short stalks in one draw, thinner where her neighbor's strip is
        const n = 1500, S = new THREE.InstancedMesh(new THREE.BoxGeometry(0.035, 0.2, 0.035), new THREE.MeshStandardMaterial({ color: "#d2b05a", roughness: 1 }), n), e = new THREE.Euler(), q = new THREE.Quaternion(), v = new THREE.Vector3(), one = new THREE.Vector3(1, 1, 1); let s = 7; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647; for (let i = 0; i < n; i++) { let x, z; do { x = -29 + rnd() * 62; z = -42 + rnd() * 29; } while (x > 1.2 && x < 15 && z > -30.5 && z < -12.6); S.setMatrixAt(i, m.compose(v.set(x, 0.08, z), q.setFromEuler(e.set((rnd() - 0.5) * 0.5, rnd() * 3, (rnd() - 0.5) * 0.5)), one)); if (i % 300 === 299) yield; } S.frustumCulled = false; a.piece.root.add(S);
        return { ...r, spots: { ...r.spots, ...ALSO }, solids: [...r.solids, ...T.blocks.filter(b => b.piece === "row" && (b.solid || mine(b))).map(b => ({ ...b }))] };
    } };
}
export default {
    id: "egypt", folder: "egypt", title: "Atara", opening: "A room, before it is light.", script,
    soon: { title: "To be continued", text: ["That's as far as it's built."] },
    // One piece: the alley, both houses inside, the path, the stubble, where the road begins (assets/story/egypt/row.json is the places session's table; copy it again when theirs changes).
    pieces: { row: row() },
    lights: {
        early: { sky: "#39415a", fog: [30, 120], hemi: ["#a79c8e", "#54463a", 0.85], sun: ["#8fa0c8", 0.35, [-9, 3, 4]], lamps: [{ at: [-1.5, 1.2, -4.6], color: "#ffcf9c", i: 4, range: 7.5, flicker: 0.18 }], exposure: 1.12 },
        sunrise: { sky: "#e8c79a", fog: [40, 130], hemi: ["#d9cdb8", "#8b7148", 0.9], sun: ["#ffc98a", 2.6, [14, 3.2, -1.2]] },
        noon: { sky: "#e6e2d2", fog: [40, 120], hemi: ["#a5937a", "#6b5538", 0.75], sun: ["#fff0d0", 3.2, [1, 9, 7]], lamps: [{ at: [-1.7, 1.5, -0.9], color: "#fff0cf", i: 3, range: 5 }], exposure: 1.1 },
        street: { sky: "#dfe0d2", fog: [50, 140], hemi: ["#e9dcc4", "#a08458", 1.05], sun: ["#fff0d0", 2.4, [9, 11, 6]] },
        morning: { sky: "#e6e2d2", fog: [40, 120], hemi: ["#d8c8aa", "#8a7250", 1.15], sun: ["#fff0d0", 1.8, [9, 11, -4]], exposure: 1.05 },
    },
    // (made by the sound session: 3d/docs/story/sound/EGYPT.md. After the lamb is gone: never "house" again, only "plain")
    sounds: { tk: "stone-falls", gather: ["straw-1", "straw-2", "straw-3"], strawdrop: "straw-drop", rasp: ["drill-1", "drill-3"], raspback: "drill-2", through: "drill-through", tug: "lamb-tug", rockon: "bowl-rock", rockoff: "bowl-rock-back" },
    beds: { wind: { file: "bed-stubble", vol: 0.8 }, alley: { file: "bed-alley", vol: 0.7 }, house: { file: "bed-room", vol: 0.85 }, plain: { kind: "room", vol: 0.3 }, night: { kind: "room", vol: 0.14 } },
    person: spec => (spec.id === "lamb" ? lamb() : grayPerson(spec)),
    thing: id => THINGS[id](),
};
