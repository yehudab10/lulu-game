// features/artblock — the town's own crowd, in the new bodies, while they're on the block. features/homes decides who's out, where they
// walk, who waves, talks or sits, exactly as today; this only steps in front of its figure pools (C.rigs[look]): a person inside the block
// is drawn by Folk, everybody else goes on to the old pool. Nothing in features/homes is changed.
import * as THREE from "three";
import { ctx } from "../../core/ctx.js";
import { C } from "../homes/crowd.js";
import { outfit, SCARVES } from "./people.js";
import { NPC } from "../lulu/npc.js";
import { models } from "../../models.js";
import { lensOut } from "../../core/lensfolk.js";
/** how far under the shoulder an old figure's hand is (features/homes/crowd.js › HAND) */ const HANDS = { man: 0.47, woman: 0.45, bochur: 0.47, kid: 0.34 };
const POCKETS = { L: [0.185, 0.80, 0.07], R: [-0.185, 0.80, 0.07] }, kindOf = p => p.look === "man" || p.look === "bochur";
const busyWith = p => p.read || p.scrub || p.rake || p.water || p.pose || p.photoT > 0;
/** What somebody who just stands there does (the pizza line…): each the next one, so neighbours differ. */
const KEEP = 7;
const WAITS = ["text", "menu", "pockets", "bag", "phone", "menu", "chat", "pockets"], TEXTING = { R: [-0.05, 1.10, 0.25] }, HOLDS = { text: "phone", phone: "phone", bag: "bag" };
const LOOKS = { man: "man", woman: "woman", kid: "kid", bochur: "bochur", mail: "mail" };
const hex = c => "#" + c.getHexString();
/** folk: the town's Folk · how (town.js): inside(x, z in the world, had) → a new body here? · may(x, z) → can they change over unseen? · lift(x, z) → how high the paving is painted · toFrame: world → the town's own frame */
export function takeCrowd(folk, { inside, may, lift }, toFrame) {
    const olds = new WeakMap();          // (who was drawn as today's figure, and when: nobody changes while she looks)
    // slots: some are kept for the ones who stand about + Lulu; when the crowd's are all taken the nearest people have them (somebody 4 m farther off goes back to today's body)
    // (changed over between two frames, in frame(): never somebody who is being drawn; only the one who asked may take the freed slot)
    let ask = null, near = Infinity, asked = null; const room = p => { const d = p.dist || 0; if (folk.free > KEEP) return d <= near; if (ask === null || d < ask) ask = d; return false; };
    const swap = () => { near = Infinity; asked = ask; if (ask === null) return; let w = null, d = ask + 4; for (const [o, m] of mine) if ((m.d || 0) > d && (m.at ? m.d > 15 || may(m.wx, m.wz) : true)) { d = m.d; w = o; } if (w) { folk.drop(mine.get(w).s); mine.delete(w); near = ask + 0.5; } ask = null; };
    const mine = new Map(), undo = [], arm = new THREE.Matrix4(), inv = new THREE.Matrix4(), v = new THREE.Vector3(); let frame = 0, on = true, dt = 0.016, ticked = true;
    const hosts = new WeakMap(), hostOf = o => { if (o.x != null) return o; let h = hosts.get(o); if (!h) { h = C.peds.find(p => p.buddy === o); if (h) hosts.set(o, h); } return h || null; };      // (the one walking beside somebody has no place of their own: they go where the other goes)
    /** The right arm as features/homes knows it (in the WORLD; its hand HANDS[look] below the shoulder): a dog's lead, a bag, a sign hang from the new body's own hand. */
    const back = new THREE.Matrix4().copy(toFrame).invert(), drop = new THREE.Matrix4(), un = new THREE.Matrix4().makeRotationZ(-27 * Math.PI / 180);
    const handOf = (s, look) => { s.boneMatrix("fingR", arm); return arm.multiply(un).multiply(drop.makeTranslation(0, HANDS[look] || 0.47, 0)).premultiply(back); };
    /** What HANGS from that hand (a shop's paper bag): the same place, but upright, facing as they do, whatever the wrist does. */
    const bagOf = (s, look) => { s.boneMatrix("fingR", arm); v.setFromMatrixPosition(arm); return arm.makeRotationY(s.h).setPosition(v.x, v.y + 0.055, v.z).multiply(drop.makeTranslation(0, HANDS[look] || 0.47, 0)).premultiply(back); };
    // (somebody who looks at a phone holds the new body's own, in the new hand: the town's isn't drawn as well)
    const Ph = C.props.Phone; if (Ph && !Ph.abWas) { const was = Ph.abWas = Ph.add; Ph.add = function (o, ...a) { const m = on && mine.get(o); return m && m.ph ? -1 : was.call(this, o, ...a); }; undo.push(() => { if (Object.getPrototypeOf(Ph).add === was) delete Ph.add; else Ph.add = was; delete Ph.abWas; }); }
    for (const [look, kind] of Object.entries(LOOKS)) {
        const rig = C.rigs[look]; if (!rig || rig.abWas) continue; const was = { add: rig.add, posePerson: rig.posePerson, pose: rig.pose, begin: rig.begin }; rig.abWas = was; const held = new Map();
        rig.begin = function () { ticked = true; held.clear(); return was.begin.call(this); };
        rig.add = function (owner, colors, far = false) {
            const host = on ? hostOf(owner) : null; let m = mine.get(owner), want = !!host && !host.spin && inside(host.x, host.z, !!m);
            if (host && !host.spin && !!m !== want && !host.stunt && (m || olds.get(owner) >= frame - 1) && !may(host.x, host.z)) want = !!m;          // (on the screen, near: as they are)
            if (want) {
                if (!m) { const r = (((host.id * 2 + (host === owner ? 0 : 1)) * 2654435761) >>> 0) % 9973 / 9973, c = colors ? { top: hex(colors.top), bottom: hex(colors.bot), hair: hex(colors.hair) } : {}, o = kind === "mail" ? uniform("homesMail", c) : outfit(kind, r, c); if (!o) return was.add.call(this, owner, colors, far); const texts = r > 0.9 && kind === "man"; if (texts) o.wear = [...o.wear, "phone"]; o.seed = r;          // (who walks along texting has a phone to do it on)
                     o.crowd = true; const s = room(host) ? folk.spawn(o) : null; if (s) { m = { s, seen: frame, buddy: host !== owner, idle: r < 0.8 ? "idleA" : "idleB", pockets: r > 0.3 && r < 0.6 && !o.wear.includes("tails"), walk: kind === "woman" ? "walkW" : kind === "kid" || r > 0.7 ? "walkY" : "walkM", text: texts }; mine.set(owner, m); } }
                if (m) { m.seen = frame; m.d = host.dist || 0; m.wx = host.x; m.wz = host.z; const i = 1000 + held.size; held.set(i, { m, owner: host }); return i; }
            }
            if (m) { folk.drop(m.s); mine.delete(owner); }          // (today's figure from here on: not both by turns)
            olds.set(owner, frame); return was.add.call(this, owner, colors, far);
        };
        const go = function (i, root, a) {
            const h = held.get(i); if (!h) return null; const { m, owner: p } = h, s = m.s, e = root.elements; v.set(e[12], e[13], e[14]).applyMatrix4(toFrame); const moved = m.at ? Math.hypot(v.x - m.at.x, v.z - m.at.z) : 0; (m.at || (m.at = new THREE.Vector3())).copy(v); const up = lift(e[12], e[14]); s.pos.copy(v); s.pos.y += up; s.h = Math.atan2(e[8], e[10]) + toFrame.userYaw;
            const step = moved > 1.2 ? 0 : moved, sp = step / Math.max(dt, 1e-3); m.sp = (m.sp || 0) + (sp - (m.sp || 0)) * Math.min(1, dt * 8);
            const talking = (m.buddy ? Math.sin(s.t * 0.9 + 2) > 0.2 : p.type === "pair" && Math.sin(s.t * 0.9 + 2) < -0.2) || p.talkT > 0 || p.chat || (p.chatT > 0 && Math.sin(s.t * 1.3) > -0.2), P = s.pose;
            if (p.type === "scooter" && !m.buddy) P.play(m.idle, 0.25); else if (p.sit) P.play(talking ? "sitTalk" : "sit", 0.4); else if (m.sp > 2.6) P.play("jog", 0.2); else if (m.sp > 0.12) P.play(p.type === "stroller" && !m.buddy ? "walkM" : m.walk, 0.25); else P.play(p.chat || talking ? "talk" : m.idle, 0.45);
            const ph = !!p.phone && !m.buddy && m.sp < 0.12 && !(p.chatT > 0) && !talking && !p.stunt; if (ph !== !!m.ph) { m.ph = ph; if (!m.wear) m.wear = s.wear; s.dress(ph && !m.wear.includes("phone") ? [...m.wear, "phone"] : m.wear, s.colors, s.cells); }
            P.over(ph && !(p.waveT > 0) ? "walkText" : p.waveT > 0 ? "wave" : p.pointT > 0 ? "insult" : m.sp > 0.12 && m.text ? "walkText" : null, 0.25); P.hands = p.type === "scooter" && !m.buddy ? { L: [0.17, 0.74, 0.30], R: [-0.17, 0.74, 0.30] } : p.type === "stroller" && !m.buddy ? { L: [0.20, 0.95, 0.40], R: [-0.20, 0.95, 0.40] } : m.pockets && m.sp < 0.12 && !talking && kindOf(p) && !busyWith(p) ? POCKETS : null;
            // (ci/ruckus has them: its flight - turn, roll, squash - and its limbs, on the new body)
            const S = p.stunt; if (S) { s.root = (m.root || (m.root = new THREE.Matrix4())).multiplyMatrices(toFrame, root); s.root.elements[13] += up; P.angles = S.pose || null; P.lookT = 0; P.over(null); s.tick(dt, S.walk ? step : 0, { far: p.dist > 11, talk: false, mood: "oops" }); return handOf(s, look); } s.root = null;
            // (somebody busy with something a clip doesn't know: a book, a rake, a hose, a camera, a sign held up… the town's own angles for the arms, over these legs)
            const busy = !m.buddy && a && busyWith(p); if (busy) { const G = m.G || (m.G = {}); Object.assign(G, a); G.lean = a.bodyX || 0; G.legs = false; m.gw = Math.min(1, (m.gw || 0) + dt * 5); G.w = m.gw; P.angles = G; } else { if (m.gw > 0 && m.G) { m.gw = Math.max(0, m.gw - dt * 5); m.G.w = m.gw; } P.angles = m.gw > 0 ? m.G : null; }
            const L = ctx.foot && ctx.foot.active && ctx.foot.pos ? ctx.foot.pos : null; let y = 0; if (L && p.dist < 9) { const w = Math.atan2(L.x - e[12], L.z - e[14]) - Math.atan2(e[8], e[10]); const q = Math.atan2(Math.sin(w), Math.cos(w)); if (Math.abs(q) < 1.5) y = Math.max(-0.9, Math.min(0.9, q)); } P.lookT = y;
            s.tick(dt, step, { far: p.dist > 11, talk: talking, mood: p.waveT > 0 || p.hopT > 0 ? "laugh" : talking ? null : y ? "smile" : null });
            return p.bagOn && !m.buddy && !ph ? bagOf(s, look) : handOf(s, look);
        };
        rig.posePerson = function (i, root, a) { return i >= 1000 ? go(i, root, a) : was.posePerson.call(this, i, root, a); };
        rig.pose = function (i, part, root, q, d) { if (i < 1000) return was.pose.call(this, i, part, root, q, d); return part === "Body" ? go(i, root) : part === "Arm_R" ? arm : null; };
        undo.push(() => { Object.assign(rig, was); for (const k of ["add", "posePerson", "pose", "begin"]) if (Object.getPrototypeOf(rig)[k] === was[k]) delete rig[k]; delete rig.abWas; });
    }
    return {
        mine, get count() { return mine.size; }, /** (tests) how near the nearest one is who was refused a body last frame */ get asked() { return asked; },
        /** before the crowd's own tick next frame: who's gone lets go of their slot */
        frame(d) { dt = Math.min(0.1, d || 0.016); if (!ticked) return; ticked = false; swap();          // (a menu is open, the game holds: the street stands as it was, everybody still in it)
            for (const [o, m] of mine) { m.s.visible = on && m.seen === frame; if (m.seen < frame - 40) { folk.drop(m.s); mine.delete(o); } } frame++; },
        set(v) { on = v; if (!v) for (const m of mine.values()) m.s.visible = false; },
        undo() { for (const f of undo) f(); mine.clear(); },
    };
}

