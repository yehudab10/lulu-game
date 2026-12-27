// features/careers/campaign.js — 🪧 THE CAMPAIGN, SEEN (golden rule 12; the rules: election.js / vote.js). Out in her town:
//   • LAWN SIGNS: every household she won over on a canvass round has HER sign on its lawn (her slogan on it); during the
//     campaign + the vote the NPC candidates have theirs on about one lawn in six (seeded by the door + the term: the same
//     houses all fortnight). Drawn as instanced boards + posts — one draw per candidate, only within SIGN_R of her.
//   • POSTERS out front of City Hall: one A-frame board per poster she bought (≤ 5 drawn), the NPCs' one each.
//   • THE RALLY on City Hall's steps (booked at the Permits window): a podium with bunting, a crowd that gathers and faces
//     her, a drum; at the podium ✋ "📣 Start the rally" → three beats, each a pick (roles/mayor.js › RALLY): the crowd
//     answers each line with a gesture (cheer = claps + hops · polite nods · a laugh · a groan + facepalms) and a word or two.
//   • THE COUNT on City Hall's steps (from 20:00 on the vote day, the next time she's there): the candidates stand on the
//     steps, a results board's bars grow, the clerk reads the winner; her speech (or her concession) is a pick, the crowd
//     answers, the loser demands a recount.
// Other players (golden rule 11): her term here is her own town's (no relay) — these are drawn for her; with the relay
// (civic.js) the world's posters/signs come from the server's ballot. Nothing here pays or saves except what election.js
// says (the rally's score, "the count was shown").
import * as THREE from "three";
import { ctx, on, hook, emit } from "../../core/ctx.js";
import { saveSoon } from "../../core/save.js";
import { choose, say } from "../../core/dialog.js";
import * as H from "../../hud.js";
import { spawnPerson } from "../../core/people.js";
import { ensureModels, models } from "../../models.js";
import { tone } from "../interiors/fx.js";
import * as V from "./vote.js";
import { SLATE, SLOGANS, RALLY, HER } from "./roles/mayor.js";
import { S, K, now } from "./engine.js";
import { EL, C, pos, on_, filedHere } from "./election.js";

export const CP = { signs: null, posters: null, rally: null, count: null, t: 0, force: {}, stats: { rallies: 0, counts: 0, signs: 0 } };
const SIGN_R = 150, NPC_EVERY = 6;
/** Where things stand in front of City Hall, in metres out from its door (`front`'s n) / along its frontage (u). The rally:
 *  her podium on the forecourt, she behind it facing the street, the crowd in an arc on the sidewalk facing her. The count:
 *  the two NPC candidates on the steps, the board beside them facing out, she on the sidewalk among the crowd (flanking
 *  her, never between her and the board) — the camera behind her sees the board, the steps and the hall. */
export const RS = { podium: 1.8, stand: 1.15, crowd: 2.6 };
export const CS = { cands: 1.1, board: [-2.7, 1.3], her: 4.4, herU: 1.4, crowd: [[2.7, 4.1], [0.3, 3.9], [3.6, 4.8], [-0.6, 4.8], [4.5, 4.2], [2.0, 5.4], [3.3, 5.6], [-1.6, 4.2]] };
const inTown = () => !!(ctx.town && ctx.town.active);
const townNow = () => (inTown() ? ctx.town.id : null);
const onFoot = () => ctx.state === "footRun" && !!(ctx.foot && ctx.foot.active && ctx.foot.pos);
const herPos = () => (ctx.foot && ctx.foot.active && ctx.foot.pos) || (ctx.car && ctx.car.pos) || null;
const quiet = () => !!(EL.force.quiet || K.quiet);
const pick = a => a[Math.floor(Math.random() * a.length)];
const wait = s => new Promise(res => setTimeout(res, quiet() ? 1 : s * 1000));
const herAct = g => { try { const me = ctx.foot && ctx.foot.person; if (me && me.act) me.act(g); } catch (e) { /* */ } };
const bubble = (obj, text, sec = 2.2) => { try { if (obj && ctx.foot && ctx.foot.say && !ctx.skipping) ctx.foot.say(obj, text, sec); } catch (e) { /* */ } };

