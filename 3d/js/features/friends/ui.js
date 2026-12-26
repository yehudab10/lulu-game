// features/friends — what you see: the 👯 FRIENDS app (outside a party's Free Roam; inside one, openworld's 👯 app
// has a "My friends" row that opens the same views), 📍 Nearby's driver view (➕ ask a driver out in the world), the
// rows in a party friend's page, and ONE quiet chip ("🙋 Kugel Kid #37 wants to join you").
// Phone views are plain rows (D-pad + ✕/○, keyboard, touch). Nothing here pops up for a stranger: their ask shows
// only as a line on their row in 📍 Nearby.
//
// THE SCREEN IS SIMPLE ON PURPOSE (the owner, 2026-12-15: "really simple with friends rather than all these buttons
// and features"). The home view is, top to bottom, and nothing else:
//   [one line, only when friends can't see me — why, + a one-tap fix]  ·  asks, answered right on their row (✓ Yes /
//   ✗ No)  ·  my friends, one row each (playing: where + ▶ Join · not playing: greyed)  ·  ➕ Add a friend  ·  ⚙️ Settings
// Everything else is one tap further: a friend's name → her page (Join · Remove · Block) · ➕ → ONE page (her name,
// then the other ways as small rows: a link, a friend code, a 4-letter code, players near you, the asks I sent) ·
// ⚙️ → ONE page (who can join me · friend requests from · appear offline · blocked players).
// A new row belongs on one of those pages, not on the home view (test: scripts/tests3d/friendsui.js).
import { ctx, on, css, hook } from "../../core/ctx.js";
import { shared } from "../../core/save.js";
import * as H from "../../hud.js";
import * as ST from "./store.js";
import * as HS from "./handshake.js";
import * as BL from "./bell.js";
import * as VOTE from "./vote.js";
import * as MIS from "./missions.js";
import * as SV from "./server.js";
import * as CK from "./check.js";
import { roomPath } from "../multiplayer/net.js";
import { CODE_ABC } from "../party/net.js";
import { html as badgeHtml } from "../accounts/badges.js";

let X = null;                                   // index.js's code / join helpers
const V = { api: null, app: "friends", arg: null, lastCheck: -1e9, wait: "", busy: new Set(), downAt: 0, status: "" };
const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
// (🏅 features/accounts/badges.js: a friend's label / her own name as safe HTML, a badge as a small pill)
const nm = f => badgeHtml(ST.labelOf(f)), own = name => badgeHtml(name);
const row = (id, av, title, sub, meta = "", data = "", dis = false, cls = "") =>
    `<button class="btn lp-row${cls}" id="${id}"${data}${dis ? " disabled" : ""}><span class="lp-av">${av}</span><span class="lp-tx"><b>${title}</b>${sub ? `<small>${sub}</small>` : ""}</span>${meta ? `<span class="lp-meta">${meta}</span>` : ""}</button>`;
/** A small button that sits ON a row (▶ Join · ✓ Yes · ✗ No · a status line's fix). */
const tap = (id, label, data = "", cls = "", dis = false) => `<button class="btn fr-b${cls}" id="${id}"${data}${dis ? " disabled" : ""}>${label}</button>`;
/** One line, two things to tap: the row itself (→ her page) + what she can do right here. */
const duo = (main, ...taps) => `<div class="fr-two">${main}${taps.join("")}</div>`;
const SM = " fr-sm";                              // (a secondary row: smaller, flat)
const onc = (el, sel, fn) => el.querySelectorAll(sel).forEach(b => b.addEventListener("click", () => fn(b)));
const JOIN_TXT = { always: "Always", ask: "Ask me", nobody: "Nobody" };
const WHO_TXT = { everyone: "Everyone", fof: "Friends of friends", nobody: "Nobody" };
const WHO_SUB = { everyone: "Anyone who knows your name can ask", fof: "Only people who share a friend with you", nobody: "No one can send you a request" };
const ASK_TXT = { sent: "Sent! They'll see it next time they play.", friends: "You're friends now!", none: "No one has that name. Check the spelling.",
    self: "That's you!", closed: "They aren't taking friend requests.", full: "Your friends list is full.", outfull: "You've asked a lot of people. Wait for some answers first.",
    busy: "They can't take more requests right now.", slow: "That's a lot of requests. Try again later.", offline: "Can't send right now. Try again in a bit." };
const JOIN_SUB = { always: "Friends can join you any time", ask: "You get a little note and say yes or no", nobody: "No one can join. Friends still see you're playing." };
const partyRoam = () => !!(ctx.party && ctx.party.active && ctx.openworld && ctx.openworld.partyTowns && ctx.openworld.partyTowns());

