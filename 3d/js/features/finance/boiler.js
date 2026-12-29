// features/finance/boiler.js — 📞 THE BOILER ROOM (landing 7, roadmap 77 B). A broker's shift "on the phones in the back" at
// Shtick & Sons Securities — a parody of the sales-floor CULTURE (no real person, no film's people / lines / scenes, nothing
// sexual even by suggestion; every mark an NPC on a phone). careers runs the shift (INDOOR.broker with o.boiler): the calls
// ARE the shift's calls and careers pays them inside CAREER_DAY like any shift.
//   the morning: Mr. Shtick's speech → the chant (her line) → ⚡ Tuvia's can (ctx.buzz's made-up Shvitz, its own crash after;
//   she can say no) → three cold calls: the mark's hello, her line (honest / the push / the script's lie: rules.js › pitchQ),
//   the brass bell for each sale, THE CALL SHEET on the side → the board: top of it = THE BONUS ENVELOPE (paid through careers'
//   day — thin after a long one — `finance:bonus`) → after work, the dinner that costs a week's pay (a sink, `finance:party`).
//   The lie is the crooked play `boiler` (crook.js: ONE risk ledger, found = Tuvia's wire + the Commission's van, SECURITIES FRAUD).
// Shut with every desk (Shabbos / Yom Tov / night), never in Dina's mode (live()), no pop-ups: the talk + the sheet only.
import * as THREE from "three";
import { ctx, emit } from "../../core/ctx.js";
import { saveSoon, wallet } from "../../core/save.js";
import { S as CS, payCareer, pushResult } from "../careers/engine.js";
import { tone } from "../interiors/fx.js";
import { BOILER, SWITCH } from "./data.js";
import * as R from "./rules.js";
import { offered, crooked } from "./crook.js";
import { sheet, hideSheet, paper, stamp, act } from "./stage.js";

export const BL = { force: {}, stats: { shifts: 0, calls: 0, sales: 0, lies: 0, bonus: 0, parties: 0, pills: 0 }, cur: null, log: [] };
const B = BOILER;
const D0 = { emoji: "📞", color: "#4A148C" };

function drawSheet(c) {
    return (g, w, h) => {
        paper(g, w, h, `${B.sheetHead} · ${B.firm.split(" ")[0].toUpperCase()}`, "#4A148C");
        g.textAlign = "center"; g.fillStyle = "#4A148C"; g.font = "900 15px Fredoka, Arial, sans-serif";
        g.fillText(`${B.junk.t} — ${B.junk.name}`, w / 2, 62);
        g.fillStyle = "#6D4C41"; g.font = "700 10px Fredoka, Arial, sans-serif"; g.fillText(`(${B.junk.what})`, w / 2, 78);
        c.marks.forEach((m, i) => {
            const y = 108 + i * 40;
            g.textAlign = "left"; g.fillStyle = i === c.i ? "#4A148C" : "#37474F"; g.font = `${i === c.i ? 900 : 700} 12px Fredoka, Arial, sans-serif`;
            g.fillText(`${i === c.i ? "☎️" : "·"} ${m.name.length > 30 ? m.name.slice(0, 29) + "…" : m.name}`, 12, y);
            const r = c.res[i];
            if (r) { g.fillStyle = r === "bad" ? "#B71C1C" : "#2E7D32"; g.font = "800 11px Fredoka, Arial, sans-serif"; g.fillText(r === "lie" ? "SOLD 🔔 (the script)" : r === "well" ? "SOLD 🔔" : r === "okay" ? "a maybe" : "hung up", 28, y + 15); }
        });
        // the board
        const bd = R.board(c.seed, c.sold);
        g.fillStyle = "#263238"; g.fillRect(10, 232, w - 20, 82);
        g.fillStyle = "#FFD54F"; g.font = "900 11px Fredoka, Arial, sans-serif"; g.textAlign = "center"; g.fillText("THE BOARD", w / 2, 246);
        bd.rows.slice(0, 5).forEach((r, k) => { g.textAlign = "left"; g.fillStyle = r.who === "You" ? "#69F0AE" : "#ECEFF1"; g.font = "700 10px Fredoka, Arial, sans-serif"; g.fillText(`${r.who}`, 18 + (k % 2) * (w / 2 - 10), 262 + Math.floor(k / 2) * 16); g.textAlign = "right"; g.fillText("🔔".repeat(Math.min(4, r.n)) || "–", (k % 2 ? w - 16 : w / 2 - 6), 262 + Math.floor(k / 2) * 16); });
        g.fillStyle = "#9E9E9E"; g.font = "700 9px Fredoka, Arial, sans-serif"; g.textAlign = "center"; g.fillText("MADE-UP PEOPLE · PLAY MONEY · NOT ADVICE · A PARODY", w / 2, h - 12);
        if (c.stamp) stamp(g, c.stamp, w / 2 + 10, 200, c.stampC || "#4A148C");
    };
}
/** 🔔 the brass bell (a sound + the room's bell, if it has one, swings). */
function ring(rt, n = 3) {
    for (let k = 0; k < n; k++) setTimeout(() => { try { tone(1320, 0.09, "triangle", 0.05); } catch (e) { /* */ } }, k * 140);
    try { const b = rt.data.finBell; if (b) b.rotation.z = 0.5; } catch (e) { /* */ }
    try { if (rt.data.finInBoiler && ctx.wallst && ctx.wallst.boiler && ctx.wallst.boiler.ring) ctx.wallst.boiler.ring(); } catch (e) { /* */ }
    try { emit("finance:bell", { from: "boiler" }); } catch (e) { /* */ }
}
export const passOn = () => { try { const M = ctx.manhattan; return !!(M && M.on !== false && M.pass && typeof M.pass.give === "function"); } catch (e) { return false; } };
/** ci/wallst's own boiler room: its sales board shows the day (ctx.wallst.boiler.board([[name, n], …])). */
function wallBoard(rt, c) {
    try { if (rt.data.finInBoiler && ctx.wallst.boiler && ctx.wallst.boiler.board) ctx.wallst.boiler.board(R.board(c.seed, c.sold).rows.map(r => [r.who, r.n])); } catch (e) { /* */ }
}
const buzzLive = () => { try { return !!(ctx.buzz && ctx.buzz.live && ctx.buzz.live()); } catch (e) { return false; } };

