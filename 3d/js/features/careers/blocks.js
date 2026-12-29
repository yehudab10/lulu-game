// features/careers/blocks.js — 🕴️ THE BLOCKS, the LIVE half (roadmap 64 stage 6; plan §12 + §19.3). The rules + numbers are
// turf.js (pure, Node-tested; scripts/family-sim.mjs plays a year of them). Alone, offline, NPC play — friends come in slice 5.
//
//   THE MAP — a drawn map of Midwood's blocks on the herring shop's wall (Shpilkis purple · Farfel mustard · nobody's grey).
//             ✋ the map ASKS (rule 13): 🗺️ Mind a block (Soldier+) · 🤝 Call a sit-down over a Farfel block (Capo+: a kugel
//             for the table, three picked answers against Shmerel Farfel) · 🏷️ Name the family (the Don: picked names
//             only — no typed text) · Not now.
//   THE DOORS — each block she minds has its shopkeepers' doors (the town's own storefronts, in order — the same for every
//             player): ✋ 🍰 The insurance · <who> → he talks (his patience, her name on the street) → the envelope, through the
//             career cap like every role's pay (golden rule 5) — or, one day, the wire: every counted take on that block back
//             + a fine (never below 0) + RACKETEERING (CARTOON) on her sheet (federal: fedprison) + a scandal (power / ci/scandal).
//   HER THINGS — a vending machine of hers standing on a Farfel block gets a visit now and then (route's own thief path,
//             ctx.route.thieves.rob — a jammed coin box, a note in mustard ink); win the block and they stop.
//   📱 — her blocks are one "owned" row (ctx.phone.add — rule 13b): each block, whose it is, its heat.
// Cartoon only: no weapons, nobody hurt; no child at any of it; nothing holy on any block. Off: Dina, abroad, Shabbos (no
// collecting — the shops are shut), the family's switch.
import * as THREE from "three";
import { ctx, on, emit, hook } from "../../core/ctx.js";
import { wallet, saveSoon } from "../../core/save.js";
import { CUR, ROOM_ID } from "../storefronts/room.js";
import { current } from "../interiors/engine.js";
import { choose, say } from "../../core/dialog.js";
import * as H from "../../hud.js";
import { addWanted } from "../law/rules.js";
import { spawnPerson } from "../../core/people.js";
import { ensureModels, models } from "../../models.js";
import * as T from "./turf.js";
import * as FNET from "./famnet.js";
import { S, K, live, now, has, rank, payCareer, addSp, env } from "./engine.js";

export const BK = { force: {}, log: [], spots: [], placed: null, map: null, stats: { takes: 0, busts: 0, sitdowns: 0, won: 0, jams: 0 } };
const TOWN = "midwood";
const log = (ev, d = {}) => { BK.log.push(Object.assign({ ev, at: now() }, d)); if (BK.log.length > 60) BK.log.shift(); };
const on_ = () => { try { return live("mafia") && has("mafia"); } catch (e) { return false; } };
const fr = () => { try { return rank("mafia"); } catch (e) { return 0; } };
/** Her turf (f.careers.turf), made safe once. */
export function TS() { const s = S(); if (!s.turf || s.turf.v !== 1) s.turf = T.cleanTurf(s.turf); return s.turf; }
const shut = () => { const e = env(); return e.dina || e.abroad || e.shabbos; };

