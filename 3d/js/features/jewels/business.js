// features/jewels/business.js — WHAT ELSE HE DOES, at the counter ("Talk to Mr. Karatnik"): sells back, lends on a piece, insures one (the small print is readable), looks at one through the loupe, tightens a clasp, engraves,
// hands back what turned up. She puts HER pieces on the little tray and picks one (mine()). Sums: rules.js. A day = a day she played.
import * as THREE from "three";
import { ctx, on, emit, hook, css } from "../../core/ctx.js";
import { wallet, saveSoon } from "../../core/save.js";
import { sfx, tone, noise } from "../interiors/fx.js";
import { pick } from "../interiors/engine.js";
import { buyExtra, canPay } from "../garage/buy.js";
import { checkText, tidyText } from "../accounts/rules.js";
import { addBusiness, say, bar, barOff, barKeys, BAR, force } from "./shop.js";
import { TOP, CZ } from "./shop-set.js";
import { S, on as live, has, here, worn, owned, give, lose, putOn, takeOff } from "./store.js";
import { loadPieces } from "./worn.js";
import { standOf } from "./show.js";
import { pieceOf, placeOf, WHO, FACE } from "./data.js";
import { B } from "./lines.js";
import * as R from "./rules.js";
import { NOTES } from "./box.js";
import { solid } from "./mirror.js";
const fmt = n => Math.round(n).toLocaleString("en-US"), fill = (t, o) => String(t).replace(/\{(\w+)\}/g, (m, k) => (o[k] != null ? o[k] : m)), ln = (l, o = {}) => fill(pick(l), o);
if (S.days == null) S.days = 0; if (!S.late) S.late = 0;
/** a letter in her Messages (he writes by hand; it takes him a day) */
export const letter = text => { try { if (ctx.phone && ctx.phone.inbox) ctx.phone.inbox.post({ thread: "karatnik", from: WHO.k, msg: text, emoji: "💎", color: FACE.k.color }); } catch (e) { console.warn("[jewels] letter", e); } };

// ── the day she played ──
const today = () => (ctx.realestate && ctx.realestate.today ? ctx.realestate.today() : Math.floor((Date.now() - new Date().getTimezoneOffset() * 60000) / 86400000));
export function newDay(d = today(), rnd = Math.random) {
    if (S.day === d) return false; const first = S.day == null; S.day = d; if (first) { saveSoon(); return true; } S.days++; const w = Object.values(worn());
    for (const f of DAY) try { f(); } catch (e) { console.error("[jewels] day", e); }
    for (const [id, o] of Object.entries(S.own)) {
        const p = pieceOf(id); if (!p) continue;
        if (o.at === "held") { const st = R.loanAt(S.days - o.since); if (st === "late" && !o.warned) { o.warned = 1; letter(fill(B.loan.late, { p: p.name, n: fmt(R.owedOn(p.price)) })); } if (st === "his") { lose(id, "loan"); letter(fill(B.loan.his, { p: p.name })); } }
        else if (o.at === "gone") { if (o.ins && S.days <= o.ins && S.days - o.since >= R.N.insure.wait && !o.paid2) { o.paid2 = 1; const n = R.paysOut(p.price); wallet.add(n); lose(id, "insurance"); letter(fill(B.insure.paid, { p: p.name, n: fmt(n) })); emit("jewels:claim", { id, n }); } else if (!o.found && S.days - o.since >= 1) { o.found = 1; if (o.fake || o.hot) lose(id, "gone"); else letter(fill(B.back.found, { p: p.name, n: fmt(R.backFor(p.price)) })); } }
        else { if (o.ins && S.days > o.ins) { delete o.ins; letter(fill(B.insure.over, { p: p.name })); } if (w.includes(id) && !o.loose && rnd() < R.N.loose.perDay) { o.loose = 1; o.tell = 1; } }
    } saveSoon(); return true;
}
let dayT = 0; hook("hud", dt => { if ((dayT += dt || 0) < 2) return; dayT = 0; if (live() && (ctx.state === "footRun" || ctx.state === "playing") && !ctx.paused) { newDay(); tellLoose(); } });
/** a clasp gone loose: she notices it herself, once */
function tellLoose() { if (ctx.state !== "footRun" || ctx.dialogOpen || !ctx.foot || ctx.foot.phase !== "walk" || !ctx.foot.say) return; for (const [id, o] of Object.entries(S.own)) if (o.tell && !o.at) { delete o.tell; saveSoon(); ctx.foot.say(ctx.foot.obj, fill(pick(B.loose), { p: pieceOf(id).name }), 3.2); return; } }
NOTES.push(id => { const o = S.own[id], l = []; if (!o) return ""; if (o.eng) l.push(`It says "${o.eng}".`); if (o.loose) l.push("The clasp is loose."); if (o.ins) l.push(`Insured for ${Math.max(0, o.ins - S.days)} more ${+(Math.max(0, o.ins - S.days)) === 1 ? "day" : "days"}.`); if (o.at === "held") l.push(`Mr. Karatnik has it until she pays ${fmt(R.owedOn(pieceOf(id).price))}.`); if (o.at === "gone") l.push("Somebody took it."); if (o.known === "glass") l.push("It's glass. Good glass."); if (o.hot) l.push(S.days - (o.got | 0) < R.N.hot.cool ? "Somebody is still looking for it." : "It has a history."); return l.join(" "); });

