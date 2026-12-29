// features/careers/famnet.js — 🤝 FRIENDS IN THE FAMILY + OPT-IN TURF, the LIVE half (roadmap 64 stage 6, slice 5; plan
// §19.3 + §19.6). The rules are famfriends.js (pure, Node-tested); this file gathers the truth on THIS device and moves a few
// small messages on the 🎉 group's own wire (ctx.party.setX("fam", …) — client-only, no server table).
//
//   NAME — a Don picks her family's name in 📱 › her blocks (a list; never typed); friends see it, nobody else
//   🤝 MAKE HER FAMILY — a Don within 3 m of a FRIEND in her group (who's in no family) → the friend's ✋ "🤝 JOIN …" for 20 s
//       → her yes → both saves keep it (her: the Don's fid; the Don: her fid). Leaving is free, any time (📱).
//   🟪 TURF — both Dons switch it on in 📱 (a change waits 10 minutes, both ways). Then, standing on a block within 4 m of each
//       other: ✋ "🍽️ SIT-DOWN WITH …" → the other's ✋ "🍽️ SIT DOWN" → three picked answers EACH, on each device (the same
//       seeded table) → each sends her count → the same result on both: the winner gets STANDING (family service points),
//       the block takes the winner's colour on the loser's map. No coins, no items, nothing from anyone's save.
// Never in Dina's mode, abroad, on Shabbos / Yom Tov, inside a home or any room, in a lobby activity, offline.
import { ctx, on, hook, emit } from "../../core/ctx.js";
import { saveSoon } from "../../core/save.js";
import { choose, say } from "../../core/dialog.js";
import * as H from "../../hud.js";
import * as FF from "./famfriends.js";
import { S, live, has, rank, addSp, env, now } from "./engine.js";
import { TS, blockAt } from "./blocks.js";

export const FN = { force: {}, log: [], inv: null, out: null, sd: null, stats: { invites: 0, joined: 0, sitdowns: 0, won: 0, lost: 0, tie: 0 } };
const log = (ev, d = {}) => { FN.log.push(Object.assign({ ev, t: Math.round(performance.now()) }, d)); if (FN.log.length > 60) FN.log.shift(); };
export const F = () => { const ts = TS(); if (!ts.fam || ts.fam.v !== 1) ts.fam = FF.cleanFam(ts.fam); return ts.fam; };
const on_ = () => { try { return live("mafia") && !(ctx.G && ctx.G.mode === "dina"); } catch (e) { return false; } };      // (a friend needs no role to be family; a Don is rank 5 — inviteWhy)
const P = () => ctx.party;
const inGroup = () => !!(P() && P().active && P().connected);
const myFid = () => { try { return (ctx.friends && ctx.friends.me) || ""; } catch (e) { return ""; } };
const friendFid = fid => { try { return !!(fid && ctx.friends && ctx.friends.list.some(f => f.f === fid)); } catch (e) { return false; } };
const blockedFid = fid => { try { return !!(fid && ctx.friends && ctx.friends.blocked.some(b => b.f === fid)); } catch (e) { return false; } };
const myPos = () => (ctx.foot && ctx.foot.active && ctx.foot.pos) || null;
const onFoot = () => ctx.state === "footRun" && !!(ctx.foot && ctx.foot.active);
const busy = () => !!FN.sd;
export function place() {
    if (FN.force.place != null) return FN.force.place;
    const e = env();
    return FF.placeWhy({ dina: e.dina, region: e.abroad ? "il" : "us", shabbos: e.shabbos, home: ctx.state === "interior", lobby: e.party, online: inGroup(), group: inGroup() });
}
const turfOn = () => FF.turfNow(F(), now(), busy());

// ── the group: who's here, with their family card ──
export function peers() {
    const out = [];
    if (!inGroup()) return out;
    for (const u of P().players) {
        if (u.me) continue;
        const q = P().peer(u.uid), rc = P().remoteCar(u.uid), x = (q && q.x) || {}, c = x.fam || {};
        out.push({ uid: u.uid, label: u.name, fid: x.fid || "", friend: friendFid(x.fid), blocked: blockedFid(x.fid), fam: c, don: !!c.d, turf: !!c.t, inFamily: c.n != null,
            x: rc ? rc.x : 0, z: rc ? rc.z : 0, shown: !!(rc && rc.shown), foot: !!(rc && rc.foot) });
    }
    return out;
}
const near = (p, r) => { const m = myPos(); return !!(m && p.shown && p.foot && Math.hypot(p.x - m.x, p.z - m.z) <= r); };