const titled = t => (t === t.toUpperCase() ? t.toLowerCase().replace(/\b[a-z]/g, c => c.toUpperCase()) : t);
// ── where the blocks are: the town's storefronts by id, cut into the blocks in order (the same for every player) ──
export function place() {
    const SF = ctx.storefronts, list = T.BLOCKS[TOWN];
    if (!SF || !SF.fronts || !(ctx.town && ctx.town.active && ctx.town.id === TOWN)) return (BK.placed = null);
    const fronts = SF.fronts().filter(f => f.door).sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
    if (fronts.length < list.length) return (BK.placed = null);
    const per = Math.floor(fronts.length / list.length);
    const taken = new Set(list.map(b => b.name.toLowerCase()));      // (the data's names stay free for their own blocks)
    BK.placed = list.map((b, i) => {
        const g = fronts.slice(i * per, i * per + per);
        const cx = g.reduce((a, f) => a + f.door.x, 0) / g.length, cz = g.reduce((a, f) => a + f.door.z, 0) / g.length;
        const r = Math.max(30, ...g.map(f => Math.hypot(f.door.x - cx, f.door.z - cz) + 12));
        // (the shopkeepers stand in the town's OWN shops: "Mr. Teitel of Avenue M Market"; the block is named by its first shop, so
        //  the map, the ✋ and the street sign never disagree)
        const open = f => !!(f.name && !T.VACANT.test(f.name));
        const doors = [g[0], g[g.length - 1]].map((f, k) => ({ x: f.door.x + (f.nx || 0) * 1.1, z: f.door.z + (f.nz || 0) * 1.1, nx: f.nx || 0, nz: f.nz || 0, who: b.shops[k][0], what: open(f) ? titled(f.name) : b.shops[k][1] }));
        // (named by its first OPEN shop, unique in the town — never an empty storefront's "Coming Soon" / "For Lease" sign; none
        //  open → the data's own avenue / corner name. The map, the ✋, Shmerel's lines and 📱 all read nm(b).)
        const name = T.blockName(g.filter(open).map(f => titled(f.name)), b.name, taken);
        taken.add(name.toLowerCase());
        return { id: b.id, name, x: cx, z: cz, r, doors };
    });
    return BK.placed;
}
on("town:enter", () => setTimeout(place, 0));
on("town:built", () => setTimeout(place, 0));
on("town:leave", () => { BK.placed = null; });
/** A block's name as she sees it (placed: named by its first shop; else the data's). */
const nm = b => { const p = BK.placed && BK.placed.find(x => x.id === b.id); return p ? p.name : b.name; };
/** Which block is (x, z) in, in `town`? → { id, name, own } | null */
export function blockAt(town, x, z) {
    if (town !== TOWN || !BK.placed) return null;
    let best = null, bd = 1e9;
    for (const b of BK.placed) { const d = Math.hypot(x - b.x, z - b.z); if (d < b.r && d < bd) { bd = d; best = b; } }
    return best ? { id: best.id, name: best.name, own: T.ownerOf(TS(), TOWN, best.id) } : null;
}

// ── 🍰 the doors of the blocks she minds ──
const herPos = () => (ctx.foot && ctx.foot.active && ctx.foot.pos) || null;
function nearestDoor() {
    if (!on_() || shut() || !BK.placed || ctx.state !== "footRun") return null;
    const p = herPos(); if (!p) return null;
    const ts = TS();
    for (const b of BK.placed) {
        const r = ts.b[b.id];
        if (!r || !r.mind || r.own !== "shp") continue;
        for (const d of b.doors) if (Math.hypot(p.x - d.x, p.z - d.z) < 2.6) return { b, d };
    }
    return null;
}
const DOOR_SPOT = { r: 2.4,
    pos() { const n = nearestDoor(); BK.near = n; return n ? { x: n.d.x, z: n.d.z } : null; },
    label: () => (BK.near ? `🍰 The insurance · ${BK.near.d.who}` : null),
    act: () => { if (BK.near) collect(BK.near.b, BK.near.d); } };
on("boot", () => { if (ctx.foot && ctx.foot.addSpot) ctx.foot.addSpot(DOOR_SPOT); });
const streetName = () => { try { return ctx.underworld && ctx.underworld.streetName ? ctx.underworld.streetName() : 0; } catch (e) { return 0; } };

