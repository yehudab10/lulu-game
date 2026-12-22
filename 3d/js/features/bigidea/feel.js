// features/bigidea/feel.js — 🏷️ THE TOWN FEELS IT (roadmap 88, step 2). PURE: from the ideas that stand + the town's numbers →
// what a price, a rent, a fare, a meter or a vote IS now, and the reason somebody says out loud. world.js hands it to the features.
//   A LAW beats the market: freeze / cut / raise / free on a price stands → its own fixed step (LAW). No law → the town's number
//   moves it a little (PER), inside BAND. Everything stays in a small band: no number is a faucet (golden rule 5; bigidearules).
import * as I from "./ideas.js";

/** Each law's step on a price. (Frozen = last month's price: she must SEE it.) */
export const LAW = { free: 0, cut: 0.75, freeze: 0.9, raise: 1.15 };
/** What a price listens to: the laws about it (the closest first), then the town's number. */
export const KEYS = {
    rent: { laws: ["rents"], num: "rents" }, food: { laws: ["groceries"], num: "food" },
    slice: { laws: ["slice", "groceries"], num: "food" }, bagels: { laws: ["bagels", "groceries"], num: "food" },
    fare: { laws: ["rides"] }, meters: { laws: ["meters"] },
};
export const PER = 0.01, BAND = [0.75, 1.2], NOTICE = 0.04;      // 1 % a point, inside BAND; below NOTICE nobody notices and nothing moves
const TUESDAY = 2;
/** Ideas that stand in this town today ("only on Tuesdays" = only on a Tuesday; day: 0 Sunday … 6). The newest first. */
export const laws = (runs, town, day) => (runs || []).filter(r => r && r.st === "stands" && r.idea && I.WHERE[r.idea.where] && I.WHERE[r.idea.where].town === town && !((r.idea.opts || {}).tue && day !== TUESDAY));
/** The law on a price here today, or null. */
export function lawOn(runs, town, what, day) { return laws(runs, town, day).find(r => r.idea.what === what && LAW[r.idea.do] != null) || null; }
/** → { x (× on the price), do ("" | freeze | cut | raise | free | up | down), run } */
export function price(key, runs, nums, town, day) {
    const K = KEYS[key];
    if (!K) return { x: 1, do: "" };
    for (const w of K.laws) { const r = lawOn(runs, town, w, day); if (r) return { x: LAW[r.idea.do], do: r.idea.do, run: r }; }
    const n = K.num && nums ? Number(nums[K.num]) || 0 : 0, x = Math.round(Math.max(BAND[0], Math.min(BAND[1], 1 + n * PER)) * 100) / 100;
    return Math.abs(x - 1) < NOTICE ? { x: 1, do: "" } : { x, do: x > 1 ? "up" : "down" };
}
/** A till price: whole coins; free is free, anything else at least 1. */
export const coins = (n, f) => (!(n > 0) || f.x === 1 ? n : f.x === 0 ? 0 : Math.max(1, Math.round(n * f.x)));

/** The town's levers (careers/govern.js › ctx.policy.of): services she runs, laws and how safe it is. 1 = as always. */
export const SERVICE = { roads: { potholes: 1.25 }, patrol: { nightwatch: 1.25 } };
export function lever(key, runs, nums, town, day) {
    if (key === "meters") return price("meters", runs, nums, town, day).x;
    let x = 1; const S = SERVICE[key];
    if (S) for (const r of laws(runs, town, day)) if (["fund", "free"].includes(r.idea.do) && S[r.idea.what]) x = Math.max(x, S[r.idea.what]);
    return x;
}

