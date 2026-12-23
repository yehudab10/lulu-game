// features/connect/standing.js — 🫱 THE PEOPLE WHO DEPEND ON HER, as data (ci/polish-connect). Owning ten houses was ten rows in
// a phone: she never met a tenant. Now somebody she says hi to IS one: a tenant, a customer, an employee, a shareholder, the
// boy who lost a dollar in her machine. (Not news: it stays true as long as she owns it. What just HAPPENED is tales.js.)
//   { id, has(c) → truthy while it's so (an object's fields fill the line's {holes}), say: { any | kind: [lines] } }
// One of these at most every TUNE.standGap in talk.js, a different one each time. Words only: nobody pays, nobody bills.
// `c` = connect's C + been. A getter that throws = not so. ≤ 130 characters a line.
import { ctx } from "../../core/ctx.js";
import { save3d } from "../../core/save.js";

const f = id => (save3d.f && save3d.f[id]) || {};
const homes = () => (ctx.realestate ? ctx.realestate.owned().filter(h => !h.lost) : []);
const tenants = () => { const mine = new Set(homes().map(h => h.id)); return Object.entries(f("realestate").rent || {}).filter(([id, r]) => mine.has(id) && r && r.tenant != null); };
const shops = () => (ctx.playershops && ctx.playershops.mine ? ctx.playershops.mine() : []);

export const STANDING = [
    { id: "landlady", has: () => tenants().length, say: { any: [
        "You're my LANDLADY! The faucet drips. I'm not complaining. It drips in rhythm. We've started to dance.",
        "I rent from you! It's a lovely house. The closet door opens by itself at night. We named him.",
        "My landlady, in person! The rent's in the mail. The mail is slow. The mail is me. I'll walk faster."],
        food: ["One of your tenants was in. Tipped very well. He says it's what he saves on complaining."], ima: ["Your tenant called ME about the hot water. I told him to wear a sweater. Call him."] } },
    { id: "manyHouses", has: () => homes().length >= 3 && { n: homes().length }, say: { any: [
        "They say you own {n} houses. I have one, and it owns me."], money: ["{n} houses. You know you can only sleep in one? I tried to explain that to my brother."],
        hall: ["{n} houses. You get your own drawer now. It sticks."] } },
    { id: "storeOwner", has: () => { const L = shops(); return L.length && { name: L[0].name || "your store" }; }, say: { any: [
        "I shop at {name}! I put something back on the wrong shelf last week. I think about it at night.",
        "I was in {name} on Tuesday. Your prices are fair. I told you to your face, so now you can't raise them."],
        food: ["{name} is doing well, I hear. My customers go there after. I count them."], ima: ["I was in {name}. I moved the nice things to the front. Don't move them back."] } },
    { id: "machines", has: () => ctx.route && ctx.route.on && ctx.route.S.machines.length, say: { any: [
        "Your snack machine gave me TWO bags. I've been waiting for you. Here. Take one back. I ate it.",
        "I kicked your machine. I'm sorry. It kicked first."] } },
    { id: "theBoss", has: () => { const j = ctx.corp && ctx.corp.job && ctx.corp.job(); return j && j.rung >= 4; }, say: { any: [
        "I work for you! Third floor! …It's my day off. It IS. You can check. Please don't check.",
        "My daughter works in your office. She says you say good morning. Her last boss said 'mm.'"] } },
    { id: "shares", has: () => { const l = ctx.ipo && ctx.ipo.on && ctx.ipo.listing(); return l && { t: l.t || "your stock" }; }, say: { any: [
        "I own ONE share of your company. So, as an owner: stand up straight. It's good for the price.",
        "I bought {t} with my bar mitzvah money. I'm fifty-one. No pressure."], bar: ["Half this room owns a share of you. When you cough, they check their phones."] } },
    { id: "star", has: () => ctx.broadway && ctx.broadway.on && ctx.broadway.fame() >= 25, say: { any: [
        "Can you sign this? It's a parking ticket. It's all I have. Sign it, maybe they'll cancel it."], shop: ["We have your picture up. By the mirror, so people try harder."] } },
    { id: "pet", has: () => { const p = ctx.pets && ctx.pets.live() && ctx.pets.mine().find(x => x && x.name); return p && { name: p.name }; }, say: { any: [
        "How's {name}? I ask about {name} before I ask about you. Don't be hurt."] } },
    { id: "owes", has: () => Object.keys((f("bank").book || {}).loans || {}).length, say: { money: [
        "Your loan says hello. I talk to them. It gets quiet here."], ima: ["You owe the bank? Everybody owes the bank. Owe them on TIME."] } },
];

/** What a person of `kind` who depends on her says. told: { id: { at, n } } · o { kind, c, now, gap (ms) } → { id, text } | null */
export function pickStanding(o) {
    const L = [];
    STANDING.forEach((s, i) => {
        let v = null;
        try { v = s.has(o.c); } catch (e) { v = null; }
        const pool = v && (s.say[o.kind] || s.say.any), t = o.told[s.id];
        if (!pool || (t && o.now - t.at < o.gap)) return;
        const n = t ? t.n : 0, h = typeof v === "object" ? v : {};
        L.push({ id: s.id, n, i, at: t ? t.at : 0, text: pool[n % pool.length].replace(/\{(\w+)\}/g, (m, k) => (h[k] != null ? String(h[k]) : "")) });
    });
    L.sort((a, b) => a.at - b.at || a.i - b.i);
    return L[0] || null;
}
