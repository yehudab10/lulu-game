// features/careers/pvp.js — ⚖️ PLAYER LAW, the LIVE half (roadmap 64 stage 5; plan §8 + §19.2). The rules are plaw.js (pure,
// Node-tested); this file only gathers the truth on THIS device and moves a few small messages.
//
//   ⚙️ Settings › "⚖️ Player law · Off / Friends / Everyone" (beside 🌐 Play online) — a change counts after 10 minutes
//   THE MARK — a player whose setting allows you, with a ★ the game gave, shows a drawn gavel over her head on the screen of a
//              cop ON SHIFT (nobody else sees it). Inside a 🎉 group it rides her snapshot (d.x.pl); in the shared world a
//              small reliable event says it when it changes and every 10 minutes while it holds.
//   THE ASK  — the cop's ✋ ARREST (within 8 m): the relay first (/civic/plaw/act: not paused, ≤ 3 a day) → an aid → to her
//   HER GAME DECIDES — /civic/plaw/check (who asked — the username over the figure must be the account that asked — paused?)
//              + her setting, her ★, block, friend, place, her own ledger (plaw.targetWhy) → the chip "🚔 Officer X: stop!":
//              ✋ STOP = cuffed (ctx.law.arrest with HER warrant file — the NPC arrest, booking, court) · run 12 m in 8 s = away
//              (nothing added) · no answer = running. Her reply goes back; the cop gets service points (never coins).
//   🚩 REPORT — one quiet 💬 row in 📱 for a day after (ctx.phone.add kind "notice") → /civic/plaw/report.
// Without the relay (its switch off, unreachable, a test page without &civicnet=1) nothing heavy happens (⚑ §19.2).
// Never in Dina's mode; off abroad, in a lobby activity, inside any room, on Shabbos / Yom Tov, in jail / court.
import * as THREE from "three";
import { ctx, on, emit, hook, addMenuItem } from "../../core/ctx.js";
import { saveSoon } from "../../core/save.js";
import * as H from "../../hud.js";
import { MP_URL } from "../multiplayer/net.js";
import { S as LAWS } from "../law/rules.js";
import * as EN from "./engine.js";
import * as PL from "./plaw.js";
import { SWITCH } from "./data.js";

const QS = new URLSearchParams(typeof location !== "undefined" ? location.search : "");
/** Test knobs: force.relay = a fake relay fn(path, body) → answer; force.place = "" | reason; log of what happened. */
export const PV = { force: {}, log: [], marks: new Map(), sent: "", markAt: 0, out: null, inc: null, me: null, meAt: -1e9, seen: new Set(), sprites: new Map(), stats: { asks: 0, cuffed: 0, ran: 0, refused: 0, reports: 0 } };
const log = (ev, d = {}) => { PV.log.push(Object.assign({ ev, t: Math.round(performance.now()) }, d)); if (PV.log.length > 60) PV.log.shift(); };
const now = () => EN.now();
const S = () => EN.S();

// ── the relay (server/civic.mjs › /civic/plaw/*) ──
function base() {
    if (ctx.TEST && (QS.get("civicnet") !== "1" || !QS.get("mpurl"))) return "";
    if (ctx.G && ctx.G.mode === "dina") return "";
    if (ctx.native && ctx.native.ota && ctx.native.ota.solo) return "";
    return String(MP_URL || "").replace(/^ws/, "http");
}
const who = () => (ctx.player && ctx.player.id && ctx.player.secret ? { pid: ctx.player.id(), sec: ctx.player.secret() } : null);
async function relay(path, body) {
    if (PV.force.relay) return PV.force.relay(path, body);
    const b = base(), w = who();
    if (!b || !w) return { off: 1 };
    const ctl = typeof AbortController !== "undefined" ? new AbortController() : null;
    const tm = setTimeout(() => ctl && ctl.abort(), 8000);
    try {
        const r = await fetch(b + path, { method: "POST", cache: "no-store", headers: { "Content-Type": "application/json" }, body: JSON.stringify(Object.assign({}, w, body || {})), signal: ctl && ctl.signal });
        const j = await r.json().catch(() => null);
        if (r.status === 503 || !j) return { off: 1 };
        return j;
    } catch (e) { return { off: 1 }; } finally { clearTimeout(tm); }
}

