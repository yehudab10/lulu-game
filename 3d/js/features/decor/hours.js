// features/decor/hours.js — 🕖 IMA'S HOUSE KEEPS THE HOURS (ci/polish-home, roadmap 92). The sign over the door says "dinner's at seven"
// and there never was one: Ima stood at the stove and Dina watched TV at three in the morning. Now the house has a day, by the game's
// clock (ctx.daytime — the same for everybody online), the weekday and the calendar:
//   morning   (5:30 – 8:40)   Dina at the table with her cereal, Abba with his coffee, Ima packing lunches at the counter
//   school    (– 15:15, school days)  Ima alone, the TV off, the house quiet
//   afternoon                  as it always was: Ima at the stove, Dina and the TV
//   dinner    (18:15 – 20:15)  🍲 the table is set, everybody sits, there's a chair for her: ✋ sit down — they talk about what she's
//                              been up to (memory/talk.js), and a heart comes back (once a real day: it's food, not a clinic).
//                              `decor:dinner { healed, first }` (first = the first time today) is what perks, purpose, buzz + connect hear;
//                              Ima's last word can be somebody else's: ctx.houseHours.words
//   evening   (– 22:15)        Dina's in bed, Abba "resting his eyes" on the couch, Ima with a glass of tea
//   late                       the lamp's on over the table; Ima fell asleep waiting up
//   rest      (Shabbos, Yom Tov)  no TV, nothing on the stove being stirred: Abba and Ima sit, Dina plays on the floor
// The room is built for the hour she walks in at; it doesn't rearrange itself around her. ?househours=0: the afternoon, always
// (and in ?test unless househours=1 / enable=all: the older tests know the house at that hour).
import * as THREE from "three";
import { ctx, emit, on } from "../../core/ctx.js";
import { store, saveSoon } from "../../core/save.js";
import { heal } from "../../core/driving.js";

const Q = new URLSearchParams(typeof location !== "undefined" ? location.search : "").get("househours");
export const HH = { on: Q !== "0", force: null };
const S = store("househours", { v: 1, day: "" });
const live = () => HH.on && (!ctx.TEST || Q === "1" || /[?&]enable=all\b/.test(location.search));
const pick = l => l[Math.floor(Math.random() * l.length)];

/** Which part of the day the house is in: { id, hour, weekday }. */
export function partNow() {
    if (HH.force) return { id: HH.force, hour: 12, weekday: 1 };
    const h = ctx.daytime && ctx.daytime.hourNow ? ctx.daytime.hourNow() : null;
    if (!live() || h == null) return { id: "afternoon", hour: 16, weekday: 1 };
    const d = ctx.seasons && ctx.seasons.day ? ctx.seasons.day() : null, wd = d && typeof d.wd === "number" ? d.wd : new Date().getDay();
    const holy = !!(d && (d.shabbos || d.yomtov)), school = wd !== 6 && h < (wd === 5 ? 12.5 : 15.25);
    const id = h >= 22.25 || h < 5.5 ? "late" : holy ? "rest" : h < 8.67 ? "morning" : school ? "school" : h < 18.25 ? "afternoon" : h < 20.25 ? "dinner" : "evening";
    return { id, hour: h, weekday: wd };
}

/** (features/world: the porch keeps the same hours) */
ctx.houseHours = { part: () => partNow().id, HH,
    /** Has she sat down to dinner today? */
    ate: () => S.ate === today(),
    /** Ima's last word at the table, the first dinner of a day: fn() → a line | { line, then() } | "" (then: once she has said it).
     *  The first in the list with something to say has the floor: a feature that worries about her (buzz) goes before one that sends her out (connect). */
    words: [],
    /** Is Dina out on the porch steps? (She waves her off at the start; once Lulu has seen her at the table, or heard she's asleep, she isn't outside too.) */
    dinaOut: () => { const p = partNow().id; return p !== "late" && !(wentIn && (p === "dinner" || p === "evening" || p === "school")); } };
let wentIn = false;
on("run:start", () => { wentIn = false; });
on("interior:enter", e => { if (e && e.id === "luluHome") wentIn = true; });

