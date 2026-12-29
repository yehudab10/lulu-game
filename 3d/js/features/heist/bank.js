// features/heist — 🏦 THE BANK in each town. The building itself is TOWN DATA (Lakewood's / Midwood's
// `uses.bank`, model heist_bank, its sign in the town's atlas — see features/town/towns/*.js); this file
// is what you do there:
//   • on foot in a town, ✋ ENTER THE BANK at its door (ctx.foot.addSpot) → the interiors engine
//     (defineInterior "bank": the teller line, the napping guard, the vault door, the lollipop jar)
//   • inside: talk to the teller / the line / the guard (asleep), a free lollipop, the founder's portrait,
//     and 🔍 CASE THE VAULT → the (optional) plan for a cartoon heist (job.js)
// The town lets the interior state play in it (ctx.town.allowState("interior")) — only for the bank (and
// features/homes' houses): any other interior in a town still sends her back to the highway, as before.
import * as THREE from "three";
import { readBoth } from "../../core/twoway.js";
import { ctx, on, setState } from "../../core/ctx.js";
import { Kit } from "../decor/props.js";
import { defineInterior, sliced, pool, pick } from "../interiors/engine.js";
import { dressBank } from "./bank-set.js";
import { BANK, JOB, TELLER, TELLER_BK, GUARD, LINE, FOUNDER, LOLLY, CHASE } from "./data.js";
import { setPlan, soloBlocked, bankHeat, J, goIn, roomTick, steppedOut, nightIn } from "./job.js";
import { W } from "./playdata.js";
import { tick as playTick, lookAt, known, on as playing } from "./play.js";
import * as kit from "../shops/kit.js";
import { prop, inTown, stat, inParty, partyFree } from "./common.js";
import { vaultLabel, vaultAct, roleLabel, roleAct } from "./crew.js";

const PARTY_VAULT = ["With the whole gang watching? Too many witnesses. 👀", "Not today. Bubbe would hear about it by lunch.", "Nice vault. Very… vaulty. Moving on. 😇"];

const tellerLine = { lakewood: pool(TELLER), midwood: pool(TELLER_BK) };
const guardLine = pool(GUARD), lineLine = pool(LINE), founderLine = pool(FOUNDER), lollyLine = pool(LOLLY);
const TELLER_S = { emoji: "🏦", color: "#00897B" }, GUARD_S = { emoji: "😴", color: "#1F3A5F" }, LINE_S = { emoji: "🧍", color: "#6D4C41" };
const townId = () => (ctx.town && ctx.town.active && ctx.town.id) || "lakewood";