// ── one canvas per candidate's sign (cached) ──
const TEX = new Map();
function signTex(id, name, slogan, bg) {
    const k = id + "|" + slogan;
    if (TEX.has(k)) return TEX.get(k);
    const c = document.createElement("canvas"); c.width = 256; c.height = 176;
    const g = c.getContext("2d");
    g.fillStyle = bg; g.fillRect(0, 0, 256, 176);
    g.fillStyle = "#FFFFFF"; g.fillRect(8, 8, 240, 160); g.fillStyle = bg; g.fillRect(14, 14, 228, 148);
    g.fillStyle = "#FFFFFF"; g.textAlign = "center"; g.textBaseline = "middle";
    g.font = "700 54px Fredoka, Arial, sans-serif"; g.fillText(name.toUpperCase(), 128, 62, 220);
    g.font = "700 20px Fredoka, Arial, sans-serif"; g.fillText("FOR MAYOR", 128, 104, 220);
    g.font = "600 15px Fredoka, Arial, sans-serif"; g.fillStyle = "#FFE082"; g.fillText(slogan.toUpperCase(), 128, 140, 226);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    TEX.set(k, t);
    return t;
}
let POST_GEO = null, BOARD_GEO = null, POST_MAT = null;
function geos() {
    if (POST_GEO) return;
    BOARD_GEO = new THREE.BoxGeometry(0.66, 0.46, 0.025);
    const a = new THREE.BoxGeometry(0.025, 0.62, 0.025); a.translate(-0.26, 0.31, 0);
    const b = new THREE.BoxGeometry(0.025, 0.62, 0.025); b.translate(0.26, 0.31, 0);
    const pos_ = new Float32Array([...a.attributes.position.array, ...b.attributes.position.array]);
    const nrm = new Float32Array([...a.attributes.normal.array, ...b.attributes.normal.array]);
    const idx = [...a.index.array, ...Array.from(b.index.array, i => i + a.attributes.position.count)];
    POST_GEO = new THREE.BufferGeometry(); POST_GEO.setAttribute("position", new THREE.BufferAttribute(pos_, 3)); POST_GEO.setAttribute("normal", new THREE.BufferAttribute(nrm, 3)); POST_GEO.setIndex(idx);
    a.dispose(); b.dispose();
    POST_MAT = new THREE.MeshStandardMaterial({ color: "#8D9399", roughness: 0.6, metalness: 0.3 });
}
/** Who's on her town's lawns this term → [{ id, name, slogan, color, doors: Set | fn }] */
function slates(town, p, c) {
    const out = [];
    const npcOn = p.stage === "campaign" || p.stage === "vote";
    if (npcOn) for (const [k, n] of (SLATE[town] || []).entries()) out.push({ id: n.id, name: n.short, slogan: n.slogan, color: n.color, npc: k });
    if (filedHere(town, p, c) && p.stage !== "results") out.push({ id: HER, name: "Lulu", slogan: SLOGANS[c.filed.slogan] || "", color: "#1565C0", mine: new Set(c.canvass) });
    return out;
}
const MAXI = 48;
function dropSigns() {
    const G = CP.signs;
    if (!G) return;
    CP.signs = null;
    if (G.group.parent) G.group.parent.remove(G.group);
    for (const m of G.meshes) { m.dispose && m.dispose(); if (m.material && m.material !== POST_MAT) m.material.dispose(); }
}
function signsTick() {
    const town = townNow(), p = pos(), c = C(), me = herPos();
    const list = town && SLATE[town] && me ? slates(town, p, c) : [];
    if (!list.length || !ctx.homes || !ctx.homes.homes) { dropSigns(); return; }
    const key = town + "|" + p.term + "|" + list.map(x => x.id + (x.mine ? x.mine.size : "")).join(",");
    geos();
    if (!CP.signs || CP.signs.key !== key) {
        dropSigns();
        const group = new THREE.Group(); group.name = "CampaignSigns";
        const boards = {}, meshes = [];
        for (const x of list) {
            const m = new THREE.InstancedMesh(BOARD_GEO, new THREE.MeshStandardMaterial({ map: signTex(x.id, x.name, x.slogan, x.color), roughness: 0.7 }), MAXI);
            m.count = 0; m.frustumCulled = false; m.name = "Signs_" + x.id; group.add(m); meshes.push(m); boards[x.id] = m;
        }
        const posts = new THREE.InstancedMesh(POST_GEO, POST_MAT, MAXI * list.length);
        posts.count = 0; posts.frustumCulled = false; group.add(posts); meshes.push(posts);
        ctx.scene.add(group);
        CP.signs = { key, group, boards, posts, meshes, list, at: null };
    }
    const G = CP.signs;
    if (G.at && Math.hypot(G.at.x - me.x, G.at.z - me.z) < 12) return;
    G.at = { x: me.x, z: me.z };
    const homes = ctx.homes.homes().filter(h => !h.status && h.door && h.ap && Math.hypot(h.door.x - me.x, h.door.z - me.z) < SIGN_R);
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), sc = new THREE.Vector3(1, 1, 1), v = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0);
    const n = {}; for (const x of G.list) n[x.id] = 0;
    let pn = 0;
    for (const h of homes) {
        let who = null;
        const her = G.list.find(x => x.mine && x.mine.has(h.id));
        if (her) who = her;
        else {
            const npcs = G.list.filter(x => x.npc != null);
            const r = V.rng(V.seedOf(`${h.id}:${p.term}`))();
            if (npcs.length && r < 1 / NPC_EVERY) who = npcs[Math.floor(r * NPC_EVERY * npcs.length) % npcs.length];
        }
        if (!who || n[who.id] >= MAXI) continue;
        const nx = h.ap.nx || 0, nz = h.ap.nz || 1, ux = h.ap.ux || 1, uz = h.ap.uz || 0;
        const side = V.rng(V.seedOf(h.id))() < 0.5 ? -1 : 1;
        const x = h.door.x + (h.ap.x - h.door.x) * 0.55 + ux * 1.45 * side, z = h.door.z + (h.ap.z - h.door.z) * 0.55 + uz * 1.45 * side;
        q.setFromAxisAngle(up, Math.atan2(nx, nz) + (side * 0.18));
        v.set(x, 0.0, z); m4.compose(v, q, sc);
        if (pn < G.posts.instanceMatrix.count) G.posts.setMatrixAt(pn++, m4);
        v.set(x, 0.62 + 0.2, z); m4.compose(v, q, sc);
        G.boards[who.id].setMatrixAt(n[who.id]++, m4);
    }
    for (const x of G.list) { const b = G.boards[x.id]; b.count = n[x.id]; b.instanceMatrix.needsUpdate = true; }
    G.posts.count = pn; G.posts.instanceMatrix.needsUpdate = true;
    CP.stats.signs = pn;
}

