// features/space/ways/talk.js: 💬 the little the game needs before she is there: who is who, a line said to her, a question, the sounds. Everything she plays is play.js and comes when she's on the site.
import { ctx } from "../../../core/ctx.js";
import { rumble } from "../../../input.js";
import { ensureModels, models } from "../../../models.js";
import { say as dlgSay, choose } from "../../../core/dialog.js";
import { tone, noise } from "../../interiors/fx.js";
import { WHO } from "../data.js";
import { siteDebug } from "../site/index.js";
import { ZEV } from "../../dealers/data.js";
import { MORE, UI } from "./ways-lines.js";

/** on: the scene she is in · bot: 0…1 = somebody plays it for her that well (tests, pictures) · quick: no waiting between lines (tests) · mute: nobody explains first (pictures) · with: who is right there in a scene (never by phone) */
export const X = { on: null, bot: null, quick: false, mute: false, with: null, pick: null, last: null };
export const PEOPLE = Object.assign({ zev: { name: ZEV.name, emoji: ZEV.emoji, key: "npcMan", colors: { Top: "#1B1D22", Bottom: "#20242B", Hair: "#3B2A20" } } }, WHO, MORE);
export const pick = a => (Array.isArray(a) ? a[Math.floor(Math.random() * a.length)] : a);

/** 🔊 One place for every sound of the ways (features/space/after may take it over). */
export const snd = {
    good() { tone(784, 0.1, "triangle", 0.1); tone(1175, 0.16, "triangle", 0.1, 0, 0.09); }, bad() { tone(210, 0.2, "sawtooth", 0.05, 140); rumble(0.3, 0.2, 90); }, tick(k = 0) { tone(520 + k * 420, 0.035, "square", 0.035); },
    clank() { tone(640, 0.09, "triangle", 0.09, 300); tone(1480, 0.05, "sine", 0.05, 900); rumble(0.25, 0.35, 70); }, whoosh() { noise(0.25, 0.05, 900); }, wet() { noise(0.14, 0.07, 1700); tone(300, 0.08, "sine", 0.05, 160); }, brush() { noise(0.09, 0.028, 2600); }, bell() { tone(1318, 0.5, "sine", 0.12); tone(2637, 0.3, "sine", 0.05); },
    quack() { tone(330, 0.07, "sawtooth", 0.07, 520); tone(300, 0.1, "square", 0.05, 200, 0.07); },
    ring() { for (let i = 0; i < 4; i++) tone(i % 2 ? 988 : 880, 0.08, "sine", 0.12, 0, i * 0.11 + (i > 1 ? 0.18 : 0)); },
    pop() { tone(420, 0.06, "sine", 0.12, 820); }, thud() { tone(90, 0.16, "sine", 0.2, 45); noise(0.08, 0.06, 300); rumble(0.5, 0.2, 90); }, hum(f = 110, v = 0.03) { tone(f, 0.12, "sawtooth", v, f); }, done() { [659, 784, 988, 1318].forEach((f, i) => tone(f, 0.14, "triangle", 0.09, 0, i * 0.08)); },
};

/** Models that a scene needs, there before it opens. */
export async function need(...keys) { const k = keys.filter(q => !models[q]); if (k.length) try { await ensureModels(k); } catch (e) { /* it comes later */ } }

// ── a line said to her, face to face (the talk camera frames them when the person stands there) ──
/** Whoever has a place on the site stands there for everybody (site/folk.js); ours: Yitta and Getsh (folk.js). */
export const stands = id => { try { const s = ctx.space.site, r = (s.person && s.person(id)) || (siteDebug.R.folk && siteDebug.R.folk.p[id]); if (r) return r; } catch (e) { /* */ } return OURS[id] || null; };
const close = id => { const p = stands(id), me = ctx.foot && ctx.foot.debug.F.pos; return p && p.obj && p.obj.visible && me && Math.hypot(p.obj.position.x - me.x, p.obj.position.z - me.z) < 7 ? p : null; };
export const OURS = {};
const how = id => { const d = PEOPLE[id]; return { emoji: d.emoji, color: d.colors.Top, person: close(id) || undefined }; };
/** She's nowhere near them (the capsule came down in a field): it's a call, and it rings first. */
export const away = id => { const me = ctx.foot && ctx.foot.debug.F.pos, p = stands(id), f = ctx.space && ctx.space.frame && ctx.space.frame(); if (!me) return false; if (p && p.obj) return Math.hypot(p.obj.position.x - me.x, p.obj.position.z - me.z) > 60; const g = f && f.w(0, 0, 40); return !!g && Math.hypot(g.x - me.x, g.z - me.z) > 220; };
export const tell = async (id, t, act) => { const p = close(id), far = !p && X.with !== id && away(id); if (act && p && p.act) p.act(act); if (X.quick) return 0; if (far) { snd.ring(); await new Promise(r => setTimeout(r, 700)); } return dlgSay(PEOPLE[id].name + (far ? UI.phone : ""), pick(t), how(id)); };
export const ask = (id, t, list) => X.pick != null ? Promise.resolve(X.pick) : choose(PEOPLE[id].name, pick(t), list, how(id));
