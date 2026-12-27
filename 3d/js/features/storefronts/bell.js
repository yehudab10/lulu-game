// features/storefronts/bell.js — 🔔 SOMEBODY ANSWERS (ci/polish-home, 2026-12-23). 23 doors said "ACCOUNTANT · LAWYER · 2nd floor", 12 "DENTIST
// UPSTAIRS", and every one of them had the same line about a door that's always locked. Now there's a bell. ✋ rings it, and whoever has the
// second floor there answers from the window: each door its own tenant (the same one every time), each ring the next thing they say. They
// know what time it is, and whether she's wanted. Nobody comes down, nothing is sold, no coins: a window and a mouth.
// Shabbos + Yom Tov: she doesn't ring. Her own scene (a friend sees her at the door).
import { restWord } from "../seasons/restword.js";
import * as THREE from "three";
import { ctx, emit } from "../../core/ctx.js";
import { tone } from "../interiors/fx.js";
import { holyNow, worldNow } from "./hours.js";

/** Each ring: [what the window says, what Lulu says back (optional)]. After the last one it starts over, louder. */
export const TENANTS = {
    office: [
        [["Accountant! …No, the LAWYER is the other bell.", "There's one bell."], ["Then it's for him. It's always for him.", null], ["He's in court. For what? For the bell.", null]],
        [["If this is about the audit, I moved to Florida.", "You're in the window."], ["This is what Florida looks like!", null], ["Tell them it was a different Feivel.", null]],
        [["Law office. Did you slip? Please say you slipped.", "I'm standing."], ["The step is very uneven. Take your time.", null], ["My last client slipped. Lovely man. We both have boats.", null]],
        [["Who sent you?", "Nobody. I rang a bell."], ["Nobody just RINGS a bell. What do you have? A receipt?", "I have gum."], ["Gum is a deduction. Come back in April.", null]],
        [["I'm on the phone with the government. I've been on hold since Purim.", null], ["Shh! They changed the song!", "Is that good?"], ["It's the same song. Slower.", null]],
        [["We bill by the ring. That's one.", "I didn't know that!"], ["That's two. And that was a question: three.", null], ["Keep going. You're paying for the awning.", null]],
        [["Partner or associate?", "Lulu."], ["We don't have a Lulu.", "You do now."], ["…She's good. Moishe, is she good?", null]],
        [["Do you have an appointment?", "Do you have any other clients?"], ["That's not… Tuesday. Come Tuesday.", null], ["Tuesday's full now. My mother's coming.", null]],
        [["Second floor! Use the stairs!", "The door's locked."], ["It's not locked. It's STUCK. We've been here since Tuesday.", null], ["Send up a kugel. And a locksmith. The kugel first.", null]],
        [["I can't talk. My lawyer says I can't talk.", "Aren't YOU the lawyer?"], ["I have a very good lawyer.", null], ["He says stop ringing. I say stop ringing. We agree. That never happens.", null]],
        [["Is it tax season?", "It's always tax season."], ["DON'T say that to me through a window.", null], ["*the blinds go down* …Is she gone?", "No."]],
        [["You want the accountant or the lawyer?", "What's the difference?"], ["He counts it. I explain where it went.", null], ["We share a chair. I have it till three.", null]],
    ],
    dentist: [
        [["Come up! It won't hurt!", null], ["*from inside* IT HURT!", "I'm good down here."], ["That was a radio. Come up.", null]],
        [["Walk-ins welcome!", "What about run-outs?"], ["That's the man in the blue jacket. We have his other shoe.", null], ["Tell him we have his other shoe!", null]],
        [["When did you last floss? Don't look at the ground. LOOK AT ME.", "…Pesach?"], ["WHICH Pesach?", null], ["I can see it from here. I can see it from the second FLOOR.", null]],
        [["Smile!", null], ["Oy. Close it. Close it. Come up.", "It's a nice smile!"], ["It's a beautiful smile. It's a boat. For me.", null]],
        [["The doctor's with a patient. The patient has the doctor's finger.", null], ["Still has it.", null], ["They're negotiating.", "I'll try next week."]],
        [["You eat taffy? You look like taffy.", "Is that bad?"], ["For you? Yes. For my daughter's wedding? Eat, eat!", null], ["Have a caramel. I'll throw down a caramel.", null]],
        [["Do you grind at night?", "I have a night job. Sort of."], ["I meant your TEETH. What did YOU mean?", "Nothing! Teeth!"], ["*writes something down*", null]],
        [["Open wide!", "I'm on the sidewalk."], ["Wider. …There's a poppy seed. Upper left.", null], ["Good. Next!", "That's it? That's the best dentist I ever had."]],
    ],
    /** Said by any of them, instead: */
    late: { office: ["*a machine* You have reached the office. Nobody has reached the office.", "It's the cleaning lady! They went home! They left the light on. They left ME!", "*a machine* If this is an emergency, hang up and marry a lawyer."],
        dentist: ["*a machine* If you have a toothache, press one. With the other side.", "The dentist went home. I'm the drill guy. I'm just… oiling it.", "*a machine* We're closed. Don't chew."] },
    wanted: { office: ["Don't say ANYTHING. That's free. The next word isn't.", "Is that a siren for YOU? Mazel tov! I mean, come up. I mean, don't come up.", "I never saw you. That's my professional opinion."],
        dentist: ["You want to hide? Sit in the chair. Nobody ever looks in the chair.", "Is that a siren? Good. My patient thought it was the drill."] },
    get holy() { return restWord(["It's Shabbos. The bell can wait. So can the accountant.", "Not today. Even the drill is resting."]); },
};
export const BELL = { at: null, n: 0, until: 0, q: [], rung: 0, log: [] };
const now = () => ctx.time || 0;
const pick = a => a[Math.floor(Math.random() * a.length)];
/** Which tenant has the second floor behind this front: the k-th such door of its town, counted once (so two doors on a street differ). */
export function tenantOf(f, list) {
    const kind = f.st.state, T = TENANTS[kind], k = (list || []).filter(x => x.st && x.st.state === kind).findIndex(x => x.id === f.id);
    return T[(k < 0 ? 0 : k) % T.length];
}
const windowOf = f => (f.door ? new THREE.Vector3(f.door.x - (f.nx || 0) * 2.4, 4.2, f.door.z - (f.nz || 0) * 2.4) : null);
const sayUp = (f, text) => { const at = windowOf(f); if (at && ctx.foot && ctx.foot.say) ctx.foot.say(at, text, 3.2, { own: true }); };
const sayHer = text => { const o = ctx.foot && ctx.foot.obj; if (o && ctx.foot.say) ctx.foot.say(o, text, 2.8); };
const buzz = () => { tone(196, 0.28, "sawtooth", 0.05); tone(98, 0.3, "square", 0.035); };