// ── posters out front of City Hall ──
function cityhall() { const sp = ctx.town && ctx.town.spot ? ctx.town.spot("cityhall") : null; return sp && sp.nx != null ? sp : null; }
/** A point in front of City Hall: along the frontage `u` m, out toward the street `n` m. */
const front = (sp, u, n) => ({ x: sp.x + sp.ux * u + sp.nx * n, z: sp.z + sp.uz * u + sp.nz * n, ry: Math.atan2(sp.nx, sp.nz) });
function dropPosters() { const P = CP.posters; if (!P) return; CP.posters = null; if (P.g.parent) P.g.parent.remove(P.g); P.g.traverse(o => { if (o.isMesh) { if (o.geometry !== BOARD_GEO) o.geometry.dispose(); if (o.material !== POST_MAT) o.material.dispose(); } }); }
function postersTick() {
    const town = townNow(), p = pos(), c = C(), sp = town ? cityhall() : null;
    const mine = sp && filedHere(town, p, c) && p.stage !== "results" ? Math.min(5, c.posters) : 0;
    const npcs = sp && (p.stage === "campaign" || p.stage === "vote") ? SLATE[town] || [] : [];
    const key = town + "|" + mine + "|" + npcs.length + "|" + p.term;
    if (CP.posters && CP.posters.key === key) return;
    dropPosters();
    if (!sp || (!mine && !npcs.length)) return;
    geos();
    const g = new THREE.Group(); g.name = "CampaignPosters";
    const add = (tex, u) => {
        const f = front(sp, u, 3.2);
        const b = new THREE.Group(); b.position.set(f.x, 0, f.z); b.rotation.y = f.ry;
        const face = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 0.56), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.7 }));
        face.position.set(0, 0.95, 0.12); face.rotation.x = -0.22; b.add(face);
        const back = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.6, 0.02), POST_MAT); back.position.set(0, 0.95, 0.1); back.rotation.x = -0.22; b.add(back);
        for (const s of [-0.32, 0.32]) { const leg = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.86, 0.04), POST_MAT); leg.position.set(s, 0.43, 0.12); b.add(leg); }      // (two stakes in the ground: the board hung in the air on a brace that ended at her knees)
        g.add(b);
    };
    let u = -7.5;
    for (let k = 0; k < mine; k++) { add(signTex(HER, "Lulu", SLOGANS[c.filed.slogan] || "", "#1565C0"), u); u += 1.25; }
    u = 4.5;
    for (const n of npcs) { add(signTex(n.id, n.short, n.slogan, n.color), u); u += 1.25; }
    ctx.scene.add(g);
    CP.posters = { key, g };
}

