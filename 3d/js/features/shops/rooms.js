// features/shops/rooms.js — 🍕 WALK-IN SHOPS: the town's pizza shop (Lakewood: PIZZA SHMIZZA · Midwood: SLICE OF SINAI)
// and Midwood's bakery (the CHALLAH-DAY INN) are real rooms now — ✋ at the door (warmed as she walks up: a soft cut)
// → the interiors engine: a counter with the oven / the display case, a menu board, a few tables, townsfolk in a line
// and at a table, the guy behind the counter. ci/shops3: the MENU stands ON the counter — every good with its price tag
// (goods.js), each its own ✋ → the one buy card on it (kit.js: the day's special, the weekly rare one, the punch card,
// the hours): a slice / a rugelach heals ONE heart, once a run across every shop (`G.shopsSnack`); garlic knots / babka /
// coffee give a ✨ boost (ctx.perks). The server looks up when she comes in (the bell), follows her, reacts to a buy and
// says something when she walks out — with something or with nothing.
// The rooms are SHARED with friends in a party (features/together/rooms.js SHARED: one per town) — purchases personal.
// Built from boxes (no Blender set): the engine's model is `shops_roomkit` (two empties: the door + where she starts).
import * as THREE from "three";
import { ctx, on, emit, setState } from "../../core/ctx.js";
import { models } from "../../models.js";
import * as H from "../../hud.js";
import { defineInterior, sliced, pool, pick } from "../interiors/engine.js";
import { canvasPlane, drawLines, sfx } from "../interiors/fx.js";
import { ROOMS, STOCK } from "./data.js";
import { wallet } from "../../core/save.js";
import * as kit from "./kit.js";
import { shelf, serve } from "./goods.js";
import { openCard, cardTick, cardOpen, closeCard, cardSay, repaint } from "./card.js";
import * as LF from "./lift.js";
import { dressShopRoom } from "./rooms-set.js";

// ── the "set": two empties (the room is built in build()) ───────────────
const DOOR = { x: 3.2, z: 3.0 };
function roomKit() {
    const g = new THREE.Group();
    g.name = "ShopsRoomKit";
    const d = new THREE.Object3D(); d.name = "Spot_door"; d.position.set(DOOR.x, 0, DOOR.z); d.rotation.y = Math.PI; g.add(d);
    const l = new THREE.Object3D(); l.name = "Spot_lulu"; l.position.set(DOOR.x, 0, DOOR.z - 0.9); l.rotation.y = Math.PI; g.add(l);
    return g;
}
models.shops_roomkit = models.shops_roomkit || roomKit();

const inTown = () => !!(ctx.town && ctx.town.active);
const townId = () => (inTown() && ctx.town.id) || "lakewood";
const W = 10, D = 7.2, WALL = 3.0;