css("friends", `
.fr-code { font: 700 34px/1.1 var(--font); letter-spacing: .18em; text-align: center; padding: 6px 0 2px; color: #8E24AA; }
.fr-in { width: 100%; box-sizing: border-box; font: 700 22px var(--font); letter-spacing: .14em; text-transform: uppercase; text-align: center;
  border-radius: 12px; border: 2px solid rgba(43,27,46,.28); background: #fff; color: var(--ink, #2b1b2e); padding: 6px; margin: 4px 0; }
.lp-row .fr-dot { display: inline-block; width: 9px; height: 9px; border-radius: 50%; margin-right: 6px; vertical-align: middle; }
.lp-row.fr-off { opacity: .62; }
/* a row with a tap on it (▶ Join · ✓ Yes / ✗ No): two buttons side by side — the D-pad's ← → moves between them */
.fr-two { display: flex; align-items: stretch; gap: 6px; flex: none; }
.lphone .fr-two > .btn.lp-row { width: auto; flex: 1 1 0; min-width: 0; }
.fr-two .lp-tx b { overflow-wrap: anywhere; }
.lphone .btn.fr-b { width: auto; flex: none; min-width: 52px; min-height: 44px; padding: 0 12px; border-radius: 16px; font: 800 14px var(--font);
  white-space: nowrap; color: var(--ink, #2b1b2e); background: rgba(43, 27, 46, .1); box-shadow: none; }
.lphone .btn.fr-b.fr-y { color: #fff; background: #43c463; box-shadow: inset 0 -3px 0 rgba(0, 0, 0, .18); }
.lphone .btn.fr-b.focus { transform: none; box-shadow: 0 0 0 3px var(--a, #E91E63); }
.lphone .btn.fr-b[disabled] { opacity: .5; cursor: default; }
/* the one line at the top when friends can't see me */
.fr-status { justify-content: space-between; text-align: left; font-weight: 600; line-height: 1.25; }
.fr-status > span { flex: 1; min-width: 0; }
.lphone .fr-status .btn.fr-b { background: #fff; color: #2b1b2e; }
/* a secondary row (the other ways to add a friend) */
.lphone .btn.lp-row.fr-sm { min-height: 46px; box-shadow: none; background: rgba(43, 27, 46, .07); }
.fr-sm .lp-av { width: 32px; height: 32px; font-size: 17px; }
body.tv .lphone .btn.fr-b { min-width: 76px; min-height: 60px; padding: 0 18px; font-size: 19px; } body.tv .fr-status { font-size: 18px; }
body.tv .fr-sm .lp-av { width: 44px; height: 44px; font-size: 24px; }
#frChip { display: none; align-items: center; gap: 8px; margin: 4px auto 0; width: max-content; max-width: min(92vw, 560px); border-radius: 999px;
  padding: 5px 14px; font: 700 14px var(--font); color: #fff; background: rgba(123,31,162,.9); box-shadow: 0 0 0 2px #CE93D8, 0 3px 8px rgba(0,0,0,.22);
  pointer-events: auto; cursor: pointer; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
body.tv #frChip { font-size: 20px; padding: 7px 18px; }
#frChip .frTxt { min-width: 0; overflow: hidden; text-overflow: ellipsis; }
#frChip .frAns { flex: none; min-width: 34px; height: 30px; border: 0; border-radius: 999px; font: 800 15px var(--font); color: #4A148C; background: #fff; cursor: pointer; }
#frChip .frAns[data-yes="0"] { color: #fff; background: rgba(255,255,255,.22); }
@media (max-width: 600px) { #frChip { font-size: 12.5px; padding: 4px 11px; } #frChip .frAns { min-width: 36px; height: 32px; } }
/* ci/cardui2: ✓ / ✕ are real thumb targets (≥ 44 × 40), ✓ green; the chip eases in */
#frChip { animation: frIn .18s cubic-bezier(.2, .8, .2, 1); } @keyframes frIn { from { opacity: 0; transform: translateY(-6px) scale(.96); } }
#frChip .frAns { min-width: 44px; height: 40px; font-size: 18px; }
#frChip .frAns[data-yes="1"] { background: #43c463; color: #fff; box-shadow: inset 0 -3px 0 rgba(0, 0, 0, .18); }
@media (prefers-reduced-motion: reduce) { #frChip { animation: none; } }
`);

// ── the 👯 app ────────────────────────────────────────────────────────────
function render(el, api, arg, app) {
    V.api = api; V.app = app || "friends"; V.arg = arg || null;
    const a = arg || {};
    if (!a.code) { if (X.C.mine) X.closeCode(); V.codeVal = ""; }       // (a code lives only while its screen is up)
    if (a.code) return codeView(el, api);
    if (a.add) return addView(el, api);
    if (a.set) return setView(el, api);
    if (a.req) return reqView(el, api, a.req);
    if (a.pick) return pickView(el, api);
    if (a.pcode) return partyCodeView(el, api);
    if (a.friend) return friendView(el, api, a.friend);
    if (a.blocked) return blockedView(el, api);
    if (a.check) return checkView(el, api);
    home(el, api);
}
const go = (api, arg) => api.open(V.app, V.app === "friends" ? arg : { fl: arg || {} });
/** The page above a page + the row she came from there (○ / ‹ Back lands on it). undefined = it IS the home view. */
function above(a) {
    if (!a) return undefined;
    if (a.code) return [{ add: 1 }, "#frCode"];
    if (a.pcode) return [{ add: 1 }, "#frPcode"];
    if (a.pick) return [{ add: 1 }, "#frPick"];
    if (a.blocked) return [{ set: 1 }, "#frBlocked"];
    if (a.check) return [{ set: 1 }, "#frCheck"];
    if (a.add) return [null, "#frAdd"];
    if (a.set) return [null, "#frSet"];
    if (a.friend) return [null, "#frF_" + a.friend];
    if (a.req) return [null, "#frRq_" + a.req];
    return undefined;
}
/** ○ / ‹ Back inside the friends views: up ONE page. → false on the home view (the phone takes it from there). */
export function back(api, arg = V.arg) {
    const up = above(arg);
    if (!up) return false;
    if (arg.pcode) { V.pCode = ""; V.pMsg = ""; }
    if (arg.add) { V.addMsg = ""; V.addVal = ""; }
    if (arg.pick) { V.pickMsg = ""; V.pickVal = ""; }
    go(api, up[0]);
    try { api.focus(up[1]); } catch (e) { /* an odd id: the page's first row it is */ }
    return true;
}
const dot = sk => `<i class="fr-dot" style="background:${skinHex(sk)}"></i>`;
function skinHex(sk) { const S = ctx.skins || null; const s = S && S[sk]; return (s && (s.hex || s.color)) || "#EC407A"; }
/** A text box on a phone page: what she typed survives a re-draw (kept in V[key]); its keys stay with the box. */
function typeBox(el, sel, key, enter) {
    const inp = el.querySelector(sel);
    if (V[key]) inp.value = V[key];
    inp.addEventListener("input", () => { V[key] = inp.value; });
    inp.addEventListener("keydown", e => { e.stopPropagation(); if (e.key === "Enter") enter(); if (e.key === "Escape") inp.blur(); });
    inp.addEventListener("click", () => inp.focus());
    return inp;
}