/** Seats round the kitchen table T (house.js: the chairs' places). */
const seats = T => ({ stove: { x: T.x + 0.85, z: T.z, ry: -Math.PI / 2 }, back: { x: T.x, z: T.z - 0.85, ry: 0 }, wall: { x: T.x - 0.85, z: T.z, ry: Math.PI / 2 }, front: { x: T.x, z: T.z + 0.85, ry: Math.PI } });
/** Who's where: { ima, abba, dina: { at: "stove" | a seat | "couch" | "tv" | "floor", sleep? } | null, tv, dim }. */
export const CAST = {
    morning: { ima: { at: "counter" }, abba: { at: "back" }, dina: { at: "wall" }, tv: false },
    school: { ima: { at: "cook" }, abba: null, dina: null, tv: false },
    afternoon: { ima: { at: "cook" }, abba: null, dina: { at: "tv" }, tv: true },
    dinner: { ima: { at: "stove" }, abba: { at: "back" }, dina: { at: "wall" }, tv: false },
    evening: { ima: { at: "stove" }, abba: { at: "couch", sleep: true }, dina: null, tv: false },
    late: { ima: { at: "stove", sleep: true }, abba: null, dina: null, tv: false, dim: true },
    rest: { ima: { at: "stove" }, abba: { at: "couch" }, dina: { at: "tv" }, tv: false },
};
const TAG = { morning: "Everybody's late", school: "Quiet. For once.", dinner: "Dinner's on the table", evening: "Shh. Dina's asleep.", late: "Take off your shoes", rest: "A quiet day" };
export const tagline = () => TAG[partNow().id] || "Ima's house — dinner's at seven";

/** What they say as she walks in, by the part of the day (the afternoon keeps the old lines). */
export const HELLO = {
    morning: ["Good MORNING. Eat something. Standing up, sitting down, I don't care, EAT.", "Dina, shoes. SHOES. Lulu, tell your sister shoes.", "The bus comes in four minutes. The bus always comes in four minutes."],
    school: ["You hear that? Nothing. I'm listening to the nothing.", "Dina's in school, Abba's at work. Sit with me two minutes.", "You just missed everybody. Good. More kugel."],
    dinner: ["Lulu! It's getting cold. It isn't, but come."], evening: ["Shh! She JUST fell asleep.", "Your father's resting his eyes. Since eight o'clock.", "There's a plate for you in the fridge. There's always a plate for you in the fridge."],
    late: ["Mm? I wasn't sleeping. I was resting. …what TIME is it?", "You're home. Good. Now I can go to bed. There's soup.", "Do you know what time it is? …no, really, I took off my glasses."],
    rest: ["Come, sit. Today nobody goes anywhere.", "Take a piece of cake. It's a day for cake."],
};
const DINA = { morning: ["I'm not late. The BUS is early.", "There's a prize in the cereal. I've been digging since Tuesday.", "Can you sign my test? Ima's not in the mood for a 71."], dinner: ["I ate the chicken. I HID the carrot. Don't look under the napkin."], rest: ["I'm building a city. You're in it. You're the one on the roof."] };
const ABBA = { morning: ["Coffee first. Then I'm your father.", "Did you check the oil? In the car. Not the kitchen.", "I'm leaving. Two more minutes. I'm leaving."], evening: ["*snore* …I'm awake. What did I miss?", "I was watching that. …with my eyes closed. It's better."], rest: ["Sit, sit. Tell me something I don't know.", "I read the same page four times. It's a good page."] };
/** Round the table: [who, line] — one of these when there's nothing to say about HER. */
export const TABLE = [
    [["ima", "So? What did you do today?"], ["dina", "Nobody EVER asks me what I did today."], ["abba", "What did you do today, Dina?"], ["dina", "Nothing."]],
    [["abba", "Who made this? It's wonderful."], ["ima", "Who made it. WHO MADE IT, he asks. Twenty-two years."], ["abba", "I'm asking so that you'll say it."]],
    [["dina", "Why do I have to eat it if I already know what it tastes like?"], ["ima", "Because there are people who don't."], ["dina", "Can I MAIL it to them?"]],
    [["abba", "The car's making a noise."], ["ima", "What kind of a noise?"], ["abba", "Expensive."]],
    [["ima", "Mrs. Pinsky says her Shaina has a job with a DESK."], ["abba", "Lulu's had four jobs. One of them had a desk."], ["dina", "One of them had a GOOSE."]],
    [["dina", "Lulu, when you move out, can I have your room?"], ["ima", "Nobody's moving out. Eat."], ["abba", "I'd like it for my trains."]],
];
const AFTER = ["You ate like a person. I'm so happy.", "Put your plate in the sink. IN it. Not near it.", "Take some for later. Take some for your friends. Take the pot."];
/** A day with no wreck, no police and no hospital in it, by dinner time. */
const GOOD = ["Nobody called me about you today. No police, no tow truck. For me that's a holiday.", "You know what I heard about you today? Nothing. It was beautiful.", "A whole day and not one siren. I kept looking out the window. Nothing!"];
let bad = "";
const spoil = () => { bad = today(); };
for (const ev of ["wreck", "law:arrest", "er:admit"]) on(ev, spoil);
on("law:bust", e => { if (e && e.outcome !== "free") spoil(); });
on("stat", e => { if (e && e.id === "camFlashes") spoil(); });
/** quiet: nobody had anything to say about her day, and she wasn't hurt ("not one siren" right after the robber was a mother who had not listened). */
function lastWord(quiet) {
    for (const f of ctx.houseHours.words) { let w = null; try { w = f(); } catch (e) { console.error("[decor] last word", e); } if (w) return typeof w === "string" ? { line: w } : w; }
    return quiet && bad !== today() && Math.random() < 0.5 ? { line: pick(GOOD) } : null;
}
const SECONDS = ["More? Of course more. Who asks 'more?' You just hold out the plate.", "She's having seconds. Write it down, somebody."];