const def = defineInterior({
    id: "bank", name: "the bank", short: "the bank", emoji: "🏦",
    title: "🏦 THE BANK", tagline: "",
    model: "heistBankInt", models: ["heistTeller", "heistGuard", "npcWoman", "npcMan", "heistProps"],
    music: "../story-relax.mp3",
    light: "indoor", sky: "#d9cbb0",
    bounds: { x0: -7.6, x1: 7.6, z0: -4.5, z1: 4.6 },
    cam: { dist: 7.6, height: 5.0 },

    build: sliced(function* (rt) {
        const set = rt.set, d = rt.data, town = townId(); d.night = !!def.night; def.night = false;
        set.hemi.color.set("#fff4e0"); set.hemi.intensity = 1.3;
        set.sun.color.set("#fff1d6"); set.sun.intensity = 1.1;
        rt.pointLight("tube0", "#fff3dd", 6, 11);
        rt.pointLight("tube1", "#fff3dd", 6, 11, 1.6, true);
        d.alarm = rt.pointLight("alarm", "#ff1744", 0, 10);
        d.vault = rt.node("VaultDoor");
        d.wheel = rt.node("VaultWheel");
        d.zzT = 1.5;
        if (d.vault && d.wheel) d.vault.attach(d.wheel);       // (the wheel goes with the door)
        // 🏛️ set-dressed (ci/roomdress): the name in gold, panels, an island, the loan desk, rates, pendants — bank-set.js
        try { yield* dressBank(rt); } catch (e) { console.error("[bank] dress", e); }

        // (the teller's window is GLASS: the model's pane is a solid board. Nobody at the counter saw her, and a chat was filmed down its brass rail)
        rt.root.traverse(o => { if (!o.isMesh || !o.material || o.material.name !== "GlassBank") return; const m = o.material = rt.own(o.material.clone()); m.transparent = true; m.opacity = 0.22; m.depthWrite = false; o.castShadow = false; });
        try { furniture(rt); } catch (e) { console.error("[bank] furniture", e); }
        // ── people ──
        rt.person("teller", "heistTeller", "teller", { name: "The Teller", collide: false });
        rt.person("guard", "heistGuard", "guard", { name: "The Guard", pose: { sit: true, sleep: true }, y: 0.12, faceLulu: false, collide: false,
            post(p, dt, t) { if (p.limbs.Body) p.limbs.Body.rotateX(0.18 + Math.sin(t * 1.3) * 0.04); } });
        const tint = ["#E57373", "#64B5F6", "#FFB74D", "#81C784", "#BA68C8"];
        rt.person("line0", "npcWoman", "line0", { colors: { Top: pick(tint) }, faceLulu: false, name: "A woman in line" });
        rt.person("line1", "npcMan", "line1", { colors: { Top: pick(tint) }, faceLulu: false, name: "A man in line" });
        rt.person("line2", "npcWoman", "line2", { colors: { Top: pick(tint), Hair: "#9E9E9E" }, faceLulu: false, name: "A bubbe in line" });
        // (the line faces the teller's window, whatever the exported spot's rotation says)
        const win = rt.spot("window") || rt.spot("teller");
        if (win) for (const id of ["line0", "line1", "line2"]) rt.byId[id].p.face(win.x, win.z - 2, 1, 100);

        // ── hotspots ──
        rt.hot({ id: "teller", spot: "window", who: "teller", r: 1.5, label: "💬 Talk to the teller",
            action: rt => rt.say("The Teller", (tellerLine[town] || tellerLine.lakewood)(), Object.assign({ person: rt.byId.teller }, TELLER_S)) });
        rt.hot({ id: "line", spot: "line0", who: "line0", r: 1.5, track: true, label: "🧍 Chat with the line",
            action: rt => { const w = pick(["line0", "line1", "line2"]); return rt.say(rt.byId[w].name, lineLine(), Object.assign({ person: rt.byId[w] }, LINE_S)); } });
        rt.hot({ id: "guard", spot: "guardTalk", who: "guard", r: 1.5, label: "😴 Listen to the guard (asleep)",
            action: async rt => { if (!inParty() && inTown()) return look(rt, "guard"); await rt.say("The Guard", guardLine(), Object.assign({ person: rt.byId.guard }, GUARD_S)); } });
        rt.hot({ id: "lolly", spot: "lolly", r: 1.3, label: "🍭 Take a free lollipop", action: async rt => {
            const first = !rt.used.lolly;
            rt.used.lolly = true;
            rt.luluHold(prop("Lollipop"), { y: -0.47, z: 0.06, rx: -2.2 });
            stat("heistLollipops", 1);
            await rt.say("Lulu", first ? lollyLine() : LOLLY[2], { emoji: "🍭", color: "#E91E63" });
        } });
        const ff = rt.fx("founder");
        if (ff) rt.hot({ id: "founder", x: ff.x + 1.1, z: ff.z, r: 1.4, label: "🖼️ Look at the founder's portrait", action: rt => (!inParty() && inTown() ? look(rt, "founder") : rt.say("Lulu", founderLine(), { emoji: "🖼️" })) });
        rt.hot({ id: "bkCam", x: 6.95, z: -3.35, r: 1.1, label: W.lab.camera, enabled: () => !inParty() && inTown(), action: rt => look(rt, "camera") });
        rt.hot({ id: "bkBack", x: 7.15, z: 3.25, r: 1.2, label: W.lab.back, enabled: () => !inParty() && inTown(), action: rt => look(rt, "back") });
        rt.hot({ id: "vault", spot: "vault", r: 1.6, label: () => inParty() ? vaultLabel() : "🔍 Take a good look at the vault", action: caseVault });
        // the crew job's roles (with friends — crew.js): the talker at the window, the lookout by the guard
        rt.hot({ id: "crewTalk", spot: "window", r: 1.7, label: () => roleLabel("talker"), enabled: () => !!roleLabel("talker"), action: rt => roleAct(rt, "talker") });
        rt.hot({ id: "crewLook", spot: "guardTalk", r: 1.7, label: () => roleLabel("lookout"), enabled: () => !!roleLabel("lookout"), action: rt => roleAct(rt, "lookout") });
    }),

    tick(rt, dt) {
        const d = rt.data;
        roomTick(rt); playTick(rt, dt); if (d.after) d.after(dt); if (d.balloon && !playing(rt)) d.balloon.rotation.z = Math.sin(rt.t * 1.1) * 0.05;
        // (🌍 a shared room: the guard snores on the world clock, the same snore on every screen — rt.moment)
        if (rt.byId.guard && !playing(rt) && rt.byId.guard.pose.sit) rt.moment("zz", 3.2, 3.2, dt, () => rt.bubble(pick(["Zzz…", "zzZ…", "*snore*"]), rt.byId.guard.p.obj, 2.0, { color: "#1F3A5F" }));
        if (d.alarmT > 0) {
            d.alarmT -= dt;
            if (d.alarm) d.alarm.intensity = Math.sin(ctx.time * 18) > 0 ? 9 : 0;
        } else if (d.alarm && !playing(rt)) d.alarm.intensity = 0;
        const to = d.doorTo != null ? d.doorTo : d.open != null ? (d.open ? -1.2 : 0) : null;
        if (to != null && d.vault) d.vault.rotation.y += (to - d.vault.rotation.y) * Math.min(1, dt * (d.doorTo != null ? 8 : 2));
    },
});

