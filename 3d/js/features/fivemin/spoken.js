// features/fivemin/spoken.js — WHICH RECORDING BELONGS TO WHICH LINE, and what's said in which scene. Only sums and lists: the game (voice.js), the test and the script that makes the recordings
// (docs/story/sound/make/five-lines.mjs) all ask here, so they can't mean different things.
import { SAY } from "./lines.js";
import { wayLines } from "./waylines.js";
// ── which recording ──
/** What a line's words are remembered by (five-voice.py takes it from here) */
export const mark = t => { let h = 2166136261; for (let i = 0; i < t.length; i++) h = Math.imul(h ^ t.charCodeAt(i), 16777619); return (h >>> 0).toString(36); };
/** A line with a number in it has a recording for each: missed-0 … missed-8, minutesleft-40 … -57, youmissed-1 … -8 (outside of that it's only on the strip) */
export const COUNTS = { missed: 8, minutesleft: 57, youmissed: 8 }, FROM = { minutesleft: 40, youmissed: 1 };
const nums = id => Array.from({ length: COUNTS[id] + 1 - (FROM[id] || 0) }, (_, i) => i + (FROM[id] || 0));
export const keyOf = (id, n = 0) => (id in COUNTS ? `${id}-${Math.max(FROM[id] || 0, Math.min(COUNTS[id], n))}` : id);
/** Everything that is spoken: [{ key, who, text }]. Not the moving lips. */
export const spoken = () => Object.entries(SAY).flatMap(([id, l]) => (l[2] === "mute" ? [] : id in COUNTS ? nums(id).map(n => ({ key: keyOf(id, n), id, who: l[0], text: l[1](n) })) : [{ key: id, id, who: l[0], text: l[1] }]));

