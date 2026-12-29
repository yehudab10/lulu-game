// features/careers/family.js — 🕴️ THE SHPILKIS FAMILY'S EXTRAS (stage 1b, ci/careers-world; the plan §6.8's leftovers):
//   • 🤐 / 🗣️ TALK OR DON'T TALK — picked up and in court, a family member gets two rows of her own among "how do you plead?"
//     (law's ONE hook, court.js › DEFENSE_HOOKS — hooked in when she's arrested: the courtroom module isn't loaded at boot): SAY NOTHING (a plain defence's odds; the family hears she held: service
//     points and Aunt Frumie's thanks) or TALK (the DA's deal — the best odds in the room — and she's OUT: the family drops
//     her and the Don never knows her again: `S.n.famTalked`, the herring-shop desk says so in one line).
//   • 🃏 THE BACK-ROOM GAME — a card table in Shpilkis Appetizing, two of the Don's pals at it. HIGH CARD with the Don: she
//     and he each draw; the higher card wins, ties go to the house ("his table"). A STAKE only where THE 18+ SWITCH is on
//     (ctx.adult — golden rule 5's wager exception: the bet is taken before the cards show, an even payout, a real house
//     edge of 1/13, never below 0); everywhere else it's played for herring. The two cards are DRAWN (a sheet beside the
//     dialogue).
//   • 👥 THE CAPO'S CREW — from Capo, her round in town has two of the family's boys at her back (Big Moishe, Little Moishe:
//     tracksuits, arms folded); at a door they stand behind her. Pure show; gone while she drives.
// Cartoon, no weapon, nothing holy. Nothing here sends a message: the crew + the table are local.
import * as THREE from "three";
import { ctx, on, hook, css } from "../../core/ctx.js";
import { saveSoon } from "../../core/save.js";
import { spawnPerson } from "../../core/people.js";
import { ensureModels, models } from "../../models.js";
import { current } from "../interiors/engine.js";
import { CUR, ROOM_ID } from "../storefronts/room.js";
import * as H from "../../hud.js";
import { ROLES } from "./roles/index.js";
import * as R from "./rules.js";
import { S, K, live, now, has, rank, quit, addSp, adultNow } from "./engine.js";
import { mafiaDebug } from "./mafia.js";
import { blockAt } from "./blocks.js";

export const FAM = { crew: [], table: null, force: {}, stats: { silent: 0, talked: 0, hands: 0, won: 0, lost: 0, staked: 0, paid: 0, crewBuilt: 0 } };
const inFamily = () => { try { return live() && has("mafia"); } catch (e) { return false; } };

// ── 🤐 / 🗣️ in court ──
export const TALK = {
    silent: { label: "🤐 Say nothing <small>free to try, and the family likes it</small>", says: "I don't know any herring shop, your honor. I don't even LIKE herring.",
        outcomes: [["dismissed", 0.35], ["fine", 0.45], ["jail", 0.2]], sp: 6 },
    talk: { label: "🗣️ Talk about the family <small>best odds, but the family throws you out</small>", says: "Okay! OKAY! It's the Don. Shpilkis Appetizing. The back room. Ask about the lox.",
        outcomes: [["dismissed", 0.75], ["fine", 0.25]] },
};
// (law's courtroom module loads only when it's needed: the rows are hooked in once she's picked up — law:arrest comes first)
const SILENT = (cl, info) => {
    if (!inFamily() || !info || !info.solo) return null;
    return Object.assign({}, TALK.silent, { picked: () => {
        FAM.stats.silent++;
        addSp("mafia", TALK.silent.sp);
        K.log.push({ ev: "famSilent", at: now() });
        FAM.after = "silent";
    } });
};
const TALKS = (cl, info) => {
    if (!inFamily() || !info || !info.solo) return null;
    return Object.assign({}, TALK.talk, { picked: () => {
        FAM.stats.talked++;
        const s = S();
        s.n.famTalked = 1;
        quit("mafia", true);
        K.log.push({ ev: "famTalked", at: now() });
        FAM.after = "talked";
        saveSoon();
    } });
};
let hooked = null;
/** Hook the two rows into law's court (once). → a promise */
export function hookCourt() {
    if (!hooked) hooked = import("../law/court.js").then(m => { m.DEFENSE_HOOKS.push(SILENT, TALKS); return true; }).catch(e => { hooked = null; console.error("[careers] court hook", e); return false; });
    return hooked;
}
on("law:arrest", () => { if (inFamily()) hookCourt(); });
// (after the verdict: the family's word, from Aunt Frumie's phone — one line, no pop-up)
on("law:verdict", () => {
    const a = FAM.after; FAM.after = null;
    if (!a) return;
    setTimeout(() => { try { H.toast(a === "silent" ? "📱 Aunt Frumie: \"You didn't talk. The Don heard. There's herring for you.\"" : "📱 Aunt Frumie: \"We heard. Don't come by the shop.\"", "", { key: "careers:family" }); } catch (e) { /* */ } }, 2500);
});
// (the herring shop's desk: she talked → the Don doesn't know her. desks.js asks `refuse` first)
ROLES.mafia.refuse = () => { try { return (S().n.famTalked | 0) > 0; } catch (e) { return false; } };
ROLES.mafia.L.refused = "\"Do I know you? I don't know you. Nobody here knows you. Have a herring. To go.\"";

