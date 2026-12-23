// features/apps/sdktable.js — 📲 THE SDK TABLE: every game function an app may call (roadmap 63). PURE (no imports): the
// game (sdk.js adds the code behind each row), the Book in the Workshop, 3d/docs/apps-sdk.md (scripts/apps-sdk-doc.js) and
// node tests all read THIS list, so the documentation cannot drift from the game.
//
// THE RULES OF THE TABLE (plan §5 — a test holds each one):
//   • within SDK_VERSION 1 rows are only ADDED; what a row gives back never changes shape once it has shipped
//   • every row gives back plain copies (numbers, text, yes / no, lists, records) and NOTHING when its feature is off,
//     absent abroad or missing in a party — it never throws
//   • reads are read-only. The few `act` rows change something she can see, only from her own press, one a press
//   • NEVER a row for: coins in or out, items, the save, the law's state, another player, chat, the internet, links,
//     files, photos, the microphone, real location, the clipboard, anything native
//     (another player — THE WALL RULE, the one exception, roadmap 64's decision 19: a row may give what the game itself
//     already shows any player standing in that town — the displayed name of a player who ran for / holds an office,
//     shares in whole percent. Never an id, online / last-seen, a place, coins, a record. Plan §5.)
//
// A row: name · min / max arguments · perm (the group she is asked about; none = public world facts) · tier (the Kumquat
// model it needs: 1 = 7, 2 = 7 Pro, 3 = Ultra) · act · since (SDK version) · gives (the shape) · doc (one line) · eg.
export const SDK_VERSION = 1;

/** The groups she is asked about when she adds an app ("what it can see"). name / line are shown to the PLAYER ("you"). */
export const PERMS = {
    place: { name: "Where you are", icon: "pin", line: "The town you're in and whether you're driving or on foot." },
    map: { name: "Your map", icon: "map", line: "The places on your Map and how far they are. It can set your ping when you tap." },
    cars: { name: "Your cars", icon: "car", line: "Your cars, where each one is and how much fuel it has." },
    wallet: { name: "Your wallet (looking only)", icon: "coin", line: "How many coins you have. It can never spend, move or add any." },
    day: { name: "Your errands and jobs", icon: "list", line: "What you said you'd do for people, and the side jobs on offer." },
    record: { name: "Your record", icon: "badge", line: "Stars, license points, tickets and what you owe City Hall." },
    property: { name: "Your property", icon: "home", line: "The homes and shops you own." },
    progress: { name: "Your progress", icon: "trophy", line: "Badges and your standing in town." },
    work: { name: "Your work", icon: "jobs", line: "The jobs you hold, your shift, and your calls and pay today. Looking only." },
};

