// features/estate/items.js — what each thing she'd leave is called, and what it's worth (at what she paid, like ctx.bank.worth: no market invented).
import { ctx } from "../../core/ctx.js";
import { save3d } from "../../core/save.js";
import { SKINS } from "../../car.js";
import { SKIN_SHOP } from "../garage/data.js";
import { MACHINES } from "../route/data.js";
import { MAP } from "./map.js";
import { subOf } from "./rules.js";
import { JET } from "../power/data.js";

const f = k => save3d.f[k] || {}, thing = k => { const x = ctx.bank && ctx.bank.things ? ctx.bank.things().find(t => t.id === k) : null; return x ? x.paid : 0; };
const row = t => { const v = f(t.key)[t.field]; return Array.isArray(v) ? v.find(x => subOf(MAP[t.key].estate[t.field], x) === t.sub) : v && v[t.sub]; };
const cap = s => String(s || "").replace(/^./, c => c.toUpperCase());
const KINDS = {
    "2d": { name: t => (SKINS[t.sub] && SKINS[t.sub].name) || t.sub, worth: t => (SKIN_SHOP[t.sub] ? SKIN_SHOP[t.sub].price : 0) },
    bank: { name: () => "The money in the bank", worth: () => f("bank").acct.bal },
    realestate: { name: t => row(t).address || "A home", worth: t => row(t).price || row(t).paid },
    yacht: { name: () => f("yacht").name || "The ship", worth: () => f("yacht").paid }, chopper: { name: () => (f("chopper").gilt ? "The golden helicopter" : "The helicopter"), worth: () => thing("chopper") },
    power: { name: () => "The jet", worth: () => JET.buy },
    jewels: { name: t => ctx.jewels.piece(t.sub).name, worth: t => (row(t).hot ? 0 : ctx.jewels.piece(t.sub).price) },
    gallery: { name: t => row(t).title || cap(row(t).id), worth: t => (row(t).fake || row(t).hot ? 0 : row(t).paid) },
    stocks: { name: t => `${row(t).n} shares of ${t.sub}`, worth: t => row(t).cost }, playershops: { name: t => row(t).name || "Her shop", worth: t => row(t).price || row(t).paid || 0 },
    bigshot: { name: t => cap(t.sub), worth: t => row(t).paid }, route: { name: t => (t.field === "loose" ? "A machine in the garage" : "A vending machine"), worth: t => (MACHINES[row(t).kind] || { price: 0 }).price },
    wrecks: { name: t => row(t).address || "A house, mostly", worth: t => (row(t).ask || 0) + (row(t).spent || 0) }, evil: { name: t => `"${cap(t.sub)}"`, worth: t => row(t).till || 0 },
    ipo: { name: () => "Her company's shares", worth: () => 0 }, works: { name: () => "What she built on the lot", worth: t => row(t).paid || 0 }, bigidea: { name: t => row(t).name || "An idea", worth: () => 0 },
    campus: { name: () => "The start-up", worth: () => 0 }, highlife: { name: () => "A stake in the fund", worth: t => row(t).n },
};
export const nameOf = t => KINDS[t.key].name(t), worthOf = t => KINDS[t.key].worth(t) || 0;