// ── a small crowd (the rally + the count): people placed, facing a point, gesturing ──
const LOOKS = [["npcWoman", "#C2185B"], ["npcMan", "#3949AB"], ["npcWoman", "#00838F"], ["npcMan", "#6D4C41"], ["npcKid", "#EF6C00"], ["npcWoman", "#5E35B1"], ["npcMan", "#2E7D32"], ["bubbe", "#AD1457"]];
/** People at `spots` [{ u, n }] (City Hall's frontage axes: along it, out from the door), each facing `faceTo`. */
function crowd(sp, spots, faceTo, seed) {
    const d = V.rng(seed), out = [];
    for (let i = 0; i < spots.length; i++) {
        const [model, top] = LOOKS[i % LOOKS.length];
        if (!models[model]) continue;
        const p = spawnPerson(model, { colors: { Top: top, Bottom: pick(["#37474F", "#4E342E", "#283593"]), Hair: pick(["#3E2723", "#212121", "#8D6E63"]) } });
        const f = front(sp, spots[i].u + (d() - 0.5) * 0.25, spots[i].n + (d() - 0.5) * 0.25), x = f.x, z = f.z;
        p.obj.position.set(x, 0, z);
        p.obj.rotation.y = Math.atan2(faceTo.x - x, faceTo.z - z);
        p.obj.traverse(o => { if (o.isMesh) o.castShadow = false; });
        if (model === "npcKid") p.obj.scale.setScalar(0.84);
        ctx.scene.add(p.obj);
        out.push({ p, t: d() * 3 });
    }
    return out;
}
const REACT = { cheer: ["clap", "hop", "clap", "wave"], nod: ["nod", "clap", "nod"], laugh: ["laugh", "clap", "laugh"], groan: ["facepalm", "no", "sigh", "shrug"] };
const WORDS = { cheer: ["YEAH!", "LULU!", "👏", "Woo!", "That's my mayor!"], nod: ["Mm.", "Okay…", "Fair."], laugh: ["Ha!", "😂", "Oy!"], groan: ["Boo…", "Oy.", "Really?", "…"] };
function answer(list, kind) {
    const g = REACT[kind] || REACT.nod;
    list.forEach((x, i) => { setTimeout(() => { try { x.p.act(g[i % g.length]); } catch (e) { /* */ } }, i * 90); });
    for (let k = 0; k < 2 && list.length; k++) bubble(list[(k * 3 + 1) % list.length].p.obj, pick(WORDS[kind] || WORDS.nod), 1.8);
    if (kind === "cheer") { tone(520, 0.12, "triangle", 0.08); tone(660, 0.14, "triangle", 0.08, 0, 0.12); }
    else if (kind === "groan") tone(180, 0.3, "sine", 0.06, 140);
}
function dropPeople(list) { for (const x of list || []) if (x.p.obj.parent) x.p.obj.parent.remove(x.p.obj); }
function bakeBox(parts) {
    const g = new THREE.Group();
    for (const b of parts) { const m = new THREE.Mesh(new THREE.BoxGeometry(b.w, b.h, b.d), new THREE.MeshStandardMaterial({ color: b.c, roughness: 0.8 })); m.position.set(b.x, b.y, b.z); if (b.ry) m.rotation.y = b.ry; g.add(m); }
    return g;
}
function disposeGroup(g) { if (!g) return; if (g.parent) g.parent.remove(g); g.traverse(o => { if (o.isMesh) { if (o.geometry !== BOARD_GEO && o.geometry !== POST_GEO) o.geometry.dispose(); if (o.material !== POST_MAT && !(o.material.map && [...TEX.values()].includes(o.material.map))) o.material.dispose(); } }); }

