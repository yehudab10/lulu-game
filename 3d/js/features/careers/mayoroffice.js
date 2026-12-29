// features/careers/mayoroffice.js — 🏛️ BEING MAYOR (roadmap 64 stage 4; plan §6.7 "In office"; the role: roles/mayor.js;
// the term: election.js; the rules: vote.js). While she holds her town's office (the term she won):
//   • THE OFFICE IS HERS — cityhall's LOBBY_BUILDERS hook: the old mayor isn't at the desk (he's out campaigning for next
//     term), her own portrait hangs over his ("painted by herself"), the desk's ✋ is "🏛️ Work at your desk"; the secretary greets
//     her as Madam Mayor.
//   • OFFICE HOURS at the desk (an INDOOR shift, ≤ 2 a real day): she sits, the secretary brings the papers one at a time —
//     THE DECREE OF THE WEEK first when the week has none (three of roles/mayor.js › DECREES, seeded by the week), a
//     resident's letter, the Shmooze on the phone (the paper asks HER now), a developer with an envelope. Her picks are
//     the town's deeds (react) and her standing.
//   • THE DECREE lands on everyone in her town equally for the real week: the notice board says it, a banner over City
//     Hall's door says it, people on the street talk about it (bubbles), the neighbourhood group chat has the paper's line.
//   • RIBBONS: every ribbon cutting in her town is hers (cityhall/ribbon.js › RB.mayorLook: her deputy holds the far end,
//     she holds the scissors).
//   • THE STIPEND (vote.js › STIPEND): 400 a real week once she's done two duties that week (a decree, office hours, a
//     ribbon), inside the career cap; nothing done to or for a player pays.
//   • THE WAY OUT: the term ends (election.js), she resigns (📱 › 💼 Jobs › the mayor's row: the role's quitAsk), or a
//     SCANDAL: an envelope she took is found out by the Shmooze 1–4 played days later (odds on the row) → the decree is
//     undone, the town knows (react: crooked), a strike-free scandal mark; two in a term = she's removed (the old mayor
//     back, no running next term).
// Golden rule 11: her term is her own town's until the relay holds the world's (civic.js); the banner, the bubbles and the
// board are her world's. Never a decree that names, fines, taxes, bans or moves anything of anyone.
import * as THREE from "three";
import { ctx, on, emit, hook } from "../../core/ctx.js";
import { saveSoon } from "../../core/save.js";
import * as H from "../../hud.js";
import { LOBBY_BUILDERS } from "../cityhall/lobby.js";
import { RB } from "../cityhall/ribbon.js";
import { TOWNS } from "../cityhall/data.js";
import { CHAT_EXTRA } from "../react/index.js";
import { C as CROWD, HOOKS as CROWD_HOOKS } from "../homes/crowd.js";
import * as V from "./vote.js";
import { DECREES, SLATE } from "./roles/mayor.js";
import { ROLES } from "./roles/index.js";
import * as R from "./rules.js";
import { S, K, now, live, startShift, endShift, pushResult, INDOOR, blocked, why, payCareer, quit } from "./engine.js";
import { EL, C, pos, on_ } from "./election.js";
import { policyDesk, gripeLine } from "./govern.js";
import { officeRow, officeOffer } from "./crooked.js";
import * as NETC from "./civic.js";

export const OF = { force: {}, stats: { hours: 0, decrees: 0, ribbons: 0, stipends: 0, scandals: 0, bubbles: 0 }, cur: null, banner: null, t: 0, said: 0 };
const quiet = () => !!(EL.force.quiet || K.quiet);
const wait = (rt, s) => new Promise(res => { if (quiet()) return res(); let t = 0; const id = setInterval(() => { t += 0.05; if (t >= s || rt.disposed) { clearInterval(id); res(); } }, 50); });
const MY = ROLES.mayor;
const inTown = () => !!(ctx.town && ctx.town.active);
const townNow = () => (inTown() ? ctx.town.id : null);
const pick = a => a[Math.floor(Math.random() * a.length)];

