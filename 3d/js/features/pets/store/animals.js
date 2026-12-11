// features/pets/store/animals.js — THE STORE'S ONE DOOR TO THE PET SYSTEM (ci/petstore). The animals and everything about
// them — which species exist, what they cost, their names and looks, how they are built and how they move — are the pet
// system's (features/pets: `ctx.pets` + the animal kit rig.js, ci/pets). The store never builds an animal itself: it asks
// here, and here asks the kit. (Until the kit is on main: store/standin.js — blobs behind a switch that is off.)
//
//   species(kind?)            the species rows (of one kind: dog | cat | fish | bird | hamster | turtle)
//   make(speciesId, lookId)   → { obj, sp, look, update(dt, { speed, t, gait }) , dispose() }
//   WANDER                    where an animal in a pen / a window is RIGHT NOW: a pure function of a clock + a seed, so
//                             every player (and anyone walking up later) sees the same puppy in the same corner
import { ctx } from "../../../core/ctx.js";
import * as SI from "./standin.js";

const P = () => (ctx.pets && typeof ctx.pets.species === "function" ? ctx.pets : SI.pets);
export const pets = () => P();
export const species = kind => (P().species() || []).filter(s => !kind || s.kind === kind);
export const speciesById = id => (P().species() || []).find(s => s.id === id) || null;
export const names = () => (P().names ? P().names() : SI.NAMES);
export const looksOf = sp => (sp && sp.looks && sp.looks.length ? sp.looks : [{ id: "plain" }]);

/** Build one animal. */
export function make(speciesId, lookId) {
    const sp = speciesById(speciesId) || species()[0];
    const looks = looksOf(sp), look = looks.find(l => l.id === lookId) || looks[0];
    const a = SI.blob(sp, look);
    a.sp = sp; a.look = look;
    return a;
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
