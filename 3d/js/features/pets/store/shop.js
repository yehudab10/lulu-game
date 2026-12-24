// features/pets/store/shop.js — THE REST OF WHAT HAPPENS INSIDE KVETCH & FETCH (ci/petstore):
//   • THE PET AT HER HEEL in the room (the one she came in with, the one she just adopted): it trots after her, a parrot
//     rides her shoulder, a fish / hamster / turtle rides in a carrier in her hand — and out of the door with her
//   • TZIPPY ASKS what she came for (golden rule 13: a short menu, "not now" just ends it) + an opinion on every animal +
//     the tie-in line about Kugel Acres, the farm on the highway
//   • THE SUPPLIES (the house buy card; the pet system's catalogue): what she looks at is WORN, right there on the fitting
//     podium, by her own pet (or the shop's model when it isn't for hers) before she buys — ctx.pets.buy, a sink
//   • SHAINDY'S FLUFF 'N' BUFF: a wash that visibly fluffs the pet (a small fee) · DR. KATZ: a kind two-line check-up
//   • WHAT OTHER PLAYERS SEE (golden rule 11, way (b): 0 messages): her room pose carries 8 bits — a pet at her heel,
//     which animal, which look, and whether she's meeting / washing / at the vet — and every screen draws it (mate()).
import * as THREE from "three";
import { ctx, emit } from "../../../core/ctx.js";
import { tone } from "../../interiors/fx.js";
import * as kit from "../../shops/kit.js";
import { openCard, cardTick, cardOpen, closeCard } from "../../shops/card.js";
import { buyExtra, canPay } from "../../garage/buy.js";
import { SPECIES_ORDER } from "../data.js";
import { L, TUNE, LOOK, PENS } from "./data.js";
import { LAY, camTo, camBack } from "./layout.js";
import { make, speciesById, looksOf, items, clockNow } from "./animals.js";
import { svgItem, svgMark } from "./art.js";

const pick = a => a[Math.floor(Math.random() * a.length)];
const pets = () => ctx.pets;
const FURRY = ["dog", "cat", "rabbit"];
const itemRow = id => items().find(i => i.id === id) || null;
const wearRows = pet => (pet && pet.wear ? Object.values(pet.wear).map(itemRow).filter(Boolean) : []);

