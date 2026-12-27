// features/space/moon/jar-rules.js: 🫙✍️ may this note go into a jar? One file for both sides: the paper asks it while she writes, the relay (server/moonjars.mjs) asks the SAME file and is the one that decides. Pure.
//
//   noteWhy(text) → "" or a reason: "empty" | "long" | "letters" | "words" | "mean" | "link" | "numbers" | "place" | "person" | "asks" | "coins"     say(reason) → the friendly line     tidyNote(text)
//
//  First the game's own filter for typed text (apps/groverules.js › prose, with the username's word lists). The Grove has a reviewer behind it and shows "idiot" to them; here a stranger opens the jar, often a child, and nobody has read it
//  before. So this adds what a note to a stranger needs: words cut in two ("sh it"), a number said in words, an address, a meeting, a name and an age, a sentence meant to hurt. When in doubt it says no: she has her text and changes it.
//  What still gets past it stands in 3d/docs/next/ci-moon-s.md; that is what the reports are for. Every pattern runs over a stranger's text of at most 140 signs: nothing in here may take long.
import * as A from "../../accounts/rules.js";
import { prose, seen, tokens, rude, DIG } from "../../apps/groverules.js";
import { NOTE } from "./jar-data.js";

/** Small pictures a phone's keyboard offers that can only be meant kindly. */
const PICS = ["❤️", "❤", "💛", "💙", "💚", "💜", "🧡", "🩷", "♥️", "🙂", "😀", "😃", "😄", "😁", "😂", "🤣", "😊", "😎", "🤗", "😴", "🥳", "🤩", "😋", "👋", "👍", "🎉", "🌙", "🌕", "🌝", "🌍", "🌎", "🌏", "⭐", "🌟", "✨", "🚀", "🛸", "🥒", "🫙", "🍬", "🐔", "🐥", "🦆", "🧦", "🪨", "🎈"];
const PIC = new RegExp(PICS.slice().sort((a, b) => b.length - a.length).join("|"), "gu");
const PLAIN = /^[A-Za-z0-9\u00c0-\u00d6\u00d8-\u00f6\u00f8-\u00ff \n'"\u2018\u2019\u201c\u201d.,!?&():;\u2026\u2013\u2014+%-]*$/;

/** As it is kept: no spaces at the ends, one between words, at most six lines. */
export const tidyNote = s => String(s == null ? "" : s).replace(/\r\n?/g, "\n").replace(/[ \t\u00a0]+/g, " ").replace(/ ?\n ?/g, "\n").replace(/\n{2,}/g, "\n").trim().split("\n").reduce((a, l, i) => a + (i ? (i < 6 ? "\n" : " ") : "") + l, "");
/** Characters as she counts them (a picture is one). */
export const size = s => [...String(s).replace(PIC, "*")].length;

// ── words ──
const sq = w => w.replace(/(.)\1+/g, "$1"), ear = w => w.replace(/ph/g, "f").replace(/ck/g, "k").replace(/q/g, "k").replace(/z/g, "s").replace(/v(?=[ck])/g, "u");
/** Not for a stranger's jar, though the Grove shows them to its reviewer; and spellings the name list doesn't have. */
const NOTHERE = ["kill", "killer", "killed", "killing", "murder", "murderer", "die", "gun", "bomb", "drug", "hell", "damn", "dammit", "dumb", "stupid", "ugly", "loser", "idiot", "beer", "vodka", "whiskey", "drunk", "weed", "vape", "cannabis", "marijuana", "simp", "xxx", "password", "passcode"];
const MORE = ["btch", "bich", "biotch", "beyotch", "sht", "shite", "sheit", "dck", "fuc", "fuk", "fuker", "fcuk", "fuq", "fck", "fuxk", "fuhk", "fawk", "fking", "azz", "arsehole", "cuck", "prick", "wank", "skank", "slag", "tard", "titty", "boner", "schlong", "shmuck", "putz", "nig", "nigs", "niga", "niggah", "negroes", "chinky", "kyke", "sheeny", "shvartze", "schvartze", "gypo", "tranny", "trannies", "paedo", "paedophile", "pedos", "hamas", "hezbollah", "intifada", "nazism", "genocide", "sexting", "nudes", "sexual", "horney", "kinky", "unalive", "selfharm", "molester", "raping", "rapey", "pervert", "perv", "seggs", "secks", "smex", "sewerslide", "milfs",
    // (other languages that people here swear in, in English letters; the worst of each, not a dictionary)
    "puta", "puto", "mierda", "cabron", "pendejo", "pendeja", "chinga", "chingar", "chingada", "verga", "culo", "merde", "putain", "salope", "connard", "scheisse", "scheiss", "scheise", "arschloch", "fotze", "kurwa", "blyat", "blyad", "suka", "cyka", "pizdec", "zona", "sharmuta", "sharmouta", "kusemek", "kusemak", "kosomak", "zayin", "lehizdayen", "hizdayen", "manyak", "drek",
    // (real politics stays on Earth)
    "trump", "biden", "kamala", "putin", "netanyahu", "maga", "palestine", "gaza", "zionist"];
/** The few that get a letter swapped more than any other: f0ck, fxck, shlt, niggr. */
const CORE = /^(?:mother)?f[uo0xvyjw]+c?k+(?:s|a|er|ers|in|ing|ed|u|you|off)?$|^(?:bull)?sh[ijl1y!]+t+(?:s|y|ty|ter)?$|^n+[il1jy!e]*g+[aeu]?[rh]+s?$|^n+[il1jy!]+g{2,}\w{0,3}$|^b[ie]+t+ch\w{0,2}$|^c[vu]+nt+s?$|^d[il1]+ck?(?:s|head)$/;
const HARD = new Set(A.WORDS.rude.concat(A.WORDS.rudeWords, MORE).filter(w => !["fat", "balls", "butt", "fart", "dead", "death", ...NOTHERE].includes(w)));
const MILD = new Set(NOTHERE), EAR = new Set([...HARD].map(ear)), ONE = new Set([...HARD].filter(w => sq(w) === w && w.length >= 3)), FINE = new Set(["annal", "annals", "niger", "nigh", "fox", "fork", "folk", "as", "coin", "coins"]);
const COMMON = new Set("a i an as at am al be by do go he hi if in is it me my no of oh ok on or so to up us we ah um pen men ten and any are but can did for get got had has her him his how its let lot may new not now off old one our out own put ran red run saw say see she sit six ski sky sun tea the too top two use was way who why won yes yet you all ate ago ask bad big boy buy car cat day dog eat egg end far few fly fun hot ice job key kid leg let lid man map mud nut pie pig pop pot rim sea set shy sir son tin toe toy try tub van wet win zoo ant arm art bag bat bed bee box bus cap cow cry cup cut dry ear eye fan fig fit fix fog fox gas gum hat hay hen hit ham jam jar jet lap law lay leaf led lie lip log low mix mom nap net oak oil pan pat paw pay pea pet pin row rub rug sad sat shoe tag tan tax tie tip tow vet wax web wig wow".split(" "));
const letters = w => { let s = ""; for (const c of w.toLowerCase()) s += c === "6" ? "g" : c === "2" ? "z" : DIG[c] || c; return s.replace(/[^a-z]/g, ""); };
const BACK = new Set(["fuck", "shit", "bitch", "nigger", "nigga", "cunt", "penis", "pussy", "asshole", "whore", "slut", "nazi", "hitler", "faggot", "rape", "sex", "dick"]);
const bad = w => { if (!w || FINE.has(w)) return false; if (CORE.test(w)) return true; const one = sq(w); return HARD.has(w) || HARD.has(w.replace(/s$/, "")) || EAR.has(ear(w)) || ONE.has(one) || ONE.has(one.replace(/s$/, "")) || one.includes("fuck") || w.includes("nigga") || BACK.has([...w].reverse().join("")); };
/** Its pieces: letters and digits together, in order (an apostrophe holds a word together). */
const pieces = t => t.replace(/['\u2018\u2019]/g, "").split(/[^a-z0-9!]+/).map(w => w.replace(/^!+|!+$/g, "")).filter(Boolean);
/** Neighbors put together again, two to seven of them, when they aren't all ordinary words ("sh it", "s hi t"; but not "a pen is", "go ok") */
function joined(P, hit) { for (let i = 0; i < P.length; i++) { let s = letters(P[i]), plain = COMMON.has(P[i]); for (let k = 1; k < 7 && i + k < P.length && s.length < 12; k++) { s += letters(P[i + k]); plain = plain && COMMON.has(P[i + k]); if (!plain && hit(s)) return true; } } return false; }

// ── meant to hurt, meant to frighten, not for a child ──
const YOU = "(?:you|u|ya|yourself|urself|your self|ur self)";
const MEAN = new RegExp([
    `\\b(?:hate|despise|kill|killing|hurt|hurting|cut|hang|shoot|stab|beat|punch|strangle|burn) (?:all of |all the |all |each of )?(?:${YOU}|myself|him|her|them)\\b`,
    `\\b(?:nobody|no one|no1|noone|everyone|everybody|who) (?:even |really |would |will |ever )*(?:likes?|loves?|wants?|cares about|misses|hates?|laughs at) ${YOU}\\b`,
    `\\b(?:you|u|your|ur|youre)(?: are| r| all| guys| people| just| such| so| really| a| an| the| look| looks| like| is| and| face| mother| mom| mama| ima| family)* (?:fat|fatty|trash|garbage|worthless|useless|disgusting|pathetic|freaks?|creeps?|pigs?|dead|worst|suck|sucks|stink|stinks|losers?|joke|failure|mistake|crazy|psycho|retarded|smelly|lame|cringe|hideous)\\b`,
    "\\b(?:you are|youre|u r|ur) (?:a |just |an )?(?:nothing|nobody|not (?:smart|pretty|wanted|loved|welcome|good enough|funny))\\b|\\b(?:you|u) (?:should|will|would|can|do) ?(?:not|never|nt) (?:be alive|exist|have (?:any )?friends|be loved|matter|belong)\\b|\\bjump off (?:a|the|of)\\b|\\b(?:off|cut|slit) (?:your|ur|my) ?(?:self|wrists?|throat|arms?)\\b|\\boff yourself\\b|\\bwrists\\b|\\btake off (?:your|ur) helmet\\b|\\boutside (?:your|ur) (?:house|door|window|room)\\b|\\b(?:will|ill|gonna|going to|must) (?:end|find|get|hurt|catch|track) (?:you|u)\\b",
    "\\bshut (?:up|it|your)\\b|\\bdrop dead\\b|\\bgo (?:away and )?die\\b|\\bend (?:your|ur|my) (?:life|self)\\b|\\bgo to hell\\b|\\bsuck (?:my|it|on|this|deez)\\b|\\bdeez nuts\\b|\\b(?:lick|touch|bite|kiss) my\\b|\\bf+ ?(?:u|you|off|this|that|ing)\\b|\\beff (?:you|off)\\b|\\bson of a b\\b|\\bpiece of (?:s|crap)\\b|\\bscrew (?:you|u|off)\\b|\\bup yours\\b|\\bmiddle finger\\b",
    "\\bi know where (?:you|u)\\b|\\bwatch(?:ing)? (?:your back|you sleep|you)\\b|\\b(?:coming|come) (?:for|after|to get) (?:you|u)\\b|\\bgonna (?:get|find) (?:you|u)\\b|\\b(?:you|u|youll|you will) (?:will |gonna |are going to |going to )?(?:regret|be sorry|pay for this)\\b",
    "\\bdeath to\\b|\\bgas the\\b|\\briver to the sea\\b|\\bwhite power\\b|\\b(?:hate|dirty|filthy|stupid|ugly|smelly|cheap|greedy|evil|kill|no|damn) (?:all )?(?:the )?(?:jews?|yids?|arabs?|muslims?|christians?|goyim|goys?|blacks?|whites?|asians?|chinese|mexicans?|indians?|israelis?|palestinians?|immigrants?|gays?|gypsies|girls|women|boys)\\b|\\b(?:jews|yids|arabs|muslims|christians|goyim|blacks|whites|asians|chinese|mexicans|indians|israelis|palestinians|immigrants|gays) (?:are|r|suck|stink|should|must|did|control|run|own)\\b",
    "\\bhow old (?:are|r) (?:you|u)\\b|\\b(?:are|r) (?:you|u) (?:a )?(?:girl|boy|alone|single|home alone|cute|hot)\\b|\\b(?:boy|girl) ?friend\\b|\\b(?:send|show|trade|swap) (?:me |us )?(?:a |your |ur |some )?(?:pics?|pictures?|photos?|selfies?|nudes?|vids?|videos?)\\b|\\bkiss (?:me|you|u)\\b|\\bdo(?:nt| not) tell (?:your|ur|any\\w*|mom|mommy|ima|mama|dad|daddy|tatty|the (?:teacher|police|cops|grown)|a (?:teacher|parent|grown))\\b|\\bhook up\\b|\\bnetflix and chill\\b|\\bplay with me alone\\b|\\bsend (?:me )?feet\\b|\\bvote (?:for|against)\\b|\\bour (?:little )?secret\\b|\\bkeep (?:it|this) (?:a )?secret\\b|\\bcute (?:girl|boy)s?\\b|\\bwhat are (?:you|u) wearing\\b",
].join("|"));

// ── how one would find her ──
const NUM = { zero: "0", oh: "0", one: "1", two: "2", three: "3", four: "4", five: "5", six: "6", seven: "7", eight: "8", nine: "9", ten: "10", eleven: "11", twelve: "12", thirteen: "13", fourteen: "14", fifteen: "15", sixteen: "16", seventeen: "17", eighteen: "18", nineteen: "19", twenty: "2", thirty: "3", forty: "4", fourty: "4", fifty: "5", sixty: "6", seventy: "7", eighty: "8", ninety: "9", uno: "1", dos: "2", tres: "3", cuatro: "4", cinco: "5", seis: "6", siete: "7", ocho: "8", nueve: "9", cero: "0", echad: "1", shtayim: "2", shalosh: "3", arba: "4", chamesh: "5", shesh: "6", sheva: "7", shmoneh: "8", tesha: "9" };
const NUMW = Object.keys(NUM).sort((a, b) => b.length - a.length).join("|"), EACH = new RegExp(`${NUMW}|\\d`, "g"), ORD = "first|second|third|fourth|fifth|sixth|seventh|eighth|ninth|tenth|eleventh|twelfth|thirteenth|fourteenth|fifteenth|sixteenth|seventeenth|eighteenth|nineteenth|twentieth";
/** How many digits are in it, however they are written: 917, nine one 7, 9I7, "double five" */
function digits(P) {
    let n = 0, was = 0;
    for (const w of P) {
        let k = 0; if (!w.replace(EACH, "")) k = w.match(EACH).reduce((a, x) => a + (NUM[x] || x).length, 0); else if (/\d/.test(w)) k = /^[\doilsbzgq]+$/.test(w) ? w.length : (w.match(/\d/g) || []).length; else if (w === "o" && was) k = 1;
        n += k * (was === -2 ? 2 : was === -3 ? 3 : 1); was = w === "double" ? -2 : w === "triple" ? -3 : k;
    } return n;
}
const N = `(?:\\d{1,5}[a-z]?|${NUMW})`, W3 = "(?:[a-z0-9'.]+ ){0,3}";
const PLACE = new RegExp([
    `\\b${N} ${W3}(?:st|str|rd|road|lane|ln|dr|ct|pl)\\b`, "\\b\\d{2,5} (?:[a-z0-9'.]+ ){1,2}(?:way|place|circle|square|drive|court|floor|terrace|route)\\b", "\\b(?:avenue|ave|blvd|boulevard|parkway|pkwy|turnpike|apt|zip ?code|postal code|post ?code)\\b", "\\bapartment (?:\\d|[a-z]\\b|number)",
    "(?<!\\b(?:the|this|a|an|my|your|our|that|quiet|empty|whole|every|no|sesame|down|any|one|busy|same|moon|nice|long|little)) street\\b(?<=\\w street)", `\\b(?:\\d{1,3}(?:st|nd|rd|th)|${ORD}) (?:st|street|ave|avenue|floor)\\b`, "\\b(?:east|west|e|w) \\d{1,3}(?:st|nd|rd|th)?\\b", "\\bcorner of\\b", "\\b[a-z]{3,} st\\b", "\\barea code\\b", "\\b[a-z]{2} \\d{5}\\b|\\b[01]\\d{4}\\b(?<!000)",
    "\\bi(?:m| am)? (?:live|living|stay|staying|am staying|sleep) (?:at|on|in|near|by|next|across|behind|with|over|right)\\b", "\\bmy (?:home |house |street |mailing )?address\\b|\\bmy (?:house|home|building|apartment|street|block) (?:is|s) (?:at|on|in|near|by|next|number|across|behind|the)\\b|\\bmy (?:street|school|yeshiva|camp|shul|class|teacher|bus ?stop)(?:s name)? (?:is|s|name|on|at|in|called)\\b",
    "\\bi (?:go|went|learn|study) (?:to|at|in) (?:[a-z0-9'.]+ ){0,4}(?:school|yeshiva|academy|camp|elementary|high|college|cheder|seminary|beis|bais)\\b|\\b(?:elementary|middle|high|junior high|public|day) school\\b|\\b(?:ps|jhs|p s) ?\\d{1,3}\\b", `\\b(?:\\d{1,2}(?:st|nd|rd|th)|${ORD}) grade\\b|\\bin grade\\b`,
    "\\b(?:meet|visit|find|contact|reach|call|text|phone|ring|add|follow|friend|message|msg|dm|pm|email|e-mail|join|invite) (?:me|us|my)\\b(?! (?:crazy|silly|maybe|kugel))", "\\b(?:lets|let us|we (?:can|could|should)|want to|wanna|can we) meet\\b|(?<!\\b(?:nice|good|great|lovely|happy|glad|pleased) to )\\bmeet (?:up|you|u|there|here|at|in|by|on)\\b|\\bcome (?:over|to my|to our|see me|by my|alone|visit)\\b|\\b(?:write|talk|speak|come) (?:back )?(?:to |with )?(?:me|us) (?:at|on|in)\\b|\\b(?:ask|look|wait|search|check) for (?:me|us)\\b",
    "\\b(?:at|in|by|near|outside|behind) (?:the |a )?(?:[a-z]+ )?(?:park|store|shop|bakery|library|mall|pool|pizza ?(?:shop|place|store)?|corner|station|playground|shul|school|gym|deli)\\b[^\\n]{0,40}\\b(?:tomorrow|tonight|today|sunday|monday|tuesday|wednesday|thursday|friday|motzei|after (?:school|shul)|every (?:day|week|sunday)|at (?:noon|\\d|one|two|three|four|five|six|seven|eight|nine|ten)|o ?clock)\\b",
].join("|"));
const GAMES = "roblox|fortnite|minecraft|xbox|psn|play ?station|steam|nintendo|twitch|snap|insta|ig|kik|skype|zoom|signal|messenger|threads|tik ?tok";
const HANDLE = new RegExp(`\\bgee ?mail\\b|\\b(?:bird|clock|ghost|yellow|purple) app\\b|\\bthe app with\\b|\\b(?:my|add|follow|sub|subscribe|friend|im|i am|user|search|look up|hit me up|hmu)\\b[^.!?\\n]{0,16}\\b(?:${GAMES}|user ?names?|user|handle|gamer ?tag|channel|server|profile|account)\\b|\\b(?:${GAMES}) (?:is|name|user|me|id|handle|tag)\\b|\\bon (?:${GAMES})\\b|\\b(?:com|www|http|https)\\b|\\. ?(?:net|org|io|xyz|gg|tv)\\b|\\bdot (?:net|org|gg|tv|xyz|me)\\b|\\b[a-z]{4,}\\d{2,}\\b|\\bhit me up\\b|\\bhmu\\b`);
const SITES = ["instagram", "insta", "snapchat", "tiktok", "discord", "whatsapp", "telegram", "facebook", "twitter", "youtube", "reddit", "gmail", "hotmail", "onlyfans", "wechat", "viber", "skype", "tinder", "omegle", "dotcom", "www", "http"], SITE = new Set(SITES), LONG = SITES.filter(x => x.length > 6);
const AGE = "(?:1?\\d|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen)";
const PERSON = new RegExp(`\\bmy (?:real |full |last |first |actual |hebrew |own |nick)?names?(?: is| s|s|:| -)? (?!(?:is )?(?:on|under|there|here|below|written|in)\\b)|\\bmy (?:real|full|last|first) name\\b|\\b(?:i am|im) from\\b|\\b(?:i am|im|i turned|i just turned|i turn) (?:only |almost |nearly |just |now |already )*${AGE}\\b(?=$|[.,!?;:\\n&)]| (?:years?|yrs?|yo|y o|and|but|now|today|so|i|my|girl|boy))|\\b(?:my age|age \\d|aged \\d)|\\b${AGE}[ -]?(?:year|yr)s?[ -]?old (?:girl|boy|kid|child|male|female)\\b|\\bi was born\\b|\\bmy birthday\\b`);
/** "I'm Shaina" (a big letter in the middle of a sentence is a name) */
const NAMED = /\b(?:I['\u2018\u2019]?m|i['\u2018\u2019]?m|[Ii] am|this is|This is|signed|love,|from,) (?!Earth|The|Jewish|English|God|Hashem|Bubbe|Ima)[A-Z][a-z]{2,}/;
const MONEY = /\b(?:send|give|wire|pay) (?:me |us )(?:money|cash|dollars|coins|a gift ?card)\b|\b(?:cash ?app|venmo|paypal|zelle|bitcoin|crypto|gift ?cards?)\b/;

/** May this be read by somebody she doesn't know? → "" or the reason. */
export function noteWhy(text) {
    const s = String(text == null ? "" : text).normalize("NFC"); if (s.length > NOTE.max * 6) return "long"; const t = tidyNote(s), n = size(t); if (n > NOTE.max) return "long";
    const bare = t.replace(PIC, " "); if (!PLAIN.test(bare)) return "letters"; if ((bare.match(/[A-Za-z\u00c0-\u00ff]/g) || []).length < NOTE.min) return "empty";
    const why = prose(bare); if (why === "words" || why === "letters") return why;
    const will = bare.replace(/\b(he|she|we|i)['\u2018\u2019]ll\b/gi, "$1 will"), f = seen(will).toLowerCase().replace(/[\u2018\u2019]/g, "'"), P = pieces(f), T = tokens(will.replace(/(?<=[a-z])I+/g, l => "l".repeat(l.length))).concat(tokens(will), P.map(letters), P.map(w => letters(w.replace(/1/g, "l"))), P), flat = f.replace(/'/g, "").replace(/[ \t]+/g, " "), say1 = P.join(" ");
    if (T.some(bad) || joined(P, w => (bad(w) && w.length > 2) || /fuck|nigger|faggot/.test(w) || (HARD.has(w) && rude(w))) || /\b(?:69|420|1488)\b/.test(f)) return "words";
    if (joined(P, w => MILD.has(w))) return "mean"; if (T.some(w => MILD.has(w) || MILD.has(w.replace(/s$/, ""))) && !/\bto die for\b/.test(say1)) return "mean";
    if (MEAN.test(say1) || MEAN.test(say1.replace(/[a-z]+\d[a-z0-9]*/g, letters))) return "mean";
    if (digits(P) > 6) return "numbers"; if (HANDLE.test(flat) || HANDLE.test(say1) || T.some(w => SITE.has(w) || LONG.some(x => w.includes(x))) || joined(P, w => SITE.has(w))) return "link"; if (PLACE.test(say1) || PLACE.test(flat)) return "place"; if (PERSON.test(flat) || PERSON.test(say1) || NAMED.test(bare)) return "person"; if (why) return why;
    if (MONEY.test(say1)) return "coins"; return "";
}
/** What the paper says to her. Her text stays where it is. */
export const WHY = {
    empty: "Write a few words first.",
    long: `It's a small jar. ${NOTE.max} letters is all the paper there is.`,
    letters: "The pen only does English letters, numbers and a few small pictures.",
    words: "Not with that word in it. Say it another way.",
    mean: "Somebody all alone on the moon is going to read this. Say it more kindly.",
    link: "No websites, no apps, no user names. Your name is under it already.",
    numbers: "Too many numbers. A note can't have a phone number in it.",
    place: "Leave out where you live, where you go to school and where to meet. You don't know who opens it.",
    person: "Leave out your real name and how old you are. Your player name is under it already.",
    asks: "Don't ask anybody for something private.",
    coins: "No money and no coins in it. Just say hello.",
};
export const say = why => (why ? WHY[why] || "That can't go in the jar. Say it another way." : "");
