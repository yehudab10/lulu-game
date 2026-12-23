// 🎞️ THE ANIMATED LULU (ci/animate; the owner, 2026-11-29: "Roll out animation you did") — every Lulu on foot (hers,
// her friends', strangers', in rooms and cutscenes) is the skinned Lulu from the look test: real walk / run / idle that
// blend, knees and elbows, the old poses and gestures on top (person.js). Today's stiff Lulu is still there for:
//   · `?look=0` — the kill switch (for a week, in case a phone struggles): nothing here loads, today's Lulu everywhere;
//   · a hairstyle without a skinned model (anything but the sheitel, BIG & BOUNCY and THE 'AVIGAIL');
//   · a model still downloading (the first time a friend shows up with another style: the next spawn is skinned);
//   · over the BUDGET for this graphics level: her own Lulu always, then whoever comes first up to LOW 7 · MEDIUM 7 ·
//     HIGH 64 at once — LOW 7 since the measurement below (measured in 3d/docs/looktest/README.md: skinning is per vertex, every frame).
// Spawns go through core/people.js › setPersonFactory; nothing else in the game had to change.
import { newLulu, still, tickDoll, preload as preloadNew, ready as newReady } from "./newlulu.js";
import { ctx, on, hook } from "../../core/ctx.js";
import { models, registerModels, modelClips, ensureModels, bootWait } from "../../models.js";
import { setPersonFactory } from "../../core/people.js";
import { shared } from "../../core/save.js";
import { first as firstLook, settle, standing, HER } from "./device.js";
import { driverTick } from "./driver.js";
import { lookPerson, SHADOW_MAT } from "./person.js";
import { npcFactory, npcHandOff, NPC, inDeadScene } from "./npc.js";
import { SEATED } from "./car.js"; import { carWithHer, hairForCar, warmLittle } from "./little.js";                 // (her improved car: ctx.carBuild)

const Q = new URLSearchParams(location.search);
const OFF = Q.get("look") === "0";
/** ctx.lulu = { on (not killed by ?look=0), live (the look panel can flip it), info() } */
export const LULU = { on: !OFF, live: !OFF, spawned: 0, fallback: 0, cap: null };
ctx.lulu = LULU;
/** THE NEW LULU (doll.js, newlulu.js, wardrobe.js). OFF: her face is the game's face, the owner looks first. PLAYERS = the switch: true = every device that isn't slowed down by her (device.js times her
 *  once, under the loading screen). ?newlulu=1 = on without asking the device (looking, tests) · ?newlulu=0 = today's · ?newlulu=auto = as PLAYERS would have it. How to switch her on: 3d/docs/next/ci-artblock.md › SWITCHING HER ON. */
const PLAYERS = false, ASK = Q.get("newlulu"), AUTO = ASK === "auto" || (PLAYERS && ASK !== "0" && ASK !== "1");
let SETTLED = false;          // (this device has said "new" before: today's rigs aren't even fetched)
const tierNow = () => (ctx.gfx && ctx.gfx.tier) || "medium";
function firstOf() { const k = firstLook(tierNow()); SETTLED = k === "new"; return k !== "today"; }
export const NEW = { on: ASK === "1" || (AUTO && !OFF && firstOf()), asked: AUTO };
const NEWFILES = { luluBase: "../trial/lulu/base" };          /* (her skeleton + clips; what she looks like: doll.js. Not in assets/: the app would carry it unseen. Going live = move the folder, + doll.js › DIR) */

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
    if (!SETTLED) registerModels(pre, { preload: true });
    registerModels(FILES); if (NEW.on) { registerModels(NEWFILES, { preload: true }); bootWait(preloadNew(style).then(AUTO ? decide : null)); }          /* (or a scene that starts at once would be played by today's) */
    /** (AUTO) her files are here: this device's word on her, before the first Lulu is made */
    async function decide() {
        await ensureModels(SETTLED ? ["luluBase"] : ["luluRig", "luluBase"]); const make = w => (w === "new" ? newLulu(models.luluBase, modelClips("luluBase"), "luluPerson", { outfit: false }, null) : lookPerson(models.luluRig, modelClips("luluRig"), { outfit: false }, null));
        if (settle(tierNow(), make) === "today") { NEW.on = false; SEATED.car = null; LULU.look = "today"; } else { LULU.look = "new"; standing(); }
    }
    LULU.her = HER;
    if (NEW.on) {          // (…and in every copy of her car: friends', the garage's, the party's)
        SEATED.car = carWithHer; on("boot", () => setTimeout(warmLittle, 4000));
        for (const [k, h] of [["cameos_hairBouncy", "bouncy"], ["cameos_hairAvigail", "avigail"]]) { let was = models[k]; Object.defineProperty(models, k, { configurable: true, enumerable: true, get: () => (NEW.on && was && hairForCar(h)) || was, set(v) { was = v; } }); }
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
        const sm = ctx.renderer && ctx.renderer.shadowMap;
        if (!sm || sm.__luluShadow) return;
        const render = sm.render; sm.__luluShadow = true;
        sm.render = function () { SHADOW_MAT.visible = true; try { return render.apply(this, arguments); } finally { SHADOW_MAT.visible = false; } };
    });
    // right before every frame is drawn: what features turned on her limb sockets goes to her bones (person.js › handOff)
    let driverT = 0;
    const handOffAll = () => {
        npcHandOff();
        if (NEW.on && newReady() && models.luluBase) { const t = performance.now(), d = Math.min(0.1, (t - (driverT || t)) / 1000); driverT = t; try { driverTick(d); } catch (e) { console.error("[lulu] driver", e); } }
        for (const p of LIVE) {
            if (!p.obj.parent || inDeadScene(p.obj)) { LIVE.delete(p); continue; }
            try { p.handOff(); if (p.cloth) { const t = performance.now(), d = Math.min(0.1, (t - (p.clothT || t)) / 1000); p.cloth(d, p.cw); tickDoll(p, d); p.clothT = t; } } catch (e) { console.error("[lulu] handOff", e); LIVE.delete(p); }
        }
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