// ── 🎬 a set shot while a scene runs (golden rule 12d): she's held at her mark facing `face`, the camera at `cam` ──
const _from = new THREE.Vector3(), _look = new THREE.Vector3();
/** sh: { at: { x, z }, face: { x, z } (a point she looks at), shot(up) → { from: [u, n, y], look: [u, n, y], fov } }, sp. */
function holdShot(R0, sp, sh) {
    if (!ctx.foot || !ctx.foot.script || ctx.state !== "footRun") return false;
    R0.hold = 0;
    return ctx.foot.script({
        update(dt, P, F) {
            if (F && F.pos) {
                F.pos.x = sh.at.x; F.pos.z = sh.at.z; F.h = Math.atan2(sh.face.x - sh.at.x, sh.face.z - sh.at.z);
                const o = F.lulu && F.lulu.obj;           // (in a script the figure isn't turned for us: she faces her mark's way)
                if (o) { o.position.x = sh.at.x; o.position.z = sh.at.z; o.rotation.y = F.h; }
            }
            if (!R0.running) R0.hold += dt;
            return R0.running || R0.hold < 1.6;
        },
        camera(dt) {
            if (!ctx.cam || !ctx.cam.cinematic) return false;
            const up = innerHeight > innerWidth, c = sh.shot(up);
            const a = front(sp, c.from[0], c.from[1]), b = front(sp, c.look[0], c.look[1]);
            _from.set(a.x, c.from[2], a.z); _look.set(b.x, c.look[2], b.z);
            ctx.cam.cinematic(_from, _look, dt, 4, c.fov);
            return true;
        },
        abort() { R0.running = false; },
    });
}
/** The rally's shot: from the crowd's side, a little off-centre — her at the podium, City Hall behind her, heads below. */
export const RALLY_SHOT = up => (up ? { from: [1.6, RS.podium + 7.6, 3.4], look: [0, RS.podium, 1.5], fov: 58 } : { from: [2.4, RS.podium + 5.6, 2.5], look: [0, RS.podium - 0.4, 1.55], fov: 46 });
/** The count's shot: over her shoulder from the sidewalk — the board, the candidates on the steps, the hall's door. */
export const COUNT_SHOT = up => (up ? { from: [CS.herU + 1.0, CS.her + 4.6, 3.6], look: [-1.0, CS.cands, 1.5], fov: 60 } : { from: [CS.herU - 2.2, CS.cands + 0.9, 2.3], look: [CS.herU + 0.3, CS.her, 1.25], fov: 46 });      // (sideways: from the steps, beside the board — her face and the crowd around her, the street behind; the bars had their own moment)