// ── her pieces on the little tray: pick one ──
const SZ = { n: 0.28, e: 0.12, h: 0.20, p: 0.11, b: 0.14, w: 0.14, r: 0.14 };
/** ids → the one she picks, or null. word(id) → what the bar says under its name; act: the button's word */
export async function mine(rt, ids, act, word) {
    const M = await loadPieces(); if (rt.disposed || !ids.length) return null; const cx = 1.35, step = Math.min(0.30, 1.9 / ids.length), g = new THREE.Group(), own = x => rt.own(x), bd = new THREE.Mesh(own(new THREE.BoxGeometry(ids.length * step + 0.14, 0.025, 0.36)), own(new THREE.MeshStandardMaterial({ color: "#2f4d63", roughness: 0.95 }))); bd.position.set(cx, 0.012, 0); g.add(bd); const x = i => cx - (i - (ids.length - 1) / 2) * step, st = ids.map((id, i) => { const s = standOf(M, id, Math.min(SZ[placeOf(id)], step * 0.95)); s.position.set(x(i), 0.025, 0); s.rotation.y = Math.PI; g.add(s); return s; }); g.position.set(0, TOP - 0.3, CZ - 0.02); rt.add(g);
    let i = 0, out = false, got = null, up = 0, t = 0; const cam = rt.set.camera, fov0 = cam.fov, to = new THREE.Vector3(), look = new THREE.Vector3(), paint = () => { const id = ids[i]; bar({ name: pieceOf(id).name, tag: "", line: word(id), nav: ids.length > 1, btns: [{ id: "this", label: act, main: true }, { id: "back", label: "‹ Not that" }] }, press); }, press = b => { if (out) return; if (b === "prev" || b === "next") { i = (i + (b === "next" ? 1 : -1) + ids.length) % ids.length; sfx.click(); return paint(); } if (b === "this") got = ids[i]; out = true; };
    await rt.runMode({ start() { paint(); solid(rt); rt.camFn = (r, dt, snap) => { const q = snap ? 1 : 1 - Math.exp(-dt * 5.5), port = innerHeight > innerWidth, d = port ? 0.95 : 0.82; to.set(x(i) + (port ? 0 : -0.08), TOP + 0.16 + d * 0.42, CZ - d); look.set(x(i) + (port ? 0 : -0.08), TOP + (port ? 0 : 0.08), CZ); cam.position.lerp(to, q); r.camLook.lerp(look, q); cam.lookAt(r.camLook); cam.fov += ((port ? 44 : 38) - cam.fov) * q; cam.updateProjectionMatrix(); return true; }; }, update(r, dt, P) { t += dt; up = out ? Math.max(0, up - dt * 5) : Math.min(1, up + dt * 3.5); g.position.y = TOP - 0.3 * (1 - up) ** 2; if (out && up <= 0) return true; st.forEach((s, j) => { const k = j === i ? 1.16 : 1; s.scale.setScalar(s.scale.x + (k - s.scale.x) * Math.min(1, dt * 9)); s.rotation.y = Math.PI + (j === i ? Math.sin(t) * 0.35 : 0); }); const a = barKeys(P); if (a === "focus") paint(); else if (a) press(a); return false; }, stop() { rt.camFn = null; cam.fov = fov0; cam.updateProjectionMatrix(); barOff(); g.removeFromParent(); } });
    return rt.disposed ? null : got;
}
const pay = (id, n) => canPay(n, "jewels") && buyExtra("jewels", id, n).ok, ask = async (rt, line, opts) => rt.choose(WHO.k, line, opts, { ...FACE.k, person: rt.byId.k }), sigh = rt => { tone(300, 0.7, "sine", 0.05, 170); noise(0.7, 0.035, 700); if (rt.byId.k) rt.byId.k.p.act("sigh"); };
const box = () => owned().map(p => p.id).filter(here), rec = id => S.own[id], P = id => pieceOf(id);
/** he holds it to the light: what he sees. The first look at a piece that's glass is a scene (crooked.js answers it) */
export const LOOK = [], DAY = []; const louped = async (rt, id, what) => { for (const f of LOOK) { const r = await f(rt, id, what); if (r) return r; } return null; };

