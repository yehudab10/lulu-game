// features/pets/phone.js — 🐾 the ONE row in the 📱 (💬 Messages): who is with her, how each pet feels — and the few things
// to do from anywhere: its NAME (a field: type one, or 🎲 for the next on the list — namefield.js), who comes along, feed
// from the bag, what it wears. No new HUD, no pop-up. Each pet's picture is the
// real animal, drawn once by the kit into a small image (portrait(): one off-screen render per look + outfit, cached).
import * as THREE from "three";
import { ctx, on, css } from "../../core/ctx.js";
import { icon } from "../../core/icons.js";
import { ui } from "../../core/uisfx.js";
import { makeAnimal } from "./rig.js";
import { TUNE, ITEMS, SPECIES, MOODS } from "./data.js";
import { live, S, wearDefs } from "./index.js";
import * as R from "./rules.js";
import { nameFieldHtml, bindNameField } from "./namefield.js";

const SHOTS = new Map();
let RT = null, SC = null, CAM = null;
/** A pet's portrait (a data: URL, 128 px): the kit's animal on a soft backdrop. "" if the picture can't be made here. */
export function portrait(p) {
    const key = R.toWire(p);
    if (SHOTS.has(key)) return SHOTS.get(key);
    let url = "";
    try {
        const r = ctx.renderer, N = 128;
        if (!RT) {
            RT = new THREE.WebGLRenderTarget(N, N, { samples: 4 }); RT.texture.colorSpace = THREE.SRGBColorSpace; SC = new THREE.Scene();
            SC.add(new THREE.HemisphereLight(0xffffff, 0xb9a48a, 1.5)); const sun = new THREE.DirectionalLight(0xfff2dd, 1.9); sun.position.set(2, 4, 3); SC.add(sun);
            CAM = new THREE.PerspectiveCamera(26, 1, 0.01, 50);
        }
        const a = makeAnimal(p.sp, { look: p.look, wear: wearDefs(p.wear), tier: "high", shadow: false, clip: p.sp === "goldfish" ? "swim" : "idle" });
        a.L.blinkT = 99; a.mood(0.5); a.update(0.4);
        a.mesh.geometry.computeBoundingBox();
        const bb = a.mesh.geometry.boundingBox, h = bb.max.y * a.scale, y0 = bb.min.y * a.scale, l = (bb.max.z - bb.min.z) * a.scale, size = Math.max(h - y0, l * 0.8), d = size * 2.5 + 0.05, cy = (h + y0) / 2 + size * 0.04;
        a.group.rotation.y = 0.6; SC.add(a.group);
        CAM.position.set(d * 0.25, cy + d * 0.18, d); CAM.lookAt(0, cy, 0);
        const prevT = r.getRenderTarget(), prevC = new THREE.Color(); r.getClearColor(prevC); const prevA = r.getClearAlpha();
        r.setRenderTarget(RT); r.setClearColor(0x000000, 0); r.clear(); r.render(SC, CAM);
        const px = new Uint8Array(N * N * 4); r.readRenderTargetPixels(RT, 0, 0, N, N, px);
        r.setRenderTarget(prevT); r.setClearColor(prevC, prevA);
        a.dispose();
        const cv = document.createElement("canvas"); cv.width = cv.height = N;
        const g = cv.getContext("2d"), im = g.createImageData(N, N);
        for (let y = 0; y < N; y++) im.data.set(px.subarray((N - 1 - y) * N * 4, (N - y) * N * 4), y * N * 4);
        g.putImageData(im, 0, 0);
        url = cv.toDataURL("image/png");
    } catch (e) { url = ""; }
    if (SHOTS.size > 24) SHOTS.clear();
    SHOTS.set(key, url);
    return url;
}

