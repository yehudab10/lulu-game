// features/highlife/visit.js — 👯 COME UP TO MY PLACE: friends visit each other's residences (Gelt Street, Manhattan).
// Client-only, on the party's own channel (the existing relay protocol — no server change; the same road realestate's
// homes take: realestate/party.js + visit.js, and features/together for the room):
//   • each player in a 🎉 group publishes the residences she holds as her snapshot extra
//       d.x.hr = ["<letter>:<her unit>:<flags>", …]   (≤ 4, ~14 bytes each; flags 1 = she's home there now, 2 = the party's on)
//   • a friend at that building's door: the man says who is home ("Ms. Rivka is in — Loft 7C. Shall I ring?") and offers
//     🔔 Ring her (a broadcast hrr [owner, res]) — upstairs the house phone rings (a line in her room, a row on the phone:
//     "Send Rivka up") → hro [visitor, res, owner] → the visitor's man: "She says go up." · she invites from 👯 › Missions
//     (ctx.group.invitable "Come up to my place": everyone who says yes gets her name left at the door — a 📱 letter) ·
//     friends standing with her at the door when she goes up ride with her (hro with "now").
//   • the visitor rides the elevator into the OWNER'S residence (the same look; the owner's unit), and features/together
//     draws each in the other's room: SHARED[<room>] = whose home it is (the owner's party id) — a private home
//     (`def.privateHome`): friends only, never the public room.
//   • a visitor looks, sits, plays the piano, stands on the terrace, joins her after-party (its guests, not its bill); she
//     can't sell, end a lease or start anything that bills — the house phone knows she's a guest. Nothing about a visit is
//     stored (memory only; the relay keeps what it already keeps).
import { ctx, on } from "../../core/ctx.js";
import { current } from "../interiors/engine.js";
import { RES, ORDER } from "./residences.js";
import { PX, EXTRA, ROOMX, ENTER, st, held, unit, tell, manOf } from "./penthouse.js";
import { live, letter, S } from "./index.js";
import * as PT from "./party.js";

const L = { resShaft: "s", resLoft: "l", penthouse: "p", resCrown: "c" }, BACK = { s: "resShaft", l: "resLoft", p: "penthouse", c: "resCrown" };
export const V = { inst: null, ok: new Map(), rings: new Map(), sent: "", force: {} };     // ok: owner uid → { res, until, now } · rings: visitor uid → { res, t }
const party = () => !!(ctx.party && ctx.party.active);
const me = () => (party() ? ctx.party.uid : null);
const friends = () => (party() ? ctx.party.members().filter(u => u !== ctx.party.uid) : []);
const nameOf = uid => { try { return ctx.party.displayName(uid) || "your friend"; } catch (e) { return "your friend"; } };
const clock = () => (typeof performance !== "undefined" ? performance.now() : Date.now());
const sleep = ms => new Promise(r => setTimeout(r, ms));
const roomKeyOf = defId => ORDER.find(id => ctx.wallst && ctx.wallst.room && ctx.wallst.room(RES[id].room) === defId) || null;

/** The residence she's inside right now (her own or a friend's) → id | null. */
export function inside() {
    if (ctx.state !== "interior") return null;
    const rt = current(); if (!rt || !rt.def) return null;
    return roomKeyOf(rt.def.id);
}
/** What she publishes: her residences, whether she's home in each, whether her party is on there. */
export function mine() {
    const here = inside(), guest = PX.guest;
    return held().slice(0, 4).map(id => `${L[id]}:${unit(id).slice(0, 18)}:${(here === id && !guest ? 1 : 0) | (here === id && !guest && PT.api.state.at === S.played ? 2 : 0)}`);
}
/** Friends who hold a place in residence `id`: [{ uid, name, unit, home, party }]. */
export function owners(id) {
    const out = [];
    for (const uid of friends()) {
        const p = ctx.party.peer(uid), a = p && p.x && Array.isArray(p.x.hr) ? p.x.hr : null;
        if (!a || (ctx.party.fresh && !ctx.party.fresh(p, 8000))) continue;
        for (const e of a.slice(0, 4)) {
            const m = typeof e === "string" && /^([slpc]):([^:]{1,18}):([0-3])$/.exec(e);
            if (m && BACK[m[1]] === id) out.push({ uid, name: nameOf(uid), unit: m[2], home: !!(+m[3] & 1), party: !!(+m[3] & 2) });
        }
    }
    return out.sort((a, b) => b.home - a.home);
}
const passFor = (uid, id) => { const o = V.ok.get(uid); return o && o.res === id && clock() < o.until ? o : null; };