// ── the one line at the top: why friends can't see me right now (nothing when all is well) ──
/** → { id, text, fix?, go? } | null. Each reason in plain words; a one-tap fix where there is one. */
function offline() {
    if (ctx.native && ctx.native.ota && ctx.native.ota.solo) return { id: "solo", text: "You're playing solo because this copy of the app needs an update. Friends can't see you." };
    if (!X.live()) return { id: "net", text: ctx.friends && !ctx.friends.ok ? "Friends need a secure connection." : "Friends need an internet connection." };
    // (with friends in a group she's on the group's own connection, and "show other drivers" is her choice there:
    //  the two lines about the everyone world are for when she's out on her own)
    const M = ctx.mp, D = M._debug || {}, alone = !(ctx.party && ctx.party.active);
    const down = alone && !!D.want && !D.connected;
    if (!down) V.downAt = 0; else if (!V.downAt) V.downAt = Date.now();
    if (alone && shared.get().mpAutoOff) return { id: "online", text: "Play online is off. Friends can't see you out in the world.", fix: "Turn on", go: () => M.setOnline(true) };
    if (ST.S.hidden) return { id: "hidden", text: "You appear offline.", fix: "Show me", go: () => ST.setHidden(false) };
    // (not for the second a room switch takes — driving into a town is a reconnect)
    if (down && Date.now() - V.downAt >= (ctx.TEST ? 0 : 4000)) return { id: "server", text: "Can't reach the game server right now. Trying again…" };
    return null;
}
/** The home view is on screen right now (the 👯 app, or openworld's 👯 at "My friends list"). */
function homeUp() {
    try {
        const PH = ctx.phone && ctx.phone.isOpen && ctx.phone._dbg && ctx.phone._dbg.PH;
        if (!PH || !PH.app) return false;
        if (PH.app.id === "friends") return !above(PH.arg);
        return PH.app.id === "owparty" && !!(PH.arg && PH.arg.fl) && !above(PH.arg.fl);
    } catch (e) { return false; }
}
/** (ci/presence) A friend who isn't on, in a few true words: not playing · couldn't reach · not connected yet. */
function offWhy(f) {
    if (!ST.ready(f)) return "new friend · connects when they next play";
    const s = BL.seen.get(f.f);
    if (!s) return BL.checkingNow() ? "checking…" : "not playing";
    if (s.why === "quiet") return BL.checkingNow() ? "checking again…" : "couldn't reach them · trying again";
    if (s.why === "net") return "couldn't reach the game server";
    return "not playing";
}
const unsure = f => { const s = BL.seen.get(f.f); return !!(s && (s.why === "quiet" || s.why === "net")); };
/** The line follows what's true while she looks at it (she turned Play online on → it goes once she's connected). */
function statusTick() {
    if (!homeUp()) return;
    // (ci/presence) while she LOOKS at the list it keeps itself true: a knock round every 20 s (it used to need 👯 closed
    // and opened again)
    if (X.live() && ST.S.list.length && Date.now() - V.lastCheck > 20000 && !BL.checkingNow()) { V.lastCheck = Date.now(); BL.checkAll(); }
    const o = offline(), id = o ? o.id : "";
    if (id !== V.status) { V.status = id; refresh(); }
}

function home(el, api) {
    const L = ST.S.list, live = X.live();
    if (live && Date.now() - V.lastCheck > 20000 && L.length) { V.lastCheck = Date.now(); BL.checkAll(); }
    const st = offline();
    V.status = st ? st.id : "";
    let html = st ? `<div class="lp-lock fr-status" id="frStatus" data-why="${st.id}"><span>${esc(st.text)}</span>${st.fix ? tap("frFix", st.fix) : ""}</div>` : "";
    if (V.wait) html += `<p class="lp-note">⏳ ${esc(V.wait)}</p>`;
    // asks are answered right here: ✓ Yes / ✗ No on the row (her name opens her page — block / report live there)
    for (const q of BL.joinAsks()) {
        const f = ST.friend(q.f); if (!f) continue;
        html += duo(row("frJa_" + f.f, "🙋", nm(f), "wants to join you", "", ` data-fv="${f.f}"`),
            tap("frJy_" + f.f, "✓ Yes", ` data-jy="${f.f}"`, " fr-y"), tap("frJn_" + f.f, "✗ No", ` data-jn="${f.f}"`));
    }
    // (ci/accounts) requests that waited for her on the server — no pop-up, just these rows + the badge on 👯
    for (const r of SV.requests().inReq) {
        if (ST.isBlocked(r.f)) continue;
        const fid = esc(r.f), dis = V.busy.has(r.f);
        html += duo(row("frRq_" + fid, "🙋", esc(r.n || "A player"), "wants to be friends", "", ` data-rq="${fid}"`),
            tap("frRy_" + fid, "✓ Yes", ` data-ry="${fid}"`, " fr-y", dis), tap("frRn_" + fid, "✗ No", ` data-rn="${fid}"`, "", dis));
    }
    // my friends, one row each: who's playing first (where she is + ▶ Join), then the rest, greyed
    const isOn = f => !!(BL.seen.get(f.f) || {}).on;
    for (const f of L.filter(isOn)) {
        const s = BL.seen.get(f.f) || {}, here = together(f.f);
        const main = row("frF_" + f.f, esc(s.i || "🚗"), dot(f.sk) + nm(f), here ? "with you" : esc(s.w || "playing"), "", ` data-fv="${f.f}"`);
        html += here || s.j !== "nobody" ? duo(main, tap("frJ_" + f.f, here ? "▶ Go" : "▶ Join", ` data-join="${f.f}"`, " fr-y")) : main;
    }
    for (const f of L.filter(f => !isOn(f))) html += row("frF_" + f.f, "💤", dot(f.sk) + nm(f), esc(offWhy(f)), "", ` data-fv="${f.f}"`, false, " fr-off");
    if (!L.length) html += `<p class="lp-note" id="frNone">No friends yet.</p>`;
    const myName = SV.serverOn() && ctx.player && ctx.player.name ? ctx.player.name() : null;
    html += row("frAdd", "➕", "Add a friend", myName ? `Your name is ${own(myName)}. Tell your friends!` : "");
    html += row("frSet", "⚙️", "Settings", "");
    html += `<p class="lp-fine">You both have to say yes. Only friends can see you're playing or join you.</p>`;
    el.innerHTML = html;
    onc(el, "#frFix", () => { const o = offline(); if (o && o.go) o.go(); api.refresh(); });
    onc(el, "[data-join]", b => joinTap(api, b.dataset.join));
    onc(el, "[data-fv]", b => go(api, { friend: b.dataset.fv }));
    onc(el, "[data-jy]", b => { BL.answerJoin(b.dataset.jy, true); api.close(); });
    onc(el, "[data-jn]", b => { BL.answerJoin(b.dataset.jn, false); api.refresh(); });
    onc(el, "[data-rq]", b => go(api, { req: b.dataset.rq }));
    onc(el, "[data-ry]", b => answerReq(api, b.dataset.ry, true));
    onc(el, "[data-rn]", b => answerReq(api, b.dataset.rn, false));
    onc(el, "#frAdd", () => go(api, { add: 1 }));
    onc(el, "#frSet", () => go(api, { set: 1 }));
}
/** ✓ Yes / ✗ No on a friend request, right on its row (a "no" is never told to them). */
async function answerReq(api, fid, yes) {
    if (V.busy.has(fid)) return;
    const r = SV.requests().inReq.find(x => x.f === fid);
    V.busy.add(fid); api.refresh();
    let w = "offline";
    try { w = await SV.answer(fid, yes); } finally { V.busy.delete(fid); }
    if (yes) api.toast(w === "friends" ? `🤝 You and ${(r && r.n) || "they"} are friends!` : ASK_TXT[w] || ASK_TXT.offline);
    refresh(true);
}
/** Already in the same party as that friend? */
function together(fid) { const P = ctx.party; return !!(P && P.active && P.players.some(p => !p.me && (P.peer(p.uid) || {}).x && P.peer(p.uid).x.fid === fid)); }
async function joinTap(api, fid) {
    const f = ST.friend(fid); if (!f) return;
    if (together(fid)) { api.close(); const P = ctx.party, p = P.players.find(q => !q.me && (P.peer(q.uid) || {}).x && P.peer(q.uid).x.fid === fid); if (p && ctx.openworld && ctx.openworld.warpTo) ctx.openworld.warpTo(p.uid); return; }
    V.wait = `Knocking at ${ST.labelOf(f)}'s door…`; api.refresh();
    const msg = await X.join(fid, () => { V.wait = `Waiting for ${ST.labelOf(f)} to say yes…`; refresh(); });
    V.wait = "";
    if (/^🚀/.test(msg)) { if (ctx.phone && ctx.phone.isOpen) ctx.phone.closePhone(); H.toast(msg, "pink", { prio: 2 }); return; }
    if (ctx.phone && ctx.phone.isOpen) { refresh(); if (msg && V.api) V.api.toast(msg); }
    else if (msg) H.toast(msg, "", { prio: 2 });
}