// ── what I send ──
const X = { i: null, y: null, s: null, sy: null, r: null };
let sentKey = "";
function publish(force = false) {
    if (!inGroup()) { sentKey = ""; return; }          // (the next group hears it anew)
    const f = F(), fam = on_() && f.don ? { n: f.name >= 0 ? f.name : undefined, d: FF.isDon(f) ? 1 : undefined, of: FF.isDon(f) ? undefined : f.don, t: turfOn() ? 1 : undefined } : {};
    for (const k in X) if (X[k]) fam[k] = X[k];
    const v = Object.keys(fam).length ? fam : null, key = JSON.stringify(v);
    if (key !== sentKey || force) { sentKey = key; try { P().setX("fam", v); } catch (e) { /* */ } }
}
function send(k, payload) { X[k] = payload; publish(true); setTimeout(() => { if (X[k] === payload) { X[k] = null; publish(true); } }, 6000); }
const AID = () => Math.random().toString(36).slice(2, 10).toUpperCase();

// ── 🤝 make her family ──
export function inviteTarget() {
    if (!on_() || place() || !onFoot() || !FF.isDon(F()) || FN.out) return null;
    return peers().find(p => near(p, 3) && !FF.inviteWhy(F(), rank("mafia"), p)) || null;
}
export function invite(p) {
    const why = p ? FF.inviteWhy(F(), rank("mafia"), p) : "nobody";
    if (why) { H.toast(L.inviteNo[why] || L.inviteNo.other, "", { key: "fam" }); log("inviteNo", { why }); return false; }
    FN.out = { aid: AID(), uid: p.uid, fid: p.fid, t0: performance.now(), label: p.label };
    send("i", [FN.out.aid, p.uid, F().name]);
    FN.stats.invites++;
    log("invite", { to: p.uid });
    H.toast(L.asked(p.label), "", { key: "fam" });
    return true;
}
function onInvite(p, aid, nameIdx) {
    if (FN.inv && FN.inv.aid === aid) return;
    if (!on_() || place() || F().don || p.blocked || !p.friend || !p.don) { log("inviteIgnored"); return; }
    FN.inv = { aid, uid: p.uid, fid: p.fid, name: nameIdx, label: p.label, t0: performance.now() };
    log("invited", { from: p.uid });
    H.toast(L.invited(p.label, FF.FF.names[nameIdx] || "her family"), "", { key: "fam", prio: 1, sec: FF.FF.askS });
}
export function join() {
    const i = FN.inv;
    if (!i || performance.now() - i.t0 > FF.FF.askS * 1000) return false;
    FN.inv = null;
    FF.accept(F(), i.fid, i.name, true);
    saveSoon();
    send("y", [i.aid, i.uid]);
    FN.stats.joined++;
    log("joined", { don: i.fid });
    H.toast(L.joined(FF.FF.names[i.name] || "the family"), "", { key: "fam", prio: 1 });
    emit("careers:family", { a: "joined" });
    return true;
}
function onYes(p, aid) {
    const o = FN.out;
    if (!o || o.aid !== aid || o.uid !== p.uid) return;
    FN.out = null;
    FF.addMember(F(), o.fid);
    saveSoon();
    log("member", { fid: o.fid });
    H.toast(L.welcome(o.label), "", { key: "fam", prio: 1 });
    emit("careers:family", { a: "member" });
}