export const SDK_ROWS = [
    // — the world: public facts, no question asked —
    { name: "world.time", min: 0, max: 0, since: 1, gives: "{ hour, minute, text, night }", doc: "The time in the game right now.", eg: 'text "It is " .. world.time().text' },
    { name: "world.weather", min: 0, max: 0, since: 1, gives: '"clear" | "rain" | "fog" | "snow"', doc: "The weather right now.", eg: 'if world.weather() == "rain" then' },
    { name: "world.date", min: 0, max: 0, since: 1, gives: "{ day, month, year, weekday, weekdayName, hebrew, shabbos, yomtov, friday, holiday }", doc: "Today on her own calendar, with the Hebrew date.", eg: "text world.date().hebrew" },
    { name: "world.fuel", min: 0, max: 0, since: 1, gives: 'list of { place, name, kind ("gas" | "charge"), far, fits, full, fill }', doc: "Every gas pump and charger she knows. fits: the car she's driving can use it. full / fill: coins for a full tank from empty / to fill it up right now (the price follows her car, not the pump).", eg: 'for each s in list.where(world.fuel(), "fits", true) do' },
    { name: "world.coach", min: 0, max: 0, since: 1, gives: "{ running, why, price, stops: list of { town, name, to, leavesIn, boarding } }", doc: "The Mazel Trails coach: is it running, the fare, and when the next one leaves each stop (seconds).", eg: "for each s in world.coach().stops do" },
    { name: "world.flights", min: 0, max: 1, since: 1, gives: "list of { no, from, to, time, gate, note }", doc: 'Flights on sale from JFK ("out", the default) or home from Israel ("back").', eg: 'for each f in world.flights("out") do' },
    { name: "phone.model", min: 0, max: 0, since: 1, gives: "{ name, tier }", doc: "Which Kumquat she is holding (tier 1 = the 7, 2 = the 7 Pro, 3 = the Ultra).", eg: "text phone.model().name" },
    { name: "radio.stations", min: 0, max: 0, since: 1, gives: "list of { id, name, tag, on }", doc: "The car radio's stations and which one is on.", eg: "for each s in radio.stations() do" },
    // — her things: she is asked first —
    { name: "me.place", min: 0, max: 0, perm: "place", since: 1, gives: "{ town, townName, street, region, onFoot, driving, inside, home }", doc: "Where she is right now.", eg: 'text "You are in " .. me.place().townName' },
    { name: "map.places", min: 0, max: 1, perm: "map", since: 1, gives: "list of { id, name, kind, about, area, far }", doc: 'The places on her Map (all of them, or one kind: "shops", "town", "help", "mine"). far is in meters.', eg: 'for each p in map.places("shops") do' },
    { name: "map.far", min: 1, max: 1, perm: "map", since: 1, gives: "number (meters) or nothing", doc: "How far a place is along the way there.", eg: "text map.far(p.id) .. \" m\"" },
    { name: "map.pinged", min: 0, max: 0, perm: "map", since: 1, gives: "a place id or nothing", doc: "The place her ping is on.", eg: "if map.pinged() == p.id then" },
    { name: "cars.list", min: 0, max: 0, perm: "cars", since: 1, gives: "list of { id, name, where, kind, town, fuel, dirt, dents, impounded, driving }", doc: "Her cars. fuel and dirt are 0 to 100.", eg: "for each c in cars.list() do" },
    { name: "wallet.coins", min: 0, max: 0, perm: "wallet", since: 1, gives: "number", doc: "How many coins are in her pocket. Looking only.", eg: 'text wallet.coins() .. " coins"' },
    { name: "wallet.bank", min: 0, max: 0, perm: "wallet", since: 1, gives: "{ open, balance, owed }", doc: "Her bank account, if she has one. Looking only.", eg: "text wallet.bank().balance" },
    { name: "day.errands", min: 0, max: 0, perm: "day", since: 1, gives: "list of { id, text, done, progress, total }", doc: "The errands and favors she said yes to (none: an empty list).", eg: "for each e in day.errands() do" },
    { name: "day.jobs", min: 0, max: 0, perm: "day", since: 1, gives: "list of { id, name, about, on }", doc: "The side jobs on offer and the one she's doing.", eg: "for each j in day.jobs() do" },
    { name: "record.stars", min: 0, max: 0, perm: "record", since: 1, gives: "number (0 to 5)", doc: "How wanted she is right now.", eg: "if record.stars() > 0 then" },
    { name: "record.points", min: 0, max: 0, perm: "record", since: 1, gives: "{ points, limit, suspended, daysLeft }", doc: "The points on her license.", eg: 'text record.points().points .. " of " .. record.points().limit' },
    { name: "record.tickets", min: 0, max: 0, perm: "record", since: 1, gives: "list of { where, fine, stage, mph, limit, owed }", doc: "Her speed-camera tickets.", eg: "for each t in record.tickets() do" },
    { name: "record.bills", min: 0, max: 0, perm: "record", since: 1, gives: "list of { what, amount, kind }", doc: "What she owes City Hall, bill by bill.", eg: 'text list.sum(record.bills(), "amount")' },
    { name: "property.homes", min: 0, max: 0, perm: "property", since: 1, gives: "list of { id, address, town, kind, rooms, owed }", doc: "The homes she owns, and what is left on each mortgage.", eg: "for each h in property.homes() do" },
    { name: "property.shops", min: 0, max: 0, perm: "property", since: 1, gives: "list of { id, name, town, kind, how, missed }", doc: "The shops she runs.", eg: "for each s in property.shops() do" },
    { name: "me.progress", min: 0, max: 0, perm: "progress", since: 1, gives: "{ badges, badgesTotal, standing, rung }", doc: "Her badges and her standing in town.", eg: "text me.progress().standing" },
    // — her work (roadmap 64: features/careers gives the code, careers/apps.js) —
    { name: "job.roles", min: 0, max: 0, perm: "work", since: 1, gives: "list of { role, name, rank, rankName, place, days, onShift }", doc: "The jobs she holds. rank goes 1 to 5; place is her workplace on the Map (map.ping it); days since she joined.", eg: "for each j in job.roles() do" },
    { name: "job.shift", min: 0, max: 0, perm: "work", since: 1, gives: "{ role, place, calls, done, endsIn } or nothing", doc: "Her shift right now: how many calls, how many done, seconds left. Nothing when she's off.", eg: "if job.shift() then" },
    { name: "job.calls", min: 0, max: 0, perm: "work", since: 1, gives: "list of { id, kind, name, done, now, far, place }", doc: "The calls on her shift. now: the one she's on (far: meters to it). place: a Map place, or nothing for a house call.", eg: 'for each c in list.where(job.calls(), "done", false) do' },
    { name: "job.ledger", min: 0, max: 0, perm: "work", since: 1, gives: "{ shifts, paid, cap, capLeft }", doc: "Her shifts and job pay today, and how much more the jobs can pay today. Looking only.", eg: 'text job.ledger().capLeft .. " left today"' },
    // — the few things an app can DO: only from her own press, one a press —
    { name: "map.ping", min: 1, max: 1, perm: "map", act: true, since: 1, gives: "true or false", doc: "Put her ping on a place (the same ping as her Map's).", eg: "map.ping(p.id)" },
    { name: "map.clear", min: 0, max: 0, perm: "map", act: true, since: 1, gives: "nothing", doc: "Take her ping off.", eg: "map.clear()" },
    { name: "radio.play", min: 1, max: 1, act: true, since: 1, gives: "true or false", doc: "Switch the car radio to a station.", eg: 'radio.play("simcha")' },
    { name: "sound.play", min: 1, max: 1, since: 1, gives: "nothing", doc: 'Play one of the phone\'s own little sounds: "pick", "tick", "coin", "ping", "reward", "nope", "msg", "start".', eg: 'sound.play("reward")' },
];