// ── 📣 THE RALLY ──
function rallyWanted(town, p, c) { return !!(c.rally && c.rally.term === p.term && c.rally.booked && !c.rally.q && filedHere(town, p, c) && p.stage === "campaign"); }
function rallyBuild(sp, town) {
    const podium = front(sp, 0, RS.podium), g = bakeBox([
        { w: 0.7, h: 1.05, d: 0.5, x: 0, y: 0.52, z: 0, c: "#5D4037" }, { w: 0.78, h: 0.06, d: 0.56, x: 0, y: 1.08, z: 0, c: "#8D6E63" },
        { w: 0.5, h: 0.3, d: 0.02, x: 0, y: 0.7, z: 0.26, c: "#1565C0" },
        // two little flags on the podium's front corners (red · blue)
        { w: 0.015, h: 0.5, d: 0.015, x: -0.36, y: 1.32, z: 0.24, c: "#9E9E9E" }, { w: 0.2, h: 0.13, d: 0.01, x: -0.27, y: 1.5, z: 0.24, c: "#C62828" },
        { w: 0.015, h: 0.5, d: 0.015, x: 0.36, y: 1.32, z: 0.24, c: "#9E9E9E" }, { w: 0.2, h: 0.13, d: 0.01, x: 0.45, y: 1.5, z: 0.24, c: "#1565C0" },
    ]);
    g.position.set(podium.x, 0, podium.z); g.rotation.y = podium.ry; g.name = "RallyPodium";
    const face = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.34), new THREE.MeshStandardMaterial({ map: signTex(HER, "Lulu", SLOGANS[C().filed.slogan] || "", "#1565C0") }));
    face.position.set(0, 0.72, 0.262); g.add(face);
    ctx.scene.add(g);
    const stand = front(sp, 0, RS.stand);
    const R0 = { town, g, at: stand, people: [], rm: null, running: false, t: 0 };
    ensureModels(["npcWoman", "npcMan", "npcKid", "bubbe"]).then(() => {
        if (CP.rally !== R0) return;
        const spots = [];
        for (let i = 0; i < 9; i++) { const a = (i - 4) * 0.3; spots.push({ u: Math.sin(a) * (RS.crowd + (i % 2) * 1.0), n: RS.podium + Math.cos(a) * (RS.crowd + (i % 2) * 1.0) }); }
        R0.people = crowd(sp, spots, podium, V.seedOf(`rally:${town}:${pos().term}`));
    }).catch(() => {});
    if (ctx.foot && ctx.foot.addSpot) R0.rm = ctx.foot.addSpot({
        r: 2.2, short: "RALLY",
        pos() { return CP.rally === R0 && !R0.running && onFoot() ? { x: stand.x, z: stand.z } : null; },
        label() { return "📣 Start the rally"; },
        act() { runRally(R0).catch(e => console.error("[careers] rally", e)); },
    });
    return R0;
}
function rallyDrop() { const R0 = CP.rally; if (!R0) return; CP.rally = null; if (R0.rm) R0.rm(); dropPeople(R0.people); disposeGroup(R0.g); }
/** Run the rally (her three picks; the crowd answers each). → the score 0–1 */
export async function runRally(R0 = CP.rally) {
    if (!R0 || R0.running || ctx.dialogOpen) return null;
    R0.running = true;
    const c = C(), p = pos();
    const sp = cityhall();
    if (sp) { holdShot(R0, sp, { at: front(sp, 0, RS.stand), face: front(sp, 0, RS.podium + 4), shot: RALLY_SHOT }); }
    let sum = 0;
    try {
        bubble(ctx.foot && ctx.foot.obj, "Is this on?", 1.6);
        tone(200, 0.06, "square", 0.08); tone(200, 0.06, "square", 0.08, 0, 0.2);
        for (const [k, beat] of RALLY.entries()) {
            const order = [0, 1, 2].sort((a, b) => V.rng(V.seedOf(`${p.term}:${k}:${a}`))() - V.rng(V.seedOf(`${p.term}:${k}:${b}`))());
            const f = CP.force.pick;
            const i = f != null ? order.findIndex(j => (f === "best" ? beat.opts[j].q === 1 : beat.opts[j].q === 0)) : await choose("📣 Your rally", beat.ask, order.map(j => beat.opts[j].t), { emoji: "📣" });
            const o = beat.opts[order[Math.max(0, i)]];
            herAct(o.q >= 1 ? "point" : o.q > 0 ? "gab" : "shrug");
            await wait(0.4);
            answer(R0.people, o.crowd);
            sum += o.q;
            await wait(1.6);
        }
    } finally { R0.running = false; }
    const q = Math.max(0.1, sum / RALLY.length);
    c.rally = { term: p.term, q };
    saveSoon();
    CP.stats.rallies++;
    emit("careers:election", { phase: "rally", q });
    EL.log.push({ ev: "rally", q, at: now() });
    if (!quiet()) H.toast(q >= 0.8 ? "📣 The steps are shaking. That rally will be talked about." : q >= 0.5 ? "📣 A decent rally. People clapped. Mostly." : "📣 Well… people came. That's something.", "gold", { key: "careers:radio" });
    setTimeout(() => { if (CP.rally === R0) rallyDrop(); }, quiet() ? 10 : 9000);
    return q;
}

