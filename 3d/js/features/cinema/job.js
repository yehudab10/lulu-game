// features/cinema/job.js — 💼 A SHIFT AT THE DENT: she's behind the counter, they come up one by one and want something (it's over their heads), three buttons; then the projector stops and
// she's the one who runs. And 🔠 her money on the front: the missing letter, a plaque, and everybody who liked it better before.
// THE SAVE (store "cinema"): work { d: the day, n: shifts today, all, side, at } · mended: 0 never · 1 the letter's in · 2 she had it taken out again
import * as THREE from "three";
import { emit } from "../../core/ctx.js";
import { saveSoon } from "../../core/save.js";
import { spawnPerson } from "../../core/people.js";
import { dissolve } from "../../core/transition.js";
import { payCareer } from "../careers/engine.js";
import { thin } from "../earn/common.js";
import { wear } from "../broadway/onstage.js";
import { painted, words } from "../broadway/kit.js";
import { H, L as LL, JOB, LETTER, PRICE } from "./data.js";
import { keys, EDGE, PIC, uiRoot, AUTO } from "./shoot.js";
import { SFX, MORE } from "./score.js";
import { S } from "./state.js";
import { thread } from "./room.js";
import { tub } from "./friends.js";
const pick = L => L[Math.floor(Math.random() * L.length)], WANTS = ["ticket", "corn", "candy"], X = H.W / 2 - 0.75, Z = -11.9, AT = H.W / 2 - 2.78;
const T = {
    ask: "You want to WORK? Here? Nobody's asked since 1974. He's still upstairs. No, he's fine.", slow: ["Again? It's quiet now. It pays what quiet pays.", "There's always something to sweep. It pays like sweeping."],
    opts: ["Give me the apron", "About that sign outside…", "Never mind"], start: "They want what's over their heads. Give it to them. If they want two things, in ORDER. We're not animals.", up: "It STOPPED! You run! I'll wave at them!", off: "She's GOING. In the middle of the corn. Leave the apron, it's a rental.",
    end: [[0.85, "Nobody complained! I don't know what to do with myself."], [0.6, "Good. The lady with the hat wanted candy. She'll live."], [0, "They got SOMETHING. Something is also a thing."]], paid: n => `${n} coins. And the popcorn from the bottom.`,
    side: "Psst. No ticket. Twelve coins, for YOU. He never counts.", sideOpts: ["Take the twelve coins", "Sell him a ticket like a person"], caught: "I count. I ALWAYS count. It's the only thing I do sitting down. No pay today, and that's fifteen back.", sold: "He'll be back. He tries it with the popcorn too.",
    letter: p => `The letter? We HAD it. It wanted more money. ${p} coins: the letter, the ladder, and a plaque with your name on it. Spelled.`, letterOpts: p => [`Fix it · ${p} 💰`, "Leave it"], fixed: "It's UP! You can read it from the BUS! …And from now on you don't pay for a ticket. You're a letter.", poor: "It's a lot for one letter. That's what I said. In 1961.",
    back: "They hate it. Moshe came in, he looked up, he said \"What's THIS?\" I can take it out again. It's in my drawer in one minute.", backOpts: ["Take it out again", "It stays"], out: "There. Now it looks like us. The plaque stays, though. The plaque I like.", in: "Back in? Ninety, for the ladder. My knees are included.", inOpts: ["Put it back in · 90 💰", "Leave it"],
};
const REG = { 1: ["I can READ it now. I don't like it.", "What's the matter with the sign? It's all there.", "It used to make me THINK. Now it just tells me.", "My wife found the place right away. Forty years I had an excuse."], 2: ["THERE it is. That's the sign I know.", "They took a letter out! Finally, somebody with taste.", "Which one's missing today? Don't tell me."] };
export const lobby = () => (S.mended && Math.random() < 0.6 ? REG[S.mended] : null), plaque = () => S.mended > 0;
const day = () => new Date().toDateString(), work = () => { const w = S.work || (S.work = { d: "", n: 0, all: 0, side: 0, at: 0 }); if (w.d !== day()) { w.d = day(); w.n = 0; } if (w.side && Date.now() - w.at > JOB.forget) w.side = 0; return w; };
/** What a shift is worth before the payroll: how good it was (0 … 1). Pure. */
export const worth = k => Math.round(JOB.want * (JOB.least + (1 - JOB.least) * Math.max(0, Math.min(1, k))));
export const mult = n => thin(n, JOB.full), risk = side => Math.min(0.9, JOB.risk + JOB.riskUp * side);