/** 🍲 the plates, the glasses, the big pot — into the room's own Kit (one draw). */
export function setTable(k, T, part) {
    const y = 0.8, st = seats(T);
    if (part === "dinner" || part === "morning") {
        for (const [id, s] of Object.entries(st)) {
            if (part === "morning" && (id === "stove" || id === "front")) continue;
            const x = T.x + (s.x - T.x) * 0.52, z = T.z + (s.z - T.z) * 0.52;
            k.cyl(0.115, 0.08, 0.018, "#FAFAFA", x, y + 0.01, z, {}, 18);
            if (part === "dinner") { k.ball(0.05, "#C98B4B", x - 0.03, y + 0.035, z, { sy: 0.7 }, 8); k.ball(0.035, "#E57C1F", x + 0.045, y + 0.03, z + 0.03, {}, 6); k.ball(0.03, "#7CB342", x + 0.03, y + 0.03, z - 0.04, {}, 6); }
            else { k.cyl(0.09, 0.055, 0.05, id === "wall" ? "#4FC3F7" : "#FFFFFF", x, y + 0.035, z, {}, 14); k.cyl(0.078, 0.078, 0.008, id === "wall" ? "#FFE0B2" : "#4E342E", x, y + 0.058, z, {}, 14); }
            k.cyl(0.032, 0.026, 0.1, "#B3E5FC", x + (T.z - s.z) * 0.18, y + 0.05, z + (s.x - T.x) * 0.18 + 0.02, { m: "shiny" }, 10);
        }
    }
    if (part === "dinner") { k.cyl(0.15, 0.13, 0.14, "#C62828", T.x + 0.02, y + 0.07, T.z - 0.02, { m: "shiny" }, 18); k.cyl(0.135, 0.135, 0.01, "#E0A030", T.x + 0.02, y + 0.142, T.z - 0.02, {}, 18); k.cyl(0.008, 0.008, 0.26, "#CFD8DC", T.x + 0.1, y + 0.22, T.z - 0.05, { rz: -0.6, m: "shiny" }, 6); }
    if (part === "morning") { k.box(0.16, 0.24, 0.07, "#FFB300", T.x + 0.1, y + 0.12, T.z + 0.1, { ry: 0.4 }); k.box(0.09, 0.07, 0.074, "#D32F2F", T.x + 0.1, y + 0.15, T.z + 0.1, { ry: 0.4 }); k.cyl(0.05, 0.05, 0.17, "#FFFFFF", T.x - 0.12, y + 0.085, T.z + 0.16, {}, 10); }
    if (part === "evening" || part === "late" || part === "rest") { const x = T.x + 0.44; k.cyl(0.035, 0.028, 0.1, "#C77B30", x, y + 0.05, T.z, { m: "shiny" }, 10); k.cyl(0.07, 0.06, 0.012, "#FFFFFF", x, y + 0.006, T.z, {}, 14); }
}

