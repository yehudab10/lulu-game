// features/pets/store/adopt.js — ADOPTING, WITH ALMOST NO WORDS (ci/petstore). ✋ a pen → the camera goes to it and ONE small
// card opens (the house buy card — shops/card.js): each tile is a LOOK of that animal, and each look IS one of the animals
// in the pen — move to a tile and that one trots to the front, sits and looks up at her. The card shows its picture (the
// real animal, rendered), two or three chips, its fee as a coin chip, and its NAME: a field she can type in (the pet system's
// name field — pets/namefield.js: checked like a username, the server decides what other players see) with a 🎲 that
// fills it with the next name on the pet system's list, so nobody has to type. The first press asks, the second adopts
// (ctx.pets.adopt — its fee through garage/buy.js, never below 0). Then the gate swings, it walks out of the pen to her
// heel (a parrot flies to her shoulder; a fish, a hamster, a turtle go into a carrier in her hand) and follows her out of
// the door. Everyone in the room sees it: the look on her card and the pet at her heel ride her room pose (shop.js › shareBits).
import * as THREE from "three";
import { ctx, emit } from "../../../core/ctx.js";
import { tone } from "../../interiors/fx.js";
import * as kit from "../../shops/kit.js";
import { openCard, cardTick, cardOpen, closeCard, press, repaint } from "../../shops/card.js";
import { icon } from "../../../core/icons.js";
import * as H from "../../../hud.js";
import { L, CHIPS, LOOK } from "./data.js";
import { LAY, camTo, camBack } from "./layout.js";
import { make, looksOf, namesOf, portrait } from "./animals.js";
import { svgMark } from "./art.js";
import { nameFieldHtml, bindNameField } from "../namefield.js";
import { addFollower } from "./shop.js";

const pick = a => a[Math.floor(Math.random() * a.length)];
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const pets = () => ctx.pets;

/** The first name on the list none of her pets of this species has. */
function freeName(spId) {
    const used = new Set((pets().mine() || []).filter(p => p.species === spId).map(p => p.nameIndex));
    const n = namesOf(spId).length;
    for (let i = 0; i < n; i++) if (!used.has(i)) return i;
    return 0;
}
const chipsOf = sp => [CHIPS.comes[sp.comes], sp.tricks ? CHIPS.tricks : CHIPS.home[sp.home]].filter(Boolean).map(t => `<span class="sp-eff">${t}</span>`).join(" ");
const pic = (sp, lk) => { const u = portrait(sp.id, lk.id); return u ? `<img class="pst-pic" src="${u}" alt="">` : svgMark(40); };