export async function ask(rt, B, person) {
    const w = work(), say = (s, e = "🎟️") => rt.say(LL.who, s, { emoji: e, person }), i = await rt.choose(LL.who, w.n >= JOB.full ? pick(T.slow) : T.ask, T.opts, { emoji: "💼", person }); if (i === 0) return shift(rt, B); if (i !== 1) return;
    if (!S.mended) { if (await rt.choose(LL.who, T.letter(LETTER.price), T.letterOpts(LETTER.price), { emoji: "🔠", person }) !== 0) return; if (!rt.pay(LETTER.price)) return say(T.poor); S.mended = 1; saveSoon(); SFX.gong(); build(rt, B); emit("cinema:letter", { in: true }); return say(T.fixed, "🔠"); }
    if (S.mended === 1) { if (await rt.choose(LL.who, T.back, T.backOpts, { emoji: "🔠", person }) !== 0) return; S.mended = 2; saveSoon(); MORE.plop(); emit("cinema:letter", { in: false }); return say(T.out, "🔠"); }
    if (await rt.choose(LL.who, T.in, T.inOpts, { emoji: "🔠", person }) !== 0) return; if (!rt.pay(LETTER.again)) return say(T.poor); S.mended = 1; saveSoon(); SFX.gong(); return say("Up. They'll complain by six.", "🔠");
}
/** The plaque, by the street door. */
export function build(rt, B) { if (!S.mended || B.brass) return; const own = (...x) => rt.own(...x), m = B.brass = painted(own, 1.15, 0.72, (g, w, h) => { const q = g.createLinearGradient(0, 0, w, h); q.addColorStop(0, "#E9C46A"); q.addColorStop(0.5, "#FFF0B8"); q.addColorStop(1, "#C9963A"); g.fillStyle = q; g.fillRect(0, 0, w, h); g.strokeStyle = "#7A5316"; g.lineWidth = w * 0.02; g.strokeRect(w * 0.035, h * 0.055, w * 0.93, h * 0.89); for (const [x, y] of [[0.07, 0.11], [0.93, 0.11], [0.07, 0.89], [0.93, 0.89]]) { g.fillStyle = "#7A5316"; g.beginPath(); g.arc(w * x, h * y, w * 0.013, 0, 7); g.fill(); } words(g, "ONE LETTER", w / 2, h * 0.27, w * 0.8, h * 0.2, "#4A2E0A"); words(g, "given by", w / 2, h * 0.46, w * 0.5, h * 0.11, "#4A2E0A", { weight: 400 }); words(g, "LULU", w / 2, h * 0.65, w * 0.7, h * 0.22, "#4A2E0A"); words(g, "(the others were ours)", w / 2, h * 0.84, w * 0.7, h * 0.1, "#4A2E0A", { weight: 400 }); }, { px: 512, double: false }); m.position.set(-H.W / 2 + 0.07, 1.75, -12.55); m.rotation.y = Math.PI / 2; B.D.lobby.add(m); }