export const act = {
    async sell(rt) {
        const id = await mine(rt, box(), "Sell this one", i => (rec(i).paid > 0 ? fill(B.sell.word, { n: fmt(P(i).price) }) : B.sell.other)); if (!id) return; sigh(rt); const seen = await louped(rt, id, "sell"); if (seen === "stop") return; const o = rec(id); if (!o) return; const n = o.hot ? R.hotFor(P(id).price, S.days - (o.got | 0)) : R.sellFor(P(id).price, { loose: !!o.loose, glass: o.known === "glass" }), k = await ask(rt, `${ln(o.hot ? B.sell.hot : o.known === "glass" ? B.sell.glass : B.sell.offer, { n: fmt(n) })}`, [`Sell it · ${fmt(n)} 💰`, "‹ I'll keep it"]); if (k !== 0) return say(rt, pick(B.sell.kept)); lose(id, "sold"); wallet.add(n); sfx.coin(); emit("jewels:sold", { id, n }); return say(rt, ln(B.sell.done));
    },
    async loan(rt) {
        const id = await mine(rt, box().filter(i => rec(i).known !== "glass"), "Leave this one", i => fill(B.loan.word, { n: fmt(R.loanOf(P(i).price)), back: fmt(R.owedOn(P(i).price)), d: R.N.loan.days })); if (!id) return; sigh(rt); if (await louped(rt, id, "loan") === "stop" || !rec(id)) return; const n = R.loanOf(P(id).price), k = await ask(rt, ln(B.loan.offer, { n: fmt(n), back: fmt(R.owedOn(P(id).price)), d: R.N.loan.days }), [`Take the ${fmt(n)} coins`, "‹ No, thank you"]); if (k !== 0) return say(rt, pick(B.loan.no)); takeOff(placeOf(id), "loan"); Object.assign(rec(id), { at: "held", since: S.days, warned: 0 }); saveSoon(); wallet.add(n); sfx.coin(); emit("jewels:loan", { id, n }); return say(rt, ln(B.loan.done));
    },
    async redeem(rt) {
        const l = owned().map(p => p.id).filter(i => rec(i).at === "held"), id = l.length > 1 ? await mine(rt, l, "This one, please", i => fill(B.loan.back, { n: fmt(R.owedOn(P(i).price)) })) : l[0]; if (!id) return; const n = R.owedOn(P(id).price), k = await ask(rt, ln(B.loan.ready, { p: P(id).name, n: fmt(n) }), [`Pay him · ${fmt(n)} 💰`, "‹ Not today"]); if (k !== 0) return; if (!pay(id, n)) { sfx.deny(); return say(rt, pick(B.poor)); } delete rec(id).at; delete rec(id).since; saveSoon(); putOn(id, "back"); sfx.clink(); return say(rt, ln(B.loan.home));
    },
    async insure(rt) {
        const id = await mine(rt, box().filter(i => !rec(i).ins && rec(i).known !== "glass"), "Insure this one", i => fill(B.insure.word, { n: fmt(R.premiumOf(P(i).price)), pays: fmt(R.paysOut(P(i).price)) })); if (!id) return; if (await louped(rt, id, "insure") === "stop" || !rec(id)) return; const n = R.premiumOf(P(id).price); for (let read = false; ;) { const k = await ask(rt, read ? pick(B.insure.after) : ln(B.insure.offer, { n: fmt(n), pays: fmt(R.paysOut(P(id).price)) }), [`Sign · ${fmt(n)} 💰`, "Read the small print", "‹ No, thank you"]); if (k === 1) { read = true; await smallPrint(rt, P(id)); continue; } if (k !== 0) return say(rt, pick(B.insure.no)); break; } if (!pay(id, n)) { sfx.deny(); return say(rt, pick(B.poor)); } rec(id).ins = S.days + R.N.insure.days; saveSoon(); sfx.click(); emit("jewels:insured", { id, n }); return say(rt, ln(B.insure.done));
    },
    async look(rt) {
        const id = await mine(rt, box(), "Look at this one", i => (rec(i).loose ? B.look.loose : B.look.word)); if (!id) return; tone(1200, 0.12, "sine", 0.05, 1700); if (await louped(rt, id, "look") === "stop" || !rec(id)) return; if (rec(id).known === "glass") return say(rt, pick(B.look.glass)); if (!rec(id).loose) return say(rt, ln(B.look.fine)); const n = R.repairOf(P(id).price), k = await ask(rt, ln(B.look.fix, { n: fmt(n) }), [`Fix the clasp · ${fmt(n)} 💰`, "‹ Leave it"]); if (k !== 0) return say(rt, pick(B.look.left)); if (!pay(id, n)) { sfx.deny(); return say(rt, pick(B.poor)); } delete rec(id).loose; delete rec(id).tell; saveSoon(); for (let i = 0; i < 4; i++) tone(1700, 0.03, "square", 0.04, 900, i * 0.13); return say(rt, ln(B.look.done));
    },
    async engrave(rt) {
        const id = await mine(rt, box().filter(i => P(i).engrave || /^[nbwr]/.test(i)), "Engrave this one", i => (rec(i).eng ? `It says "${rec(i).eng}" now.` : B.eng.word)); if (!id) return; const text = await write(rt, id); if (!text) return say(rt, pick(B.eng.no)); const n = S.freeEng ? 0 : R.engraveOf(text), k = await ask(rt, ln(B.eng.offer, { t: text, n: fmt(n) }), [n ? `Engrave it · ${fmt(n)} 💰` : "Engrave it (he owes you one)", "‹ Never mind"]); if (k !== 0) return; if (!pay(id, n)) { sfx.deny(); return say(rt, pick(B.poor)); } rec(id).eng = text; S.freeEng = 0; saveSoon(); for (let i = 0; i < 7; i++) tone(900 + (i % 3) * 180, 0.05, "sawtooth", 0.022, 700, i * 0.09); emit("jewels:engraved", { id }); return say(rt, ln(B.eng.done, { t: text }));
    },
    async back(rt) {
        const l = owned().map(p => p.id).filter(i => rec(i).at === "gone" && rec(i).found), id = l.length > 1 ? await mine(rt, l, "That one", i => fill(B.back.word, { n: fmt(R.backFor(P(i).price)) })) : l[0]; if (!id) return; const n = R.backFor(P(id).price), k = await ask(rt, ln(B.back.offer, { p: P(id).name, n: fmt(n) }), [`Buy it back · ${fmt(n)} 💰`, "‹ Not today"]); if (k !== 0) return say(rt, pick(B.back.no)); if (!pay(id, n)) { sfx.deny(); return say(rt, pick(B.poor)); } for (const q of ["at", "since", "found"]) delete rec(id)[q]; saveSoon(); putOn(id, "back"); sfx.fanfare(); emit("jewels:back", { id, by: "karatnik" }); return say(rt, ln(B.back.done));
    },
};
addBusiness({ id: "back", order: 5, when: () => owned().some(p => S.own[p.id].at === "gone" && S.own[p.id].found), label: () => "Get back what was stolen", run: act.back });
// (what he holds is a row on Mr. Zeitlin's card, so she sees it with everything else she owes. Never a line of the statement: it's HER choice whether the piece comes home)
on("boot", () => { try { if (ctx.highlife && ctx.highlife.addBill) ctx.highlife.addBill({ id: "jewels", lines: () => [], billed() { }, rows: () => (live() ? owned().filter(p => S.own[p.id].at === "held").map(p => { const d = R.N.loan.days + R.N.loan.grace - (S.days - S.own[p.id].since); return [`${p.name} · at the jeweler's`, `${fmt(R.owedOn(p.price))} brings it home · ${d > 0 ? `${d} day${d === 1 ? "" : "s"} left` : "the last day"}`]; }) : []) }); } catch (e) { console.warn("[jewels] bills", e); } });
addBusiness({ id: "redeem", order: 8, when: () => owned().some(p => S.own[p.id].at === "held"), label: () => "Pay back a loan", run: act.redeem });
addBusiness({ id: "look", order: 20, when: () => box().length > 0, label: "Have a piece looked at", run: act.look });
addBusiness({ id: "engrave", order: 30, when: () => box().some(i => /^[nbwr]/.test(i)), label: "Have a piece engraved", run: act.engrave });
addBusiness({ id: "insure", order: 40, when: () => box().some(i => !S.own[i].ins && S.own[i].known !== "glass"), label: "Insure a piece", run: act.insure });
addBusiness({ id: "loan", order: 50, when: () => box().some(i => S.own[i].known !== "glass"), label: "Borrow money on a piece", run: act.loan });
addBusiness({ id: "sell", order: 60, when: () => box().length > 0, label: "Sell a piece back", run: act.sell });