/** ✋ a pen: meet its animals (the card), maybe adopt one. */
export function meet(rt, penId) {
    const P = rt.data.pens[penId], lay = LAY[penId];
    if (!P || !pets() || !pets().live()) return Promise.resolve();
    const sp = P.sp, looks = looksOf(sp), names = namesOf(sp.id);
    let nameI = freeName(sp.id), got = null, cur = looks[0].id, field = null;
    // (the name on the button + what adopt() gets: what is in the field — a list name, or one she typed)
    const nameNow = () => { const st = field ? field.state() : null; return st ? st : { text: names[nameI] || sp.name, why: "", list: nameI }; };
    const nameKey = () => { const st = nameNow(); return st.text + "|" + st.why; };
    const nextName = () => { const used = new Set((pets().mine() || []).filter(p => p.species === sp.id).map(p => p.nameIndex)); for (let k = 1; k <= names.length; k++) { const i = (nameI + k) % names.length; if (!used.has(i)) return i; } return nameI; };
    const clerkSays = t => { const o = rt.byId.clerk; if (o && !rt.disposed) rt.bubble(t, o.p.obj, 3.0); };
    let shown = "";
    const lookNow = () => looks.find(l => l.id === cur) || looks[0];
    const asking = () => !!document.querySelector(".shops-card .dp-opt.confirm");
    const tiles = looks.map(lk => ({
        id: lk.id, kind: "pet", icon: pic(sp, lk), name: lk.name,
        price: () => lk.price,
        state: () => { const c = pets().canAdopt(sp.id, lk.id); return c.ok || c.why === "poor" ? "buy" : "na"; },
        tag: () => (pets().canAdopt(sp.id, lk.id).why === "full" ? "Full house" : ""),
        desc: () => chipsOf(sp),
        buy: () => {
            const st = nameNow();
            if (st.why) { if (field) { field.show(); H.setFocus(field.el); } return { ok: false, why: "name" }; }
            const r = pets().adopt(sp.id, { name: st.list >= 0 ? st.list : st.text, look: lk.id });
            if (r.ok) {
                got = { pet: r.pet, look: lk.id };
                kit.till();
                rt.timers.push({ once: true, t: 0.45, gate: false, fn: () => { if (cardOpen()) closeCard(true); } });
            }
            return r;
        },
    }));
    // THE BUTTON SAYS WHAT IT DOES: "Adopt Kugel · 900 (coin)" — a press asks ("Yes, adopt Kugel · 900"), the next one pays.
    // The name is its own small control beside it (the next name on the pet system's list).
    const coin = icon("coin", { size: 18 });
    const buttons = [{ id: "adopt", cls: "pst-adopt",
        label: () => { const lk = lookNow(), c = pets().canAdopt(sp.id, lk.id); return c.why === "full" ? "Ima: “Four is ENOUGH. Where would it sleep — in my oven?”" : `${asking() ? "Yes, adopt" : "Adopt"} <b>${esc(nameNow().why ? names[nameI] || sp.name : nameNow().text)}</b> · ${lk.price.toLocaleString("en-US")} ${coin}`; },
        action: () => press(cur) }];
    return rt.runMode({
        start() {
            camTo(rt, lay, THREE);        // (the lens goes to THAT animal: big, at its eye level; the card small underneath)
            P.want = cur;
            const el = openCard({
                title: `<span class="pst-t">${svgMark(18)} ${P.def.title || sp.name}</span>`, tiles, focus: cur,
                onFocus: id => { cur = id; P.want = id; tone(740, 0.05, "sine", 0.05, 990); },
                buttons,
                onPoor: () => clerkSays(L.poor),
            });
            if (el && el.classList) el.classList.add("pst-card", looks.length < 2 ? "pst-one" : "pst-many");
            // THE NAME: a field on this same card (type one, or 🎲 for the next name on the list)
            const dp = el && el.querySelector && el.querySelector(".dp");
            if (dp) {
                const box = document.createElement("div"); box.className = "pst-nm"; box.innerHTML = nameFieldHtml({ value: names[nameI] || "" }); dp.appendChild(box);
                field = bindNameField(box, { sp: sp.id, start: nameI, used: () => new Set((pets().mine() || []).filter(p => p.species === sp.id).map(p => p.nameIndex)),
                    soft: "Other players see it once it's been checked.", onChange: st => { if (st.list >= 0) nameI = st.list; }, onEnter: () => H.setFocus(el.querySelector('[data-spbtn="adopt"]')) });
                box.querySelector("#petsNmDice").addEventListener("click", () => tone(880, 0.04, "triangle", 0.05));
            }
        },
        update(r, dt, Pin) {
            const open = cardTick(Pin), key = cur + "|" + nameKey() + "|" + (open && asking() ? 1 : 0);
            if (open && key !== shown) { shown = key; repaint(); }       // (the button's words follow the look, the name, the ask)
            return !open;
        },
        stop() { if (cardOpen()) closeCard(true); if (!got || rt.disposed) { P.want = null; camBack(rt); } },
    }).then(() => (got && !rt.disposed ? walkOut(rt, P, got) : null));
}