/** Up she goes, as a guest of `o`: PX.guest is what the room hook + the house phone read; together shares the room. */
async function up(o, id, go, line) {
    PX.guest = { owner: o.uid, name: o.name, res: id, unit: o.unit };
    V.inst = o.uid;
    if (line) await tell(RES[id].doorman, line, manOf(id));
    return go();
}
/** 🔔 She rings a friend from the lobby; the man waits on the house phone (≤ 25 s). */
async function ring(o, id, go) {
    const r = RES[id], who = r.doorman;
    try { ctx.party.broadcast("hrr", o.uid, id); } catch (e) { /* not connected */ }
    await tell(who, `"One moment. I'm ringing ${o.unit}."`, manOf(id));
    const t0 = clock(), wait = V.force.wait != null ? V.force.wait : 25000;
    while (clock() - t0 < wait) {
        if (passFor(o.uid, id)) return up(o, id, go, `"${o.name} says go up. The elevator's yours. Don't touch the buttons, it knows."`);
        if (V.ok.get(o.uid) && V.ok.get(o.uid).no) { V.ok.delete(o.uid); return tell(who, `"${o.name} says… not tonight. She said it nicely. Mostly."`, manOf(id)); }
        await sleep(250);
    }
    return tell(who, `"No answer up there. Rich people. Always in the shower."`, manOf(id));
}

// ── the door (penthouse.js asks EXTRA before its own menu): who is home, ring, go up on a pass ──
EXTRA.push((id, go) => {
    if (!live() || !party()) return [];
    const os = owners(id), rows = [];
    for (const o of os.slice(0, 3)) {
        const p = passFor(o.uid, id);
        if (p && p.now) { V.ok.delete(o.uid); return [{ now: true, label: "", act: () => up(o, id, go, `"With ${o.name}? Up you both go."`) }]; }
        if (p) rows.push({ label: `Go up to ${o.name}'s · ${o.unit}`, act: () => up(o, id, go, `"${o.name} left your name. Up you go — ${o.unit}."`) });
        else if (o.home) rows.push({ label: `🔔 Ring ${o.name} · ${o.unit}`, act: () => ring(o, id, go) });
    }
    if (!os.length) return rows;
    // (slice 3) the man says who is home — or who lives here and is out (a hello-only entry when there's nothing to press)
    const h = os.find(o => o.home);
    return [{ hello: h ? `"Good evening. Ms. ${h.name} is in — ${h.unit}. Shall I ring?"` : (rows.length ? `"Ms. ${os[0].name} has a place here — ${os[0].unit}. She's out, but she left your name."` : `"Ms. ${os[0].name} has a place here — ${os[0].unit}. She's out just now. I'll tell her you came by."`), label: null }].concat(rows);
});
/** (slice 3) what the man says before the menu, when a friend lives here (penthouse.js shows it as the hello). */
export function whoIsHome(id) {
    const os = owners(id); if (!os.length) return "";
    const h = os.find(o => o.home);
    return h ? `Ms. ${h.name} is in — ${h.unit}. Shall I ring?` : `Ms. ${os[0].name} has a place here — ${os[0].unit}. She's out just now.`;
}
// ── she goes up to her own: friends standing with her at the door ride along ──
ENTER.push(id => {
    if (!party()) return;
    for (const uid of friends()) {
        let L0 = null; try { L0 = ctx.together && ctx.together.locate ? ctx.together.locate(uid) : null; } catch (e) { L0 = null; }
        if (L0 && L0.kind === "here" && L0.dist < 7) try { ctx.party.broadcast("hro", uid, id, ctx.party.uid, 1); } catch (e) { /* */ }
    }
});
// ── upstairs: the house phone rings for her; a guest's room shows the host's party ──
function phoneRows(rt, id) {
    if (PX.guest) return [];
    const out = [];
    for (const [uid, g] of V.rings) {
        if (g.res !== id || clock() - g.t > 60000) continue;
        const n = nameOf(uid);
        out.push({ label: `Send ${n} up`, act: () => { V.rings.delete(uid); try { ctx.party.broadcast("hro", uid, id, ctx.party.uid, 0); } catch (e) { /* */ } return `"Sending ${n} up. I'll hold the door. I'm always holding the door."`; } });
        out.push({ label: `Not tonight, ${n}`, act: () => { V.rings.delete(uid); try { ctx.party.broadcast("hrn", uid, id, ctx.party.uid); } catch (e) { /* */ } return `"I'll tell ${n} you're… resting. In a very busy way."`; } });
    }
    return out;
}
const roomX = (rt, id) => {
    const g = PX.guest && PX.guest.res === id ? PX.guest : null;
    if (!g) return;
    rt.data.guestOf = g.owner;
    // her host's after-party: its people fill the room for the guest too (the bill is the host's alone)
    const host = owners(id).find(o => o.uid === g.owner);
    if (host && host.party && !rt.byId.hlShades) try { PT.guests(rt, (ctx.wallst.spots(RES[id].room) || {}).party || { x: 0, z: 0 }); } catch (e) { /* */ }
};
roomX.phone = phoneRows;
ROOMX.push(roomX);