// ── which of them now: the scene she's in and the two after it ──
/** What people say in a scene without its being one of its steps (the scene's own file says it). scripts/tests3d/fivevoice.js: nobody is forgotten */
export const ALSO = {
    nice: ["pressgas", "longway", "swimming", "notroad"], dish: ["catchit"], window: ["imawhere", "imabulb", "imarest", "frgo", "frwhat", "frweather", "cat", "dog", "whatdog", "lookwell"], street: ["frgo", "frwhat", "frweather", "cat", "dog", "whatdog", "lookwell"],
    garage: ["haveit", "haveit2"], road: ["tree", "wrongway"], ride: ["tree", "drovebylight", "wwnohurry"], alone: ["tree", "backlight", "lwotherway"], climb: ["hello", "inthere"], bulb: ["push", "thenleft"], round: ["around"],
    // chapter 2
    townout: wayLines("mirel", "lulu"), puddle: ["onlywater"], puddledry: ["lonely", "newcar", "weheard", "goright", "goleft"], second: ["goaround"], parking: [...wayLines("mirel"), "passedagain"],
    // chapter 3 (the bench, the drive, the wedding: tests3d/five/third.js › ASIDE is the same list, read off a game)
    spot: [...wayLines("mirel", "lulu"), "spotspot", "youleaving", "leftonce", "achair", "brotherinlaw", "whencoming", "sunday", "hascar", "mydriveway", "justlooking"], gold: ["withcar"], sheets: ["notsheets", "withcar"], chase: ["takingit", "honkathim", "withcar"],
    minutes: [...wayLines("mirel", "accordion"), "holdingcake", "slowslow", "staystay", "comeonbus"], ring: ["whoseside", "thedriver", "nobodydances", "imwatching", "badknee", "allrightone", "leftbench", "moreofthis", "everybodyout"], hundred: ["makealeft"], still: ["taketake"], coat: ["tookherhome"],
    // chapter 4
    strings: ["haha", "okaystop"], windows: ["anybodyin", "tapefive", "backinfive", "comeon", "imbackhere"], sheresting: ["sheseating"], earring: ["doingit"], couch: ["closewindow"],
    closet: ["holdit", "draft", "tantefraidy", "youpulled", "inwindows", "atape", "soundedme", "soundslike", "retired", "holdthis", "whatsitfor", "stays37", "ifletgo", "then38", "sugar", "ourroad", "itstops", "busturned", "abagel", "anoval", "whybend", "thetrucks", "thebusdid", "getout", "lighton", "sixtyyears", "whosethese", "tookanumber", "nonames", "and38", "bunim38", "haveaseat", "andtheclock", "atfive", "herwriting", "myglasses", "stringback", "luluno", "inmycar", "howlook", "comesee", "ofcoursecome", "justsaid", "draftagain"],
    // chapter 5
    trail: ["kickit", "kicklower"], east: ["goon"],
    above: ["bubbebynine", "ohokay", "justrows", "wrongwithrows", "givehimlight", "everyday5", "youmissed", "yougotall", "saidhello", "droveoverit"],
    hold: ["keepitthere", "backinfivethen", "thoughtsotoo", "tookitagain", "iletgo", "letgoalot", "thatsfivenow", "twolights", "twopuddles", "roaddips", "lastcar", "showingoff", "ifyougotin", "goodseat", "lookwhatcame"],
    them: ["whendry", "acrossfrom", "theysawyou", "wheresmirel", "whybuffalo", "parentsthere", "hadananswer", "didntyouyell", "gotdark", "whosupatfour", "bunimwas", "yesisaw", "hadabulb", "isawit", "thewholetime", "wouldtheycome", "onehour", "soicame", "youcame", "dontyoucome", "whynotme", "anybodycansend", "wantthem", "ipromise", "whatsitnow", "itsthursday"],
    write: ["isthatit"],
    // chapter 6
    everybody: ["youcoming", "rightbehind"], behindthem: ["annoyed"],
    bagel: ["isthislakewood", "almostlake", "thankslady"], soup: ["longway6", "eatwhile", "thelady", "somebodygot6", "whereto", "justback", "thatsforyou"],
    promise: ["goesround", "thenstopit", "holdittoo", "howdoiget", "sayhello6", "whatpromised", "themagain", "mgood6", "illbesix", "fiveminutes6", "okfive"],
    turnoff: ["undersoon", "towerstood", "tillwind", "gooddriver6", "justyou", "justme", "askednotto", "iknowasked", "thestove", "somebodywent", "everybodydry", "mendelsit", "zaidyno", "itsmendel6", "lettingwetin", "yousaidfive", "iknowisaid"],
    whohas: ["whosaidit", "didiwanttea", "didyougetit", "nonever", "whohasbunim", "dontlookatme"],
    thirtynine: ["thatsme38", "yourelate", "didntcall", "soaskme", "itsfriday", "justbunim", "forawalk", "maybewalk"],
    avenuek: ["mystore", "greenhat", "stillhaveit"],
    comein: ["youreup", "everynightup", "doesntsqueak", "ifsheknocks", "righthere", "likeanidiot", "ifalight", "leftitoff", "yougotold", "thekneesits", "sosayit", "hehadkeys", "itoldhim", "didyouthink", "ettieno", "walkedhome6", "askedwhere", "whatbuying", "rolls", "worthit", "yesworth", "wellgood", "dontforgive", "bubbeknows", "onlysaying", "areyoucold", "otherone", "itsticks", "youpushit", "howitopens", "leaveitin", "theressoup", "soupatfour", "fiveminutesin", "sitdoesnt", "comeinsoup", "okaylast"],
    // season 2, chapter 1 (features/athome: every scene says its own lines; the words are in athome/lines.js)
    hmlamp: ["inmyeyes", "whosthereima", "wantyourside", "notmoving", "butwhenyoudo"], hmpaper: ["yoursisblue", "whatswrong", "potback", "nowmyside"],
    hmlobby: ["gotthepaper", "leavecoin", "youoweme", "whichisit", "onthekey", "whatfloor", "nicefloor", "thatsnotyou", "mops"], hmlift: ["whatfloor", "nicefloor", "thatsnotyou", "mops"], hmempty: ["echohello", "thatsmine"],
    hmcouch: ["inparts", "howlongparts", "inapril", "comehere"], hmcupboard: ["notthatone", "pianos"],
    hmwall: ["isthatallowed", "bulknight", "imeating", "nicebreeze", "nicetoit", "dripping", "takeittake", "moreleft", "herleft", "isthisforme", "isthisforme2", "mysandwich"], hmhook: ["nicebreeze", "nicetoit", "dripping", "takeittake", "moreleft", "herleft", "isthisforme", "isthisforme2", "mysandwich"],
    hmrooms: ["canhearyou", "nightadler"], hmsign: ["iliveupthere", "congrats"],
    // season 2, chapter 2 (the evening is one scene with three places to come back to)
    hmbell: ["saytheyknow", "smallsign", "wheresmypot"], hmseats: ["adraft", "goodhere", "cantsee", "roomforleg", "notstaying", "isanybody", "sheisnteating", "fromhouse", "fromcouch", "nowobble", "needsit", "needsnothing", "verygood", "delicious", "notbetter", "softpart", "thankyou", "saidno", "saidnotoo", "littlemore", "yousitthere"], hmglasses: ["notme"],
    hmtow: ["thekugel", "itssigned", "cantakekugel", "notonorder"], hmforty: ["theresaspot", "wellwalk", "isitfar", "andthepot"],
    hmbutton: ["haventeaten", "wasmyparty", "nobodyeats", "takemine", "onthevan", "fineform", "yourturn2", "yourtrucks", "minelove", "yoursisdown", "whosigns", "nobodysees"], hmcar: ["thatsher"],
    // season 2, chapter 3
    hmlunch: ["wantcommish", "whenisshe", "aftermylunch"], hmboard: ["treeoncar", "wherefirewood", "lostparrot", "iammorris", "toomuchlasagna", "permitshungry", "itstopped", "thursdayfour", "dontbelate", "shehasthursday"],
    hmcards: ["gusislosing", "gusearly", "whatdoido", "movesomething", "yourturn3", "ifthebus", "didiwin", "onlytuesday", "justthecorner"], hmcorner: ["ifthebus", "didiwin", "onlytuesday", "justthecorner"], hmmail: ["itsallforyou"], hmway: ["rightatyourdoor", "closer", "fish4", "idontneed", "thatsthursday"], hmgold: ["thursdaythisway", "whatdoyouthink", "itgoesup", "itgoesuptoo"], hmthursday: ["threefiftyeight"],
    // season 2, chapter 4
    hmfour: ["fourminutes4", "signinfront", "whatisitfor", "idontknow4", "itdoesntsay", "youdrive"], hmcarspot: ["standhere", "everyevening", "sixfortyone"], hmdouble: ["doubleparked"], hmsandwich: ["itsegg", "itsgood", "slowerhere", "newcurtains"], hmthatone: ["thatone", "thatsme", "couchalot", "leavelighton", "arefourover", "notover"], hmacross: ["itstwofiftyeight", "oneavenue", "thatwasstraight", "thecircle"], hmscrews: ["whatfor3", "goodmorning4"], hmterrace: ["wheresleep", "takeherapiece"],
};
const walk = (s, out) => { if (typeof s === "string") { if (SAY[s]) out.add(s); } else if (Array.isArray(s)) { if (["do", "go", "beat"].includes(s[0])) return out; const from = ["until", "if", "while"].includes(s[0]) ? 2 : 0; for (let i = from; i < s.length; i++) walk(s[i], out); } return out; };
/** The lines of a beat, by their ids */
export const linesOf = b => [...walk(b.steps || [], new Set(ALSO[b.id] || []))];
/** What's said from here on, as far as one can tell: this beat, the two after it, and wherever it may jump to (["beat", id]) */
const jumps = (s, out) => { if (Array.isArray(s)) { if (s[0] === "beat") out.add(s[1]); else for (const q of s) jumps(q, out); } return out; };
export const soon = (beats, i) => { const b = beats[i], to = b ? jumps(b.steps || [], new Set()) : new Set(); return [...new Set([...beats.slice(i, i + 3), ...beats.filter(q => to.has(q.id))].flatMap(linesOf))]; };
/** Recorded plain, and somewhere else than the ear: through a door (hz: what a door lets through; vol). voice.js puts it there */
export const PLACE = { nothome: { hz: 1100, vol: 0.9 }, inbath: { hz: 900, vol: 0.85 }, soundssame: { hz: 1800, vol: 0.6 } };
export const keysOf = id => (id in COUNTS ? nums(id).map(n => `${id}-${n}`) : [id]);
