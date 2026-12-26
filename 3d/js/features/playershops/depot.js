// features/playershops/depot.js — 📦 FELDMAN'S WHOLESALE DEPOT: a pallet stand in every rest area's truck lot, beside the
// 🅿️ booth (features/parking/course.js's frame). On foot, ✋: Mr. Feldman sells boxes for the kinds of shop she runs —
// goods by the box, ingredients for the baked ones — into HER CAR, as many as it holds (CARRY in data.js: Ima's minivan
// 12, most cars 6, a Mazelati 2). Every box is two presses (pick it, then ✅ load it). Coins only go out here.
import * as THREE from "three";
import { ctx } from "../../core/ctx.js";
import { wallet } from "../../core/save.js";
import { say, choose } from "../../core/dialog.js";
import { liveCourses, toWorld, COURSE } from "../parking/course.js";
import { DEPOT, GOODS, KINDS, BAKE, RESALE } from "./data.js";
/** ci/freedom test knob: force = true (Feldman spots the certificate) / false */
export const RS = { force: null };
import { DELIVERY } from "../earn/data.js";
import { spawnPerson } from "../../core/people.js";
import { depotBuild, depotDoorTick, DEPOT_COLS } from "./look.js";

const fmt = n => Math.round(n).toLocaleString("en-US");
const who = { emoji: DEPOT.emoji, color: "#795548" };
/** Where the stand is in a course's frame (local X, Z): past the booth, on the lot. */
// (+3.2, not +4.2: the warehouse's back wall — DEPOT_COLS x 4.25 — then stands at d ≈ 31.6, on the lot, clear of the rest
//  area's drive lane that ends at d ≈ 30.5; at +4.2 its wall circles stood on that lane — exits "rest area's lanes")
const AT = { x: COURSE.booth.x + 3.2, z: COURSE.booth.z + 0.6 };
const D = { list: [], near: null, busy: false, group: null, at: null };
let API = null;
export function bindDepot(api) { API = api; }

/** What one box of good g costs at the depot (baked: the ingredients for one batch). */
export const boxCost = g => (GOODS[g].baked ? GOODS[g].cost * BAKE.perBatch : GOODS[g].cost * GOODS[g].box);