/** Is Player law switched on at the relay? (GET /civic/config › plaw — once at boot, again every 10 min) The ⚙️ row only shows
 *  when it is: until the coordinator switches WORLD.plaw on, nobody sees a setting that can't do anything. */
async function probe() {
    PV.probeAt = performance.now();
    if (PV.force.cfg != null) { PV.cfgOn = !!PV.force.cfg; return PV.cfgOn; }
    const b = base();
    if (!b) { PV.cfgOn = false; return false; }
    try { const r = await fetch(b + "/civic/config", { cache: "no-store" }); const j = await r.json().catch(() => null); PV.cfgOn = !!(j && j.plaw && !j.off); }
    catch (e) { PV.cfgOn = false; }
    log("probe", { on: PV.cfgOn });
    return PV.cfgOn;
}
PV.probeAt = -1e9; PV.cfgOn = false;
on("boot", () => setTimeout(probe, 4000));

// ── where she is, what she is ──
const dina = () => !!(ctx.G && ctx.G.mode === "dina");
const on_ = () => !!(SWITCH.plaw && EN.anyLive() && !dina());
const MPN = () => ctx.mpNet || null;
const inParty = () => !!(ctx.party && ctx.party.active && ctx.party.connected);
const mpOn = () => { const N = MPN(); return !!(N && N.MP && N.MP.connected); };
const JAIL = /^(law(Arrest|Jail|Court|Bust)|fed)/;
function placeReason() {
    if (PV.force.place != null) return PV.force.place;
    const e = EN.env();
    return PL.placeWhy({ dina: e.dina, careersOn: on_(), online: inParty() || mpOn(), region: e.abroad ? "il" : "us", lobby: e.party, room: ctx.state === "interior",
        casino: /casino/i.test(ctx.state || ""), shabbos: e.shabbos, jailed: JAIL.test(ctx.state || "") || !!(ctx.fedprison && ctx.fedprison.serving) });
}
const busy = () => !!(ctx.law && (ctx.law.chasing || ctx.law.fugitive)) || !!PV.inc || JAIL.test(ctx.state || "");
/** Her setting in force now (a pending change lands here once its 10 minutes are up and she isn't in a chase / an arrest). */
export function setting() { const s = S(), was = s.pl, v = PL.effective(s, now(), busy()); if (v !== was) { saveSoon(); log("setting", { v }); } return v; }
const stars = () => (PV.force.stars != null ? PV.force.stars : (ctx.law && ctx.law.wanted) | 0);
const myPos = () => (ctx.foot && ctx.foot.active && ctx.foot.pos) || (ctx.car && ctx.car.pos) || null;
const onFoot = () => ctx.state === "footRun" && !!(ctx.foot && ctx.foot.active);
const copOnShift = () => EN.onShift() === "cop" && onFoot();
const friendFid = fid => { try { return !!(fid && ctx.friends && ctx.friends.list.some(f => f.f === fid)); } catch (e) { return false; } };
const blockedFid = fid => { try { return !!(fid && ctx.friends && ctx.friends.blocked.some(b => b.f === fid)); } catch (e) { return false; } };