// ── the pet at her heel ───────────────────────────────────────────────────
/** A carrier for the ones that don't walk: a little box with a handle (a clear bag of water for a fish). */
function carrier(rt, f) {
    const g = new THREE.Group(), fish = f.sp === "goldfish";
    const m = rt.own(new THREE.MeshStandardMaterial(fish ? { color: "#BFEFFF", transparent: true, opacity: 0.45, roughness: 0.2 } : { color: LOOK.coral, roughness: 0.7 }));
    const body = new THREE.Mesh(rt.own(fish ? new THREE.SphereGeometry(0.13, 12, 10) : new THREE.BoxGeometry(0.3, 0.2, 0.22)), m);
    body.position.y = fish ? -0.14 : -0.12; g.add(body);
    if (!fish) { const h = new THREE.Mesh(rt.own(new THREE.TorusGeometry(0.07, 0.012, 6, 12, Math.PI)), rt.own(new THREE.MeshStandardMaterial({ color: LOOK.teal2 }))); h.position.y = -0.02; g.add(h);
        const win = new THREE.Mesh(rt.own(new THREE.PlaneGeometry(0.2, 0.1)), rt.own(new THREE.MeshBasicMaterial({ color: "#3A2A22" }))); win.position.set(0, -0.11, 0.111); g.add(win); }
    f.a.obj.removeFromParent();
    f.a.obj.position.set(0, fish ? -0.16 : -0.2, fish ? 0 : 0.02); f.a.obj.rotation.set(0, fish ? Math.PI / 2 : 0, 0); f.a.obj.scale.setScalar(fish ? 1 : 0.8);
    g.add(f.a.obj);
    return g;
}
/** Put an animal at her heel (rec: { a, sp, look, comes, pet, isNew }). */
export function addFollower(rt, rec) {
    const D0 = rt.data, list = D0.fols || (D0.fols = []);
    const f = Object.assign({ x: rec.a.obj.position.x, z: rec.a.obj.position.z, h: rec.a.obj.rotation.y, v: 0, stay: null, puff: 0 }, rec);
    f.mode = f.comes === "shoulder" ? "shoulder" : f.comes === "home" || f.comes === "carry" ? "carry" : "heel";
    if (f.mode === "carry") { f.box = carrier(rt, f); rt.luluHold(f.box, { y: -0.44, z: 0.04 }); }
    f.a.wear(wearRows(f.pet));
    list.push(f);
    return f;
}
/** The pet she walked in with (the pet system's active one). */
export function follower(rt) {
    const P = pets();
    if (!P || !P.live()) return null;
    const pet = P.active();
    if (!pet) return null;
    const sp = speciesById(pet.species);
    if (!sp) return null;
    const a = make(pet.species, pet.look, { wear: wearRows(pet) }), Lo = rt.lulu.obj;
    a.obj.position.set(Lo.position.x + 0.5, 0, Lo.position.z - 0.3);
    rt.add(a.obj);
    return addFollower(rt, { a, sp: pet.species, look: pet.look, comes: sp.comes, pet, isNew: false });
}
const _t = new THREE.Vector3();
/** Steer a heel animal after a figure (her, or another player's) — shared by her own and the mates'. */
function heel(f, obj, dt, idx, rtT) {
    const side = idx % 2 ? -1 : 1, back = TUNE.follow.gap + Math.floor(idx / 2) * 0.5, ry = obj.rotation.y;
    const tx = f.stay ? f.stay.x : obj.position.x - Math.sin(ry) * back + Math.cos(ry) * 0.42 * side;
    const tz = f.stay ? f.stay.z : obj.position.z - Math.cos(ry) * back - Math.sin(ry) * 0.42 * side;
    const dx = tx - f.x, dz = tz - f.z, d = Math.hypot(dx, dz), o = f.a.obj;
    const want = d > 0.18 ? Math.min(TUNE.follow.speed, d * 3.2) : 0;
    f.v += (want - f.v) * Math.min(1, dt * 8);
    if (d > 0.01 && f.v > 0.02) { const st = Math.min(d, f.v * dt); f.x += dx / d * st; f.z += dz / d * st; f.h = Math.atan2(dx, dz); }
    else if (!f.stay) { let dh = Math.atan2(obj.position.x - f.x, obj.position.z - f.z) - f.h; dh = Math.atan2(Math.sin(dh), Math.cos(dh)); f.h += dh * Math.min(1, dt * 4); }
    else if (f.stay.h != null) { let dh = f.stay.h - f.h; dh = Math.atan2(Math.sin(dh), Math.cos(dh)); f.h += dh * Math.min(1, dt * 5); }
    const ty = f.stay && f.stay.y != null && d < 0.9 ? f.stay.y : 0;
    f.y = (f.y || 0) + (ty - (f.y || 0)) * Math.min(1, dt * 7);
    if (!f.held) { o.position.set(f.x, f.y + (f.hop || 0), f.z); o.rotation.y = f.h + (f.wob || 0); }
    // (at her heel it looks up at whoever it follows, tail going)
    _t.set(obj.position.x, 1.35, obj.position.z); f.a.look(f.v < 0.3 ? _t : null);
    f.a.update(dt, { gait: f.gait || "sit", n: f.gaitN || 0, wag: f.v < 0.3 ? 0.8 : 0.3, mood: f.pet && f.pet.feeling === "happy" ? 0.6 : f.pet && f.pet.feeling === "sulk" ? -0.6 : 0.2 });
}
// ── ONE animal at her heel in the store: the store's. The pet system (features/pets/rooms.js) brings her pet into the rooms
//    it comes into — this one too — but here it has business of its own (the podium, the tub, the table, the bits other
//    players read), so while she is inside, the pet system's copy is put out of sight and handed back as she leaves. ──
const HID = new Set();
function onlyOne(rt) {
    const D0 = rt.data, mine = new Set();
    for (const id of Object.keys(D0.pens || {})) for (const m of D0.pens[id].list) mine.add(m.a.obj);
    for (const f of D0.fols || []) mine.add(f.a.obj);
    if (D0.model) mine.add(D0.model.a.obj);
    if (D0.mateFols) for (const f of D0.mateFols.values()) mine.add(f.a.obj);
    const Lo = rt.lulu.obj;
    const look = (root, top0) => { for (const ch of root.children) { if (mine.has(ch)) continue; let found = false; ch.traverse(o => { if (!found && o.name && o.name.indexOf("animal:") === 0 && !mine.has(o)) found = true; }); if (found && ch !== Lo && !top0) { if (ch.visible) { ch.visible = false; HID.add(ch); } } else if (found && top0) { if (ch.visible) { ch.visible = false; HID.add(ch); } } } };
    if (Lo.parent) look(Lo.parent, false);
    // (a parrot on her shoulder is a child of her own figure — ours is not: it sits beside her)
    for (const ch of Lo.children) { if (ch.name && ch.name.indexOf("animal:") === 0 && !mine.has(ch) && ch.visible) { ch.visible = false; HID.add(ch); } else if (!ch.isBone && ch.children && ch.children.some(o => o.name && o.name.indexOf("animal:") === 0 && !mine.has(o)) && ch.visible && !mine.has(ch)) { ch.visible = false; HID.add(ch); } }
}
/** How many animals that AREN'T the store's are showing in the room (tests: 0 = exactly one pet at her heel). */
export function strays(rt) {
    const D0 = rt.data, mine = new Set(); let n = 0;
    for (const id of Object.keys(D0.pens || {})) for (const m of D0.pens[id].list) mine.add(m.a.obj);
    for (const f of D0.fols || []) mine.add(f.a.obj);
    if (D0.model) mine.add(D0.model.a.obj);
    if (D0.mateFols) for (const f of D0.mateFols.values()) mine.add(f.a.obj);
    const root = rt.lulu.obj.parent;
    if (root) root.traverse(o => { if (!o.name || o.name.indexOf("animal:") !== 0 || mine.has(o)) return; let v = true; for (let p = o; p; p = p.parent) if (!p.visible) { v = false; break; } if (v) n++; });
    return n;
}
/** Hand the pet system's copy back (she's leaving / the room is gone). */
export function handBack() { for (const o of HID) o.visible = true; HID.clear(); }

