// features/story/jerusalem/chapter.js — CHAPTER 2, Shappira (3d/docs/story/script/2-jerusalem.md). Being built, in gray: the places session's boxes (assets/story/jerusalem/town.json = places/ch2-graybox.json; copy it
// again when theirs changes), gray people, the script's own words. ON THE HILL HANGS A BLANK FLAT CARD, later a painted picture for each light, its measures changed on purpose: never a shape, and nobody walks there (places/2-jerusalem/view.md).
import * as THREE from "three";
import { tablePiece } from "../table.js";
import { grayPerson, grayCrowd } from "../figure.js";
import { THINGS } from "./things.js";
import script from "./script.js";
const GROUND = { home: "#c9b78f", roof: "#b7a47c", way: "#bfae86", under: "#6f675a", bank: "#a08e6c", field: "#9a8a66" };
// (places of ours: where things lie, and who stands where in the gray)
const ALSO = {
    home: { oven: [1.35, -3.45, 0, 0], flour_at: [3.55, -3.0, 0, 0.745], yose_table: [4.35, -3.0, 200, 0.75], stone_table: [3.75, -2.86, 0, 0.77], pebbles_at: [7.82, -4.5, 0, 0.2], pebbles_her: [8.35, -4.05, 215], hanging: [8.75, -3.5, 270, 1.55], basket_at: [4.0, -1.02, 0, 0.98], line1: [4.0, 0.95, 180], line2: [4.9, 1.1, 190], line3: [5.8, 0.9, 200], line4: [6.7, 1.15, 250], line5: [7.7, 0.95, 260], line6: [3.1, 1.0, 170], father_last: [4.3, -1.75, 0], her_last: [3.2, -1.8, 20], her_shop: [3.0, -1.95, 80], shimon_table_at: [3.45, 5.9, 30, 0.72], loaf_l: [3.3, 5.9, 0, 0.72], loaf_r: [3.62, 5.9, 180, 0.72], half_here: [4.1, -1.0, 0, 0.95], half_there: [4.15, 3.85, 180, 1.0], chair_at: [3.45, 6.75, 180, 0], shimon_cut: [3.5, 6.7, 180], run_home: [1.75, 0.9, 180] },
    roof: { up_here: [5.7, -4.9, 190], squeeze1: [5.0, -6.6, 175], squeeze2: [6.0, -6.7, 185], squeeze3: [4.1, -6.9, 170], roof_yose: [4.15, -8.15, 150, 1.12] },
    way: { lane1: [6, 12.2, 90], lane2: [14, 11.8, 90], lane3: [22, 12.1, 90], lane4: [30, 11.9, 90], step_at: [44.45, -13.0, 20, 0.2], maid_runs: [47.0, -4.0, 0], maid_there: [47.3, 2.9, 0], pushed: [38, 12.1, 270], pushed2: [24, 11.9, 270], asks: [10.2, 11.0, 200], answers: [11.0, 11.1, 250] },
};
/** What isn't drawn as the table's box: the oven (its own thing, open on top), the blank card on the hill, the dough (the flour lies there). They are still in the way. */
const OWN = /^(oven|hill_card)$/, SKIP = /^(pebble\d|dough|glow)$/;
/** One piece of the table, with what lies on its floor and its sets: `always`, and the others when the fact set_<name> says so. */
const piece = (id, sets = []) => { const p = tablePiece("town.json", id, { ground: GROUND[id] });
    return { ...p, *build(a) {
        const T = a.models.town.json, r = yield* p.build({ ...a, models: { ...a.models, town: { json: { ...T, blocks: T.blocks.filter(b => !OWN.test(b.id)) } } } }), mine = T.blocks.filter(b => b.piece === id), o = new THREE.Object3D(), c = new THREE.Color(), S = {}; yield;
        const lay = parts => { const M = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ roughness: 1 }), Math.max(1, parts.length)); M.count = parts.length; parts.forEach((b, i) => { o.position.set(b.x, (b.y || 0) + b.h / 2, b.z); o.rotation.y = (b.turn || 0) * Math.PI / 180; o.scale.set(b.w, b.h, b.d); o.updateMatrix(); M.setMatrixAt(i, o.matrix); M.setColorAt(i, c.set(b.color)); }); M.castShadow = M.receiveShadow = true; M.frustumCulled = false; M.userData.n = parts.length; a.piece.root.add(M); return M; };
        lay([...mine.filter(b => b.kind === "ground").map(b => ({ ...b, color: "#a8875c" })), ...(id === "home" ? T.sets.always.parts.filter(b => !SKIP.test(b.id)) : [])]); for (const s of sets) { S[s] = lay(T.sets[s].parts.filter(b => !SKIP.test(b.id))); S[s].visible = false; yield; }
        // (the blank card: as bright as the light is; a picture hangs here later)
        let card = null; const hc = mine.find(b => b.id === "hill_card"), PALE = { blue: "#8694b0", sunrise: "#f4ecd9" }; if (hc) { card = new THREE.Mesh(new THREE.PlaneGeometry(hc.w, hc.h), new THREE.MeshBasicMaterial({ color: "#8694b0", fog: false, side: THREE.DoubleSide })); card.position.set(hc.x, hc.y + hc.h / 2, hc.z); card.rotation.y = (hc.turn || 0) * Math.PI / 180; card.name = "card"; a.piece.root.add(card); }
        return { ...r, spots: { ...r.spots, ...ALSO[id] }, solids: [...r.solids, ...mine.filter(b => b.solid || b.id === "oven").map(b => ({ ...b }))], update: (dt, G) => { for (const s of sets) S[s].visible = !!G.facts["set_" + s]; if (card) card.material.color.lerp(c.set(PALE[G.lightIs] || "#8a8a8a"), Math.min(1, dt * 0.35)); } };
    } }; };