/** The menu card (the one buy card), focused on `focus`: the room's server reacts; a heal snack keeps its old show. */
function openMenu(rt, R, kind, focus) {
    const srv = rt.byId.server, o = srv ? srv.p.obj : rt.lulu.obj;
    const say = (t, sec = 2.6) => { if (!rt.disposed) rt.bubble(t, o, sec); };
    const react = ev => kit.react(srv && srv.p, kind, ev, t => say(t), { poor: R.poor });
    const tiles = kit.goodsTiles(kind, {
        act: (id, why) => { if (why === "full") rt.bubble(pick(R.full), rt.lulu.obj, 2.4); else if (why === "sold") react("sold"); },
        onBuy: r => {
            const gd = r.gd, G = ctx.G || {};
            rt.data.bought = (rt.data.bought | 0) + 1;
            if (rt.data.goods) { rt.data.goods.pop(gd.id); rt.data.goods.refresh(); }
            const healed = gd.def.heal && G.hearts != null;
            H.toast(`${gd.icon} ${gd.name}${r.free ? " — FREE (punch card)" : ""}${gd.def.heal ? (healed ? " · ❤️" : "") : ""}`, "gold", { prio: 3, key: "shopsSnack" });
            rt.burst({ x: rt.lulu.obj.position.x, y: 1.4, z: rt.lulu.obj.position.z }, ["#FFD54F", "#FF7043", "#FFFFFF"], 12, 1.6, 0.05);
            if (r.free) react("free"); else if (gd.def.heal) say(pick(R.served)); else react("buy");
            const given = srv && serve(srv.p, rt.lulu, gd.id, { then: gd.def.heal ? "eat" : "pocket", low: 1.16, step: 0.12 });
            setTimeout(() => { if (!rt.disposed) rt.bubble(pick(R.yum), rt.lulu.obj, 2.4); if (!rt.disposed && !given && rt.lulu.act) rt.lulu.act("eat"); }, 900);
            if (gd.def.heal) { emit("stat", { id: "shopsSnacks", n: 1 }); emit("shops:snack", { place: rt.def.id, healed }); }
        },
        onFail: r => { if (r.why === "poor") react("poor"); else if (r.why === "sold") react("sold"); else if (r.why === "full") rt.bubble(pick(R.full), rt.lulu.obj, 2.4); else if (r.why === "owes") { const t = LF.owesLine(kind); say(t, 3); cardSay(t); } },
    });
    const head = () => {
        const sp = kit.special(kind, STOCK[kind].special), gd = sp && kit.goodOf(sp.id), off = gd && kit.offer(kind, gd);
        return `${kit.punchRow(kind)}${gd ? (off.special ? `<span class="sp-today"> · ⭐ Today: <b>${gd.icon} ${gd.name} −${sp.pct}%</b></span>` : `<span class="sp-today"> · ⭐ today's special (${gd.icon}) is gone</span>`) : ""} · <small>🕐 ${kit.todayLine(kind)}</small>`;
    };
    return rt.runMode({
        orbit: true,       // (a price card, not a mini-game: the lens flew 11 m back and the whole counter was a stamp on a phone)
        start() {
            // (ci/freedom: 🤏 Pocket it + 💸 pay what she owes — lift.js, the room's version: he stands between her and the door)
            const buttons = LF.buttons({ place: kind, start: gd => {
                closeCard(true);
                const slot = rt.data.goods && rt.data.goods.slots ? rt.data.goods.slots.find(x => x.id === gd.id) : null;
                rt.wait(0.15).then(() => { if (!rt.disposed) LF.liftInRoom(rt, { place: kind, gd, keeper: "server", name: R.server.name, slot }); });
            }, say: t => { say(t, 3); cardSay(t); }, refresh: () => { if (rt.data.goods) rt.data.goods.refresh(); repaint(); } });
            openCard({ title: `${R.title}`, tiles, focus: tiles.some(t => t.id === focus) ? focus : tiles[0].id, head, buttons,
                onFocus: id => { if (rt.data.goods) rt.data.goods.focus(id); },
                onPoor: () => react("poor") });
        },
        update(r, dt, P) { return !cardTick(P); },
        stop() { if (cardOpen()) closeCard(true); if (rt.data.goods) rt.data.goods.focus(null); },
    });
}