// ── ➕ Add a friend: ONE page — her name first, then the other ways, then the asks I sent ──
function addView(el, api) {
    const srv = SV.serverOn(), me = srv && ctx.player && ctx.player.name ? ctx.player.name() : null;
    // (playing together needs the party relay, not the friends list's crypto / the EVERYONE layer)
    const canPlay = !!(ctx.party && ctx.party.allowed), near = nearbyOn();
    let html = "";
    if (me) {
        html += `<div class="lp-card"><span class="lp-tx"><b>Add a friend by name</b><small>Type their name. They say yes next time they play.</small></span></div>`;
        html += `<input class="fr-in nav" id="frName" maxlength="16" placeholder="Their name" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" style="text-transform:none;letter-spacing:.04em">`;
        html += row("frSendName", "📨", "Send a friend request", `Your name is ${own(me)}`);
        if (V.addMsg) html += `<p class="lp-note" id="frAddMsg">${esc(V.addMsg)}</p>`;
    } else if (srv) html += row("frPick", "🪪", "Pick your name", "Then friends can find you by name");
    for (const r of SV.requests().outReq) html += row("frOq_" + esc(r.f), "⏳", `Asked ${esc(r.n || "a player")}`, "Waiting for them to say yes. Tap to cancel.", "", ` data-oq="${esc(r.f)}"`);
    if (srv) html += `<div class="ow-sec">Other ways</div>`;
    html += row("frHost", "📤", "Play with a friend", "Send a link", "", "", !canPlay, SM);
    html += row("frCode", "🤝", "Add by code", "Yours or theirs", "", "", !X.live(), SM);
    html += row("frPcode", "🔑", "Join with a code", "A friend's 4-letter code", "", "", !canPlay, SM);
    if (near) html += row("frNear", "📍", "Players near you", "", "", "", false, SM);      // (ci/hud: 📍 Nearby lives here, not on the phone's home screen)
    html += row("frBack", "‹", "Back", "");
    if (near) html += `<p class="lp-fine">To add someone you meet, tap them in Nearby.</p>`;
    el.innerHTML = html;
    const send = async () => {
        const v = inp.value.trim(); V.addVal = v;
        if (!v) { V.addMsg = "Type their name first."; api.refresh(); return; }
        V.addMsg = "Sending…"; api.refresh();
        const r = await SV.ask({ to: v });
        V.addMsg = ASK_TXT[r] || ASK_TXT.offline;
        if (r === "sent" || r === "friends") V.addVal = "";
        refresh(true);
    };
    const inp = me ? typeBox(el, "#frName", "addVal", send) : null;
    onc(el, "#frSendName", send);
    onc(el, "#frPick", () => go(api, { pick: 1 }));
    onc(el, "[data-oq]", async b => { await SV.cancel(b.dataset.oq); refresh(true); });
    onc(el, "#frHost", async () => {
        if (!ctx.party || !ctx.party.hostRoam) return;
        ctx.party.hostRoam();
        api.close();
        // (the link goes out once the group is up: the same 📤 as 👯 › Invite)
        for (let i = 0; i < 40 && !(ctx.party.connected && ctx.party.code); i++) await new Promise(r => setTimeout(r, 250));
        if (ctx.party.connected && ctx.party.invite) { const msg = await ctx.party.invite(); if (msg) H.toast(msg, "pink", { prio: 2 }); }
    });
    onc(el, "#frCode", () => go(api, { code: 1 }));
    onc(el, "#frPcode", () => go(api, { pcode: 1 }));
    onc(el, "#frNear", () => api.open("nearby"));
    onc(el, "#frBack", () => back(api));
}
// ── ⚙️ Settings: ONE page ──
function setView(el, api) {
    let html = row("frJoinSet", "🚪", `Who can join me: ${JOIN_TXT[ST.S.join]}`, JOIN_SUB[ST.S.join]);
    if (SV.serverOn()) html += row("frWho", "📨", `Friend requests from: ${WHO_TXT[SV.who()]}`, WHO_SUB[SV.who()]);
    html += row("frHide", "🙈", `Appear offline: ${ST.S.hidden ? "On" : "Off"}`, ST.S.hidden ? "Friends see you as not playing" : "Friends can see you're playing, and roughly where", `<i class="lp-sw${ST.S.hidden ? " on" : ""}"></i>`);
    if (ST.S.blocked.length) html += row("frBlocked", "🚫", `Blocked players (${ST.S.blocked.length})`, "Tap to unblock");
    html += row("frCheck", "🩺", "Friends check", "A friend shows as not playing? Copy this and send it to us");
    html += row("frBack", "‹", "Back", "");
    el.innerHTML = html;
    onc(el, "#frCheck", () => go(api, { check: 1 }));
    onc(el, "#frJoinSet", () => { ST.setJoin(ST.JOIN[(ST.JOIN.indexOf(ST.S.join) + 1) % 3]); api.refresh(); });
    onc(el, "#frWho", async () => { await SV.setWho(SV.WHO[(SV.WHO.indexOf(SV.who()) + 1) % 3]); api.refresh(); });
    onc(el, "#frHide", () => { ST.setHidden(!ST.S.hidden); api.refresh(); });
    onc(el, "#frBlocked", () => go(api, { blocked: 1 }));
    onc(el, "#frBack", () => back(api));
}