/** Pip itself, in words: [what you write, what it means] ({timers} = lang.js › LIMITS.timers). The Book and the docs read it. */
export const LANG_DOCS = [
    ['`app "Name"`', "The first line of every app. Then, if you like: `icon \"car\" \"#4A90D9\"` and `about \"One sentence.\"`"],
    ["`var count = 0`", "A variable. At the top of the app it lives as long as the app is open; inside a block it lives in that block."],
    ["`count = count + 1`", "Change it. Also `person.name = \"Lulu\"` and `scores[2] = 10` (lists start at 1)."],
    ['`"text"`, `12.5`, `true` / `false`, `nothing`', "Text, numbers, yes / no, and nothing at all."],
    ['`[1, 2, 3]`, `{ name = "Lulu", age = 9 }`', "A list, and a record (named parts: `r.name` or `r[\"name\"]`)."],
    ["`+ - * / %`, `..`", "Sums, and `..` joins text: `\"Lap \" .. n`"],
    ["`== ~= < <= > >=`, `and or not`", "Comparing. `a and b or c` picks b when a is true, else c. Only `false` and `nothing` count as no."],
    ["`#things`", "How many are in a list (or letters in a text)."],
    ["`if … then … elseif … else … end`", "Choosing."],
    ["`for each x, i in things do … end`", "Once for each thing (i is its place: 1, 2, 3…). The `, i` is optional."],
    ["`for i = 1, 10 do … end`", "Counting (a third number is the step). `while … do … end` repeats while something is true; `break` leaves a loop."],
    ["`function double(x) … return x * 2 … end`", "Your own function, at the top of the app."],
    ["`screen main … end`", "A screen. `main` is the first one. A screen can take things: `screen detail(item)`."],
    ["`go detail(item)`, `back`", "Under a button: open another screen, or go one back. (The phone's own Back does the same.)"],
    ["`on open … end`, `on close … end`", "Runs once when the app opens / closes."],
    ["`every 1 do … end`", "Runs again and again, that many seconds apart, while the app is on screen (up to {timers} timers)."],
    ["`after 2 do … end`", "Under a button: runs once, that many seconds later."],
    ["`-- a note`", "A note for whoever reads the app. Pip skips it."],
];

