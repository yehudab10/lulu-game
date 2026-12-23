// features/bigshot/shop.js — 🏷️ BUYING THE PLACE THAT ANNOYED HER (landing 3). A man in one of the storefronts' one-joke shops is rude to her; ✋ "What
// did you say?"; it isn't for sale, how much was she thinking; she turns to the door, he comes down; then it's hers: a contract for him (he may stay
// rude), a rule on the wall that really holds, her sign outside. Not a shop system: no stock, no customers, no income. It makes zero and he's proud of it.
//   S.grudge[shop] = { k (which insult), day, cold }     S.shops[shop] = { town, paid, rule, deal, ch, seen, pink }
// How it gets in: `storefronts:enter` fires after the shared room is dressed and before it's built → the row (its walls, its sign, his lines) is changed
// there; on `interior:enter` his ✋ and the board. Nothing in features/storefronts is edited.
import * as THREE from "three";
import { ctx, on, hook, emit } from "../../core/ctx.js";
import { current } from "../interiors/engine.js";
import { canvasPlane, drawLines, tone } from "../interiors/fx.js";
import { CUR, ROOM_ID } from "../storefronts/room.js";
import { SHOPS, titleCase } from "../storefronts/data.js";
import { SHOP, NEVER, INSULT, ANY, L, RULES, DEAL, BOOKS, TIRED, HEAD } from "./shop-data.js";
import { S, FORCE, live, holy, note, pick, fmt, react, saveSoon, wallet, crew } from "./state.js";
import * as R from "./rules.js";

export const SH = { id: null, front: null, town: "", now: null, signs: null, signKey: "", t: 0, busy: false };
const party = () => !!(ctx.party && ctx.party.active);
export const ruleOf = id => RULES.find(r => r.id === id) || RULES[0];
export const mine = () => Object.keys(S.shops);
/** May this one ever be hers? A one-joke shop with a grown-up in it that isn't on the list of things nobody jokes about. */
export const canBuy = id => { const r = SHOPS[id]; return !!r && r.who.key !== "npcKid" && !NEVER.test(id) && !r.landmark; };
const worth = id => Math.round((SHOP.base[0] + (SHOP.base[1] - SHOP.base[0]) * R.h01("worth" + id)) / 50) * 50;
/** What he asks first: he sees her coming. */
export function asks(id) { return Math.round(worth(id) * SHOP.ask * (crew().length && !holy() ? SHOP.seen : 1) * Math.pow(SHOP.more, S.bought | 0) / 10) * 10; }
export const tries = id => SHOP.tries[0] + Math.floor(R.h01(`tries${id}${S.played}`) * (SHOP.tries[1] - SHOP.tries[0] + 1));
export const backFor = id => Math.round(S.shops[id].paid * SHOP.back / 10) * 10;
/** Is he rude to her today? */
export function rudeNow(id) {
    if (!canBuy(id) || S.shops[id] || S.grudge[id]) return false; if (FORCE.rude != null) return !!FORCE.rude;
    return (S.visits >= SHOP.first && !S.rude) || R.h01(`rude${id}${S.played}`) < SHOP.rude;
}
const lineOf = id => INSULT[id] || ANY[S.grudge[id] ? S.grudge[id].k % ANY.length : 0];

