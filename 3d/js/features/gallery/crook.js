// features/gallery/crook.js — 🪣 THE CROOKED SIDE OF NU.: Zlata, who mops there and paints better than the walls, will copy anything on them. A copy can hang at home (nobody
// can tell, it's better), be passed off as real (Mr. Nu may look closely; Leopold Plotz III never does, his insurance man does), or be swapped in while Mr. Nu reads: hers on
// the wall, the real one in the van, until somebody notices the elbows are correct. The critic takes envelopes. Charges through ctx.law, the paper through ctx.scandal,
// what people think through ctx.react; every number in rules.js › CROOK. A thing without papers never fetches more than CROOK.pass.cap: a gamble, not a living.
import { ctx, css, on, emit } from "../../core/ctx.js";
import { input, glyph } from "../../input.js";
import { wallet, saveSoon } from "../../core/save.js";
import * as H from "../../hud.js";
import { tone } from "../interiors/fx.js";
import { PIECE, PIECES, ARTISTS, NU, PLOTZ, BLECH, ZLATA, C, CHARGES } from "./data.js";
import { S, take, lose, real } from "./own.js";
import { draw, HG, choosePiece } from "./hang.js";
import { ask, step as marketStep, MK } from "./market.js";
import * as R from "./rules.js";

const K = R.CROOK, fmt = n => Math.round(n).toLocaleString("en-US"), pick = a => a[Math.floor(Math.random() * a.length)];
for (const [k, d] of [["pass", { late: 0, ever: 0, at: 0 }], ["swapped", {}], ["order", null], ["claims", 0], ["claimAt", 0], ["lull", 0]]) if (S[k] === undefined) S[k] = d; if (!S.pass.by) S.pass.by = {};
export const CK = { force: {}, sw: null };
const roll = k => (CK.force[k] != null ? CK.force[k] : Math.random());
on("boot", () => { try { if (ctx.law && ctx.law.addCharge) for (const c of CHARGES) ctx.law.addCharge(Object.assign({ name: c.key }, c)); } catch (e) { console.warn("[gallery] charges", e); } });
/** The law hears of it, the paper prints it, people remember. */
export function wanted(i, head = null) { try { if (ctx.law && ctx.law.addWarrant) ctx.law.addWarrant([CHARGES[i].key]); } catch (e) { console.warn("[gallery] warrant", e); } if (head) try { if (ctx.scandal && ctx.scandal.open) ctx.scandal.open({ who: "lulu", head, size: 2, src: "gallery" }); } catch (e) { console.warn("[gallery] story", e); } try { if (ctx.react && ctx.react.did) ctx.react.did("breakin", { crooked: 1 }, [], "street"); } catch (e) { /* nobody saw */ } emit("gallery:caught", { charge: CHARGES[i].key }); }
export const pay = n => { const k = Math.min(wallet.coins, Math.round(n)); if (k > 0) { wallet.spend(k); H.toast(`−${fmt(k)} 💰`, "red"); } return k; };

// ── passing one off ──
/** Her clock in steps, with the part of the one that's running. */
export const now = () => (S.steps | 0) + Math.min(0.99, (S.acc || 0) / (R.TUNE.stepMin * 60));
const late = () => R.cooled(S.pass.late, now() - (S.pass.at || 0)), same = by => { const q = S.pass.by[by]; return q ? R.cooled(q[0], now() - q[1], K.pass.tauSame) : 0; };
/** How likely somebody looks closely at this one today. */
export const risk = o => R.passP(late(), same(PIECE[o.id].by));
/** What he says before a number is on the table, when he has seen too many of hers lately (she can still walk). → a line | null */
export const wary = o => (risk(o) < K.pass.warm ? null : same(PIECE[o.id].by) > 0.6 ? C.warySame(ARTISTS[PIECE[o.id].by].name) : pick(C.wary));
export async function passed(rt, o, who, name = NU.name) {
    const by = PIECE[o.id].by, p = risk(o), plotz = name === PLOTZ.name; await rt.say(name, `${pick(C.looks)} ${C.noPapers}`, who); S.pass.by[by] = [same(by) + 1, now()]; S.pass.late = late() + 1; S.pass.ever++; S.pass.at = now(); saveSoon();
    if (roll("pass") >= p) { await rt.say(name, pick(C.fine), who); emit("gallery:passed", { id: o.id }); return true; }
    lose(o); pay(K.pass.fine); wanted(0, C.headForge); if (HG.place) draw(); await rt.say(name, plotz ? C.caughtPlotz : C.caughtNu, who); return false;
}

