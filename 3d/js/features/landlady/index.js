// ─────────────────────────────────────────────────────────────────────────
//  features/landlady — 🫱 HER HOUSES HAVE PEOPLE IN THEM (ci/polish-connect, roadmap 92 › rich play). Played before: five days as
//  the landlady of six houses: six mailboxes, no word from anybody. Now a tenant is somebody, with a story told a chapter at a time
//  (people.js): something breaks and she goes and fixes it with her own hands (jobs.js) or sends the handyman; something has to be
//  decided on the doorstep; a good landlady ends up with a tenant for life. And 💎 Mrs. Luxenbaum wants it all (rival.js): she
//  comes by, she bids against Lulu on a lawn, and it ends.
//    one thing a played day, never two waiting (rules.js) · it finds her as a text from the person, who then stands in front of
//    that house and waves · it never shows a list, a meter or a new menu · not going is fine: they manage, and mind a little
//  Money: only sinks (a handyman, a jacket, a bid). A tenant for life is simply never away (realestate/rent.js asks `settled`).
//  Solo; nothing in Dina's mode, on Shabbos / Yom Tov nothing new. `?landlady=0` off; tests: &enable=…landlady.
//  ctx.landlady = { on, room(rt, at), settled(id), open, debug } · events landlady:open / done / left { … } → connect/tales.js.
// ─────────────────────────────────────────────────────────────────────────
import * as THREE from "three";
import { ctx, on, hook, emit } from "../../core/ctx.js";
import { store, saveSoon, wallet } from "../../core/save.js";
import { say, choose } from "../../core/dialog.js";
import { models, ensureModels } from "../../models.js";
import { spawnPerson } from "../../core/people.js";
import * as H from "../../hud.js";
import { TENANTS } from "../realestate/data.js";
import { PEOPLE, BLIMA, HANDYMAN, ASK, LAPSE, LEFT, SETTLED, HAIL } from "./people.js";
import { HER, MOVES, AUCTION, LAPSED, RUMOR } from "./rival.js";
import { TUNE, blankHome, settle, pickNext, rivalMove, rivalLimit, rivalBid, overpaid, h01 } from "./rules.js";
import { POSTS, OWNS } from "./posts.js";
import { setupJob, PAINT } from "./jobs.js";
import { afterFloaters } from "../connect/talk.js";

const OFF = /[?&]landlady=0/.test(location.search);
const S = store("landlady", { day: null, played: 0, homes: {}, open: null, last: "", since: null, rival: null, know: {}, story: {}, count: {}, posts: {} });
for (const k of ["posts", "homes", "know", "story", "count"]) if (!S[k] || typeof S[k] !== "object" || Array.isArray(S[k])) S[k] = {};
const blankRival = () => ({ n: 0, next: 0, warm: 0, lost: 0, won: 0, last: "", houses: [], done: "" });
if (!S.rival || typeof S.rival !== "object" || !Array.isArray(S.rival.houses)) S.rival = blankRival();

const W = { p: null, at: null, town: "", key: "", waved: 0, busy: false, idle: 1e9, sign: null, signKey: "", t: 0 };
const RE = () => ctx.realestate;
const dina = () => !!(ctx.G && ctx.G.mode === "dina") || /^dina/.test(ctx.state || "");
const live = () => !OFF && ctx.enabled("landlady") && !!RE() && !dina() && !(ctx.party && ctx.party.active);
const holy = () => { try { const d = ctx.seasons && ctx.seasons.day && ctx.seasons.day(); return !!(d && (d.shabbos || d.yomtov)); } catch (e) { return false; } };
const fmt = n => Math.round(n).toLocaleString("en-US");
const fill = (t, v = {}) => String(t || "").replace(/\{(\w+)\}/g, (m, k) => (v[k] != null ? v[k] : m));
const pick = a => a[Math.floor(Math.random() * a.length)];
// (somebody at a place of hers that isn't a home: "@" + their name in posts.js; the same record, the same rules)
const at_ = id => (String(id)[0] === "@" ? S.posts[id] : S.homes[id]) || null;
const who = id => (at_(id) ? at_(id).who : null);
const story = w => (PEOPLE[w] || POSTS[w] || { story: [] }).story;
const chapterOf = id => { const h = at_(id); return h ? story(h.who)[h.ch] || null : null; };
const lookOf = w => (POSTS[w] ? POSTS[w].look : TENANTS[w]);
const nameOf = w => (PEOPLE[w] || POSTS[w] ? (PEOPLE[w] || POSTS[w]).short : TENANTS[w] ? TENANTS[w].name : "Your tenant");
const mine = () => RE().owned().filter(h => !h.seized && !h.lost);
const addr = id => { const h = mine().find(x => x.id === id); return h ? h.address : ""; };
const count = (k, n = 1) => { S.count[k] = (S.count[k] | 0) + n; };

