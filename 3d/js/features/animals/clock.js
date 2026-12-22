// features/animals/clock.js — the shared clock + the shared dice of what's loose: the world's online, her device's alone (the same rhythm).
import { ctx } from "../../core/ctx.js";
export const clockS = () => { try { if (ctx.mp && ctx.mp.worldSky && ctx.mp.worldSky.on()) return ctx.worldClock.now() / 1000; } catch (e) { /* alone */ } return Date.now() / 1000; };
export const h01 = (a, b) => { let h = Math.imul((a | 0) ^ 0x2545F491, 0x9E3779B1) ^ Math.imul((b | 0) + 0x6C8E9CF5, 0x85EBCA77); h ^= h >>> 15; h = Math.imul(h, 0xC2B2AE3D); h ^= h >>> 13; return (h >>> 0) / 4294967296; };
