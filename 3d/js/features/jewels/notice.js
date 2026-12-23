// features/jewels/notice.js — PEOPLE NOTICE what she's wearing (by its price tag: nobody on the street has a loupe): the one behind a counter is suddenly nice, Ima asks who paid, Mrs. next door counts the carats out loud,
// a passer looks twice, the doormen on Gelt Street stand up straighter. Lines only, never coins; once a day for each room and each set; nothing in a shul, a school, a hospital, a court.
import { ctx, on, hook } from "../../core/ctx.js";
import { pick } from "../interiors/engine.js";
import { saveSoon } from "../../core/save.js";
import { NOTICE } from "./lines.js";
import { S, on as live, code, shine, carats, worn } from "./store.js";
const SHOPS = /shop|store|clothes|market|pizza|bakery|makolet|deal|realt|broker|grill|goat|salon|cinema|bank$|^bank|lobby|phonestore/i, NEVER = /shul|school|hospital|court|police|precinct|yeshiva|beis|jail|prison|kollege|jewels|playgroup/i, BEHIND = /own|clerk|keep|cash|sell|teller|maitre|barkeep|guide|recept|shimmy|zissy|yanky|counter|boss|manager|concierge|vendor|baker/i;
const fill = (t, c) => t.replace(/\{c\}/g, c), count = () => { const c = carats(); return c < 1 ? "Half a carat" : `${Math.round(c)} carat${Math.round(c) === 1 ? "" : "s"}`; };
function once(key) { const d = S.days | 0, k = key + "|" + code(); if (!S.nt || S.nt.d !== d) S.nt = { d, k: [] }; if (S.nt.k.includes(k)) return false; S.nt.k.push(k); if (S.nt.k.length > 40) S.nt.k.shift(); saveSoon(); return true; }
export const LOG = [];
on("interior:enter", e => {
    const rt = e && e.rt || (window.__interiors && window.__interiors.room) || null; if (!live() || shine() < 2) return; import("../interiors/engine.js").then(m => { const r = rt || m.current(); if (!r || !r.def || NEVER.test(r.def.id)) return; const ima = r.def.id === "luluHome", shop = !ima && SHOPS.test(r.def.id); if (!ima && !shop) return; const go = n => { if (r.disposed || !live()) return; const q0 = ima ? r.byId.ima : null, far = q0 && Math.hypot(q0.p.obj.position.x - r.lulu.obj.position.x, q0.p.obj.position.z - r.lulu.obj.position.z) > 4.6; if (far) return void r.wait(1.2).then(() => go(n)); if (r.busy || r.mode || ctx.dialogOpen) { if (n) r.wait(3).then(() => go(n - 1)); return; } const q = ima ? r.byId.ima || r.people.find(p => /ima/i.test(p.id)) : r.people.find(p => BEHIND.test(p.id) || p.p.idleRole === "clerk"); if (!q || (q.pose && q.pose.lie) || !once(r.def.id)) return; const l = pick(NOTICE[ima ? "ima" : "shop"][Math.min(4, shine())]); q.p.lookAt(r.lulu.obj.position.x, r.lulu.obj.position.z, 4); if (!q.pose.sit) q.p.act(shine() > 3 ? "flinch" : ima ? "facepalm" : "thanks"); r.bubble(l, q.p.obj, 3.4, { hold: true }); LOG.push([r.def.id, q.id, l]); }; r.wait(3.6).then(() => go(4)); }).catch(() => { });
});
let t = 0, next = 25, door = 0, heavy = false;
hook("hud", dt => {
    if ((t += dt || 0) < 0.5) return; const d = t; t = 0; if (!live() || ctx.state !== "footRun" || ctx.dialogOpen || !ctx.foot || ctx.foot.phase !== "walk" || ctx.foot.chasing) return; const me = ctx.foot.pos, s = shine(); if (!me || !s) return;
    // the doormen of Gelt Street
    door -= d; const W = ctx.wallst && ctx.wallst.on && ctx.wallst.debug.out.OUT, D = W && W.doormen; if (D && s >= 3) for (const m of D) { const o = m.p.obj, w = ctx.manhattan.toWorld(o.position.x, o.position.z), near = Math.hypot(w.x - me.x, w.z - me.z) < 6; const k = near ? 1.05 : 1; o.scale.y += (k - o.scale.y) * 0.5; if (near && door <= 0 && once("door:" + m.d.id)) { door = 20; ctx.foot.say(o, pick(NOTICE.doorman[Math.min(4, s)]), 3); LOG.push(["door", m.d.id]); } }
    if (worn().h === "h4" && !heavy) { heavy = true; setTimeout(() => { try { if (ctx.state === "footRun" && ctx.foot.phase === "walk") ctx.foot.say(ctx.foot.obj, pick(NOTICE.heavy), 2.8); } catch (e) { /* she left */ } }, 4000); }
    if (s < 2 || (next -= d) > 0) return; next = 6; const H = ctx.homes; if (!H || !H.pedNear) return; const q = H.pedNear(me.x, me.z, 7, p => p.look !== "kid" && !/dog|scooter|stroller|bike|mail/.test(p.type || "")); if (!q) return; next = 70 + Math.random() * 60; const home = ctx.town && ctx.town.active && ctx.town.def && ctx.town.def.id === "midwood" && q.look === "woman" && Math.random() < 0.6, l = fill(pick(NOTICE[home ? "neighbor" : "street"][Math.min(4, s)]), count()); try { q.face(me.x, me.z, 3.4); q.say(l, 3.2, "nice"); LOG.push(["street", l]); } catch (e) { /* walked on */ }
});
export const noticeDebug = { LOG, once, count, soon: () => { next = 0; } };
