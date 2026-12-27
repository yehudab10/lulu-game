// 👗 A MODEST SIT (core/lap.js; the owner's standing rule: clothes are always modest): every woman and girl in the game, sat down, is looked at from sixty
// sides and heights with her legs painted: no knee and no thigh may show — on all four ways a person is drawn (one by one and skinned · the five-limb rig · the two
// crowds), on the way down too, and Lulu on chairs of three heights. (modestsitnew.js: the same with the new Lulu.) MODEST_PICS=<dir>: the painted pictures.
const fs = require("fs"), { gauge } = require("../lib/modest.js");
const DRESS = /^(avigail_person|cameos_fayge|cameos_lulu_\w+|community_bygirl|dina_(girl_\w+|greenblatt|person)|heist_teller|homes_(bubbe|girl|mom)|hustle_influencer|hustle_detective|ima_person|interiors_morah|journey_mindy|lulu_person|npc_woman|shabbos_challah|town_mom|town_mw_bubby|foot_bride)$/;
const NONE = 8, MOVING = 24;          // (of ~5,500 pixels of her: a speck at an edge · half-way down, for a tenth of a second, a line under the knee at the hem)
module.exports = {
  name: "modestsit", viewport: { width: 844, height: 390 }, query: "&enable=lulu,homes,foot",
  async run(t) {
    // a dress in one piece with the top is wider at the hem than at the waist (the bride, the detective and the judge stood in an upside-down bucket: their files were older than the
    // builder's fix, and models.js › aLineSkirts turns round only a skirt of its own colour: ci/bugs-road)
    { const path = require("path"), dir = path.join(__dirname, "../../3d/assets"), bad = []; let n = 0;
      for (const f of fs.readdirSync(dir).filter(f => f.endsWith(".glb"))) { const b = fs.readFileSync(path.join(dir, f)), L = b.readUInt32LE(12), j = JSON.parse(b.toString("utf8", 20, 20 + L));
        for (const nd of j.nodes || []) if (/^Body(\.\d+)?$/.test(nd.name || "") && nd.mesh != null) for (const p of j.meshes[nd.mesh].primitives) { const a = j.accessors[p.attributes.POSITION]; if ((j.materials[p.material] || {}).name !== "Top" || a.componentType !== 5126 || a.bufferView == null || a.min[1] > 0.6 || a.max[1] < 1.1) continue;
          const v = j.bufferViews[a.bufferView], o = 28 + L + (v.byteOffset || 0) + (a.byteOffset || 0), st = v.byteStride || 12; let hem = 0, waist = 0; for (let i = 0; i < a.count; i++) { const y = b.readFloatLE(o + i * st + 4), r = Math.abs(b.readFloatLE(o + i * st)); if (y < a.min[1] + 0.02) hem = Math.max(hem, r); else if (y > 0.95 && y < 1.06) waist = Math.max(waist, r); }
          n++; if (hem < waist) bad.push(`${f}: ${hem.toFixed(2)} at the hem, ${waist.toFixed(2)} at the waist`); } }
      t.check("no dress is an upside-down bucket", n >= 3 && !bad.length, `${n} dresses · ${bad.join(" · ")}`); }
    await gauge(t);
    const R = await t.L(`(async () => { const M = window.__modest, out = [], keys = Object.entries(M.M.modelFiles()).filter(e => ${DRESS}.test(e[1].split("/").pop().replace(".glb", ""))).map(e => e[0]);
      const put = async (key, kind, mk) => { const p = await mk(), r = M.look(p.obj, /^going/.test(kind) || /bride|detective/.test(key) ? 0.05 : 0.1);          // (metres under the knee of a grown-up; a girl's by her own leg · a dress in one piece, close round her knees: 5 cm · on the way down the standing hem is still where it is)
         out.push({ key, kind, n: r.worst.n, up: r.worst.up, yaw: r.worst.yaw, views: r.views, her: r.her, skinned: !!p.npc, pic: r.worst.n > ${NONE} ? M.picture(p.obj, r.worst.up, r.worst.yaw) : M.picture(p.obj, 8, 40) }); };
      for (const k of keys) { await put(k, "one", () => M.person(k)); await put(k, "plain", () => M.person(k, { plain: true })); if (!/bride|detective/.test(k)) await put(k, "crowd", () => M.crowd(k, "plain")); await put(k, "skin", () => M.crowd(k, "skin")); }
      for (const k of ["npcWoman", "homesGirl", "luluPerson"]) for (const seat of [0.25, 0.5, 0.75]) await put(k, "going down " + seat, () => M.person(k, { seat }));
      for (const low of [0.12, 0.25]) await put("luluPerson", "chair " + low + " m lower", () => M.person("luluPerson", { low }));
      // (down on the floor itself, a child's rug: her shins slope away in front, and a lens near the ground must not look in under the hem — on the way down and up as well)
      for (const low of [0.3, 0.38, 0.45]) await put("luluPerson", "on the floor, " + low + " m lower", () => M.person("luluPerson", { low })); for (const seat of [0.25, 0.5, 0.75]) await put("luluPerson", "going to the floor " + seat, () => M.person("luluPerson", { low: 0.38, seat }));
      for (const k of ["npcWoman", "homesGirl", "luluPerson"]) for (const act of ["look", "bow", "dizzy", "swat"]) for (const plain of [false, true]) await put(k, "leaning and turning, " + act + (plain ? ", plain" : ""), () => M.person(k, { act, plain }));
      for (const lean of [0.2, -0.2]) { await put("npcWoman", "crowd leaning " + lean, () => M.crowd("npcWoman", "plain", lean)); await put("npcWoman", "skin leaning " + lean, () => M.crowd("npcWoman", "skin", lean)); }
      return out; })()`);
    if (process.env.MODEST_PICS) for (const r of R) fs.writeFileSync(`${process.env.MODEST_PICS}/${r.key}-${r.kind.replace(/\W+/g, "_")}.png`, Buffer.from(r.pic.split(",")[1], "base64"));
    for (const r of R) delete r.pic;
    const kinds = [...new Set(R.map(r => r.kind))], keys = new Set(R.map(r => r.key)); t.check(`every woman's and girl's model is there (${keys.size})`, keys.size >= 24, [...keys].join(" "));
    for (const k of kinds) { const L = R.filter(r => r.kind === k), bad = L.filter(r => r.n > (/^going/.test(k) ? MOVING : NONE) || !(r.her > 1500)); t.check(`${k}: no knee and no thigh of ${L.length} from sixty sides (the most: ${Math.max(...L.map(r => r.n))} px)`, !bad.length, JSON.stringify(bad)); }
    // standing up again nothing of it stays, and the plain rig's seated shapes are shared: two of a model wear the same ones
    const S = await t.L(`(() => { const { P } = window.__modest, a = P.spawnPerson("npcWoman", { plain: true }), b = P.spawnPerson("npcWoman", { plain: true }), geo = p => { const o = []; p.obj.traverse(m => { if (m.isMesh) o.push(m.geometry.uuid); }); return o.join(); }, g0 = geo(a);
      a.update(0, { sit: true }); b.update(0, { sit: true }); const g1 = geo(a), same = g1 === geo(b); a.update(0, {}); const back = geo(a) === g0; let n = 0; for (let i = 0; i < 90; i++) { a.update(1 / 30, i % 30 < 15 ? { sit: true } : {}); if (geo(a) !== g0) n++; } a.update(0, {});
      const m = P.spawnPerson("npcWoman"); m.update(0, {}); return { changed: g1 !== g0, same, back, n, end: geo(a) === g0 }; })()`);
    t.check("the plain rig: seated shapes shared by every copy, her own again the moment she stands", S.changed && S.same && S.back && S.n > 20 && S.end, JSON.stringify(S));
  },
};
