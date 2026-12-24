// features/latelulu/links.js — 🕸️ THE CLEAN SLATE, FELT IN THE OTHER STORIES (all optional calls: each story works without this one, and this one without them).
//   missing: the board, Kalman and the meeting have a new somebody: her · weave: KUKKER's page is Lou Lewis's from Scranton, and guess who has been looking at him · realestate: another name on her doors ·
//   drlulu: a face that isn't hers, the dear way to stay somebody else · vanish: they write to the man in the raincoat (vanish/street.js asks ctx.late.gone)
import { ctx, on } from "../../core/ctx.js";
import { S, gone, holy, live, noticed, note } from "./index.js";
import { LINK as T } from "./data.js";
import { registry } from "../realestate/registry.js";

const q = f => { try { return f(); } catch (e) { console.warn("[late] link", e); return null; } };
// ── missing ──
on("late:gone", e => { q(() => { const M = ctx.missing; if (!M || !M.on || !M.heard) return; M.heard({ id: "late:lulu:" + (S.file.n | 0), name: "Lulu", lady: 1, by: "latelulu", key: "npcWoman", colors: { Top: "#4FC3F7", Bottom: "#1A237E", Hair: "#8B5A2B" } }); M.clue(T.clue[e && e.way] || T.clue.swan, { w: 2, name: "Lulu", on: T.blame, by: "latelulu" }); note("missing", {}); }); });
on("late:back", e => { q(() => { const M = ctx.missing; if (!M || !M.on || !M.home) return; M.home("late:lulu:" + Math.max(0, (S.file.n | 0) - (e && e.paid ? 1 : 0)), "walked in"); M.calm(T.calm, 3); }); });
/** What Kalman and the meeting say about her while she is late → [[who, line]], by the way she went. */
export function talk(k) { if (!gone() || holy()) return []; const l = T.talk[k]; if (!l) return []; const w = T.talk.way[S.way || (S.file.ways[S.file.ways.length - 1]) || "swan"] || T.talk.way.swan; return l.map(([who, t]) => [who, t.replace("{w}", w[0]).replace("{o}", w[1])]); }
// ── weave ──
/** (for features/weave's EVERYBODY, which draws the pages) Who she is on KUKKER today → { name, sub, looks: [[who, what]] } | null = herself. */
export const page = () => (gone() ? { name: T.page.name, sub: T.page.sub, looks: T.page.looks.filter(x => !x[2] || x[2](S)).map(x => [x[0], x[1]]) } : null);
// ── names on doors ──
registry.addSource({ ownerOf(id) { if (!gone()) return null; const l = S.lots.find(x => x.id === "realestate:owned:" + id && x.got === "sold"); return l ? { name: l.to || T.door } : null; } });
// ── a face ──
/** Mr. Zweifel looks at a chin he doesn't know → the line, once a story; three things he had noticed are somebody else's now. */
export function newFace() { if (!live() || holy() || S.met.face || !q(() => ctx.drlulu && ctx.drlulu.myFace)) return ""; S.met.face = 1; noticed(-3, "face"); return T.face; }