// ── Zlata ──
const Z = { emoji: ZLATA.emoji, color: ZLATA.color };
export function zlata(rt) { rt.person("zlata", "npcWoman", { x: -7.7, z: -5.5, ry: 0.9 }, { name: ZLATA.name, colors: { Top: "#00796B", Bottom: "#37474F", Hair: "#8E8A84" } }); rt.hot({ id: "zlata", who: "zlata", track: true, r: 1.2, label: "💬 The woman with the mop", action: talk }); }
async function talk(rt) {
    const w = Object.assign({ person: rt.byId.zlata }, Z), say = l => rt.say(ZLATA.short, l, w); if (S.order && S.order.visit !== S.visits) { const id = S.order.id; S.order = null; take(id, R.copyPrice(PIECE[id].price), { fake: 1, van: 0, f: 0 }); await say(C.ready(PIECE[id].title)); await rt.say("Lulu", C.lulu, { emoji: "💁‍♀️" }); return say(C.better); } if (S.order) return say(C.wet);
    if (!S.zlata) { await say(pick(C.hello)); const i = await rt.choose(ZLATA.short, "Nu?", [C.spot, C.nothing], w); if (i !== 0) return; S.zlata = 1; saveSoon(); await say(C.spotSay[0]); await say(C.spotSay[1]); }
    if (S.pass.ever && !rt.disposed) await say(late() > 0.45 ? C.tipWait : pick(C.tip)); const i = await rt.choose(ZLATA.short, S.pass.ever ? C.soldCopy : C.ask, [C.copy, "Never mind"], w); if (i !== 0 || rt.disposed) return; const list = PIECES.filter(p => p.by !== "house" && p.id !== "bench").map((p, k) => ({ u: -1 - k, id: p.id })), u = await choosePiece(rt, list, C.which), q = list.find(x => x.u === u); if (!q || rt.disposed) return; const n = R.copyPrice(PIECE[q.id].price), j = await rt.choose(ZLATA.short, C.price(PIECE[q.id].title, fmt(n)), [`Pay her · ${fmt(n)} 💰`, "Never mind"], w); if (j !== 0) return; if (!wallet.spend(n)) return say("You don't have it. I mop floors and I have it."); H.toast(`−${fmt(n)} 💰`, "red"); S.order = { id: q.id, visit: S.visits }; saveSoon(); return say(C.ordered);
}

