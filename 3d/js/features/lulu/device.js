// features/lulu/device.js — WHICH LULU FOR THIS DEVICE. Nobody has timed the new one on every phone, so each phone times her itself. A street may change while nobody looks, a FACE that changes in the middle
// of an evening would be seen: so the answer is always for the NEXT start, and a visit keeps the Lulu it began with. ONE RULE: in doubt it is today's Lulu, and the start never waits for a timing.
//   a visit where nothing is known   today's Lulu, as fast as ever. Once the game has all it needs, the new one's files are fetched (index.js), and in a quiet moment (the title, a menu) the two are timed:
//                                    seven of today's, then seven of the new one (her + the six friends the game draws at most), into a small picture nobody is shown, a pair every few frames. Each pair is
//                                    drawn back to back, so a warm phone is as warm for both.
//   the next start                   "new" was written down → she's the new one from the first picture (and if her files aren't here by the time the rest is: today's again, for that visit).
// What can go wrong, and what happens: a busy phone, a hitch → the median of the pairs, and only if today's Lulu herself was timed evenly · the page goes to the background, a menu closes → that pair is
// thrown away, it carries on in the next quiet moment · a clock too coarse to tell (some browsers round it) → more draws at once, else no answer · the card gives up, no storage, no files, no network → no
// answer · no answer five times → today's, for good · the page dies while she stands → today's at the next start; twice → for good · a second window is not a death.
// Kept on the device (`luluHer`), never in the save: a save travels. ?newlulu=auto says all of it in the console; the 🐞 report has it in one line (report()).
import * as THREE from "three";
import { ctx } from "../../core/ctx.js";
import { realNow } from "../../core/testclock.js";
export const LOOK = 2;          // ← raise it when she gets cheaper or changes a lot: every device then looks again
export const KEY = "luluHer", RULE = { of: 7, pairs: 11, least: 7, ratio: 1.3, ms: 1.5, uneven: 0.6, long: 8, draws: 2, mostDraws: 24, every: 5, most: 90000, tries: 5, strikes: 2, calm: 300000, beat: 20000, stale: 60000 };
const sorted = l => [...l].sort((a, b) => a - b), at = (s, q) => { const i = (s.length - 1) * q, k = Math.floor(i); return s[k] + ((s[k + 1] ?? s[k]) - s[k]) * (i - k); };
export const median = l => (l.length ? at(sorted(l), 0.5) : NaN);
/** pairs [[today ms, new ms]] a frame → "new" (sure) | "today" (sure: clearly slower) | "unsure" (then it's today's) */
export function judge(pairs) {
    const ok = pairs.filter(p => p[0] > 0 && p[1] > 0 && isFinite(p[0]) && isFinite(p[1])); if (ok.length < RULE.least) return "unsure"; const r = sorted(ok.map(([a, b]) => b / a)), d = sorted(ok.map(([a, b]) => b - a)), slow = q => at(r, q) >= RULE.ratio && at(d, q) >= RULE.ms;
    if (swing(ok) > RULE.uneven) return "unsure"; return slow(0.5) ? "today" : slow(0.75) ? "unsure" : "new";
}
/** how unevenly today's was timed: the middle half of her times, as a share of their middle */
export const swing = pairs => { const a = sorted(pairs.map(p => p[0])); return a.length ? (at(a, 0.75) - at(a, 0.25)) / Math.max(1e-6, at(a, 0.5)) : 1; };