/** Is she the mayor of `town` right now? */
export function isMayor(town) { if (!on_()) return false; const c = C(), p = pos(); return !!(c.office && c.office.town === town && c.office.term === p.term && S().roles.mayor); }
/** The real week (weeks since the epoch). */
const week = () => V.weekOf(OF.force.now != null ? OF.force.now : now());
/** The decree in force in `town` this week → a DECREES row | null (hers, while she's mayor; never an undone one). */
export function decreeNow(town) {
    if (!isMayor(town)) return null;
    const d = C().decree;
    if (!d || d.town !== town || d.week !== week() || d.undone) return null;
    return DECREES.find(x => x.id === d.id) || null;
}
function duty(kind) {
    const c = C(), w = String(week());
    c.duties[w] = (c.duties[w] | 0) + 1;
    saveSoon();
    EL.log.push({ ev: "duty", kind, n: c.duties[w], at: now() });
    const n = V.stipendDue(c.duties[w], c.paid[w]);
    if (n) {
        const p = payCareer(n, "careers:stipend");
        c.paid[w] = 1; saveSoon();
        OF.stats.stipends++;
        emit("careers:mayor", { a: "stipend", paid: p.n });
        if (!quiet()) H.toast(p.n ? `🏛️ The town pays its mayor: +${p.n} 💰${p.capped ? " · less, you worked a lot today" : ""}` : "🏛️ The stipend's in. The drawer's empty today, though.", "gold", { key: "careers", prio: 3 });
    }
}

// ── her office (cityhall's lobby, built when she walks in) ──
LOBBY_BUILDERS.push((rt, B, I) => {
    if (!isMayor(I.town)) return;
    const MO = I.MO, bz = I.bz;
    // the old mayor is out (campaigning for next term): his figure + his ✋ go; her portrait covers his
    const old = rt.byId.mayor;
    if (old) { try { if (old.p.obj.parent) old.p.obj.parent.remove(old.p.obj); } catch (e) { /* */ } rt.people = rt.people.filter(x => x !== old); delete rt.byId.mayor; }
    rt.hots = rt.hots.filter(h => h.id !== "mayor");
    B.sign(["MAYOR LULU", "painted by herself"], MO, 1.85, bz + 0.035, 1.3, 0.9, { bg: "#1565C0", fg: ["#FFE082", "#FFFFFF"], font: 54, border: "#E0B84A" });
    B.box(0.5, 0.04, 0.35, "#ECEFF1", MO - 0.35, 0.81, -1.3);          // papers on HER desk
    // the lobby's mayor poster is hers now (over the old one, a hair in front)
    B.sign(["MAYOR", "LULU", "She answers texts."], I.LB - 0.85, 1.7, bz + 0.045, 0.9, 1.15, { bg: "#1565C0", fg: ["#FFE082", "#FFFFFF", "#FFE082"], font: 70 });
    const ph = rt.hots.find(h => h.id === "poster");
    if (ph) ph.action = r => r.say("Lulu", pick(["Me. On a poster. Smiling at everyone. All the time.", "Somebody drew a mustache on me. Rude. A little bit good.", "The poster's bigger than the notice board. Priorities."]), { emoji: "🖼️" });
    rt.data.mayorDesk = { x: MO, z: -2.1 };
    rt.hot({ id: "mayor", x: MO, z: -0.5, r: 1.1, label: "🏛️ Work at your desk", action: r => desk(r) });
    const sec = rt.hots.find(h => h.id === "secretary");
    if (sec) {
        const prev = sec.action, T = TOWNS[I.town] || TOWNS.lakewood;
        sec.action = r => r.say(T.secretary.name, pick(SECRETARY), { emoji: "🗂️", person: r.byId.secretary, color: "#6A1B9A" });
        sec._prevMayor = prev;
    }
    // the board: her decree (when there is one this week)
    const board = rt.hots.find(h => h.id === "board"), d = decreeNow(I.town);
    if (board && d) { const prev = board.action; board.action = r => (Math.random() < 0.7 ? r.say("The notice board", d.board, { emoji: "📜", color: "#1565C0" }) : prev(r)); }
});
const SECRETARY = ["Madam Mayor! Your coffee. And your messages. Mostly your coffee.", "The old mayor called. He wants his chair back. I said no.", "Three people want a ribbon cut. One of them is a pothole.", "You have a meeting at two. It's with the pigeons. Don't ask."];