// ── townsfolk spawned one by one (core/people.js spawnPerson → features/lulu/npc.js: the pizza line, the locals who talk, a mail
//    carrier): any person model of the game → what they wear here, read off the model's own materials (so a uniform stays a uniform) ──
/** Who is a CHILD is one question with one answer: the model's NAME, the rule features/ruckus asks (people.js › KID: nobody hits a child), never a height.
 *  Test: artblock.js "a child here is a child there", both ways. */
const KID = /kid|dina|child|baby/i;
export const childFigure = p => KID.test((p.obj && p.obj.userData.personKey) || "");
/** WHO GETS A NEW BODY: the plain townspeople, and only one whose every part the new wardrobe has. A policeman, a story's own character (Ima, Heshy, a judge),
 *  a costume, an animal that walks on the people's rig: today's figure, whole. (by the model's name AND by what it is painted with: a new part on an old model = today's) */
const UNIFORM = /mail|delivery|crew/i, PLAIN = /^(npc(man|woman|kid)|town\w*|homes(mail|delivery)|cameos(delivery|teen)|hustlecrew)$/;
const HAS = new Set(["Skin", "Hair", "Top", "Bottom", "Shoes", "Eye", "EyeShine", "Mouth", "Cheek", "Tights", "Tie", "HatBand", "Hat", "Kippah", "Beard", "Glasses", "Vest", "Scarf", "Shades", "Badge", "Apron", "Gold", "White"]);
const matsOf = tpl => { const m = {}; tpl.traverse(o => { if (o.isMesh) for (const q of [].concat(o.material)) m[q.name.replace(/\.\d+$/, "")] = q; }); return m; };
export function fits(key, tpl) { if (!PLAIN.test(String(key || "").replace(/_/g, "").toLowerCase())) return false; const m = matsOf(tpl); return !!(m.Skin && m.Hair && m.Top && m.Eye) && Object.keys(m).every(n => HAS.has(n)); }
/** (the loader makes one paint of two that are the same colour: this one's black cap has the name of his black hair) */
const LOST = { town_mw_driver: { Hat: "Hair" } };
const READ = new Map();
/** A person model → { kind, wear, cells, colors, build } from its materials' names + colours. */
export function readModel(tpl, kid = false, key = "") {
    const M = READ.get(tpl) || [], n = +kid; let r = M[n]; if (r) return r; READ.set(tpl, M);
    const m = matsOf(tpl); for (const [k, as] of Object.entries(LOST[key] || {})) if (!m[k]) m[k] = m[as]; const has = n => !!m[n], col = (n, d) => (m[n] ? "#" + m[n].color.getHexString() : d), woman = has("Tights");
    const wear = woman ? ["torsoW", "skirt", has("Scarf") ? "snood" : "hairLong"] : ["torsoM", "trousers", "hairShort"]; let acc = "#2b3f74", torso = woman ? 3 : has("Tie") || has("HatBand") ? 1 : has("Vest") ? 2 : 0;
    // (tails: the long coat goes with a dark jacket; over a white shirt he looked like a doctor)
    if (has("Scarf")) acc = col("Scarf"); if (has("HatBand")) { wear.push("blackHat"); if (m.Top && m.Top.color.getHSL({}).l < 0.3) wear.push("tails"); acc = "#26242b"; } else if (has("Hat")) { wear.push("cap"); acc = col("Hat"); } else if (has("Kippah")) { wear.push("kippah"); acc = col("Kippah"); }
    if (has("Beard")) wear.push("beard"); if (has("Glasses")) wear.push("glasses"); if (has("Shades")) wear.push(woman ? "shades" : "sunglasses"); if (has("Badge")) wear.push("badge"); if (has("Apron")) wear.push("apron");
    r = { wear, cells: { torso, skirt: 0, shoe: 1, hat: 0 }, build: kid ? "kid" : woman ? (has("Glasses") ? "bubbe" : "woman") : "man", colors: { skin: col("Skin", "#f3c6a2"), hair: col("Hair", "#4a2f22"), top: col("Top", "#5f8f6f"), bottom: col("Bottom", "#3c4356"), acc } };
    return (M[n] = r);
}
/** (a feature says "talking" of somebody who only stands there: the lips go, the stance stays; hands talk when it is to HER) */
const still0 = (m, o) => m.sp < 0.12 && !o.sit;
const rootOf = o => { while (o.parent) o = o.parent; return o; };
/** A mail carrier's (…) clothes, off their model. */
const uniform = (key, c) => { const t = models[key]; if (!t || !fits(key, t)) return null; const R = readModel(t, false, key); return { wear: R.wear, cells: R.cells, build: R.build, colors: Object.assign({}, R.colors, c.top ? { top: c.top } : {}) }; };
const _q = new THREE.Quaternion(), _e = new THREE.Euler(), ARMS = ["Arm_L", "Arm_R"], TURNS = ["Arm_L", "Arm_R", "Leg_L", "Leg_R"];
/** A limb's turn on top of its rest: [forward, out] */
const turnOf = n => { _q.copy(n.userData.base).invert().multiply(n.quaternion); _e.setFromQuaternion(_q, "XYZ"); return _e; };
/** Draw the townsfolk near her with the new bodies (their old figure keeps living, unseen: every feature that moves, turns or asks them works as before).
 *  A clip for what a clip knows (walk, sit, talk, wave, stand about); anything else a feature does with them — a gesture (act), a hand held out, a job's own loop, a limb it turns
 *  itself — is their own limbs' turns, read each frame. What hangs on an arm follows the new hand. */