css("pets", `
.pets-pic { flex: none; width: 54px; height: 54px; border-radius: 16px; background: linear-gradient(160deg, #FFE9C7, #FFD2DE); display: flex; align-items: center; justify-content: center; overflow: hidden; }
.pets-pic img { width: 100%; height: 100%; display: block; }
.pets-pic.big { width: 96px; height: 96px; border-radius: 24px; }
.pets-mood { display: block; width: 100%; max-width: 120px; height: 7px; border-radius: 4px; background: rgba(43, 27, 46, .12); overflow: hidden; margin-top: 4px; }
.pets-mood i { display: block; height: 100%; border-radius: 4px; background: linear-gradient(90deg, #FF8A65, #FFCA28 45%, #66BB6A); transition: width .5s ease; }
.pets-mood.sulk i { background: #90A4AE; }
.pets-hero { display: flex; align-items: center; gap: 12px; padding: 10px; border-radius: 18px; background: #fff; flex: none; }
.pets-hero b { font-size: 18px; display: block; } .pets-hero small { font-size: 12.5px; opacity: .7; font-weight: 600; }
.pets-acts { display: flex; flex-wrap: wrap; gap: 6px; flex: none; }
.pets-acts .btn { flex: 1 1 44%; min-height: 44px; font-size: 14px; border-radius: 14px; gap: 6px; }
.pets-acts .btn.pets-main { background: #E91E63; color: #fff; }
.pets-acts .btn.pets-main.on { background: #fff; color: #C2185B; box-shadow: inset 0 0 0 2px #E91E63; }
.pets-acts .btn.pets-quiet { background: rgba(43, 27, 46, .07); color: inherit; box-shadow: none; }
.lphone .btn.lp-row.pets-wear { min-height: 44px; }
.pets-sw { width: 22px !important; height: 22px !important; }
.pets-sw { width: 14px; height: 14px; border-radius: 50%; border: 2px solid rgba(43, 27, 46, .25); flex: none; }
.pets-tag { font-size: 11px; font-weight: 700; padding: 2px 8px; border-radius: 999px; background: #E91E63; color: #fff; }
@media (max-height: 520px) { .pets-pic.big { width: 60px; height: 60px; border-radius: 16px; } .pets-hero { padding: 6px 10px; } .pets-hero b { font-size: 16px; } .pets-acts .btn { min-height: 36px; font-size: 13px; } }
.pets-tag.away { background: rgba(43, 27, 46, .12); color: inherit; }
`);