/** A take at a block's door (the shopkeeper talks; the envelope or the wire). */
export async function collect(b, d) {
    const ts = TS(), r = ts.b[b.id];
    if (!r || !r.mind) return null;
    T.settle(ts, r, now());
    const who = d.who, opt = { emoji: "🍰", color: T.TURF.crews.shp.color };
    // (he comes out of his shop to talk — a person at the door, never a voice from nowhere: golden rule 12)
    let man = null;
    try {
        if (!models.npcMan) await ensureModels(["npcMan"]);
        man = spawnPerson("npcMan", { colors: { Top: "#FAFAFA", Bottom: "#5D4037", Hair: "#9E9E9E" }, role: "shopkeeper" });
        man.obj.name = "BlockShopkeeper";
        const p = herPos(); man.obj.position.set(d.x - d.nx * 1.05, 0, d.z - d.nz * 1.05);      // (in his doorway, a step from her)
        if (p) man.obj.rotation.y = Math.atan2(p.x - man.obj.position.x, p.z - man.obj.position.z);
        ctx.scene.add(man.obj); try { man.act && man.act("talk"); } catch (e) { /* */ }
        opt.person = man;
    } catch (e) { man = null; }
    try { return await collectTalk(b, d, r, ts, who, opt); } finally { if (man) man.obj.removeFromParent(); }
}
async function collectTalk(b, d, r, ts, who, opt) {
    const pat = r.pat;
    await say(who, pat > 0.8 ? (streetName() >= 3 ? `"I know who you are. Everybody on ${b.name} knows." He's already holding it out.` : `"The insurance. Yes. Of course. For ${d.what}." He looks at the rugelach. You look at the rugelach.`)
        : pat > 0.5 ? "\"Again? Already? It's been a slow week. The pastry's not moving.\" He counts it out slowly. Very slowly."
        : "\"You were JUST here.\" He empties a coin jar. Mostly buttons. \"That's what there is.\"", opt);
    const roll = BK.force.roll != null ? BK.force.roll : Math.random();
    const res = T.take(ts, b.id, fr(), now(), roll);
    saveSoon();
    if (!res.ok) return res;
    BK.stats.takes++;
    if (res.bust) {
        BK.stats.busts++;
        const lost = Math.min(wallet.coins, res.bust.back + res.bust.fine);
        if (lost > 0) wallet.spend(lost);
        addWanted(["RACKETEERING (CARTOON)"]);
        try { ctx.power && ctx.power.scandal && ctx.power.scandal(); } catch (e) { /* */ }
        emit("careers:scandal", { kind: "family", role: "mafia", town: TOWN });
        await say(who, `He opens his cardigan. A wire. A very small microphone, taped next to a very small rugelach. "Sorry. The Bureau of Beeps. They said I'd get a fruit basket."`, opt);
        H.toast(`🚨 Caught! −${lost} 💰 and a RACKETEERING charge. You lost ${b.name}`, "red", { key: "blocks", prio: 1 });
        log("bust", { id: b.id, lost });
        return Object.assign({ lost }, res);
    }
    const p = payCareer(res.coins, "careers:blocks");
    addSp("mafia", 1);
    H.toast(`🍰 +${p.n} 💰 · ${b.name}${p.capped ? " · less, you worked a lot today" : ""}`, "", { key: "blocks" });
    log("take", { id: b.id, coins: p.n, risk: +res.risk.toFixed(3) });
    return Object.assign({ paid: p.n }, res);
}