// ── the other players near her: [{ ch, id, name (the relay's ticket — or null), friend, blocked, mark, x, z, foot }] ──
function peers(all = false) {
    const out = [];
    if (inParty()) {
        const P = ctx.party, N = P._debug && P._debug.N;
        for (const u of P.players) {
            if (u.me) continue;
            const q = P.peer(u.uid), rc = P.remoteCar(u.uid), x = (q && q.x) || {};
            if (!all && (!rc || !rc.shown)) continue;
            const name = x.un && q.rid && ctx.accounts && ctx.accounts.ghostName && N ? ctx.accounts.ghostName(N.room, q.rid, x.un, { always: true }) : null;
            out.push({ ch: "party", id: u.uid, name, label: u.name, friend: friendFid(x.fid), blocked: blockedFid(x.fid), mark: (x.pl && x.pl.m) || "", pl: x.pl || null, x: rc ? rc.x : 0, z: rc ? rc.z : 0, foot: !!(rc && rc.foot) });
        }
    }
    if (mpOn() && !all) {
        const N = MPN(), M = N.MP, room = N.roomPath ? N.roomPath() : "";
        const inGroup = new Set(out.map(p => (p.name || "").toLowerCase()).filter(Boolean));     // (a friend in my group is drawn once: the group's copy wins)
        for (const k in M.peers) {
            const p = M.peers[k];
            if (!p.onScreen || !Number.isFinite(p.drawnX)) continue;
            const name = p.un && ctx.accounts && ctx.accounts.ghostName ? ctx.accounts.ghostName(p.room || room, p.id, p.un, { always: true }) : null;
            if (name && inGroup.has(name.toLowerCase())) continue;
            const fr = !!(ctx.friends && ctx.friends.byMp && ctx.friends.byMp(p.id, p.sid));
            const m = PV.marks.get(p.id);
            out.push({ ch: "mp", id: p.id, name, label: p.name, friend: fr, blocked: false, mark: m && now() - m.at < PL.PL.markEveryMs * 1.6 ? m.m : "", x: p.drawnX, z: p.drawnZ, foot: true });
        }
    }
    return out;
}
const same = (a, b) => !!(a && b && String(a).toLowerCase() === String(b).toLowerCase());

// ── what I send: the mark (+ an ask / a reply) ──
const X = { m: "", a: null, r: null };
function publish(force = false) {
    const pr = placeReason(), m = PV.cfgOn ? PL.markOf(setting(), stars(), pr) : "";      // (no relay's word: no mark either)
    X.m = m;
    if (inParty()) {
        const v = X.m || X.a || X.r ? { m: X.m || undefined, a: X.a || undefined, r: X.r || undefined } : null;
        const key = JSON.stringify(v);
        if (key !== PV.sent || force) { PV.sent = key; try { ctx.party.setX("pl", v); } catch (e) { /* */ } }
    }
    if (mpOn() && ctx.mp && ctx.mp.event) {
        const t = now();
        if (m !== PV.mpMark || (m && t - PV.markAt > PL.PL.markEveryMs)) { PV.mpMark = m; PV.markAt = t; try { ctx.mp.event("plm", { m }); } catch (e) { /* */ } }
    }
}
function send(peer, kind, payload) {
    if (peer.ch === "party") {
        if (kind === "ask") X.a = payload; else X.r = payload;
        publish(true);
        // (the snapshot carries it a few seconds, then it's dropped)
        const was = kind === "ask" ? X.a : X.r;
        setTimeout(() => { if (kind === "ask" && X.a === was) X.a = null; if (kind === "reply" && X.r === was) X.r = null; publish(true); }, 6000);
    } else if (ctx.mp && ctx.mp.event) {
        try { ctx.mp.event(kind === "ask" ? "pla" : "plr", Object.assign({ to: peer.id }, kind === "ask" ? { aid: payload[0], k: payload[2] } : { aid: payload[0], r: payload[1] })); } catch (e) { /* */ }
    }
}

