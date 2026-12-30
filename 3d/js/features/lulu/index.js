// 🎞️ THE ANIMATED LULU (ci/animate; the owner, 2026-11-29: "Roll out animation you did") — every Lulu on foot (hers,
// her friends', strangers', in rooms and cutscenes) is the skinned Lulu from the look test: real walk / run / idle that
// blend, knees and elbows, the old poses and gestures on top (person.js). Today's stiff Lulu is still there for:
//   · `?look=0` — the kill switch (for a week, in case a phone struggles): nothing here loads, today's Lulu everywhere;
//   · a hairstyle without a skinned model (anything but the sheitel, BIG & BOUNCY and THE 'AVIGAIL');
//   · a model still downloading (the first time a friend shows up with another style: the next spawn is skinned);
//   · over the BUDGET for this graphics level: her own Lulu always, then whoever comes first up to LOW 7 · MEDIUM 7 ·
//     HIGH 64 at once — LOW 7 since the measurement below (measured in 3d/docs/looktest/README.md: skinning is per vertex, every frame).
// Spawns go through core/people.js › setPersonFactory; nothing else in the game had to change.
import { newLulu, still, tickDoll, preload as preloadNew, ready as newReady, dressBase, dropPicture } from "./newlulu.js";
import { ctx, on, hook } from "../../core/ctx.js";
import { models, registerModels, modelClips, ensureModels, bootWait, homeModels } from "../../models.js";
import { setPersonFactory } from "../../core/people.js";
import { shared } from "../../core/save.js";
import { start as startLook, wants, settle, stand, standing, report, say, HER } from "./device.js"; import * as H from "../../hud.js";
import { driverTick } from "./driver.js";
import { lookPerson, SHADOW_MAT } from "./person.js";
import { roundShadows } from "../../core/shadowpass.js";
import { feetFrame } from "../../core/feet.js";
import { npcFactory, npcHandOff, NPC, inDeadScene } from "./npc.js";
import { SEATED } from "./car.js"; import { carWithHer, hairForCar, warmLittle, carWear } from "./little.js";                 // (her improved car: ctx.carBuild)

const Q = new URLSearchParams(location.search);
const OFF = Q.get("look") === "0";
/** ctx.lulu = { on (not killed by ?look=0), live (the look panel can flip it), info() } */
export const LULU = { on: !OFF, live: !OFF, spawned: 0, fallback: 0, cap: null };
ctx.lulu = LULU;
/** THE NEW LULU (doll.js, newlulu.js, wardrobe.js). ON since 2026-12-23 (the owner: "U can do the new lulu"). PLAYERS = the switch: true = every device that has timed her and isn't slowed down by her
 *  (device.js: today's Lulu whenever in doubt, and the start never waits for the timing). ?newlulu=1 = on without asking the device (looking, tests) · ?newlulu=0 = today's · ?newlulu=auto = as PLAYERS
 *  would have it, and it says in the console what it measured and decided. How to switch her on: 3d/docs/next/ci-artblock.md › SWITCHING HER ON · the way back: false. */
const PLAYERS = true, ASK = Q.get("newlulu"), AUTO = !OFF && (ASK === "auto" || (PLAYERS && ASK !== "0" && ASK !== "1"));
export const NEW = { on: ASK === "1", asked: AUTO };
const NEWFILES = { luluBase: "lulu/base" };          /* (her skeleton + clips; what she looks like: doll.js) */

// person key → the skinned model (its model key)
const RIGS = { luluPerson: "luluRig", luluPerson_bouncy: "luluRigBouncy", luluPerson_avigail: "luluRigAvigail" };
const FILES = { luluRig: "lulu_rig", luluRigBouncy: "lulu_rig_bouncy", luluRigAvigail: "lulu_rig_avigail" };
// (LOW 7 = her + the 6 other players the game draws at most: measured 2026-11-29, her + 6 animated near her on LOW vs
//  today's — two interleaved pairs, 143 / 136 ms → 155 / 130 ms, inside the noise: 3d/docs/looktest/perf/lulu-low6.json)
// (MEDIUM 7 too: the only Lulus in the game are hers, the ≤ 6 players drawn and a cutscene's — 10 bought nothing but cost
//  the 30-Lulu stress crowd ~+17 % on MEDIUM; scripts/tests3d/luluperf.js holds the ceiling)
const CAP = { low: 7, medium: 7, high: 64 };
LULU.cap = CAP;                  // (ctx.lulu.cap — scripts/looktest/crowd.js measures other budgets with it)
const LIVE = new Set();          // the skinned Lulus alive now (handOff() runs on them every frame)

