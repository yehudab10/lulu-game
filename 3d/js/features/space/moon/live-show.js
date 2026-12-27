// features/space/moon/live-show.js: 📺 THE TOWN WATCHES. While somebody walks on the moon the biggest screens of Times Square-ish show it, on every phone that is there: each draws it itself from where the walkers are (shared-net.js › listen(), a room she only listens to). Nobody up there → the ads; and once,
// after her own trip, her own walk (S.tape, live-tape.js). Fetched by live.js when she comes into the square, gone again when she leaves.
//   The screens are borrowed (ctx.timessq.show / release): under our picture they carry the gray "your ad here", so that the light of the square turns the color of the moon. Whatever somebody has put on one of them stays (broadway's show, a picture hung there at night). A shut day: nothing.
//   A screen has three turns (features/adspend). A turn a PLAYER has paid for, hers or anybody's, runs as paid for: our picture opens over it and closes again after it. The moon has the turns of the companies and of nobody.
import { ctx, on } from "../../../core/ctx.js";
import { saveSoon } from "../../../core/save.js";
import { SCREENS } from "../../timessq/layout.js";
import { T, herLocal, night, secs } from "../../timessq/state.js";
import { slow } from "../orbit/steps.js";
import { picSteps } from "./live-pic.js";
import { ALL, buildWall } from "./live-wall.js";
import { busy, makeTown } from "./live-town.js";
import { at, unpack } from "./live-tape.js";
import { TIME, W } from "./live-data.js";