/** What the played job needs in the room, there on every visit: the guard's chair has wheels, a mop + bucket, a clipboard, a balloon at the
 *  mortgage desk, the back door (play.js uses them). */
function furniture(rt) {
    const d = rt.data, S = rt.spots.guard || { x: 1.6, z: -2.85 }, add = (K, n) => { const m = K.build(n); m.traverse(o => { if (o.isMesh) rt.own(o.geometry); }); rt.add(m); return m; };
    // (the set's own chair is one mesh of its own color; its four legs, part of the vault's steel, fold away under the floor)
    rt.root.traverse(o => {
        if (!o.isMesh || !o.material) return;
        if (o.material.name === "BankChair") o.visible = false;
        else if (o.material.name === "VaultDark" && o.parent && /_static$/.test(o.parent.name || "")) { const g = rt.own(o.geometry.clone()), P = g.attributes.position; for (let i = 0; i < P.count; i++) if (P.getX(i) > 1.2 && P.getX(i) < 2 && P.getY(i) < 0.5 && P.getZ(i) > -3.3) P.setXYZ(i, 1.6, -0.2, -2.9); o.geometry = g; }
    });
    { const K = new Kit(); K.box(0.6, 0.09, 0.55, "#1F3A5F", 0, 0.48, 0); K.box(0.6, 0.72, 0.08, "#27497A", 0, 0.88, -0.27); K.box(0.05, 0.05, 0.42, "#37474F", -0.32, 0.68, -0.05); K.box(0.05, 0.05, 0.42, "#37474F", 0.32, 0.68, -0.05); K.cyl(0.04, 0.04, 0.3, "#546E7A", 0, 0.3, 0);
      for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; K.box(0.3, 0.035, 0.05, "#546E7A", Math.cos(a) * 0.15, 0.13, Math.sin(a) * 0.15, { ry: -a }); K.ball(0.045, "#212121", Math.cos(a) * 0.29, 0.05, Math.sin(a) * 0.29); }
      d.chair = add(K, "GuardChair"); d.chair.position.set(S.x, 0, S.z - 0.02); }
    { const K = new Kit(); K.cyl(0.2, 0.15, 0.3, "#F2B441", 7.2, 0.16, 1.15); K.cyl(0.17, 0.17, 0.02, "#7FC4D8", 7.2, 0.29, 1.15); K.box(0.34, 0.5, 0.03, "#F6F1E4", 7.9, 1.35, 1.35, { ry: Math.PI / 2 }); K.box(0.06, 0.06, 0.1, "#C9A646", 7.88, 1.63, 1.35); add(K, "MopCorner"); }
    { const m = d.mop = rt.prop("Mop"); m.position.set(7.35, 0.75, 1.4); m.rotation.set(0.1, 0, 0.14); rt.add(m); }
    { const m = d.clip = rt.prop("Clipboard"); m.position.set(7.9, 1.42, -2.25); m.rotation.set(0, -Math.PI / 2, 0.05); rt.add(m); }      // (on a nail in the wall: a desk fades out of the lens's way, and it would hang in the air)
    { const K = new Kit(); K.ball(0.27, "#FF5C93", 0, 1.02, 0, { sy: 1.18 }, 16); K.cone(0.05, 0.07, "#E0407A", 0, 0.68, 0); K.box(0.008, 0.68, 0.008, "#FFF8EE", 0, 0.32, 0); d.balloon = add(K, "Balloon"); d.balloon.position.set(5.4, 0.8, 0.9); }
    // each bank's own thing at the end of the teller's counter: Lakewood's drive-thru tube, Midwood's bagels
    if (townId() === "lakewood") {
        const K = new Kit(), x = -0.62, z = -2.95; K.cyl(0.19, 0.22, 0.5, "#37474F", x, 1.42, z); K.cyl(0.21, 0.21, 0.05, "#C9A646", x, 1.69, z); K.cyl(0.16, 0.16, 2.75, "#BFE6F7", x, 3.05, z, { m: "glass" }); for (const y of [2.3, 3.1, 3.9]) K.cyl(0.185, 0.185, 0.05, "#C9A646", x, y, z); K.box(0.2, 0.05, 0.03, "#FF5252", x, 1.45, z + 0.215); add(K, "Tube"); d.tube = { x, z };
        const sg = board(rt, ["DRIVE-THRU", "LANES 1 – 9"], 0.62, 0.24); sg.position.set(x, 2.02, z + 0.2); rt.add(sg);
    } else {
        const K = new Kit(), x = -0.5, z = -2.3, R = (k, cx, y, cz, c) => k.torus(0.085, 0.045, c, cx, y, cz, { rx: Math.PI / 2 }); K.box(0.44, 0.03, 0.4, "#ECEFF1", x, 1.235, z); [[-0.12, 0], [0.02, 0], [0.13, 0], [-0.06, 0.05], [0.08, 0.05]].forEach(([dx, h], i) => R(K, x + dx, 1.285 + (i > 2 ? 0.08 : 0), z + (i % 2 ? 0.07 : -0.05), ["#C98A4B", "#B87333", "#D9A066"][i % 3])); add(K, "Bagels");
        const B = new Kit(); R(B, 0, 0, 0, "#C98A4B"); const m = B.build("Bagel"); m.traverse(o => { if (o.isMesh) rt.own(o.geometry); o.userData = {}; }); d.bagels = m;
        const sg = board(rt, ["BAGELS", "with every deposit"], 0.56, 0.2); sg.position.set(x, 1.62, z - 0.12); rt.add(sg);
    }
    { const K = new Kit(), x = 7.93; K.box(0.06, 2.24, 1.14, "#C7B892", x, 1.12, 3.4); K.box(0.07, 2.1, 0.98, "#5D4037", x - 0.01, 1.05, 3.4); K.box(0.05, 0.1, 0.7, "#C62828", x - 0.06, 1.02, 3.4); K.box(0.06, 0.28, 0.8, "#1B5E20", x - 0.02, 2.46, 3.4); add(K, "BackDoor");
      const c = document.createElement("canvas"); c.width = 256; c.height = 300; const g = c.getContext("2d"); g.fillStyle = "#1B5E20"; g.fillRect(0, 0, 256, 90); g.fillStyle = "#E8F5E9"; g.font = "800 58px Fredoka, Arial"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("EXIT", 128, 48);
      g.fillStyle = "#FFF8E1"; g.fillRect(0, 100, 256, 200); g.fillStyle = "#B71C1C"; g.font = "800 30px Fredoka, Arial"; g.fillText("EMERGENCY", 128, 128); g.fillText("ALARM WILL", 128, 164); g.fillText("SOUND", 128, 200); g.fillStyle = "#1A237E"; g.font = "italic 600 23px Georgia, serif"; g.save(); g.translate(128, 250); g.rotate(-0.07); g.fillText("it won't. battery", 0, -10); g.fillText("died 2011. – Gary", 0, 16); g.restore();
      const t = rt.own(new THREE.CanvasTexture(c)); t.colorSpace = THREE.SRGBColorSpace; const mat = rt.own(new THREE.MeshStandardMaterial({ map: t, roughness: 0.7 }));
      const pl = (w, h, y, u) => { const G = rt.own(new THREE.PlaneGeometry(w, h)), U = G.attributes.uv; for (let i = 0; i < U.count; i++) U.setY(i, u[0] + U.getY(i) * (u[1] - u[0])); const m = new THREE.Mesh(G, mat); m.rotation.y = -Math.PI / 2; m.position.set(x - 0.056, y, 3.4); rt.add(m); }; pl(0.74, 0.26, 2.46, [0.7, 1]); pl(0.44, 0.35, 1.52, [0, 0.667]); }
}
/** A little painted board: a big line and a small one. */
function board(rt, [a, b], w, h) {
    const c = document.createElement("canvas"); c.width = 384; c.height = Math.round(384 * h / w); const g = c.getContext("2d"), H = c.height; g.fillStyle = "#1F4D3A"; g.fillRect(0, 0, 384, H); g.strokeStyle = "#C9A646"; g.lineWidth = 8; g.strokeRect(5, 5, 374, H - 10); g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = "#F4E3A1"; g.font = "800 56px Fredoka, Arial"; g.fillText(a, 192, H * 0.38); g.fillStyle = "#CDE3D6"; g.font = "700 32px Fredoka, Arial"; g.fillText(b, 192, H * 0.74);
    const t = rt.own(new THREE.CanvasTexture(c)); t.colorSpace = THREE.SRGBColorSpace; return new THREE.Mesh(rt.own(new THREE.PlaneGeometry(w, h)), readBoth(rt.own(new THREE.MeshStandardMaterial({ map: t, roughness: 0.7, side: THREE.DoubleSide }))));
}
/** 👀 A look around on an ordinary visit: one thing learned, said in one line how much she has. */
async function look(rt, what) { await lookAt(rt, what, townId()); if (!rt.disposed && ["founder", "guard"].includes(what)) rt.bubble(W.known(known(townId())), rt.lulu.obj, 2.6); }
/** 🔍 Case the vault, and: now, later, or never. (With friends: the CREW job, crew.js; a party game on: just a vault.) */
async function caseVault(rt) {
    if (inParty()) { if (partyFree()) return vaultAct(rt); await rt.say("Lulu", pick(PARTY_VAULT), { emoji: "👀" }); return; }
    const L = { emoji: "🕵️‍♀️", color: "#E91E63" }, me = l => rt.say("Lulu", l, L);
    await lookAt(rt, "vault", townId()); if (rt.disposed || !inTown()) return;
    const why = soloBlocked(); if (why) { await me(why); return; }
    await me(W.known(known(townId())) + " " + pick(bankHeat() >= CHASE.hotAt ? JOB.hot : JOB.calm)); if (rt.disposed) return;
    const i = await rt.choose("Lulu", W.ask, [W.now, W.later, W.nah], L); if (rt.disposed || i < 0) return;
    if (i === 0) { setTimeout(() => { if (!rt.disposed) goIn(rt); }, 0); return; }
    if (i === 2) { await rt.say("Lulu", pick(JOB.nahLine), { emoji: "😇" }); return; }
    const w = await rt.choose("Lulu", W.wheel, [W.me, W.shmulik], L); if (rt.disposed || w < 0) return;
    if (!setPlan(townId(), "classic", "inside", { shmulik: w === 1 })) return; rt.nightAsk = true;          // (she's in the room already: it starts the next time she walks in)
    await me(w === 1 ? W.shmulikSay : W.laterSay);
}