// ── 🍽️ the sit-down between two player families ──
export function rivalTarget() {
    if (!on_() || place() || !onFoot() || FN.sd || !FF.isDon(F())) return null;
    const me = { don: true, turf: turfOn() };
    return peers().find(p => near(p, FF.FF.reach) && !FF.contestWhy(me, p, F(), now())) || null;
}
function blockHere() { const m = myPos(); try { return m && ctx.town && ctx.town.id ? blockAt(ctx.town.id, m.x, m.z) : null; } catch (e) { return null; } }
export function callSitDown(p) {
    const b = FN.force.block ? { id: FN.force.block, name: FN.force.block } : blockHere();
    if (!b) { H.toast(L.noBlock, "", { key: "fam" }); return false; }
    const why = FF.contestWhy({ don: FF.isDon(F()), turf: turfOn() }, p, F(), now());
    if (why) { H.toast(L.sdNo[why] || L.sdNo.other, "", { key: "fam" }); log("sdNo", { why }); return false; }
    FN.sd = { sid: AID(), uid: p.uid, fid: p.fid, label: p.label, block: b.id, bname: b.name, t0: performance.now(), mine: null, theirs: null, caller: true, started: false };
    send("s", [FN.sd.sid, p.uid, b.id]);
    log("sdCall", { to: p.uid, block: b.id });
    H.toast(L.sdCalled(p.label), "", { key: "fam" });
    return true;
}
function onSdCall(p, sid, block) {
    if (FN.sd && FN.sd.sid === sid) return;
    if (FN.sd || !on_() || place() || !FF.isDon(F())) return;
    const why = FF.contestWhy({ don: true, turf: turfOn() }, p, F(), now());
    if (why) { log("sdIgnored", { why }); return; }
    FN.sd = { sid, uid: p.uid, fid: p.fid, label: p.label, block: String(block || "").slice(0, 6), bname: block, t0: performance.now(), mine: null, theirs: null, caller: false, started: false, asked: true };
    log("sdAsked", { from: p.uid });
    H.toast(L.sdAsked(p.label), "", { key: "fam", prio: 1, sec: FF.FF.askS });
}
export function sitDown() {
    const s = FN.sd;
    if (!s || !s.asked || s.started) return false;
    s.started = true;
    send("sy", [s.sid, s.uid]);
    play(s);
    return true;
}
function onSdYes(p, sid) { const s = FN.sd; if (!s || s.sid !== sid || !s.caller || s.started) return; s.started = true; play(s); }
const seedOf = sid => [...sid].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);
async function play(s) {
    log("sdPlay", { sid: s.sid });
    let wins = 0;
    if (FN.force.picks) wins = FN.force.picks.filter(Boolean).length;
    else {
        const rounds = rounds3(seedOf(s.sid));
        for (const r of rounds) {
            const opts = r.a.map(a => a[0]);
            let k = -1;
            try { k = await choose(L.table, r.q.replace("{n}", s.label || "the other Don"), opts, { emoji: "🍽️" }); } catch (e) { k = -1; }
            if (k != null && k >= 0 && r.a[k] && r.a[k][1]) wins++;
        }
    }
    s.mine = Math.min(3, wins);
    send("r", [s.sid, s.uid, s.mine]);
    settleSd();
}
function onResult(p, sid, n) { const s = FN.sd; if (!s || s.sid !== sid || p.uid !== s.uid) return; s.theirs = Math.max(0, Math.min(3, n | 0)); settleSd(); }
function settleSd() {
    const s = FN.sd;
    if (!s || s.mine == null || s.theirs == null) return;
    FN.sd = null;
    const res = FF.contestResult(s.mine, s.theirs);
    const out = FF.contestApply(F(), s.block, s.fid, res, now());
    if (out.sp) addSp("mafia", out.sp);
    saveSoon();
    FN.stats.sitdowns++; FN.stats[res]++;
    log("sdDone", { res, mine: s.mine, theirs: s.theirs, sp: out.sp });
    emit("careers:turf", { a: "sitdown", res, block: s.block });
    H.toast(L.sdRes[res](s.label, out.sp), "", { key: "fam", prio: 1 });
    try { const B = ctx.careers && ctx.careers.debug && ctx.careers.debug.blocks; B && B.redrawMap && B.redrawMap(); } catch (e) { /* */ }
}
/** Three rounds for a player sit-down (seeded by the call: the same table on both screens). */
const PVP_SD = [
    { q: "{n} pushes a plate of kugel across the table. \"Ours. Try it.\" You:", a: [["🥄 \"Delicious. Ours is better.\"", 1], ["🙅 \"I'm on a diet\"", 0], ["🐦 Feed it to the pigeons", 0]] },
    { q: "\"This block's been ours since Tuesday.\" You:", a: [["🧾 \"Since WEDNESDAY. We have the receipt.\"", 1], ["😭 \"That's so sad\"", 0], ["📣 \"Says who?!\"", 0]] },
    { q: "{n} cracks a walnut. Slowly. You:", a: [["🥜 Crack two. With one hand. It hurts. You don't show it.", 1], ["😨 Flinch", 0], ["🍽️ Eat the walnut", 0]] },
    { q: "Aunt Frumie, knitting by the window: \"Somebody offer somebody a herring already.\" You:", a: [["🐟 Offer the herring. Graciously.", 1], ["🙄 \"Not now, Aunt Frumie\"", 0], ["🧶 Steal her yarn", 0]] },
    { q: "\"You know who you're talking to?\"", a: [["🙂 \"{n}. Your mother says hi.\"", 1], ["😶 \"No…?\"", 0], ["🏃 Leave", 0]] },
];
function rounds3(seed) { let a = seed || 7; const rnd = () => { a = (a * 1664525 + 1013904223) >>> 0; return a / 4294967296; }; const pool = PVP_SD.slice(), out = []; while (out.length < 3) out.push(pool.splice(Math.floor(rnd() * pool.length), 1)[0]); return out; }