// ── 🗺️ the map on the herring shop's wall ──
const MAP = { x: 2.7, z: 1.9, y: 1.32, w: 1.3, h: 0.82 };      // (on an easel in the back corner by the card table, facing the door — out of the way to the door: the family's war room is a corkboard)
function drawMap(g, w, h) {
    const ts = TS(), list = T.BLOCKS[TOWN];
    g.fillStyle = "#f3e9cf"; g.fillRect(0, 0, w, h);
    g.strokeStyle = "#5d4037"; g.lineWidth = 8; g.strokeRect(4, 4, w - 8, h - 8);
    g.fillStyle = "#3e2723"; g.font = `700 ${h * 0.09}px Fredoka, Arial, sans-serif`; g.textAlign = "center"; g.fillText("MIDWOOD · WHOSE BLOCK", w / 2, h * 0.12);
    const cols = 3, cw = (w - 40) / cols, ch = (h * 0.8) / 2;
    list.forEach((b, i) => {
        const x = 20 + (i % cols) * cw, y = h * 0.17 + Math.floor(i / cols) * ch, own = T.ownerOf(ts, TOWN, b.id), r = ts.b[b.id];
        g.fillStyle = ts.fam && ts.fam.rival && ts.fam.rival[b.id] ? "#00897b" : own === "shp" ? "#6a1b9a" : own === "far" ? "#c9a227" : "#9e9e9e";      // (teal: a friend's family won it at a sit-down — slice 5)
        g.beginPath(); g.roundRect ? g.roundRect(x + 8, y + 8, cw - 16, ch - 16, 18) : g.rect(x + 8, y + 8, cw - 16, ch - 16); g.fill();
        if (r && r.mind) { g.strokeStyle = "#fff"; g.lineWidth = 7; g.stroke(); }
        g.fillStyle = "#fff"; g.font = `700 ${h * 0.05}px Fredoka, Arial, sans-serif`;
        const words = nm(b).replace(/^the /, "").replace(/ block$/, "").split(" "), mid = Math.ceil(words.length / 2);
        g.fillText(words.slice(0, mid).join(" "), x + cw / 2, y + ch * 0.45); g.fillText(words.slice(mid).join(" "), x + cw / 2, y + ch * 0.62);
        if (r && r.heat) { g.fillStyle = "#ff7043"; for (let k = 0; k < Math.min(5, r.heat); k++) { g.beginPath(); g.arc(x + cw / 2 - 30 + k * 15, y + ch * 0.8, 5, 0, 7); g.fill(); } }
    });
}
function buildMap(rt) {
    const c = document.createElement("canvas"); c.width = 640; c.height = 400;
    drawMap(c.getContext("2d"), c.width, c.height);
    const tex = rt.own(new THREE.CanvasTexture(c)); tex.colorSpace = THREE.SRGBColorSpace;
    const m = new THREE.Mesh(rt.own(new THREE.PlaneGeometry(MAP.w, MAP.h)), rt.own(new THREE.MeshStandardMaterial({ map: tex, roughness: 0.9 })));
    const g = new THREE.Group(); g.name = "ShpilkisBlocksMap";
    g.position.set(MAP.x, 0, MAP.z); g.rotation.y = Math.PI;
    m.position.set(0, MAP.y, 0); g.add(m);
    const wood = rt.own(new THREE.MeshStandardMaterial({ color: "#6d4c41", roughness: 0.8 }));
    const board = new THREE.Mesh(rt.own(new THREE.BoxGeometry(MAP.w + 0.08, MAP.h + 0.08, 0.03)), wood); board.position.set(0, MAP.y, -0.02); g.add(board);
    const legG = rt.own(new THREE.BoxGeometry(0.045, 1.75, 0.045));
    for (const [lx, lz, rx] of [[-0.45, 0.06, 0.06], [0.45, 0.06, 0.06], [0, -0.42, -0.42]]) { const l = new THREE.Mesh(legG, wood); l.position.set(lx, 0.86, lz); l.rotation.x = rx; g.add(l); }
    rt.add(g);
    BK.map = { mesh: m, canvas: c, tex };
}
function redrawMap() { if (!BK.map) return; drawMap(BK.map.canvas.getContext("2d"), BK.map.canvas.width, BK.map.canvas.height); BK.map.tex.needsUpdate = true; }
on("interior:enter", e => {
    if (!e || e.id !== ROOM_ID || CUR.id !== "shpilkis" || !live("mafia")) return;
    const rt = current();
    if (!rt || !rt.hot) return;
    try { buildMap(rt); } catch (er) { console.error("[careers] blocks map", er); return; }
    if (on_()) rt.hot({ id: "blocks", x: MAP.x, z: MAP.z - 0.9, r: 1.1, who: "owner", label: () => "🗺️ Look at the map of the blocks", action: rt2 => mapMenu(rt2) });      // (only for the family: anyone else sees a map on an easel)
});
on("interior:leave", () => { BK.map = null; });

