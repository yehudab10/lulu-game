// features/jerusalem/list.js — 🧺 DODAH RUCHIE'S SHUK LIST (ci/jlm3 landing 3). Ruchie (features/ilhotel's couch, her ✋
// menu through ctx.ruchieBiz — AGENTS rule 13) hands her a list of three + her purse (₪60: RUCHIE's shekels, never coins).
// In Machane Yehuda each thing on it has a stall with a vendor out front (people.js puts one at every other stall): ✋ →
// HAGGLE — pay what he asks, a fair offer, a cheeky one, or walk away slowly (he may call her back). The Friday crush:
// dearer, and one cheeky offer is all the patience anyone has. She CARRIES it (a shopping bag in her hand) back up to
// Ruchie's — with eggs on the list, jumping cracks them. Ruchie counts the change: the first list → a jar of her pickles
// to bring home to Ima (do.js › gifts). Every list after: a new list, the same game.
import * as THREE from "three";
import { ctx, on, emit } from "../../core/ctx.js";
import { say, choose } from "../../core/dialog.js";
import { toWorld } from "../town/plan.js";
import { shukState, shabbosIL } from "./clock.js";
import { LIST, RUCHIE_TEXT, RUCHIE_CALL } from "./dolines.js";

const pick = a => a[Math.floor(Math.random() * a.length)];
const inJlm = () => !!(ctx.town && ctx.town.active && ctx.town.id === "jerusalem");
const LS = { S: null, done: null, bag: null, cracks: 0, said: 0 };
const crushNow = () => { try { return shukState() === "crush"; } catch (e) { return false; } };
const openNow = () => { try { const s = shukState(); return s === "open" || s === "crush"; } catch (e) { return true; } };
const itemOf = id => LIST.items.find(i => i.id === id);

/** do.js wires it: S = its save (S.list), done(id, info) marks a thing done. */
export function initList(S, done) { LS.S = S; LS.done = done; }
const cur = () => (LS.S && LS.S.list) || null;
const left = () => { const L = cur(); return L ? L.items.filter(id => !L.got[id]) : []; };
const names = ids => ids.map(id => { const i = itemOf(id); return `${i.icon} ${i.name}`; }).join(", ").replace(/, ([^,]*)$/, " and $1");

/** A new list: n things (eggs or challah sometimes), Ruchie's purse. */
export function newList(R = Math.random) {
    const pool = LIST.items.map(i => i.id), out = [];
    while (out.length < LIST.n && pool.length) out.push(pool.splice(Math.floor(R() * pool.length), 1)[0]);
    LS.S.list = { items: out, got: {}, paid: {}, purse: LIST.purse, asked: {}, t: Date.now() };
    LS.cracks = 0;
    emit("jlmdo:list", { phase: "take", items: out });
    return LS.S.list;
}

// ── Ruchie's menu (ilhotel's couch: ctx.ruchieBiz) ──
const biz = {
    offer: P => !!(P && /ruchie/.test(P.id || "")),
    label: () => { const L = cur(); return !L ? LIST.take : left().length ? LIST.still : LIST.bring; },
    async act(rt, who, o) {
        const L = cur();
        if (!L) {
            const l = newList();
            await rt.say(who, LIST.give(names(l.items)), o);
            if (!rt.disposed) await rt.say(who, !openNow() ? LIST.closed : crushNow() ? LIST.crush : "Go! Machane Yehuda — the tram, two stops. Come back with everything.", o);
            return;
        }
        if (left().length) return rt.say(who, LIST.missing(names(left())), o);
        return handIn(t => rt.say(who, t, o));
    },
};
/** Everything on the list → Ruchie: the change, the reaction, the pickles (the first time). sayFn(text) → promise. */
export async function handIn(sayFn = t => say("Dodah Ruchie", t, { emoji: "💜", color: "#6A1B9A" })) {
    const L = cur();
    if (!L || left().length) return false;
    const asked = L.items.reduce((s, id) => s + (L.asked[id] || itemOf(id).price), 0), paid = L.items.reduce((s, id) => s + (L.paid[id] || 0), 0);
    const saved = Math.max(0, asked - paid), change = L.purse;
    const first = !(LS.S.done && LS.S.done.list);
    LS.S.list = null; dropBag();
    LS.S.listSaved = Math.max(LS.S.listSaved || 0, saved);
    emit("jlmdo:list", { phase: "done", saved, change });
    await sayFn(first ? LIST.done(saved, change) : LIST.again(saved, change));
    LS.done("list", { gift: first ? "pickles" : null, saved });
    return true;
}