export function tickFollower(rt, dt) {
    const D0 = rt.data, Lo = rt.lulu && rt.lulu.obj;
    if (!Lo) return;
    if ((D0.fols || []).length && (D0.oneT = (D0.oneT || 0) - dt) <= 0) { D0.oneT = 0.4; try { onlyOne(rt); } catch (e) { /* never the room's problem */ } }
    let i = 0;
    for (const f of D0.fols || []) {
        if (f.mode === "heel") heel(f, Lo, dt, i++, rt.t);
        else if (f.mode === "shoulder") {
            const ry = Lo.rotation.y, o = f.a.obj;
            _t.set(Lo.position.x + Math.cos(ry) * -0.21, 1.3, Lo.position.z - Math.sin(ry) * -0.21);
            o.position.lerp(_t, Math.min(1, dt * 12)); o.rotation.y = ry;
            f.a.update(dt, { gait: "perch", mps: 0 });
        } else f.a.update(dt, { gait: f.sp === "goldfish" ? "swim" : "idle", mps: f.sp === "goldfish" ? 0.1 : 0 });
        if (f.puffT > 0) { f.puffT -= dt; }
    }
    // (tests + pictures: a stand-in for another player — her figure + the bits she'd send)
    if (D0.fake) { try { mate(rt, D0.fake.person, D0.fake.bits, dt); } catch (e) { /* */ } }
    // (new arrivals in a pen grow in)
    for (const id of Object.keys(D0.pens || {})) for (const m of D0.pens[id].list) if (m.grow != null && m.grow < 1) { m.grow = Math.min(1, m.grow + dt * 1.6); m.a.obj.scale.setScalar(0.01 + 0.99 * m.grow * m.grow * (3 - 2 * m.grow)); }
    // (a player who has left: the animal they were meeting goes back to play)
    for (const id of Object.keys(D0.pens || {})) for (const person of D0.pens[id].mates.keys()) if (!person.obj || !person.obj.parent) D0.pens[id].mates.delete(person);
    // (mates' pets whose owner has left)
    if (D0.mateFols) for (const [person, f] of D0.mateFols) if (!person.obj || !person.obj.parent) { f.a.obj.removeFromParent(); if (f.a.dispose) f.a.dispose(); D0.mateFols.delete(person); for (const id of Object.keys(D0.pens)) D0.pens[id].mates.delete(person); }
}
/** Walking out with a NEW pet: the hook for the pet system's "Ima's reaction" (an event; nothing drawn here). */
export function onLeave(rt) {
    handBack();
    const f = (rt.data.fols || []).find(x => x.isNew);
    if (f) emit(L.ima, { pet: f.pet, town: ctx.town && ctx.town.id });
}