let open = "";            // the pet whose card is open
const feelWord = p => (MOODS[p.sp] || {})[R.feeling(p)] || R.feeling(p);
const pic = (p, big) => { const u = portrait(p); return `<span class="pets-pic${big ? " big" : ""}">${u ? `<img alt="" src="${u}">` : icon("paw", { size: big ? 48 : 30 })}</span>`; };
const mood = p => `<span class="pets-mood ${R.feeling(p)}"><i style="width:${Math.round(p.mood)}%"></i></span>`;
function html() {
    if (!S.list.length) return `<div class="lp-empty">${icon("paw", { size: 44 })}<br>No pets yet.<br><small>The pet store has someone waiting.</small></div>`;
    const p = S.list.find(q => q.id === open);
    if (p) {
        const sp = SPECIES[p.sp], along = S.active === p.id, food = R.foodFor(S, p), wears = S.own.filter(id => ITEMS[id].kind === "wear" && ITEMS[id].for.includes(p.sp));
        const tr = ctx.pets.tricks(p.id).filter(t => t.knows).map(t => t.name);
        return `<div class="pets-hero">${pic(p, true)}<span class="lp-tx"><b>${R.petName(p)}</b><small>${sp.name} · ${feelWord(p)}${tr.length ? " · knows " + tr.join(", ").toLowerCase() : ""}</small>${mood(p)}</span></div>
${nameFieldHtml({ value: R.petName(p), save: true })}
<div class="pets-acts">
${sp.comes !== "home" ? `<button class="btn pets-main ${along ? "on" : ""}" data-a="along">${along ? "With you" : "Bring along"}</button>` : `<button class="btn pets-quiet" disabled>Stays home</button>`}
<button class="btn pets-quiet" data-a="feed" ${food && p.mood < TUNE.moodMax ? "" : "disabled"}>${food ? `Feed (${S.bag[food]} left)` : "No food"}</button>
</div>
${wears.map(id => `<button class="btn lp-row pets-wear" data-w="${id}"><span class="pets-sw" style="background:${ITEMS[id].col}"></span><span class="lp-tx"><b>${ITEMS[id].name}</b></span><span class="lp-meta"><span class="pets-tag ${p.wear[ITEMS[id].slot] === id ? "" : "away"}">${p.wear[ITEMS[id].slot] === id ? "on" : "off"}</span></span></button>`).join("")}
<button class="btn lp-row lp-mini" data-a="back">All pets</button>`;
    }
    return S.list.map(q => `<button class="btn lp-row" data-p="${q.id}">${pic(q)}<span class="lp-tx"><b>${R.petName(q)}</b><small>${SPECIES[q.sp].name} · ${feelWord(q)}</small>${mood(q)}</span><span class="lp-meta"><span class="pets-tag ${S.active === q.id ? "" : "away"}">${S.active === q.id ? "with you" : "at home"}</span></span></button>`).join("")
        + `<p class="lp-fine">${Object.keys(S.bag).length ? "Food: " + Object.entries(S.bag).map(([id, n]) => `${ITEMS[id].name} ×${n}`).join(" · ") : "No pet food in the bag."}</p>`;
}
const pin = () => {
    try {
        if (!ctx.phone || !ctx.phone.addPin) return;
        ctx.phone.addPin({
            id: "pets", order: 54, head: "Pets", headIcon: "🐾",
            visible: () => live() && S.list.length > 0,
            row() { const a = S.list.find(p => p.id === S.active), s = S.list.filter(p => R.feeling(p) === "sulk"); return { icon: "🐾", color: "#8D6E63", title: "Pets", sub: a ? `${R.petName(a)} is with you · ${feelWord(a)}` : `${S.list.length} at home`, badge: s.length || undefined }; },
            open() { open = ""; ctx.pets.rollDay(); },
            render(el, api) {
                el.innerHTML = `<div class="lp-chat">${html()}</div>`;
                const re = () => api && api.refresh && api.refresh();
                el.querySelectorAll("[data-p]").forEach(b => b.addEventListener("click", () => { open = b.dataset.p; ui("pick"); re(); }));
                el.querySelectorAll("[data-a]").forEach(b => b.addEventListener("click", () => {
                    const a = b.dataset.a;
                    if (a === "back") { open = ""; ui("back"); }
                    else if (a === "along") { ctx.pets.setActive(S.active === open ? "" : open); ui("pick"); }
                    else if (a === "feed") { const r = ctx.pets.feed(open); ui(r.ok ? "reward" : "nope"); }
                    re();
                }));
                // its name: type one or 🎲; Save renames (a typed one at most once a real day; the server decides what others see)
                const pn = S.list.find(q => q.id === open), ok = el.querySelector("#petsNmOk"), why = el.querySelector("#petsNmWhy");
                if (pn && ok) {
                    const waits = () => (pn.cn && !pn.cnOk ? `Other players see ${R.listName(pn)} until it's been checked.` : "");
                    const f = bindNameField(el, { sp: pn.sp, start: pn.name | 0, used: () => new Set(S.list.filter(q => q.sp === pn.sp && q.id !== pn.id).map(q => q.name | 0)),
                        onChange: st => { ok.disabled = !!st.why || st.text === R.petName(pn); if (!st.why && st.text === R.petName(pn)) { why.textContent = waits(); why.classList.add("soft"); } },
                        onEnter: () => { if (!ok.disabled) ok.click(); } });
                    ok.addEventListener("click", () => {
                        const st = f.state(); if (st.why) return;
                        const r = ctx.pets.rename(pn.id, st.list >= 0 ? st.list : st.text);
                        if (!r.ok) { ui("nope"); why.textContent = r.line; why.classList.remove("soft"); return; }
                        ui("reward"); re();
                    });
                }
                el.querySelectorAll("[data-w]").forEach(b => b.addEventListener("click", () => { const it = ITEMS[b.dataset.w], p = S.list.find(q => q.id === open); if (!p) return; ctx.pets.wear(open, p.wear[it.slot] === it.id ? "" : it.id, it.slot); ui("pick"); re(); }));
            },
        });
    } catch (e) { console.warn("[pets] phone", e); }
};
if (ctx.phone && ctx.phone.addPin) pin(); else on("boot", pin);       // (this module loads after boot)
ctx.pets.portrait = id => { const p = S.list.find(q => q.id === id); return p ? portrait(p) : ""; };