/** ✋ the map: it ASKS what she came for (rule 13). */
export async function mapMenu(rt) {
    const who = "Aunt Frumie", opt = { emoji: "🧶", color: T.TURF.crews.shp.color, person: rt.byId.owner };
    if (!on_()) { await rt.say("Don Zalman", "A map. Of Midwood. For the herring deliveries. What else would it be for?", opt); return; }
    const ts = TS(), list = T.BLOCKS[TOWN], rk = fr();
    const rows = [], acts = [];
    const free = list.filter(b => !T.canMind(ts, TOWN, b.id, rk));
    if (free.length) { rows.push("🗺️ Mind a block"); acts.push("mind"); }
    const far = list.filter(b => !T.canSitDown(ts, TOWN, b.id, rk));
    if (far.length) { rows.push(`🤝 Call a sit-down · a kugel, ${T.TURF.sitdown.kugel} 💰`); acts.push("sit"); }
    if (rk >= 5) { rows.push(ts.name ? `🏷️ The family's name · ${ts.name}` : "🏷️ Name the family"); acts.push("name"); }
    rows.push("Not now"); acts.push("no");
    const line = rk < 2 ? "Associates don't get a block, bubbele. Do your rounds. Get made." : rk < 3 ? "Purple is ours. Mustard is the Farfels'. Gray is nobody's — for now." : "The Farfels have three blocks. Shmerel would sit down. He likes kugel.";
    const i = BK.force.row != null ? BK.force.row : await rt.choose(who, line, rows, opt);
    const a = acts[i];
    if (a === "mind") {
        const j = BK.force.pick != null ? BK.force.pick : await rt.choose(who, "Which one? The shopkeepers there pay for… peace of mind.", free.map(b => `🟪 ${nm(b)}`).concat(["Not now"]), opt);
        if (j == null || j < 0 || j >= free.length) return;
        T.rec(ts, TOWN, free[j].id).mind = true; saveSoon(); redrawMap();
        await rt.say(who, `${nm(free[j])}. Be nice. Be regular. Not TOO regular — the Bureau has a van.`, opt);
        log("mind", { id: free[j].id });
    } else if (a === "sit") {
        const j = BK.force.pick != null ? BK.force.pick : await rt.choose(who, "Over which block?", far.map(b => `🟨 ${nm(b)}`).concat(["Not now"]), opt);
        if (j == null || j < 0 || j >= far.length) return;
        if (!rt.pay(T.TURF.sitdown.kugel)) { await rt.say(who, "You bring a kugel to a sit-down. Always. Come back with the kugel money.", opt); return; }
        await sitDown(rt, far[j]);
    } else if (a === "name") {
        const names = ["The Kugelmans", "The Herring Hands", "The Avenue J Knitting Circle", "The Lox Brothers", "The Schmaltz Society", "The Rugelach Regulars"];
        const j = BK.force.pick != null ? BK.force.pick : await rt.choose("Don Zalman", "Every Don names her family. Not after me — I'm retired. Pick.", names.concat(["Not now"]), opt);
        if (j == null || j < 0 || j >= names.length) return;
        ts.name = names[j]; saveSoon();
        await rt.say("Don Zalman", `"${names[j]}." He nods for a long time. "Good. It sounds like a bakery. Nobody suspects a bakery."`, opt);
        log("name", { name: names[j] });
    }
}
/** A sit-down with Shmerel Farfel over a block: three picked answers, two good ones take it. */
export async function sitDown(rt, b) {
    const ts = TS(), seed = (now() / 3600000 | 0) * 31 + b.id.length;
    const rounds = T.sitDownRounds(seed), opt = { emoji: "🤝", color: T.TURF.crews.far.color, person: rt.byId.owner };
    BK.stats.sitdowns++;
    await rt.say("Aunt Frumie", "The back table. Shmerel Farfel sits down in a mustard tracksuit. His nephew stands. Aunt Frumie knits.", { emoji: "🧶" });
    const picks = [];
    for (let k = 0; k < rounds.length; k++) {
        const rd = rounds[k], i = BK.force.win != null ? rd.a.findIndex(x => !!x[1] === !!BK.force.win) : BK.force.picks ? BK.force.picks[k] : await rt.choose("Shmerel Farfel", rd.q.replace("{block}", nm(b).replace(/^the /, "The ")), rd.a.map(x => x[0]), opt);
        picks.push(!!(rd.a[i] && rd.a[i][1]));
    }
    const won = T.sitDownWon(picks), res = T.sitDown(ts, TOWN, b.id, won, now());
    saveSoon(); redrawMap();
    if (res.won) { BK.stats.won++; addSp("mafia", 4); await rt.say("Shmerel Farfel", `He pushes the kugel back across. "${nm(b)}. Take it. Your aunt's herring better be as good as they say."`, opt); }
    else await rt.say("Shmerel Farfel", "He takes the kugel. All of it. \"No.\" On the way out his nephew knocks over a chair. Gently. Your blocks will be warm for a while.", opt);
    log("sitdown", { id: b.id, won });
    return res;
}