/** A text from the person themselves (💬 Messages keeps it: it needs her). */
function text(name, emoji, msg, color = "#8D6E63") {
    try { if (msg && ctx.phone && ctx.phone.text) ctx.phone.text({ from: `${emoji} ${name}`, emoji, color, msg, thread: "landlady:" + name, title: name, need: true, dur: 4.6 }); } catch (e) { console.warn("[landlady] text", e); }
}
const tText = (w, msg) => { const T = lookOf(w); if (T) text(nameOf(w), T.emoji, msg); };

// ── who lives where (realestate is the truth; this remembers how far their story is) ──
function sync() {
    const rent = RE().debug.S.rent;
    for (const id of Object.keys(S.homes)) {
        const r = rent[id];
        if (r && r.tenant != null && RE().owns(id) && r.tenant % TENANTS.length === S.homes[id].who) continue;
        // (moved out, or the house was sold: where they were in their story goes with them)
        S.story[S.homes[id].who] = Object.assign({}, S.homes[id]);
        delete S.homes[id];
        if (S.open && S.open.home === id) close();
    }
    for (const h of mine()) {
        const r = rent[h.id];
        if (!r || r.tenant == null || S.homes[h.id]) continue;
        const w = r.tenant % TENANTS.length, was = S.story[w];
        S.homes[h.id] = Object.assign(blankHome(w, S.played), was ? { ch: was.ch, mood: Math.max(1, was.mood), paint: "" } : {});
    }
}
/** The shop's, the machines', the company's, the mayor's, the stage's: somebody turns up once she has it, and stays away while she hasn't. */
function posts() {
    const L = {};
    for (const w in POSTS) {
        const id = "@" + w; let has = false; try { has = POSTS[w].has(); } catch (e) { /* that feature is off */ }
        if (has && !S.posts[id]) S.posts[id] = blankHome(w, S.played);
        if (has) L[id] = S.posts[id];
    }
    return L;
}
/** Where the open business stands, as a house's record is laid out (ap · n toward the street · u along it) | null: not in this town. */
function postRec(id) {
    let q = null; try { q = POSTS[who(id)].at(); } catch (e) { /* not built */ }
    if (!q || q.nx == null) return null;
    const ux = q.ux != null ? q.ux : -q.nz, uz = q.uz != null ? q.uz : q.nx, p = q.ap || q;
    return { id, ap: { x: p.x, z: p.z }, lot: { x: p.x, z: p.z }, sign: { x: p.x + ux, z: p.z + uz }, ux, uz, nx: q.nx, nz: q.nz, out: POSTS[who(id)].out || (q.ap ? 0.5 : 1.7) };
}
function holdings() {
    let n = mine().length;
    try { n += ctx.playershops && ctx.playershops.mine ? ctx.playershops.mine().length : 0; } catch (e) { /* */ }
    try { n += ctx.route && ctx.route.on ? ctx.route.S.machines.filter(m => m.spot).length : 0; } catch (e) { /* */ }
    try { const j = ctx.corp && ctx.corp.job && ctx.corp.job(); if (j && j.rung >= 4) n++; } catch (e) { /* */ }
    return n;
}
const rivalOn = () => !S.rival.done && mine().length > 0 && holdings() >= TUNE.rivalFrom;

