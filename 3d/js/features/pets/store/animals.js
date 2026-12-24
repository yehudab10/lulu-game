// features/pets/store/animals.js — THE STORE'S ONE DOOR TO THE PET SYSTEM (ci/petstore). The animals and everything about
// them — which species exist, what they cost, their names and looks, how they are built and how they move — are the pet
// system's (features/pets: `ctx.pets` + the animal kit rig.js, ci/pets). The store never builds an animal itself: it asks
// here, and here asks the kit (rig.js › makeAnimal — one skinned mesh, one draw call an animal).
//
//   species() / items()       the pet system's rows (what exists, what it costs)
//   make(speciesId, lookId)   → one animal: { obj, update(dt, { speed, t, gait }), wear(item), fluff(k), dispose() }
//   WANDER                    where an animal in a pen / a window is RIGHT NOW: a pure function of a clock + a seed, so
//                             every player (and anyone walking up later) sees the same puppy in the same corner
import * as THREE from "three";
import { ctx } from "../../../core/ctx.js";
import { makeAnimal } from "../rig.js";
import "../shapes.js";

const P = () => ctx.pets || null;
/** The species the store stocks (the pet system's rows: { id, name, comes, home, tricks, names, looks: [{ id, key, name, price }] }). */
export const species = () => (P() && P().species ? P().species() : []);
export const speciesById = id => species().find(s => s.id === id) || null;
export const looksOf = sp => (sp && sp.looks && sp.looks.length ? sp.looks : [{ id: "plain", name: "", price: 0 }]);
export const lookOf = (sp, lookId) => looksOf(sp).find(l => l.id === lookId) || looksOf(sp)[0];
export const namesOf = id => (P() && P().names ? P().names(id) : []);
export const sizeOf = (sp, look) => (P() && P().sizeOf ? P().sizeOf(sp, look) : 1);
export const items = () => (P() && P().items ? P().items() : []);

const toWear = rows => { const w = {}; for (const r of [].concat(rows || [])) if (r && r.col) w[r.slot || "neck"] = { shape: r.shape || "collar", col: r.col }; return Object.keys(w).length ? w : null; };
const STILL = { sit: "sit", lie: "lie", sleep: "sleep", sniff: "sniff", eat: "eat", play: "paw", roll: "roll", beg: "beg", speak: "speak", happy: "happy", perch: "perch", fly: "flap" };
/**
 * One animal from the kit (facing +z, feet on y = 0), with the few verbs the store needs:
 *   update(dt, { gait, n, mps, wag, mood })   gait = what it's doing when it ISN'T going anywhere ("idle" | "sit" | "lie" |
 *       "sleep" | "sniff" | "play" | "roll" | "beg" | "speak" | "perch" | "fly" | "swim"); the walk / trot / run / hop is
 *       picked by the kit from how fast it is really being moved (its feet don't slide). n = which time (a one-shot clip
 *       plays once per n). mps = a speed for one running on the spot (the hamster in its wheel).
 *   look(v3 | null) · wear(item row | rows | null) · fluff() (a wash: the same animal rebuilt fluffier) · dispose()
 */
