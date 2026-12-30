// features/fivemin/ch2.js — CHAPTER 2 · HOME, PLEASE, as data (run.js reads it; story.md 2.x). Fetched only when she gets there (index.js). 2.1, 2.3 and 2.6 are played in the car (townout.js …); 2.2, 2.4 and 2.5 indoors.
import * as out from "./townout.js";
import * as kitchen from "./kitchen.js";
import * as puddle from "./puddle.js";
import * as doors from "./doors.js";
import * as second from "./second.js";
import * as parking from "./parking.js";
/** How far it goes for now: null = to the end of the chapter; or the id of a beat, after which it ends quietly (index.js › over), and whoever has got that far goes on from there once it says a later one. */
export const UPTO = null;
export const CH2 = { n: 2, name: "HOME, PLEASE", upto: UPTO, beats: [
    // 2.1 · the town goes out
    { id: "townout", from: { place: "town", mirel: "car" }, steps: [
        ["if", "freshout", [["do", "card", "2 · HOME, PLEASE"], ["until", "wentout"], ["if", "sawthem", [["while", "beforefull", ["wereup", "wenttosleep", "allofthem"]]]], ["do", "outsaid"], ["until", "playsordark"], ["if", "played", ["letthembe"]], ["until", "alldark"], 1.2, "blackout", 0.8, "noblackout", ["do", "outdark"], 0.6]],
        // East 8th Street: the lot where her house stood (eighth.js). A part of this beat: whoever is further than this keeps his place
        ["if", "beforelot", [["do", "e8go"], ["until", "e8left"], "goleft", ["until", "e8on"], 0.3, "greendoor", ["until", "e8here"], "nextstreet", ["do", "e8out"], "thisone", ["until", "e8kitchen"], "thekitchen", 0.4, ["do", "e8toroom"], ["until", "e8room"], "myroom", 0.3, "wasbigger",
            ["until", "e8enough"], ["if", "e8tub", ["bathtub"]], 0.5, ["do", "e8booth"], 0.8, ["do", "e8light"], 0.4, "eightdollars", "notparking", "itseight", "ilivehere", "parkinglot", 0.3, "iseethat", ["do", "e8back"], ["until", "e8met", [[6, "comecold", ["do", "e8call"]]]], ["do", "e8hold"], 0.7, "couch", "justtonight", 0.3, ["do", "e8leave"], 1.0, "whatsthursday", "adate", "datedate", "whatsoup"]],
        ["until", "sees"], "thatones", 0.4, "mymother", ["until", "outhome"], ["do", "tstop"], 6, ["do", "tolast"] ] },
    // 2.2 · Ima
    kitchen.BEAT,
    // 2.3 · the street in the puddle
    { id: "puddle", cut: true, from: { place: "puddle", mirel: "car" }, steps: [
        1.6, "fishstore", "nofish", "phonein", ["until", "pdbakery"], "bakeright", ["until", "pdnear"], ["go", "pdmove"], 1.6, "bakeleft", ["until", "pdset"], ["until", "pdcar"], ["go", "pdbell"], ["until", "pdunder"], "whatisthat", "thattrolley", ["until", "pdedge"],
        ["do", "pdtip"]] },
    { id: "puddleold", from: { place: "puddleold", mirel: "car" }, steps: [
        ["until", "pdgirls"], ["do", "pdsay"], "isthatyou", "driveslower", ["until", "pdpast"], ["until", "pdout"], ["do", "pdback"]] },
    { id: "puddledry", from: { place: "puddledry", mirel: "car" }, steps: [
        5, "whovisit", "friends", "theyknow", "watchbus", ["until", "pdlot"], ["until", "pdhonk"], 0.6, "honktwo", "honkwhat", ["do", "pdhorn"], ["until", "pdlearned"], "hereiam", "tellwho", "whoever", "noanswer", "doitagain", ["do", "pdlesson"],
        ["until", "pdvan"], ["do", "pdvanon"], ["until", "pdvangone"], 0.8, "knowhim", "knowno", ["do", "pdunbutton"], "makeright", ["until", "pdhall"], ["if", "pdishall", [["do", "pdlookhall"], 0.8, "tentofive", "nobodyfixed", "somebodycalled", "somebodygo"], ["leanleft", "notsinging", "whenyousing"]],
        ["until", "pdnearly"], ["do", "pdkerb"], "stopthere", ["until", "pdstopped"], 1.6] },
    // 2.4 · two doors
    ...doors.BEATS,
    // 2.5 · the second dish
    second.BEAT,
    // 2.6 · here you can always park
    parking.BEAT,
] };
export const COND = { ...out.COND, ...puddle.COND, ...kitchen.COND, ...doors.COND, ...second.COND, ...parking.COND };
export const ACT = { ...out.ACT, ...puddle.ACT, ...kitchen.ACT, ...doors.ACT, ...second.ACT, ...parking.ACT };
/** Places in the regular world a beat can be set in: from: { place: … } (stage.js › setup) */
const later = at => ({ need: puddle.need, make: W => puddle.make(W, at) });
export const PLACES = { town: out, puddle, puddleold: later("old"), puddledry: later("dry"), parkway: parking };
/** Rooms of their own: from: { set: … } */
export const SETS = { kitchen, ...doors.SETS, second };