async function desk(rt) {
    const T = TOWNS[rtTown(rt)] || TOWNS.lakewood, o = { emoji: "🗂️", person: rt.byId.secretary || null, color: "#6A1B9A" };
    if (!isMayor(rtTown(rt))) return;
    if (S().shift) { await rt.say(T.secretary.name, "Finish what you're doing first, Madam Mayor.", o); return; }
    const b = blocked("mayor");
    const d = decreeNow(rtTown(rt));
    const mendelRow = officeRow(rtTown(rt));
    const opts = [b ? `🕐 Office hours · ${b === "twoShifts" ? "tomorrow" : "not now"}` : "🗂️ Hold office hours", "⚖️ The town's policy"].concat(mendelRow ? [mendelRow] : []).concat(["Not now"]);
    const i = await rt.choose(T.secretary.name, d ? `This week's decree: ${d.name}. The town's talking. Papers?` : "No decree this week yet, Madam Mayor. The town's waiting. Papers?", opts, o);
    if (i === 1) { if (await policyDesk(rt, T.secretary.name, o)) duty("policy"); return; }
    if (mendelRow && i === 2) { await officeOffer(rt, T.secretary.name, o); return; }
    if (i !== 0) return;
    if (b) { await rt.say(T.secretary.name, b === "twoShifts" ? "Twice today already. Even mayors go home." : why(b, "mayor") || "Not now, Madam Mayor.", o); return; }
    if (!startShift("mayor")) return;
    await INDOOR.mayor(rt, MY, o);
}
const rtTown = rt => (rt && rt.data && rt.data.V && rt.data.V.town) || townNow() || "lakewood";