// ── the counter ──
const COL = ["#6A1B9A", "#00695C", "#C62828", "#283593", "#EF6C00", "#AD1457", "#37474F", "#558B2F"];
const imgs = {}; for (const k of WANTS) { const im = imgs[k] = new Image(); im.src = "data:image/svg+xml," + encodeURIComponent(PIC[k].replace("<svg ", `<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" `)); }
function bubble(rt) { const c = document.createElement("canvas"); c.width = 256; c.height = 150; const t = rt.own(new THREE.CanvasTexture(c)); t.colorSpace = THREE.SRGBColorSpace; const s = new THREE.Sprite(rt.own(new THREE.SpriteMaterial({ map: t, depthTest: false, toneMapped: false }))); s.scale.set(0.95, 0.557, 1); s.renderOrder = 8; s.userData.draw = (L_, k) => { const g = c.getContext("2d"); g.clearRect(0, 0, 256, 150); const w = L_.length > 1 ? 220 : 128, x = 128 - w / 2; g.fillStyle = "#fff"; g.strokeStyle = "#2B1B2E"; g.lineWidth = 6; g.beginPath(); g.roundRect(x, 5, w, 108, 30); g.fill(); g.stroke(); g.beginPath(); g.moveTo(114, 110); g.lineTo(128, 142); g.lineTo(142, 110); g.fill(); g.beginPath(); g.moveTo(114, 113); g.lineTo(128, 142); g.lineTo(142, 113); g.stroke(); L_.forEach((q, i) => g.drawImage(imgs[q], 128 - L_.length * 46 + i * 92, 12, 84, 84)); g.fillStyle = k > 0.45 ? "#69C98A" : k > 0.2 ? "#FFC24A" : "#FF6B5E"; g.beginPath(); g.roundRect(x + 16, 97, (w - 32) * Math.max(0.04, k), 8, 4); g.fill(); t.needsUpdate = true; }; return s; }
export async function shift(rt, B) {
    const o = rt.lulu.obj, was = o.position.clone(), ry = o.rotation.y, zel = B.zelig.p.obj, zw = zel.position.clone(), cols = rt.cols.filter(c => c.on), w = work(); for (const c of cols) c.on = false; rt.busy = true; B.job = { got: 0, n: 0 }; const st = B.job; let off = null; const Q = [], own = (...x) => rt.own(...x), G = new THREE.Group(), want = bubble(rt); G.add(want); want.visible = false; rt.add(G); const gift = tub(own); gift.visible = false; G.add(gift);
    const P = [0, 1, 2, 3].map(i => { const p = spawnPerson(i % 2 ? "npcWoman" : "npcMan", { colors: { Top: COL[(i * 3 + w.all) % 8], Hair: ["#2B1B12", "#BDBDBD", "#9E7B4F", "#5A3A22"][i] } }); p.obj.visible = false; G.add(p.obj); return p; });
    await new Promise(res => dissolve(() => { o.position.set(X, 0, Z); o.rotation.y = -Math.PI / 2; zel.position.set(X, 0, Z + 1.75); off = wear(rt.lulu, ["apron", ["cap", "#96202E"]]); uiRoot.classList.add("on", "job"); document.body.classList.add("dentshoot"); keys(...WANTS); res(); })); B.cap.say("Zelig", T.start, 4.2, "#FFE082");
    rt.camFn = r => { const c = r.set.camera, up = innerWidth < innerHeight, f = up ? 68 : 40; if (c.fov !== f) { c.fov = f; c.updateProjectionMatrix(); } c.position.set(2.1, 2.15, -14.95); c.lookAt(up ? 4.3 : 4.62, up ? 1.0 : 1.32, Z); return true; };
    let i = 0, cur = null, t = AUTO.on ? 0.3 : 3.0, flash = 0; const N = JOB.people, next = () => { const p = P[i % 4], hard = i / N; cur = { p, i, want: hard > 0.35 && Math.random() < 0.45 ? [pick(WANTS), pick(WANTS)] : [pick(WANTS)], k: 0, left: 1, sec: JOB.patience[0] + (JOB.patience[1] - JOB.patience[0]) * hard, phase: "in", drawn: -1 }; st.cur = cur; if (cur.want.length > 1) cur.sec *= 1.35; i++; p.obj.visible = true; }, step = (q, x, z, dt, sp = 2.6) => { const ob = q.obj.position, dx = x - ob.x, dz = z - ob.z, d = Math.hypot(dx, dz); if (d < 0.05) return true; const m = Math.min(d, sp * dt); ob.x += dx / d * m; ob.z += dz / d * m; q.obj.rotation.y = Math.atan2(dx, dz); q.update(dt, { walk: sp }); return false; };
    let walked = false;
    await rt.runMode({
        up: "WALK OFF",
        update(r, dt, I) {
            if (I.back) return (walked = true);
            r.luluPose = { walk: 0, idle: false }; B.cap.show(null, {}, 0, dt); if (flash > 0) flash -= dt; for (const q of Q.slice()) if (step(q.p, q.x, q.z, dt)) { q.p.obj.visible = false; Q.splice(Q.indexOf(q), 1); }
            gift.visible = flash > 0; if (flash > 0) gift.position.set(X - 0.4 - (0.42 - flash) * 3.2, 1.3 + 0.25 * Math.sin((0.42 - flash) * 7.5), Z);
            if (!cur) { want.visible = false; if ((t -= dt) <= 0) { if (i >= N) return !Q.length; if (!Q.some(q => q.p === P[i % 4])) { next(); cur.p.obj.position.set(-1.6, 0, Z + 0.6); } } EDGE.length = 0; return false; }
            const c = cur; if (c.phase === "in") { if (step(c.p, AT, Z, dt, 3.4)) { c.phase = "want"; SFX.pop(); } EDGE.length = 0; return false; }
            c.p.obj.rotation.y += (Math.PI / 2 - c.p.obj.rotation.y) * Math.min(1, dt * 9); c.p.update(dt, { walk: 0 }); c.left -= dt / c.sec; want.visible = true; want.position.set(AT, 2.25, Z); if (Math.abs(c.left - c.drawn) > 0.02) { c.drawn = c.left; want.userData.draw(c.want.slice(c.k), Math.max(0, c.left)); }
            let q = EDGE.shift(); if (!q) q = I.navLeft || I.left ? "ticket" : I.interact || I.confirm ? "corn" : I.navRight || I.right ? "candy" : null; if (AUTO.on && c.left < 0.8) q = AUTO.fail > c.i ? null : c.want[c.k]; const leave = sad => { Q.push({ p: c.p, x: sad ? -1.6 : 0, z: sad ? Z + 0.8 : H.zw + 0.6 }); cur = null; t = 0.25; want.visible = false; st.n++; };
            if (q) { if (q === c.want[c.k]) { c.k++; c.drawn = -1; r.lulu.act("give", 0.5); if (q === "corn") { SFX.crinkle(); flash = 0.42; } else if (q === "candy") SFX.crinkle(); else SFX.pop(); if (c.k >= c.want.length) { st.got += 0.6 + 0.4 * Math.min(1, c.left / 0.45); c.p.act("nod", 0.6); leave(false); return false; } } else { c.left -= 0.22; SFX.creak(); c.p.act("no", 0.7); } }
            if (c.left <= 0) { SFX.shh && SFX.shh(); leave(true); } return false;
        }, stop(r) { r.luluPose = null; },
    });
    keys(); uiRoot.classList.remove("on", "job"); const served = st.got / N; if (!walked) B.cap.say("Zelig", T.up, 1.6, "#FFE082"); let up = 0; const t0 = performance.now(), ok = walked ? false : AUTO.on ? !AUTO.fail : await thread(rt, B, () => performance.now() - t0 < 26000); for (const c of cols) c.on = false; up = ok ? 1 : 0;
    // a man who'd rather not have a ticket
    st.k = 0.75 * served + 0.25 * up; const side = walked ? 1 : !AUTO.on && Math.random() < 0.5 ? await rt.choose("A man in a hurry", T.side, T.sideOpts, { emoji: "🤫" }) : AUTO.side ? 0 : 1; let caught = false; if (side === 0) { caught = Math.random() < risk(w.side); w.side++; w.at = Date.now(); }
    await new Promise(res => dissolve(() => { off(); rt.camFn = null; rt.luluPose = null; o.position.copy(was); o.rotation.y = ry; zel.position.copy(zw); G.removeFromParent(); for (const c of cols) c.on = true; document.body.classList.remove("dentshoot"); B.cap.clear(); res(); })); B.job = null; rt.busy = false;
    if (walked) { B.lastShift = null; if (!rt.disposed) await rt.say(LL.who, T.off, { emoji: "💼", person: B.zelig }); return null; }      // (nothing served for nothing paid; the day's count stays)
    const m = mult(w.n); w.n++; w.all++; let pay = 0; const person = B.zelig, say = s => rt.say(LL.who, s, { emoji: "💼", person }); if (caught) { rt.pay(PRICE.bill); saveSoon(); await say(T.caught); } else { pay = payCareer(worth(st.k) + (side === 0 ? JOB.side : 0), "at the Dent", st.k > 0.4, m).n; S.corn += 6; saveSoon(); await say(T.end.find(q => st.k >= q[0])[1]); await say(T.paid(pay)); }
    emit("stat", { id: "dentShifts", n: 1 }); const res = { k: st.k, pay, caught, m }; emit("cinema:shift", res); B.lastShift = res; return res;
}

