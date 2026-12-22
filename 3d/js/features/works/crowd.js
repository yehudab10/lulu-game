// features/works/crowd.js — the town's answer beside what somebody built, by its size (mood.js): what people there say about it, and
// from size 4 a few with signs, for and against. Shared by Coney's plots (plot.js) and the town lots (townplot.js).
import * as THREE from "three";
import * as K from "../coneypark/kit.js";
import { Bag, board, words } from "./parts.js";
import { PICKET } from "./lines.js";

/** Free what a plot made itself (not the shared materials). */
export const free = g => g.traverse(o => { if (o.geometry && (o.userData.ownGeometry || o.name === "works_board")) o.geometry.dispose(); if (o.isInstancedMesh) o.dispose(); if (o.name === "works_board" && o.material) { if (o.material.map) o.material.map.dispose(); o.material.dispose(); } });
function placard(t, yes) { const g = new THREE.Group(), k = new Bag(); k.cyl(0.03, 0.03, 1.5, "#C9A27A", 0.36, 1.5, 0.22, {}, 6); g.add(K.matte(k.build("works_stick"))); const b = board(1.25, 0.8, 256, (c, w, h) => { c.fillStyle = yes ? "#FFF59D" : "#FFFDE7"; c.fillRect(0, 0, w, h); const L = t.split(" "), m = L.length > 2 ? Math.ceil(L.length / 2) : L.length, two = L.length > 2; words(c, L.slice(0, m).join(" "), w / 2, h * (two ? 0.32 : 0.5), h * 0.34, yes ? "#1B5E20" : "#C62828", w * 0.9); if (two) words(c, L.slice(m).join(" "), w / 2, h * 0.7, h * 0.34, yes ? "#1B5E20" : "#C62828", w * 0.9); }); b.position.set(0.36, 2.3, 0.26); g.add(b); return g; }
/** S: the plot's state { row, mode, spawned, folk, fink, group, kit: { dist } … } · put(d, i) → a person with a sign, standing. → fn(dt) */
export function answering(S, W, LOT, put) {
    return function (dt) {
        if ((S.moodT = (S.moodT ?? 1) - dt) > 0) return; S.moodT = 3; const M = S.row && S.mode !== "plan" ? W.mood(LOT) : null, key = M && M.topic && M.size >= 4 ? M.topic.id : "";
        if (key !== S.pkKey) { S.pkKey = key; for (const p of S.pk || []) { S.group.remove(p.obj); free(p.obj); S.spawned.splice(S.spawned.indexOf(p), 1); } S.pk = !key ? [] : (K.lowTier() ? PICKET.slice(0, 3) : PICKET).map((d, i) => { const p = put(d, i), yes = d.yes; p.obj.add(placard(yes ? d.yes : M.topic.signs[i % M.topic.signs.length], yes)); p.yes = !!yes; return p; }); }
        if (!M || S.riding || S.ui || S.talking || S.kit.dist > 14 || (S.sayT = (S.sayT ?? 6) - 3) > 0) return; const k = S.sayK = (S.sayK ?? Math.floor(Math.random() * 40)) + 1, q = M.say(k); S.sayT = 9 + Math.random() * 9; if (!q) return;
        const L2 = q.side ? (S.pk || []).filter(p => p.yes === q.side > 0) : [], who = L2.length ? L2[k % L2.length] : S.folk.length ? S.folk[k % S.folk.length] : S.fink; if (who && who.obj.visible) K.say(who.obj, q.say, 5);
    };
}