const NAME = /^[\p{L}\p{N} _.'’&+#()·-]{1,28}$/u, HEX = /^#[0-9a-fA-F]{6}$/, fin = Number.isFinite;
/** What a walker's row may be, whoever sent it → a clean one, or null. */
export function clean(w) {
    if (!w || w.uid == null || !fin(w.x) || !fin(w.z) || Math.hypot(w.x, w.z) > 140) return null; const c = w.colors || {}, col = {}, hair = c.Hair || c.hair; if (HEX.test(hair)) col.Hair = hair; const st = c.style || w.style || "", waves = w.em && fin(w.em.at) && performance.now() / 1000 - w.em.at < 2.6;          // (whatever she shows the others, from here it is a wave)
    return { uid: String(w.uid).slice(0, 40), name: typeof w.name === "string" && NAME.test(w.name) ? w.name : "Somebody", x: w.x, z: w.z, y: fin(w.y) ? Math.max(0, Math.min(8, w.y)) : 0, yaw: fin(w.yaw) ? w.yaw : 0, act: waves ? "wave" : typeof w.act === "string" && w.act.length < 9 && w.act !== "walk" ? w.act : "", colors: col, style: /^(bouncy|avigail)$/.test(st) ? st : "" };
}
const herName = () => { try { const n = ctx.player && ctx.player.name(); if (typeof n === "string" && NAME.test(n)) return n; } catch (e) { /* no name yet */ } return "Lulu"; };

/** S = the moon's drawer in the save; listen = shared-net.js' (null: nothing to hear). */
export function open({ S, listen = null }) {
    const tier = (ctx.gfx && ctx.gfx.tier) || "medium", root = T.root, own = [], D = { fake: null, walkers: 0, ms: 0, films: 0, filmMs: 0, mode: "", why: "" };
    let P = null, wall = null, town = null, net = null, dead = false, err = null, stood = 0, gone = 1e9, mode = "", k = 0, held = new Map(), sides = new Map(), pays = new Map(), payT = 0, last = -1e9, list = [], tape = null, pt = 0, know = -1, said = false, wave = 0, jump = 0, hold = 0, bandT = 0, bandN = 0;
    const slice = () => new Promise(r => requestAnimationFrame(r)), sew = g => slow(g, slice, null, 3), fail = (w, e) => { err = err || w + ": " + String((e && e.stack) || e).slice(0, 400); console.error("[moon live]", w, e); };
    const hear = l => { if (net || !l) return; try { net = l(); } catch (e) { fail("listen", e); } }; hear(listen);
    const made = (async () => { const p = await sew(picSteps({ tier, flag: (S.w && S.w.flag) || null, prints: S.prints || "" })); if (dead) return p.dispose(); await p.warm(); if (dead) return p.dispose(); P = p; })().catch(e => fail("picture", e));
    own.push(on("adspend:up", () => { hold = 50; }));                    // (her own new ad goes up and she's shown it: nothing over it)
    const Q = () => ctx.timessq;
    /** What isn't ours to borrow: what another file shows something on, a picture somebody hung there tonight. */
    const taken = () => { const s = new Set(ALL.filter(id => T.theirs.has(id))), n = swapped(); if (n) s.add(n); return s; };
    /** The screens whose turn it is for an ad a player has paid for → that ad (one of ours by its id when it's his company's). The turns are adspend's own (rules.js › place, rotaNow), the round is the square's. */
    function paying() {
        const out = new Map(), A = ctx.adspend, B = A && A.on && A.debug; if (!B || !B.R) return out; const up = B.R.upNow(B.bookings(), B.now()); if (!up.length) return out; const by = new Map(); for (const b of up) { const d = B.R.decode(b.code); if (d) by.set(d.co || d.id, d.co || d); }
        B.R.place(SCREENS.map(() => [null, null, null]), up).forEach((t, i) => { const ad = by.get(t[Math.floor((T.rota + (i % 3)) / 3) % t.length]); if (ad && ALL.includes(SCREENS[i].id)) out.set(SCREENS[i].id, ad); }); return out;
    }
    /** Somebody has hung his own picture on the west wall tonight (adspend/night.js): that one is his. */
    const swapped = () => { const V = ctx.adspend && ctx.adspend.debug && ctx.adspend.debug.V, s = V && V.swap; return s && s.until > ctx.adspend.debug.now() ? s.screen : null; };
    const live = () => { let l = []; try { l = D.fake || (net && net.walkers()) || []; } catch (e) { fail("walkers", e); net = null; } const out = []; for (const w of l) { const c = clean(w); if (c) out.push(c); } return out.sort((a, b) => (a.uid < b.uid ? -1 : 1)); };
    function begin(m) { payT = 0; mode = D.mode = m; k = 0; know = -1; said = false; pt = 0; bandT = 0; wall = buildWall({ skip: taken(), pic: P.rt.texture, asp: P.F.w / P.F.h }); root.add(wall.mesh); sides.clear(); turns(0); if (!town) town = makeTown(root); }
    const put = (id, ad) => { const n = ad.id || ad; if (held.get(id) !== n && Q().show(id, ad)) held.set(id, n); };
    /** Every frame while it's on: who has which screen. A paid turn: its ad first, then our picture goes off it in strips; after it the other way round. */
    function turns(dt) {
        if ((payT -= dt) < 0) { payT = 0.5; try { pays = paying(); } catch (e) { fail("turns", e); pays = new Map(); } }
        for (const id of wall.ids) { const ad = pays.get(id), was = sides.has(id) ? sides.get(id) : ad ? 0 : 1, u = Math.max(0, Math.min(1, was + (ad ? -dt / TIME.shut : dt / TIME.open))); sides.set(id, u); wall.side(id, u); if (ad) put(id, ad); else if (k >= 1 && u >= 1) put(id, "yours"); }
    }
    function giveBack() { const h = [...held.keys()]; held.clear(); for (const id of h) if (T.theirs.has(id)) Q().release(id); if (h.length) Q().redress(); }
    function end() { giveBack(); if (wall) { wall.dispose(); wall = null; } mode = D.mode = ""; know = -1; k = 0; }
    /** Her walk at pt seconds → [walker, which shot, seconds into it] or null when it's over. */
    function played() { let s = pt; for (let i = 0; i < tape.length; i++) { const c = tape[i]; if (s < c.len) return [Object.assign(at(c, s), { uid: "me", hers: true, name: herName() }), c.k === "j" ? 0 : c.k === "s" ? 1 : 2, s + (i + 1) * 100, i >= tape.findIndex(c => c.k === "f")]; s -= c.len; } return null; }
    const seen = () => { S.tape.seen = 1; tape = null; saveSoon(); }, ready = () => S.tape && !S.tape.seen && !(ctx.space.moon && ctx.space.moon.on) && ctx.foot && ctx.foot.active;
    function step(dt, stay) {
        const her = stay ? herLocal() : null, free = !T.holy && !Q().quiet() && !busy() && !hold && stay; hold = Math.max(0, hold - dt); stood = her ? stood + dt : 0; if (!P || !T.X) return;
        const up = live(); D.walkers = up.length; gone = up.length ? 0 : gone + dt; if (up.length) list = up;
        // what's on: who's up there now; or, once, her own walk
        let want = free && gone < TIME.gone && list.length ? "live" : ""; if (!want && free && (mode === "early" || (stood > TIME.first && ready()))) { if (mode !== "early") tape = unpack(S.tape.c); if (tape) want = "early"; else if (S.tape && S.tape.c) seen(); }
        let cast = null, q = 0, s = 0; const now = secs(); if (want === "early") { const r = played(); if (r) { cast = [r[0]]; q = r[1]; s = r[2] % 100; P.planted(r[3]); } else { want = ""; seen(); } }
        if (want === "live") { P.planted(true); const n = Math.floor(now / TIME.cut), i = n % list.length; cast = list.slice(i).concat(list.slice(0, i)); q = n % 3; s = now % TIME.cut; }
        D.why = T.holy || Q().quiet() ? "shut" : busy() ? "the ball" : hold ? "hold" : want ? "" : "nobody";
        if (mode && want !== mode) { giveBack(); k -= dt / TIME.shut; if (k <= 0) end(); }          // (the ads first, then our picture goes off in strips over them)
        else if (want) {
            const okay = P.cast(cast, sew); if (!mode) { if (okay) begin(want); else return; } if (!okay) { const j = cast.findIndex(w => P.figs.has(w.uid)); if (j > 0) cast.unshift(...cast.splice(j, 1)); }
            k = Math.min(1, k + dt / TIME.open); turns(dt); if (want === "early" && k >= 1) pt += dt; const w = cast[0], lag = ctx.time - last;
            if (lag >= 1 / P.F.fps && P.figs.has(w.uid)) { const a = performance.now(); P.film(cast.slice(0, P.F.people), q, s, Math.min(0.25, Math.max(0.01, lag))); last = ctx.time; D.films++; D.filmMs += (performance.now() - a - D.filmMs) * 0.1; }
            const L = W.lines[want]; D.who = w.name; D.act = w.act; wall.words(want, w.name, L[Math.floor((want === "early" ? pt : now) / TIME.line) % L.length]); wave = w.act === "wave" ? 1.2 : Math.max(0, wave - dt); jump += ((w.y > 0.9 && w.act !== "ladder" ? 1 : 0) - jump) * Math.min(1, dt * 3.5); wall.mat.uniforms.uK.value = 1.12 - 0.12 * night();
            if ((bandT -= dt) < 0) { bandT = 1; if (held.has(swapped())) hold = 0.8; T.X.news((W.band[want].join("   •   ") + "   •   ").repeat(2)); }
            // it dawns on them: that's her
            if (want === "early" && her) { if (know >= 0) know += dt; else if (pt > Math.min(11, tape.reduce((a, c) => a + c.len, 0) * 0.4)) know = 0; if (know > 3.2 && !said) { said = true; const f = ctx.foot.debug && ctx.foot.debug.F; if (f && f.lulu && ctx.foot.say) ctx.foot.say(f.lulu.obj, W.lulu[Math.floor(Math.random() * W.lulu.length)], 3.2); } } else know = -1;
        }
        if (wall) { const u = wall.mat.uniforms; u.uT.value = now % 600; u.uOn.value = k; wall.mesh.visible = k > 0.01; } if (town) town.tick(dt, { on: !!mode && k > 0.6 && want === mode, mode, jump, wave: wave > 0, know }, her);
    }
    return {
        D, hear, made, get P() { return P; }, get wall() { return wall; }, get town() { return town; }, get err() { return err || (P && P.err); }, get held() { return [...held.keys()]; }, get paid() { return pays; }, get know() { return know; }, get heard() { return !!net; }, get idle() { return !mode && !(town && town.n); },
        /** Every frame while she's in the square; stay = false when she's leaving. */
        tick(dt, stay = true) { const t0 = performance.now(); try { step(dt, stay); } catch (e) { fail("tick", e); try { end(); } catch (x) { /* the square is gone */ } hold = 1e9; } D.ms += (performance.now() - t0 - D.ms) * 0.05; },
        dispose() { if (dead) return; dead = true; if (net) try { net.close(); } catch (e) { /* gone */ } net = null; if (T.X) end(); else { if (wall) wall.dispose(); wall = null; for (const id of held.keys()) T.theirs.delete(id); held.clear(); } if (town) town.dispose(); town = null; own.forEach(f => f && f()); if (P) P.dispose(); P = null; },
    };
}