// ── her machines on a Farfel block: now and then a visit (route's own thief path) ──
let jamTick = 0;
function farfelVisits() {
    const R = ctx.route;
    if (!R || !R.thieves || !R.thieves.targets || shut() || !BK.placed || !(ctx.town && ctx.town.id === TOWN)) return;
    const s = S(), day = Math.floor(now() / T.DAY);
    if (s.n.farfelDay === day % 100000) return;            // (one look a real day — the Farfels' own rhythm, not a cap on her)
    s.n.farfelDay = day % 100000; saveSoon();
    for (const m of R.thieves.targets()) {
        const x = m.x != null ? m.x : m.fx, z = m.z != null ? m.z : m.fz;
        if (x == null) continue;
        const b = blockAt(TOWN, x, z);
        if (!b || b.own !== "far") continue;
        const roll = BK.force.jam != null ? BK.force.jam : ((day * 7919 + String(m.id).length * 104729) % 1000) / 1000;
        if (roll > 0.25) continue;
        try { R.thieves.rob(m.id, 0.5); } catch (e) { continue; }
        BK.stats.jams++;
        H.toast(`🟨 A machine on ${b.name} was jammed. A note in mustard ink: "Nice machine. Shame about the coin box."`, "", { key: "blocks" });
        log("jam", { id: m.id, block: b.id });
        break;
    }
}
hook("hud", dt => { if ((jamTick += dt || 0.016) < 5) return; jamTick = 0; if (!BK.placed && ctx.town && ctx.town.id === TOWN) place(); farfelVisits(); });

// ── 🏛️ federal time: the family keeps her place (fedprison's events — read only) ──
// fedprison:sentence now carries { charges, total } (ci/fedprison 151dfb1): the family's word depends on WHAT she's in for —
// RACKETEERING is the family's own business (they hold her blocks and her rank: "she didn't talk"); anything else federal is
// her own trouble (a kind word, nothing held). Read defensively: an older fedprison sends no charges.
const RICO = c => /RACKETEER/i.test(String(c || ""));
export const fedWord = (charges, held) => (charges || []).some(RICO)
    ? (held ? "We'll keep your blocks warm. Nobody touches them. You didn't talk — the family remembers." : "We'll keep your block warm. Eat the soup.")
    : "Federal?! For THAT? Eat the soup, sweetheart. Aunt Frumie is knitting you socks.";
