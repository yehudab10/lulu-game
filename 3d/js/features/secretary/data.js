// features/secretary — 🗂️ A SECRETARY (roadmap 66, ci/scandal). Every number + every line. Plan: 3d/docs/next/ci-scandal.md.
// A secretary is a PERSON with a character: `leak` 0–1 (loyal ↔ leaky) and `sharp` 0–1 (sloppy ↔ sharp). Read in the
// world (what she says, what she notices, what gets out), never shown as a number.

export const SWITCH = { on: true };

/** The officials' secretaries (NPCs at their doors). City Hall's are features/cityhall's own people (TOWNS[t].secretary) —
 *  this only gives them a character. `of`: the official (features/scandal › OFFICIALS). */
export const AT_DOORS = {
    midwood: { name: "Mrs. Rivky Fein", of: "marxdani", leak: 0.62, sharp: 0.38 },
    lakewood: { name: "Mrs. Tziporah Gold", of: "kugelman", leak: 0.22, sharp: 0.82 },
};

/** The mayor's calendar (a person in the way — golden rule 14: a price, a wait, a crooked road; never a rung). */
export const MEET = {
    wait: [1, 2],                // played days to the honest slot (seeded by the week: some weeks he's busier)
    fund: 180,                   // ☕ "for the scheduling fund" — today, a sink (≈ 11 min of the bar, 951/h: the price of not waiting a day or two)
    risk: 0.22, grow: 0.12, cap: 0.85,    // …the chance it comes out (a story about HER through power's door); grows with use
};

/** Asking her what's going on: a leaky one talks (dirt → features/scandal), a loyal one doesn't. Her patience: once she's
 *  said something today, she's said enough ("I've said too much already"). A peek at the desk: a sharp one notices. */
export const TALK = { spill: 1.0, peekCaught: 0.75 };

/** Hiring her own (when Lulu is a boss: a shop, a route, the mayor's office, a listed company, a CEO). `wage` a played day
 *  (a sink, paid from her pocket; can't pay → she walks). */
export const CANDIDATES = [
    { id: "blumi", name: "Blumi Katz", leak: 0.12, sharp: 0.85, wage: 85, line: "I keep a list of my lists. I don't talk about the lists." },
    { id: "zissy", name: "Zissy Pollak", leak: 0.55, sharp: 0.7, wage: 60, line: "I know EVERYBODY. Everybody knows me. That's the job, no?" },
    { id: "henny", name: "Henny Rubin", leak: 0.25, sharp: 0.35, wage: 40, line: "I'm very loyal. I'm also very… where did I put my glasses?" },
    { id: "shprintza", name: "Shprintza Wolf", leak: 0.75, sharp: 0.9, wage: 70, line: "I notice things. Then I tell people. I mean I tell YOU. Mostly you." },
    { id: "goldie", name: "Goldie Berger", leak: 0.08, sharp: 0.55, wage: 65, line: "What happens in the office stays in the office. Also my lunch. Don't touch my lunch." },
    { id: "raizy", name: "Raizy Fish", leak: 0.4, sharp: 0.5, wage: 50, line: "Typing, filing, answering, lying for you a little — included." },
];
export const HIRE = {
    show: 3,                     // candidates on the agency's list this played week
    raise: 15,                   // a raise (a played day): loyalty up
    raiseLeak: 0.15,             // …the leak it takes off (never below `floor`)
    floor: 0.04,
    leakDay: 0.09,               // a played day: leak × this × her crooked level (0–3) → she sells your calendar to the paper
    quitLeak: 0.5,               // let go: a leaky one may talk on the way out (× leak)
    books: 0.6,                  // a sharp one notices the route helper's skim (× sharp) — the books
};

export const LINES = {
    // at the door
    ask: (n, of) => `${n}: "Yes? You want ${of}? Everybody wants ${of}. What's it about?"`,
    rows: {
        meet: "📅 Get on the mayor's calendar",
        meetNow: "📅 He'll see me now",
        talk: "🗞️ Ask how his week's going",
        peek: "👀 Read the desk while she's on the phone",
        other: "Something else",
        nah: "Not now",
    },
    meetAsk: (days, fund) => `"He's very busy. Next opening: ${days === 1 ? "tomorrow" : "in " + days + " days"}. Or — there's the scheduling fund. ${fund}, and he's free right after lunch. People talk, though."`,
    meetOpts: (days, fund, odds) => [`🗓️ Book the slot (${days === 1 ? "tomorrow" : days + " days"})`, `☕ ${fund} for the scheduling fund · ${odds}`, "Not now"],
    booked: d => `"Written in. In pen. ${d === 1 ? "Tomorrow" : "In " + d + " days"} — come to City Hall and I'll walk you in."`,
    bought: "\"Lovely. He'll see you right now. I'll pretend I didn't see that envelope. I saw it.\"",
    notYet: d => `"Your slot is ${d === 1 ? "tomorrow" : "in " + d + " days"}. He's busy. I'm busy. Everybody's busy."`,
    nowIn: "\"He'll see you now. Five minutes. He says three.\"",
    meetDone: "\"Next time, book. Or don't. I'll be here either way.\"",
    spill: (n, what) => `${n}, quietly: "You didn't hear it from me — ${what}. You didn't hear it from ANYBODY."`,
    loyal: ["\"His week is fine. Everybody's week is fine. Next.\"", "\"I don't gossip. I file.\"", "\"If you want news, there's a newspaper. Across the street. Usually.\""],
    dry: "\"Nothing new. He's been very boring this month. I'm almost worried.\"",
    said: "\"I've said too much already today. Come back tomorrow, I'll say too much again.\"",
    peekOk: "She turns to the phone. A folder on the desk, open. You read fast.",
    peekCaught: n => `${n}: "EXCUSE me. That's the mayor's. Out of my sight before I call somebody who carries a clipboard."`,
    cold: n => `${n} doesn't look up. "Busy."`,
    shabbos: "\"Shabbos. Nobody's here. Not even me, and I'm always here.\"",
    // her own
    row: "🗂️ Your secretary",
    rowNone: "Hire someone to keep your calendar",
    agency: "The Kvetch Temp Agency sends three this week:",
    hire: c => `Hire ${c.name} · ${c.wage} a day`,
    hired: c => `${c.name} starts tomorrow. Actually today. She's already here. She brought a plant.`,
    raise: n => `💵 A raise (+${n} a day)`,
    let: n => `Let ${n} go`,
    raised: n => `${n}: "For me? …I'll guard your calendar with my LIFE. Well. With my stapler."`,
    gone: n => `${n} packs her plant. "It was an honour. Mostly."`,
    walked: n => `${n} walked out: two days unpaid. She took the stapler.`,
    leaked: n => `${n.toUpperCase()}'S OWN SECRETARY: "I JUST KEEP THE CALENDAR. THE CALENDAR IS VERY INTERESTING."`,
    leakedOut: n => `FORMER SECRETARY TELLS ALL ABOUT ${n.toUpperCase()}. "ALL" TURNS OUT TO BE A LOT.`,
    calendar: "Your calendar",
    nothing: "Nothing on the calendar. She's alphabetising the plant.",
    trait: c => (c.sharp >= 0.7 ? "Never misses a number." : c.sharp <= 0.4 ? "Misplaces things. Sometimes the things are important." : "Gets things done.") + " " + (c.leak >= 0.5 ? "Knows everybody. Talks to everybody." : c.leak <= 0.15 ? "A vault." : "Mostly discreet."),
    books: (h, n) => `📒 The books: ${h} is short about ${n} since your last visit.`,
};