// ── the device's note: { v, tiers: { level: { look, today, now, n } }, tries: { level: n }, live: { window: when it was last seen alive with her on }, strikes, rest, no } ──
export function readNote(st) { try { const n = JSON.parse(st.getItem(KEY)); if (n && n.v === LOOK && n.tiers && n.live && n.tries) return n; } catch (e) { /* no storage, or nonsense in it */ } return { v: LOOK, tiers: {}, tries: {}, live: {} }; }
/** change what is written NOW (another window may have written since) → the note, or null: nothing can be kept here */
export function write(st, change) { const n = readNote(st); change(n); try { st.setItem(KEY, JSON.stringify(n)); return st.getItem(KEY) ? n : null; } catch (e) { return null; } }
/** at the start: did a page die with her on it? Mine (this window's own mark is still there), or one nobody has heard of for a minute; another window that is alive has said so a moment ago */
export function wake(n, me, now) { let died = 0; for (const [id, t] of Object.entries(n.live)) if (id === me || !(Math.abs(now - t) < RULE.stale)) { died = 1; delete n.live[id]; } n.rest = died; if (died) { n.strikes = (n.strikes || 0) + 1; if (n.strikes >= RULE.strikes) n.no = "died"; } return n; }
const ORDER = ["low", "medium", "high"];
/** "today" | "new" | null (nothing known: today's). An answer for a level holds for the ones below it (she's drawn with less there), never for one above. */
export function known(n, tier) { if (n.no || n.rest) return "today"; if (n.tiers[tier]) return n.tiers[tier].look; for (const t of ORDER.slice(ORDER.indexOf(tier) + 1)) if (n.tiers[t]) return n.tiers[t].look; return null; }
/** is there anything left to find out at this level? */
export const open = (n, tier) => !n.no && !n.tiers[tier];