// ── what every player in the room sees: 8 bits on her room pose ──────────
// bit 6 (64) a pet at her heel · bits 7–9 which species · bits 10–11 which look · bits 12–13 what she's doing
// (0 nothing · 1 meeting that animal at its pen · 2 the wash · 3 the check-up)
const STATE = { meet: 1, groom: 2, vet: 3 };
const lookIdx = (spId, look) => Math.max(0, looksOf(speciesById(spId)).findIndex(l => l.id === look)) & 3;
export function shareBits(rt) {
    const D0 = rt.data, f = (D0.fols || [])[0];
    let sp = f ? f.sp : null, look = f ? f.look : null, st = D0.doing ? STATE[D0.doing] | 0 : 0;
    for (const id of Object.keys(D0.pens || {})) { const P = D0.pens[id]; if (P.want) { st = STATE.meet; sp = P.sp.id; look = P.want; } }
    if (!sp) return 0;
    return (f ? 64 : 0) | ((Math.max(0, SPECIES_ORDER.indexOf(sp)) & 7) << 7) | (lookIdx(sp, look) << 10) | (st << 12);
}
/** Draw another player's pet business: the animal she's meeting comes to the front of its pen here too; her pet trots
 *  at her heel (jumps in the tub / on the table with her). */
export function mate(rt, person, bits, dt) {
    const D0 = rt.data, o = person && person.obj;
    if (!o || !D0.pens) return;
    const has = !!(bits & 64), spId = SPECIES_ORDER[(bits >> 7) & 7], lk = (bits >> 10) & 3, st = (bits >> 12) & 3;
    const sp = spId ? speciesById(spId) : null, look = sp ? (looksOf(sp)[lk] || looksOf(sp)[0]).id : null;
    for (const id of Object.keys(D0.pens)) {
        const P = D0.pens[id];
        if (st === STATE.meet && sp && P.sp.id === sp.id) P.mates.set(person, look); else P.mates.delete(person);
    }
    const map = D0.mateFols || (D0.mateFols = new Map());
    let f = map.get(person);
    if (st === STATE.meet) { if (f) heel(f, o, dt, 0, rt.t); return; }      // (her own pet's kind isn't on the wire while she meets another)
    if (f && (!has || f.sp !== spId || f.look !== look)) { f.a.obj.removeFromParent(); if (f.a.dispose) f.a.dispose(); map.delete(person); f = null; }
    if (has && sp && !f) {
        const a = make(spId, look);
        a.obj.position.set(o.position.x, 0, o.position.z); rt.add(a.obj);
        f = { a, sp: spId, look, x: o.position.x, z: o.position.z, h: 0, v: 0, y: 0, mode: sp.comes === "shoulder" ? "shoulder" : sp.comes === "home" ? "carry" : "heel" };
        map.set(person, f);
    }
    if (!f) return;
    if (f.mode === "heel") {
        f.stay = st === STATE.groom ? { x: LAY.groom.tub.x, z: LAY.groom.tub.z, y: 0.78, h: Math.PI } : st === STATE.vet ? { x: LAY.vet.table.x, z: LAY.vet.table.z, y: 0.9, h: Math.PI } : null;
        f.wob = st === STATE.groom ? Math.sin(rt.t * 22) * 0.25 : 0;
        heel(f, o, dt, 0, rt.t);
    } else {
        // (on her shoulder / in her hand: drawn at her shoulder or her hip — small, but there)
        const ry = o.rotation.y, up = f.mode === "shoulder" ? 1.3 : 0.78;
        f.a.obj.position.set(o.position.x + Math.cos(ry) * -0.21, up, o.position.z - Math.sin(ry) * -0.21); f.a.obj.rotation.y = ry;
        f.a.update(dt, { gait: f.mode === "shoulder" ? "perch" : "idle", mps: 0 });
    }
}