// ── a played day ──
function newDay() {
    const d = RE().today();
    if (S.day == null) { S.day = d; saveSoon(); return; }
    if (d === S.day) return;
    S.day = d; S.played++;
    sync();
    if (rivalOn() && S.since == null) { S.since = S.played; S.rival.next = S.played + TUNE.rivalFirst; }
    if (S.open && S.played - S.open.at >= TUNE.wait) lapse();
    W.idle = 0; S.again = 0;
    if (!S.open) next();
    saveSoon();
}
function next() {
    if (S.open || holy()) return null;
    sync();
    const p = pickNext({ day: S.played, homes: Object.assign({}, S.homes, posts()), chapters: w => story(w).length, rival: { on: rivalOn() && S.since != null, next: S.rival.next }, last: S.last });
    if (!p) return null;
    if (p.kind === "tenant") {
        const c = chapterOf(p.home), h = at_(p.home);
        S.open = { kind: "tenant", home: p.home, id: c.id, at: S.played };
        tText(h.who, c.sms);
    } else if (!openRival()) { S.rival.next = S.played + 1; return null; }
    S.last = p.kind; saveSoon();
    emit("landlady:open", Object.assign({}, S.open));
    return S.open;
}
function openRival(force) {
    const L = S.rival, H0 = mine().filter(h => h.town), T = Object.entries(S.homes).sort((a, b) => a[1].mood - b[1].mood || (a[0] < b[0] ? -1 : 1));
    const auc = auctionHouse();
    const can = { poach: T.length > 0 && T.some(([, h]) => h.who !== BLIMA), sign: H0.length > 0, rumor: H0.length > 0, auction: !!auc, offer: H0.length >= 3 && !!offerHouse() };
    const id = force || rivalMove(L, can, "blima");
    if (!id) return null;
    const newest = H0.slice().sort((a, b) => (b.since || 0) - (a.since || 0))[0];
    const home = id === "poach" ? T.find(([, h]) => h.who !== BLIMA)[0] : id === "auction" ? auc.id : id === "offer" ? offerHouse().id : id === "sign" || id === "rumor" ? H0[Math.floor(h01("s" + L.n) * H0.length)].id : newest && newest.id;
    if (!home) return null;
    S.open = { kind: "rival", id, home, at: S.played };
    if (id === "auction") { S.open.value = auc.value; S.open.address = auc.address; text("The auctioneer", "🔨", fill(AUCTION.sms, { address: auc.address })); }
    else { const M = MOVES[id]; if (id === "poach") tText(who(home), M.sms); else text(M.from, M.from === HER.name ? HER.emoji : "🏠", M.sms, M.from === HER.name ? HER.color : undefined); }
    return S.open;
}
/** The house under the hammer: in the town she's in, nobody's, not on the realtor's board, a good one. → { id, address, value } | null */
function auctionHouse() {
    const T = RE().homes(), day = S.played, purse = wallet.coins / (TUNE.limit[1] + TUNE.step);      // (one she could really win: nobody calls her out to watch)
    const L = T.filter(r => !r.family && !RE().ownerOf(r.id) && !RE().debug.isListed(r) && RE().valueOf(r) <= purse).sort((a, b) => b.price - a.price).slice(0, 24);
    const r = L.length ? L[Math.floor(h01("auction" + day) * L.length)] : null;
    return r ? { id: r.id, address: r.address, value: RE().valueOf(r) } : null;
}
/** One of Lulu's she'd pay for: no tenant in it, no bank on it, not the only one. */
function offerHouse() {
    const st = ctx.home && ctx.home.startAt;
    return mine().filter(h => !S.homes[h.id] && !(st && st.key === h.id) && !((RE().quote(h.id) || {}).bank > 0)).sort((a, b) => (a.price || 0) - (b.price || 0))[0] || null;
}
function close() { S.open = null; W.idle = 0; dropPerson(); saveSoon(); }
/** She never came. */
function lapse() {
    const o = S.open; if (!o) return;
    if (o.kind === "tenant") {
        const h = at_(o.home), c = chapterOf(o.home); S.open = null;
        if (h && c) { tText(h.who, pick(c.job ? LAPSE.job : LAPSE.talk)); after(o.home, -1, true); }
    } else {
        S.open = null;
        const h = S.homes[o.home];
        if (o.id === "poach" && h) { if (h.mood < 2) { tText(h.who, LAPSED.poachLeft); leave(o.home, true); } else tText(h.who, LAPSED.poach); }
        if (o.id === "auction") { S.rival.won++; RIVAL.add(o.home); }
        rivalDone(o.id, 0);
    }
    count("missed"); dropPerson(); saveSoon();
}
/** A chapter is over: the mood, what follows. */
function after(id, d, quiet) {
    const h = at_(id); if (!h) return "";
    const post = POSTS[h.who];
    if (post) h.mood = Math.max(h.mood, 1 + (d < 0 ? 1 : 0));      // (they don't move out of a place that isn't theirs)
    const r = settle(h, story(h.who).length, d, S.played);
    if (r === "left") leave(id);
    else if (r === "settled") { S.story[h.who] = Object.assign({}, h); if (!quiet) tText(h.who, post ? post.last : SETTLED); count("settled"); emit("landlady:done", { id: "settled", name: nameOf(h.who) }); }
    return r;
}
function leave(id, told) {
    const w = who(id);
    if (!told) tText(w, LEFT);
    S.story[w] = Object.assign({}, S.homes[id]);
    delete S.homes[id];
    RE().tenantOut(id);
    emit("landlady:left", { id, name: nameOf(w) });
}
function rivalDone(id, warm) {
    const L = S.rival;
    L.n++; L.last = id; L.warm += warm || 0; L.next = S.played + TUNE.rivalGap;
}