function* build(rt, kind) {
    const R = ROOMS[kind][townId()] || ROOMS[kind].lakewood || ROOMS[kind].midwood;
    if (ctx.G) ctx.G.hint = null;          // (the street's "find a car to borrow" hint isn't for in here)
    const M = (c, o = {}) => rt.own(new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.85 }, o)));
    const box = (w, h, d, mat, x, y, z) => { const g = rt.own(new THREE.BoxGeometry(w, h, d)); const m = new THREE.Mesh(g, mat); m.position.set(x, y, z); m.receiveShadow = true; rt.add(m); return m; };
    const cyl = (r0, r1, h, mat, x, y, z, seg = 16) => { const g = rt.own(new THREE.CylinderGeometry(r0, r1, h, seg)); const m = new THREE.Mesh(g, mat); m.position.set(x, y, z); rt.add(m); return m; };
    rt.bounds = { x0: -W / 2 + 0.35, x1: W / 2 - 0.35, z0: -D / 2 + 0.4, z1: D / 2 - 0.35 };
    rt.cols.length = 0;
    const col = (id, x0, x1, z0, z1) => rt.cols.push({ id, x0, x1, z0, z1, on: true });

    // floor (checkerboard), walls, the cut-away front with the door
    const tile = canvasPlane(rt.set, 2, 2, (g, w, h) => { const n = 4, s = w / n; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { g.fillStyle = (i + j) % 2 ? R.floor[0] : R.floor[1]; g.fillRect(i * s, j * s, s, s); } }, { px: 256 });
    const ftex = tile.mesh.material.map;
    ftex.wrapS = ftex.wrapT = THREE.RepeatWrapping; ftex.repeat.set(W / 2, D / 2);
    box(W, 0.06, D, M("#ffffff", { map: ftex }), 0, -0.03, 0);
    const wallM = M(R.wall), trim = M(R.trim);
    box(W, WALL, 0.14, wallM, 0, WALL / 2, -D / 2 - 0.07);
    box(0.14, WALL, D, wallM, -W / 2, WALL / 2, 0);
    box(0.14, WALL, D, wallM, W / 2, WALL / 2, 0);
    box(W, 0.35, 0.16, trim, 0, WALL - 0.2, -D / 2 + 0.02);
    box(DOOR.x - 0.7 + W / 2, 0.55, 0.12, trim, (-W / 2 + DOOR.x - 0.7) / 2, 0.27, D / 2);
    box(W / 2 - DOOR.x - 0.7, 0.55, 0.12, trim, (DOOR.x + 0.7 + W / 2) / 2, 0.27, D / 2);
    col("back", -W, W, -D / 2 - 0.5, -D / 2 + 0.1);
    col("f1", -W, DOOR.x - 0.7, D / 2 - 0.12, D / 2 + 1); col("f2", DOOR.x + 0.7, W, D / 2 - 0.12, D / 2 + 1);

    // the counter (+ the oven / the display case) along the back
    const cx = -1.2, cz = -D / 2 + 1.5;
    box(5.6, 1.0, 0.8, M(R.counter), cx, 0.5, cz);
    box(5.8, 0.08, 0.95, M("#ECEFF1", { roughness: 0.4 }), cx, 1.04, cz);
    col("counter", cx - 2.9, cx + 2.9, cz - 0.5, cz + 0.45);
    if (kind === "pizza") {
        // the brick oven (a glowing mouth) + pies on the counter
        cyl(1.05, 1.25, 1.5, M("#B5654F"), -4.0, 0.75, -D / 2 + 0.9, 14);
        const mouth = box(0.8, 0.45, 0.1, M("#FF7043", { emissive: "#FF5722", emissiveIntensity: 1.4 }), -4.0, 0.75, -D / 2 + 2.0);
        rt.data.mouth = mouth;
        col("oven", -5, -2.9, -D / 2, -D / 2 + 2.1);
        // (the menu stands on the counter now — goods.js, below)
    } else {
        // the glass display case of challahs + rugelach
        box(2.1, 0.6, 0.7, M("#BFE3F2", { transparent: true, opacity: 0.45, roughness: 0.1 }), cx + 1.72, 1.38, cz);
        for (let i = 0; i < 4; i++) { const ch = cyl(0.11, 0.11, 0.5, M("#C68B3E"), cx + 0.95 + i * 0.5, 1.2, cz, 8); ch.rotation.z = Math.PI / 2; }
        for (let i = 0; i < 6; i++) box(0.12, 0.08, 0.12, M("#8D5524"), cx - 1.6 + (i % 3) * 0.2, 1.12, cz - 0.15 + Math.floor(i / 3) * 0.25);
        // (the bread rack itself — an open wooden frame, its shelves of loaves — is dressed in rooms-set.js; ci/lookpass3)
        col("racks", -5, -3.1, -D / 2, -D / 2 + 0.8);
    }
    // the menu board on the back wall (+ the "now serving" gag)
    const menu = canvasPlane(rt.set, 3.6, 1.3, (g, w, h) => {
        g.fillStyle = "#1B1B1B"; g.fillRect(0, 0, w, h);
        drawLines(g, R.menu.join("\n"), w / 2, h / 2, Math.round(h / (R.menu.length + 1.2)), "#FFE082", { maxW: w * 0.94 });
    }, { px: 512 });
    rt.add(menu.mesh); menu.mesh.position.set(cx, 2.25, -D / 2 + 0.02);

    // tables + chairs
    // (the tables, stools and chair backs themselves — the pizza shop's wood + block stools, the bakery's bistro sets — are
    //  dressed in rooms-set.js, ONE piece per table: a stool left as its own mesh stayed solid at the lens while its back
    //  faded; ci/lookpass3)
    for (const [x, z] of [[-3.4, 1.2], [-0.8, 1.9], [1.6, 0.9]]) {
        col("t" + x, x - 0.6, x + 0.6, z - 0.6, z + 0.6);
    }

    // people: the server behind the counter, a line, someone eating at a table
    rt.person("server", R.server.key, { x: cx - 0.2, z: cz - 0.75, ry: 0 }, { name: R.server.name, colors: R.server.colors });
    const line = R.line.map((p, i) => rt.person("line" + i, p.key, { x: cx + 1.1 + i * 0.85, z: cz + 1.05 + i * 0.25, ry: Math.PI + 0.2 }, { name: p.name, colors: p.colors, faceLulu: false }));
    rt.person("eater", R.eater.key, { x: -3.4 + 0.85, z: 1.2 + 0.15, ry: -Math.PI / 2 }, { name: R.eater.name, colors: R.eater.colors, pose: { sit: true }, faceLulu: false, collide: false, y: 0.05 });
    const LINE = pool(R.lineLines), EATER = pool(R.eaterLines), SERVER = pool(R.serverLines);
    // 🧺 the menu ON the counter (ci/shops3): every good today with its tag; each its own ✋ → the card on it
    // (one good right in front of the server — the one she faces when she faces him; the rest to his left, at most one to
    //  his right: the bakery's glass case starts there)
    const ids = kit.stockToday(kind), n = ids.length, gap = kind === "pizza" ? 0.62 : 0.5, sx = cx - 0.2, m = Math.max(0, n - 2);
    const gx0 = sx - (m - (n - 1) / 2) * gap;
    const goods = shelf({ ids, place: kind, gap });
    goods.group.position.set(gx0, 1.09, cz + 0.12);
    rt.add(goods.group);
    rt.data.goods = goods; rt.data.bought = 0;
    rt.own({ dispose: () => goods.dispose() });
    // (the hot in front of the server first: the room's "who's behind the counter" checks find that one)
    [m, ...ids.map((_, i) => i).filter(i => i !== m)].forEach(i => {
        const id = ids[i], gd = kit.goodOf(id), x = gx0 + (i - (n - 1) / 2) * gap;
        rt.hot({ id: i === 0 ? "counter" : "good:" + id, x, z: cz + 0.95, who: "server", r: 0.9,
            label: () => { const o = kit.offer(kind, gd); return o.sold ? `${gd.icon} ${gd.name} — sold out` : gd.def && gd.def.heal && ctx.G && ctx.G.shopsSnack ? `${gd.icon} ${gd.name} — you're full` : `${gd.icon} ${gd.name} · ${o.price ? o.price + " 💰" : "FREE"}${o.special ? " ⭐" : ""}`; },
            action: () => openMenu(rt, R, kind, id) });
    });
    // (the bell on the door; the server looks up — a line once the room's title card is down)
    kit.bell();
    rt.timers.push({ once: true, t: 1.1, gate: false, fn: () => { const s = rt.byId.server; if (s && !rt.disposed) kit.react(s.p, kind, "enter", t => rt.bubble(t, s.p.obj, 2.6)); } });
    rt.hot({ id: "line", x: line[0].home.x + 0.3, z: line[0].home.z + 0.8, who: "line0", r: 1.2, label: "💬 Ask the line how long",
        action: () => rt.bubble(LINE(), line[0].p.obj, 3) });
    rt.hot({ id: "eater", x: -3.4 + 0.2, z: 2.3, who: "eater", r: 1.2, label: `💬 Talk to the ${R.eater.name.toLowerCase()}`,
        action: () => rt.bubble(EATER(), rt.byId.eater.p.obj, 3) });
    rt.hot({ id: "wall", x: 4.0, z: -2.4, r: 1.1, label: R.wall2.label, action: () => rt.bubble(pick(R.wall2.lines), rt.lulu.obj, 3) });
    // ✋ the free chairs at the tables (ci/roomuse — features/usables: sit, her pose, friends see her sitting; the eater's is his)
    if (ctx.usables && ctx.usables.attach && kind !== "pizza") {
        // ☕ the bakery's coffee station where the pizza shop has its soda fridge (the cabinet + the urn: rooms-set.js) —
        //    a cup for a coin, poured from the urn's tap (ci/lookpass3: the bakery was the pizza shop repainted)
        const fx = 2.7, fz = -D / 2 + 0.38;
        col("coffee", fx - 0.45, fx + 0.45, -D / 2, fz + 0.32);
        const cup = new THREE.Mesh(rt.own(new THREE.CylinderGeometry(0.045, 0.035, 0.1, 10)), M("#FFFFFF")); cup.visible = false; rt.add(cup);
        ctx.usables.attach(rt, { id: "coffee", kind: "buy", what: "coffee", label: "☕ Pour a cup from the urn · 1 💰", x: fx, z: fz + 1.0, r: 0.7,
            onUse: (r, u, st, remote) => {
                if (remote) return;
                if (!wallet.spend(1)) { r.bubble("*eyes the urn* …no coin for coffee. She inhales deeply instead. Free.", r.lulu.obj, 2.6); return; }
                cup.position.set(fx + 0.1, 1.0, fz + 0.12); cup.visible = true;
                if (ctx.anim && ctx.anim.to) ctx.anim.to(cup, { "position.y": 1.3 }, { dur: 0.5, ease: "out", key: "cup" });
                r.timers.push({ once: true, t: 1.4, gate: false, fn: () => { cup.visible = false; } });
                r.bubble(pick(["*clink* 1 💰 … *glug glug* — coffee from the urn. It's been there since six. It's perfect.", "*clink* 1 💰 … a coffee, milk, two sugars. Bakery coffee hits different.", "*clink* 1 💰 … she blows on it. Twice. Still lava."]), r.lulu.obj, 2.6);
            } });
    }
    if (ctx.usables && ctx.usables.attach) {
        // 🥤 the soda fridge (back wall, right): its glass door swings open on a hinge (the pizza shop; the bakery's coffee ↑)
        const fx = 2.7, fz = -D / 2 + 0.38;
        if (kind === "pizza") {
        // (an OPEN cabinet behind the glass door — a dark back, sides, a top, a lit header: it was one solid white box with the
        //  cans buried inside it; ci/roomdress)
        { const fw = M("#ECEFF1", { roughness: 0.4 });
          box(0.8, 1.8, 0.05, M("#263238"), fx, 0.9, fz - 0.27); box(0.05, 1.8, 0.6, fw, fx - 0.375, 0.9, fz); box(0.05, 1.8, 0.6, fw, fx + 0.375, 0.9, fz);
          box(0.8, 0.22, 0.6, fw, fx, 0.11, fz); box(0.8, 0.24, 0.6, M("#C62828", { emissive: "#C62828", emissiveIntensity: 0.35 }), fx, 1.92, fz);
          for (const y of [0.42, 0.82, 1.22]) box(0.7, 0.02, 0.5, M("#B0BEC5"), fx, y, fz); }
        for (const [y, c] of [[0.55, "#E53935"], [0.95, "#43A047"], [1.35, "#FB8C00"]]) for (let i = 0; i < 4; i++) box(0.12, 0.26, 0.12, M(c), fx - 0.24 + i * 0.16, y, fz + 0.12);
        const hinge = new THREE.Group(); hinge.position.set(fx - 0.38, 0, fz + 0.31); rt.add(hinge);
        const door = new THREE.Mesh(rt.own(new THREE.BoxGeometry(0.76, 1.7, 0.04)), M("#CFE8F2", { transparent: true, opacity: 0.4, roughness: 0.05 }));
        door.position.set(0.38, 0.9, 0); hinge.add(door);
        col("fridge", fx - 0.42, fx + 0.42, -D / 2, fz + 0.34);
        ctx.usables.attach(rt, { id: "fridge", kind: "open", what: "soda fridge", label: s => (s ? "✋ Close the soda fridge" : "🥤 A soda · 1 💰"), obj: hinge, part: hinge, hinge: { axis: "y", angle: -1.7 }, x: fx, z: fz + 1.0, r: 0.7,
            onUse: (r, u, st, remote) => {
                if (remote || !st) return;
                if (!wallet.spend(1)) { r.bubble("*looks in* …no coin for a soda. She closes the door. Slowly. With dignity.", r.lulu.obj, 2.6); return; }
                can.material.color.set(pick(["#E53935", "#43A047", "#FB8C00", "#8E24AA"])); can.position.set(fx, 1.0, fz + 0.45); can.visible = true;
                if (ctx.anim && ctx.anim.to) ctx.anim.to(can, { "position.y": 1.35 }, { dur: 0.4, ease: "out", key: "can" });
                r.timers.push({ once: true, t: 1.3, gate: false, fn: () => { can.visible = false; } });
                r.bubble(pick(["*clink* 1 💰 … *psssht* — a cream soda. In THIS economy.", "*clink* 1 💰 … *psssht* — black cherry. The good one.", "*clink* 1 💰 … *psssht* — the very last Coke, from the very back."]), r.lulu.obj, 2.6);
            } });
        const can = new THREE.Mesh(rt.own(new THREE.CylinderGeometry(0.04, 0.04, 0.12, 10)), M("#E53935")); can.visible = false; rt.add(can);
        }
        // 🍬 the gumball machine against the left wall (a 1-coin treat: the knob turns, a gumball rolls down; by a wall, so the
        //    camera behind her is out in the room — by the front window it sat inside the glass globe)
        const gx = -W / 2 + 0.32, gz = -0.7;
        cyl(0.05, 0.12, 0.75, M("#C62828"), gx, 0.38, gz, 10);
        box(0.3, 0.22, 0.3, M("#C62828"), gx, 0.86, gz);
        cyl(0.17, 0.17, 0.28, M("#E1F5FE", { transparent: true, opacity: 0.45, roughness: 0.05 }), gx, 1.12, gz, 14);
        const knob = cyl(0.05, 0.05, 0.05, M("#B0BEC5", { metalness: 0.7, roughness: 0.3 }), gx + 0.17, 0.86, gz, 8); knob.rotation.z = Math.PI / 2;
        const gum = new THREE.Mesh(rt.own(new THREE.SphereGeometry(0.035, 8, 6)), M("#EC407A")); gum.visible = false; rt.add(gum);
        col("gumball", gx - 0.2, gx + 0.2, gz - 0.2, gz + 0.2);
        ctx.usables.attach(rt, { id: "gumball", kind: "buy", what: "gumball", label: "🍬 A gumball · 1 💰", x: gx + 0.72, z: gz, r: 0.6,
            onUse: (r, u, st, remote) => {
                if (remote) return;
                if (!wallet.spend(1)) { r.bubble("*pats her pockets* …not even one coin. The gumballs judge her.", r.lulu.obj, 2.6); return; }   // (the coin, quietly — her line says so: no toast)
                if (ctx.anim && ctx.anim.to) ctx.anim.to(knob, { "rotation.x": knob.rotation.x + Math.PI }, { dur: 0.45, ease: "inOut", key: "knob" });
                gum.material.color.set(pick(["#EC407A", "#42A5F5", "#FFEE58", "#66BB6A"])); gum.position.set(gx + 0.2, 0.8, gz); gum.visible = true;
                if (ctx.anim && ctx.anim.to) ctx.anim.to(gum, { "position.y": 0.72 }, { dur: 0.3, ease: "out", key: "gum" });
                r.timers.push({ once: true, t: 1.2, gate: false, fn: () => { gum.visible = false; } });
                r.bubble(pick(["*clink* 1 💰 … *chomp* — it tastes like 1987.", "*clink* 1 💰 … a blue one. Her tongue is blue now. Forever.", "*clink* 1 💰 … *chews* — a classic."]), r.lulu.obj, 2.4);
            } });
        const nd = box(0.16, 0.14, 0.1, M("#B0BEC5"), 1.6, 0.86, 0.9);
        ctx.usables.attach(rt, { id: "napkins", kind: "take", what: "napkin", label: "🧻 Take a napkin", obj: nd, x: 1.6, z: 1.75, r: 0.6,
            onUse: (r, u, s, remote) => { if (!remote && u.used === 1) r.bubble(pick(["*pulls one* …it comes out as forty. Of course it does.", "*takes a napkin* …just in case. Pizza is a contact sport."]), r.lulu.obj, 2.6); } });
    }
    if (ctx.usables && ctx.usables.attach) for (const [x, z] of [[-3.4, 1.2], [-0.8, 1.9], [1.6, 0.9]]) for (const sd of [-1, 1]) {
        if (x === -3.4 && sd === 1) continue;
        const cxs = x + sd * 0.85;
        ctx.usables.attach(rt, { id: `chair${x}${sd > 0 ? "R" : "L"}`, kind: "sit", what: "chair", x: x + sd * 1.45, z, r: 0.65, seat: { x: cxs, z, ry: sd > 0 ? -Math.PI / 2 : Math.PI / 2 } });
    }
    // (the wall of fame / the tzedakah box)
    const fame = canvasPlane(rt.set, 1.4, 1.0, (g, w, h) => { g.fillStyle = "#FFF8E1"; g.fillRect(0, 0, w, h); g.strokeStyle = "#6D4C41"; g.lineWidth = 10; g.strokeRect(5, 5, w - 10, h - 10); drawLines(g, R.wall2.sign, w / 2, h / 2, Math.round(h / 5), "#4E342E"); }, { px: 256 });
    rt.add(fame.mesh); fame.mesh.position.set(W / 2 - 0.08, 1.7, -2.4); fame.mesh.rotation.y = -Math.PI / 2;
    // 🏛️ set-dressed (ci/roomdress): wainscot, a mural, pendants, chair backs, shakers — rooms-set.js
    try { yield* dressShopRoom(rt, kind, R); } catch (e) { console.error("[shops] dress", e); }
    rt.every(6, 11, () => { const s = rt.byId.server; if (s && !rt.busy) rt.bubble(SERVER(), s.p.obj, 2.6); });
}
function tick(rt, dt) {
    const m = rt.data.mouth;
    if (m) m.material.emissiveIntensity = 1.2 + Math.sin(rt.t * 7) * 0.25 + Math.sin(rt.t * 13) * 0.15;
    if (rt.data.goods) rt.data.goods.tick(dt);
    // (the server follows her with his head; as she heads for the door: goodbye — or "you came in for NOTHING?")
    const s = rt.byId.server, L = rt.lulu && rt.lulu.obj.position, d = rt.spots.door;
    if (!s || !L) return;
    if (!rt.busy && !rt.mode) kit.watch(s.p, L.x, L.z, dt, 2.5);
    if (d && !rt.data.byeSaid && rt.t > 3 && Math.hypot(L.x - d.x, L.z - d.z) < 1.5) {
        rt.data.byeSaid = true;
        const kind = rt.def.id === "shopsBakery" ? "bakery" : "pizza";
        kit.react(s.p, kind, rt.data.bought ? "bye" : "nothing", t => rt.bubble(t, s.p.obj, 2.4));
    }
}