// ── before the room is built: hers looks like hers ──
on("storefronts:enter", e => {
    SH.id = e && e.shop; SH.town = (e && e.town) || ""; SH.now = null; const o = live() && S.shops[SH.id]; if (!o || !CUR.row || CUR.id !== SH.id) return;
    const r = ruleOf(o.rule); CUR.row.hi = r.lines.concat(L.after.slice(0, 2)); CUR.row.sign = [(CUR.row.sign || [SH.id])[0], "Lulu, proprietor"]; if (r.pal && !o.unpink) CUR.row.pal = r.pal;
});
on("interior:enter", e => {
    const rt = current(); if (!e || e.id !== ROOM_ID || !rt || !live() || party() || CUR.dark || !SH.id || !rt.byId.owner || CUR.id !== SH.id) return;
    const id = SH.id, hot = rt.hots.find(h => h.id === "owner"); if (!hot || !SHOPS[id]) return; S.visits = (S.visits | 0) + 1;
    const own = S.shops[id], act0 = hot.action, label0 = hot.label, who = rt.byId.owner, N = who.name, up = s => titleCase(String(s));
    if (own) board(rt, own); else if (!S.grudge[id] && !rudeNow(id)) { saveSoon(); return; }
    let said = !!S.grudge[id]; SH.now = { rt, id, who };
    if (!own && !said) {      // (she has looked around: he opens his mouth)
        const say = () => { if (rt.disposed) return; if (rt.busy || ctx.dialogOpen) { rt.wait(1).then(say); return; } S.grudge[id] = { k: Math.floor(R.h01("k" + id + S.played) * ANY.length), day: S.played }; S.rude = (S.rude | 0) + 1; said = true; saveSoon(); who.p.act("no", 1); rt.bubble(lineOf(id)[0], who.p.obj, 4.2, { hold: true }); note("rude", { id }); emit("bigshot:rude", { id, name: up(id), who: N }); };
        rt.wait(5.2).then(say);
    }
    hot.label = r => (S.shops[id] ? L.boss.replace("{who}", N) : said && S.grudge[id] ? (S.grudge[id].asked ? L.still.replace("{who}", N) : SHOPS[id].who.key === "npcWoman" ? L.askHer : L.ask) : typeof label0 === "function" ? label0(r) : label0);
    hot.action = async (r, h) => { if (S.shops[id]) return boss(rt, id, who); if (said && S.grudge[id]) return grudge(rt, id, who); return act0(r, h); };
    saveSoon();
});
const op = who => ({ person: who, emoji: "🏷️", color: "#AD1457" });

async function grudge(rt, id, who) {
    const g = S.grudge[id], N = who.name, o = op(who); g.asked = 1;
    if (g.cold === S.played) { await rt.say(N, L.cold, o); return; }
    let i = await rt.choose(N, lineOf(id)[1], L.rows, o); if (rt.disposed || i < 0) return;
    if (i === 1) { i = (await rt.choose(N, pick(L.who), L.whoRows, o)) === 0 ? 0 : 3; if (rt.disposed) return; }
    if (i === 2) { delete S.grudge[id]; saveSoon(); who.p.act("cry", 1.4); await rt.say(N, L.right, o); react("right", { kind: 1 }); note("right", { id }); emit("bigshot:right", { id }); return; }
    if (i === 3) { await rt.say(N, L.letGo, o); return; }
    await haggle(rt, id, who);
}
/** Too much → she really walks to the door, and he calls after her. Once too often and he's insulted till tomorrow. */
async function haggle(rt, id, who) {
    const N = who.name, o = op(who), at = { x: rt.lulu.obj.position.x, z: rt.lulu.obj.position.z }; let p = asks(id), n = 0; const max = tries(id);
    await rt.say(N, L.notForSale, o); if (rt.disposed) return;
    let q = (S.bought ? L.again : crew().length && !holy() ? L.seen : L.plain);
    for (;;) {
        const i = await rt.choose(N, q.replace("{n}", fmt(p)), L.priceRows.map(r => r.replace("{n}", fmt(p))), o); if (rt.disposed || i < 0 || i === 2) return;
        if (i === 0) { if (wallet.coins < p) { await rt.say(N, L.broke, o); return; } if (rt.pay(p)) await buy(rt, id, who, p); return; }
        const d = rt.spots.door, L0 = rt.lulu.obj.position, k = 0.62; await rt.walkTo(L0.x + (d.x - L0.x) * k, L0.z + (d.z - L0.z) * k, 2); if (rt.disposed) return;
        if (++n > max) { S.grudge[id].cold = S.played; saveSoon(); who.p.act("point", 1.2); await rt.say(N, L.insulted, o); note("insulted", { id }); return; }
        p = Math.round(p * SHOP.drop / 10) * 10; who.p.act("panic", 1); q = L.wait[(n - 1) % L.wait.length]; tone(300, 0.1, "square", 0.05); rt.bubble(L.stop[(n - 1) % L.stop.length], who.p.obj, 1.6, { own: true, hold: true });
        await rt.wait(0.7); if (rt.disposed) return; await rt.walkTo(at.x, at.z, 2); if (rt.disposed) return; rt.lulu.face && rt.lulu.face(who.p.obj.position.x, who.p.obj.position.z, 1, 99);
    }
}
async function buy(rt, id, who, paid) {
    const N = who.name, o = op(who); S.bought = (S.bought | 0) + 1; delete S.grudge[id];
    const own = S.shops[id] = { town: SH.town, paid, rule: "morning", deal: "rude", ch: 0, seen: S.visits }; saveSoon(); note("bought", { id, paid }); SH.signKey = "";
    who.p.act("sigh", 1.4); await rt.say(N, L.sold, o); if (rt.disposed) return done();
    const c = await rt.choose(N, L.contract, L.contractRows, o); if (rt.disposed) return done(); own.deal = ["rude", "polite", "back"][Math.max(0, c)]; saveSoon();
    await rt.say(N, L.contractSays[own.deal], o); if (rt.disposed) return done();
    const k = await rt.choose(N, L.rule, RULES.map(r => r.row), o); own.rule = RULES[Math.max(0, k)].id; saveSoon(); if (rt.disposed) return done();
    board(rt, own, true); tone(620, 0.12, "triangle", 0.08, 930); await rt.wait(0.5); if (rt.disposed) return done(); await rt.say(N, L.board, o); done();
    function done() {
        react("bought", { wild: 1, feared: 1 }, ["gold"]); emit("stat", { id: "bigshotShops", n: 1 }); emit("bigshot:bought", { id, name: titleCase(id), who: N, rule: own.rule, deal: own.deal, n: S.bought });
        if (S.bought >= SHOP.third) { try { ctx.power.scandal({ head: HEAD(S.bought), size: 1, src: "bigshot" }); } catch (e) { /* no paper */ } }
    }
}
/** It's hers: the next thing that came of it, once a visit; after that, small talk and the way back out of owning a store. */
async function boss(rt, id, who) {
    const own = S.shops[id], N = who.name, o = op(who), fresh = own.seen !== S.visits;
    const T = fresh && own.ch === 0 ? ruleOf(own.rule).twist : fresh && own.ch === 1 ? DEAL[own.deal] : fresh && own.ch === 2 ? BOOKS : null;
    if (T) {
        const i = await rt.choose(N, T.q, T.a.map(a => a[0]), o); if (rt.disposed || i < 0) return; const [, line, x] = T.a[i];
        own.ch++; own.seen = S.visits; if (x.unpink) own.unpink = 1; if (x.deal) own.deal = x.deal; saveSoon(); react("shop", x.react); note("shopbeat", { id, ch: own.ch }); emit("bigshot:shop", { id, name: titleCase(id), who: N, tale: x.tale || "", rule: own.rule });
        who.p.act(own.deal === "polite" ? "bow" : "nod", 1.1); await rt.say(N, line, o); return;
    }
    const n = backFor(id), i = await rt.choose(N, L.owned + " " + pick(ruleOf(own.rule).lines), L.afterRows.map(r => r.replace("{n}", fmt(n))), o); if (rt.disposed || i < 0 || i === 2) return;
    if (i === 0) { await rt.say(N, pick(L.after), o); return; }
    wallet.add(n); delete S.shops[id]; SH.signKey = ""; saveSoon(); note("sold", { id, n }); emit("bigshot:sold", { id, name: titleCase(id) }); await rt.say(N, L.backSays, o);
}