function stand() {
    const g = new THREE.Group(); g.name = "PS_Depot";
    depotBuild(g);                       // 🏭 ci/shops2: a real little warehouse (look.js / models.js) — the ✋ is in front of its door
    const c = document.createElement("canvas"); c.width = 512; c.height = 192;
    const x = c.getContext("2d");
    x.fillStyle = "#4E342E"; x.fillRect(0, 0, 512, 192); x.strokeStyle = "#FFE082"; x.lineWidth = 8; x.strokeRect(6, 6, 500, 180);
    x.fillStyle = "#FFE082"; x.textAlign = "center"; x.textBaseline = "middle"; x.font = "bold 50px sans-serif"; x.fillText("📦 FELDMAN'S", 256, 66);
    x.fillStyle = "#FFFFFF"; x.font = "bold 34px sans-serif"; x.fillText("WHOLESALE · shop owners only", 256, 136, 470);          // (…only as wide as the board: its first and last letters were off it)
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    // the sign over the door, facing the lot (−X)
    const sg = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 0.82), new THREE.MeshBasicMaterial({ map: t, toneMapped: false }));
    sg.position.set(-0.2, 2.86, 0); sg.rotation.y = -Math.PI / 2; g.add(sg);
    // Mr. Feldman in his doorway
    try { const p = spawnPerson("npcMan", { colors: { Shirt: "#795548" } }); p.obj.position.set(-0.55, 0.12, 0.45); p.obj.rotation.y = -Math.PI / 2; g.add(p.obj); D.feldman = p; } catch (e) { /* no models yet */ }
    return g;
}
/** Keep the stand at the live course nearest her (one stand; cheap). */
export function depotTick() {
    const list = (() => { try { return liveCourses(); } catch (e) { return []; } })();
    const p = (ctx.foot && ctx.foot.active && ctx.foot.pos) || (ctx.car && ctx.car.pos);
    let best = null, bd = 400;
    if (p) for (const c of list) { const w = toWorld(c, AT.x, AT.z, {}); const d = Math.hypot(w.x - p.x, w.z - p.z); if (d < bd) { bd = d; best = c; } }
    if (!best || ctx.town && ctx.town.active) { if (D.group) { D.group.removeFromParent(); } D.at = null; return; }
    if (!D.group) D.group = stand();
    if (D.at !== best) {
        const w = toWorld(best, AT.x, AT.z, {});
        D.group.position.set(w.x, 0, w.z);
        D.group.rotation.y = best.phi;
        D.at = best;
        // (the warehouse is solid on foot: its walls, the pallets + the forklift — once per lot, on the lot's own chunk)
        if (best.chunk && best.chunk.addCollider && best.chunk !== best.depotChunk) {
            best.depotChunk = best.chunk;
            for (const [x, z, r, tall] of DEPOT_COLS) { const q = toWorld(best, AT.x + x, AT.z + z, {}); best.chunk.addCollider({ x: q.x, z: q.z, r, kind: "house", tall: !!tall }); }
        }
    }
    if (!D.group.parent && ctx.scene) ctx.scene.add(D.group);
    // her near the door → the roll-up door goes up (Feldman's open); she walks off → down
    const s = spotOf(best);
    depotDoorTick(!!p && Math.hypot(s.x - p.x, s.z - p.z) < 14);
}
/** Every frame (depotTick looks only twice a second: he moved in jerks). */
export function depotFrame(dt) { if (D.feldman && D.group && D.group.parent) D.feldman.update(dt, { talk: !!D.busy }); }
const spotOf = c => toWorld(c, AT.x - 1.6, AT.z, {});
export const depotSpot = {
    r: 2.6, short: "DEPOT",
    pos() {
        D.near = null;
        if (!D.at || ctx.state !== "footRun" || !(ctx.foot && ctx.foot.active && ctx.foot.phase === "walk")) return null;
        const s = spotOf(D.at), p = ctx.foot.pos;
        if (Math.hypot(s.x - p.x, s.z - p.z) > 2.6) return null;
        D.near = s;
        return s;
    },
    label() { return D.near ? `📦 FELDMAN'S WHOLESALE — car: ${API ? API.carBoxes() : 0} of ${API ? API.carCap() : 6} boxes` : null; },
    act() { if (D.near) talk(); },
};
async function talk() {
    if (D.busy || !API) return;
    D.busy = true;
    try {
        const kinds = [...new Set(API.mine().map(s => s.kind))];
        // 📦 ci/earn: anyone can run a box into town for him (deliveries — features/earn/deliveries.js)
        const dv = ctx.earnDeliveries && ctx.enabled("earn") && ctx.G && ctx.G.mode !== "dina" ? ctx.earnDeliveries : null;
        if (dv && !dv.cur && dv.left() > 0) {
            const rows = [`📦 Take a delivery to town — ${DELIVERY.pay[0]}–${DELIVERY.pay[1]} 💰`].concat([kinds.length ? "🏪 Buy stock for my shop" : "🏪 Buy stock wholesale"], ["✖ Not now"]);
            const i = await choose(DEPOT.who, kinds.length ? "Stock for your shop? Or I've got a box going to town, if you're driving that way." : "You're not a shop owner. But I've got a box that needs to get to a shop in town. Interested?", rows, who);
            if (i === 0) { const town = dv.take(); if (town) await say(DEPOT.who, `It goes to a shop in ${town}. I'll call ahead. Quick is good — they tip for quick.`, who); return; }
            if (i !== 1) return;
        } else if (dv && dv.cur && !kinds.length) { await say(DEPOT.who, "You've still got my box in the car. Town's that way. Go, go.", who); return; }
        if (!kinds.length) {
            // (ci/freedom: a person's prerequisite, and Shmerel's way round it — RESALE in data.js)
            const R = RESALE, M = (API.S.met.depot = API.S.met.depot || { certs: 0, ban: 0 });
            if (M.ban && API.today() < M.ban) { await say(DEPOT.who, R.banned, who); return; }
            const holy = (() => { const d = ctx.seasons && ctx.seasons.day ? ctx.seasons.day() : null; return !!(d && (d.shabbos || d.yomtov)); })();
            const line = "Wholesale is for shop owners, sweetheart. Get a shop first — FOR LEASE signs in town. Then come see me.";
            if (holy) { await say(DEPOT.who, line, who); return; }
            const c = await choose(DEPOT.who, line, [R.opts.ok, R.opts.cert(R.fee)], who);
            if (c !== 1) return;
            if (!(wallet.coins >= R.fee) || !wallet.spend(R.fee)) { await say(DEPOT.who, R.broke, who); return; }
            await say("Lulu", R.show, { emoji: "💁‍♀️" });
            const p = Math.min(R.max, R.spot + R.more * (M.certs | 0));
            M.certs = (M.certs | 0) + 1;
            try { if (ctx.react && ctx.react.did) ctx.react.did("resaleForged", { crooked: 1 }, [], "trade"); } catch (e) { /* no react */ }
            if (RS.force != null ? !!RS.force : Math.random() < p) { M.ban = API.today() + R.ban; API.log && API.log("resale", { spotted: true }); await say(DEPOT.who, R.spotted[Math.floor(Math.random() * R.spotted.length)], who); return; }
            API.log && API.log("resale", { spotted: false });
            await say(DEPOT.who, R.ok, who);
            kinds.push(...Object.keys(KINDS));
        }
        let n = 0;
        while (n < DEPOT.perVisit) {
            const goods = [...new Set(kinds.flatMap(k => KINDS[k].goods))];
            const room = API.carCap() - API.carBoxes();
            if (room <= 0) { await say(DEPOT.who, "Your car's full. I could tie a box to the roof, but then I'd have to watch you drive.", who); return; }
            const rows = goods.map(g => `${GOODS[g].emoji} ${GOODS[g].baked ? "Ingredients: " + GOODS[g].name + " (bakes " + BAKE.perBatch + ")" : GOODS[g].name + " ×" + GOODS[g].box}${GOODS[g].jfk ? " — off the JFK truck" : ""} — ${fmt(boxCost(g))} 💰`);
            const i = await choose(DEPOT.who, `Room for ${room} more box${room === 1 ? "" : "es"} in your car. What'll it be?`, rows.concat(["✖ That's all"]), who);
            if (i < 0 || i >= goods.length) return;
            const g = goods[i], cost = boxCost(g);
            if (wallet.coins < cost) { await say(DEPOT.who, `That's ${fmt(cost)}. You've got ${fmt(wallet.coins)}. I don't do credit. I did credit once. Never again.`, who); continue; }
            const j = await choose(DEPOT.who, `One box: ${GOODS[g].emoji} ${GOODS[g].name}. ${fmt(cost)} coins.`, [`✅ Load it — ${fmt(cost)} 💰`, "‹ Back"], who);
            if (j !== 0) continue;
            if (!wallet.spend(cost)) continue;
            if (!API.loadCar(g, !!GOODS[g].baked)) { wallet.add(cost); await say(DEPOT.who, "It won't fit. Physics. I don't make the rules.", who); return; }
            n++;
        }
        await say(DEPOT.who, "That's your limit for today's visit. Drive safe. The boxes aren't strapped down.", who);
    } finally { D.busy = false; }
}
/**
 * 📦 A stock run somewhere else (features/market: Glatt Mahal's back room) — the SAME boxes, prices, car limit and per-visit
 * limit as Feldman's (nothing about the economy changes here), only the goods `goods` lists, sold by `who`.
 * opts: { who, goods: [GOODS ids], intro, notOwner, emoji, color } → Promise (done)
 */