// ── (ci/accounts) a request's page · pick a name ─────────────
/** 🔑 Join with a code: a friend's party code (4 letters) on a letter pad (a controller / TV can type it too) → you're
 *  taken to her (features/party join = a teleport; your own day goes on). */
function partyCodeView(el, api) {
    const c = V.pCode || "";
    let html = `<div class="lp-card"><span class="lp-tx"><b>Join with a code</b><small>Type your friend's 4-letter code. You keep playing your own day and go to them.</small></span></div>`;
    html += `<div class="fr-code" id="frPshow">${esc((c + "____").slice(0, 4))}</div>`;
    html += `<div class="fr-keys" style="display:grid;grid-template-columns:repeat(5,1fr);gap:4px;margin:4px 0">${[...CODE_ABC].map(ch => `<button class="btn nav" id="frPk_${ch}" data-pk="${ch}" style="padding:6px 0;min-width:0">${ch}</button>`).join("")}</div>`;
    html += row("frPdel", "⌫", "Delete a letter", "");
    html += row("frPgo", "▶", "Join", c.length === 4 ? "" : "Type all 4 letters", "", "", c.length !== 4);
    if (V.pMsg) html += `<p class="lp-note">${esc(V.pMsg)}</p>`;
    html += row("frBack", "‹", "Back", "");
    el.innerHTML = html;
    onc(el, "[data-pk]", b => { if ((V.pCode || "").length < 4) V.pCode = (V.pCode || "") + b.dataset.pk; V.pMsg = ""; api.refresh(); });
    onc(el, "#frPdel", () => { V.pCode = (V.pCode || "").slice(0, -1); api.refresh(); });
    onc(el, "#frPgo", () => {
        if (!(ctx.party && ctx.party.join && ctx.party.join(V.pCode || ""))) { V.pMsg = "That isn't a code. It's 4 letters."; api.refresh(); return; }
        V.pCode = ""; V.pMsg = ""; api.close();
    });
    onc(el, "#frBack", () => back(api));
}
/** A friend request's own page (her name on the home view): the same ✓ / ✗, plus Block and Report. */
function reqView(el, api, fid) {
    const r = SV.requests().inReq.find(x => x.f === fid);
    if (!r) { home(el, api); return; }
    let html = `<div class="lp-card ow-head"><span class="lp-av">🙋</span><span class="lp-tx"><b>${esc(r.n || "A player")}</b><small>wants to be friends</small></span></div>`;
    html += row("frRy", "🤝", "Be friends", "You can see when each other is playing, and join", "✓");
    html += row("frRn", "✋", "No thanks", "They won't be told");
    html += row("frRb", "🚫", "Block", "They can't ask you again");
    if (r.n) html += row("frRr", "🚩", "Report this name", "If it's rude or mean");
    html += row("frBack", "‹", "Back", "");
    el.innerHTML = html;
    onc(el, "#frRy", async () => { const w = await SV.answer(fid, true); api.toast(w === "friends" ? `🤝 You and ${r.n || "they"} are friends!` : ASK_TXT[w] || ASK_TXT.offline); go(api, null); });
    onc(el, "#frRn", async () => { await SV.answer(fid, false); go(api, null); });
    onc(el, "#frRb", async () => { await SV.answer(fid, false); ctx.friends.block(fid, ""); go(api, null); });
    onc(el, "#frRr", async () => { await ctx.accounts.report({ f: fid }); await SV.answer(fid, false); api.toast("🚩 Thanks for telling us."); go(api, null); });
    onc(el, "#frBack", () => back(api));
}
function pickView(el, api) {
    const A = ctx.accounts;
    let html = `<div class="lp-card"><span class="lp-tx"><b>Pick your name</b><small>Other players and your friends will see it. Don't use your real name.</small></span></div>`;
    for (const [i, n] of (V.ideas || []).entries()) html += row("frIdea" + i, "✨", esc(n), "Tap to take this name", "", ` data-idea="${esc(n)}"`);
    html += `<input class="fr-in nav" id="frMyName" maxlength="16" placeholder="Or type your own" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" style="text-transform:none;letter-spacing:.04em">`;
    html += row("frTake", "✓", "Use this name", "");
    if (V.pickMsg) html += `<p class="lp-note">${esc(V.pickMsg)}</p>`;
    html += row("frBack", "‹", "Back", "");
    el.innerHTML = html;
    if (!V.ideas) A.ideas("").then(l => { V.ideas = l; refresh(true); });
    const take = async n => {
        if (!n) { V.pickMsg = "Type a name, or tap one of the ideas."; api.refresh(); return; }
        const r = await A.setName(n);
        // (she has a name now: on to what she came for — her friend's name)
        if (r.ok) { V.pickMsg = ""; V.pickVal = ""; V.ideas = null; api.toast(`🪪 Hi, ${n}!`); go(api, { add: 1 }); return; }
        V.pickMsg = r.why === "taken" && r.sugg && r.sugg.length ? `Someone already has that name. Try ${r.sugg.slice(0, 2).join(", ")}…` : (A.rules.WHY[r.why] || A.rules.WHY.offline);
        if (r.sugg && r.sugg.length) V.ideas = r.sugg.slice(0, 3);
        refresh(true);
    };
    const inp = typeBox(el, "#frMyName", "pickVal", () => take(inp.value.trim()));
    onc(el, "[data-idea]", b => take(b.dataset.idea));
    onc(el, "#frTake", () => take(inp.value.trim()));
    onc(el, "#frBack", () => back(api));
}