on("fedprison:sentence", e => {
    if (!on_()) return;
    const ch = e && Array.isArray(e.charges) ? e.charges : [];
    const s = S(), ts = TS(), held = ch.some(RICO) && T.minded(ts).length > 0;
    s.n.fedHeld = held ? Math.floor(now() / T.DAY) % 100000 : 0;     // (what the family says: nothing takes a block while she is away anyway — this only picks the words)
    saveSoon();
    log("fedSentence", { rico: ch.some(RICO), held, n: ch.length });
    setTimeout(() => H.toast(`📱 Aunt Frumie: "${fedWord(ch, held)}"`, "", { key: "blocks" }), 4000);
});
on("fedprison:release", () => { if (!on_()) return; const s = S(), held = !!s.n.fedHeld; s.n.fedHeld = 0; saveSoon(); setTimeout(() => H.toast(`📱 Aunt Frumie: "Welcome home.${held ? " Your blocks are where you left them." : ""} Herring's on us."`, "", { key: "blocks" }), 4000); });
// 🧶 Aunt Frumie VISITS (ctx.fedprison.addVisit — ci/fedprison 151dfb1): a member of the family, inside, gets a visit at the
// first visiting table — words only (fedprison's rule: nothing in a visit pays coins), never on Shabbos / Yom Tov (fedprison
// checks). Defensive: no fedprison, or an older one without addVisit → nothing.
export const FRUMIE_VISIT = { id: "frumie", name: "Aunt Frumie", emoji: "🧶", color: "#6a1b9a", model: "npcWoman", colors: { Top: "#6a1b9a", Bottom: "#311b92", Hair: "#9e9e9e" },
    when: () => on_(),
    lines: term => {
        const days = term && term.total ? Math.max(0, (term.total | 0) - (term.day | 0)) : 0, held = !!S().n.fedHeld;
        return ["*knitting, not looking up* You look thin. The herring I brought, the guard ate. A big man. He enjoyed it.",
            held ? "Your blocks, nobody touches. The Farfels walked past once. ONCE. I gave them a look." : "The family asks about you. I say: she's resting. In the pines. Like a spa, with bars.",
            days ? `${days} more day${days === 1 ? "" : "s"}. I'm making a scarf. It will be very long. Don't ask why.` : "Soon you're home. I'm making a scarf. It's a long scarf.",
            "And you don't talk to nobody in here. Not the man with the pickles. ESPECIALLY not the man with the pickles."];
    } };
on("boot", () => { try { if (ctx.fedprison && typeof ctx.fedprison.addVisit === "function") ctx.fedprison.addVisit(FRUMIE_VISIT); } catch (e) { console.error("[careers] frumie visit", e); } });

// ── 📱 her blocks: one "owned" row (rule 13b) ──
on("boot", () => {
    if (!ctx.phone || !ctx.phone.add) return;
    ctx.phone.add({ kind: "owned", id: "careers-blocks", visible: () => on_() && (T.minded(TS()).length > 0 || !!(TS().fam && TS().fam.don) || rank("mafia") >= 5),
        row: () => { const n = T.minded(TS()).length, hot = T.minded(TS()).some(id => TS().b[id].heat >= 4); const fam = TS().fam && TS().fam.don && TS().fam.name >= 0 ? FNET.famName() : ""; return { icon: "🕴️", title: TS().name || (fam ? `🤝 ${fam}` : "My blocks"), sub: `${n} block${n === 1 ? "" : "s"}${hot ? " · the Bureau's van was seen" : ""}` }; },
        render: el => {
            const ts = TS();
            el.innerHTML = FNET.phoneHtml(true) + T.BLOCKS[TOWN].map(b => { const own = T.ownerOf(ts, TOWN, b.id), r = ts.b[b.id];
                const rv = ts.fam && ts.fam.rival && ts.fam.rival[b.id];      // (slice 5: a friend's family won it at a sit-down — on HER map only)
                return `<div style="display:flex;gap:10px;align-items:center;padding:8px 4px"><span style="width:14px;height:14px;border-radius:4px;background:${rv ? "#00897b" : own === "shp" ? "#6a1b9a" : own === "far" ? "#c9a227" : "#9e9e9e"}"></span><div style="flex:1">${nm(b)}${r && r.mind ? " · yours" : ""}${rv ? " · a friend's family painted it" : ""}</div><small>${r && r.heat ? "heat " + r.heat : ""}</small></div>`; }).join("");
            FNET.phoneWire(el);
        } });
});
export const blocksDebug = { BK, TS, place, blockAt, collect, mapMenu, sitDown, farfelVisits, DOOR_SPOT, redrawMap, fedWord, FRUMIE_VISIT, drawMap };