// ── 👮 THE COP'S SIDE ──
async function meRefresh(force = false) {
    if (!force && performance.now() - PV.meAt < 60000 && PV.me) return PV.me;
    PV.meAt = performance.now();
    const r = await relay("/civic/plaw/me", {});
    PV.me = r && r.ok ? r : { off: 1 };
    return PV.me;
}
function copLedger() { const s = S(); if (!s.plCop || s.plCop.day !== PL.DAYKEY(now())) s.plCop = { day: PL.DAYKEY(now()), by: [] }; return s.plCop; }
/** The marked player she could arrest now (≤ 8 m), or null. */
export function target() {
    if (!PV.cfgOn || !copOnShift() || placeReason() || PV.out) return null;
    const me = myPos(); if (!me) return null;
    let best = null, bd = PL.PL.reach;
    for (const p of peers()) {
        if (p.blocked || !p.foot || !PL.markShows(p.mark, p.friend, true)) continue;
        const d = Math.hypot(p.x - me.x, p.z - me.z);
        if (d <= bd) { bd = d; best = Object.assign({ d }, p); }
    }
    return best;
}
export async function arrest(p) {
    if (!p || PV.out) return false;
    const me = await meRefresh(true);
    const why = me.off ? "noRelay" : PL.officialWhy({ onShift: copOnShift(), role: "cop", paused: !!me.paused, today: me.today, per: me.per, didToday: copLedger().by }, p.name || p.label);
    if (why) { H.toast(L.copNo[why] || L.copNo.other, "", { key: "plaw" }); log("copNo", { why }); return false; }
    const r = await relay("/civic/plaw/act", { kind: "arrest", role: "cop" });
    if (!r || !r.ok) { const w = r && r.off ? "noRelay" : (r && r.why) || "other"; H.toast(L.copNo[w] || L.copNo.other, "", { key: "plaw" }); log("copNo", { why: w }); return false; }
    PV.out = { aid: r.aid, peer: p, t0: performance.now(), name: p.name || p.label };
    PV.stats.asks++;
    send(p, "ask", [r.aid, p.id, "arrest"]);
    H.toast(L.youShout, "", { key: "plaw", prio: 1 });
    try { ctx.foot && ctx.foot.say && ctx.foot.say("Stop! Police!"); } catch (e) { /* */ }
    log("ask", { aid: r.aid, to: p.id });
    return true;
}
function copReply(aid, res, fromId) {
    const o = PV.out;
    if (!o || o.aid !== aid || (fromId && o.peer.id !== fromId)) return;
    PV.out = null;
    log("reply", { aid, res });
    if (res === "cuffed") {
        PV.stats.cuffed++;
        const led = copLedger(); if (!led.by.includes(o.name)) led.by.push(o.name);
        const s = S(), sp = PL.spFor(s.plSp, now());
        if (sp) { s.plSp = PL.DAYKEY(now()); EN.addSp("cop", sp); }
        saveSoon();
        H.toast(L.copCuffed(o.name, sp), "", { key: "plaw", prio: 1 });
        emit("careers:plaw", { kind: "arrest", by: "me", res });
    } else if (res === "ran") { PV.stats.ran++; H.toast(L.copRan(o.name), "", { key: "plaw" }); emit("careers:plaw", { kind: "arrest", by: "me", res }); }
    else { PV.stats.refused++; H.toast(L.copNo.target, "", { key: "plaw" }); }
}

// ── 🙋 HER SIDE (the target) — her own game decides ──
async function onAsk(peer, aid, kind) {
    if (PV.seen.has(aid)) return;
    PV.seen.add(aid);
    if (PV.inc) return send(peer, "reply", [aid, "no"]);
    const pr = placeReason(), set = setting();
    // (nothing to ask the relay about if she isn't in it at all: her setting / place / ★ answer first, on her own device)
    const pre = PL.targetWhy({ setting: set, friend: peer.friend, blocked: peer.blocked, stars: stars(), placeReason: pr }, { kind, fromName: peer.name }, { ok: true, kind, name: peer.name, paused: 0 }, S().plLed, now());
    if (pre) { log("refuse", { why: pre }); return send(peer, "reply", [aid, "no"]); }
    const srv = await relay("/civic/plaw/check", { aid });
    const why = PL.targetWhy({ setting: setting(), friend: peer.friend, blocked: peer.blocked, stars: stars(), placeReason: placeReason() }, { kind, fromName: peer.name }, srv, S().plLed, now());
    if (why) { log("refuse", { why }); return send(peer, "reply", [aid, "no"]); }
    PV.inc = { aid, peer, kind, name: srv.name, t0: performance.now(), samples: [], stopped: false, charges: LAWS.wanted.slice() };
    log("chip", { aid, name: srv.name });
    H.toast(L.stop(srv.name), "red", { key: "plaw", prio: 2, sec: PL.PL.chipS });
    emit("careers:plaw", { kind, by: "them", res: "asked" });
}
// ✋ STOP — the spot follows her for the chip's 5 s
const STOP_SPOT = { r: 99, short: "STOP",
    pos() { const i = PV.inc, p = myPos(); return i && !i.stopped && p && performance.now() - i.t0 < (PL.PL.chipS + PL.PL.runS) * 1000 ? { x: p.x, z: p.z } : null; },
    label: () => L.stopRow, act: () => { if (PV.inc) { PV.inc.stopped = true; log("stopped"); } } };