export function make(speciesId, lookId, opts = {}) {
    const sp = speciesById(speciesId), look = lookOf(sp, lookId);
    // (THE SIZE IS THE PET SYSTEM'S — `ctx.pets.sizeOf(species, look)`: the animal in a pen, a window, the close-up or on
    //  the podium is exactly as big as the one that walks out with her; opts.scale only for the tanks' company fish)
    const size = P() && P().sizeOf ? P().sizeOf(speciesId, look.id) : 1;
    const an = makeAnimal(speciesId, { look: look.id, scale: (opts.scale || 1) * size, wear: toWear(opts.wear) });
    const o = an.group;
    let px = null, py = 0, pz = 0, key = "", fluffed = false;
    return {
        obj: o, an, species: speciesId, lookId: look.id, plan: an.plan,
        update(dt, st = {}) {
            const g = st.gait || "idle";
            let v = st.mps != null ? st.mps : 0;
            if (st.mps == null && dt > 0 && px != null) v = Math.hypot(o.position.x - px, o.position.z - pz, an.plan === "quad" ? 0 : (o.position.y - py) * 0.5) / dt;
            px = o.position.x; py = o.position.y; pz = o.position.z;
            if (an.plan === "fish") { an.set("swim"); an.rate = 0.7 + Math.min(2.4, v * 5); }
            else if (v > 0.06 && g !== "fly" && g !== "perch") { an.move(v); key = ""; }
            else {
                const clip = STILL[g] && an.clips[STILL[g]] ? STILL[g] : "idle", k = clip + ":" + (st.n || 0);
                if (an.clips[clip].once) { if (k !== key) an.set(clip, { restart: true }); }
                else if (an.clip !== clip) an.set(clip);
                key = k;
            }
            if (st.wag != null) an.wag(st.wag);
            if (st.mood != null) an.mood(st.mood);
            an.update(dt);
        },
        look(v) { an.lookAt(v || null); },
        wear(rows) { try { an.dress(toWear(rows)); } catch (e) { console.warn("[petstore] wear", e); } },
        /** Out of the tub twice the size: the kit rebuilds this animal with a bigger ruff, cheeks, a tuft and a fuller tail. */
        fluff() {
            if (fluffed || an.plan !== "quad") return;
            fluffed = true;
            try {
                const d = JSON.parse(JSON.stringify(an.def));
                d.body = Object.assign({}, d.body, { ruff: Math.max(0.07, (d.body.ruff || 0) + 0.06), rx: d.body.rx * 1.08, ry: d.body.ry * 1.08 });
                if (d.tail) d.tail = Object.assign({}, d.tail, { fluff: Math.max(1.5, (d.tail.fluff || 1) * 1.35), r: d.tail.r * 1.25, tip: (d.tail.tip || d.tail.r) * 1.5 });
                if (d.head) d.head = Object.assign({}, d.head, { cheek: Math.max(0.055, (d.head.cheek || 0) + 0.03), tuft: Math.max(0.06, (d.head.tuft || 0) + 0.035) });
                an.def = d; an.build(an.wear);
            } catch (e) { console.warn("[petstore] fluff", e); o.scale.multiplyScalar(1.1); }
        },
        get fluffed() { return fluffed; },
        dispose() { an.dispose(); },
    };
}

// ── the clock everyone shares ────────────────────────────────────────────
/** Seconds on the world clock while she's online (the same on every screen), else the game's own time. */
export function clockNow() {
    const WS = ctx.mp && ctx.mp.worldSky;
    if (WS && WS.on() && ctx.worldClock) return ctx.worldClock.now() / 1000;
    if (ctx.party && ctx.party.active && ctx.party.synced && ctx.party.clock) return ctx.party.clock() / 1000;
    return ctx.time || 0;
}
/** 0…1 from a string + a number (the same everywhere). */
export function h01(key, n = 0) {
    let h = 2166136261 ^ Math.imul(n | 0, 0x9E3779B1);
    for (let i = 0; i < key.length; i++) { h ^= key.charCodeAt(i); h = Math.imul(h, 16777619); }
    h ^= h >>> 15; h = Math.imul(h, 0x2C1B3C6D); h ^= h >>> 12; h = Math.imul(h, 0x297A2D39); h ^= h >>> 15;
    return (h >>> 0) / 4294967296;
}
const smooth = u => u * u * (3 - 2 * u);

/**
 * Where a wandering animal is at clock T: it trots between seeded points inside `area` { x0, x1, z0, z1 }, resting at
 * each (a third of every leg). → out { x, z, h (heading), speed (0 resting … 1 trotting), rest (0…1 through a rest),
 * leg (which leg — a new one = a new idea) }.
 */