// ── what an answer does ──
function react(kind, o) {
    const m = o.react || (o.wild || o.kind ? Object.assign({}, o.wild ? { wild: o.wild } : {}, o.kind ? { kind: o.kind } : {}) : null);
    if (m) { try { ctx.react.did("landlady:" + kind, m, ["gold"]); } catch (e) { /* no react */ } }
}
const DOES = {
    /** The next hospital bill is on Dr. Gross. */
    hospital: () => { try { return ctx.connect.give({ kind: "waive", where: "hospital", max: 200, who: "gross", days: 60, wait: "a hospital bill, paid", say: "🦷 \"Put it on my account\" — Dr. Gross", from: "Dr. Gross", icon: "🦷", place: "the hospital" }); } catch (e) { return false; } },
    /** Gitty does her hair: the salon's bouncy one, as if she had sat in the chair. */
    hair: () => { count("hair"); },
    bigger: id => { const to = emptyHome(id); if (to) moveTenant(id, to); },
    sellHer: id => { const q = RE().quote(id), n = offerFor(id); const ok = RE().sell(id); if (ok) { wallet.add(Math.max(0, n - q.net)); RIVAL.add(id); S.rival.won++; H.toast(`🔑 +${fmt(n)} 💰`, "gold"); } return !!ok; },
    lease: () => { const to = emptyHome(); S.rival.done = "tenant"; if (to) { RE().findTenant(to, BLIMA); sync(); } emit("landlady:done", { id: "peace" }); },
    friend: () => { S.rival.done = "friend"; emit("landlady:done", { id: "peace" }); },
};
const offerFor = id => Math.round((RE().quote(id) || { value: 0 }).value * TUNE.offerShare / 10) * 10;
/** A home of hers nobody lives in (not `not`); bigger first. */
const emptyHome = not => { const st = ctx.home && ctx.home.startAt; const L = mine().filter(h => h.id !== not && !(RE().tenant(h.id)) && !(st && st.key === h.id)).sort((a, b) => (b.price || 0) - (a.price || 0)); return L[0] ? L[0].id : null; };
function moveTenant(from, to) {
    const h = S.homes[from], w = h.who;
    RE().tenantOut(from); RE().findTenant(to, w);
    delete S.homes[from]; S.homes[to] = h;
}
const NEEDS = Object.assign({}, OWNS, { bigger: o => !!emptyHome(o.home), empty: () => !!emptyHome() });

/** Ask, hear the answer, pay for it, live with it. o: the open business; sayer(line), chooser(q, labels) → i. → true when it's settled */
async function decide(o, C, sayer, chooser, v = {}) {
    const opts = C.a.filter(([, x]) => !x.needs || NEEDS[x.needs](o));
    const i = await chooser(fill(C.q, v), opts.map(([l]) => fill(l, v)).concat(["‹ Let me think"]));
    if (i < 0 || i >= opts.length) return false;
    const [, x] = opts[i];
    const key = C.a.indexOf(opts[i]), due = x.cost && o.paid !== key ? x.cost : 0;          // (paid, and the talk was cut off before the answer: not twice)
    if (due && !wallet.spend(due)) { await sayer("Your pocket says no. It's all right. Come back when it says yes."); return false; }
    if (due) { o.paid = key; saveSoon(); H.toast(`−${due} 💰`, "red"); }
    const h = at_(o.home);
    const lost = (x.test != null && h && h.mood < x.test) || (x.chance != null && h01(`${o.id}|${o.at}|${i}`) >= x.chance);
    await sayer(fill(lost ? x.fail : x.say, v));
    if (x.know) S.know[x.know] = 1;
    if (x.gift) { try { ctx.houseitems.add(x.gift, null, false); } catch (e) { /* no bag */ } }
    if (x.does && DOES[x.does]) DOES[x.does](o.home);
    react(o.id, x);
    if (x.tale) emit("landlady:done", { id: "tale:" + x.tale, name: h ? nameOf(h.who) : "" });
    S.open = null;
    if (o.kind === "tenant") after(at_(o.home) ? o.home : Object.keys(S.homes).find(k => S.homes[k] === h) || o.home, x.mood || 0);
    else {
        if (h && x.mood) h.mood = Math.min(TUNE.moodMax, h.mood + x.mood);
        if (o.id === "poach" && lost) leave(o.home);
        rivalDone(o.id, x.warm);
    }
    count("talks"); close();
    return true;
}