// ── 🃏 the back-room game ──
export const GAME = { stakes: [10, 25, 50], tieHouse: true };
const RANKS_C = ["2", "3", "4", "5", "6", "7", "8", "9", "10", "J", "Q", "K", "A"], SUITS = ["♠", "♥", "♦", "♣"];
/** One hand (pure): two cards from a fresh deck → { me, don, win: 1 | 0 (tie: the house) | -1 }. */
export function hand(rnd = Math.random) {
    const a = Math.floor(rnd() * 52);
    let b = Math.floor(rnd() * 51); if (b >= a) b++;
    const me = { r: a % 13, s: Math.floor(a / 13) }, don = { r: b % 13, s: Math.floor(b / 13) };
    return { me, don, win: me.r > don.r ? 1 : me.r < don.r ? -1 : 0 };
}
/** What a stake comes back as: a win pays it back doubled; a loss or a tie (the house) keeps it. */
export const payout = (stake, h) => (h.win > 0 ? stake * 2 : 0);

css("careersCards", `
#careersCards { position: fixed; left: 50%; top: 14%; transform: translate(-50%, -10px); display: flex; gap: 18px; z-index: 29; pointer-events: none;
  opacity: 0; transition: opacity .25s ease, transform .25s ease; }
#careersCards.on { opacity: 1; transform: translate(-50%, 0); }
#careersCards figure { margin: 0; text-align: center; font: 800 12px system-ui, sans-serif; color: #fff; text-shadow: 0 1px 3px rgba(0,0,0,.7); letter-spacing: .05em; }
#careersCards img { width: 86px; display: block; margin-bottom: 4px; filter: drop-shadow(0 5px 8px rgba(0,0,0,.4)); }
#careersCards figure.win img { outline: 4px solid #FFD54F; border-radius: 8px; }
@media (max-height: 500px) { #careersCards { top: 64px; } #careersCards img { width: 64px; } }
`);
function cardImg(c, back = false) {
    const cv = document.createElement("canvas"); cv.width = 120; cv.height = 168;
    const g = cv.getContext("2d");
    const r = 12, rr = (x, y, w, h) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
    rr(2, 2, 116, 164); g.fillStyle = back ? "#4A148C" : "#FFFFFF"; g.fill(); g.lineWidth = 3; g.strokeStyle = back ? "#E1BEE7" : "#90A4AE"; g.stroke();
    if (back) { g.fillStyle = "#E1BEE7"; g.font = "bold 54px serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("🐟", 60, 86); return cv.toDataURL(); }
    const red = c.s === 1 || c.s === 2;
    g.fillStyle = red ? "#C62828" : "#212121"; g.textAlign = "left"; g.textBaseline = "top";
    g.font = "bold 28px system-ui, sans-serif"; g.fillText(RANKS_C[c.r], 10, 8); g.font = "24px serif"; g.fillText(SUITS[c.s], 12, 38);
    g.textAlign = "center"; g.textBaseline = "middle"; g.font = "64px serif"; g.fillText(SUITS[c.s], 60, 96);
    return cv.toDataURL();
}
function showCards(h, reveal) {
    let el = document.getElementById("careersCards");
    if (!el) { el = document.createElement("div"); el.id = "careersCards"; el.innerHTML = `<figure class="me"><img alt=''>YOU</figure><figure class="don"><img alt=''>THE DON</figure>`; document.body.appendChild(el); }
    el.querySelector(".me img").src = cardImg(h.me);
    el.querySelector(".don img").src = reveal ? cardImg(h.don) : cardImg(null, true);
    el.querySelector(".me").classList.toggle("win", reveal && h.win > 0);
    el.querySelector(".don").classList.toggle("win", reveal && h.win <= 0);
    requestAnimationFrame(() => el.classList.add("on"));
}
function hideCards() { const el = document.getElementById("careersCards"); if (el) el.classList.remove("on"); }

const TABLE = { x: 2.55, z: -1.1 };
const PALS = [{ id: "pal1", name: "Feivel the Accountant", colors: { Top: "#37474F", Bottom: "#263238", Hair: "#9E9E9E" }, dx: 0.86, dz: 0.1, ry: -Math.PI / 2 },
              { id: "pal2", name: "Shloimy Two-Lox", colors: { Top: "#5D4037", Bottom: "#3E2723", Hair: "#212121" }, dx: 0, dz: 0.88, ry: Math.PI }];
function buildTable(rt) {
    const g = new THREE.Group(); g.name = "ShpilkisCardTable";
    const wood = rt.own(new THREE.MeshStandardMaterial({ color: "#5D4037", roughness: 0.7 })), felt = rt.own(new THREE.MeshStandardMaterial({ color: "#2E7D32", roughness: 0.95 }));
    const cardM = rt.own(new THREE.MeshStandardMaterial({ color: "#FAFAFA", roughness: 0.8 })), backM = rt.own(new THREE.MeshStandardMaterial({ color: "#4A148C", roughness: 0.8 }));
    const top = new THREE.Mesh(rt.own(new THREE.CylinderGeometry(0.62, 0.62, 0.05, 20)), felt); top.position.y = 0.74; g.add(top);
    const rim = new THREE.Mesh(rt.own(new THREE.CylinderGeometry(0.66, 0.66, 0.04, 20)), wood); rim.position.y = 0.71; g.add(rim);
    const leg = new THREE.Mesh(rt.own(new THREE.CylinderGeometry(0.06, 0.12, 0.7, 10)), wood); leg.position.y = 0.35; g.add(leg);
    const cardG = rt.own(new THREE.BoxGeometry(0.09, 0.006, 0.13));
    [[-0.18, 0.05, 0.3, backM], [0.1, -0.2, -0.5, cardM], [0.22, 0.12, 1.1, backM], [-0.05, -0.08, 0.1, backM], [0.0, 0.25, -0.9, cardM]].forEach(([x, z, ry, m]) => { const c = new THREE.Mesh(cardG, m); c.position.set(x, 0.772, z); c.rotation.y = ry; g.add(c); });
    // the stools under the pals
    for (const p of PALS) { const st = new THREE.Mesh(rt.own(new THREE.CylinderGeometry(0.2, 0.2, 0.45, 12)), wood); st.position.set(p.dx, 0.225, p.dz); g.add(st); }
    g.position.set(TABLE.x, 0, TABLE.z);
    rt.add(g);
    rt.cols.push({ id: "cardtable", x0: TABLE.x - 0.7, x1: TABLE.x + 0.7, z0: TABLE.z - 0.7, z1: TABLE.z + 0.7, on: true });
    for (const p of PALS) {
        // (y: a sitting body is as high as its stool, a hand's breadth; at 0.42 they floated over the table with their legs on the cards)
        try { const rec = rt.person(p.id, "npcMan", { x: TABLE.x + p.dx, z: TABLE.z + p.dz, ry: p.ry }, { name: p.name, colors: p.colors, pose: { sit: true }, y: 0.02, faceLulu: false, collide: false }); FAM.pals = FAM.pals || []; FAM.pals.push(rec); } catch (e) { /* */ }
    }
    FAM.table = g;
}
on("interior:enter", e => {
    if (!e || e.id !== ROOM_ID || CUR.id !== "shpilkis" || !live("mafia")) return;
    const rt = current();
    if (!rt || !rt.hot) return;
    FAM.pals = [];
    try { buildTable(rt); } catch (er) { console.error("[careers] card table", er); return; }
    rt.hot({ id: "cards", x: TABLE.x - 0.95, z: TABLE.z - 0.2, r: 1.3, who: "pal1", label: () => (adultNow() ? "🃏 Sit in on the back-room game" : "🃏 Play a hand of cards, for herring"),
        action: rt2 => game(rt2) });
});
on("interior:leave", () => { FAM.table = null; FAM.pals = []; hideCards(); });

/** A hand at the back-room table (her stake only with ctx.adult). */
export async function game(rt) {
    const who = "Don Zalman", opt = { emoji: "🃏", color: ROLES.mafia.color, person: rt.byId.owner || rt.byId.pal1 };
    const adult = adultNow();
    const rows = adult ? GAME.stakes.map(n => `🃏 Play for ${n} 💰`).concat(["🐟 Play for herring", "Not now"]) : ["🐟 Play for herring", "Not now"];
    const i = FAM.force.row != null ? FAM.force.row : await rt.choose(who, adult ? "High card. Mine against yours. Ties are mine. It's my table." : "High card. Mine against yours. Loser buys the herring. Ties are mine.", rows, opt);
    if (i == null || i < 0 || rows[i] === "Not now") return;
    const stake = adult && i < GAME.stakes.length ? GAME.stakes[i] : 0;
    if (stake && !rt.pay(stake)) { await rt.say(who, "You're a little short, kid. Come back with coins.", opt); return; }
    if (stake) FAM.stats.staked += stake;
    FAM.stats.hands++;
    const h = FAM.force.hand || hand();
    showCards(h, false);
    try { if (rt.lulu && rt.lulu.act) rt.lulu.act("take", 0.5); } catch (e) { /* */ }
    await rt.wait(0.9);
    showCards(h, true);
    try { const d = rt.byId.owner; if (d && d.p.act) d.p.act(h.win > 0 ? "facepalm" : "laugh"); } catch (e) { /* */ }
    const back = stake ? payout(stake, h) : 0;
    if (back) { rt.coins(back, "🃏 the back room"); FAM.stats.paid += back; }
    if (h.win > 0) FAM.stats.won++; else FAM.stats.lost++;
    const line = h.win > 0 ? (stake ? `"Ach. Take it." He slides it over. +${back} 💰` : "\"Ach. I'm buying the herring.\" He's buying the herring.")
        : h.win === 0 ? "\"A tie. My table, my tie.\" Feivel nods. Feivel always nods."
        : (stake ? "\"Mine.\" The Don sweeps it in. \"Again?\"" : "\"Mine. You're buying.\" You buy the herring.");
    await rt.say(who, line, opt);
    hideCards();
    K.log.push({ ev: "cards", stake, win: h.win, back, at: now() });
}

// ── 👥 the Capo's crew ──
const CREW = [{ name: "Big Moishe", colors: { Top: "#6A1B9A", Bottom: "#4A148C", Hair: "#212121", Shoes: "#FAFAFA" }, scale: 1.12, side: -1 },
              { name: "Little Moishe", colors: { Top: "#4A148C", Bottom: "#311B92", Hair: "#5D4037", Shoes: "#FAFAFA" }, scale: 0.92, side: 1 }];
const crewWanted = () => { try { const sh = live("mafia") ? S().shift : null; return !!sh && sh.role === "mafia" && rank("mafia") >= 3 && ctx.state === "footRun" && ctx.foot && ctx.foot.active; } catch (e) { return false; } };
function dropCrew() { for (const c of FAM.crew) c.p.obj.removeFromParent(); FAM.crew = []; }
let loading = false;
hook("hud", dt => {
    if (!crewWanted()) { if (FAM.crew.length) dropCrew(); return; }
    const me = ctx.foot.pos, h = ctx.foot.debug && ctx.foot.debug.F ? ctx.foot.debug.F.h : 0;
    if (!FAM.crew.length) {
        if (!models.npcMan) { if (!loading) { loading = true; ensureModels(["npcMan"]).catch(() => {}).finally(() => { loading = false; }); } return; }
        for (const c of CREW) {
            try {
                const p = spawnPerson("npcMan", { colors: c.colors, scale: c.scale, role: "crew" });
                p.obj.name = "FamilyCrew";
                p.obj.position.set(me.x - Math.sin(h) * 2 + Math.cos(h) * c.side, 0, me.z - Math.cos(h) * 2 - Math.sin(h) * c.side);
                ctx.scene.add(p.obj);
                FAM.crew.push({ c, p, act: 2 + Math.random() * 3 });
            } catch (e) { /* */ }
        }
        FAM.stats.crewBuilt++;
    }
    // a step behind her, one each side; at a door (she's talking) they plant and fold their arms
    const busy = K.busy || ctx.dialogOpen;
    for (const m of FAM.crew) {
        const o = m.p.obj, tx = me.x - Math.sin(h) * 0.8 + Math.cos(h) * 1.4 * m.c.side, tz = me.z - Math.cos(h) * 0.8 - Math.sin(h) * 1.4 * m.c.side;
        const dx = tx - o.position.x, dz = tz - o.position.z, d = Math.hypot(dx, dz);
        const walk = d > 0.35 && !busy;
        if (walk) { const sp = Math.min(d, (d > 4 ? 5.5 : 3.2) * dt); o.position.x += dx / d * sp; o.position.z += dz / d * sp; m.p.face(tx, tz, dt, 8); }
        else m.p.face(me.x, me.z, dt, 4);
        if (d > 25) { o.position.x = tx; o.position.z = tz; }
        if (!walk && (m.act -= dt) <= 0) { m.act = 3 + Math.random() * 4; try { m.p.act(busy ? "nod" : "look"); } catch (e) { /* */ } }
        try { m.p.update(dt, { walk: walk ? 1 : 0 }); } catch (e) { /* */ }
    }
});
on("title", dropCrew);
on("town:leave", dropCrew);
// ── 🪝 THE FAMILY FOR OTHER FEATURES (ctx.careers.family — ci/robbery, ci/corporate; ARCHITECTURE › Careers › The family
//    for other features). Small, guarded, read-mostly: nothing here moves her coins (the caller takes / pays its own), never
//    another player. Off (the switch, Dina's mode, abroad) → every call answers null / false / 0. ──
export const TURF = { town: "midwood", r: 220, cut: 0.15, fenceBack: 0.7, fenceMember: 0.8, heatFreelance: 3, repeatHeat: 6, boss: "Don Zalman", block: "Shpilkis Appetizing's block" };
const famOn = () => { try { return live("mafia"); } catch (e) { return false; } };
const talked = () => { try { return (S().n.famTalked | 0) > 0; } catch (e) { return false; } };
const dayKey = () => R.dayKeyOf(now());
export const FAMILY = {
    /** She's in the family (fewer freelancer troubles). */
    member: () => famOn() && has("mafia"),
    /** Her rank in it (0 = not in). */
    rank: () => (famOn() ? rank("mafia") : 0),
    /** She talked in court: the family doesn't know her (no fence, no offers, tribute as a stranger). */
    talked,
    /** Is (x, z) in `town` on the family's block (around the herring shop)? → { boss, block, cut } (cut = the tribute share a
     *  freelancer owes; 0 for a member) | null. */
    turf(town, x, z) {
        if (!famOn() || town !== TURF.town) return null;
        // (🕴️ stage 6 — blocks.js: a FARFEL block is the rival crew's, whoever she is; a block the family won is the family's)
        const bl = blockAt(town, x, z);
        if (bl && bl.own === "far") return { boss: "Shmerel Farfel", block: bl.name, cut: TURF.cut, crew: "far" };
        if (bl && bl.own === "shp") return { boss: TURF.boss, block: bl.name, cut: FAMILY.member() ? 0 : TURF.cut, crew: "shp" };
        const f = mafiaDebug.MF && mafiaDebug.MF.front;
        if (!f || Math.hypot(x - f.x, z - f.z) > TURF.r) return null;
        return { boss: TURF.boss, block: TURF.block, cut: FAMILY.member() ? 0 : TURF.cut };
    },
    /** The tribute on a take of n there (the caller takes it from her own purse) → { owe, line } | null. */
    tribute(n, town, x, z) {
        const t = FAMILY.turf(town, x, z);
        if (!t || !t.cut || !(n > 0)) return null;
        return { owe: Math.round(n * t.cut), line: "A man in a tracksuit falls into step beside her. \"The Don's block. The Don's share.\" He holds out a herring tin." };
    },
    /** The family's fence: cleans n hot coins → { back, line } | null (the caller took n; it pays `back`). Not for a talker. */
    fence(n) {
        if (!famOn() || talked() || !(n > 0)) return null;
        const k = FAMILY.member() ? TURF.fenceMember : TURF.fenceBack;
        return { back: Math.floor(n * k), line: FAMILY.member() ? "Aunt Frumie counts it twice. \"Family rate.\" She keeps a little for the knitting fund." : "Behind the herring counter, the Don counts slowly. \"Seventy cents on the dollar. Take it or take a herring.\"" };
    },
    /** The Capo's offer for a robbery today (one a real day, a member only) → { kind: "tip" | "crew" | "driver", line, cut } | null.
     *  Taking it is the caller's: FAMILY.took(kind) marks the day. */
    offer() {
        if (!FAMILY.member() || talked()) return null;
        // (ci/limits — was: one a real day, then nothing. The Capo always has something; a second job the same day is hotter:
        //  the took() adds underworld heat TURF.repeatHeat × the jobs already taken today, and Aunt Frumie SAYS so)
        const s = S(), again = s.tries.famOffer === dayKey() ? Math.max(1, s.n.famOfferN | 0) : 0;
        const r = FAMILY.rank();
        const kinds = ["tip"].concat(r >= 2 ? ["driver"] : [], r >= 3 ? ["crew"] : []);
        const kind = kinds[Math.floor(R.rng(R.dayKeyOf(now()).length * 31 + r)() * kinds.length)];
        const L = { tip: "Aunt Frumie, on the phone: \"The jeweler on Avenue J leaves the back door open on Thursdays. You didn't hear it from me. The Don takes a fifth.\"",
            driver: "\"Nephew Mottel drives. He waits round the corner with the engine on. He also brings sandwiches.\"",
            crew: "\"Take Big Moishe and Little Moishe. They don't talk. Little Moishe doesn't even whistle.\"" };
        const line = again ? `Aunt Frumie: "AGAIN today? The precinct's already asking about this morning. Fine — but it's hot out there, bubbele. Very hot." ` + L[kind] : L[kind];
        return { kind, line, cut: kind === "tip" ? 0.2 : 0.1, again, heat: again * TURF.repeatHeat };
    },
    took(kind) {
        if (!FAMILY.member()) return false;
        const s = S(), again = s.tries.famOffer === dayKey() ? Math.max(1, s.n.famOfferN | 0) : 0;
        s.tries.famOffer = dayKey(); s.n.famOfferN = again + 1; saveSoon();
        if (again) try { if (ctx.underworld && ctx.underworld.addHeat) ctx.underworld.addHeat(again * TURF.repeatHeat, "family"); } catch (e) { /* */ }
        K.log.push({ ev: "famOffer", kind, at: now(), again }); return true;
    },
    /** A freelancer hit the family's block: the family noticed → { line, heat } | null (the caller shows the line; the heat is
     *  added to underworld's here). */
    noticed(town, x, z) {
        const t = FAMILY.turf(town, x, z);
        if (!t || !t.cut) return null;
        const s = S(); s.n.famNoticed = (s.n.famNoticed | 0) + 1; saveSoon();
        try { if (ctx.underworld && ctx.underworld.addHeat) ctx.underworld.addHeat(TURF.heatFreelance, "family"); } catch (e) { /* */ }
        return { line: (s.n.famNoticed | 0) >= 3 ? "📱 Aunt Frumie: \"Three times on our block. The Don would like a word. And a share.\"" : "📱 Aunt Frumie: \"Somebody's working our block. The Don noticed.\"", heat: TURF.heatFreelance };
    },
    /** For a company's "partner" (ci/corporate): who they are, and whether she's one of them. */
    partner: () => (famOn() ? { name: "Shpilkis Appetizing", boss: "Don Zalman", consigliere: "Aunt Frumie", nephews: ["Benny", "Mottel"], charge: "RACKETEERING (CARTOON)", member: FAMILY.member(), talked: talked() } : null),
};
// (their events, read here: a robbery on the block by a non-member is noticed even if the caller didn't ask; a member's
//  crooked partner deal for the family earns a little standing)
on("rob:job", e => { try { if (e && e.town && e.x != null && !FAMILY.member() && !e.noticed) FAMILY.noticed(e.town, e.x, e.z); } catch (er) { /* */ } });
on("corp:work", e => { try { if (e && e.id === "sh_partner" && e.q === "crooked" && FAMILY.member()) addSp("mafia", 2); } catch (er) { /* */ } });
export const familyDebug = { FAM, TALK, GAME, hand, payout, game, dropCrew, crewWanted, hookCourt, FAMILY, TURF };