// ── the rule on the wall, whoever's tired in the chair ──
function board(rt, own, now) {
    const r = ruleOf(own.rule), W = 1.5, H = 1.05;
    const p = canvasPlane(rt.set, W, H, (g, w, h) => {
        g.fillStyle = "#F6ECD8"; g.fillRect(0, 0, w, h); g.strokeStyle = "#D81B60"; g.lineWidth = 12; g.strokeRect(8, 8, w - 16, h - 16); drawLines(g, "HOUSE RULE", w / 2, h * 0.17, h * 0.1, "#8D6E63");
        for (const [i, t] of r.wall.entries()) { let sz = h * 0.27; g.font = `700 ${sz}px "Comic Sans MS", Fredoka, Arial, sans-serif`; const m = g.measureText(t).width; if (m > w * 0.84) sz *= w * 0.84 / m; drawLines(g, t, w / 2, h * (0.41 + i * 0.25), sz, "#D81B60"); } drawLines(g, "♥ Lulu", w * 0.76, h * 0.87, h * 0.12, "#5D4037"); }, { px: 512 });
    p.mesh.position.set(-3.86, 1.72, -0.15); p.mesh.rotation.y = Math.PI / 2; p.mesh.rotation.z = 0.02; p.mesh.rotation.order = "YXZ"; rt.add(p.mesh); if (rt.data.rule) rt.data.rule.removeFromParent(); rt.data.rule = p.mesh; if (now) rt.focusAt = new THREE.Vector3(-3.4, 1.3, -0.15), rt.wait(2.4).then(() => { if (!rt.disposed) rt.focusAt = null; });
    if (r.chair && !rt.byId.tired) {
        const M = rt.own(new THREE.MeshStandardMaterial({ color: "#8E1E2E", roughness: 0.8 })), add = (w, h, d, x, y, z) => { const m = new THREE.Mesh(rt.own(new THREE.BoxGeometry(w, h, d)), M); m.position.set(x, y, z); rt.add(m); };
        add(0.72, 0.42, 0.7, 2.9, 0.21, -0.6); add(0.16, 0.95, 0.74, 3.3, 0.55, -0.6); for (const s of [-1, 1]) add(0.7, 0.24, 0.13, 2.9, 0.54, -0.6 + s * 0.37); rt.cols.push({ id: "tired", x0: 2.4, x1: 3.5, z0: -1.1, z1: -0.1, on: true });
        rt.person("tired", TIRED.key, { x: 2.86, z: -0.6, ry: -Math.PI / 2 }, { name: "a tired man", colors: TIRED.colors, pose: { sit: true }, y: 0.04, faceLulu: false, collide: false }); rt.every(9, 16, r2 => { const q = r2.byId.tired; if (q && !r2.busy) r2.bubble(pick(TIRED.says), q.p.obj, 2.8); }, { first: 6, mine: true });
    }
}

