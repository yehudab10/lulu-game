// features/fedprison/carpet.js — 🧶 THE CARPET JOB, the glue (words + numbers carpetdata.js, maths carpetrules.js).
//   inside:  one more row on a contact's ✋ (schemes.js › PLAN asks CREW here): Sal's idea → Yossel's badge → Hershy's form (and a
//            rehearsal with a towel) → Marty on the phone. Each is a whisper a CO may overhear (more whispers a prison day =
//            likelier); a plan drawn on a NAPKIN is on her phone outside, but the evening count may find it.
//   outside: robbery's entry hook (ctx.rob.addEntry("cage", …)) — "Carpet inspection." at the casino cage: he asks what the crew
//            told her inside; robbery rolls it, writes the job, sends the cops. Nothing here ever touches the wallet.
import * as THREE from "three";
import { ctx, on } from "../../core/ctx.js";
import { saveSoon } from "../../core/save.js";
import { INMATES } from "./data.js";
import { CARPET, FACTS, L } from "./carpetdata.js";
import * as CR from "./carpetrules.js";
import { S, T, note, live, chipShow } from "./state.js";

export const CFORCE = {};         // test knobs: overheard / search / nose / flop / eat (0–1), plan (r)
const roll = k => { const v = CFORCE[k]; if (v != null) { delete CFORCE[k]; return v; } return Math.random(); };
const pick = a => a[Math.floor(Math.random() * a.length)];
const plan = () => S.carpet || null;
const gone = id => S.informed.includes(id);
const PINSKY = rt => ({ emoji: "👮", color: "#455a64", person: rt.byId.pinsky });
const canJob = () => !!(ctx.rob && ctx.rob.addEntry);