/** ✋ at the door. list = the town's fronts. → true (handled) */
export function ring(f, list) {
    if (holyNow()) { sayHer(TENANTS.holy[f.st.state === "dentist" ? 1 : 0]); return true; }
    const T = now(), kind = f.st.state;
    if (BELL.q.length && BELL.at === f.id) return true;                    // (somebody is on the way to the window)
    if (BELL.at !== f.id || T > BELL.until) BELL.n = 0;
    BELL.at = f.id; BELL.until = T + 45;
    buzz();
    if (f.door && ctx.doors && ctx.doors.rattle) ctx.doors.rattle(f.door.x, f.door.z);
    const h = worldNow().getHours() + worldNow().getMinutes() / 60, d = worldNow().getDay(), late = h < 8.5 || h >= (d === 5 ? 14 : 18.5) || d === 6;
    const hot = !!(ctx.law && (ctx.law.wanted || ctx.law.chasing || ctx.law.fugitive));
    const say = hot ? [pick(TENANTS.wanted[kind]), null] : late ? [pick(TENANTS.late[kind]), null] : tenantOf(f, list)[BELL.n % 3];
    BELL.n++; BELL.rung++;
    BELL.log.push({ id: f.id, say: say[0] }); if (BELL.log.length > 30) BELL.log.shift();
    BELL.q.push({ t: T + 0.55, f, text: say[0] }); if (say[1]) BELL.q.push({ t: T + 2.9, f, her: say[1] });
    emit("stat", { id: "bellsRung", n: 1 }); emit("storefronts:bell", { id: f.id, kind });
    return true;
}
/** Every frame: what's due. She walks off: whatever wasn't said yet isn't. */
export function bellTick() {
    if (!BELL.q.length) return;
    const L = ctx.foot && ctx.foot.active && ctx.foot.pos;
    BELL.q = BELL.q.filter(e => { const d = e.f.door; if (!L || !d || Math.hypot(L.x - d.x, L.z - d.z) > 14) return false; if (now() < e.t) return true; if (e.her) sayHer(e.her); else sayUp(e.f, e.text); return false; });
}