export function wander(key, T, area, { leg = 3.2, rest = 0.36 } = {}, out = {}) {
    const ph = h01(key, 7) * leg, n = Math.floor((T + ph) / leg), u = ((T + ph) / leg) - n;
    const px = k => area.x0 + h01(key, k * 2 + 11) * (area.x1 - area.x0), pz = k => area.z0 + h01(key, k * 2 + 12) * (area.z1 - area.z0);
    const ax = px(n), az = pz(n), bx = px(n + 1), bz = pz(n + 1);
    const m = u < rest ? 0 : (u - rest) / (1 - rest), e = smooth(m);
    out.x = ax + (bx - ax) * e; out.z = az + (bz - az) * e;
    const hn = Math.atan2(bx - ax, bz - az);
    if (u < rest) {
        // (resting: it turns from the way it came toward where it's going next)
        const hp = Math.atan2(ax - px(n - 1), az - pz(n - 1));
        let d = hn - hp; d = Math.atan2(Math.sin(d), Math.cos(d));
        out.h = hp + d * smooth(u / rest);
    } else out.h = hn;
    out.speed = u < rest ? 0 : Math.sin(m * Math.PI);
    out.rest = u < rest ? u / rest : -1;
    out.leg = n;
    return out;
}
/** Where a fish is at clock T inside a tank { x0, x1, y0, y1, z0, z1 }: long lazy laps, a turn at each glass. */
export function swim(key, T, tank, out = {}) {
    const sp = 0.22 + h01(key, 3) * 0.2, ph = h01(key, 4) * 40, a = (T + ph) * sp;
    const w = (tank.x1 - tank.x0) / 2 * 0.86, cx = (tank.x0 + tank.x1) / 2;
    out.x = cx + Math.sin(a) * w;
    out.y = tank.y0 + (tank.y1 - tank.y0) * (0.2 + 0.6 * h01(key, 5)) + Math.sin(a * 0.7 + ph) * (tank.y1 - tank.y0) * 0.12;
    out.z = tank.z0 + (tank.z1 - tank.z0) * (0.25 + 0.5 * h01(key, 6)) + Math.sin(a * 0.53) * (tank.z1 - tank.z0) * 0.15;
    out.h = Math.cos(a) >= 0 ? Math.PI / 2 : -Math.PI / 2;     // (facing the way it swims: +x / −x)
    out.turn = Math.abs(Math.cos(a));                           // (≈ 0 at the glass: it's turning round)
    out.speed = 0.4 + out.turn * 0.6;
    return out;
}

// ── a portrait for a card: the real animal, rendered once into a small picture (never an emoji) ──
const shots = new Map();
/** A data-URL picture of this animal (cached), or "" if the renderer can't make one right now. */
export function portrait(speciesId, lookId, px = 128) {
    const key = speciesId + "." + lookId;
    if (shots.has(key)) return shots.get(key);
    const r = ctx.renderer;
    if (!r || !r.readRenderTargetPixels) return "";
    let url = "";
    const a = make(speciesId, lookId), target = new THREE.WebGLRenderTarget(px, px), scene = new THREE.Scene();
    const prev = r.getRenderTarget(), col = new THREE.Color(), alpha = r.getClearAlpha(), vp = new THREE.Vector4(), auto = r.autoClear;
    r.getClearColor(col); r.getViewport(vp);
    try {
        a.update(0.3, { gait: speciesId === "goldfish" ? "swim" : speciesId === "parrot" ? "perch" : "sit" }); a.update(0.6, { gait: speciesId === "goldfish" ? "swim" : speciesId === "parrot" ? "perch" : "sit" });
        a.obj.rotation.y = -0.55;
        scene.add(a.obj, new THREE.HemisphereLight("#ffffff", "#c9b89a", 2.2));
        const sun = new THREE.DirectionalLight("#fff4e0", 2.2); sun.position.set(1.5, 2.5, 3); scene.add(sun);
        const box = new THREE.Box3().setFromObject(a.obj), c = box.getCenter(new THREE.Vector3()), s = box.getSize(new THREE.Vector3());
        const R = Math.max(s.x, s.y, s.z, 0.05) * 0.62, cam = new THREE.PerspectiveCamera(30, 1, 0.01, 20);
        cam.position.set(c.x + R * 0.9, c.y + R * 0.9, c.z + R / Math.tan(Math.PI / 12) * 1.02); cam.lookAt(c);
        r.setRenderTarget(target); r.setClearColor("#000000", 0); r.autoClear = true; r.clear();
        r.render(scene, cam);
        const buf = new Uint8Array(px * px * 4);
        r.readRenderTargetPixels(target, 0, 0, px, px, buf);
        const cv = document.createElement("canvas"); cv.width = cv.height = px;
        const g = cv.getContext("2d"), img = g.createImageData(px, px), lin = v => Math.round(255 * Math.pow(v / 255, 1 / 2.2));
        for (let y = 0; y < px; y++) for (let x = 0; x < px; x++) {
            const i = ((px - 1 - y) * px + x) * 4, o = (y * px + x) * 4;
            img.data[o] = lin(buf[i]); img.data[o + 1] = lin(buf[i + 1]); img.data[o + 2] = lin(buf[i + 2]); img.data[o + 3] = buf[i + 3];
        }
        g.putImageData(img, 0, 0);
        url = cv.toDataURL("image/png");
    } catch (e) { console.warn("[petstore] portrait", e); url = ""; }
    r.setRenderTarget(prev); r.setClearColor(col, alpha); r.setViewport(vp); r.autoClear = auto;
    target.dispose(); if (a.dispose) a.dispose();
    if (url) shots.set(key, url);
    return url;
}