// ── inside ──
const today = t => { if (!t.whisper || t.whisper.day !== t.day) t.whisper = { day: t.day, n: 0 }; return t.whisper; };
/** A whisper: true = a CO heard it (a write-up, more days, nothing arranged). */
async function overheard(rt, id) {
    const t = T(), w = today(t), p = CR.whisperP(w.n);
    w.n++;
    if (roll("overheard") >= p) { saveSoon(); return false; }
    await writeUp(rt, L.overheard);
    note("overheard", { id, days: CARPET.search.days, carpet: true });
    return true;
}
async function writeUp(rt, line) {
    const t = T(), d = CARPET.search.days;
    t.total += d; t.clean = false; t.writeups = (t.writeups | 0) + 1; saveSoon(); chipShow(true);
    await rt.say("CO Pinsky", line.replace("{d}", d), PINSKY(rt));
}
/** The carpet rows on this contact's ✋: [{ label, run(rt, S_) }] */
export function crewRows(id) {
    if (!S.contacts[id] || gone(id) || !canJob()) return [];
    const P = plan();
    if (id === "sal") return [{ label: L.row.sal, run: sal }];
    if (!P) return [];                                        // (nobody else knows there's a carpet)
    if (id === "yossel") return [{ label: L.row.yossel, run: yossel }];
    if (id === "hershy") return [{ label: P.page && !P.rehearsed ? L.row.hershy2 : L.row.hershy, run: P.page && !P.rehearsed ? rehearse : hershy }];
    if (id === "marty") return [{ label: L.row.marty, run: marty }];
    return [];
}
async function sal(rt, S_) {
    const P = plan(), me = INMATES.sal.name;
    if (P) {
        const st = CR.standing(P, S.informed), who = [st.pass && "Yossel's badge", st.page && "Hershy's paperwork", st.phone && "Marty's cousin voice"].filter(Boolean);
        return rt.say(me, L.sal.recap(CR.fact(P, "pile"), who.length ? ", " + who.join(", ") : ""), S_);
    }
    const i = await rt.choose(me, CR.fameNow(S.fame) > 0.05 ? L.sal.again : L.sal.pitch, L.sal.opts, S_);
    if (i !== 0 && i !== 1) return note("planNo", { id: "carpet" });
    if (await overheard(rt, "sal")) return;
    const N = S.carpet = CR.newPlan(S.priors | 0, i === 0, CFORCE.plan || Math.random); saveSoon();
    note("carpet", { step: "idea", napkin: N.napkin });
    await rt.say(me, i === 0 ? L.sal.napkin : L.sal.head, S_);
    await rt.say(me, L.sal.fact(CR.fact(N, "pile")), S_);
    await rt.say(me, L.sal.crew, S_);
}
async function yossel(rt, S_) {
    const P = plan(), me = INMATES.yossel.name, t = T();
    if (P.pass === 2) return rt.say(me, L.yossel.recap(CR.fact(P, "badge")), S_);
    const i = await rt.choose(me, P.pass ? L.yossel.more : L.yossel.pitch, P.pass ? L.yossel.upgrade : L.yossel.opts, S_);
    const want = P.pass ? (i === 0 ? 2 : 0) : i === 0 ? 1 : i === 1 ? 2 : 0;
    if (!want) return;
    if (want === 2 && CARPET.ink.some(k => !(t.bag[k] | 0))) return rt.say(me, L.yossel.need, S_);
    if (await overheard(rt, "yossel")) return;
    if (want === 2) for (const k of CARPET.ink) t.bag[k] -= 1;
    P.pass = want; saveSoon();
    note("carpet", { step: "badge", pass: want });
    await rt.say(me, want === 2 ? L.yossel.best : L.yossel.quick, S_);
    await rt.say(me, L.yossel.fact(CR.fact(P, "badge")), S_);
}
async function hershy(rt, S_) {
    const P = plan(), me = INMATES.hershy.name;
    if (P.page) { await rt.say(me, L.hershy.recap(CR.fact(P, "copy")), S_); return rt.say(me, L.hershy.did, S_); }
    if (await rt.choose(me, L.hershy.pitch, L.hershy.opts, S_) !== 0) return;
    if (await overheard(rt, "hershy")) return;
    P.page = true; saveSoon();
    note("carpet", { step: "page" });
    await rt.say(me, L.hershy.fact(CR.fact(P, "copy")), S_);
}
async function rehearse(rt, S_) {
    const P = plan(), me = INMATES.hershy.name;
    await rt.say(me, L.hershy.rehearse, S_);
    today(T()).n++;
    if (roll("flop") < CARPET.rehearseFlop) { note("carpet", { step: "flop" }); return writeUp(rt, L.hershy.flop + " A write-up and {d} more days."); }
    P.rehearsed = true; saveSoon();
    note("carpet", { step: "rehearsed" });
    await rt.say(me, L.hershy.good, S_);
}
async function marty(rt, S_) {
    const P = plan(), me = INMATES.marty.name;
    if (P.phone) return rt.say(me, L.marty.recap, S_);
    const i = await rt.choose(me, P.rumor ? L.marty.sulk : L.marty.pitch, L.marty.opts, S_);
    if (i === 1) { P.rumor = true; saveSoon(); note("carpet", { step: "rumor" }); return rt.say(me, L.marty.out, S_); }
    if (i !== 0) return;
    if (await overheard(rt, "marty")) return;
    P.phone = true; P.rumor = false; saveSoon();
    note("carpet", { step: "phone" });
    await rt.say(me, L.marty.in, S_);
}
/** The evening count (state.js › doSlot): CO Pinsky may find the napkin. */
export async function evening(rt) {
    const t = T(), P = plan();
    if (!t || !P || !P.napkin) return;
    if (roll("search") >= CR.searchP(P, today(t).n)) return;
    const i = await rt.choose("CO Pinsky", L.search.ask, L.search.opts, PINSKY(rt));
    if (i === 1 && roll("nose") < CARPET.search.nose) { note("napkin", { how: "nose" }); return rt.say("Lulu", L.search.nose, { emoji: "🤧" }); }
    P.napkin = false; saveSoon();
    if (i === 0) { note("napkin", { how: "ate" }); return rt.say("Lulu", L.search.ate, { emoji: "🍴" }); }
    if (i === 1) await rt.say("CO Pinsky", L.search.noseNo, PINSKY(rt));
    P.pass = 0; saveSoon();
    note("napkin", { how: "found" });
    await writeUp(rt, L.search.found);
}