function codeView(el, api) {
    const code = X.showCode();
    let html = `<div class="lp-card"><span class="lp-tx"><b>Your friend code</b><small>It works while this screen is open. A friend types it or opens your link, then you say yes.</small></span></div>`;
    html += code ? `<div class="fr-code">${esc(code)}</div>` : `<p class="lp-note">Friends need an internet connection.</p>`;
    if (code) html += row("frShare", "📤", "Share my link", "When they tap it, their ask shows up here");
    for (const q of HS.incoming("code")) {
        html += row("frCy_" + esc(q.peer), "🤝", "Someone used your code", "Say yes to be friends", "✓", ` data-cy="${esc(q.peer)}"`);
        html += row("frCn_" + esc(q.peer), "✋", "No thanks", "", "", ` data-cn="${esc(q.peer)}"`);
    }
    html += `<div class="ow-sec">A friend's code</div><input class="fr-in nav" id="frIn" maxlength="6" placeholder="ABC123" autocomplete="off" autocapitalize="characters" spellcheck="false">`;
    html += row("frSend", "🤝", "Ask to be friends", "They say yes on their screen");
    html += row("frBack", "‹", "Back", "");
    el.innerHTML = html;
    const send = async () => {
        const r = await X.useCode(inp.value);
        api.toast(r === "asked" ? "🤝 Asked! They say yes on their screen." : r === "full" ? `Your list is full (${ST.CAP})` : r === "bad" ? "That isn't a friend code" : r === "offline" ? "You're offline" : "That code isn't open right now");
    };
    const inp = typeBox(el, "#frIn", "codeVal", send);
    onc(el, "#frSend", send);
    onc(el, "#frShare", async () => api.toast(await share(code)));
    onc(el, "[data-cy]", async b => {
        const r = await HS.accept("code", b.dataset.cy);
        if (r === "full") api.toast(`Your list is full (${ST.CAP})`);
        else if (r === "expired" || r == null) api.toast("That request expired. Ask your friend to send it again.");
        else if (r === "accepted") api.toast("Connecting…");
        api.refresh();
    });
    onc(el, "[data-cn]", b => { HS.decline("code", b.dataset.cn); api.refresh(); });
    onc(el, "#frBack", () => back(api));
}
async function share(code) {
    const url = X.codeLink(code), text = `Be my friend in Lulu's Road Trip! Code ${code}`;
    try { if (navigator.share && !ctx.TEST) { await navigator.share({ title: "Lulu's Road Trip", text, url }); return "📤 Shared"; } } catch (e) { /* cancelled */ }
    try { await navigator.clipboard.writeText(url); return "📋 Link copied"; } catch (e) { return `Your code: ${code}`; }
}

/** A friend's small page (her name on the home view): Join when she's playing · Remove · Block. */
function friendView(el, api, fid) {
    const f = ST.friend(fid);
    if (!f) { home(el, api); return; }
    const s = BL.seen.get(fid) || {};
    let html = `<div class="lp-card ow-head"><span class="lp-av">${s.on ? esc(s.i || "🚗") : "💤"}</span><span class="lp-tx"><b>${dot(f.sk)}${nm(f)}</b><small>${s.on ? esc(s.w || "playing") : esc(offWhy(f))} · friends since ${new Date(f.at || Date.now()).toLocaleDateString()}</small></span></div>`;
    if (s.on && s.j !== "nobody") html += row("frJ", "▶", together(fid) ? `Warp to ${esc(f.n)}` : `Join ${esc(f.n)}`, "Show up right next to them");
    // (ci/presence) not on: one quiet tap knocks at their door again (the list also does it by itself every 20 s)
    if (!s.on && ST.ready(f) && X.live()) html += row("frRe", "↻", "Check again", unsure(f) ? "Couldn't reach them last time" : "");
    html += row("frRm", "👋", "Remove friend", "You can add each other again later");
    html += row("frBl", "🚫", "Block", "Removes them, and hides their asks for good");
    html += row("frBack", "‹", "Back", "");
    el.innerHTML = html;
    onc(el, "#frJ", () => joinTap(api, fid));
    onc(el, "#frRe", () => { BL.knock(f, "where").then(() => refresh()); api.refresh(); });
    onc(el, "#frRm", () => { ctx.friends.remove(fid); go(api, null); });
    onc(el, "#frBl", () => { ctx.friends.block(fid, f.n); go(api, null); });
    onc(el, "#frBack", () => back(api));
}
/** 🩺 The friends check (check.js): what's working between her and each friend, as text she can copy and send us. */
function checkView(el, api) {
    if (X.live() && ST.S.list.length && Date.now() - V.lastCheck > 15000 && !BL.checkingNow()) { V.lastCheck = Date.now(); BL.checkAll().then(() => refresh()); }
    const txt = CK.text();
    let html = `<p class="lp-note">Nothing private in here — just what's working between you and your friends.</p>`;
    html += `<pre id="frCheckTxt" style="white-space:pre-wrap;font:12px/1.35 ui-monospace,monospace;margin:6px 0;user-select:text">${esc(txt)}</pre>`;
    html += row("frCheckCopy", "📋", V.copied ? "Copied" : "Copy", "Paste it in your bug report or a message");
    html += row("frBack", "‹", "Back", "");
    el.innerHTML = html;
    onc(el, "#frCheckCopy", async () => { try { await navigator.clipboard.writeText(CK.text()); V.copied = 1; } catch (e) { V.copied = 0; } api.refresh(); setTimeout(() => { V.copied = 0; }, 3000); });
    onc(el, "#frBack", () => back(api));
}
function blockedView(el, api) {
    let html = `<p class="lp-note">Blocked players can't ask you again. Unblocking doesn't make you friends.</p>`;
    for (const b of ST.S.blocked) html += row("frU_" + b.f, "🚫", esc(b.n ? ST.labelOf(b) : "A player"), "Tap to unblock", "", ` data-ub="${b.f}"`);
    html += row("frBack", "‹", "Back", "");
    el.innerHTML = html;
    onc(el, "[data-ub]", b => { ctx.friends.unblock(b.dataset.ub); api.refresh(); });
    onc(el, "#frBack", () => back(api));
}

