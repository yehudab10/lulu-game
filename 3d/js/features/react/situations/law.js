// features/react/situations/law.js — 🚓 THE COP SHE PAID comes asking (she's known as crooked at the precinct: an envelope
// at a stop — underworld's Kugel Fund —, or a deed the law saw). Row shape: situations/drinks.js.

const k = (F, ...v) => v.includes(F.flag("knish"));

export const ROWS = [
    { id: "copAsks", chain: "cop", thread: "knish", who: "knish", where: "street", weight: 3,
      when: F => F.is("crooked", "law"),
      hook: "Psst. Lulu. Remember me? Officer Knish. The Kugel Fund?",
      ask: "My kid graduates Sunday. The DJ costs like a car. You're a friend of the Fund — a little something?",
      choices: [
          { key: "pay", label: "✉️ A little something", cost: 40, say: "You're a doll. The DJ thanks you. The DJ is my cousin.", flags: { knish: "paid" }, marks: { crooked: 2 }, owe: 1 },
          { key: "no", label: "🫵 \"No more envelopes\"", stance: "blunt",
            ok: { say: "Okay, okay. Forget it. Forget ME. I was never here.", flags: { knish: "refused" } },
            no: { say: "…Sure. Sure. I'll remember your plates. I'm good with plates.", flags: { knish: "sour" } } },
          { key: "report", label: "🙋 Tell Officer Pomerantz", careful: true, say: "Tell— Pomerantz? You wouldn't. …You would. You've got the face.", flags: { knish: "reported" }, marks: { trusted: 2 }, owe: { ostrow: 1 } },
      ] },
    // ── …a played day later: Knish again — or the desk, if she told ──
    { id: "copNext", chain: "cop", thread: "knish", who: F => (k(F, "reported") ? "pomerantz" : "knish"), where: "street", weight: 4,
      when: F => F.since("copAsks") >= 1,
      hook: F => (k(F, "reported") ? "Lulu. Internal Affairs took your statement." : k(F, "paid") ? "My favourite citizen!" : "Nice car. Shame about the tail light."),
      ask: F => (k(F, "reported") ? "Knish is on desk duty for a month. Filing. He hates filing. The desk owes you one — I mean it."
          : k(F, "paid") ? "Same time next week? Kidding! …Not kidding. The DJ wants a fog machine."
          : "It isn't broken. But it could LOOK broken. With the right report. Know what I mean?"),
      choices: [
          { key: "thanks", label: "😊 \"Just doing what's right\"", needs: { fn: F => k(F, "reported") }, say: "Rare words. I'm writing them down. Next small fine — I didn't see it.", end: "straight" },
          { key: "again", label: "✉️ Pay him", cost: 40, needs: { fn: F => !k(F, "reported") }, say: "THAT'S the spirit. See you next week. And the week after.", end: "payroll", marks: { crooked: 2 } },
          { key: "last", label: "🫵 \"That was the last one\"", stance: "blunt", needs: { fn: F => !k(F, "reported") },
            ok: { say: "…Fine. A girl's allowed to stop. Drive safe. Legally.", end: "done" },
            no: { say: "We'll see. I'm patient. I'm VERY patient. Ask my sergeant.", end: "sour" } },
          { key: "tell", label: "🙋 \"I'm telling Pomerantz\"", careful: true, needs: { fn: F => !k(F, "reported") }, say: "You WOULDN'T. …Okay okay okay. We never spoke.", end: "straight", marks: { trusted: 2 } },
      ] },
];

export const WORLD = [
    { id: "reactDeskOwes", who: "desk", where: "police", person: ["deskcop"], cap: { days: 7 }, offer: true, end: ["knish", "straight"],
      line: "You're the one who told on Knish. The whole desk owes you. The next small fine — I didn't see it.",
      effect: (c, A) => A.offer({ kind: "waive", where: "police", max: 120, say: "🚓 waived — the desk owes you one", wait: "one small fine, waived" }),
      knows: "you told on Knish — the desk owes you" },
    { id: "reactDeskPayroll", who: "desk", where: "police", person: ["deskcop"], cap: { days: 2 }, end: ["knish", "payroll"],
      line: "Knish says you're a \"friend of the Fund\". I didn't hear that. I hear nothing. I'm a desk.", knows: "heard you pay Knish. Hears nothing." },
];
export const LINES = [
    { end: ["knish", "sour"], line: "Officer Knish was asking about your car. Your TAIL LIGHT, specifically." },
];