// ── the wire ──
function read() {
    if (!inGroup()) return;
    const me = P().uid;
    for (const p of peers()) {
        const c = p.fam;
        if (c.i && c.i[1] === me) onInvite(p, String(c.i[0]), c.i[2] | 0);
        if (c.y && c.y[1] === me) onYes(p, String(c.y[0]));
        if (c.s && c.s[1] === me) onSdCall(p, String(c.s[0]), String(c.s[2] || ""));
        if (c.sy && c.sy[1] === me) onSdYes(p, String(c.sy[0]));
        if (c.r && c.r[1] === me) onResult(p, String(c.r[0]), c.r[2]);
    }
}
let acc = 0;
hook("hud", dt => {
    if (!on_()) return;
    if ((acc += dt || 0.016) < 0.25) return;
    acc = 0;
    publish(); read();
    const t = performance.now();
    if (FN.inv && t - FN.inv.t0 > FF.FF.askS * 1000) { FN.inv = null; log("invLapsed"); }
    if (FN.out && t - FN.out.t0 > FF.FF.askS * 1000) { H.toast(L.noAnswer(FN.out.label), "", { key: "fam" }); FN.out = null; }
    if (FN.sd && !FN.sd.started && t - FN.sd.t0 > FF.FF.askS * 1000) { log("sdLapsed"); FN.sd = null; }
    if (FN.sd && FN.sd.started && FN.sd.mine != null && t - FN.sd.t0 > 120000) { log("sdGone"); FN.sd = null; }    // (the other Don left the table: nothing happens)
});

// ── ✋ the spots ──
const INVITE_SPOT = { r: 3, pos() { const p = inviteTarget(); FN.it = p; return p ? { x: p.x, z: p.z } : null; }, label: () => (FN.it ? L.inviteRow(FN.it.label) : null), act: () => invite(FN.it) };
const JOIN_SPOT = { r: 99, short: "JOIN", pos() { const i = FN.inv, m = myPos(); return i && m && performance.now() - i.t0 < FF.FF.askS * 1000 ? { x: m.x, z: m.z } : null; }, label: () => (FN.inv ? L.joinRow(FF.FF.names[FN.inv.name] || "the family") : null), act: () => join() };
const SD_SPOT = { r: FF.FF.reach, pos() { const p = rivalTarget(); FN.rt = p; return p ? { x: p.x, z: p.z } : null; }, label: () => (FN.rt ? L.sdRow(FN.rt.label) : null), act: () => callSitDown(FN.rt) };
const SDYES_SPOT = { r: 99, short: "SIT", pos() { const s = FN.sd, m = myPos(); return s && s.asked && !s.started && m ? { x: m.x, z: m.z } : null; }, label: () => (FN.sd ? L.sdYesRow(FN.sd.label) : null), act: () => sitDown() };
on("boot", () => { if (ctx.foot && ctx.foot.addSpot) for (const sp of [INVITE_SPOT, JOIN_SPOT, SD_SPOT, SDYES_SPOT]) ctx.foot.addSpot(sp); });