/** THE MORNING + THE CALLS, inside careers' broker shift `sh`. → true when the shift ran to the end. */
export async function boilerShift(rt, o, sh) {
    const f = BL.force, boss = B.boss.name, D = Object.assign({}, D0, { name: boss });
    const seed = f.seed != null ? f.seed : sh.seed;
    const c = { seed, marks: R.marksFor(seed, sh.calls.length), res: [], i: 0, sold: 0, fast: false };
    BL.cur = c; BL.stats.shifts++;
    // the brass bell on her desk (it swings back after each ring) + a second phone
    let bell = null;
    try {
        const S = o.S || rt.data.finS;
        if (S && S.desk && !rt.data.finBell && !o.inBoiler) {
            bell = new THREE.Group(); bell.position.set(S.desk.x, 0.8, S.desk.z); bell.rotation.y = S.desk.ry || 0;
            const brass = new THREE.MeshLambertMaterial({ color: "#C9A646" });
            const post = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.34, 0.04), brass); post.position.set(-0.55, 0.17, -0.25); bell.add(post);
            const cup = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.14, 14, 1, true), brass); cup.position.set(-0.55, 0.3, -0.25); bell.add(cup);
            const ph = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.07, 0.14), new THREE.MeshLambertMaterial({ color: "#B71C1C" })); ph.position.set(-0.3, 0.035, 0.12); bell.add(ph);
            rt.add(bell); rt.data.finBell = cup;
            rt.every && rt.every(0.05, 0.05, () => { if (rt.data.finBell) rt.data.finBell.rotation.z *= 0.85; });
        }
    } catch (e) { /* */ }
    try {
        sheet(drawSheet(c));
        // the speech + the chant
        if (!f.quiet) await rt.say(boss, B.speech[Math.floor(R.h01(`speech:${sh.seed}`) * B.speech.length)], D);
        if (rt.disposed) return false;
        const ch = f.chant != null ? f.chant : await rt.choose(boss, B.chantAsk, B.chant, D);
        if (rt.disposed) return false;
        act(rt.lulu, ch === 2 ? "shrug" : "clap");
        if (!f.quiet) await rt.say("📞 The floor", B.chantSaid[Math.max(0, Math.min(2, ch | 0))], D0);
        // ⚡ Tuvia's can (the game's own made-up item; buzz decides what it does and the crash after)
        if (buzzLive() && !rt.disposed) {
            const pi = f.pill != null ? (f.pill ? 0 : 1) : await rt.choose("Tuvia", B.pillAsk, B.pillOpts, D0);
            if (pi === 0) { try { const r = ctx.buzz.take("shvitz", { from: "boiler" }); c.fast = !!(r && r.ok); } catch (e) { /* */ } BL.stats.pills++; }
            else if (!f.quiet && !rt.disposed) await rt.say("Tuvia", B.pillNo, D0);
        }
        // THE CALLS
        while (c.i < c.marks.length && !rt.disposed && CS().shift === sh) {
            const m = c.marks[c.i];
            sheet(drawSheet(c));
            if (!f.quiet) await rt.say(`☎️ ${m.name}`, m.hello, D0);
            if (rt.disposed) return false;
            const keys = ["honest", "push"].concat(offered("boiler") ? ["lie"] : []);
            let pick = f.pitch === "well" ? R.pitchFor(m) : f.pitch;
            if (!pick) { const k = await rt.choose("📞 Your line", B.pitchAsk(m, B.junk), keys.map(x => B.pitches[x]).concat(["🎒 Put the phone down (end the shift)"]), D0); if (rt.disposed || k == null || k < 0 || k >= keys.length) return false; pick = keys[k]; }
            let q = R.pitchQ(m, pick, c.fast);
            BL.stats.calls++;
            if (q === "lie") {
                BL.stats.lies++;
                if (!f.quiet) await rt.say(`☎️ ${m.name}`, B.say.lie, D0);
                ring(rt, 5);
                const x = await crooked(rt, "boiler", D0);
                c.res[c.i] = "lie"; c.sold++;
                q = x.caught ? "bad" : "okay";                    // (careers pays the call as a so-so one; the take is the lie's)
                if (x.caught) { BL.log.push({ m: m.id, pick, q: "caught" }); c.stamp = "CAUGHT"; c.stampC = "#B71C1C"; sheet(drawSheet(c)); pushResult("bad"); c.i++; break; }
            } else {
                c.res[c.i] = q;
                if (q === "well") { c.sold++; ring(rt, 3); BL.stats.sales++; }
                if (!f.quiet) await rt.say(`☎️ ${m.name}`, B.say[q][Math.floor(R.h01(`say:${sh.seed}:${c.i}`) * B.say[q].length)], D0);
            }
            BL.log.push({ m: m.id, pick, q }); if (BL.log.length > 30) BL.log.shift();
            emit("finance:call", { mark: m.id, pitch: pick, q });
            pushResult(q);
            c.i++;
            sheet(drawSheet(c));
            wallBoard(rt, c);
        }
        if (rt.disposed || c.i < c.marks.length) return c.i >= c.marks.length;
        // THE BOARD → THE BONUS ENVELOPE (paid through careers' day: thin after a long one — never a faucet)
        const bd = R.board(c.seed, c.sold);
        if (bd.hers && c.sold > 0) {
            const n = payCareer(B.bonus, "finance:bonus").n;
            BL.stats.bonus += n;
            c.stamp = "TOP!"; c.stampC = "#2E7D32"; sheet(drawSheet(c));
            if (!f.quiet) await rt.say(boss, B.contestWin(n), D);
            emit("finance:bonus", { n, from: "boiler", sold: c.sold });
        } else if (!f.quiet && !rt.disposed) await rt.say(boss, B.contestLose(bd.top), D);
        // AFTER WORK: the dinner that costs a week's pay (a sink)
        if (c.sold >= 2 && !rt.disposed) {
            const j = f.party != null ? (f.party ? 0 : 1) : await rt.choose("📞 The floor", B.partyAsk(B.party), B.partyOpts(B.party), D0);
            if (j === 0) {
                if (wallet.spend(B.party)) { BL.stats.parties++; if (!f.quiet) await rt.say("🥩 Gevaldik Grill", B.partySaid, D0); emit("finance:party", { cost: B.party, from: "boiler" }); }
                else if (!f.quiet) await rt.say(boss, B.partyBroke, D);
            }
        }
        // 🛣️ Tuvia's cousin's Easy-Peasy pass (ci/tunnel's toll: the borrowed one works until the owner reports it)
        if (!rt.disposed && passOn() && !ctx.manhattan.pass.has) {
            const k = f.pass != null ? (f.pass ? 0 : 1) : f.quiet ? 1 : await rt.choose("Tuvia", B.passAsk, B.passOpts, D0);
            if (k === 0 && ctx.manhattan.pass.give("borrowed")) { BL.stats.passes = (BL.stats.passes | 0) + 1; if (!f.quiet) await rt.say("Tuvia", B.passTook, D0); emit("finance:pass", { kind: "borrowed", from: "boiler" }); }
        }
        saveSoon();
        return true;
    } finally {
        hideSheet();
        BL.cur = null;
        if (bell) { try { bell.parent && bell.parent.remove(bell); } catch (e) { /* */ } rt.data.finBell = null; }
    }
}
export const boilerOn = () => !!SWITCH.boiler;