// ── Tzippy asks what she came for ─────────────────────────────────────────
// (features/animals/show.js hangs the show in the back room on her menu)
const show = () => (ctx.animals && ctx.animals.on && ctx.animals.toShow) || null;
export async function ask(rt) {
    const o = rt.byId.clerk, opt = { color: LOOK.teal, person: o };
    const i = await rt.choose(L.clerk, pick(["What are we looking for?", "Who are we meeting today?", "A friend? A snack for a friend? Advice? I have all three."]),
        ["Which one should I get?", "Supplies", "Anything from a farm?", ...(show() ? ["🏆 The pet show (in the back)"] : []), "Not now"], opt);
    if (i === 3 && show()) return void show()(rt);
    if (i === 0) {
        rt.data.did = true;
        const pen = pick(PENS), lines = L.opinion[pen.sp] || L.opinion.any;
        await rt.say(L.clerk, pick(lines), opt);
        return rt.say(L.clerk, pick(L.opinion.any), opt);
    }
    if (i === 1) return supplies(rt);
    if (i === 2) { rt.data.did = true; emit("petstore:farm", {}); return rt.say(L.clerk, pick(L.farm), opt); }
    return null;
}

// ── the supplies: worn on the podium before she buys ──────────────────────
const forText = it => { const n = it.for.map(id => (speciesById(id) || { name: id }).name.toLowerCase() + "s"); return "For " + (n.length > 2 ? n.slice(0, -1).join(", ") + " and " + n[n.length - 1] : n.join(" and ")); };
function showOn(rt, it) {
    const D0 = rt.data, pod = LAY.shelves.podium;
    const mine = (D0.fols || []).find(f => f.mode === "heel" && it && it.for.includes(f.sp));
    // her own pet hops up when the thing is for it; otherwise the shop's model does
    for (const f of D0.fols || []) if (f.mode === "heel") { f.stay = f === mine ? { x: pod.x, z: pod.z, y: pod.y + 0.02, h: Math.PI } : null; if (f !== mine) f.a.wear(wearRows(f.pet)); }
    const need = !mine && it && (it.kind === "wear" || it.shape === "bed" || it.kind === "toy") ? it.for[0] : null;
    if (D0.model && D0.model.sp !== need) { D0.model.a.obj.removeFromParent(); if (D0.model.a.dispose) D0.model.a.dispose(); D0.model = null; }
    if (need && !D0.model) {
        const sp = speciesById(need), a = sp ? make(need, looksOf(sp)[0].id) : null;
        if (a) { a.obj.position.set(pod.x, pod.y + 0.02, pod.z); a.obj.rotation.y = Math.PI; rt.add(a.obj); D0.model = { a, sp: need }; }
    }
    // (what it already wears stays on; the thing she's looking at goes on its slot)
    const who = mine ? mine.a : D0.model ? D0.model.a : null, base = mine ? wearRows(mine.pet) : [];
    if (who) who.wear(it && it.kind === "wear" ? base.filter(r => r.slot !== it.slot).concat(it) : base);
    // a bed goes under it
    if (D0.bed) { D0.bed.visible = !!(it && it.shape === "bed"); if (it && it.shape === "bed") D0.bed.material.color.set(it.col || "#7E57C2"); }
    else if (it && it.shape === "bed") {
        const b = new THREE.Mesh(rt.own(new THREE.TorusGeometry(0.27, 0.085, 8, 18)), rt.own(new THREE.MeshStandardMaterial({ color: it.col || "#7E57C2", roughness: 0.95 })));
        b.rotation.x = Math.PI / 2; b.position.set(pod.x, pod.y + 0.09, pod.z); rt.add(b); D0.bed = b;
    }
}
/** ✋ the shelves: what is she after? (a short menu — then ONE row of things, never a wall of tiles) */
export async function supplies(rt) {
    const P = pets();
    if (!P || !P.live()) return null;
    const o = rt.byId.clerk;
    const i = await rt.choose(L.clerk, pick(["What does somebody need?", "Shopping for a friend?"]), ["Food", "Something to wear", "Toys and beds", "Not now"], { color: LOOK.teal, person: o });
    if (i < 0 || i > 2) return null;
    return suppliesCard(rt, [["food"], ["wear"], ["toy"]][i], ["Food", "To wear", "Toys and beds"][i]);
}
export function suppliesCard(rt, kinds = null, title = "Supplies") {
    const P = pets();
    if (!P || !P.live()) return Promise.resolve();
    // (only what's for an animal she has — with no pet yet, everything)
    const have = new Set((P.mine() || []).map(p => p.species));
    const stock = items().filter(it => (!kinds || kinds.includes(it.kind)) && (!have.size || it.for.some(sp => have.has(sp))));
    const act = () => P.active();
    const fits = it => { const a = act(); return !!a && it.for.includes(a.species); };
    const worn = it => { const a = act(); return !!a && it.kind === "wear" && a.wear && a.wear[it.slot] === it.id; };
    const row = id => itemRow(id);
    const tiles = (stock.length ? stock : items().filter(it => !kinds || kinds.includes(it.kind))).map(it0 => ({
        id: it0.id, kind: "pet:" + it0.kind, icon: `<span class="pst-ic">${svgItem(it0, 40)}</span>`, name: it0.name,
        price: () => { const it = row(it0.id); return it.kind !== "food" && it.owned ? null : it.price; },
        state: () => { const it = row(it0.id); return worn(it) ? "placed" : it.kind !== "food" && it.owned ? "owned" : "buy"; },
        desc: () => { const it = row(it0.id); return `<b>${it.name}</b> <span class="sp-eff">${forText(it)}</span>${it.kind === "food" ? ` <span class="sp-has">${it.count | 0} left in your bag</span>` : ""}`; },
        act: () => { const it = row(it0.id), a = act(); if (it.kind === "wear" && it.owned && a && fits(it)) { P.wear(a.id, worn(it) ? "" : it.id, it.slot); tone(660, 0.06, "triangle", 0.07); refreshWear(rt); showOn(rt, it); } },
        buy: () => {
            const it = row(it0.id), a = act();
            const r = P.buy(it.id, it.kind === "wear" && a && fits(it) ? { pet: a.id } : {});
            if (r.ok) { kit.till(); rt.data.did = true; refreshWear(rt); const o = rt.byId.clerk; if (o) rt.bubble(pick(["Good choice. They'll tell you so. Loudly.", "That one flies off the shelf. Not literally. That's the parrot."]), o.p.obj, 2.8); emit("petstore:buy", { item: it.id, price: r.price }); }
            return r;
        },
    }));
    return rt.runMode({
        start() {
            camTo(rt, LAY.shelves, THREE);
            openCard({
                title: `<span class="pst-t">${svgMark(18)} ${title}</span>`, tiles, focus: tiles[0] && tiles[0].id,
                onFocus: id => showOn(rt, row(id)),
                onPoor: () => { const o = rt.byId.clerk; if (o) rt.bubble(L.poor, o.p.obj, 2.6); },
            });
        },
        update(r, dt, Pin) { return !cardTick(Pin); },
        stop() { if (cardOpen()) closeCard(true); camBack(rt); showOn(rt, null); refreshWear(rt); },
    });
}
/** Her pets at her heel wear what the pet system says they wear. */
function refreshWear(rt) {
    const P = pets(), mine = P ? P.mine() : [];
    for (const f of rt.data.fols || []) { const p = mine.find(x => x.id === (f.pet && f.pet.id)); if (p) { f.pet = p; f.a.wear(wearRows(p)); } }
}