// ── the door (on foot, in a town) ───────────────────────────────────────
function door() {
    // (with friends: open in 🌍 Free Roam — the lobby is a room friends share, features/together)
    const party = !!(ctx.party && ctx.party.active), roam = party && !!(ctx.openworld && ctx.openworld.partyTowns && ctx.openworld.partyTowns());
    if (!inTown() || (party && !roam) || !ctx.interiors || !ctx.interiors.bank) return null;
    if ((ctx.law && ctx.law.chasing) || (ctx.foot && ctx.foot.chasing)) return null;
    if (ctx.heist && (ctx.heist.robbery || ctx.heist.snatcher || ctx.heist.thief)) return null;   // (✋ is the TACKLE right now, not the door)
    if (J.job) return null;          // (she has just robbed it)
    const sp = ctx.town.spot("bank");
    // (walking up to it: the inside starts loading now)
    if (sp && ctx.foot && ctx.foot.pos && ctx.interiors.bank.warm && Math.hypot(sp.x - ctx.foot.pos.x, sp.z - ctx.foot.pos.z) < 22) ctx.interiors.bank.warm();
    return sp || null;      // (with its axes: the ✋ reaches across the doorway — ci/doors)
}
export function enterBank({ night = false } = {}) {
    const sp = inTown() && ctx.town.spot("bank");
    if (!sp || !ctx.interiors || !ctx.interiors.bank) return false;
    if (!night && kit.shutSay("bank")) return false;       // (Shabbos / Yom Tov; round the back at night is its own business)
    const n = ctx.world.road.nearest(sp.x, sp.z, ctx.car.s, {});
    const dr = { id: "bank", s: n.s, d: n.d, side: Math.sign(n.d) || 1 };
    const b = BANK[townId()] || BANK.lakewood;
    def.name = b.name; def.short = "the bank"; def.emoji = b.emoji;
    def.title = `${b.emoji} ${b.name.toUpperCase()}`; def.tagline = b.tagline;
    ctx.interiors.bank.name = b.name; ctx.interiors.bank.emoji = b.emoji;
    stat("heistBankVisits", 1);
    const exit = () => { if (ctx.foot && ctx.foot.active !== undefined) setState("footRun", { resume: "interior", door: dr }); steppedOut(); };
    def.night = !!night;
    return ctx.interiors.bank.enter({ exit, door: "bank", from: "foot" });
}
on("boot", () => {
    if (ctx.town && ctx.town.allowState) ctx.town.allowState("interior");
    if (ctx.foot && ctx.foot.addSpot) ctx.foot.addSpot({ pos: door, r: 2.6, door: true, walkIn: { id: "bank" }, label: () => (nightIn() ? "🌙 ROUND THE BACK" : kit.open("bank") ? `🏦 ENTER ${((BANK[townId()] || BANK.lakewood).name).toUpperCase()}` : `🏦 ${((BANK[townId()] || BANK.lakewood).name).toUpperCase()} — ${kit.closedLine("bank")}`), short: "BANK", act: () => enterBank({ night: nightIn() }) });
});
// only the town's own buildings play inside a town — the bank and a house (features/homes' "home": its families
// live on these streets) — and, since ci/doors, ANY room she walks into from the street (below); a room that opens while
// she is not on foot here and is not on this list still sends her back to the highway (the old way)
const TOWN_INTERIORS = new Set(["richOffice", "richIsland", "richStudio", "yachtSaloon", "galaHall", "galaCarParty", "coneyQ", "manhattanQ", "subwayCar", "subwayHall", "subwayPlatform", "subwayTrack", "subwayOld", "bank", "home", "police", "hospital", "courthouse", "shopsPizza", "shopsBakery", "shul", "yeshiva", "realty", "realestateHouse", "apartHouse", "cityhall", "luluHome", "clothesShop", "storefront", "playershop", "lanes", "arcade", "ilLobby", "ilRoom", "ilHostel", "ilCouch", "semMain", "semDorm", "marketStore", "phonestore", "petstore", "dmv", "purposeSimcha", "kollege", "corpOffice"]);   // (+ features/clothes' clothing shops; features/places' precinct, hospital, courthouse lobby; features/shops' walk-in shops; features/shul; features/realestate's office + houses; features/cityhall; Lulu's own house on her Midwood street — features/decor, roadmap 14; features/storefronts' one-joke shops; features/ilhotel's hotel, hostel + couch abroad; features/sem's main building + dorm; features/dmv's office on Avenue K)
// ci/doors (the owner, 2026-12-21: "Exiting the wall street building teleported to the highway"): a room she WALKED into
// from this town's street (or reached from another room) is IN the town — whatever its id. The list above only still
// matters for a room that opens while she isn't on foot here (driving, a cutscene); a new walk-in room needs no entry
// on it. (Leaving "quietly" from a stand-alone town — Manhattan — put her past its exit on the highway.)
on("state", ({ to, data }) => {
    if (to !== "interior" || !inTown() || (data && TOWN_INTERIORS.has(data.id)) || !ctx.town.leave) return;
    if (ctx.foot && ctx.foot.active) return;       // (whatever stood between two rooms: down Tunkel's stairs, through to the pet show, the town was gone when she came out)
    // (…and a room somebody DROVE her to that puts her back where she was — `from: "car"`, features/highlife's town car: at
    //  her wheel in Midwood / Manhattan the town packed itself away under her car and she came out on the highway)
    if (data && data.from === "car") return;
    ctx.town.leave("quiet");
});
export { def as bankDef };