const nearbyOn = () => { try { return !!(ctx.phone && ctx.phone._dbg && ctx.phone._dbg.APPS.some(a => a.id === "nearby" && (!a.visible || a.visible()))); } catch (e) { return false; } };
// ── 📍 Nearby: a driver out in the world ──────────────────────────────────
/** A line for a driver's row in 📍 Nearby ("" = nothing). */
export function driverNote(peerId) {
    if (!X || !X.live()) return "";
    if (HS.incoming("mp").some(q => q.peer === peerId)) return "🤝 wants to be friends";
    const o = HS.outgoing("mp", peerId);
    return o === "ask" ? "➕ asked" : o === "done" ? "🤝 friends!" : "";
}
/** The driver's page: ➕ ask / ✓ accept / ✗ no thanks. */
export function driverView(el, api, peerId, name, back) {
    const inc = HS.incoming("mp").some(q => q.peer === peerId), out = HS.outgoing("mp", peerId);
    // 🚩 (features/accounts) only for a name the server vouched for — a colour + number has nothing to report
    const gp = ctx.mp && ctx.mp.peerById ? ctx.mp.peerById(peerId) : ctx.mp && ctx.mp._debug && ctx.mp._debug.peers ? ctx.mp._debug.peers[peerId] : null;
    const gRoom = (gp && gp.room) || roomPath();     // (🌍 place mode: a driver may be heard in the room next door)
    const rep = gp && gp.un && ctx.accounts && ctx.accounts.ghostName(gRoom, gp.id, gp.un, { always: true }) ? { t: gp.un, room: gRoom, rid: gp.id } : null;
    const sameRoom = !gp || !gp.room || gp.room === roomPath();   // (the in-person ask only reaches someone in my own room)

    let html = `<div class="lp-card ow-head"><span class="lp-av">👻</span><span class="lp-tx"><b>${esc(name)}</b><small>Another player out in the world</small></span></div>`;
    if (!X.live()) html += `<p class="lp-note">Friends need an internet connection.</p>`;
    else if (out === "done") html += `<p class="lp-note">🤝 You're friends! They're in 👯 Friends now.</p>`;
    else if (inc) html += row("frDy", "🤝", "Be friends", "They asked you. Say yes and you're friends.", "✓") + row("frDn", "✋", "No thanks", "They won't be told");
    else if (out) html += `<p class="lp-note">➕ Asked! When they say yes, you're friends.</p>`;
    else if (V.sent && V.sent[peerId]) html += `<p class="lp-note">📨 ${esc(V.sent[peerId])}</p>`;
    else if (rep || sameRoom) html += row("frDa", "➕", "Ask to be friends", ST.full() ? `Your list is full (${ST.CAP})` : "They'll see it next to your name in their Nearby", "", "", ST.full());
    if (rep) html += row("frRep", "🚩", "Report this name", "If it's rude or mean. You won't see it again.");
    html += row("frBack", "‹", "Back", "");
    el.innerHTML = html;
    onc(el, "#frRep", async () => { await ctx.accounts.report(rep); api.toast("🚩 Thanks for telling us."); back(); });
    onc(el, "#frDa", async () => {
        // (ci/accounts) a driver with a name the server vouched for: a request on the server — it waits if they drive off
        if (rep && SV.serverOn() && ctx.player.name()) { const w = await SV.ask({ t: rep.t, room: rep.room, rid: rep.rid }); (V.sent = V.sent || {})[peerId] = ASK_TXT[w] || ASK_TXT.offline; api.refresh(); return; }
        await HS.ask("mp", peerId); api.refresh();
    });
    onc(el, "#frDy", async () => { await HS.accept("mp", peerId); api.refresh(); });
    onc(el, "#frDn", () => { HS.decline("mp", peerId); back(); });
    onc(el, "#frBack", () => back());
}
// ── a party friend's page (openworld's 👯): ➕ / ✓ / ⭐ ─────────────────────
export function partyRow(uid) {
    if (!X || !X.live()) return "";
    const P = ctx.party, q = P && P.peer(uid), fid = q && q.x && q.x.fid;
    if (fid && ST.friend(fid)) return row("frPx", "⭐", "On your friends list", "They stay in Friends after today, too", "", "", true);
    if (HS.incoming("party").some(a => a.peer === uid)) return row("frPy", "🤝", "Be friends", "They asked you", "✓", ` data-fpy="${esc(uid)}"`);
    const o = HS.outgoing("party", uid);
    if (o === "ask") return row("frPa", "➕", "Asked to be friends", "Waiting for them to say yes", "", "", true);
    return row("frPa", "➕", "Add as a friend", ST.full() ? `Your list is full (${ST.CAP})` : "You both say yes, then you can join each other any time", "", ` data-fpa="${esc(uid)}"`, ST.full());
}
export function wirePartyRow(el, api) {
    onc(el, "[data-fpa]", async b => { await HS.ask("party", b.dataset.fpa); api.refresh(); });
    onc(el, "[data-fpy]", async b => { await HS.accept("party", b.dataset.fpy); api.refresh(); });
}

// ── 👯 › Games: the old lobby games as a vote (everyone says yes) ─────────
export function missionRows() {
    const o = MIS.offerNow();
    let h = "";
    if (o) {
        const who = ctx.party.players.find(m => m.uid === o.by);
        h += `<div class="lp-card"><span class="lp-av">${o.def.icon}</span><span class="lp-tx"><b>${esc(o.def.title)} · ${o.ins.length} in</b><small>${esc(who ? who.name : "A friend")} offered it · <span id="msLeft">${o.left}</span> s · ${esc(o.def.blurb || "")}</small></span></div>`;
        if (!o.iAmIn) h += row("msJoin", "✅", "Join in", "Play it together");
        if (o.mine && o.ins.length >= 2) h += row("msGo", "▶", "Go now", `${o.ins.length} playing`);
        if (o.mine) h += row("msOff", "✖", "Call it off", "Nobody minds");
        return `<div class="ow-sec">Missions</div>` + h;
    }
    const L = MIS.list();
    if (!L.length) return "";
    return `<div class="ow-sec">Missions</div>` + L.map(d => row("msO_" + d.id.replace(/[^a-z0-9]/g, "_"), d.icon, esc(d.title), esc(d.blurb || "Friends can join in"), "Offer", ` data-ms="${esc(d.id)}"`)).join("");
}
export function wireMissions(el, api) {
    onc(el, "[data-ms]", b => { const why = MIS.offer(b.dataset.ms); if (why) api.toast(why); else api.refresh({ top: true }); });      // (the offer, with "Go now", stands at the top of the page)
    onc(el, "#msJoin", () => { MIS.joinOffer(); api.refresh(); });
    onc(el, "#msGo", () => { MIS.goNow(); api.close(); });
    onc(el, "#msOff", () => { MIS.callOffOffer(); api.refresh(); });
}
on("group:offer", () => refresh());
// (ci/friends-stage2: the old lobby games are in 👯 › Games now — openworld's list, as invitations on everyone's own run)
export function voteRows() { return ""; }
export function wireVote(el, api) {
    onc(el, "[data-gv]", b => { const why = VOTE.propose(b.dataset.gv); if (why) api.toast(why); else api.refresh(); });
    onc(el, "#grYes", () => { VOTE.voteYes(); api.refresh(); });
    onc(el, "#grOff", () => { VOTE.callOff(); api.refresh(); });
}
on("group:vote", () => refresh());