/** What can stand on a screen (lang.js › UI), in words: [how it is written, what it is]. The Book and the docs read it. */
export const PART_DOCS = {
    title: ['title "Shopping"', "The name on top of this screen (the app's own name when there is none)."],
    text: ['text "Hello", "big"', "A line of words. Styles (mix them): dim, big, huge, good, bad, warn, center, right, bold."],
    button: ['button "Add", "primary" do … end', "A button. Styles: primary, danger, quiet, small. Or jump straight to a screen:  button \"More\" -> details"],
    row: ['row "Milk", "2 left", "12" do … end', "A list row: a name, a smaller line under it, a word on the right. With `do … end` or `-> screen` it can be tapped."],
    input: ['input name, "Your name"', "A text box that fills the variable. The hint shows while it is empty."],
    number: ["number count, 0, 10, 1", "A − / + stepper for a number variable: lowest, highest, step."],
    toggle: ['toggle loud, "Sound"', "An on / off switch for a yes / no variable."],
    slider: ["slider speed, 0, 100, 5", "A bar with − / + for a number variable: lowest, highest, step."],
    pick: ['pick size, ["S", "M", "L"]', "A row of chips: the variable becomes the one she taps."],
    progress: ["progress done, total", "A bar, filled done / total (just one number = 0 to 1)."],
    icon: ['icon "car", "#4A90D9"', "A big drawn picture on a colored tile (the picture names: the list at the bottom)."],
    space: ["space", "A little gap."],
    line: ["line", "A thin line across."],
    columns: ["columns 3 do … end", "Puts the things inside it side by side, that many across (a keypad, a board)."],
};

/** The language's own library (lang.js › CORE): no permission, works anywhere. Only its documentation lives here. */
export const CORE_DOCS = [
    ["math", "floor(x) · ceil(x) · round(x, digits) · abs(x) · sqrt(x) · min(a, b) · max(a, b) · clamp(x, low, high) · random() / random(n) / random(a, b) · pi()"],
    ["string", "len(s) · upper(s) · lower(s) · trim(s) · sub(s, from, to) · find(s, part) · has(s, part) · replace(s, a, b) · rep(s, n) · split(s, sep) · num(s) · fmt(n, digits) · pad(s, width, with)"],
    ["list", "len(xs) · add(xs, v) · insert(xs, place, v) · remove(xs, place) · clear(xs) · has(xs, v) · find(xs, v) / find(xs, part, v) · where(xs, part, v) · pluck(xs, part) · sort(xs, part, \"desc\") · reverse(xs) · shuffle(xs) · slice(xs, from, to) · join(xs, sep) · sum(xs, part) · range(a, b) · keys(record)"],
    ["store", "get(name, otherwise) · set(name, value) · remove(name) · keys() — what the app remembers on her phone between visits"],
    ["time", "now() — seconds since the app was opened (for stopwatches and games)"],
    ["(plain)", "len(x) · str(x) · num(x) · type(x)"],
];