// ── the stalls on the list (the shuk lane's own geometry: shuk.js; vendors out front: people.js) ──
const VENDOR_X = [{ x: -14, s: -1 }, { x: -30, s: 1 }, { x: -50, s: -1 }, { x: -72, s: 1 }];
let SLOTS = null;
/** Where each list item's seller stands (local), the same stalls every time: the vendors people.js puts out front. */
export function slots() {
    if (SLOTS) return SLOTS;
    const lane = ctx.jerusalem && ctx.jerusalem.debug && ctx.jerusalem.debug.shuk && ctx.jerusalem.debug.shuk.lane();
    if (!lane) return null;
    const out = [];
    let n = 0;
    for (const s of [-1, 1]) for (let x = lane.x1 - 1.7; x >= lane.x0 + 1.7; x -= 3.4, n++) {
        if (VENDOR_X.some(v => v.s === s && Math.abs(v.x - x) < 2) || n % 2) continue;
        out.push({ x: x + 0.4, z: lane.z + s * (lane.front + 1.6), s, sx: x, sz: lane.z + s * (lane.front + 0.4) });
    }
    // (spread along the lane, both sides: the 2nd, 5th, 8th… vendor)
    SLOTS = {};
    LIST.items.forEach((it, i) => { SLOTS[it.id] = out[Math.min(out.length - 1, 1 + i * 3)]; });
    return SLOTS;
}
on("town:leave", () => { SLOTS = null; });

function stallSpot(it) {
    return {
        r: 2.2, short: "HAGGLE",
        pos() {
            const L = cur();
            if (!L || L.got[it.id] || !L.items.includes(it.id) || !inJlm() || ctx.state !== "footRun" || ctx.dialogOpen || !openNow()) return null;
            const sl = slots(); if (!sl || !sl[it.id]) return null;
            const w = toWorld(sl[it.id].x, sl[it.id].z, {});
            return { x: w.x, z: w.z };
        },
        label: () => LIST.label(it),
        act: () => { haggle(it.id); },
    };
}
on("boot", () => { if (ctx.foot && ctx.foot.addSpot) for (const it of LIST.items) ctx.foot.addSpot(stallSpot(it)); (ctx.ruchieBiz || (ctx.ruchieBiz = [])).push(biz); });

// ── 📞 her number: in Contacts once she has texted, while Lulu is in Jerusalem — what's left on the list, and where she lives ──
export function ruchieSays() {
    if (shabbosIL()) return ctx.il.restSay(RUCHIE_CALL.shabbos);
    return cur() ? (left().length ? RUCHIE_CALL.left(names(left())) : RUCHIE_CALL.bring) : openNow() ? RUCHIE_CALL.open : RUCHIE_CALL.shut;
}
const HER_PIN = "ilhotel:jerusalem:ruchie";
on("boot", () => {
    if (!ctx.community || !ctx.community.addContact) return;
    ctx.community.addContact({ id: "ruchie", icon: RUCHIE_TEXT.emoji, name: "Dodah Ruchie", tag: RUCHIE_CALL.tag, color: RUCHIE_TEXT.color,
        when: () => inJlm() && !!(LS.S && LS.S.led) && !(ctx.G && ctx.G.mode === "dina"),
        render(el) {
            const pin = ctx.pins && ctx.pins.get && ctx.pins.get(HER_PIN);
            el.innerHTML = `<div class="lp-note">${RUCHIE_TEXT.emoji} <b>Dodah Ruchie</b><br>${ruchieSays()}</div>${pin ? `<button class="btn lp-row" id="jlRuchie"><span class="lp-av">📍</span><span class="lp-tx"><b>${RUCHIE_CALL.go}</b></span></button>` : ""}`;
            const b = el.querySelector("#jlRuchie");
            if (b) b.addEventListener("click", () => { ctx.pins.ping(HER_PIN); if (ctx.phone && ctx.phone.closePhone) ctx.phone.closePhone(); });
        } });
});