export function takeFolk(folk, { inside, may, lift }, frame) {
    const mine = new Map(), v = new THREE.Vector3(), H = new THREE.Vector3(), tplOf = new Map(), M1 = new THREE.Matrix4(), M2 = new THREE.Matrix4(), back = new THREE.Matrix4().copy(frame).invert(), one = new THREE.Vector3(), hang = { Arm_L: new THREE.Matrix4().makeRotationZ(27 * Math.PI / 180), Arm_R: new THREE.Matrix4().makeRotationZ(-27 * Math.PI / 180) }; let on = true, turn = 0;
    const tpl = B => { let t = tplOf.get(B); if (t === undefined) { const r = rootOf(B.nodes.Body.node); t = Object.values(models).includes(r) ? r : null; tplOf.set(B, t); } return t; };
    // (something on their head, their back, their legs, or on them as a whole = made for today's figure: they keep it. On an arm: the new hand carries it. Fading, glowing: today's too)
    const plain = p => { const c = p.obj.children, k = c[0]; if (!k || k.name !== "NpcSkin" || c.length > 6 || k.material.transparent || k.material.opacity < 1 || !k.visible) return false; for (const n in p.limbs) { const l = p.limbs[n]; if (l && l.children.length && !ARMS.includes(n)) return false; } return true; };
    const give = (p, m) => { p.obj.children[0].layers.mask = m.mask; p.update = m.was; if (Object.getPrototypeOf(p).update === m.was) delete p.update; folk.drop(m.s); mine.delete(p); };
    const shown = o => { for (; o; o = o.parent) { if (!o.visible) return false; if (o === ctx.scene) return true; } return false; };
    const note = (p, m) => { const N = m.n || (m.n = new Float32Array(16)); TURNS.forEach((k, i) => { const l = p.limbs[k]; if (l) l.quaternion.toArray(N, i * 4); }); }, moved = (p, m) => { if (!m.n) return false; let far = 0; TURNS.forEach((k, i) => { const l = p.limbs[k]; if (l) { const q = l.quaternion, o = i * 4; far = Math.max(far, 1 - Math.abs(q.x * m.n[o] + q.y * m.n[o + 1] + q.z * m.n[o + 2] + q.w * m.n[o + 3])); } }); return far > 2e-4; };
    return {
        mine, get count() { return mine.size; },
        frame(dt) {
            if (on) for (const p of NPC.live) {
                if (mine.has(p) || !p.bake || !p.obj.parent || !shown(p.obj)) continue; p.obj.getWorldPosition(v); if (!inside(v.x, v.z) || !plain(p) || !p.obj.children[0].layers.mask) continue;          // (mask 0: right at the lens, left out of this frame's picture — core/lensfolk.js puts the mask back; not a moment to take note of it)
                if (p.seenOld && !may(v.x, v.z)) continue; p.seenOld = true;          // (new here: at once · seen as today's: when nobody's looking)
                const key = p.obj.userData.personKey, t = tpl(p.bake); if (!t || !fits(key, t)) continue; const R = readModel(t, childFigure(p), key), ck = p.bake.ck ? JSON.parse(p.bake.ck) : {}, seed = Math.abs(Math.sin(v.x * 12.9 + v.z * 7.1)), woman = R.wear.includes("skirt"), can = w => !((woman || R.wear.includes("tails")) && w === "pockets"); let wait = WAITS[turn++ % WAITS.length]; if (!can(wait)) wait = "bag"; if (R.build === "kid" && (wait === "phone" || wait === "text")) wait = "menu"; if (ARMS.some(k => p.limbs[k] && p.limbs[k].children.length) || p.idleRole) wait = "chat";
                const s = folk.spawn({ wear: HOLDS[wait] ? [...R.wear, HOLDS[wait]] : R.wear, cells: Object.assign({}, R.cells, R.wear.includes("snood") ? { hat: Math.floor(seed * 40) % 4 } : {}, seed > 0.5 && R.cells.torso === 0 && !R.wear.includes("badge") ? { torso: 2 } : {}), build: R.build, seed, colors: Object.assign({}, R.colors, { top: ck.Top || R.colors.top, bottom: ck.Bottom || R.colors.bottom, hair: ck.Hair || R.colors.hair }, R.wear.includes("snood") && !UNIFORM.test(key) ? { acc: SCARVES[Math.floor(seed * 97) % SCARVES.length] } : {}) }); if (!s) break;          // (every model of a woman has the same teal scarf: on the street each has her own)
                const m = { s, R, was: p.update, mask: p.obj.children[0].layers.mask, o: {}, at: null, wait, w: 0, G: { legs: false }, idle: { phone: "phone", chat: "idleB" }[wait] || "idleA" }; mine.set(p, m); p.obj.children[0].layers.mask = 0; s.pose.play(m.idle); s.pose.on[0].t = seed * 3;
                p.update = function (d, o = {}) { m.o = o; const q = m.was.call(this, d, o); note(p, m); return q; };
            }
            for (const [p, m] of mine) {
                p.obj.getWorldPosition(v); const live = NPC.live.has(p) && p.obj.parent && rootOf(p.obj) === ctx.scene; if (!live || !plain(p) || !on) { give(p, m); continue; } if (!inside(v.x, v.z, true) && may(v.x, v.z)) { give(p, m); p.seenOld = true; continue; }
                const see = shown(p.obj); m.s.visible = see && !lensOut(p.obj); if (!see) continue; const cam = ctx.camera.position, far = v.distanceTo(cam), e = p.obj.matrixWorld.elements, h = Math.atan2(e[8], e[10]), up = lift(v.x, v.z); v.applyMatrix4(frame); const gone = m.at ? Math.min(1, Math.hypot(v.x - m.at.x, v.z - m.at.z)) : 0; (m.at || (m.at = v.clone())).copy(v);
                const s = m.s, o = m.o || {}, P = s.pose, step = o.walk > 0.05 || (o.walk === undefined && !o.sit && p.obj.parent === ctx.scene) ? gone : 0; s.pos.copy(v); s.pos.y += up; s.h = h + frame.userYaw; m.sp = (m.sp || 0) + (step / Math.max(dt, 1e-3) - (m.sp || 0)) * Math.min(1, dt * 8); const busy = p.talkT > 0 || (o.talk && !still0(m, o)), lips = o.talk || busy;
                // (lying down, leaning, on a ride, a size of their own: their whole matrix, not a place and a heading)
                const sc = p.obj.matrixWorld.getMaxScaleOnAxis(); if (e[5] < 0.995 * sc || Math.abs(sc - 1) > 0.01) { s.root = (m.root || (m.root = new THREE.Matrix4())).multiplyMatrices(frame, p.obj.matrixWorld); s.root.elements[13] += up; } else s.root = null;
                const walking = m.sp > 0.12; if (o.sit) P.play(busy ? "sitTalk" : "sit", 0.4); else if (m.sp > 2.6) P.play("jog", 0.2); else if (walking) P.play(s.B === folk.build("woman") ? "walkW" : "walkM", 0.25); else P.play(o.cheer ? "cheer" : busy ? "talk" : m.idle, 0.4);
                // what no clip knows: their own limbs
                const legs = !!(o.dance || o.air), own = legs || p.action || p.hand || o.facepalm || o.clap || o.cuffs || o.stop || o.point || (p.idleRole && !lips && !walking && p.idleRole !== "wait") || (m.ext = moved(p, m)) || ARMS.some(k => p.limbs[k] && p.limbs[k].children.length && !walking);
                m.w = Math.max(0, Math.min(1, m.w + (own ? dt : -dt) * 6)); if (m.w > 0) { const G = m.G, L = p.limbs, F = p.from && p.from.a; G.w = m.w; if (own) { G.legs = legs || (m.ext && !o.sit && !walking); let t = turnOf(L.Arm_L); G.armL = t.x; G.armLz = t.z; t = turnOf(L.Arm_R); G.armR = t.x; G.armRz = t.z; if (F) { if (!m.ext) { G.armL = F[2]; G.armR = F[3]; G.armLz = F[4]; G.armRz = F[5]; } G.lean = F[6]; m.turn = F[8]; } else G.lean = 0; G.legL = turnOf(L.Leg_L).x; G.legR = turnOf(L.Leg_R).x; G.kneeL = Math.max(0.04, Math.min(1.45, -G.legL)); G.kneeR = Math.max(0.04, Math.min(1.45, -G.legR)); G.elbowL = Math.min(0.7, 0.12 + 0.3 * Math.max(0, -G.armL)); G.elbowR = Math.min(0.7, 0.12 + 0.3 * Math.max(0, -G.armR)); } P.angles = G; if (own && HOLDS[m.wait] && (G.armR < -0.7 || p.hand)) { m.wait = "chat"; m.idle = "idleB"; s.dress(m.R.wear, s.colors, s.cells); } } else P.angles = null;          // (a hand that goes up lets go of its shopping)
                const still = !walking && !o.sit, calm = still && !busy && !own && !o.cheer && !o.wave; P.hands = !calm ? null : m.wait === "pockets" ? POCKETS : m.wait === "text" ? TEXTING : null;
                if (p.hand && p.hand.w > 0) { H.set(p.hand.x, p.hand.y, p.hand.z); p.obj.worldToLocal(H); if (!s.root) H.y -= up; const T = m.reach || (m.reach = {}); T.L = T.R = null; T[p.hand.left ? "L" : "R"] = [H.x, H.y, H.z]; T.w = p.hand.w; P.hands = T; }
                if (own) { P.lookT = Math.max(-0.9, Math.min(0.9, m.turn || 0)); P.lookTY = 0; } else if (m.wait === "menu" && still && !busy) { const beat = Math.sin(s.t * 0.7 + s.seed * 6); P.lookT = 0.75 * (Math.sin(h) > 0 ? 1 : -1) * (beat > -0.4 ? 1 : 0); P.lookTY = beat > -0.4 ? -0.45 : 0; } else if (m.wait === "text" && calm) { P.lookT = 0; P.lookTY = 0.42; } else { const g = p.gaze && p.gaze.t > 0 && p.from ? p.from.a[8] : 0; P.lookT = g ? Math.max(-0.9, Math.min(0.9, g)) : still ? 0.4 * Math.sin(s.t * 0.4 + s.seed * 9) : 0; P.lookTY = 0; }
                P.over(own ? null : o.wave ? "wave" : null); s.tick(dt, step, { far: far > 11, talk: lips || (still && !own && ((m.wait === "chat" && Math.sin(s.t * 0.8) > -0.3) || (m.wait === "phone" && Math.sin(s.t * 0.6) > 0.1))), mood: o.wave || o.cheer ? "laugh" : null });
                // what hangs on an arm goes with the new hand (the arm's own node, put where that hand is: 0.42 × her shoulder's height above it, as core/people.js › palm has it)
                let held = false; for (const k of ARMS) { const l = p.limbs[k]; if (!l || !l.children.length) continue; held = true; s.boneMatrix(k === "Arm_L" ? "fingL" : "fingR", M1); M1.multiply(hang[k]).premultiply(back).premultiply(M2.copy(p.obj.matrixWorld).invert()); M1.multiply(M2.makeTranslation(0, 0.42 * l.userData.basePos.y, 0)); M1.decompose(l.position, l.quaternion, one); }
                if (held) note(p, m);
            }
        },
        set(q) { on = q; if (!q) for (const [p, m] of [...mine]) give(p, m); }, undo() { this.set(false); },
    };
}