function incTick() {
    const i = PV.inc; if (!i) return;
    const t = (performance.now() - i.t0) / 1000, me = myPos();
    const cur = peers().find(p => p.ch === i.peer.ch && p.id === i.peer.id);
    if (!cur) { finish(i, "ran", "gone"); return; }           // (the cop went offline / out of sight: nothing carries over)
    if (me) i.samples.push([t, Math.hypot(cur.x - me.x, cur.z - me.z)]);
    if (i.samples.length > 200) i.samples.splice(0, i.samples.length - 200);
    const res = PL.runOutcome(i.samples, i.stopped);
    if (res) finish(i, res);
}
function finish(i, res, why = "") {
    PV.inc = null;
    const s = S();
    s.plLed = PL.note(s.plLed, i.name, now());
    s.plRep = (s.plRep || []).filter(r => now() - r.at < PL.PL.reportH * 3600000).concat([{ aid: i.aid, name: i.name, kind: i.kind, at: now(), done: false }]).slice(-6);
    saveSoon();
    send(i.peer, "reply", [i.aid, res]);
    log("done", { res, why });
    emit("careers:plaw", { kind: i.kind, by: "them", res });
    if (res === "cuffed") {
        H.toast(L.cuffed(i.name), "", { key: "plaw", prio: 1 });
        const ch = i.charges.length ? i.charges : LAWS.wanted.slice();
        try { ctx.law.arrest(ch.length ? ch : ["DISTURBING THE PEACE"], { onFoot: onFoot() }); } catch (e) { console.error("[careers] player arrest", e); }
    } else H.toast(L.ran(i.name), "", { key: "plaw" });
}

// ── the wires ──
function readParty() {
    if (!inParty()) return;
    for (const p of peers(true)) {
        const pl = p.pl; if (!pl) continue;
        if (pl.a && pl.a[1] === ctx.party.uid && typeof pl.a[0] === "string") onAsk(p, pl.a[0], pl.a[2] === "arrest" ? "arrest" : String(pl.a[2] || ""));
        if (pl.r && PV.out && pl.r[0] === PV.out.aid) copReply(pl.r[0], pl.r[1], p.id);
    }
}
on("mp:event", e => {
    if (!e || !e.d || e.late) return;
    const N = MPN(), myId = N && N.MP && N.MP.myId, from = e.peer && e.peer.id;
    if (e.k === "plm") { if (from) PV.marks.set(from, { m: ["f", "a"].includes(e.d.m) ? e.d.m : "", at: now() }); return; }
    if ((e.k !== "pla" && e.k !== "plr") || !from || e.d.to !== myId || !on_()) return;
    const p = peers().find(q => q.ch === "mp" && q.id === from);
    if (!p) return;
    if (e.k === "pla" && /^[A-Z2-7]{12}$/.test(e.d.aid || "")) onAsk(p, e.d.aid, e.d.k === "arrest" ? "arrest" : String(e.d.k || ""));
    if (e.k === "plr") copReply(e.d.aid, String(e.d.r || ""), from);
});
// the ✋ ARREST spot (a cop on shift, a marked player ≤ 8 m)
const ARREST_SPOT = { r: PL.PL.reach,
    pos() { const t = target(); PV.tgt = t; return t ? { x: t.x, z: t.z } : null; },
    label: () => (PV.tgt ? L.arrestRow(PV.tgt.name || PV.tgt.label) : null), act: () => arrest(PV.tgt) };