// ── out ──
const text = (m, msg, need) => { try { const I = INMATES.sal; ctx.phone.inbox.post({ from: m.from, emoji: I.emoji, color: I.color, msg, thread: m.from, need: !!need }); } catch (e) { /* no phone */ } };
const nights = () => { try { return ctx.rob.countIn(); } catch (e) { return null; } };
const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Shabbos"];
/** "tonight" | "Tuesday" — the casino's next count night (robbery's seeded week). */
export function when() {
    const n = nights();
    if (n == null) return "some night";
    if (n === 0) return "tonight";
    return DAYS[(ctx.rob.today() + 4 + n) % 7];
}
export function released() { if (plan() && canJob() && !gone("sal")) text(L.out, L.out.msg(when()), true); }

// ── at the cage: the carpet itself (the strip on the floor gets shorter, the roll fatter, then it is on her shoulder) ──
function swirl() {
    const c = document.createElement("canvas"); c.width = c.height = 128;
    const g = c.getContext("2d"); g.fillStyle = "#7B1F3A"; g.fillRect(0, 0, 128, 128);
    g.strokeStyle = "#F2C14E"; g.lineWidth = 6; g.beginPath();
    for (let a = 0; a < Math.PI * 9; a += 0.15) { const r = 3 + a * 2; g.lineTo(64 + Math.cos(a) * r, 64 + Math.sin(a) * r); }
    g.stroke();
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function weave() {
    const c = document.createElement("canvas"); c.width = 128; c.height = 256;
    const g = c.getContext("2d"); g.fillStyle = "#8E2443"; g.fillRect(0, 0, 128, 256);
    g.strokeStyle = "#F2C14E"; g.lineWidth = 8; g.strokeRect(9, 9, 110, 238);
    g.fillStyle = "#F2C14E"; for (let y = 40; y < 240; y += 44) { g.beginPath(); g.moveTo(64, y - 16); g.lineTo(88, y); g.lineTo(64, y + 16); g.lineTo(40, y); g.fill(); g.fillStyle = g.fillStyle === "#f2c14e" ? "#2E9C8F" : "#F2C14E"; }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function carpet(rt) {
    const LEN = 2.4, W = 1.1, wt = rt.own(weave()), st = rt.own(swirl()), L0 = rt.lulu.obj.position;
    const strip = new THREE.Mesh(rt.own(new THREE.BoxGeometry(W, 0.03, LEN)), rt.own(new THREE.MeshStandardMaterial({ map: wt, roughness: 0.95 })));
    const side = rt.own(new THREE.MeshStandardMaterial({ color: "#8E2443", roughness: 0.95 })), end = rt.own(new THREE.MeshStandardMaterial({ map: st, roughness: 0.95 }));
    const tube = new THREE.Mesh(rt.own(new THREE.CylinderGeometry(1, 1, W, 20)), [side, end, end]);
    tube.rotation.z = Math.PI / 2; strip.name = "CarpetStrip"; tube.name = "CarpetRoll"; tube.castShadow = true;
    const g = new THREE.Group(); const lay = o => { g.position.set(o.x + 0.3, 0, o.z - 1.75); g.rotation.set(0, Math.PI, 0); }; lay(L0); g.add(strip, tube); rt.add(g);
    const set = (k, fat = 1) => {                       // k 0 = flat … 1 = rolled
        const left = Math.max(0.001, 1 - k), r = (0.05 + 0.13 * Math.sqrt(k)) * fat;
        strip.scale.z = left; strip.position.set(0, 0.02, -LEN / 2 + LEN * left / 2); strip.visible = k < 0.99;
        tube.scale.set(r, 1, r); tube.position.set(0, r + 0.02, -LEN / 2 + LEN * left);
    };
    set(0);
    const run = async (a, b, secs, fat) => { for (let k = 0; k <= 12 && !rt.disposed; k++) { set(a + (b - a) * k / 12, fat); await rt.wait(secs / 12); } };
    return {
        roll: fat => run(0, 1, 1.4, fat),
        lift(fat) { rt.lulu.obj.add(g); g.position.set(0.02, 1.02, 0.3); tube.position.set(0, 0, 0); g.rotation.set(0, 0, 0.12); tube.scale.set(0.18 * fat, 1.25, 0.18 * fat); },
        async spill() { const o = rt.lulu.obj.position; rt.add(g); lay(o); tube.scale.y = 1; await run(1, 0, 0.8); },
        off() { g.removeFromParent(); },
    };
}
/** One of the things they told her: the three answers in a fixed order; → 0 right · 1 wrong. */
async function quiz(rt, k, ask, W_, show = x => x) {
    const P = plan(), me = W_.name || "Mr. Weintraub";
    const i = await rt.choose(me, ask, FACTS[k].map(show), W_);
    const ok = i === (P[k] | 0);
    note("cageAsk", { k, ok });
    await rt.say(ok && k === "pile" ? "Lulu" : me, ok && k === "pile" ? L.cage.right[0] : ok ? L.cage.right[1] : pick(L.cage.wrong), ok && k === "pile" ? { emoji: "🥱" } : W_);
    return ok ? 0 : 1;
}
export const ENTRY = {
    id: "carpet",
    label: () => (live() && plan() ? L.cage.row : null),
    /** robbery calls this at the cage: her act → { base, share, cut, eye, wrong(), right() } | null (she thought better of it). */
    async approach(rt, { fat }) {
        const P = plan(), st = CR.standing(P, S.informed), w = rt.byId.cage, W_ = { person: w && w.p, emoji: "🎩", color: "#37474f" }, me = (w && w.name) || "Mr. Weintraub";
        W_.name = me;
        if (!fat && await rt.choose("Lulu", L.cage.thin, L.cage.thinOpts, { emoji: "🧶" }) !== 0) return null;
        const C = carpet(rt); let slips = 0;
        await rt.say("Lulu", L.cage.hello, { emoji: "🧶" });
        if (st.pass) slips += await quiz(rt, "badge", L.cage.badgeAsk, W_); else await rt.say(me, L.cage.badgeNo, W_);
        slips += await quiz(rt, "pile", L.cage.pileAsk, W_, f => L.cage.unit.replace("{f}", f));
        const all = await rt.choose("Lulu", L.cage.loadAsk, L.cage.load, { emoji: "🧶" }) === 0, f = all ? 1.7 : 1.15;
        if (st.phone) { const t = rt.byId.host || w; rt.bubble(L.cage.phone, t && t.p ? t.p.obj : rt.lulu.obj, 3); }
        await C.roll(f);
        if (st.page) slips += await quiz(rt, "copy", L.cage.copyAsk, W_);
        if (rt.disposed) return null;
        C.lift(f);
        rt.bubble(L.cage.go, rt.lulu.obj, 2.6);
        await rt.wait(1.6);
        const base = CR.baseRisk(P, { informed: S.informed, slips, all, fame: CR.fameNow(S.fame) }), cut = CR.cutOf(P, S.informed);
        note("cageGo", { slips, all, base });
        // (the plan is spent whichever way it goes — and the casino has now met a carpet inspector)
        const spent = () => { S.fame = CR.fameAfter(S.fame); S.carpet = null; S.carpets = (S.carpets | 0) + 1; saveSoon(); };
        return { base, share: all ? 1 : CARPET.half, cut, eye: CR.eyeOf(P, S.informed),
            async wrong() {
                spent(); text(L.lost, L.lost.msg, true);
                C.spill();
                await rt.say(me, pick(L.cage.no), W_);
                if (!st.pass) return [];
                const i = await rt.choose("Lulu", L.cage.badgeQ, L.cage.badgeOpts, { emoji: "🍴" });
                if (i === 0 && roll("eat") < CARPET.eat) { note("badge", { how: "ate" }); await rt.say("Lulu", L.cage.ate, { emoji: "🍴" }); return []; }
                note("badge", { how: "found" });
                await rt.say(i === 0 ? "Lulu" : me, i === 0 ? L.cage.ateNo : L.cage.proud, i === 0 ? { emoji: "🍴" } : W_);
                return [CARPET.charge];
            },
            async right(got, crew) { spent(); text(L.won, L.won.msg(got, crew), true); rt.bubble(pick(L.cage.ok), rt.lulu.obj, 3.4); await rt.wait(3); } };
    },
};
on("boot", () => { const add = () => (canJob() ? ctx.rob.addEntry("cage", ENTRY) : false); if (!add()) setTimeout(add, 0); });

// ── 📱 one line in Messages while there's a plan and she's out: the night, and the napkin (if it's still in her pocket) ──
export function napkinSvg(P) {
    const s = CR.standing(P, S.informed), t = (x, y, m, z = 13, r = 0) => `<text x="${x}" y="${y}" font-size="${z}" transform="rotate(${r} ${x} ${y})" font-family="Fredoka, 'Comic Sans MS', cursive" fill="#1a3a6b">${m}</text>`;
    const ln = d => `<path d="${d}" fill="none" stroke="#1a3a6b" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>`;
    const notes = [s.pass && `badge: ${CR.fact(P, "badge")}`, `pile: ${CR.fact(P, "pile")} mm. BORED.`, s.page && `he keeps ${CR.fact(P, "copy")}`, s.phone && "Marty = the cousin on the phone"].filter(Boolean);
    return `<svg viewBox="0 0 300 250" style="width:100%;max-width:340px;display:block;margin:8px auto" role="img" aria-label="The plan on a napkin">`
        + `<path d="M8 12 Q80 4 150 10 T292 8 Q298 80 291 130 T294 242 Q200 247 140 240 T10 243 Q3 170 9 120 T8 12Z" fill="#fffdf5" stroke="#d9cfb8" stroke-width="2"/><circle cx="246" cy="196" r="30" fill="none" stroke="#c9a06b" stroke-width="5" opacity=".35"/>`
        + ln("M22 40 H104 V112 H22 Z M38 40 V112 M54 40 V112 M70 40 V112 M86 40 V112") + t(34, 32, "the cage", 14)
        + ln("M180 88 H252 M180 112 H252") + `<ellipse cx="252" cy="100" rx="8" ry="12" fill="none" stroke="#1a3a6b" stroke-width="2.4"/><ellipse cx="252" cy="100" rx="3.5" ry="6" fill="none" stroke="#1a3a6b" stroke-width="2"/>` + ln("M180 88 Q172 100 180 112") + t(188, 80, "carpet (jingles)", 12, -4)
        + ln("M112 74 Q140 50 170 90 M170 90 L159 87 M170 90 L170 78") + `<circle cx="146" cy="104" r="6" fill="none" stroke="#1a3a6b" stroke-width="2.4"/>` + ln("M146 110 V126 M138 116 H154 M146 126 L140 136 M146 126 L152 136") + t(134, 150, "you", 12)
        + notes.map((m, i) => t(22, 172 + i * 19, m, 13, -1)).join("") + `</svg>`;
}
on("boot", () => {
    if (!ctx.phone || !ctx.phone.add) return;
    ctx.phone.add({ kind: "notice", id: "fpCarpet", order: 58, visible: () => live() && !!plan() && !T() && canJob(),
        row: () => ({ icon: "🧶", color: "#8E2443", title: "The carpet job", sub: nights() === 0 ? "The count is tonight, after midnight" : `The next count is ${when()}` }),
        render(el) {
            const P = plan(); if (!P) { el.innerHTML = ""; return; }
            el.innerHTML = `<div class="lp-note">The casino by JFK, the cage's side door, after midnight. The count is <b>${when()}</b>.</div>` + (P.napkin ? napkinSvg(P) : `<p class="lp-fine">No napkin. It's all in my head. I think.</p>`);
        } });
});
export const carpetDebug = { CFORCE, CR, CARPET, FACTS, crewRows, evening, when, ENTRY, napkinSvg, plan };