// ── the one quiet chip: a friend waiting to join me (or, in a party, asking to be friends) ──
let chipEl = null, chipKey = "";
function chipTick() {
    const asks = BL.joinAsks(), pAsk = HS.incoming("party")[0];
    let html = "", tap = null;
    // (ci/friendsfix — fewer taps: ✓ / ✕ right on the chip, no phone needed; the rest of the chip still opens 👯)
    let ask = "";
    if (asks.length) { const f = ST.friend(asks[0].f); if (f) { ask = f.f; html = `<span class="frTxt">🙋 ${esc(ST.labelOf(f))} wants to join you</span><button class="frAns" data-yes="1" aria-label="Let her in">✓</button><button class="frAns" data-yes="0" aria-label="Not now">✕</button>`; tap = "join"; } }
    else if (pAsk) { const p = ctx.party && ctx.party.players.find(x => x.uid === pAsk.peer); html = `🤝 ${esc(p ? p.name : "A friend")} wants to be friends (📱 Friends)`; tap = "party"; }
    else if (VOTE.chipLine()) { html = esc(VOTE.chipLine()); tap = "party"; }               // (stage 2: a lobby game vote)
    else if (MIS.chipLine()) { html = esc(MIS.chipLine()); tap = "party"; }                 // (stage 2: a mission to join)
    else if (ctx.group && ctx.group.away) { html = esc(ctx.group.away); tap = "party"; }      // (stage 2: friends went another way)
    if (H.popupsBlocked() || (ctx.phone && ctx.phone.isOpen)) html = "";
    if (html === chipKey) return;
    chipKey = html;
    if (!chipEl) {
        chipEl = document.createElement("div"); chipEl.id = "frChip";
        chipEl.addEventListener("click", e => {
            const b = e.target && e.target.closest ? e.target.closest(".frAns") : null;
            if (b && chipEl.dataset.ask) { e.stopPropagation(); BL.answerJoin(chipEl.dataset.ask, b.dataset.yes === "1"); refresh(); return; }
            openApp(chipEl.dataset.tap === "party" ? { party: 1 } : null);
        });
        H.hudSlot("center").appendChild(chipEl);
        H.objective(chipEl, { prio: H.OBJ.mission + 5, id: "friendask" });      // (ci/hud: a friend waiting for her answer outranks a mission)
    }
    chipEl.dataset.tap = tap || "";
    chipEl.dataset.ask = ask;
    chipEl.innerHTML = html;
    chipEl.classList.toggle("tap", !!html);          // (it opens 👯; hud.js › objective)
    chipEl.style.display = html ? "flex" : "none";
}
/** Open the friends views on the phone (the 👯 app, or in a party's Free Roam openworld's 👯 at "My friends"). */
export function openApp(arg) {
    if (!ctx.phone || !ctx.phone.openPhone) return;
    if (partyRoam()) ctx.phone.openPhone("owparty", arg && arg.party ? null : { fl: arg || {} });
    else ctx.phone.openPhone("friends", arg);
}
/** Re-draw the friends view that's up. While she's typing a name a passing update waits (it would take the box from
 *  under her fingers) — `force` = it's the answer to her own tap. */
export function refresh(force) {
    chipKey = "\u0000";
    const box = document.activeElement;
    if (force !== true && box && (box.id === "frName" || box.id === "frMyName")) return;
    try {
        if (!(ctx.phone && ctx.phone.isOpen && V.api && ctx.phone._dbg && ctx.phone._dbg.PH.app && /^(friends|owparty|nearby)$/.test(ctx.phone._dbg.PH.app.id))) return;
        // (the cursor stays on HER row: an ask arriving above it moves every row down one)
        const f = document.querySelector("#lpApp .focus"), id = f && f.id;
        V.api.refresh();
        if (id) V.api.focus("#" + CSS.escape(id));
    } catch (e) { /* closed */ }
}

export function install(helpers) {
    X = helpers;
    const tryAdd = () => {
        if (!ctx.phone || !ctx.phone.addApp) return false;
        ctx.phone.addApp({
            // (order 5: first — a multiplayer game; ci/hud landing 3)
            id: "friends", icon: "👯", name: "Friends", order: 5, color: "#7E57C2", color2: "#E91E63",
            visible: () => !partyRoam(),
            badge: () => (BL.joinAsks().length || HS.incoming("party").length ? "!" : SV.badge() ? String(SV.badge()) : null),
            render(el, api, arg) { render(el, api, arg, "friends"); },
            back: api => back(api),
        });
        return true;
    };
    if (!tryAdd()) on("boot", tryAdd);
    for (const ev of ["friends:presence", "friends:checked", "friends:asks", "friends:joinAsk", "friends:server"]) on(ev, () => refresh());
    // opening 👯 asks the server what's new (requests that waited) — at most every 20 s
    on("phone:app", e => { if (e && (e.app === "friends" || e.app === "owparty") && ctx.accounts) ctx.accounts.hello(); });
    on("phone:close", () => { if (X.C.mine) X.closeCode(); V.addVal = V.addMsg = V.pickVal = V.codeVal = ""; });              // (a code lives only while its screen is up)
    on("phone:app", e => { if (e && e.app !== "friends" && !(e.app === "owparty" && V.app === "owparty")) { if (X.C.mine) X.closeCode(); } });
    setInterval(() => { try { chipTick(); statusTick(); } catch (e) { /* hud not ready */ } }, 400);
    hook("update", () => {
        // my random friend id in my party snapshot (members see who's already a friend)
        if (ctx.party && ctx.party.active && ctx.party.setX && !V.fidSet) { ctx.party.setX("fid", ST.me().fid); V.fidSet = true; }
        if (!(ctx.party && ctx.party.active)) V.fidSet = false;
    });
    // (who can join me + appear offline live in 👯 › Settings — the game's ⚙️ Settings must still fit 720p)
}
export { render };