// ── outside: a pink sign on the sidewalk by each door that's hers ──
let signM = null, backM = null, faceG = null, backG = null;
function signs() {
    const T = ctx.town, town = live() && T && T.active ? T.id : "", L_ = town ? mine().filter(id => S.shops[id].town === town) : [], F = L_.length && ctx.storefronts ? ctx.storefronts.fronts().filter(f => f.door && f.st && L_.includes(f.st.shop)) : [];
    const key = town + F.map(f => `${f.id}@${Math.round(f.door.x)}`).join(); if (key === SH.signKey) return; SH.signKey = key;
    if (SH.signs) { SH.signs.removeFromParent(); SH.signs = null; } if (!F.length) return;
    if (!signM) {
        const c = document.createElement("canvas"); c.width = 256; c.height = 320; const g = c.getContext("2d"); g.fillStyle = "#D81B60"; g.fillRect(0, 0, 256, 320); g.strokeStyle = "#FFE082"; g.lineWidth = 8; g.strokeRect(12, 12, 232, 296); g.textAlign = "center"; g.textBaseline = "middle";
        g.fillStyle = "#FFFFFF"; g.font = "900 58px Fredoka, Arial, sans-serif"; g.fillText(L.outside[0], 128, 84, 216); g.fillStyle = "#FFE082"; g.font = "700 34px Fredoka, Arial, sans-serif"; g.fillText(L.outside[1], 128, 150, 216); g.fillText(L.outside[2], 128, 190, 216); g.fillStyle = "#FFFFFF"; g.font = "italic 600 30px Georgia, serif"; g.fillText(L.outside[3], 128, 256, 216);
        const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; signM = new THREE.MeshStandardMaterial({ map: t, roughness: 0.5, emissive: "#ffffff", emissiveMap: t, emissiveIntensity: 0.15 }); backM = new THREE.MeshStandardMaterial({ color: "#8E1450", roughness: 0.7 }); faceG = new THREE.PlaneGeometry(0.82, 1.03); backG = new THREE.BoxGeometry(0.88, 1.12, 0.03);
    }
    const G = SH.signs = new THREE.Group(); G.name = "LuluSigns";
    for (const f of F) { const g = new THREE.Group(); for (const s of [0, Math.PI]) { const w = new THREE.Group(), h = new THREE.Group(), b = new THREE.Mesh(backG, backM), m = new THREE.Mesh(faceG, signM); w.rotation.y = s; h.rotation.x = -0.2; h.position.z = 0.22; b.position.y = 0.56; m.position.set(0, 0.57, 0.02); h.add(b, m); w.add(h); g.add(w); } g.position.set(f.door.x + f.nz * 1.7 + f.nx * 1.5, 0.02, f.door.z - f.nx * 1.7 + f.nz * 1.5); g.rotation.y = Math.atan2(f.nx, f.nz) + 0.4; G.add(g); }
    ctx.scene.add(G);
}
hook("tick", dt => { if ((SH.t -= dt) > 0) return; SH.t = 1.1; if (mine().length || SH.signs) signs(); });
for (const e of ["town:leave", "title"]) on(e, () => { SH.signKey = "-"; if (SH.signs) { SH.signs.removeFromParent(); SH.signs = null; } });
export { grudge, boss, buy, worth };
