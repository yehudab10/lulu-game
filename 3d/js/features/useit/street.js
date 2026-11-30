// features/useit — the HIGHWAY'S STREET PROPS (features/streets' mailboxes, newspaper boxes, trash cans, phone booths) are
// for using, not only for smashing: walk up facing one on foot →
//   📮 POST A LETTER   she pops an envelope in the slot (a line to Ima, mostly)
//   📰 BUY A PAPER     1 coin in, the lid, she reads a headline out (a coin SINK — nothing pays)
//   🗑️ TOSS IT         a wrapper, into the can (a tidy line)
//   ☎️ CALL IMA        1 coin, the receiver at her ear, Ima's half of the call over her head
// The ✋ sits in front of the prop (the road side); only a standing one (not smashed). Lines through ctx.foot.say (the
// shared speech budget). Each kind's first use is an earn "first".
import * as THREE from "three";
import { ctx, emit, pick } from "../../core/ctx.js";
import { wallet } from "../../core/save.js";
import * as H from "../../hud.js";
import { addUse, facing, footF, useAt } from "./index.js";

const FRONT = 0.95;
const L = {
    mailbox: ["Dear Ima: I'm fine. Mostly. Love, Lulu.", "A thank-you note. To the tow truck guy. It's complicated.", "Bubby's birthday card. Only three weeks late."],
    paper: ["LOCAL WOMAN DRIVES INTO FRUIT STAND — AGAIN.", "MINIVAN SPOTTED DOING THE SPEED LIMIT. EXPERTS BAFFLED.", "KUGEL SHORTAGE: 'WE'RE OK,' SAYS NOBODY.", "PARKING SPOT FOUND IN MIDWOOD. FINDER REFUSES TO LEAVE.", "GEESE: 'THE LAKE IS OURS.' CITY: 'FAIR.'"],
    trash: ["Into the can. Look at me, a citizen.", "Tidy. Very tidy.", "If only Ima could see me now."],
    ima: ["📞 Ima: Did you eat? You didn't eat.", "📞 Ima: Why are you calling from a PAYPHONE? Are you kidnapped?", "📞 Ima: Fayge called. She's fine. YOU should call more.", "📞 Ima: Bring milk. And come home before dark."],
    broke: ["No coins. No news.", "One coin. I don't even have ONE coin."],
};
const NAMES = { mailbox: "📮 POST A LETTER", newsbox: "📰 BUY A PAPER · 1 💰", trashcan: "🗑️ TOSS A WRAPPER", phonebooth: "☎️ CALL IMA · 1 💰" };
const SHORT = { mailbox: "POST", newsbox: "PAPER", trashcan: "TOSS", phonebooth: "CALL" };

/** The nearest standing prop of `kind` she's facing, its ✋ in front of it. */
function nearest(kind) {
    if (!ctx.streets || !ctx.streets.near) return null;
    const P = ctx.foot.pos;
    let best = null, bd = 2.3;
    for (const p of ctx.streets.near(P.x, P.z, 3.5, [kind])) {
        const x = p.x + Math.sin(p.rot) * FRONT, z = p.z + Math.cos(p.rot) * FRONT, d = Math.hypot(x - P.x, z - P.z);
        if (d >= bd || !facing(p.x, p.z, 0.2)) continue;
        bd = d; best = { x, z, px: p.x, pz: p.z, rot: p.rot, kind, key: p.key };
    }
    return best;
}

let envGeo = null, envMat = null;
const use = useAt;
const say = (o, text) => { if (o && ctx.foot.say) ctx.foot.say(o, text, 2.6); };
// 🎞️ the prop itself reacts (ci/animate): a wobble + squash at the moment it's used
const jig = (c, opts) => { if (c && c.key && ctx.streets && ctx.streets.jiggle) ctx.streets.jiggle(c.key, opts); };