export async function stockRun(opts = {}) {
    if (D.busy || !API) return;
    const w = { emoji: opts.emoji || DEPOT.emoji, color: opts.color || who.color }, name = opts.who || DEPOT.who;
    D.busy = true;
    try {
        const kinds = [...new Set(API.mine().map(s => s.kind))];
        const goods = [...new Set(kinds.flatMap(k => KINDS[k].goods))].filter(g => !opts.goods || opts.goods.includes(g));
        if (!kinds.length) { await say(name, opts.notOwner || "Wholesale is for shop owners.", w); return; }
        if (!goods.length) { await say(name, "Nothing back here for the kind of shop you run, motek. Feldman's, at the rest areas, has the rest.", w); return; }
        let n = 0;
        while (n < DEPOT.perVisit) {
            const room = API.carCap() - API.carBoxes();
            if (room <= 0) { await say(name, "Your car's full. Bring the minivan next time.", w); return; }
            const rows = goods.map(g => `${GOODS[g].emoji} ${GOODS[g].baked ? "Ingredients: " + GOODS[g].name + " (bakes " + BAKE.perBatch + ")" : GOODS[g].name + " ×" + GOODS[g].box} — ${fmt(boxCost(g))} 💰`);
            const i = await choose(name, `${n ? "" : (opts.intro || "") + " "}Room for ${room} more box${room === 1 ? "" : "es"} in your car.`.trim(), rows.concat(["✖ That's all"]), w);
            if (i < 0 || i >= goods.length) return;
            const g = goods[i], cost = boxCost(g);
            if (wallet.coins < cost) { await say(name, `That's ${fmt(cost)}. You've got ${fmt(wallet.coins)}.`, w); continue; }
            const j = await choose(name, `One box: ${GOODS[g].emoji} ${GOODS[g].name}. ${fmt(cost)} coins.`, [`✅ Load it — ${fmt(cost)} 💰`, "‹ Back"], w);
            if (j !== 0) continue;
            if (!wallet.spend(cost)) continue;
            if (!API.loadCar(g, !!GOODS[g].baked)) { wallet.add(cost); await say(name, "It won't fit. Physics.", w); return; }
            n++;
        }
        await say(name, "That's the limit for one visit. Drive careful — the eggs are on top.", w);
    } finally { D.busy = false; }
}
export { D as DEPOT_STATE, talk as depotTalk };
/** (tests) where the ✋ stands at the depot she's near → { x, z } | null */
export const depotSpotAt = () => (D.at ? spotOf(D.at) : null);

/** (tests: where the depot stands in its course frame) */
export const depotDebug = { AT, D };