// ── 📱 (inside her blocks' "owned" row — blocks.js calls this): the family's name, turf, leaving ──
export const famName = () => FF.nameOf(F());
export function phoneHtml(top = false) {
    if (!on_()) return "";
    const f = F(), don = FF.isDon(f), r = rank("mafia");
    if (!f.don && r < 5) return "";
    const turfTxt = f.turfNext != null ? L.turfPending(f.turfNext, Math.max(1, Math.ceil((f.turfAt - now()) / 60000))) : turfOn() ? L.turfOnTxt : L.turfOffTxt;
    const BTN = 'class="btn" style="flex:none;width:auto;min-width:0;padding:6px 14px;font-size:.9em;margin:4px 0 0"';
    const item = (txt, k, lbl) => `<div style="padding:6px 4px"><div>${txt}</div><div style="text-align:right"><button ${BTN} data-fam="${k}">${lbl}</button></div></div>`;
    return `<div class="fam-box" style="${top ? "margin-bottom:10px;padding-bottom:8px;border-bottom" : "margin-top:12px;padding-top:8px;border-top"}:1px solid rgba(0,0,0,.12)">`
        + (don || !f.don ? item(`🤝 ${f.name >= 0 ? `<b>${FF.nameOf(f)}</b> · ${FF.size(f)} at the table` : L.unnamed}`, "name", f.name >= 0 ? L.rename : L.nameIt)
            + (f.name >= 0 ? item(`🎨 ${turfTxt}`, "turf", (f.turfNext != null ? f.turfNext : turfOn()) ? L.turfOff : L.turfOn) : "")
            : item(`🤝 ${L.memberOf(FF.nameOf(f) || "a friend's family")}`, "leave", L.leave))
        + `</div>`;
}
export function phoneWire(el) {
    el.querySelectorAll("button[data-fam]").forEach(b => b.addEventListener("click", () => {
        const f = F(), k = b.dataset.fam;
        if (k === "name") FF.nameFamily(f, (f.name + 1) % FF.FF.names.length);
        if (k === "turf") FF.turfChoose(f, !(f.turfNext != null ? f.turfNext : turfOn()), now());
        if (k === "leave") FF.leave(f);
        saveSoon(); log("phone", { k });
        const box = el.querySelector(".fam-box"); if (box) { box.outerHTML = phoneHtml(true); phoneWire(el); }
    }));
}

const L = {
    inviteRow: n => `🤝 MAKE ${String(n || "HER").toUpperCase()} FAMILY`,
    joinRow: n => `🤝 JOIN ${n.toUpperCase()}`,
    sdRow: n => `🍽️ SIT-DOWN WITH ${String(n || "HER").toUpperCase()}`,
    sdYesRow: n => `🍽️ SIT DOWN WITH ${String(n || "HER").toUpperCase()}`,
    asked: n => `🤝 You ask ${n} to the table.`,
    invited: (n, f) => `🤝 ${n} wants you in ${f}. ✋ to join.`,
    joined: f => `🤝 You're in ${f}. Aunt Frumie is already knitting you a scarf.`,
    welcome: n => `🤝 ${n} sits down at the family table.`,
    noAnswer: n => `${n} didn't sit down. Maybe later.`,
    inviteNo: { friend: "Family is for friends.", blocked: "Not her.", rank: "Only a Don makes family.", name: "Name the family first: in your phone, under your blocks.", already: "She's already family.", taken: "She sits at another family's table.", full: "\"Where's she gonna sit, on the herring?\" The table seats six.", other: "Not now." },
    noBlock: "Sit-downs happen on a block. Stand on one.",
    sdCalled: n => `🍽️ You call a sit-down with ${n}.`,
    sdAsked: n => `🍽️ ${n} calls a sit-down. ✋ to sit.`,
    sdNo: { friend: "Only with a friend's family.", blocked: "Not with her.", don: "That's between Dons.", turf: "Both Dons have to turn on block fights first, in their phones.", ate: "\"We JUST ate.\" Tomorrow.", other: "Not now." },
    table: "🍽️ The sit-down",
    sdRes: { won: (n, sp) => `🍽️ ${n} blinks first. The block is your color again.${sp ? " +1 standing in the family." : ""}`, lost: n => `🍽️ You blinked. ${n}'s family paints the block. Next time.`, tie: () => "🍽️ Nobody blinks. Everybody eats. Nothing changes." },
    unnamed: "Your family has no name yet",
    nameIt: "Pick a name", rename: "Next name",
    turfOnTxt: "Fight friends' families for blocks: ON", turfOffTxt: "Fight friends' families for blocks: off",
    turfPending: (on, m) => `Block fights go ${on ? "ON" : "off"} in ${m} min`,
    turfOn: "Turn on", turfOff: "Turn off",
    memberOf: n => `You sit at ${n}'s table`,
    leave: "Leave",
};
export const famnetDebug = { FN, F, X, peers, place, inviteTarget, invite, join, rivalTarget, callSitDown, sitDown, publish, phoneHtml, INVITE_SPOT, JOIN_SPOT, SD_SPOT, SDYES_SPOT, L };