// ── on the street: whoever it is stands in front of that house and waves ──
const herPos = () => (ctx.foot && ctx.foot.active && ctx.state === "footRun" && ctx.foot.pos) || null;
const recOf = o => (o && String(o.home)[0] === "@" ? postRec(o.home) : o && ctx.town && ctx.town.active && String(o.home).startsWith(ctx.town.id + ":") ? RE().home(o.home) : null);
function castOf(o) {
    if (o.kind === "rival") return o.id === "auction" ? [{ name: AUCTION.who, key: "npcWoman", colors: { Top: "#B71C1C", Bottom: "#263238", Hair: "#5D4037" }, hi: AUCTION.hi }, Object.assign({ hi: "" }, HER)] : [Object.assign({ hi: MOVES[o.id].hi }, HER)];
    const T = lookOf(who(o.home)), c = chapterOf(o.home);
    return T && c ? [{ name: nameOf(who(o.home)), emoji: T.emoji, key: T.key, colors: T.colors, hi: HAIL[Math.floor(h01(`${o.home}|${o.id}`) * HAIL.length)] }] : [];
}
function dropPerson() { if (W.p) for (const c of W.p) c.p.obj.removeFromParent(); W.p = null; W.key = ""; W.at = null; }
function stand() {
    const o = S.open, r = recOf(o), me = herPos();
    const key = o ? `${o.kind}:${o.id}:${o.home}` : "";
    const d = r && me ? Math.hypot(r.ap.x - me.x, r.ap.z - me.z) : 1e9;
    if (W.p && (W.key !== key || !r || d > 70)) dropPerson();
    if (W.p || !r || d > 55) return;
    const L = castOf(o), need = [...new Set(L.map(c => c.key))];
    if (need.some(k => !models[k])) { ensureModels(need).catch(() => null); return; }
    W.p = L.map((c, i) => {
        const p = spawnPerson(c.key, { colors: c.colors });
        // (on the sidewalk at the end of the front walk: the one place no yard's tree or hedge can stand in front of; the door's own
        //  ✋ is a step further in)
        const side = (r.sign.x - r.lot.x) * r.ux + (r.sign.z - r.lot.z) * r.uz >= 0 ? 1 : -1, s = side * (i ? -0.95 : 0.4), x = r.ap.x + r.ux * s + r.nx * (r.out || 2.3), z = r.ap.z + r.uz * s + r.nz * (r.out || 2.3);
        p.obj.position.set(x, 0.02, z); p.obj.rotation.y = Math.atan2(r.nx, r.nz);
        p.obj.traverse(m => { if (m.isMesh) m.castShadow = false; });
        ctx.scene.add(p.obj);
        return { p, c, x, z };
    });
    W.key = key; W.waved = 0; W.at = W.p[0];
}
hook("prerender", dt => {
    if (!W.p) return;
    const me = herPos();
    for (const [i, c] of W.p.entries()) {
        const d = me ? Math.hypot(me.x - c.x, me.z - c.z) : 1e9;
        if (d < 14) c.p.face(me.x, me.z, dt || 0.016, 5);
        c.p.update(dt || 0.016, { walk: 0, wave: !W.busy && d < 14 && d > 3 && i === 0, talk: W.busy && ctx.dialogOpen });
        if (i === 0 && !W.waved && d < 9 && !W.busy && !ctx.dialogOpen && c.c.hi) { W.waved = 1; ctx.foot.say(c.p.obj, c.c.hi, Math.max(3, c.c.hi.length / 17)); }
    }
});
const tall_ = () => (ctx.camera.aspect < 1 ? 52 : 46);
/** Lulu stands still while they talk (the foot's own scene hold). */
async function hold(at, fn) {
    if (W.busy || !ctx.foot || !ctx.foot.script) return;
    W.busy = true;
    try { ctx.foot.clearSay(at.p.obj); } catch (e) { /* no bubble up */ }
    const sc = { done: false };
    const r = recOf(S.open), me = herPos();
    if (r && me && ctx.cam.blend) ctx.cam.blend(0.6);      // (from where the lens is, not from where the last scene left it)
    const ok = ctx.foot.script({
        update(dt, P, F) { if (F.lulu) { F.lulu.face(at.x, at.z, dt, 8); F.lulu.update(dt, { walk: 0 }); } return !sc.done; },
        // (both of them and the house, from the sidewalk: the free camera could be looking at the street, or sit in a hedge)
        //  — from the street side, a little behind her: both faces in the picture, whichever way the two of them stand)
        camera(dt) {
            if (!r || !me) return false;
            if (!sc.cam) {
                const tall = ctx.camera.aspect < 1, L3 = [at, me].concat((W.p || []).slice(1)), mx = L3.reduce((n, q) => n + q.x, 0) / L3.length, mz = L3.reduce((n, q) => n + q.z, 0) / L3.length, l = Math.hypot(me.x - at.x, me.z - at.z) || 1, px = (me.x - at.x) / l, pz = (me.z - at.z) / l;
                const all = L3.map(q => new THREE.Vector3(q.x, 0, q.z)), other = W.p && W.p[1], side = other ? 0 : TUNE.camSide;      // (the auction: three of them, so from straight across)
                const o = -pz * r.nx + px * r.nz, k = Math.abs(o) > 0.25 ? Math.sign(o) : 1, back = (tall ? 4.7 : 3.5) + (other ? 0.9 : 0), c = Math.cos(side), s = Math.sin(side);
                sc.cam = { pos: new THREE.Vector3(mx + (-pz * k * c + px * s) * back, tall ? 2.05 : 1.85, mz + (px * k * c + pz * s) * back), aim: new THREE.Vector3(mx, tall ? 0.7 : 0.95, mz), see: new THREE.Vector3(at.x, 1.2, at.z), cast: L3 };
                // (nobody cut off at the edge: across a narrow picture the three of them need the lens further back, and looking at their middle)
                const A = sc.cam, rx = new THREE.Vector3(), fw = new THREE.Vector3(), half = Math.tan(THREE.MathUtils.degToRad(tall_()) / 2) * ctx.camera.aspect * 0.94;
                for (let i = 0; i < 14; i++) {
                    fw.subVectors(A.aim, A.pos).setY(0).normalize(); rx.set(-fw.z, 0, fw.x);
                    const e = all.map(q => { const dx = q.x - A.pos.x, dz = q.z - A.pos.z, z = Math.max(0.5, dx * fw.x + dz * fw.z), s = dx * rx.x + dz * rx.z; return [(s - TUNE.body) / (z * half), (s + TUNE.body) / (z * half)]; });
                    const lo = Math.min(...e.map(q => q[0])), hi = Math.max(...e.map(q => q[1])), D = Math.hypot(A.aim.x - A.pos.x, A.aim.z - A.pos.z), off = (lo + hi) / 2 * D * half;
                    A.pos.addScaledVector(rx, off); A.aim.addScaledVector(rx, off);
                    if (hi - lo <= 2) break;
                    A.pos.addScaledVector(fw, -0.25);
                }
            }
            ctx.cam.cinematic(sc.cam.pos, sc.cam.aim, dt, 4, tall_(), { see: sc.cam.see, cast: sc.cam.cast });
            return true;
        },
        abort() { sc.done = true; },
    });
    try { if (ok) await fn(sc); } catch (e) { console.error("[landlady] talk", e); } finally { sc.done = true; W.busy = false; }
}
async function talk() {
    const o = S.open, at = W.at; if (!o || !at) return;
    if (o.kind === "rival" && o.id === "auction") return hold(at, sc => auction(o, sc));
    if (o.kind === "rival") return hold(at, async () => {
        const M = MOVES[o.id], op = { emoji: HER.emoji, color: HER.color, person: at.p }, v = { address: addr(o.home), n: o.id === "offer" ? fmt(offerFor(o.home)) : "" };
        await say(HER.name, fill(M.open, v), op);
        await decide(o, M, l => say(HER.name, l, op), (q, a) => choose(HER.name, q, a, op), v);
    });
    const c = chapterOf(o.home), w = who(o.home), T = lookOf(w), op = { emoji: T ? T.emoji : "", person: at.p };
    if (!c) return;
    let into = false;
    await hold(at, async () => {
        if (c.job) { into = (await choose(nameOf(w), c.porch, ["Show me", "‹ Later"], op)) === 0; return; }
        await say(nameOf(w), c.porch, op);
        await decide(o, c, l => say(nameOf(w), l, op), (q, a) => choose(nameOf(w), q, a, op));
    });
    if (into) { dropPerson(); requestAnimationFrame(() => RE().goIn(o.home, "owner")); }
}
const spot = {
    r: 2.0, first: true, short: "TALK",
    pos() { return live() && W.at && !W.busy && herPos() ? W.at : null; },
    label() { return W.at ? `💬 ${W.at.c.name.toUpperCase()}` : null; },
    act() { talk(); },
};