// ── the swap: hold on while he reads ──
css("gallery-swap", `
#artSwap { position: fixed; z-index: 9; left: 50%; bottom: max(18px, env(safe-area-inset-bottom)); transform: translate(-50%, 20px); opacity: 0; pointer-events: none; transition: opacity .2s, transform .2s; display: flex; align-items: center; gap: 14px; }
#artSwap.on { opacity: 1; pointer-events: auto; transform: translate(-50%, 0); } body:has(#artSwap.on) #stickZone { visibility: hidden; } #artSwap button { font: 800 17px var(--font); border: 3px solid #2B1B2E; border-radius: 18px; min-height: 58px; padding: 8px 18px; background: #FFF8EE; color: #2B1B2E; box-shadow: 0 4px 0 #2B1B2E; touch-action: none; user-select: none; -webkit-user-select: none; white-space: nowrap; }
#artSwap .hold { background: linear-gradient(90deg, #FF4F9A var(--p, 0%), #FFF8EE var(--p, 0%)); } #artSwap .eye { width: 66px; height: 66px; border-radius: 50%; background: #FFF8EE; border: 3px solid #2B1B2E; display: grid; place-items: center; transition: background .12s; } #artSwap .eye svg { width: 74%; } #artSwap.watch .eye { background: #FFCDD2; } #artSwap .lid { transition: transform .12s; transform-origin: 20px 20px; transform: scaleY(.08); } #artSwap.watch .lid { transform: none; }
@media (max-width: 480px) { #artSwap { gap: 7px; } #artSwap button { font-size: 13px; padding: 7px 8px; min-height: 54px; } #artSwap .eye { width: 48px; height: 48px; flex: none; } #artSwap .glyph { display: none; } } body.tv #artSwap button { font-size: 25px; }
`);
const box = document.createElement("div"); box.id = "artSwap"; box.innerHTML = `<div class="eye"><svg viewBox="0 0 40 40"><g class="lid"><path d="M4 20Q20 4 36 20Q20 36 4 20Z" fill="#fff" stroke="#2B1B2E" stroke-width="2.6"/><circle cx="20" cy="20" r="6.500" fill="#37474F"/></g></svg></div><button class="hold"></button><button class="no"></button>`; document.body.appendChild(box); const btn = box.querySelector(".hold"), no = box.querySelector(".no"); let held = false, out = false; btn.addEventListener("pointerdown", e => { e.preventDefault(); held = true; }); for (const ev of ["pointerup", "pointercancel"]) window.addEventListener(ev, () => { held = false; }); no.addEventListener("click", () => { out = true; });
/** The alarm sleeps (features/computer's Nudnik sang to it): for ONE swap she hears the page turn sooner, has a little longer to let go, and nothing rings: no guard, and nobody to call. */
export const lull = () => { S.lull = 1; saveSoon(); return true; };
/** → "done" | "seen" | "left". He reads (2.4–4.4 s), he looks up (1.1–2 s) with half a second's warning: the page turns. */
export function hold(rt) {
    const soft = !!S.lull, on_guard = !!(rt.byId && rt.byId.guard), W = CK.sw = { soft, p: 0, watch: false, t: 1.4 + Math.random(), warn: false, seen: 0, res: "left", age: 0 }; held = out = false; return new Promise(res => rt.runMode({
        orbit: false, up: false, start() { btn.innerHTML = `${C.swapHint} ${glyph("interact")}`; no.innerHTML = `Walk away ${glyph("back")}`; box.classList.add("on"); },
        update(r, dt, P) { W.age += dt; W.t -= dt; if (!W.watch && !W.warn && W.t < (soft ? 1.15 : 0.55)) { W.warn = true; tone(900, 0.05, "triangle", 0.09, 420); tone(700, 0.08, "triangle", 0.07, 300, 0.07); } if (W.t <= 0) { W.watch = !W.watch; W.warn = false; W.t = W.watch ? 1.1 + Math.random() * 0.9 : (on_guard ? 1.8 : 2.4) + Math.random() * (on_guard ? 1.4 : 2); box.classList.toggle("watch", W.watch); } const on_ = W.age > 0.4 && (held || input.interactHeld || CK.force.hold); if (on_) { if (W.watch) { W.seen += dt; if (W.seen > (soft ? 0.6 : 0.28)) { W.res = "seen"; return true; } } else { W.seen = 0; W.p += dt; if (Math.floor(W.p * 5) !== Math.floor((W.p - dt) * 5)) tone(170 + W.p * 30, 0.04, "square", 0.035, 120); } } else W.seen = 0; btn.style.setProperty("--p", Math.min(100, W.p / K.swap.hold * 100) + "%"); if (W.p >= K.swap.hold) { W.res = "done"; return true; } return out || P.back; },
        stop() { box.classList.remove("on", "watch"); CK.sw = null; res(W.res); },
    }));
}
/** The alarm rings and its guard comes, running, from the door. He stays for the visit, and everybody reads faster with him there. */
async function ring(rt) {
    for (let i = 0; i < 9; i++) tone(i % 2 ? 780 : 1040, 0.11, "square", 0.06, 0, i * 0.13); emit("gallery:alarm", {}); if (rt.byId.guard) return rt.byId.guard; const D = rt.spots.door, me = rt.lulu.obj.position, rec = rt.person("guard", "npcMan", { x: D.x, z: D.z + 0.3, ry: 0 }, { name: C.guard.name, collide: false, faceLulu: false, colors: { Top: "#2F4A7C", Bottom: "#1F2A44", Hair: "#8E8A84" } }), o = rec.p.obj; rt.bubble(C.guard.run, o, 2.2);
    // (he runs AT her: seen from her own eyes)
    const L = rt.lulu.obj, vis = L.visible, was = rt.camFn; L.visible = false; rt.camFn = () => { const c = rt.set.camera, up = c.aspect < 1; c.position.set(me.x, 1.72, me.z); c.lookAt(o.position.x, up ? 1.25 : 1.35, o.position.z); const f = up ? 62 : 46; if (c.fov !== f) { c.fov = f; c.updateProjectionMatrix(); } c.updateMatrixWorld(); return true; };
    try {
        // (round the art, not through it: straight on, else a little to one side and he keeps to that side; with no way at all, on he goes)
        let side = 1; const free = (x, z) => { const w = { x, z }; rt.collide(w, 0.3); return Math.hypot(w.x - x, w.z - z) < 0.02; };
        for (let i = 0; i < 260 && !rt.disposed; i++) {
            const dx = me.x - o.position.x, dz = me.z - o.position.z, d = Math.hypot(dx, dz), to = Math.atan2(dx, dz); if (d < 1.75) break;
            const st = Math.min(0.13, d - 1.7), turn = [0, 0.5, -0.5, 1, -1, 1.5, -1.5].find(a => free(o.position.x + Math.sin(to + a * side) * 0.5, o.position.z + Math.cos(to + a * side) * 0.5)) || 0, h = to + turn * side;
            if (turn) side = Math.sign(turn * side); o.position.x += Math.sin(h) * st; o.position.z += Math.cos(h) * st; o.rotation.y = h; rec.pose.walk = 3; await rt.wait(0.001);
        }
        rec.pose.walk = 0; o.rotation.y = Math.atan2(me.x - o.position.x, me.z - o.position.z); await rt.wait(0.7);
    } finally { if (!rt.disposed) { rt.camFn = was; L.visible = vis; } } return rec;
}
/** Her copy of this one, in her bag. */
export const copyOf = id => S.own.find(o => o.id === id && o.fake && !o.k && !o.van) || null;
export async function swap(rt, id) {
    const nu = rt.byId.nu, A = rt.data.nuAt, w = Object.assign({ person: nu }, { emoji: NU.emoji, color: NU.color }); if (nu && A) { nu.p.obj.position.set(A.x, 0, A.z); nu.p.obj.rotation.y = A.ry; } let r = await hold(rt); if (rt.disposed || r === "left") return; const soft = !!S.lull; if (soft) { S.lull = 0; saveSoon(); } if (r === "seen") { const G = soft ? null : await ring(rt), g = l => rt.say(C.guard.name, l, { emoji: "💂", color: "#2F4A7C", person: G }); if (rt.disposed) return; if (G) await g(C.guard.hello); await rt.say(NU.name, C.seen, w); const i = await rt.choose("Lulu", "He's looking right at me.", [C.straight, "Never mind"], { emoji: "💁‍♀️" }); if (i !== 0 || S.straight === S.visits) { const f = copyOf(id); if (i === 0 && f) { lose(f); if (soft) { await rt.say(NU.name, C.asleep, w); return; } pay(K.pass.fine); wanted(1, C.head); await rt.say(NU.name, C.swapCaught, w); await g(C.guard.out); if (!rt.disposed) rt.leave(); } return; } S.straight = S.visits; saveSoon(); await rt.say(NU.name, C.straightOk, w); if (G) await g(C.guard.stay); return; }
    const f = copyOf(id); if (!f) return; lose(f); take(id, 0, { hot: 1, van: 1, at: S.steps | 0 }); S.swapped[id] = S.steps | 0; saveSoon(); tone(190, 0.05, "square", 0.1, 90); emit("gallery:swapped", { id }); return rt.say("Lulu", C.swapDone, { emoji: "💁‍♀️" });
}
/** Every step somebody may finally look at the copy: likelier while the real one hangs on her wall. */
on("gallery:step", () => { for (const id of Object.keys(S.swapped)) { const o = S.own.find(q => q.id === id && q.hot); if (!o || S.steps - S.swapped[id] > K.swap.forget) { delete S.swapped[id]; saveSoon(); continue; } if (roll("found") >= (o.k ? K.swap.hung : K.swap.hidden)) continue; delete S.swapped[id]; lose(o); saveSoon(); if (HG.place) draw(); wanted(1, C.head); try { if (ctx.phone && ctx.phone.text) ctx.phone.text({ from: `🧐 ${NU.name}`, need: true, emoji: "🎨", msg: C.foundOut, dur: 4.6 }); } catch (e) { /* the paper has it */ } emit("gallery:found", { id }); } });