// ── office hours (an INDOOR shift: the engine's clock, beacon and doors have no part in it) ──
INDOOR.mayor = async function officeHours(rt, r, o0) {
    const sh = S().shift;
    if (!sh || sh.role !== "mayor") return;
    const town = rtTown(rt), T = TOWNS[town] || TOWNS.lakewood, c = C();
    const me = rt.lulu.obj, was = { x: me.position.x, z: me.position.z, ry: me.rotation.y };
    const sec = rt.byId.secretary, secWas = sec ? { x: sec.p.obj.position.x, z: sec.p.obj.position.z, ry: sec.p.obj.rotation.y } : null;
    const o = Object.assign({}, o0, { person: sec || null });
    // the decree comes first when the week has none
    if (!decreeNow(town)) { const rest = sh.calls.filter(x => x.id !== "decree"); sh.calls = [{ id: "decree", pick: sh.seed | 0 }].concat(rest).slice(0, Math.max(2, sh.calls.length)); }
    else sh.calls = sh.calls.filter(x => x.id !== "decree");
    if (!sh.calls.length) sh.calls = [{ id: "letter", pick: sh.seed | 0 }];
    saveSoon();
    K.indoor = true; rt.lock = true;
    OF.cur = { town }; OF.stats.hours++;
    try {
        const D = rt.data.mayorDesk || { x: me.position.x, z: me.position.z };
        me.position.set(D.x, 0, D.z); me.rotation.y = 0;
        if (sec) { sec.p.obj.position.set(D.x + 0.9, 0, D.z + 1.3); sec.p.obj.rotation.y = Math.atan2(D.x - (D.x + 0.9), D.z - (D.z + 1.3)); }
        if (!quiet()) await rt.say(T.secretary.name, "Office hours, Madam Mayor. I'll bring them in one at a time.", o);
        while (sh.i < sh.calls.length && !rt.disposed) {
            const def = r.calls.find(x => x.id === sh.calls[sh.i].id);
            if (!def) { pushResult("okay"); continue; }
            const f = OF.force.pick;
            let q = "okay";
            if (def.kind === "decree") {
                const list = DECREES.slice(), dice = V.rng(V.seedOf(`${town}:${week()}:decrees`));
                for (let i = list.length - 1; i > 0; i--) { const j = Math.floor(dice() * (i + 1)); [list[i], list[j]] = [list[j], list[i]]; }
                const three = list.slice(0, 3);
                const i = f != null ? 0 : await rt.choose(T.secretary.name, "The decree of the week. Whatever you sign is on everyone's street by lunch. Equally. Which one?", three.map(d => `${d.icon} ${d.name}`).concat(["Not now"]), o);
                if (rt.disposed) break;
                if (i == null || i < 0 || i >= 3) break;
                const d = three[i];
                c.decree = { id: d.id, week: week(), town, at: now(), undone: false };
                NETC.sendDecree(town, d.id);              // (the shared ballot: the week's decree is the town's)
                saveSoon();
                OF.stats.decrees++;
                emit("careers:mayor", { a: "decree", id: d.id, town });
                try { rt.lulu.act("write"); } catch (e) { /* */ }
                try { if (sec) sec.p.act("clap"); } catch (e) { /* */ }
                if (!quiet()) await rt.say(T.secretary.name, `"${d.name}." Signed. It goes on the board and over the door. ${d.say[0]}`, o);
                duty("decree");
                q = "well";
            } else {
                const order = def.opts.map((_, k) => k);
                const dice = V.rng((sh.seed ^ (sh.i + 1) * 7919) >>> 0);
                for (let k = order.length - 1; k > 0; k--) { const j = Math.floor(dice() * (k + 1)); [order[k], order[j]] = [order[j], order[k]]; }
                const who = def.who === "{sec}" ? T.secretary.name : def.who;
                const i = f != null ? order.findIndex(k => def.opts[k].q === f) : await rt.choose(who, def.ask, order.map(k => def.opts[k].t).concat(["Not now"]), o);
                if (rt.disposed) break;
                if (i == null || i < 0 || i >= order.length) break;
                const op = def.opts[order[i]];
                q = op.q;
                try { const g = def.stage.lulu && def.stage.lulu[q]; if (g) rt.lulu.act(g === "take" ? "pocket" : g); } catch (e) { /* */ }
                if (op.fact && ctx.react && ctx.react.did) try { ctx.react.did("careers:mayor:" + def.id, { [op.fact[1]]: 1 }, [], op.fact[0]); } catch (e) { /* */ }
                if (op.envelope) envelope();
                if (!quiet()) await rt.say(who, op.say, o);
            }
            pushResult(q);
            await wait(rt, 0.3);
        }
        if (sh.res && sh.res.length) duty("hours");
    } catch (e) { console.error("[careers] office hours", e); }
    finally {
        OF.cur = null; K.indoor = false;
        if (!rt.disposed) { me.position.set(was.x, 0, was.z); me.rotation.y = was.ry; rt.lock = false; if (sec && secWas) { sec.p.obj.position.set(secWas.x, 0, secWas.z); sec.p.obj.rotation.y = secWas.ry; } }
        const s2 = S().shift;
        if (s2 && s2.role === "mayor") endShift(s2.back ? "done" : "walked");
    }
};
/** She took Mendel's envelope: coins inside the career cap; the Shmooze may find out 1–4 played days later (odds on the row). */
function envelope() {
    const c = C(), E = MY.envelope;
    const pd = played();
    const d = V.rng(V.seedOf(`env:${c.office ? c.office.term : 0}:${week()}:${now()}`));
    const found = OF.force.found != null ? !!OF.force.found : d() < E.odds;
    const out = pd + E.foundDays[0] + Math.floor(d() * (E.foundDays[1] - E.foundDays[0] + 1));
    c.envelope = { at: now(), out, found, week: week() };
    saveSoon();
    const p = payCareer(E.coins, "careers:envelope");
    if (p.n && !quiet()) H.toast(`✉️ +${p.n} 💰`, "", { key: "careers:env" });
    emit("careers:mayor", { a: "envelope", found });
}
function played() { try { return (ctx.react && ctx.react.debug && ctx.react.debug.S && ctx.react.debug.S.played) | 0; } catch (e) { return 0; } }
/** The Shmooze found the envelope out (a played day came): the decree is undone; two in a term → removed. */
export function scandalCheck(pd = OF.force.played != null ? OF.force.played : played()) {
    const c = C();
    if (!c.envelope || !c.envelope.found || pd < c.envelope.out) return false;
    c.envelope = null;
    scandal("MAYOR'S ENVELOPE: \"IT WAS FOR THE KUGEL FUND\". The decree is off.", "🗞️ The Shmooze found the envelope. Your decree's off. People are talking.");
    return true;
}
/** A scandal in office (an envelope, a kickback found out — crooked.js): the decree undone, the Shmooze's story, the town
 *  knows (react: crooked), power's standing takes its scandal; two in a term = removed. */