// ── 🔨 the auction ──
async function auction(o, sc) {
    const r = RE().home(o.home), value = o.value || RE().valueOf(o.home) || 0, limit = rivalLimit(value, `${o.home}|${o.at}`);
    const [A0, B0] = W.p || [], op = { emoji: "🔨", color: "#B71C1C", person: A0 && A0.p }, hers = { emoji: HER.emoji, color: HER.color, person: B0 && B0.p }, v = { address: o.address || (r && r.address) || "", value: fmt(value) };
    const rnd = n => Math.round(n / 10) * 10;
    let bid = rnd(value * TUNE.from), top = "";       // top: who holds the last bid
    await say(AUCTION.who, fill(AUCTION.open, Object.assign({ from: fmt(bid) }, v)), op);
    let her = 0, tell = false;
    for (let k = 0; k < 24 && !sc.done; k++) {
        const up = top ? rnd(bid + value * TUNE.step) : bid, far = rnd((top ? bid : bid * 0.99) + value * TUNE.jump);
        const i = await choose(AUCTION.who, top ? `${fmt(bid)} from the lady with the pearls! Do I hear ${fmt(up)}?${tell && S.know.blima ? " (The pearls. Mrs. Feigenbaum said: that's the end of her money.)" : ""}` : `Who gives me ${fmt(up)}?`, [fill(AUCTION.bid, { n: fmt(up) }), fill(AUCTION.jump, { n: fmt(far) }), AUCTION.stop], op);
        if (i !== 0 && i !== 1) break;
        const want = i ? far : up;
        if (wallet.coins < want) { await say(AUCTION.who, AUCTION.broke, op); break; }
        bid = want; top = "lulu";
        const a = rivalBid(bid, value, limit);
        if (!a) { her = 1; break; }
        bid = a.bid; top = "her"; tell = a.pearls;
        await say(HER.name, fill(pick(a.pearls ? AUCTION.pearls : AUCTION.her), { n: fmt(bid) }), hers);
    }
    if (sc.done) return;
    const out = { won: false, over: false, bid };
    if (her && top === "lulu") {
        const why = await RE().buyAt(o.home, bid);
        if (why) { await say(AUCTION.who, why === "coins" ? AUCTION.broke : AUCTION.taken, op); }
        else { out.won = true; await say(AUCTION.who, AUCTION.sold, op); await say(HER.name, AUCTION.won, hers); }
    } else if (!top) return;       // (she only came to look: it waits)
    else {
        out.over = overpaid(bid, value);
        await say(AUCTION.who, AUCTION.lost, op);
        if (out.over) await say(HER.name, AUCTION.over, hers);
        RIVAL.add(o.home);
    }
    if (out.won || out.over) S.rival.lost++; else S.rival.won++;
    count(out.won ? "auctions" : "auctionsLost");
    S.open = null; rivalDone("auction", 0); close();
    emit("landlady:done", { id: out.won ? "auction" : out.over ? "bluff" : "outbid", n: fmt(bid), name: o.address || "" });
}