/** How people vote about what she did to their town: → { endorse 0–2, against 0–2, mood (−100 … 100), why (a number's name) } */
const VOTE = { trust: 1, fun: 0.7, safety: 0.5, jobs: 0.5, rents: -0.8, food: -0.8, noise: -0.4, traffic: -0.4 };
export function record(nums) {
    let m = 0, top = "", best = 0;
    for (const n in VOTE) { const s = ((nums || {})[n] || 0) * VOTE[n]; m += s; if (Math.abs(s) > best) { best = Math.abs(s); top = n; } }
    m = Math.max(-100, Math.min(100, Math.round(m)));
    return { mood: m, endorse: m >= 30 ? 2 : m >= 10 ? 1 : 0, against: m <= -30 ? 2 : m <= -10 ? 1 : 0, why: top };
}

/** The chip on a price tag. */
export const TAG = { free: "FREE. ASK LULU.", cut: "PRICE CUT", freeze: "FROZEN", raise: "UP, BY LAW", up: "UP TODAY", down: "DOWN TODAY" };
/** The reason, said out loud by whoever is standing there. {who} = how it was done ("the mayor said so" …). */
export const WHY = {
    food: {
        free: ["It's free. I rang it up twice. It said free both times.", "Take it, it's free. The register's crying, but it's free."],
        cut: ["Everything's cheaper. By law. Your law. I'm smiling. This is me smiling.", "Down a quarter. I took the old tag and buried it behind the store."],
        freeze: ["The price is frozen. I put a scarf on the tag.", "Same price as last month. I'm not allowed to touch it. I keep my hands in my pockets."],
        raise: ["It went up. I only work here. I also own it. But it went up.", "More than yesterday, yes. It's the law now. I framed it."],
        up: ["Everything's dearer this week. The onions heard first.", "It's not me, it's the whole town. Even the ice is up."],
        down: ["It's cheap this week. There's a new place everybody runs to. I'm not bitter. I'm on sale.", "Prices are down. Buy two. Buy one for me."],
    },
    rent: {
        free: ["Nobody pays rent any more! I came to say thank you, and to say the sink's still broken.", "No envelope this month. You said so yourself. I've told my whole family. They're moving in."],
        cut: ["The rent's down a quarter, so here's three quarters. I counted it twice. With joy.", "Less this month. By law. I bought a lamp!"],
        freeze: ["Rent's frozen, so it's last month's envelope. I didn't even open it. It's the same envelope.", "Frozen! I taped a snowflake to the lease."],
        raise: ["It's all in there. The extra too. I counted it out loud so you'd hear.", "Up again. Fine. I'm subletting the bathtub."],
        up: ["Rents are up all over town, so it's a little more. I'm told that's good for one of us.", "Everybody's paying more. The stairs are the same stairs."],
        down: ["Rents are down all over town. I looked it up. Then I looked it up louder, for you.", "A little less this month. It's the noise. Nobody wants to live next to it."],
    },
    fare: {
        free: ["Nobody pays! Sit, sit. I don't know who's paying me. I don't want to know.", "It's free. My coin box is empty and it still rattles. It's grieving."],
        cut: ["The fare's down. Drive's the same length. I checked.", "Cheaper, by law. I took the armrests off, to be fair."],
        freeze: ["Fare's frozen. The heater also. Those are two separate things.", "Same fare as last month. It's the only thing on this bus that isn't moving."],
        raise: ["Fare went up. Don't look at me, look at the road. One of us should.", "It's more now. The extra is for the feeling of having paid it."],
    },
    meters: {
        free: ["Parking's free. Malka sits in the park now. She writes tickets to the ducks.", "No meters! I parked. Then I parked AGAIN. Just because."],
        cut: ["The meter ate half of what it used to. It looks thinner.", "A cheaper ticket. I almost said thank you."],
        freeze: ["The meters are frozen. It still takes your money. It takes it calmly.", "Same as last month at the meter. I kissed it."],
        raise: ["The meter wants more now. It made a noise like my uncle after a wedding.", "I fed the meter. It asked if there was dessert."],
    },
};
WHY.slice = Object.assign({}, WHY.food, {
    free: ["Free pizza. The line goes to Queens. You did this. Take a slice.", "It's free, so everybody wants the corner piece. There are four corners. There are ninety people."],
    freeze: ["The price of a slice is frozen. The slice is hot. It confuses people.", "Same price as last month. I cut them a little more emotionally."],
});
WHY.bagels = Object.assign({}, WHY.food, {
    free: ["Free bagels! A man took forty. He said they're for the hole.", "It's free. I'm only charging for the hole. That's a joke. I cried when I made it up."],
    freeze: ["Bagels are frozen. The PRICE, sweetheart. The price.", "Frozen price, warm bagel. Don't put it in your pocket, it's a warm bagel."],
});
/** One line of it (n = which one) or "". */
export const why = (key, f, n = 0) => { const L = f && f.do && WHY[key] && WHY[key][f.do]; return L ? L[Math.abs(n | 0) % L.length] : ""; };