const store = { getItem: k => localStorage.getItem(k), setItem: (k, v) => localStorage.setItem(k, v) };
const me = (() => { try { let i = sessionStorage.getItem("luluTab"); if (!i) sessionStorage.setItem("luluTab", i = Math.random().toString(36).slice(2, 9)); return i; } catch (e) { return "x" + Math.random().toString(36).slice(2, 9); } })();
/** loud: ?newlulu=auto (the console hears it) · log: what happened, for the report */
export const HER = { note: null, tier: "", look: "today", pairs: null, why: "not looked yet", log: [], loud: false, keeps: true };
export function say(t) { HER.why = t; HER.log.push(t); if (HER.log.length > 12) HER.log.shift(); if (HER.loud) console.info("[lulu] " + t); }
const change = f => { const n = write(store, f); if (n) HER.note = n; else HER.keeps = false; return n; };
const f2 = x => (x >= 100 ? x.toFixed(0) : x.toFixed(2));
const told = r => (r ? `today's ${f2(r.today)} ms, new ${f2(r.now)} ms a frame for ${RULE.of} (× ${f2(r.now / r.today)}, ${r.n} pairs)` : "never timed");
/** What the note says, at the start, before anything of hers is fetched → "new" | "today" */
export function start(tier) {
    HER.tier = tier; HER.note = readNote(store); change(n => wake(n, me, Date.now())); const n = HER.note, k = known(n, tier); HER.look = k === "new" && HER.keeps ? "new" : "today";
    say(`start, level ${tier}: ${HER.look === "new" ? "the new Lulu" : "today's Lulu"}. ` + (!HER.keeps ? "Nothing can be kept on this device" : n.no ? `For good: ${{ died: "the page died twice with the new one", lost: "the graphics card gave up", unsure: "no clear answer in five tries" }[n.no] || n.no}` : n.rest ? "The page died last time with the new one on: this visit rests" : k ? told(n.tiers[tier] || Object.values(n.tiers)[0]) : "Not timed yet: that comes in a quiet moment, and counts from the next start"));
    return HER.look;
}
/** Her files weren't here when the rest of the game was, or something of hers failed: today's for this visit, nothing written down */
export function stand(why) { HER.look = "today"; say("today's Lulu for this visit: " + why); }
export const wants = tier => HER.keeps && !!HER.note && open(HER.note, tier);
/** The 🐞 report's line ("" = nothing to say: she's off) */
export const report = () => (HER.note ? `lulu: ${HER.look === "new" ? "new" : "today's"} · level ${HER.tier} · ${told(HER.note.tiers[HER.tier])}${HER.pairs ? ` · just timed ${HER.pairs.length} pairs, today's swing ${Math.round(swing(HER.pairs) * 100)} %, ${HER.draws} draws each, clock ± ${f2(HER.tick || 0)} ms` : ""} · tries ${HER.note.tries[HER.tier] || 0} · died ${HER.note.strikes || 0}${HER.note.no ? " · for good: " + HER.note.no : ""} · ${HER.why}` : "");

// ── the timing ──
/** the smallest step this browser's clock makes */
export function tickOf(clock) { let best = Infinity, a = clock(); const t0 = a; for (let i = 0; i < 200000 && (best === Infinity || i < 2000); i++) { const b = clock(); if (b > a) best = Math.min(best, b - a); a = b; if (a - t0 > 40) break; } return best; }
/** Time them a pair at a time. make(which) → a person · calm() → may we draw now? (asked before AND after each pair) · frame() → a promise of the next frame. → [[today ms, new ms]], or null: no answer (HER.why says it) */
export async function time(make, { calm = () => true, frame = () => new Promise(r => requestAnimationFrame(r)), clock = realNow } = {}) {
    const gl = ctx.renderer, g = gl.getContext(), rt = new THREE.WebGLRenderTarget(480, 270), cam = new THREE.PerspectiveCamera(40, 480 / 270, 0.1, 40), px = new Uint8Array(4), S = {}, all = [], pairs = [], t0 = clock(); cam.position.set(0, 1.5, 5.2); cam.lookAt(0, 0.95, 0);
    const lost = () => g.isContextLost && g.isContextLost(), quiet = async () => { while (!calm()) { if (clock() - t0 > RULE.most || lost()) return false; await frame(); } return !lost(); }, no = w => { say("not timed: " + (lost() ? "the graphics card gave up" : w)); return null; }, NOT_NOW = "no quiet moment";
    /** N pictures, finished before the clock is read again → ms a picture. The game's own target and shadows are as they were afterwards. */
    const draw = (w, N) => { const was = gl.getRenderTarget(), auto = gl.shadowMap.autoUpdate; gl.shadowMap.autoUpdate = false; if (ctx.gfx) ctx.gfx.still = performance.now() + 400;          /* (AUTO doesn't take these for slow frames of the game) */ try { gl.setRenderTarget(rt); g.readPixels(0, 0, 1, 1, g.RGBA, g.UNSIGNED_BYTE, px); const t = clock(); for (let i = 0; i < N; i++) gl.render(S[w], cam); g.readPixels(0, 0, 1, 1, g.RGBA, g.UNSIGNED_BYTE, px); return (clock() - t) / N; } finally { gl.setRenderTarget(was); gl.shadowMap.autoUpdate = auto; } };
    try {
        const tick = HER.tick = tickOf(clock); if (!(tick < 20)) return no("the clock is too coarse"); const long = Math.max(RULE.long, tick * 10);
        for (const w of ["today", "new"]) { const sc = S[w] = new THREE.Scene(), sun = new THREE.DirectionalLight("#fff1d8", 2.4); sun.position.set(2, 4, 3); sc.add(new THREE.HemisphereLight("#dff0ff", "#b7a78f", 1.8), sun); }
        for (let i = 0; i < RULE.of; i++) for (const w of ["today", "new"]) { if (!await quiet()) return no(NOT_NOW); const view = ctx.view, p = make(w); if (!p) return no("she couldn't be made"); p.obj.position.set((i - 3) * 0.85, 0, (i % 2) * -0.8); S[w].add(p.obj); p.update(0.03, { walk: 2 }); if (p.handOff) p.handOff(); ctx.view = view; all.push(p); S[w].updateMatrixWorld(true); await frame(); }          // (one Lulu a frame: no stop anybody feels)
        for (const w of ["today", "new"]) { try { if (gl.compileAsync) await Promise.race([gl.compileAsync(S[w], cam), new Promise(r => setTimeout(r, 4000))]); } catch (e) { /* then the first picture does it */ } if (!await quiet()) return no(NOT_NOW); draw(w, 1); await frame(); }
        let N = RULE.draws; for (; ;) { if (!await quiet()) return no(NOT_NOW); const a = draw("today", N); if (a * N >= long || N >= RULE.mostDraws) { if (!(a * N >= tick * 3)) return no("the clock doesn't see the drawing"); break; } N = Math.min(RULE.mostDraws, a > 0 ? Math.max(N * 2, Math.ceil(long / a)) : N * 4); await frame(); } HER.draws = N;
        for (let i = 0; pairs.length < RULE.pairs; i++) {
            for (let k = 0; k < RULE.every; k++) await frame(); if (!await quiet()) return no(NOT_NOW + ` (${pairs.length} pairs)`); if (clock() - t0 > RULE.most) return no(NOT_NOW + ` for all of it (${pairs.length} pairs)`);
            const p = i % 2 ? [draw("today", N), draw("new", N)] : [draw("new", N), draw("today", N)].reverse(); await frame(); if (calm() && !lost()) pairs.push(p);          // (the page went away meanwhile: that pair says nothing)
        }
        return pairs;
    } finally { rt.dispose(); for (const p of all) { p.obj.removeFromParent(); p.obj.traverse(o => { if (o.isSkinnedMesh && o.skeleton) o.skeleton.dispose(); }); if (p.doll) p.doll.free(); } }
}
/** Time them and write the answer down, for the next start. → "new" | "today" | "unsure" | "later" (the quiet moment was over too soon: that was no try) */
export async function settle(tier, make, how) {
    let look = "unsure"; HER.pairs = null; change(n => { n.tries[tier] = (n.tries[tier] || 0) + 1; }); say(`timing her now, level ${tier}`);          // (counted before: a page that dies while timing has used up a try)
    try { const p = await time(make, how); if (p) { HER.pairs = p; look = judge(p); } } catch (e) { console.warn("[lulu] timing her", e); say("not timed: " + String(e && e.message || e).slice(0, 80)); }
    if (!HER.pairs && HER.why.includes("no quiet moment")) { change(n => { n.tries[tier] = Math.max(0, (n.tries[tier] || 1) - 1); }); return "later"; }
    const P = HER.pairs, r = P && { look, today: median(P.map(p => p[0])), now: median(P.map(p => p[1])), n: P.length };
    change(n => { if (r && look !== "unsure") n.tiers[tier] = { ...r, today: +r.today.toFixed(2), now: +r.now.toFixed(2) }; else if (n.tries[tier] >= RULE.tries) n.tiers[tier] = { look: "today", today: 0, now: 0, n: 0, why: "unsure" }; });
    if (r) say(`timed: ${told(r)}, today's swing ${Math.round(swing(P) * 100)} % → ${look === "unsure" ? "no clear answer: today's Lulu stays, it looks again another time" : look === "new" ? "the new Lulu, from the next start" : "clearly slower: today's Lulu stays"}`); return look;
}
/** From here on she's the new one: a page that dies, or a card that gives up while she's on it, is remembered. */
export function standing() {
    const live = v => change(n => { if (v) n.live[me] = Date.now(); else delete n.live[me]; }); let backAt = 0; live(!document.hidden);
    document.addEventListener("visibilitychange", () => { if (!document.hidden) backAt = performance.now(); live(!document.hidden); }); window.addEventListener("pagehide", () => live(false)); window.addEventListener("pageshow", () => live(!document.hidden));
    setInterval(() => { if (!document.hidden) live(true); }, RULE.beat);          // (another window can tell this one is alive)
    setTimeout(() => { if (HER.note && HER.note.strikes) change(n => { n.strikes = 0; }); }, RULE.calm);          // (five minutes and nothing died: it was something else)
    const c = ctx.renderer && ctx.renderer.domElement; if (c) c.addEventListener("webglcontextlost", () => { if (document.hidden || performance.now() - backAt < 5000) return; change(n => { n.no = "lost"; }); say("the graphics card gave up: today's Lulu from the next start"); });          // (a phone takes the card from a page in the background as a matter of course)
}