// ── Mrs. Luxenbaum's houses: her name on the lawn, and off the realtor's board ──
const RIVAL = {
    add(id) { if (!S.rival.houses.includes(id)) S.rival.houses.push(id); while (S.rival.houses.length > 12) S.rival.houses.shift(); W.signKey = ""; saveSoon(); try { RE().registry.changed({ id, why: "luxenbaum" }); } catch (e) { /* */ } },
    source: { ownerOf: id => (!S.rival.done && S.rival.houses.includes(id) ? { name: HER.name } : null) },
};
let signM = null, postG = null, boardG = null, postM = null;
function signs() {
    const town = ctx.town && ctx.town.active ? ctx.town.id : "", extra = S.open && S.open.id === "sign" ? S.open.home : "";
    const ids = town && live() && !S.rival.done ? S.rival.houses.concat(extra || []).filter(id => id.startsWith(town + ":")) : [];
    const recs = ids.map(id => RE().home(id)).filter(Boolean), key = recs.map(r => `${r.id}@${Math.round(r.sign.x)}`).join();
    if (key === W.signKey) return;
    W.signKey = key;
    if (W.sign) { W.sign.removeFromParent(); for (const m of W.sign.children) m.dispose(); W.sign = null; }
    if (!recs.length) return;
    if (!signM) {
        const c = document.createElement("canvas"); c.width = 256; c.height = 170; const g = c.getContext("2d");
        g.fillStyle = "#2A0A3A"; g.fillRect(0, 0, 256, 170); g.strokeStyle = "#E8C46A"; g.lineWidth = 6; g.strokeRect(9, 9, 238, 152);
        g.fillStyle = "#E8C46A"; g.textAlign = "center"; g.textBaseline = "middle";
        g.font = "bold 37px Georgia, serif"; g.fillText(HER.sign[0], 128, 58); g.font = "bold 20px Georgia, serif"; g.fillText(HER.sign[1], 128, 98); g.font = "italic 19px Georgia, serif"; g.fillText(HER.sign[2], 128, 131);
        const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
        signM = new THREE.MeshStandardMaterial({ map: t, roughness: 0.45 }); postM = new THREE.MeshStandardMaterial({ color: "#E8C46A", roughness: 0.4, metalness: 0.3 });
        postG = new THREE.BoxGeometry(0.07, 1.35, 0.07); boardG = new THREE.BoxGeometry(1.15, 0.76, 0.04);
    }
    const G = W.sign = new THREE.Group(); G.name = "LuxenbaumSigns";
    const P = new THREE.InstancedMesh(postG, postM, recs.length * 2), B = new THREE.InstancedMesh(boardG, signM, recs.length), m = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(1, 1, 1), up = new THREE.Vector3(0, 1, 0), v = new THREE.Vector3();
    recs.forEach((r, i) => {
        q.setFromAxisAngle(up, Math.atan2(r.nx, r.nz));
        for (const k of [0, 1]) P.setMatrixAt(i * 2 + k, m.compose(v.set(r.sign.x + r.ux * (k ? 0.45 : -0.45), 0.67, r.sign.z + r.uz * (k ? 0.45 : -0.45)), q, s));
        B.setMatrixAt(i, m.compose(v.set(r.sign.x + r.nx * 0.05, 1.12, r.sign.z + r.nz * 0.05), q, s));
    });
    for (const x of [P, B]) { x.computeBoundingSphere(); x.castShadow = false; G.add(x); }
    ctx.scene.add(G);
}

