// 📐 Read what the Big Idea says (roadmap 88): node scripts/bigidea-read.mjs [how many] [seed] [mayor's town]
// Prints random ideas with their answers. If they aren't funny or don't make sense, the data isn't good enough.
import * as I from "../3d/js/features/bigidea/ideas.js";
const n = +process.argv[2] || 50, seed = process.argv[3] || "read", mayor = process.argv[4] || "";
const world = { mayor, rung: 1, fame: 0, fear: 0, chest: 4000, nums: {} };
for (let k = 0; k < n; k++) {
    const i = I.surprise(seed + k), p = I.price(i, world), a = I.answer(i, world);
    console.log(`\n${k + 1}. ${I.sentence(i, world)}`);
    console.log(`   ${p.hers} hers, ${p.town} town · ${p.beats} beats · keep ${p.keep.hers}/${p.keep.town} · till ${p.till} · start ${a.start} · ${Math.round(a.odds * 100)} % ${a.say}   ${JSON.stringify(a.push)}`);
    for (const v of a.for) console.log(`   + ${v.name} (${v.tag} ${v.score}): ${v.say}`);
    for (const v of a.against) console.log(`   - ${v.name} (${v.tag} ${v.score}, ${v.how}): ${v.say}`);
}
