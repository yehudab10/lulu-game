// features/bigidea/fronts.js — 🏪 THE SHOP SHE PAID FOR IS A SHOP (roadmap 88, step 2): a grocery she funds on Avenue J, a store
// for single gloves she opens on Avenue M. It takes one of the town's own dead fronts on that street (closed for good, or for lease, or coming soon since forever) (storefronts › claim), puts
// its name over the door, and she can walk in: the storefronts' one room, dressed as it, with somebody behind the counter and one
// thing to do. Gone when the idea is (the front is for lease again). Nothing here earns: her till is engine.js'.
import * as THREE from "three";
import { ctx, on, hook } from "../../core/ctx.js";
import { PL, streetCoords, toLocal } from "../town/plan.js";
import { walkInto } from "../storefronts/index.js";
import * as I from "./ideas.js";
import * as E from "./engine.js";
import { STREET } from "./notice.js";
import { tillOf } from "./ideas.js";

const MAN = "npcMan", WOMAN = "npcWoman", P = (key, name, Top, Bottom) => ({ key, name, colors: { Top, Bottom } });
/** Behind the door: who's there, what they say, the one thing to do. hers = they talk to the person who's paying. */
export const ROOMS = {
    grocery: { emoji: "🛒", who: P(WOMAN, "Mrs. Teitz", "#2E7D32", "#263238"), pal: ["#F1F8E9", "#8D6E63", "#2E7D32"], sign: ["THE CHEAP GROCERY", "yes, that one"],
        hi: ["You're the one who's paying? Then have a grape. ONE. I count them at night.", "Everything's cheaper than across the street. Across the street came in to check. Twice.", "We have onions, we have big onions, and we have a man who only wants to talk about onions."],
        act: { label: "🍇 Try a grape", lines: ["It's a good grape. Mrs. Teitz writes something in a book.", "Another one. She turns the page.", "She takes the bowl away. She puts it back when Lulu's gone. She counts it."] } },
    pickleshop: { emoji: "🥒", who: P(MAN, "Baruch", "#558B2F", "#3E2723"), pal: ["#F1F8E9", "#8D5A2B", "#558B2F"], sign: ["LULU'S PICKLES", "loud ones"],
        hi: ["Half sour, full sour, and one that isn't speaking to anybody.", "I shake every barrel in the morning. I say good morning. Then I shake it.", "You own this? You smell like you don't own this. Stand closer to the barrel."],
        act: { label: "🥒 Ask for the sour one", lines: ["Her left eye closes by itself. Baruch nods. \"That's a Tuesday pickle.\"", "She can hear her own teeth. It's not bad. It's not NOT bad.", "\"Now you can't taste anything till Thursday,\" says Baruch. He sounds proud."] } },
    bakery: { emoji: "🥐", who: P(WOMAN, "Shaindy", "#FFF8E1", "#6D4C41"), pal: ["#FFF3E0", "#A1887F", "#D84315"], sign: ["THE ALL-NIGHT BAKERY", "go to bed"],
        hi: ["It's open all night. Do you know who comes at four in the morning? People with REASONS.", "The rugelach come out at two. The people come out at one fifty.", "I haven't seen the sun since we opened. How is it?"],
        act: { label: "🍩 Take the last one", lines: ["It was the last one. A man behind her sighs. He's been here since three.", "Another last one! Shaindy has a whole drawer of last ones.", "It's warm. Lulu closes her eyes. When she opens them there's a line behind her."] } },
    laundromat: { emoji: "🧦", who: P(MAN, "Mr. Ausch", "#4FC3F7", "#37474F"), pal: ["#E1F5FE", "#B0BEC5", "#0288D1"], sign: ["THE LAUNDROMAT", "one sock at a time"],
        hi: ["Machine six eats socks. Machine four returns them. They don't talk to each other.", "You put in two, you take out one. That's not the machine. That's LIFE.", "Everybody on the third floor says thank you. They have their bathtub back."],
        act: { label: "🧦 Look in the lost socks", lines: ["Two hundred socks and not one pair. She holds up a green one. It looks familiar.", "She finds one of her own. From when she was nine.", "A sock with a name tag: PROPERTY OF LIPA. She puts it back slowly."] } },
    hathospital: { emoji: "🎩", who: P(MAN, "Dr. Borsal", "#FFFFFF", "#212121"), pal: ["#FAFAFA", "#90A4AE", "#263238"], sign: ["THE HOSPITAL FOR HATS", "no visiting after five"],
        hi: ["Shh. There's a fedora in the back. He was sat on. By family.", "We take everything. Rain, wind, uncles.", "This one came in flat. FLAT. Look at him now. He's asking for soup."],
        act: { label: "🎩 Visit a patient", lines: ["A black hat on a tiny pillow. She pats it. It feels better. She feels better.", "\"He's not allowed feathers for a week,\" says Dr. Borsal.", "She reads the chart. BRIM: STABLE. MOOD: DOWN."] } },
    kugelcounter: { emoji: "🍲", who: P(WOMAN, "Bobby Reizel", "#F9A825", "#4E342E"), pal: ["#FFFDE7", "#BCAAA4", "#F57F17"], sign: ["24-HOUR KUGEL", "potato. noodle. noodle again."],
        hi: ["Potato on the left, noodle on the right, and nobody stands in the middle.", "At three in the morning a kugel isn't a food. It's a decision.", "You paid for this? Then you get the corner piece. Don't show anybody."],
        act: { label: "🍽️ Take the corner piece", lines: ["Crunch on three sides. She doesn't say anything for a whole minute.", "Another corner. It's a square pan. She's done the math. There are two left.", "\"The middle's also good,\" says Bobby Reizel. Nobody has ever believed her."] } },
    chess: { emoji: "♟️", who: P(MAN, "Grisha", "#5D4037", "#212121"), pal: ["#EFEBE9", "#6D4C41", "#3E2723"], sign: ["THE CHESS CAFÉ", "touch it, move it"],
        hi: ["They've been on this move since we opened. Don't breathe on it.", "Coffee's for players. You're a player? Then sit. No? Then also sit, but sadder.", "That man lost in 1986. He's still explaining it."],
        act: { label: "♟️ Move one piece", lines: ["She moves a horse. The whole room says \"Ohhh.\" She has no idea why.", "She moves it back. The whole room says \"OHHH.\"", "A man puts his coat on and leaves. She won. Or he had an appointment."] } },
    gloves: { emoji: "🧤", who: P(WOMAN, "Mrs. Paar", "#7E57C2", "#263238"), pal: ["#EDE7F6", "#9E9E9E", "#5E35B1"], sign: ["SINGLE GLOVES", "the other one's somewhere"],
        hi: ["Left ones on the left. Right ones in New Jersey.", "A lady came in with one and left with one. A DIFFERENT one. She cried.", "I don't sell pairs. Pairs is a whole other business. A sad one."],
        act: { label: "🧤 Try one on", lines: ["It fits. It's beautiful. It's for the other hand.", "She's wearing two gloves now. They've never met.", "There's a note inside: \"If found, I'm still cold.\""] } },
    umbrellas: { emoji: "☂️", who: P(MAN, "Reb Regen", "#1565C0", "#263238"), pal: ["#E3F2FD", "#90A4AE", "#0D47A1"], sign: ["UMBRELLA LIBRARY", "bring it back wet"],
        hi: ["You take one, you bring it back. In eleven days I've had back four. One was a cane.", "The big one's reserved. For rain.", "Overdue umbrellas are a coin a day. Nobody's paid. It hasn't rained on anybody who feels guilty."],
        act: { label: "☂️ Open one inside", lines: ["Everybody in the room gasps. A ceiling tile falls. It was going to anyway.", "This one has a duck for a handle. She talks to it a little.", "It opens so well that it takes her three steps backwards."] } },
};
const V = { claimed: new Map(), group: null, key: "" };
const streetOf = d => { let b = "", bd = 14; const L = toLocal(d.x, d.z, {}); for (const st of PL.STREETS) { const c = streetCoords(st, L.x, L.z, {}); if (c.along > st.a0 - 4 && c.along < st.a1 + 4 && Math.abs(c.d) < bd) { bd = Math.abs(c.d); b = st.name; } } return b; };
/** Her shops that should be standing in this town. */
const mine = town => E.S.runs.filter(r => r.st === "stands" && r.site == null && ["fund", "open"].includes(r.idea.do) && ROOMS[r.idea.what] && I.WHERE[r.idea.where].town === town);
function plate(f, row, hers) {
    const c = document.createElement("canvas"); c.width = 1024; c.height = 120; const g = c.getContext("2d"), a = row.sign[0], b = hers ? "Lulu's own" : row.sign[1];      // (a shop somebody else pays for isn't LULU'S)
    g.fillStyle = row.pal[2]; g.fillRect(0, 0, 1024, 120); g.strokeStyle = "#FFF8E1"; g.lineWidth = 6; g.strokeRect(7, 7, 1010, 106); g.fillStyle = "#FFFFFF"; g.textAlign = "center"; g.textBaseline = "middle";
    let s = 66; do g.font = `700 ${s}px Fredoka, Arial, sans-serif`; while (g.measureText(a).width > 900 && --s > 30); g.fillText(a, 512, 48); g.font = "600 28px Fredoka, Arial, sans-serif"; g.fillText(b, 512, 95, 900);
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
    const st = (ctx.town.stores || []).filter(x => x.anchor).sort((x, y) => Math.hypot(x.x - f.door.x, x.z - f.door.z) - Math.hypot(y.x - f.door.x, y.z - f.door.z))[0], A = st && Math.hypot(st.anchor.x - f.door.x, st.anchor.z - f.door.z) < 9 ? st.anchor : null, big = st && st.key === "town_mw_store" ? [8.7, 1.02] : [10.3, 1.1];
    const m = new THREE.Mesh(new THREE.PlaneGeometry(A ? big[0] : 4, A ? big[1] : 0.5), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.8, emissive: "#ffffff", emissiveMap: tex, emissiveIntensity: 0.25 }));
    m.position.set((A ? A.x : f.door.x) + f.nx * 0.07, A ? A.y : 3.1, (A ? A.z : f.door.z) + f.nz * 0.07); m.rotation.y = Math.atan2(f.nx, f.nz); m.name = "BigIdeaShop";
    return m;
}
function drop() { for (const [, c] of V.claimed) try { ctx.storefronts.release(c.f.id); } catch (e) { /* gone */ } V.claimed.clear(); if (V.group) { V.group.removeFromParent(); V.group.traverse(o => { if (o.isMesh) { o.geometry.dispose(); o.material.map.dispose(); o.material.dispose(); } }); } V.group = null; V.key = ""; }
let t = 0;
export function frontTick(dt) {
    if ((t -= dt) > 0) return; t = 1;
    const T = ctx.town, SF = ctx.storefronts, L = T && T.active && SF && E.live() && E.S.runs.length ? mine(T.id) : [];
    const key = L.length ? `${T.id}@${Math.round(PL.ORIGIN.x)}|` + L.map(r => r.id).join() : "";
    if (key === V.key) return;
    if (ctx.state === "interior") return;      // (never while she stands in one of them)
    drop(); V.key = key; if (!key) return;
    V.group = new THREE.Group(); ctx.scene.add(V.group);
    for (const r of L.reverse()) {
        const free = SF.debug.F.list.filter(f => f.door && f.facade && f.st && !f.st.reserved && !SF.debug.F.claims.has(f.id) && ["gone", "lease", "soon"].includes(f.st.state) && streetOf(f.door) === STREET[r.idea.where]), dead = free.filter(f => f.st.state === "gone"), on_ = dead.length ? dead : free, id = (on_[Math.floor(I.roll(r.id, "front") * on_.length)] || {}).id; if (!id) continue;      // (nothing empty on that street: it's upstairs somewhere, and only the numbers know)
        const f = SF.fronts().find(x => x.id === id), row = r.by ? Object.assign({}, ROOMS[r.idea.what], { sign: [ROOMS[r.idea.what].sign[0].replace(/^LULU'S/, "THE LOUD"), `${r.name} pays`], hi: ROOMS[r.idea.what].hi.filter(x => !/paying|You own|You paid/.test(x)) }) : ROOMS[r.idea.what], hers = r.idea.do === "open" && !r.by, F0 = SF.debug.F.list.find(x => x.id === id);
        const say = hers && r.paid ? [`${tillOf(r.paid, 0) >= 5 ? "Business is good" : "Business is business"}. It goes in your pocket morning and evening. I only keep the pennies I step on.`] : [];
        SF.claim(id, { label: `${row.emoji} ${row.sign[0]}: WALK IN`, enter: () => walkInto(F0, "bigidea:" + r.idea.what, Object.assign({}, row, { hi: row.hi.concat(say), hours: "0-6 0-24" }), row.sign) });
        V.claimed.set(r.id, { f, row }); V.group.add(plate(f, row, hers));
    }
}
hook("hud", frontTick);
on("town:leave", drop); on("title", drop);
export const FR = V;