on("boot", () => { if (ctx.foot && ctx.foot.addSpot) { ctx.foot.addSpot(ARREST_SPOT); ctx.foot.addSpot(STOP_SPOT); } });

// the drawn mark over a marked player's head, on a cop's screen only
let markTex = null;
/** The mark: a drawn gavel on a gold disc (a canvas, so it's there the first frame — golden rule 12: drawn, not an emoji). */
function drawMark() {
    const c = document.createElement("canvas"); c.width = c.height = 128;
    const g = c.getContext("2d");
    g.fillStyle = "#3e2723"; g.beginPath(); g.arc(64, 64, 60, 0, 7); g.fill();
    g.fillStyle = "#ffca28"; g.beginPath(); g.arc(64, 64, 52, 0, 7); g.fill();
    g.save(); g.translate(64, 62); g.rotate(-Math.PI / 4);
    g.fillStyle = "#6d4c41"; g.fillRect(-6, -6, 12, 52);                          // the handle
    g.fillStyle = "#4e342e"; g.beginPath(); g.roundRect ? g.roundRect(-26, -26, 52, 22, 6) : g.rect(-26, -26, 52, 22); g.fill();   // the head
    g.fillStyle = "#8d6e63"; g.fillRect(-26, -22, 6, 14); g.fillRect(20, -22, 6, 14);
    g.restore();
    g.fillStyle = "#4e342e"; g.fillRect(30, 92, 40, 9);                            // the block it strikes
    return c;
}
function markSprite() {
    if (!markTex) { markTex = new THREE.CanvasTexture(drawMark()); markTex.colorSpace = THREE.SRGBColorSpace; }
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: markTex, depthTest: false, transparent: true }));
    s.scale.set(0.5, 0.5, 1); s.renderOrder = 20; s.name = "PlayerLawMark";
    return s;
}
function marksTick() { try { marksTick_(); } catch (e) { PV.err = String(e && e.message || e); } }
function marksTick_() {
    const want = new Map();
    if (copOnShift() && !placeReason()) for (const p of peers()) if (!p.blocked && PL.markShows(p.mark, p.friend, true)) want.set(p.ch + ":" + p.id, p);
    for (const [k, sp] of PV.sprites) if (!want.has(k)) { sp.parent && sp.parent.remove(sp); PV.sprites.delete(k); }
    if (!ctx.scene) return;
    for (const [k, p] of want) {
        let sp = PV.sprites.get(k);
        if (!sp) { sp = markSprite(); ctx.scene.add(sp); PV.sprites.set(k, sp); }
        sp.position.set(p.x, 2.25 + Math.sin(performance.now() / 400) * 0.04, p.z);
    }
}
let acc = 0;
hook("hud", dt => {
    if (!on_()) { if (PV.sprites.size) marksTick(); return; }
    if (PV.inc) incTick();
    if (PV.out && performance.now() - PV.out.t0 > PL.PL.askS * 1000) { log("timeout", { aid: PV.out.aid }); PV.out = null; H.toast(L.copNo.target, "", { key: "plaw" }); }
    if ((acc += dt || 0.016) < 0.25) { if (PV.sprites.size) marksTick(); return; }
    acc = 0;
    if (performance.now() - PV.probeAt > 600000) probe();
    publish();
    readParty();
    marksTick();
});
on("careers:shift", e => { if (e && e.role === "cop" && e.on) meRefresh(true); });