export const pizzaDef = defineInterior({
    id: "shopsPizza", name: "the pizza shop", short: "the pizza shop", emoji: "🍕", title: "🍕 PIZZA SHMIZZA", model: "shops_roomkit",
    tagline: "the line is the experience", models: ["npcMan", "npcWoman", "npcKid"], light: "indoor",
    cam: { dist: 7.6, height: 5.6, lookY: 0.8, clampX: 2.6 }, walkSpeed: 3.5,
    build: sliced(rt => build(rt, "pizza")), tick,
});
export const bakeryDef = defineInterior({
    id: "shopsBakery", name: "the bakery", short: "the bakery", emoji: "🥖", title: "🥖 CHALLAH-DAY INN", model: "shops_roomkit",
    tagline: "braided fresh since whenever", models: ["npcMan", "npcWoman", "town_mom"], light: "indoor",
    cam: { dist: 7.6, height: 5.6, lookY: 0.8, clampX: 2.6 }, walkSpeed: 3.5,
    build: sliced(rt => build(rt, "bakery")), tick,
});

// ── the doors in town (✋, warmed on the way up: a soft cut) ─────────────
const DOORS = { pizza: { def: pizzaDef, spot: "pizza" }, bakery: { def: bakeryDef, spot: "bakery" } };
const herPos = () => (ctx.foot && ctx.foot.active && ctx.foot.pos) || null;
function canWalkIn() {
    if (!inTown() || ctx.state !== "footRun" || !ctx.interiors) return false;
    const party = !!(ctx.party && ctx.party.active), roam = party && !!(ctx.openworld && ctx.openworld.partyTowns && ctx.openworld.partyTowns());
    if (party && !roam) return false;
    if ((ctx.law && (ctx.law.chasing || ctx.law.fugitive)) || (ctx.foot && ctx.foot.chasing)) return false;
    if (ctx.heist && (ctx.heist.robbery || ctx.heist.snatcher || ctx.heist.thief)) return false;
    return true;
}
const OUT = { at: null, t: 0 };
function doorPos(kind) {
    if (!canWalkIn()) return null;
    const sp = ctx.town.spot(DOORS[kind].spot), p = herPos();
    if (!sp || !p) return null;
    if (kind === "bakery" && !(ROOMS.bakery[ctx.town.id])) return null;
    // (she just walked out: a ✕ still being mashed mustn't send her straight back in)
    if (OUT.at && ctx.time < OUT.t && Math.hypot(p.x - OUT.at.x, p.z - OUT.at.z) < 4) return null;
    const d = Math.hypot(sp.x - p.x, sp.z - p.z);
    if (d < 24) { const I = ctx.interiors[DOORS[kind].def.id]; if (I && I.warm) I.warm(); }
    return d < 30 ? sp : null;      // (with its axes: the ✋ reaches across the shopfront — ci/doors)
}
const CLOSED_LINES = ["Closed. The chairs are on the tables. The chairs look happy.", "Closed! The sign has the hours. I'll be back. Hungry."];
export function enterShop(kind) {
    const D0 = DOORS[kind], sp = inTown() && ctx.town.spot(D0.spot);
    if (!kit.open(kind)) { if (ctx.foot && ctx.foot.say && ctx.foot.obj) ctx.foot.say(ctx.foot.obj, pick(CLOSED_LINES), 2.6); return false; }
    if (!sp || !ctx.interiors[D0.def.id]) return false;
    // (this town's name on the door: the room's title chip + welcome banner)
    const R = ROOMS[kind][townId()];
    if (R) { D0.def.title = R.title; D0.def.name = R.name; ctx.interiors[D0.def.id].name = R.name; }
    const n = ctx.world.road.nearest(sp.x, sp.z, ctx.car.s, {});
    const dr = { id: kind, s: n.s, d: n.d, side: Math.sign(n.d) || 1 };
    emit("stat", { id: "footInteriors", n: 1 });       // (Ima's "pop into a shop on foot")
    emit("shops:open", { place: kind, town: townId() });
    const exit = () => { setState("footRun", { resume: "interior", door: dr }); OUT.at = { x: sp.x, z: sp.z }; OUT.t = ctx.time + 8; };
    return ctx.interiors[D0.def.id].enter({ exit, door: kind, from: "foot" });
}
on("boot", () => {
    if (!ctx.foot || !ctx.foot.addSpot) return;
    ctx.foot.addSpot({ pos: () => doorPos("pizza"), r: 2.4, door: true, walkIn: { id: DOORS.pizza.def.id }, short: "PIZZA", label: () => `🍕 ${kit.open("pizza") ? "GO INTO " : ""}${((ROOMS.pizza[townId()] || ROOMS.pizza.lakewood).name).toUpperCase()}${kit.open("pizza") ? "" : " — " + kit.closedLine("pizza")}`, act: () => enterShop("pizza") });
    ctx.foot.addSpot({ pos: () => doorPos("bakery"), r: 2.4, door: true, walkIn: { id: DOORS.bakery.def.id }, short: "BAKERY", label: () => `🥖 ${kit.open("bakery") ? "GO INTO " : ""}${((ROOMS.bakery[townId()] || {}).name || "THE BAKERY").toUpperCase()}${kit.open("bakery") ? "" : " — " + kit.closedLine("bakery")}`, act: () => enterShop("bakery") });
});
on("run:start", () => { if (ctx.G) ctx.G.shopsSnack = false; });

export const roomsDebug = { DOORS, enterShop, canWalkIn, doorPos };