// 📮 a letter into the slot
addUse({ id: "mailbox", short: SHORT.mailbox, label: NAMES.mailbox, find: () => nearest("mailbox"), act(c) {
    envGeo = envGeo || new THREE.BoxGeometry(0.22, 0.02, 0.14); envMat = envMat || new THREE.MeshStandardMaterial({ color: "#FAFAFA" });
    const env = new THREE.Mesh(envGeo, envMat); env.visible = false; ctx.scene.add(env);
    use(c, { g: "reach", at: 0.3, dur: 1.5, kind: "post",
        beat(t, o) { const k = Math.min(1, Math.max(0, (t - 0.35) / 0.45)); env.visible = t > 0.35 && k < 1; if (k >= 1 && !c.jig) { c.jig = true; jig(c, { amount: 0.04 }); }
            env.position.set(o.position.x + (c.px - o.position.x) * k, 1.0 + 0.1 * k, o.position.z + (c.pz - o.position.z) * k); env.rotation.y = o.rotation.y; },
        end(o) { env.removeFromParent(); if (!o) return; say(o, pick(L.mailbox)); emit("useit:post", {}); if (ctx.earn && ctx.earn.first) ctx.earn.first("mailbox", "Your first letter posted"); } });
} });
// 📰 1 coin, a paper, a headline
addUse({ id: "paper", short: SHORT.newsbox, label: NAMES.newsbox, find: () => nearest("newsbox"), act(c) {
    const F = footF();
    if (!wallet.spend || !wallet.spend(1)) { say(F && F.lulu && F.lulu.obj, pick(L.broke)); return; }
    let shown = false;
    use(c, { g: "reach", at: 0.3, dur: 2.2, kind: "buy",
        beat(t) { if (t > 0.55 && !c.jig) { c.jig = true; jig(c, { amount: 0.05 }); } if (t > 1.0 && !shown) { shown = true; const P = footF(); if (P && P.lulu && P.lulu.act) P.lulu.act("show"); } },
        end(o) { if (!o) return; say(o, "📰 " + pick(L.paper)); emit("useit:paper", {}); emit("stat", { id: "useitPapers", n: 1 }); if (ctx.earn && ctx.earn.first) ctx.earn.first("paper", "Your first newspaper"); } });
} });
// 🗑️ a wrapper into the can
addUse({ id: "trash", short: SHORT.trashcan, label: NAMES.trashcan, find: () => nearest("trashcan"), act(c) {
    use(c, { g: "toss", at: 0.3, dur: 1.2, kind: "toss", beat(t) { if (t > 0.55 && !c.jig) { c.jig = true; jig(c, { amount: 0.09, pop: 0.07 }); } }, end(o) { if (!o) return; if (Math.random() < 0.6) say(o, pick(L.trash)); emit("useit:trash", {}); if (ctx.earn && ctx.earn.first) ctx.earn.first("trash", "Your first wrapper in the bin"); } });
} });
// ☎️ 1 coin, Ima
addUse({ id: "payphone", short: SHORT.phonebooth, label: NAMES.phonebooth, find: () => nearest("phonebooth"), act(c) {
    const F = footF();
    if (!wallet.spend || !wallet.spend(1)) { say(F && F.lulu && F.lulu.obj, pick(L.broke)); return; }
    let said = false;
    use(c, { g: "reach", at: 0.3, dur: 3.2, talk: true, kind: "ring",
        beat(t, o) { if (t > 0.45 && !c.jig) { c.jig = true; jig(c, { amount: 0.03, pop: 0.03 }); } if (t > 0.9 && !said) { said = true; say(o, pick(L.ima)); } },
        end(o) { if (!o) return; emit("useit:call", {}); if (ctx.earn && ctx.earn.first) ctx.earn.first("payphone", "Your first call from a payphone"); } });
} });
// 🍎 1 coin at the fruit stand, an apple, a crunch (a sink; it heals nothing)
const LAPPLE = ["Crunch. Now THAT's an apple.", "Organic. Probably.", "An apple a day keeps Ima's lectures away. Not really.", "Fresh! …ish."];
let appleGeo = null, appleMat = null;
addUse({ id: "apple", short: "APPLE", label: "🍎 BUY AN APPLE · 1 💰", find: () => nearest("fruitstand"), act(c) {
    const F = footF();
    if (!wallet.spend || !wallet.spend(1)) { say(F && F.lulu && F.lulu.obj, pick(L.broke)); return; }
    appleGeo = appleGeo || new THREE.SphereGeometry(0.06, 10, 8); appleMat = appleMat || new THREE.MeshStandardMaterial({ color: "#D32F2F", roughness: 0.5 });
    const apple = new THREE.Mesh(appleGeo, appleMat); apple.visible = false; ctx.scene.add(apple);
    let ate = false;
    use(c, { g: "reach", at: 0.25, dur: 2.6, kind: "buy",
        beat(t, o) {
            const P = footF() && footF().lulu;
            if (!ate && t > 0.9 && P && P.act) { ate = true; P.act("eat"); }
            // (in her hand: out in front, then up at her mouth while she eats)
            const up = t > 0.9 ? 1.45 : 1.1, fw = t > 0.9 ? 0.18 : 0.35;
            apple.visible = t > 0.55 && t < 2.3;
            apple.position.set(o.position.x + Math.sin(o.rotation.y) * fw, up, o.position.z + Math.cos(o.rotation.y) * fw);
            apple.scale.setScalar(t > 1.6 ? Math.max(0.3, 1 - (t - 1.6)) : 1);
        },
        end(o) { apple.removeFromParent(); if (!o) return; say(o, pick(LAPPLE)); emit("useit:apple", {}); if (ctx.earn && ctx.earn.first) ctx.earn.first("apple", "Your first apple from a fruit stand"); } });
} });
export const streetDebug = { nearest, NAMES };