// ── inside (realestate/house.js calls this when a tenant lives there) ──
function room(rt, at) {
    if (!live()) return;
    sync();
    const h = S.homes[at.id], o = S.open;
    if (h && h.paint && PAINT[h.paint] && at.wallM) at.wallM.color.set(PAINT[h.paint][1]);
    if (!h || !o || o.kind !== "tenant" || o.home !== at.id) return;
    const c = chapterOf(at.id); if (!c || !c.job) return;
    const w = h.who, T = TENANTS[w], name = nameOf(w), op = () => ({ emoji: T.emoji, person: rt.byId.tenant });
    const finish = async how => {
        if (S.open !== o) return;
        S.open = null; W.idle = 0;
        if (J.paint) h.paint = J.paint;
        const d = how === "self" ? 1 : how === "paid" ? 0 : -1;
        count(how); react(c.job + (how === "self" ? "Self" : ""), how === "self" ? { react: { kind: 1 } } : {});
        saveSoon();
        if (how === "self") { emit("landlady:done", { id: c.job, name }); rt.wait(1.6).then(() => { if (!rt.disposed && rt.byId.tenant) rt.bubble(c.done, rt.byId.tenant.p.obj, Math.max(3.4, c.done.length / 17), { hold: true }); }); }
        after(at.id, d);
    };
    const J = setupJob(rt, c.job, at, finish);
    rt.data.ll = J;
    rt.wait(1.5).then(() => { if (!rt.disposed) afterFloaters(rt, () => { if (rt.byId.tenant && !J.over) rt.bubble(c.in, rt.byId.tenant.p.obj, Math.max(3.4, c.in.length / 17), { hold: true }); }); });
    const old = rt.hots.find(x => x.id === "tenant");
    if (old) { const act = old.action; old.action = async r => {
        if (J.over || S.open !== o) return act(r);
        rt.data.llTalk = true;
        try {
            const cost = HANDYMAN.cost[c.job], i = await rt.choose(name, c.in, [ASK.self, ASK.pay(cost), ASK.leave[c.job]], op());
            if (i === 1) { if (!rt.pay(cost)) { await rt.say(name, "Your pocket says no. The wrench is free.", op()); return; } J.off(); await rt.say(name, HANDYMAN.say, op()); await finish("paid"); }
            else if (i === 2) { J.off(); await rt.say(name, c.bucket, op()); await finish("left"); }
        } finally { rt.data.llTalk = false; }
    }; }
}

on("boot", () => {
    if (OFF) return;
    try { RE() && RE().registry.addSource(RIVAL.source); } catch (e) { console.warn("[landlady] source", e); }
    if (ctx.foot && ctx.foot.addSpot) ctx.foot.addSpot(spot);
    // (while the rumor is out, the street has it too)
    try { ctx.react.addLine({ get line() { return pick(RUMOR); }, when: () => live() && !!S.open && S.open.id === "rumor" }); } catch (e) { /* no react */ }
    try { ctx.pins.good(p => (live() && S.open && p.id === "mine:" + S.open.home ? (n => `${n} ${/^the /i.test(n) ? "are" : "is"} waiting for you out front.`)(S.open.kind === "rival" ? HER.name : nameOf(who(S.open.home))) : "")); } catch (e) { /* no pins */ }
});
on("realestate:tenant", () => { if (live() && S.day != null) { sync(); saveSoon(); } });
on("town:leave", () => { dropPerson(); if (W.sign) { W.sign.removeFromParent(); W.sign = null; } W.signKey = ""; });
on("run:start", dropPerson);
hook("hud", dt => {
    W.t += dt || 1 / 60; if (W.t < 0.4) return; const el = W.t; W.t = 0;
    if (!live()) { if (W.p) dropPerson(); return; }
    try {
        const st = ctx.state; if (st !== "footRun" && st !== "playing") return;
        newDay();
        W.idle += el;
        // (she settled today's early and is still playing: one more may come, once a day)
        if (!S.open && !S.again && W.idle > TUNE.again && W.idle < 1e8 && !(ctx.engaged && ctx.engaged())) { S.again = 1; next(); }
        stand(); signs();
    } catch (e) { console.warn("[landlady] tick", e); }
});

ctx.landlady = {
    get on() { return live(); },
    /** What waits for her: { kind: "tenant" | "rival", home, id } | null */
    get open() { return S.open ? Object.assign({}, S.open) : null; },
    room,
    /** A tenant for life: never away (realestate/rent.js). */
    settled(id) { const h = S.homes[id]; return !!h && live() && h.ch >= story(h.who).length && h.mood >= 3; },
    /** What the auction / Mrs. Luxenbaum has come to: "" | "tenant" | "friend". */
    get peace() { return S.rival.done; },
    debug: { S, W, TUNE, PEOPLE, POSTS, MOVES, posts, postRec, next, newDay, sync, lapse, talk, openRival, close, spot, holdings, rivalOn, auctionHouse, reset() { Object.assign(S, { day: null, played: 0, homes: {}, open: null, last: "", since: null, rival: blankRival(), know: {}, story: {}, count: {}, posts: {}, again: 0 }); dropPerson(); W.signKey = "x"; saveSoon(); } },
};
