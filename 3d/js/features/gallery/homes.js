// features/gallery/homes.js — 🏠 THE PLACES SHE HAS TODAY, through the same contract any other feature uses (own.js › addPlace): her houses in both towns, the four
// residences on Gelt Street, her shops, the corner office when the big chair is hers. (Ima's house: no. It's temporary, and Ima has opinions.)
import { ctx, on } from "../../core/ctx.js";
import { CUR as HOUSE } from "../realestate/house.js";
import { RES, ORDER } from "../highlife/residences.js";
import { PX } from "../highlife/penthouse.js";
import { ROOM as SHOP } from "../playershops/room.js";
import { CUR as OFFICE, ROOM_ID as OFFICE_ROOM } from "../corporate/room.js";
import { addPlace, sweep } from "./own.js";
import { again } from "./hang.js";

const rented = id => { try { const S = ctx.realestate.debug && ctx.realestate.debug.S; const r = S && S.rent && S.rent[id]; return !!(r && r.tenant != null); } catch (e) { return false; } };
addPlace({ id: "house", room: "realestateHouse",
    key: () => (HOUSE.mode === "owner" && HOUSE.rec ? "house:" + HOUSE.rec.id : null),
    edit: () => !rented(HOUSE.rec.id),          // (a tenant lives there: her art stays on the wall, but it's their wall for now)
    list: () => (ctx.realestate ? ctx.realestate.owned().map(h => ({ key: "house:" + h.id, name: h.address || "my house", rented: rented(h.id) })) : []) });
const resRoom = id => (ctx.wallst && ctx.wallst.room ? ctx.wallst.room(RES[id].room) : null);
addPlace({ id: "res", room: () => ORDER.map(resRoom).filter(Boolean),
    key: rt => { if (PX.guest || !ctx.highlife || !ctx.highlife.on) return null; const id = ORDER.find(k => resRoom(k) === rt.def.id), P = ctx.highlife.penthouse; return id && P && P.kept(id) ? "res:" + id : null; },
    list: () => (ctx.highlife && ctx.highlife.penthouse ? ORDER.filter(k => ctx.highlife.penthouse.kept(k)).map(k => ({ key: "res:" + k, name: RES[k].name })) : []) });
addPlace({ id: "shop", room: "playershop",
    key: () => (SHOP.cur && SHOP.cur.mode === "owner" ? "shop:" + SHOP.cur.id : null),
    list: () => (ctx.playershops ? ctx.playershops.mine().map(s => ({ key: "shop:" + s.id, name: s.name || "my shop" })) : []) });
const boss = () => { const j = ctx.corp && ctx.corp.job && ctx.corp.job(); return j && j.rung >= 5 ? j.co : null; };
addPlace({ id: "office", room: OFFICE_ROOM, key: () => (boss() && OFFICE.co === boss() ? "office:" + boss() : null), list: () => (boss() ? [{ key: "office:" + boss(), name: "my office" }] : []) });
on("realestate:owner", () => { setTimeout(() => { try { sweep(); again(); } catch (e) { console.error("[gallery] sweep", e); } }, 0); });
for (const ev of ["highlife:penthouse", "corp:promote"]) on(ev, () => { setTimeout(() => { try { sweep(); again(); } catch (e) { console.error("[gallery] sweep", e); } }, 0); });
on("run:start", () => { setTimeout(() => { try { sweep(); } catch (e) { console.error("[gallery] sweep", e); } }, 0); });