const lamp = (at, i, range = 5, flicker = 0.25) => [{ at, color: "#ffb566", i, range, flicker }];
export default {
    id: "jerusalem", folder: "jerusalem", title: "Shappira", opening: "Flowers on a tablecloth. Then flour.", script,
    truth: { title: "Being built", text: ["This chapter isn't finished. Shappira, her family, Miriam, Elazar and both Shimons are made up."] },
    pieces: { home: piece("home", ["good", "shut"]), roof: piece("roof", ["sukkah", "holes"]), way: piece("way", ["wash", "hill_way"]) },
    lights: {
        oven: { sky: "#59627c", fog: [40, 160], hemi: ["#b5a594", "#6b543c", 1.0], sun: ["#a9b4d6", 0.4, [9, 6, 3]], lamps: [...lamp([1.35, 0.8, -3.4], 4, 6), { at: [4.4, 2.0, -2.3], color: "#ffd9a8", i: 5, range: 6, flicker: 0.1 }], exposure: 1.2 },
        blue: { sky: "#6f7f9e", fog: [60, 260], hemi: ["#aab6cf", "#77747a", 1.35], sun: ["#9fb0d8", 0.35, [14, 3, 3]], exposure: 1.05 },
        sunrise: { sky: "#e6cfae", fog: [70, 300], hemi: ["#d8cbb6", "#8b7650", 0.95], sun: ["#ffd09a", 2.4, [14, 4, 2]] },
        opening: { sky: "#efdcb8", fog: [40, 160], hemi: ["#d9cab0", "#7d6748", 1.25], sun: ["#ffd9a0", 2.2, [9, 6, 9]], lamps: [{ at: [4.3, 1.9, -2.2], color: "#ffdcae", i: 4, range: 6 }], exposure: 1.1 },
        day: { sky: "#d5dcd8", fog: [70, 240], hemi: ["#ebe3d0", "#a08c62", 1.0], sun: ["#fff0d2", 2.5, [5, 12, 6]] },
    },
    beds: { oven: { kind: "fire", vol: 0.35 }, roof: { kind: "wind", vol: 0.25 }, street: { kind: "murmur", vol: 0.5 } },
    person: spec => grayPerson(spec), crowd: d => grayCrowd({ ...d, caps: 0.5 }),          // (some heads covered, some not: facts/head-coverings.md)
    thing: id => THINGS[id](),
};