// ── an envelope for the critic ──
export async function envelope(rt, person) {
    const w = { emoji: BLECH.emoji, color: BLECH.color, person }, by = [...new Set(S.own.filter(o => real(o) && !PIECE[o.id].post && PIECE[o.id].by !== "house").map(o => PIECE[o.id].by))].slice(0, 4), n = K.envelope.n; if (!by.length) return rt.say(BLECH.name, C.envelopeNone, w); const i = await rt.choose(BLECH.name, C.envelopeAsk, [...by.map(a => ARTISTS[a].name), "Never mind"], w); if (i < 0 || i >= by.length) return; if (!wallet.spend(n)) return rt.say(BLECH.name, "This is empty. I'll review that.", w); H.toast(`−${fmt(n)} 💰`, "red"); S.env = { by: by[i], bad: roll("envelope") < K.envelope.p, at: S.steps | 0 }; saveSoon(); return rt.say(BLECH.name, C.envelopeYes, w);
}
/** Her column comes out with the next step: she wept, or the envelope did. */
on("gallery:step", () => { const e = S.env; if (!e) return; S.env = null; saveSoon(); MK.force = { by: e.by, id: e.bad ? "joke" : "rave", f: e.bad ? K.envelope.down : K.envelope.up }; if (e.bad) wanted(3, C.headBlech); marketStep(); });

// ── what her computer remembers (features/computer, when it's there: ctx.computer.evidence): a note when she got away with it, once; a court that punished it makes ours old news ──
const note = (what, weight) => { try { ctx.computer?.evidence?.add({ what, weight, by: "gallery", fed: false }); } catch (e) { console.warn("[gallery] evidence", e); } };
on("gallery:passed", () => note("One painting, sold as two", 1));
on("gallery:swapped", () => note("Two receipts for one painting", 2));
on("gallery:claim", e => { if (e && e.fraud) note("A stolen painting, by the front door", 2); });
on("law:verdict", e => { if (!e || (e.verdict !== "fine" && e.verdict !== "jail") || !(e.charges || []).some(c => CHARGES.some(q => q.key === (c && c.key || c)))) return; try { ctx.computer?.evidence?.answered("gallery"); } catch (x) { console.warn("[gallery] evidence", x); } });
