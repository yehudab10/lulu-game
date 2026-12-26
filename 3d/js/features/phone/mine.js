// features/phone — 🔑 MY STUFF (ci/phone, roadmap 81): what she OWNS or RUNS and manages from afar — her wallet, shares, her
// route, her listing, pets, licence, papers, the arcade card, 🏠 her house's things… One job: look after her things.
// They used to be a shelf of 24 tiles under the texts in 💬 Messages. Rows come through the one door (door.js: kind
// "owned" / "tool"); what needs her (a badge) comes first, tools last, and the phone folds a long list itself (ui.js › FOLD).
import { ctx, on } from "../../core/ctx.js";
import { addApp, esc, PH, refresh } from "./ui.js";
import { pinsOf, pinById, pinOn, tileAv } from "./inbox.js";
import { FIRST } from "./door.js";

const V = { pin: null, house: false };
on("phone:close", () => { V.pin = null; V.house = false; });

/** 🏠 My house (features/decor): what she has bought + how close each set is — null with nothing bought. */
function houseNote() {
    const D = ctx.decor;
    if (!D || !D.summary) return null;
    const s = D.summary();
    if (!s.bought.length) return null;
    const own = !!(ctx.realestate && ctx.realestate.count && ctx.realestate.count() > 0);
    return { s, own, near: s.sets.filter(x => !x.done && x.have > 0 && x.need - x.have <= 1) };
}
const rows = () => {
    const own = pinsOf("owned"), tools = pinsOf("tool");
    const rank = ([p, r]) => { const i = FIRST.indexOf(p.id); return i >= 0 ? i : r.badge ? 50 : 100; };
    own.sort((a, b) => rank(a) - rank(b));
    return own.filter(([, r]) => !r.none).concat(tools);
};
/** What she could have and hasn't (row().none): below what is hers, never among it. */
const notYet = () => pinsOf("owned").filter(([, r]) => r.none);
/** Ids of the rows showing in My stuff now (tests). */
export const mineIds = () => rows().map(([p]) => p.id).concat(houseNote() ? ["house"] : [], notYet().map(([p]) => p.id));

// (openPhone("messages", { pin: <a thing she owns> }) — the old way in — opens it here)
// (a person — 🤝 Who knows you — opens as their contact in 📞 Contacts)
PH.route = (app, pin) => {
    const p = pinById(pin);
    if (app !== "messages" || !p) return null;
    if (p.kind === "owned" || p.kind === "tool") return { app: "mine" };
    if (p.kind === "person" && ctx.community && ctx.community.addContact) return { app: "community", arg: { org: "ct:pin_" + p.id } };
    return null;
};

addApp({
    id: "mine", icon: "🔑", name: "My stuff", order: 21, color: "#5C6BC0", color2: "#283593",
    visible: () => rows().length > 0 || notYet().length > 0 || !!houseNote(),
    badge: () => rows().filter(([, r]) => r.badge).length || null,
    render(el, api, arg) {
        if (arg && arg.pin) { V.pin = arg.pin; V.house = false; PH.arg = null; }
        if (arg && arg.house) { V.house = true; V.pin = null; PH.arg = null; }
        const pv = V.pin && pinById(V.pin);
        if (V.pin && !(pv && pinOn(pv))) V.pin = null;
        const hd = el.closest && el.closest(".lp-appv") && el.closest(".lp-appv").querySelector(".lp-head");
        if (hd) hd.innerHTML = V.pin && pv.head ? `<span class="lp-hic">${pv.headIcon || "🔑"}</span><b>${esc(pv.head)}</b>` : `<span class="lp-hic">🔑</span><b>My stuff</b>`;
        if (V.pin) {
            try { pv.render(el, api); } catch (e) { console.error(`[phone] pin ${pv.id}.render`, e); el.innerHTML = `<p class="lp-empty">😵 This crashed.</p>`; }
            return;
        }
        const hn = houseNote();
        if (V.house && hn) {
            const { s } = hn;
            el.innerHTML = `<div class="lp-chat-h"><span class="lp-av" style="--c:#8E24AA">🏠</span><b>Things for my house (${s.bought.length})</b></div>
                <div class="lp-chat">${s.sets.map(x => `<div class="lp-bub" style="--c:${x.done ? "#43A047" : "#8E24AA"}">${x.icon} <b>${esc(x.name)}</b> ${x.done ? "✅ complete" : x.have + "/" + x.need}${!x.done && x.missing.length && x.need - x.have <= 1 ? `<small>nearly! just ${esc(x.missing.join(", "))}</small>` : ""}</div>`).join("")}
                <div class="lp-bub" style="--c:#8E24AA">${s.bought.map(b => `${b.icon} ${esc(b.name)}`).join(" · ")}</div>
                ${hn.own ? "" : `<div class="lp-bub" style="--c:#8E24AA">📦 Packed in boxes in your room at Ima's — they go up in your first home of your own.</div>`}</div>`;
            return;
        }
        V.house = false;
        const house = hn ? `<button class="btn lp-row lp-thr lp-own" id="lpHouse">${tileAv("🏠", "#8E24AA")}
            <span class="lp-tx"><b>Things for my house</b><small class="lp-one">${hn.s.bought.length} ${+hn.s.bought.length === 1 ? "thing" : "things"} · ${hn.near.length ? "So close: " + esc(hn.near[0].icon + " " + hn.near[0].name) + " (" + hn.near[0].have + "/" + hn.near[0].need + ")" : hn.s.sets.filter(x => x.done).length + "/" + hn.s.sets.length + " sets complete"}</small></span></button>` : "";
        const line = ([p, r]) => `<button class="btn lp-row lp-thr lp-own${r.badge ? " new" : ""}" data-pin="${esc(p.id)}">
            ${tileAv(r.icon, r.color || "#78909C")}<span class="lp-tx"><b>${esc(String(r.title || p.id))}</b><small class="lp-one">${esc(r.sub || "")}</small></span>${r.badge ? `<span class="lp-meta"><i class="lp-badge">${esc(r.badge)}</i></span>` : ""}</button>`;
        const hers = rows(), list = hers.map(line), more = notYet();
        if (house) list.splice(hers.filter(([p, r]) => FIRST.includes(p.id) || r.badge).length, 0, house);
        el.innerHTML = list.length || more.length ? `<div class="lp-mine">${list.join("")}</div>${more.length ? `<div class="lp-sec">Not yours yet</div><div class="lp-mine lp-notyet">${more.map(line).join("")}</div>` : ""}` : `<p class="lp-empty">Nothing yet.<br><small>What you buy and run shows up here.</small></p>`;
        const h = el.querySelector("#lpHouse"); if (h) h.addEventListener("click", () => { V.house = true; api.refresh({ top: true }); });
        el.querySelectorAll("[data-pin]").forEach(b => b.addEventListener("click", () => {
            const p = pinById(b.dataset.pin);
            if (p && p.open) { try { p.open(); } catch (e) { console.error(`[phone] pin ${p.id}.open`, e); } }
            V.pin = b.dataset.pin; api.refresh({ top: true });
        }));
    },
    back() { if (V.pin || V.house) { V.pin = null; V.house = false; refresh(); return true; } return false; },
});
