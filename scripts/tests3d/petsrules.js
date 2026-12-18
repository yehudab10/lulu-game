// 🐾 PETS — the pure rules (features/pets/rules.js + data.js, ci/pets, roadmap 65), in Node.
//   • the save mends itself (cap, unknown species / looks / names / items)
//   • mood: slips by the day, never on Shabbos / Yom Tov, never below sulking; a sulker is fed by Ima; it never dies / leaves
//   • food from the bag, ✋ + play counted a few times a day
//   • tricks are learnt over REAL days
//   • MONEY only goes in: every price > 0, nothing in the data pays coins
//   • the wire form: a few bytes, round-trips, never trusts the sender
module.exports = {
  name: "petsrules",
  viewport: { width: 640, height: 400 },
  query: "",
  async run(t) {
    const path = require("path"), url = require("url");
    const base = path.join(__dirname, "..", "..", "3d", "js", "features", "pets");
    const imp = f => import(url.pathToFileURL(path.join(base, f)).href);
    const R = await imp("rules.js"), D = await imp("data.js");
    const T = D.TUNE;

    // ── the data ──
    t.check("stage-1 species: dog, cat, parrot, rabbit, hamster, goldfish, turtle", D.SPECIES_ORDER.join() === "dog,cat,parrot,rabbit,hamster,goldfish,turtle" && D.SPECIES_ORDER.every(id => D.SPECIES[id] && D.SPECIES[id].id === id));
    t.check("a dog has 3 looks, a cat 2", D.SPECIES.dog.looks.length === 3 && D.SPECIES.cat.looks.length === 2);
    t.check("every look has a name + an adoption fee > 0", D.SPECIES_ORDER.every(sp => D.SPECIES[sp].looks.every(l => { const L = D.LOOKS[R.lookKey(sp, l)]; return L && L.name && L.price > 0; })));
    t.check("every species has ≥ 6 picked names, no doubles, ≤ 18 letters", D.SPECIES_ORDER.every(sp => { const n = D.NAMES[sp]; return n.length >= 6 && new Set(n).size === n.length && n.every(s => s.length <= 18); }));
    t.check("every item: a price > 0, a kind, species it is for (prizes — features/arcade — are never sold: not in the order)", D.ITEM_ORDER.length === Object.keys(D.ITEMS).filter(id => !D.ITEMS[id].prize).length && Object.keys(D.ITEMS).filter(id => D.ITEMS[id].prize).every(id => D.ITEMS[id].kind === "wear" && D.ITEMS[id].for.every(s => D.SPECIES[s])) && D.ITEM_ORDER.every(id => { const i = D.ITEMS[id]; return i && i.id === id && i.price > 0 && ["food", "toy", "wear"].includes(i.kind) && i.for.every(s => D.SPECIES[s]); }));
    t.check("every species has a food it eats", D.SPECIES_ORDER.every(sp => D.ITEM_ORDER.some(id => D.ITEMS[id].kind === "food" && D.ITEMS[id].for.includes(sp))));
    t.check("MONEY only goes in: nothing in the data pays (no pay / reward / coins / sell fields)", !/\b(pay|reward|coins|sell|refund)\s*:/.test(JSON.stringify([D.SPECIES, D.LOOKS, D.ITEMS, D.TRICKS, D.TUNE]).replace(/"/g, "")));
    t.check("the switch is ON in the source, for the web and (since 2026-12-13) the iPhone app", D.SWITCH.on === true && D.SWITCH.app === true);

    // ── adopting ──
    const S = R.blank();
    t.check("an unknown species / look is refused", R.canAdopt(S, "dragon").why === "unknown" && R.canAdopt(S, "dog", "poodle").why === "unknown");
    t.check("too few coins → poor, with the price", (() => { const c = R.canAdopt(S, "dog", "fluffy", 0, 10); return !c.ok && c.why === "poor" && c.price === D.LOOKS["dog.fluffy"].price; })());
    t.check("a name outside the list is refused", R.canAdopt(S, "dog", "fluffy", 99, 1e6).why === "name" && R.canAdopt(S, "dog", "fluffy", -1, 1e6).why === "name");
    const dog = R.adopt(S, "dog", "fluffy", 0, "2026-12-07");
    t.check("the first pet that can come along is the one with her", S.active === dog.id && R.comesAlong(dog) && R.petName(dog) === D.NAMES.dog[0]);
    const fish = R.adopt(S, "goldfish", "gold", 1, "2026-12-07");
    t.check("a goldfish stays home", !R.comesAlong(fish) && S.active === dog.id);
    t.check("the next free name skips the one in use", R.freeName(S, "dog") === 1 && R.freeName(S, "cat") === 0);
    R.adopt(S, "cat", "tabby", 0, "2026-12-07"); R.adopt(S, "turtle", "box", 0, "2026-12-07");
    t.check(`the cap is ${T.cap}`, S.list.length === T.cap && R.canAdopt(S, "rabbit", "lop", 0, 1e6).why === "full");

    // ── mood by the day ──
    const rest = k => new Date(k + "T12:00:00").getDay() === 6;          // (Shabbos; the game adds Yom Tov)
    dog.mood = 70;
    let r = R.newDay(dog, "2026-12-07", rest);
    t.check("the same day again changes nothing", r.days === 0 && dog.mood === 70);
    r = R.newDay(dog, "2026-12-08", rest);
    t.check("a day without her: mood slips by moodDay", r.days === 1 && dog.mood === 70 - T.moodDay && !r.ima);
    dog.mood = 70; dog.day = "2026-12-11";                               // a Friday
    R.newDay(dog, "2026-12-12", rest);
    t.check("Shabbos: nothing slips, nothing needs doing", dog.mood === 70);
    dog.mood = 70; dog.day = "2026-12-11";
    R.newDay(dog, "2026-12-13", rest);
    t.check("Friday → Sunday: only Sunday counts", dog.mood === 70 - T.moodDay);
    dog.mood = 70; dog.day = "2026-01-01";
    r = R.newDay(dog, "2026-12-01", rest);
    t.check("a year away: it sulked, Ima fed it — it is still there, never below the floor", r.ima && dog.mood === T.imaFed && dog.mood >= T.moodFloor && S.list.includes(dog));
    t.check("Ima's feeding leaves it just under okay (it still wants HER)", T.imaFed < T.sulk && T.imaFed > T.moodFloor);
    dog.mood = T.sulk - 1;
    t.check("feeling: sulk / ok / happy", R.feeling(dog) === "sulk" && (dog.mood = T.sulk, R.feeling(dog) === "ok") && (dog.mood = T.happy, R.feeling(dog) === "happy"));

    // ── food + attention ──
    dog.mood = 40;
    t.check("no food in the bag → none", R.feed(S, dog, "kibble").why === "none" && R.foodFor(S, dog) === "");
    t.check("a bag of kibble = its uses", R.grant(S, "kibble").count === D.ITEMS.kibble.uses);
    t.check("fish flakes aren't dog food", (R.grant(S, "flakes"), R.feed(S, dog, "flakes").why === "wrong"));
    r = R.feed(S, dog, R.foodFor(S, dog));
    t.check("feeding: one use gone, mood up", r.ok && dog.mood === 40 + D.ITEMS.kibble.mood && S.bag.kibble === D.ITEMS.kibble.uses - 1);
    dog.mood = T.moodMax;
    t.check("a full pet doesn't eat (no food wasted)", R.feed(S, dog, "kibble").why === "full" && S.bag.kibble === D.ITEMS.kibble.uses - 1);
    dog.mood = 50; dog.pets = 0; dog.plays = 0;
    let g = 0; for (let i = 0; i < 10; i++) g += R.petIt(dog);
    t.check("✋ petting counts petCap times a day (the rest is just nice)", g === T.petCap * T.petGain);
    g = 0; for (let i = 0; i < 10; i++) g += R.play(dog);
    t.check("play counts playCap times a day", g === T.playCap * T.playGain);
    t.check("a toy is owned once", R.grant(S, "ball").ok && R.grant(S, "ball").why === "owned");

    // ── clothes ──
    t.check("she can't dress it in what she doesn't own", R.dress(S, dog, "bandana").why === "none");
    R.grant(S, "bandana"); R.grant(S, "sweater"); R.grant(S, "collarRed");
    t.check("a bandana + a sweater: two slots", R.dress(S, dog, "bandana").ok && R.dress(S, dog, "sweater").ok && dog.wear.neck === "bandana" && dog.wear.body === "sweater");
    t.check("a collar replaces the bandana (one per slot)", R.dress(S, dog, "collarRed").ok && dog.wear.neck === "collarRed");
    t.check("a goldfish wears nothing", R.dress(S, fish, "bandana").why === "wrong");

    // ── tricks over real days ──
    dog.mood = 80; dog.tricks = []; dog.learn = { reps: 0, day: "" };
    t.check("a dog learns sit first", R.learning(dog).id === "sit" && R.tricksFor(dog).length >= 4);
    for (let i = 0; i < T.trickReps - 1; i++) R.practice(dog, "2026-12-14");
    r = R.practice(dog, "2026-12-14");
    t.check("after trickReps asks it knows sit", r.learnt === "sit" && dog.tricks.includes("sit"));
    for (let i = 0; i < T.trickReps + 3; i++) r = R.practice(dog, "2026-12-14");
    t.check("the next trick does NOT come the same day (it needs to sleep on it)", r.learnt === "" && r.wait && !dog.tricks.includes("paw"));
    r = R.practice(dog, "2026-12-15");
    t.check("… the next real day it has it", r.learnt === "paw");
    dog.mood = T.sulk - 5;
    r = R.practice(dog, "2026-12-20");
    t.check("a sulking pet doesn't practise", r.learnt === "" && r.sulk && dog.learn.reps === 0);
    t.check("a goldfish learns nothing", R.learning(fish) === null);

    // ── the save mends itself ──
    const bad = { list: [{ sp: "dragon" }, { sp: "dog", look: "nope", name: 999, mood: -50, wear: { neck: "sweater", body: "flakes" }, tricks: ["fly", "sit"] }, null, { sp: "cat" }, { sp: "cat" }, { sp: "cat" }, { sp: "cat" }], active: "zzz", bag: { kibble: 2, ball: 3, junk: 1 }, own: ["ball", "kibble", "junk"] };
    R.mend(bad);
    t.check("mend: unknown species dropped, capped", bad.list.length === T.cap && bad.list.every(p => D.SPECIES[p.sp]));
    t.check("mend: look / name / mood back in range, bad clothes + tricks off", (() => { const p = bad.list[0]; return p.look === "fluffy" && p.name === D.NAMES.dog.length - 1 && p.mood === T.moodFloor && !p.wear.neck && !p.wear.body && p.tricks.join() === "sit"; })());
    t.check("mend: ids unique, a missing active cleared, the bag + owned cleaned", new Set(bad.list.map(p => p.id)).size === bad.list.length && bad.active === "" && Object.keys(bad.bag).join() === "kibble" && bad.own.join() === "ball");

    // ── the wire ──
    dog.wear = { neck: "bandana", body: "sweater" };
    const w = R.toWire(dog);
    const back = R.fromWire(w);
    t.check(`the wire form is tiny (${w}: ${w.length} ≤ 9 characters)`, w.length <= 9);
    t.check("… and comes back whole (species, look, name, clothes)", back && back.sp === "dog" && back.look === "fluffy" && back.name === dog.name && back.wear.neck === "bandana" && back.wear.body === "sweater");
    t.check("every species + look round-trips", D.SPECIES_ORDER.every(sp => D.SPECIES[sp].looks.every(l => { const b = R.fromWire(R.toWire({ sp, look: l, name: D.NAMES[sp].length - 1, wear: {} })); return b && b.sp === sp && b.look === l && b.name === D.NAMES[sp].length - 1; })));
    t.check("junk from the wire is no pet (never trusted)", [null, 5, "", "zz.0", "00.zz", "00", "0".repeat(30), "09.0", "00.-1", { sp: "dog" }].every(x => R.fromWire(x) === null));
    // ── a TYPED name (other players read it: the username filter; the server decides what they see) ──
    {
      const N = R.blank(), d1 = R.adopt(N, "dog", "fluffy", 0, "2026-12-13"), d2 = R.adopt(N, "dog", "goofy", 1, "2026-12-13");
      t.check("no list name trips the blocklists (a list name may be longer / punctuated: it is ours)", D.SPECIES_ORDER.every(sp => D.NAMES[sp].every(n => !["rude", "staff", "contact"].includes(R.checkName(n)))), D.SPECIES_ORDER.flatMap(sp => D.NAMES[sp].filter(n => ["rude", "staff", "contact"].includes(R.checkName(n)))).join());
      t.check("name shape: 1–14, letters / digits / space / ' / -", R.checkName("A") === "" && R.checkName("Mr. Bark") === "chars" && R.checkName("Bubby's Dog-2") === "" && R.checkName("") === "empty" && R.checkName("   ") === "empty" && R.checkName("Abcdefghijklmno") === "long" && R.checkName("Abcdefghijklmn") === "" && R.checkName("Luna!") === "chars" && R.checkName("לולו") === "chars" && R.checkName("'-") === "chars");
      t.check("tidy: trimmed, single spaces", R.tidyName("  Sir   Wags  ") === "Sir Wags" && R.checkName(" Sir") === "chars");
      t.check("the username blocklists apply (rude / staff / contact, whatever the spelling)", R.checkName("Sh1t") === "rude" && R.checkName("F u c k") === "rude" && R.checkName("Admin") === "staff" && R.checkName("insta lulu") === "contact" && R.checkName("555 1234") === "contact" && R.checkName("Cocktail") === "");
      t.check("a typed name: hers at once, NOT yet for others", (() => { const r = R.setName(N, d1.id, "  Sir  Wags ", "2026-12-14"); return r.ok && r.typed && R.petName(d1) === "Sir Wags" && R.publicName(d1) === D.NAMES.dog[0] && R.listName(d1) === D.NAMES.dog[0] && !R.toWire(d1).includes("~"); })());
      t.check("a second typed change the same real day is refused; a list name is fine any time", R.setName(N, d1.id, "Lady Wags", "2026-12-14").why === "day" && R.petName(d1) === "Sir Wags" && R.setName(N, d1.id, "Sir Wags", "2026-12-14").ok);
      t.check("a rude typed name is refused and nothing changes", R.setName(N, d2.id, "Stupid", "2026-12-14").why === "rude" && R.petName(d2) === D.NAMES.dog[1] && !d2.cn);
      t.check("the server's yes: others may see it, and the wire says which pet to ask about (never the text)", (() => { R.nameAnswer(N, d1.id, "Sir Wags", true); const w = R.toWire(d1), b = R.fromWire(w); return R.publicName(d1) === "Sir Wags" && w.endsWith("~1") && !/wags/i.test(w) && b && b.cn === 1 && b.name === 0 && b.sp === "dog"; })(), R.toWire(d1));
      t.check("an answer about an OLD text changes nothing", R.nameAnswer(N, d1.id, "Old Name", false) === false && d1.cn === "Sir Wags");
      t.check("the server's no: back to its list name", (() => { R.setName(N, d2.id, "Biscuit Two", "2026-12-14"); R.nameAnswer(N, d2.id, "Biscuit Two", false); return R.petName(d2) === D.NAMES.dog[1] && !d2.cn && !R.toWire(d2).includes("~"); })());
      t.check("next day she may type again; the new one waits for its own yes", (() => { const r = R.setName(N, d1.id, "Lady Wags", "2026-12-15"); return r.ok && d1.cnOk === 0 && R.publicName(d1) === D.NAMES.dog[0]; })());
      t.check("picking a list name drops the typed one", (() => { const r = R.setName(N, d1.id, 3, "2026-12-15"); return r.ok && !r.typed && R.petName(d1) === D.NAMES.dog[3] && !d1.cn; })());
      t.check("typing a list name IS the list name", (() => { const r = R.setName(N, d1.id, D.NAMES.dog[2], "2026-12-15"); return r.ok && !r.typed && d1.name === 2 && !d1.cn; })());
      t.check("mend drops a typed name that no longer passes", (() => { const M = R.mend({ list: [{ sp: "dog", look: "fluffy", name: 0, cn: "Sh1t", cnOk: 1 }, { sp: "cat", name: 0, cn: "Mittens Jr", cnOk: 1 }] }); return !M.list[0].cn && !M.list[0].cnOk && M.list[1].cn === "Mittens Jr" && M.list[1].cnOk === 1; })());
      t.check("a wire with a bad name tail is still a pet with its list name", (() => { const b = R.fromWire("00.0~!!"); return b && b.cn === 0; })() && R.fromWire("00.0~zzzzzzzzzzzzzzzz") === null);
    }
    t.check("clothes a species can't wear are dropped on arrival", (() => { const b = R.fromWire(R.toWire({ sp: "goldfish", look: "gold", name: 0, wear: {} }) + ".3"); return b && !Object.keys(b.wear).length; })());
  },
};