export function scandal(story, line) {
    const c = C();
    c.scandals = (c.scandals | 0) + 1;
    if (c.decree) c.decree.undone = true;
    c.news.push(story); c.news = c.news.slice(-6);
    saveSoon();
    OF.stats.scandals++;
    if (ctx.react && ctx.react.did) try { ctx.react.did("careers:mayor:scandal", { crooked: 2 }, [], "hall"); } catch (e) { /* */ }
    try { if (ctx.power && ctx.power.scandal) ctx.power.scandal(); } catch (e) { /* */ }
    emit("careers:mayor", { a: "scandal", n: c.scandals });
    if (c.scandals >= 2 && c.office) remove("scandal");
    else if (!quiet()) H.toast(line, "", { key: "careers", prio: 3 });
}
/** Out of office before the term's end (resigned / removed). removed = no running next term. */
export function remove(why = "resigned") {
    const c = C();
    if (!c.office) return false;
    const o = c.office;
    c.past = Object.assign({}, o, { lastTerm: o.term, removed: why === "scandal" || why === "recalled" });       // (removed: she may run again — with that on her record: election.js › marks)
    c.office = null; c.decree = null; c.elect = null;
    saveSoon();
    NETC.resign(o.town);                                             // (the shared ballot: the office goes back to the NPC for everyone)
    if (S().roles.mayor) { quit("mayor"); delete S().past.mayor; }
    emit("careers:role", { role: "mayor", rank: 0, how: why === "scandal" || why === "recalled" ? "removed" : "resigned" });
    EL.log.push({ ev: "outOfOffice", why, at: now() });
    if (why === "scandal" && !quiet()) H.toast("🏛️ Two scandals in one term. The council voted. The old mayor's back in the chair — he's already cutting a ribbon. (You can run again. Everyone will remember.)", "", { key: "careers", prio: 3 });
    return true;
}
// resigning from 📱 (the role's quit) = out of office at once
on("careers:role", e => { if (e && e.role === "mayor" && e.how === "quit" && C().office) remove("resigned"); });

// ── ribbons: every cutting in her town is hers (cityhall/ribbon.js asks) ──
RB.mayorLook = town => (isMayor(town) ? { short: "Deputy Mayor Gold", colors: { Top: "#7E57C2", Bottom: "#37474F", Hair: "#4E342E" } } : null);
on("cityhall:ribbon", e => {
    if (!e || e.phase !== "snip" || !e.hers || !isMayor(e.town)) return;
    const c = C(); c.ribbons = (c.ribbons | 0) + 1; saveSoon();
    OF.stats.ribbons++;
    duty("ribbon");
});

// ── the decree, out in town: the banner over City Hall's door + people talking ──
function bannerTex(d) {
    const cv = document.createElement("canvas"); cv.width = 512; cv.height = 96;
    const g = cv.getContext("2d");
    g.fillStyle = "#1565C0"; g.fillRect(0, 0, 512, 96); g.fillStyle = "#FFFFFF"; g.fillRect(0, 6, 512, 4); g.fillRect(0, 86, 512, 4);
    g.fillStyle = "#FFE082"; g.font = "700 40px Fredoka, Arial, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(d.banner, 256, 50, 480);
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace;
    return t;
}
function dropBanner() { const B0 = OF.banner; if (!B0) return; OF.banner = null; if (B0.m.parent) B0.m.parent.remove(B0.m); B0.m.geometry.dispose(); B0.m.material.map.dispose(); B0.m.material.dispose(); }
hook("hud", dt => {
    OF.t += dt;
    if (OF.t < 0.5) return;
    OF.t = 0;
    const town = townNow();
    if (on_() && C().envelope) scandalCheck();
    const d = town ? decreeNow(town) || NETC.decreeOf(town) : null;      // (…or another player's, on the shared ballot)
    if (!d || ctx.state === "interior" || ctx.state === "title") { if (!d) dropBanner(); return; }
    const sp = ctx.town.spot ? ctx.town.spot("cityhall") : null;
    if (sp && sp.nx != null && (!OF.banner || OF.banner.id !== d.id)) {
        dropBanner();
        const m = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 0.98), new THREE.MeshStandardMaterial({ map: bannerTex(d), roughness: 0.8, side: THREE.DoubleSide }));
        m.position.set(sp.x + sp.nx * 1.0, 4.1, sp.z + sp.nz * 1.0); m.rotation.y = Math.atan2(sp.nx, sp.nz); m.name = "DecreeBanner";
        ctx.scene.add(m); OF.banner = { id: d.id, m };
    }
    // a person near her says something about it, now and then (the town talking — a bubble, never a pop-up)
    const t = performance.now();
    if (t - OF.said > (OF.force.talkEvery || 22000) && ctx.state === "footRun") {
        const who = nearPerson();
        if (who) { OF.said = t; try { ctx.foot.say(who, pick(d.say), 2.6); OF.stats.bubbles++; } catch (e) { /* */ } }
    }
});
/** A point over the nearest townsperson within 14 m of her (homes' crowd: instanced people, so the bubble hangs on a
 *  small anchor at their head for the line's few seconds), or null. */