// ── 📊 THE COUNT on the steps ──
function countWanted(town, c) { return !!(c.result && c.result.ran && c.shown !== c.result.term && c.result.town === town); }
function boardTex(R0, k) {
    const cv = R0.cv || (R0.cv = document.createElement("canvas")); cv.width = 512; cv.height = 320;
    const g = cv.getContext("2d");
    g.fillStyle = "#1B2A3A"; g.fillRect(0, 0, 512, 320); g.strokeStyle = "#E0B84A"; g.lineWidth = 8; g.strokeRect(4, 4, 504, 312);
    g.fillStyle = "#FFE082"; g.font = "700 34px Fredoka, Arial, sans-serif"; g.textAlign = "center"; g.fillText("THE RESULTS", 256, 44);
    const res = R0.res, ids = res.order.slice(0, 4);
    ids.forEach((id, i) => {
        const y = 82 + i * 58, pct = (res.pct[id] | 0) * Math.min(1, k), nm = R0.names[id] || id;
        g.fillStyle = "#FFFFFF"; g.textAlign = "left"; g.font = "700 26px Fredoka, Arial, sans-serif"; g.fillText(nm.toUpperCase(), 20, y + 26, 150);
        g.fillStyle = "#37474F"; g.fillRect(176, y + 4, 260, 36);
        g.fillStyle = R0.colors[id] || "#90A4AE"; g.fillRect(176, y + 4, 260 * pct / 100, 36);
        g.fillStyle = "#FFFFFF"; g.textAlign = "right"; g.fillText(`${Math.round(pct)}%`, 500, y + 30);
    });
    if (!R0.tex) { R0.tex = new THREE.CanvasTexture(cv); R0.tex.colorSpace = THREE.SRGBColorSpace; } else R0.tex.needsUpdate = true;
    return R0.tex;
}
function countBuild(sp, c) {
    const res = c.result, town = res.town, sl = SLATE[town] || [];
    const names = { [HER]: "Lulu" }, colors = { [HER]: "#1565C0" };
    for (const n of sl) { names[n.id] = n.short; colors[n.id] = n.color; }
    for (const [id, nm] of Object.entries(res.names || {})) if (!names[id]) { names[id] = String(nm).slice(0, 12); colors[id] = "#6A1B9A"; }      // (the shared ballot: other players)
    const R0 = { town, res, names, colors, people: [], cands: [], g: null, running: false, done: false, cv: null, tex: null, rm: null };
    const b = front(sp, CS.board[0], CS.board[1]);
    const g = new THREE.Group(); g.position.set(b.x, 0, b.z); g.rotation.y = b.ry; g.name = "ResultsBoard";
    const face = new THREE.Mesh(new THREE.PlaneGeometry(2.0, 1.25), new THREE.MeshBasicMaterial({ map: boardTex(R0, 0), toneMapped: false }));
    face.position.set(0, 1.9, 0.04); g.add(face);
    g.add(bakeBox([{ w: 2.1, h: 1.35, d: 0.06, x: 0, y: 1.9, z: 0, c: "#3E2723" }, { w: 0.08, h: 1.3, d: 0.08, x: -0.9, y: 0.65, z: 0, c: "#5D4037" }, { w: 0.08, h: 1.3, d: 0.08, x: 0.9, y: 0.65, z: 0, c: "#5D4037" }]));
    ctx.scene.add(g); R0.g = g;
    ensureModels(["npcWoman", "npcMan", "npcKid", "bubbe"]).then(() => {
        if (CP.count !== R0) return;
        const steps = front(sp, 0, CS.cands);
        R0.people = crowd(sp, CS.crowd.map(([u, n]) => ({ u, n })), steps, V.seedOf(`count:${town}:${res.term}`));
        // the NPC candidates on the steps, either side of where she'll stand
        sl.forEach((n, i) => {
            if (!models.npcMan) return;
            const p = spawnPerson("npcMan", { colors: n.colors });
            const f = front(sp, (i ? 1.4 : -1.4), CS.cands);
            p.obj.position.set(f.x, 0, f.z); p.obj.rotation.y = f.ry; ctx.scene.add(p.obj);
            R0.cands.push({ id: n.id, p, t: 0 });
        });
    }).catch(() => {});
    const stand = front(sp, CS.herU, CS.her);
    R0.at = stand;
    if (ctx.foot && ctx.foot.addSpot) R0.rm = ctx.foot.addSpot({
        r: 3.0, short: "RESULTS",
        pos() { return CP.count === R0 && !R0.running && !R0.done && onFoot() ? { x: stand.x, z: stand.z } : null; },
        label() { return "📊 Hear the results"; },
        act() { runCount(R0).catch(e => console.error("[careers] count", e)); },
    });
    return R0;
}
function countDrop() { const R0 = CP.count; if (!R0) return; CP.count = null; if (R0.rm) R0.rm(); dropPeople(R0.people); dropPeople(R0.cands); disposeGroup(R0.g); if (R0.tex) R0.tex.dispose(); }
const SPEECH = [
    { t: "🙌 \"Thank you, everyone! Your mayor will fix the pothole!\"", crowd: "cheer" },
    { t: "🥧 \"Kugel for everyone! Within reason!\"", crowd: "cheer" },
    { t: "😭 \"I'd like to thank my car.\"", crowd: "laugh" },
];
const CONCEDE = [
    { t: "🤝 \"Congratulations. I'll be back next term.\"", crowd: "nod" },
    { t: "🗳️ \"I demand a recount! …Kidding. Mostly.\"", crowd: "laugh" },
    { t: "😤 \"The pigeons voted. I know they did.\"", crowd: "groan" },
];
/** The count, played: the bars grow, the winner, her speech or concession. */
export async function runCount(R0 = CP.count) {
    if (!R0 || R0.running || R0.done || ctx.dialogOpen) return false;
    R0.running = true;
    const c = C(), res = R0.res, won = res.winner === HER, w = R0.names[res.winner] || res.winner;
    const sp = cityhall();
    if (sp) holdShot(R0, sp, { at: front(sp, CS.herU, CS.her), face: front(sp, -0.6, CS.cands), shot: COUNT_SHOT });
    try {
        bubble(R0.people[0] && R0.people[0].p.obj, "Shh! The results!", 2);
        for (let k = 0; k <= 20; k++) { boardTex(R0, k / 20); if (k === 20 || !quiet()) await wait(0.12); }
        if (!quiet()) await say("🗳️ The election clerk", res.tie ? `It's… very close. We counted twice. Then a third time, in pen. The winner: ${w}.` : `The people of ${R0.town.charAt(0).toUpperCase() + R0.town.slice(1)} have voted. The new mayor is… ${won ? "LULU" : w}!`, { emoji: "🗳️" });
        answer(R0.people, "cheer");
        const loser = R0.cands.find(x => x.id !== res.winner);
        if (loser) setTimeout(() => { bubble(loser.p.obj, "RECOUNT!", 2.4); try { loser.p.act("point"); } catch (e) { /* */ } }, 1200);
        const list = won ? SPEECH : CONCEDE;
        const f = CP.force.pick;
        const i = f != null ? 0 : await choose(won ? "🏛️ Your speech" : "🗳️ Your words", won ? "The steps are yours, Mayor-elect. Say something." : "Say something to the crowd.", list.map(x => x.t), { emoji: won ? "🏛️" : "🗳️" });
        const o = list[Math.max(0, i)];
        herAct(won ? "wave" : "nod");
        answer(R0.people, o.crowd);
        if (won && !quiet()) { tone(523, 0.12, "triangle", 0.1); tone(659, 0.12, "triangle", 0.1, 0, 0.13); tone(784, 0.2, "triangle", 0.1, 0, 0.26); }
        await wait(1.5);
    } finally { R0.running = false; }
    R0.done = true;
    c.shown = res.term; saveSoon();
    CP.stats.counts++;
    emit("careers:election", { phase: "shown", term: res.term, won });
    EL.log.push({ ev: "shown", term: res.term, won, at: now() });
    if (won && !quiet()) H.toast(`🏛️ Mayor-elect! Your term starts when the next one does.`, "gold", { key: "careers", prio: 3 });
    setTimeout(() => { if (CP.count === R0) countDrop(); }, quiet() ? 10 : 12000);
    return true;
}