if (!OFF) {
    // the sheitel always at boot (hers by default + most strangers'), her own salon style too; the others when first needed
    const style = (() => { try { return shared.get().luluHairStyle || "sheitel"; } catch (e) { return "sheitel"; } })();
    const mine = RIGS["luluPerson_" + style];
    const pre = { luluRig: FILES.luluRig };
    if (mine) pre[mine] = FILES[mine];
    registerModels(pre, { preload: true, cold: NEW.on });          // (the new one on: today's is only here in case hers don't come: its shaders aren't built ahead)
    registerModels(FILES); if (NEW.on || AUTO) registerModels(NEWFILES, { dress: dressBase });
    const herFiles = () => Promise.all([ensureModels(["luluBase"]), preloadNew(style)]), tier = () => (ctx.gfx && ctx.gfx.tier) || "medium";
    /** she's the new one from the start of this visit, if her files are here when the rest is (`grace`: ms longer at the most) */
    const arm = grace => {
        NEW.on = true; const p = herFiles(), inCars = () => { SEATED.car = carWithHer; LULU.inCar = carWear; }; let failed = null; const got = p.catch(e => { failed = e; if (!AUTO) console.error("[lulu] her files", e); }); inCars(); on("boot", () => setTimeout(warmLittle, 4000));
        for (const [k, h] of [["cameos_hairBouncy", "bouncy"], ["cameos_hairAvigail", "avigail"]]) { let was = models[k]; Object.defineProperty(models, k, { configurable: true, enumerable: true, get: () => (NEW.on && was && hairForCar(h)) || was, set(v) { was = v; } }); }          // (…and in every copy of her car: friends', the garage's, the party's)
        return bootWait(got, grace).then(() => { if (failed || !models.luluBase || !newReady()) return false; LULU.look = "new"; return true; });          /* (or a scene that starts at once would be played by today's) */
    };
    LULU.her = HER; LULU.report = () => (AUTO ? report() : NEW.on ? "lulu: new (the link asked for her)" : ""); HER.loud = ASK === "auto";
    // (once the graphics level is known, before the first model is asked for: the device's own word)
    let asked = false; if (AUTO || NEW.on) on("gfx", () => {
        if (asked) return; asked = true; if (!AUTO) { arm(); return; } if (startLook(tier()) === "new") { registerModels(pre, { preload: true, cold: true }); arm(1200).then(ok => { if (ok) standing(); else { NEW.on = false; SEATED.car = LULU.inCar = null; stand("her files weren't here in time"); } }).catch(e => console.error("[lulu]", e)); }
        on("boot", () => { if (!window.__luluSave && wants(tier())) look(); });          // (not on Story Mode's page: its Lulu is always the new one, and the picture let go after the timing would be hers)
    });
    /** Nothing known at this level: once the game has all it needs, fetch her; then, in a quiet moment (the title, a menu), time them both. This visit keeps its Lulu. */
    function look() {
        let since = 0, back = -1e9; const t = () => performance.now(), born = t(), con = navigator.connection; if (con && con.saveData) return say("not timed: this device saves data"); document.addEventListener("visibilitychange", () => { back = t(); });
        const resting = () => !document.hidden && t() - back > 3000 && !ctx.hold && !ctx.skipping && (ctx.paused || ctx.state === "title" || H.screenOpen()), settled = () => { const h = homeModels(); return h.settled && !h.held; };
        const calm = () => { if (!resting()) { since = 0; return false; } if (!since) since = t(); return t() - since > 700; };          // (a menu that has just opened is still moving)
        let busy = false, rounds = 0; const every = setInterval(async () => {
            if (busy || t() - born < 5000 || !settled() || document.hidden || navigator.onLine === false) return; busy = true;
            try {
                try { await ensureModels(["luluRig"]); await herFiles(); } catch (e) { clearInterval(every); return say("not timed: her files didn't come"); }
                if (!newReady() || !calm()) { busy = false; return; } const at = tier(); if (!wants(at)) return clearInterval(every);
                const make = w => (w === "new" ? newLulu(models.luluBase, modelClips("luluBase"), "luluPerson", { outfit: false }, null) : lookPerson(models.luluRig, modelClips("luluRig"), { outfit: false }, null));
                if (await settle(at, make, { calm: () => calm() && tier() === at }) === "later" && ++rounds < 6) { busy = false; return; } clearInterval(every); if (!NEW.on) dropPicture();
            } catch (e) { clearInterval(every); console.warn("[lulu] looking", e); }
        }, 500);
    }
    setPersonFactory((key, opts, dresser) => {
        if (!LULU.live) return null;
        const hers = opts.outfit === undefined;                 // (people.js' own rule: no outfit given = HER outfit = her)
        let rk = RIGS[key]; const nu = NEW.on && models.luluBase && newReady();          // (the new one wears any hairdo on one skeleton: she never waits for today's rig of it, nor falls back to the stiff Lulu while that downloads)
        // her own Lulu asked for as the plain one: features ask for "luluPerson_<style>" only once today's model for that
        // style has loaded — the skinned one for her saved style is what she should be
        if (hers && key === "luluPerson" && !opts.exact) {          // (exact: this hairdo and no other: the salon trying them on)
            const st = (() => { try { return shared.get().luluHairStyle || "sheitel"; } catch (e) { return "sheitel"; } })();
            const mine = RIGS["luluPerson_" + st];
            if (mine && (nu || models[mine])) rk = mine;
        }
        if (!rk) return key.startsWith("luluPerson") ? null : npcFactory(key, models[key], opts);   // (another hairstyle: today's Lulu · a townsperson: npc.js)
        if (!nu && !models[rk]) { ensureModels([rk]).catch(() => { }); LULU.fallback++; return null; }
        for (const p of LIVE) if (!p.obj.parent || inDeadScene(p.obj)) LIVE.delete(p);
        const cap = CAP[ctx.gfx ? ctx.gfx.tier : "high"] || 10;
        if (!hers) {
            let others = 0;
            for (const p of LIVE) if (!p.hers) others++;
            if (others >= cap - 1) { LULU.fallback++; return null; }
        }
        const p = nu ? newLulu(models.luluBase, modelClips("luluBase"), Object.keys(RIGS).find(k => RIGS[k] === rk), opts, dresser) : lookPerson(models[rk], modelClips(rk), opts, dresser);
        p.hers = hers;
        p.onUpdate = q => LIVE.add(q);                          // (back in the live set whenever it's updated again)
        LIVE.add(p);
        LULU.spawned++;
        return p;
    });
    // the one-draw shadow (person.js › shadowCaster): its material is visible only while the shadow maps are drawn
    on("boot", () => {
        const r = ctx.renderer; if (!r || r.__luluShadow) return; r.__luluShadow = true;
        roundShadows(r, render => function () { SHADOW_MAT.visible = true; try { return render.apply(this, arguments); } finally { SHADOW_MAT.visible = false; } });
    });
    // right before every frame is drawn: what features turned on her limb sockets goes to her bones (person.js › handOff)
    let driverT = 0;
    const handOffAll = () => {
        npcHandOff();
        if (NEW.on && newReady() && models.luluBase) { const t = performance.now(), d = Math.min(0.1, (t - (driverT || t)) / 1000); driverT = t; try { driverTick(d); } catch (e) { console.error("[lulu] driver", e); } }
        for (const p of LIVE) {
            if (!p.obj.parent || inDeadScene(p.obj)) { LIVE.delete(p); continue; }
            try { p.handOff(); if (p.cloth) { const t = performance.now(), d = Math.min(0.1, (t - (p.clothT || t)) / 1000); p.cloth(d, p.cw); tickDoll(p, d); p.clothT = t; } else if (p.obj.userData.cutCloth) { const t = performance.now(); p.obj.userData.cutCloth(Math.min(0.1, (t - (p.clothT || t)) / 1000), p.cw); p.clothT = t; }          /* (the new cuts on the Lulu before the new one: oldwear.js) */ } catch (e) { console.error("[lulu] handOff", e); LIVE.delete(p); }
        }
        try { feetFrame(NPC.live, LIVE); } catch (e) { console.error("[lulu] feet", e); }
    };
    hook("prerender", handOffAll);
    // (…and before a room's / a set's own draw: app.js › present — the same hand-off, none of the world's other hooks)
    hook("prerenderView", handOffAll);
}
LULU.npc = NPC;
/** the new Lulu standing still, for a picture of her (features/meta/portraits.js) → the model, dressed, close-up level; null = today's */
LULU.still = async (key, colors) => { if (!NEW.on || !LULU.live || !String(key).startsWith("luluPerson")) return null; await ensureModels(["luluBase"]); await preloadNew(); return still(models.luluBase, modelClips("luluBase"), key, colors); };
LULU.info = () => ({ on: LULU.on, live: LULU.live, alive: LIVE.size, spawned: LULU.spawned, fallback: LULU.fallback, cap: CAP[ctx.gfx ? ctx.gfx.tier : "high"] });
/** The look panel's 🚶‍♀️ toggle (features/looktest): new spawns are skinned or today's from now on. */
export function setLuluLive(on) { LULU.live = !!on && !OFF; }

// 🦶 (ci/lookpass5-feet) a room that knows its floor — a stair's ramp, a pit's step (def.ground) — hands it to the Lulu
// walking in it, so her planted feet stand on it exactly (person.js › floorY); elsewhere she reads the slope from how she
// moves. (The room module is loaded by then: no new dependency at start-up.)
on("interior:enter", () => {
    import("../interiors/engine.js").then(m => {
        const r = m.current && m.current();
        if (r && r.def && r.def.ground && r.lulu && r.lulu.look) r.lulu.groundAt = (x, z) => r.groundAt(x, z);
    }).catch(e => console.error("[lulu] room floor", e));
});