const ANCHOR = { o: null, t: 0 };
function nearPerson() {
    try {
        const me = ctx.foot && ctx.foot.pos;
        let best = null, bd = 14;
        for (const p of CROWD.peds || []) { if (p.type === "mail" || !isFinite(p.x)) continue; const dd = Math.hypot(p.x - me.x, p.z - me.z); if (dd < bd && dd > 2) { bd = dd; best = p; } }
        if (!best) return null;
        if (!ANCHOR.o) { ANCHOR.o = new THREE.Object3D(); ANCHOR.o.name = "DecreeTalk"; ANCHOR.o.userData.atHead = true; }
        if (!ANCHOR.o.parent) ctx.scene.add(ANCHOR.o);
        ANCHOR.o.position.set(best.x, best.look === "kid" ? 1.3 : 1.85, best.z); ANCHOR.o.updateMatrixWorld(true);
        return ANCHOR.o;
    } catch (e) { return null; }
}
// …and when she says hi to someone, now and then they bring it up (homes' crowd hook, chained after purpose's own)
on("boot", () => setTimeout(() => {
    const prev = CROWD_HOOKS.sayHi;
    CROWD_HOOKS.sayHi = (p, town) => {
        const g = town && isMayor(town) ? gripeLine(town) : null;
        if (g && Math.random() < 0.35) { OF.stats.bubbles++; return g; }      // (her policy, said back to her)
        const d = town ? decreeNow(town) || NETC.decreeOf(town) : null;
        if (d && Math.random() < 0.5) { OF.stats.bubbles++; return pick(d.say); }
        return prev ? prev(p, town) : null;
    };
}, 0));
on("town:leave", dropBanner);
on("title", dropBanner);

// ── the paper + the group chat: the Shmooze writes about HER (her public record: the decree, the ribbons, a scandal) ──
CHAT_EXTRA.push(pd => {
    if (!on_()) return [];
    const c = C(), out = [];
    const town = c.office && c.office.town;
    const d = town ? decreeNow(town) : null;
    if (d) out.push({ day: pd, who: "kvetchman", text: `MAYOR LULU'S DECREE: ${d.name.toUpperCase()}. ${d.chat}`, paper: true });
    for (const n of c.news.slice(-2)) out.push({ day: Math.max(0, pd - 1), who: "kvetchman", text: n, paper: true });
    // (her record, used against her: the Shmooze's headline while she's on the ballot)
    const p = pos(), m = c.filed && c.filed.term === p.term && c.filed.paid ? c.filed.marks || [] : [];
    if (m.length && p.stage !== "results") out.push({ day: pd, who: "kvetchman", text: RECORD[m[0]], paper: true });
    return out;
});

const RECORD = {
    warrant: "CANDIDATE LULU: WANTED BY POLICE, ALSO WANTED BY VOTERS? We asked. The police said yes. The voters said \"maybe\".",
    convicted: "FRESH FROM COURTROOM 2B, LULU RUNS FOR MAYOR. \"I've seen the inside of the system,\" she says. Literally.",
    judge: "A JUDGE FOR MAYOR? Lulu keeps the robe AND the ballot. The robe is not pleased.",
    fraud: "THE CAT VOTE: Lulu's campaign caught 'helping' democracy. She says it was enthusiasm.",
    removed: "SHE'S BAAACK: the mayor the council removed is running again. Her poster says \"SECOND CHANCES\". Ours says \"REALLY?\"",
};
export const officeDebug = { OF, C: () => C(), isMayor, decreeNow, scandalCheck, remove, desk, duty, week };