// ── every half second: what's up in her town ──
hook("hud", dt => {
    CP.t += dt;
    if (CP.t < 0.5) return;
    CP.t = 0;
    if (!on_() || !inTown() || !SLATE[townNow()]) { dropSigns(); dropPosters(); rallyDrop(); countDrop(); return; }
    if (ctx.state === "interior" || ctx.state === "title") return;
    const town = townNow(), p = pos(), c = C(), sp = cityhall();
    try { signsTick(); } catch (e) { console.error("[careers] signs", e); dropSigns(); }
    try { postersTick(); } catch (e) { console.error("[careers] posters", e); dropPosters(); }
    const me = herPos(), near = sp && me ? Math.hypot(me.x - sp.x, me.z - sp.z) : Infinity;
    if (rallyWanted(town, p, c) && sp && near < 70) { if (!CP.rally) CP.rally = rallyBuild(sp, town); }
    else if (CP.rally && !CP.rally.running && near > 110) rallyDrop();
    if (countWanted(town, c) && sp && near < 70 && !CP.rally) { if (!CP.count) CP.count = countBuild(sp, c); }
    else if (CP.count && !CP.count.running && near > 110) countDrop();
    for (const R0 of [CP.rally, CP.count]) if (R0) for (const x of (R0.people || []).concat(R0.cands || [])) { x.t += 0.5; }
});
hook("hud", dt => {
    for (const R0 of [CP.rally, CP.count]) if (R0) for (const x of (R0.people || []).concat(R0.cands || [])) { try { x.p.update(dt, { talk: R0.running && Math.random() < 0.02 }); } catch (e) { /* */ } }
});
on("town:leave", () => { dropSigns(); dropPosters(); rallyDrop(); countDrop(); });
on("title", () => { dropSigns(); dropPosters(); rallyDrop(); countDrop(); });

export const campaignDebug = { CP, RS, CS, RALLY_SHOT, COUNT_SHOT, runRally, runCount, signsTick, cityhall, front };