// ── the wash + the check-up: she asks, pays a little, watches ─────────────
function patient(rt, furry) { return (rt.data.fols || []).find(f => f.mode === "heel" && (!furry || FURRY.includes(f.sp))) || null; }
async function service(rt, { who, name, lines, price, doing, spot, y, furry, play }) {
    const o = rt.byId[who], opt = { color: LOOK.teal, person: o };
    const f = patient(rt, furry);
    if (!f) return rt.say(name, patient(rt, false) ? lines.no || lines.none : lines.none, opt);
    const i = await rt.choose(name, lines.ask.replace("{price}", price), [`Yes · ${price} coins`, "Not now"], opt);
    if (i !== 0) return null;
    if (!canPay(price, "pet:" + doing)) return rt.say(name, L.poor, opt);
    const r = buyExtra("pet:" + doing, doing, price);
    if (!r.ok) return rt.say(name, L.poor, opt);
    kit.till(); rt.data.did = true;
    await rt.runMode(play(rt, f, o, { x: spot.x, z: spot.z, y }));
    emit("petstore:" + doing, { pet: f.pet, price });
    return f;
}
export async function groom(rt) {
    const f = await service(rt, { who: "groomer", name: L.groomer, lines: L.groom, price: TUNE.groom, doing: "groom", spot: LAY.groom.tub, y: 0.78, furry: true, play: wash });
    if (!f || !f.a) return;
    if (pets().played) pets().played(f.pet && f.pet.id);
    const o = rt.byId.groomer; if (o) rt.bubble(pick(L.groom.done), o.p.obj, 3.0);
}
export async function checkup(rt) {
    const f = await service(rt, { who: "vet", name: L.vetName, lines: L.vet, price: TUNE.vet, doing: "vet", spot: LAY.vet.table, y: 0.9, furry: false, play: exam });
    if (!f || !f.a) return;
    const o = rt.byId.vet, two = pick(L.vet.done), opt = { color: LOOK.teal, person: o };
    await rt.say(L.vetName, two[0], opt);
    await rt.say(L.vetName, two[1], opt);
    if (pets().petted) pets().petted(f.pet && f.pet.id);
}
/** The wash: up into the tub, suds, a shake — and out twice the size. */
function wash(rt, f, who, at) {
    let t = 0, sud = 0;
    return {
        start() { rt.data.doing = "groom"; camTo(rt, LAY.groom, THREE); f.stay = { x: at.x, z: at.z, y: at.y, h: Math.PI }; f.gait = null; if (who && who.p.act) who.p.act("reach"); },
        update(r, dt) {
            t += dt;
            const inTub = Math.hypot(f.x - at.x, f.z - at.z) < 0.15;
            if (inTub && t < 3.4) {
                f.wob = Math.sin(t * 24) * (t > 2.5 ? 0.6 : 0.18); f.gait = "sit";
                if ((sud -= dt) <= 0) { sud = 0.16; rt.burst({ x: at.x + (Math.random() - 0.5) * 0.5, y: at.y + 0.3, z: at.z + (Math.random() - 0.5) * 0.3 }, ["#FFFFFF", "#DFF6FF", "#BFEFFF"], t > 2.5 ? 9 : 4, t > 2.5 ? 2.6 : 1.0, 0.07); tone(500 + Math.random() * 500, 0.05, "sine", 0.035); }
                if (who && who.p.act && Math.floor(t * 1.2) !== Math.floor((t - dt) * 1.2)) who.p.act("squeeze");
            }
            if (t > 3.4 && !f.fluffed) { f.fluffed = true; f.wob = 0; f.stay = null; f.gait = "happy"; f.gaitN = (f.gaitN | 0) + 1; f.a.fluff(); rt.burst({ x: f.x, y: at.y + 0.35, z: f.z }, ["#FFF59D", "#FFFFFF", "#FF7A59"], 18, 2.2, 0.06); tone(988, 0.08, "triangle", 0.08); tone(1319, 0.16, "triangle", 0.08, 0, 0.08); }
            return t > 4.4 || (t > 6 && !inTub);
        },
        stop() { rt.data.doing = null; camBack(rt); f.stay = null; f.wob = 0; f.gait = null; },
    };
}
/** The check-up: up on the table, the doctor leans in and listens, a treat. */
function exam(rt, f, who, at) {
    let t = 0;
    return {
        start() { rt.data.doing = "vet"; camTo(rt, LAY.vet, THREE); f.stay = { x: at.x, z: at.z, y: at.y, h: Math.PI }; },
        update(r, dt) {
            t += dt;
            if (who && who.p.act && Math.floor(t / 1.1) !== Math.floor((t - dt) / 1.1)) who.p.act(t < 1.5 ? "sniff" : t < 2.6 ? "look" : "give");
            if (t > 0.8 && Math.floor(t * 1.6) !== Math.floor((t - dt) * 1.6) && t < 2.6) { tone(110, 0.07, "sine", 0.12); tone(110, 0.07, "sine", 0.1, 0, 0.16); }       // (lub-dub)
            if (t > 2.9 && !f.treat) { f.treat = true; f.gait = "eat"; f.gaitN = (f.gaitN | 0) + 1; rt.burst({ x: at.x, y: at.y + 0.4, z: at.z }, ["#FF4F9A", "#FF7A59"], 8, 1.4, 0.06); }
            return t > 3.6;
        },
        stop() { rt.data.doing = null; camBack(rt); f.stay = null; f.gait = null; f.treat = false; },
    };
}
/** Tests / pictures: stand another player's figure in the room with these pose bits (null takes her away). */
export function fakeMate(rt, bits, x = 5.0, z = -2.3, ry = Math.PI) {
    const D0 = rt.data;
    if (bits == null) { if (D0.fake) { D0.fake.person.obj.removeFromParent(); D0.fake = null; } return null; }
    if (!D0.fake) { const rec = rt.person("pstMate", "luluPerson", { x, z, ry }, { name: "another player", colors: { Hair: "#2B1B12", Top: "#8E24AA", Bottom: "#4527A0" }, faceLulu: false }); D0.fake = { person: rec.p, bits }; }
    D0.fake.bits = bits;
    return D0.fake;
}
export const shopDebug = { shareBits, mate, showOn, STATE, heel, clockNow };