on("party:bc", ({ p, k, a }) => {
    if (!party() || !p || !Array.isArray(a) || !friends().includes(p.uid)) return;
    const my = ctx.party.uid, res = typeof a[1] === "string" && RES[a[1]] ? a[1] : null;
    if (!res) return;
    if (k === "hrr" && a[0] === my) {
        // a friend rings from the lobby: only if I'm home there (else the man says "no answer")
        if (inside() !== res || PX.guest) return;
        V.rings.set(p.uid, { res, t: clock() });
        try { ctx.together && ctx.together.roomSay && ctx.together.roomSay(`☎️ ${RES[res].doorman.split(" (")[0]}: "${nameOf(p.uid)} is downstairs."`); } catch (e) { /* */ }
        const rt = current(); if (rt && rt.bubble) { const ph = rt.hots && rt.hots.find(h => h.id === "hlHousePhone"); try { if (ph) rt.bubble("☎️ Ring ring!", rt.lulu.obj, 2.6); } catch (e) { /* */ } }
    } else if (k === "hro" && a[0] === my && a[2] === p.uid) {
        V.ok.set(p.uid, { res, until: clock() + (a[3] ? 20000 : 10 * 60000), now: !!a[3] });
        // (she was standing at the door with her host: in she comes, through her own door's man)
        if (a[3]) { const D = doorOf(res); if (D && near(D, 9)) try { ctx.wallst.debug.out.enterDoor(D); } catch (e) { /* */ } }
    } else if (k === "hrn" && a[0] === my && a[2] === p.uid) V.ok.set(p.uid, { res, until: 0, no: true });
});
function doorOf(res) { const O = ctx.wallst && ctx.wallst.debug && ctx.wallst.debug.out && ctx.wallst.debug.out.OUT; return O && O.S ? O.S.doors.find(d => d.id === RES[res].room) : null; }
function near(D, r) {
    const f = ctx.foot && ctx.foot.active && ctx.foot.pos; if (!f || !ctx.manhattan || !ctx.manhattan.toWorld) return false;
    const w = ctx.manhattan.toWorld(D.x, D.z); return Math.hypot(w.x - f.x, w.z - f.z) < r;
}
/** Once a second: publish mine, keep the room's instance (whose home this is), forget a guest who left. */
export function tick() {
    const here = inside();
    if (!here) { PX.guest = null; V.inst = null; }
    else V.inst = PX.guest && PX.guest.res === here ? PX.guest.owner : (st(here).kind ? me() : null);
    if (!party()) { V.sent = ""; return; }
    const m = mine(), key = m.join("|");
    if (key !== V.sent) { V.sent = key; try { ctx.party.setX("hr", m.length ? m : null); } catch (e) { /* not connected */ } }
}
on("boot", () => {
    try {
        if (ctx.together && ctx.together.addShared) for (const id of ORDER) { const rid = ctx.wallst && ctx.wallst.room ? ctx.wallst.room(RES[id].room) : null; if (rid) ctx.together.addShared(rid, () => (V.inst == null ? null : String(V.inst))); }
    } catch (e) { console.warn("[highlife] visit shared", e); }
    try {
        if (ctx.group && ctx.group.invitable) ctx.group.invitable({ id: "highlife.visit", icon: "🏙️", title: "Come up to my place", blurb: "Friends who say yes find their name left at your door on Gelt Street.", max: 8,
            canStart: () => (!live() ? "Not today." : held().length ? "" : "You don't have a place on Gelt Street yet."),
            start({ me: who, by }) {
                if (who === by) return;
                const t0 = clock();
                const look = () => {
                    const p = ctx.party.peer && ctx.party.peer(by), a = p && p.x && Array.isArray(p.x.hr) ? p.x.hr : null;
                    if (a && a.length) {
                        const es = a.map(e => /^([slpc]):([^:]{1,18}):([0-3])$/.exec(String(e))).filter(Boolean), e = es.find(m => +m[3] & 1) || es[0];
                        if (!e) return;
                        const id = BACK[e[1]], r = RES[id], n = nameOf(by);
                        V.ok.set(by, { res: id, until: clock() + 30 * 60000 });
                        letter(r.doorman, `${n} left your name at ${r.building}: ${e[2]}. Gelt Street, Manhattan — tell me at the door.`, r.emoji, r.color);
                        return;
                    }
                    if (clock() - t0 < 4000) setTimeout(look, 150);
                };
                look();
            } });
    } catch (e) { console.warn("[highlife] visit invite", e); }
    setInterval(() => { try { tick(); } catch (e) { /* */ } }, 1000);
});
export const api = { V, owners, mine, inside, whoIsHome, tick, passFor };