/** ✋ at a stall on the list: the haggle. io (tests) { choose, say } defaults to the dialog. → "got" | "walked" | "poor" | null. */
export async function haggle(id, io = null) {
    const L = cur(), it = itemOf(id);
    if (!L || !it || L.got[id] || !L.items.includes(id)) return null;
    const crush = crushNow();
    const o = { emoji: it.icon, color: "#8D6E63" };
    const ch = io ? io.choose : (t, opts) => choose(it.seller, t, opts, o);
    const sy = io ? io.say : t => say(it.seller, t, o);
    const p0 = Math.round(it.price * (crush ? 1.25 : 1)), floor = Math.round(p0 * (crush ? 0.85 : 0.68));
    L.asked[id] = p0;
    let ask = p0, patience = crush ? 0 : 2, called = false, text = LIST.ask(it, ask, crush);
    for (let round = 0; round < 8; round++) {
        const low = Math.max(1, Math.round(ask * 0.55)), fair = Math.max(1, Math.round(ask * 0.8));
        const opts = [LIST.pay(ask)], acts = ["pay"];
        if (ask > floor) { opts.push(LIST.offer(fair, "fair"), LIST.offer(low, "low")); acts.push("fair", "low"); }
        opts.push(LIST.walk); acts.push("walk");
        const i = await ch(text, opts);
        const a = acts[i];
        if (i < 0 || a == null) return null;
        if (a === "pay") {
            if (ask > L.purse) { await sy(LIST.poor); text = LIST.ask(it, ask, crush); continue; }
            return buy(L, it, ask, sy);
        }
        if (a === "walk") {
            if (!called && patience >= 0 && ask > floor) { called = true; ask = floor + (crush ? 0 : 1); text = LIST.callBack(ask); continue; }
            await sy(LIST.bye);
            return "walked";
        }
        const offer = a === "fair" ? fair : low;
        if (offer >= floor) { await sy(pick(LIST.accept)); if (offer > L.purse) { await sy(LIST.poor); return "poor"; } return buy(L, it, offer, sy); }
        patience--;
        if (patience < 0) { ask = Math.max(floor, Math.round((ask + offer) / 2) + 1); text = LIST.final(ask); const j = await ch(text, [LIST.pay(ask), LIST.walk]); if (j === 0 && ask <= L.purse) return buy(L, it, ask, sy); await sy(LIST.bye); return "walked"; }
        ask = Math.max(floor, Math.round((ask + offer) / 2) + (a === "low" ? 2 : 0));
        text = a === "low" ? LIST.insulted(ask) : LIST.counter(ask);
    }
    return null;
}
async function buy(L, it, price, sy) {
    L.purse -= price; L.paid[it.id] = price; L.got[it.id] = true;
    holdBag();
    emit("jlmdo:list", { phase: "buy", id: it.id, price });
    const rest = left();
    await sy(LIST.got(it, price) + (rest.length ? ` Still to get: ${names(rest)}.` : " That's everything — up to Ruchie's!"));
    return "got";
}

// ── carrying: a shopping bag in her hand; with eggs in it, a jump cracks them (two cracks → back to the egg man) ──
function holdBag() {
    const F = ctx.foot && ctx.foot.debug && ctx.foot.debug.F, arm = F && F.lulu && F.lulu.limbs && F.lulu.limbs.Arm_R;
    if (!arm || (LS.bag && LS.bag.parent === arm)) return;
    if (!LS.bag) {
        const g = new THREE.Group(); g.name = "JlmShuk_bag";
        const m = new THREE.MeshStandardMaterial({ color: "#FAFAFA", roughness: 0.9 }), m2 = new THREE.MeshStandardMaterial({ color: "#E53935", roughness: 0.8 });
        const body = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.3, 0.14), m); body.position.y = -0.2; g.add(body);
        const top = new THREE.Mesh(new THREE.SphereGeometry(0.06, 6, 4), m2); top.position.set(0.05, -0.03, 0); g.add(top);
        g.position.set(0, -0.5, 0.06);
        LS.bag = g;
    }
    arm.add(LS.bag);
}
function dropBag() { if (LS.bag && LS.bag.parent) LS.bag.parent.remove(LS.bag); }
on("foot:jump", () => {
    const L = cur();
    if (!L || !L.got.eggs || !inJlm()) return;
    LS.cracks++;
    const me = ctx.foot && ctx.foot.obj;
    if (LS.cracks >= 2) { L.got.eggs = false; L.purse += 0; LS.cracks = 0; if (me) ctx.foot.say(me, LIST.broke, 3.2); emit("jlmdo:list", { phase: "eggs" }); return; }
    if (me) ctx.foot.say(me, pick(LIST.eggs), 2.4);
});
// (on foot again in Jerusalem with bags still to carry: back in her hand; gone from her hand anywhere else)
on("town:enter", e => { if (e && e.town === "jerusalem" && cur() && Object.values(cur().got).some(Boolean)) setTimeout(() => { try { holdBag(); } catch (x) { /* */ } }, 600); });
on("town:leave", () => dropBag());

export const listDebug = { LS, cur, left, slots, newList, haggle, handIn, biz, holdBag, bag: () => !!(LS.bag && LS.bag.parent) };