/** THE SIGN IN THE STREET for an idea: [the big line, the small line] — a question while people fight over it, the law once it
 *  stands. "" = no sign (a rumour has none: that's what makes it a rumour). */
const NOUN = { slice: "SLICES", rides: "CAR SERVICE" };
export function signOf(run, town) {
    const i = run.idea, T = I.WHAT[i.what], tue = (i.opts || {}).tue ? " ON TUESDAYS" : "", n = NOUN[i.what] || T.card.replace(/^(A|An|The) /, "").toUpperCase();
    if (T.kind === "rumour" || !(run.st === "on" || run.st === "stands")) return null;
    if (run.st === "on" && i.do === "throw") return [n, "TODAY. NOBODY KNOWS WHY. COME."];
    if (run.st === "on") return [`${I.DO[i.do].word} ${I.thing(i).toUpperCase()}${tue}?`, run.by ? `ASKS ${String(run.name).toUpperCase()}${run.pn ? ` & ${run.pn.toUpperCase()}` : ""}. SAY YES OR NO.` : run.pn ? `ASK LULU & ${run.pn.toUpperCase()}. BRING A CHAIR.` : "TOWN MEETING TONIGHT. BRING A CHAIR."];
    return {
        freeze: [`${n} FROZEN${tue}`, "SAME AS LAST MONTH. NOT ONE COIN MORE."], cut: [`${n}: DOWN${tue}`, "A QUARTER LESS. BY LAW."],
        raise: [`${n}: UP`, "COMPLAINTS: THURSDAY, 4:00 TO 4:05."], free: [`FREE ${(T.free || T.bare).replace(/^(a|an|the) /, "").toUpperCase()}${tue}`, T.cost > 300 ? "YES, REALLY. YES, YOU TOO." : "ONE EACH. LIPA, THIS MEANS YOU."],
        ban: [`NO ${T.bare.toUpperCase()}${tue}`, `NOT IN ${town.toUpperCase()}. NOT EVEN A SMALL ONE.`], allow: [`${n}: ALLOWED${tue}`, "GO AHEAD. WE'LL BE OVER HERE."],
        tax: [`${n}: TAXED`, "PAY AT WINDOW 3. WINDOW 3 IS CLOSED."], guard: [`${n}: GUARDED`, "BY HESHY. UNTIL LUNCH."],
        rename: ["LULU'S " + n, "FORMERLY SOMETHING ELSE"], buy: [`${n}: SOLD`, "TO LULU. ON PURPOSE."], close: [`${n}: CLOSED`, "THEY TOOK THE SIGN DOWN. IT WAS RUDE."],
        fund: [n, `PAID FOR BY ${run.by ? String(run.name).toUpperCase() : "LULU"}${run.pn ? ` & ${run.pn.toUpperCase()}` : ""}`], open: [n, "OPEN. WIPE YOUR FEET."],
    }[i.do] || [n, run.by ? `${String(run.name).toUpperCase()}${run.pn ? ` & ${run.pn.toUpperCase()}` : ""}'S IDEA` : run.pn ? `LULU & ${run.pn.toUpperCase()}'S IDEA` : "LULU'S IDEA"];
}