// ── ⚙️ the setting's row (beside 🌐 Play online) ──
addMenuItem("settings", { id: "playerlaw", order: 59,
    visible: () => on_() && PV.cfgOn,
    label: () => {
        const s = S(), cur = setting(), nx = s.plNext, mins = nx ? Math.max(1, Math.ceil((s.plAt - now()) / 60000)) : 0;
        return `⚖️ Player law <b>${L.names[cur]}</b> <small style="opacity:.75">${nx ? L.pending(L.names[nx], mins) : L.sub[cur]}</small>`;
    },
    action: () => {
        const s = S(), from = s.plNext || setting(), nx = PL.nextSetting(from);
        PL.choose(s, nx, now()); saveSoon();
        H.toast(s.plNext ? L.changed(L.names[nx]) : L.back(L.names[s.pl]), "", 2.5);
        log("choose", { nx, pending: !!s.plNext });
    } });

// ── 🚩 the report row (one quiet notice in 📱 for a day) ──
const repLive = () => (S().plRep || []).filter(r => !r.done && now() - r.at < PL.PL.reportH * 3600000);
on("boot", () => {
    if (!ctx.phone || !ctx.phone.add) return;
    ctx.phone.add({ kind: "notice", id: "careers-plaw", visible: () => on_() && repLive().length > 0,
        row: () => { const r = repLive().slice(-1)[0]; return { icon: "gavel", title: L.repTitle(r.name, r.kind), sub: L.repSub }; },
        render: (el) => {
            const list = repLive();
            el.innerHTML = list.map((r, k) => `<div class="pl-rep" style="display:flex;align-items:center;gap:10px;padding:10px 4px"><div style="flex:1">${L.repTitle(r.name, r.kind)}</div><button class="btn" data-k="${k}">🚩 Report</button></div>`).join("");
            el.querySelectorAll("button[data-k]").forEach(b => b.addEventListener("click", () => report(list[+b.dataset.k]).then(() => { b.textContent = "Sent"; b.disabled = true; })));
        } });
});
export async function report(r) {
    if (!r) return null;
    const j = await relay("/civic/plaw/report", { aid: r.aid });
    r.done = true; saveSoon();
    PV.stats.reports++;
    log("report", { ok: !!(j && j.ok), paused: j && j.paused });
    if (j && j.ok && j.paused) { try { ctx.power && ctx.power.scandal && ctx.power.scandal(); } catch (e) { /* */ } emit("careers:scandal", { kind: "badArrest", role: "cop", town: (ctx.town && ctx.town.id) || "" }); }
    H.toast(L.reported, "", 2.5);
    return j;
}

// ── words (3d/docs/words.md) ──
const L = {
    names: { off: "Off", friends: "Friends", all: "Everyone" },
    sub: { off: "No player can arrest you", friends: "Friends who are cops can arrest you", all: "Any player cop can arrest you" },
    pending: (n, m) => `${n} in ${m} min`,
    changed: n => `⚖️ Player law goes to ${n} in 10 minutes.`,
    back: n => `⚖️ Player law stays ${n}.`,
    arrestRow: n => `🚔 ARREST ${String(n || "HER").toUpperCase()}`,
    youShout: "🚔 \"Stop! Police!\"",
    stop: n => `🚔 Officer ${n}: stop!`,
    stopRow: "🙌 STOP",
    cuffed: n => `🚔 Officer ${n} cuffs you.`,
    ran: n => `💨 You got away from Officer ${n}.`,
    copCuffed: (n, sp) => `🚔 You arrested ${n}.${sp ? " +1 service point." : ""}`,
    copRan: n => `💨 ${n} got away.`,
    copNo: { noRelay: "Dispatch isn't answering. Not now.", paused: "Your powers over players are on hold for a few days.", limit: "That's three today. Dispatch says enough.",
        again: "You already took her in today.", offShift: "You're off duty.", role: "That's for cops on shift.", target: "She didn't stop for you.", other: "Not now." },
    repTitle: (n, k) => k === "arrest" ? `Officer ${n} arrested you` : k === "prosecute" ? `${n} prosecuted you` : `Judge ${n} ruled on you`,
    repSub: "Wrong? Report it.",
    reported: "🚩 Sent. Thanks.",
};
export const pvpDebug = { probe, PV, X, L, peers, target, arrest, setting, placeReason, publish, report, onAsk, finish, STOP_SPOT, ARREST_SPOT, meRefresh };