/** It's hers: the gate swings, it comes out to her, the pen gets a new friend a little later. */
function walkOut(rt, P, got) {
    const lay = LAY[P.def.id], m = P.list.find(x => x.first && x.look === got.look && !x.gone) || P.list.find(x => !x.gone);
    const sp = P.sp, Lo = rt.lulu.obj;
    if (!m) return null;
    const from = { x: m.x, y: m.y, z: m.z }, comes = sp.comes;
    let t = 0;
    m.held = true;
    P.open = 3.2;
    rt.data.did = true;
    rt.burst({ x: from.x, y: from.y + 0.45, z: from.z }, ["#FF7A59", "#FF4F9A", "#FFFFFF"], 14, 1.6, 0.06);
    tone(659, 0.09, "triangle", 0.09); tone(880, 0.12, "triangle", 0.09, 0, 0.1); tone(1175, 0.2, "triangle", 0.09, 0, 0.22);
    const dur = comes === "heel" || comes === "aloof" ? 1.9 : 1.3;
    return rt.runMode({
        start() { camTo(rt, lay, THREE); rt.luluPose = { cheer: true }; },
        update(r, dt) {
            t += dt;
            const u = Math.min(1, t / dur), e = u * u * (3 - 2 * u), o = m.a.obj;
            // to her side (a little to her right, a step in front)
            const tx = Lo.position.x + Math.sin(Lo.rotation.y + 0.9) * 0.6, tz = Lo.position.z + Math.cos(Lo.rotation.y + 0.9) * 0.6;
            let x, y, z;
            if (comes === "heel" || comes === "aloof") {
                // out through the gate, then round to her
                const gx = lay.gate ? lay.gate.x : from.x, gz = lay.gate ? lay.gate.z + 0.45 : from.z;
                if (u < 0.45) { const k = u / 0.45; x = from.x + (gx - from.x) * k; z = from.z + (gz - from.z) * k; } else { const k = (u - 0.45) / 0.55; x = gx + (tx - gx) * k; z = gz + (tz - gz) * k; }
                y = from.y * (1 - e) + Math.sin(u * Math.PI) * (from.y > 0.5 ? 0.25 : 0);
                const dx = (u < 0.45 ? gx - from.x : tx - gx), dz = (u < 0.45 ? gz - from.z : tz - gz);
                o.rotation.y = Math.atan2(dx, dz);
                m.a.look(null); m.a.update(dt, { gait: "idle", wag: 1 });
            } else {
                // lifted over in an arc (a flight for the parrot)
                x = from.x + (tx - from.x) * e; z = from.z + (tz - from.z) * e;
                const ty = comes === "shoulder" ? 1.3 : 0.95;
                y = from.y + (ty - from.y) * e + Math.sin(u * Math.PI) * 0.5;
                o.rotation.y = Math.atan2(tx - from.x, tz - from.z);
                m.a.update(dt, { gait: comes === "shoulder" ? "fly" : sp.id === "goldfish" ? "swim" : "idle", mps: 0 });
            }
            o.position.set(x, y, z);
            return u >= 1;
        },
        stop() {
            rt.luluPose = null; camBack(rt);
            P.want = null;
            m.gone = true;
            addFollower(rt, { a: m.a, sp: sp.id, look: got.look, comes, pet: got.pet, isNew: true });
            // (the pen is never short: a new one of the same look pads in from the back a little later)
            rt.timers.push({ once: true, t: 7, gate: false, fn: () => { if (rt.disposed) return; const a = make(sp.id, got.look); rt.add(a.obj); a.obj.scale.setScalar(0.01); P.list.push(Object.assign({}, m, { a, gone: false, held: false, k: 0, grow: 0 })); } });
            const o = rt.byId.clerk;
            if (o) { rt.bubble(pick(L.adopted), o.p.obj, 3.2); if (o.p.act) o.p.act("thanks"); }
            H.toast(`${got.pet.name} is coming home with you`, "gold", { prio: 3, key: "petstore" });
            emit("petstore:adopt", { species: sp.id, look: got.look, name: got.pet.name, pet: got.pet });
        },
    });
}
export const adoptDebug = { freeName, chipsOf, LOOK };