/** Put everybody where the hour has them. o: { rt, part, T, cook, counter, couch, tv, life: { ima, dina }, talk: { ima, dina } } → { tv, dim } */
export function people(o) {
    const { rt, part } = o, C = CAST[part] || CAST.afternoon, st = seats(o.T);
    const at = p => st[p.at] || (p.at === "couch" ? o.couch : p.at === "tv" ? o.tv : p.at === "counter" ? o.counter : o.cook);
    const sits = p => !!st[p.at] || p.at === "couch" || p.at === "tv";
    const put = (id, key, name, opts = {}) => {
        const p = C[id]; if (!p) return null;
        const s = at(p), pose = sits(p) ? { sit: true, sleep: !!p.sleep } : {};
        return rt.person(id, key, { x: s.x, z: s.z, ry: s.ry }, Object.assign({ name, pose, y: p.at === "tv" ? -0.12 : p.at === "couch" ? 0.02 : id === "dina" && st[p.at] ? 0.24 : 0, collide: !sits(p), faceLulu: !st[p.at] }, opts, sits(p) && opts.post && p.at !== "tv" ? { post: null } : null));
    };
    put("ima", "imaPerson", "Ima", { post: o.life.ima, colors: { Bottom: "#55457E" } });       // (her long skirt in a plum-navy that takes the light — the model's charcoal read as a black cone)
    rt.hot({ id: "ima", who: "ima", track: true, r: 1.6, label: "💬 Talk to Ima", action: o.talk.ima });
    if (C.dina) { put("dina", "dinaPerson", "Dina", { post: o.life.dina }); rt.hot({ id: "dina", who: "dina", track: true, r: 1.5, label: "💬 Talk to Dina", action: rt2 => (DINA[part] ? rt2.say("Dina", pick(DINA[part]), { emoji: "👧", person: rt2.byId.dina }) : o.talk.dina(rt2)) }); }
    if (C.abba) try {
        put("abba", "lawAbba", "Abba");
        rt.hot({ id: "abba", who: "abba", track: true, r: 1.5, label: "💬 Talk to Abba", action: async rt2 => {
            const q = rt2.byId.abba; if (q && q.pose.sleep) q.pose.sleep = false;
            const l = part !== "evening" && ctx.blocktalk && Math.random() < 0.6 ? ctx.blocktalk.line("abba") : null;
            await rt2.say("Abba", l || pick(ABBA[part] || ABBA.rest), { emoji: "👨", person: q });
            if (q && C.abba.sleep && !rt2.disposed) rt2.wait(4).then(() => { if (!rt2.disposed) q.pose.sleep = true; });
        } });
    } catch (e) { console.warn("[decor] abba", e); }
    if (part === "dinner") dinner(rt, st.front);
    if (C.dim) dim(rt, o.T);
    return C;
}
/** Late: the house is dark but for the lamp over the kitchen table. */
function dim(rt, T) {
    const st = rt.set;
    if (st) { if (st.hemi) { st.hemi.color.set("#7a84b8"); st.hemi.groundColor.set("#2a2436"); st.hemi.intensity = 0.62; } if (st.sun) { st.sun.color.set("#aab4ff"); st.sun.intensity = 0.3; } st.keyLevel = 0.5; }
    if (rt.pointLight) rt.pointLight("lateLamp", "#ffcf87", 7, 5.5).position.set(T.x + 0.2, 1.9, T.z);
}
const today = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
/** The room's lens over the front of the table, a little to the side: everybody's face (hers three-quarters from behind), and it eases there. */
function tableShot(seat) {
    const P = new THREE.Vector3(), A = new THREE.Vector3(), look = new THREE.Vector3(); let k = 0;
    return (rt, dt, snap) => {
        const cam = rt.set.camera, up = cam.aspect < 1;
        rt.lulu.obj.rotation.y = seat.ry;                  // (a talk turns her to whoever speaks: at a table she turns her head, not her chair)
        if (!k) { A.copy(cam.position); cam.getWorldDirection(look); look.multiplyScalar(3).add(A); }
        k = snap ? 1 : Math.min(1, k + Math.max(dt, 0.001) * 1.5);
        const e = k * k * (3 - 2 * k);
        cam.position.lerpVectors(A, P.set(seat.x + (up ? 1.5 : 2.25), up ? 2.9 : 2.3, seat.z + (up ? 2.3 : 0.75)), e);
        cam.lookAt(look.x + (seat.x + 0.05 - look.x) * e, look.y + (0.82 - look.y) * e, look.z + (seat.z - 0.95 - look.z) * e);
        return true;
    };
}
/** ✋ Sit down to dinner. */
function dinner(rt, seat) {
    const D = rt.data.dinner = { ate: 0 };
    rt.hot({ id: "dinner", x: seat.x, z: seat.z + 0.35, r: 1.05, label: () => (D.ate ? "🍲 Have seconds" : "🍲 Sit down to dinner"), action: async () => {
        const L = rt.lulu.obj.position, back = { x: L.x, z: L.z, ry: rt.lulu.obj.rotation.y }, face = { ima: "👩", abba: "👨", dina: "👧" }, name = { ima: "Ima", abba: "Abba", dina: "Dina" };
        rt.busy = true;
        L.set(seat.x, L.y, seat.z); rt.lulu.obj.rotation.y = seat.ry; rt.luluPose = { sit: true };
        // (one picture of the whole table for as long as they talk: the talk camera went round to whoever spoke, and lost the rest)
        rt.staged = true; rt.camFn = tableShot(seat);
        const say = (who, l) => (rt.disposed || !rt.byId[who] ? null : rt.say(name[who], l, { emoji: face[who], person: rt.byId[who] }));
        try {
            if (D.ate) await say("ima", pick(SECONDS));
            else {
                const about = ["ima", "abba", "dina"].map(w => [w, ctx.blocktalk ? ctx.blocktalk.line(w, { fresh: true }) : null]).filter(x => x[1]);
                if (about.length) for (const [w, l] of about) await say(w, l);
                else for (const [w, l] of pick(TABLE)) await say(w, l);
                let healed = false;
                const first = S.ate !== today();
                if (first) { S.ate = today(); saveSoon(); }
                if (S.day !== today() && ctx.G && ctx.G.hearts < ctx.G.maxHearts) { heal(1); healed = true; S.day = today(); saveSoon(); }
                const w = first ? lastWord(!about.length && !healed) : null;
                if (healed) await say("ima", "There. NOW you have a color in your face.");
                if (w) await say("ima", w.line); else if (!healed) await say("ima", pick(AFTER));
                if (first) emit("stat", { id: "homeDinners", n: 1 });
                emit("decor:dinner", { healed, first });
                if (w && w.then && !rt.disposed) w.then();
            }
            D.ate++;
        } finally {
            if (!rt.disposed) { rt.staged = false; rt.camFn = null; rt.luluPose = null; L.set(back.x, L.y, Math.max(back.z, seat.z + 0.5)); rt.busy = false; }
        }
    } });
}
/** Her hello as she walks in (null: the usual lines). Late, she wakes up for it. */
export function hello(rt, part) {
    const ima = rt.byId.ima;
    if (part === "late" && ima) { ima.pose.sleep = false; }
    const own = part !== "late" && ctx.blocktalk && !ctx.blocktalk.hasNews("ima") && Math.random() < 0.6 ? ctx.blocktalk.line("ima") : null;
    return own || (HELLO[part] ? pick(HELLO[part]) : null);
}