// ── the two papers ──
css("jewels-paper", `.jw-paper { position: fixed; inset: 0; z-index: 60; display: flex; align-items: center; justify-content: center; background: rgba(12, 8, 6, .5); font-family: Georgia, serif; } .jw-paper > div { background: #fffdf5; color: #2c2416; width: min(460px, 92vw); max-height: 88vh; overflow: auto; border-radius: 6px; padding: 20px 22px 16px; box-shadow: 0 14px 40px rgba(0,0,0,.5); transform: rotate(-.6deg); animation: jwPap .26s ease-out both; }
@keyframes jwPap { from { opacity: 0; transform: translateY(40px) rotate(2deg); } } .jw-paper h4 { margin: 0 0 8px; font-size: 20px; text-align: center; letter-spacing: .04em; } .jw-paper ol { margin: 0 0 14px; padding-left: 22px; } .jw-paper li { margin: 5px 0; font-size: 14.5px; line-height: 1.3; } .jw-paper li.tiny { font-size: 12px; opacity: .85; }
.jw-paper button { display: block; width: 100%; min-height: 46px; border: 0; border-radius: 12px; margin-top: 8px; background: #0f3d33; color: #f0d070; font: 700 16px var(--font); cursor: pointer; } .jw-paper button.q { background: #e5d9bd; color: #33261a; } .jw-paper input { width: 100%; box-sizing: border-box; font: 700 24px Georgia, serif; text-align: center; padding: 10px 8px; border: 2px solid #c9a227; border-radius: 10px; background: #fff8e2; color: #3a2a10; letter-spacing: .06em; } .jw-paper .why { min-height: 1.4em; margin: 6px 0 0; font-size: 13.5px; text-align: center; color: #9b2c2c; } body.tv .jw-paper > div { width: 720px; font-size: 24px; } body.tv .jw-paper li { font-size: 22px; } body.tv .jw-paper li.tiny { font-size: 18px; }`);
/** a paper on the counter: body html, buttons; → which (−1 = put down). keys(P) while it's up */
function paper(rt, html, btns, live2 = null) { let got = null; const e = document.createElement("div"); e.className = "jw-paper"; e.innerHTML = `<div role="dialog">${html}${btns.map((b, i) => `<button data-p="${i}" class="${i ? "q" : ""}">${b}</button>`).join("")}</div>`; e.addEventListener("click", v => { const b = v.target.closest("[data-p]"); if (b) got = +b.dataset.p; }); e.addEventListener("pointerdown", v => v.stopPropagation()); return rt.runMode({ up: false, start() { document.body.append(e); if (live2 && live2.start) live2.start(e); }, update(r, dt, P) { if (live2 && live2.tick) live2.tick(e, got); if (got == null && P.confirm && !(document.activeElement && document.activeElement.tagName === "INPUT" && !P.confirm)) got = 0; else if (got == null && P.back) got = -1; if (got === 0 && live2 && live2.ok && !live2.ok(e)) got = null; return got != null; }, stop() { if (live2 && live2.stop) live2.stop(e); e.remove(); } }).then(() => got); }
const smallPrint = (rt, p) => paper(rt, `<h4>NEBECH MUTUAL</h4><ol>${B.insure.print.map((s, i) => `<li class="${i > 3 ? "tiny" : ""}">${fill(s, { p: p.name, pays: fmt(R.paysOut(p.price)), d: R.N.insure.days })}</li>`).join("")}</ol>`, ["I read it"]);
/** what she wants on it: ≤ 18 letters, the usernames' word lists (accounts/rules.js) → the text or null */
export const engraveOk = t => { const s = tidyText(t); if (!s) return { ok: false, why: "He's waiting." }; const why = checkText(s, R.N.engrave.max); return why === "" ? { ok: true, text: s } : { ok: false, why: why === "short" ? "Three letters, at least. He has his pride." : why === "rude" || why === "contact" || why === "staff" ? pick(B.eng.bad) : "Letters and numbers. Gold is not a phone." }; };
async function write(rt, id) { if (force.engrave) { const q = engraveOk(force.engrave); return q.ok ? q.text : null; } let text = null; const k = await paper(rt, `<h4>${pieceOf(id).name}</h4><input maxlength="${R.N.engrave.max}" autocomplete="off" spellcheck="false" value="${(S.own[id].eng || "LULU").replace(/"/g, "&quot;")}"><p class="why"></p>`, ["That's what I want", "‹ Never mind"], { start(e) { const i = e.querySelector("input"); for (const n of ["keydown", "keyup", "keypress"]) i.addEventListener(n, v => { v.stopPropagation(); if (n === "keydown" && v.key === "Enter") e.querySelector('[data-p="0"]').click(); }); setTimeout(() => { try { i.focus(); i.select(); } catch (x) { /* */ } }, 60); }, ok(e) { const q = engraveOk(e.querySelector("input").value); if (!q.ok) { e.querySelector(".why").textContent = q.why; sfx.deny(); return false; } text = q.text; return true; } }); return k === 0 ? text : null; }
export const businessDebug = { act, mine, newDay, R, engraveOk, letter }; void has; void give; void BAR; void on;
