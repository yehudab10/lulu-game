// features/athome/lines.js — WHAT'S SAID IN SEASON 2, CHAPTER 1 (docs/next/home/key.md) AND THE FIRST HALF OF CHAPTER 3 (up.md). id: [who, words]. talk.js reads them out of the story's own list, where they go as soon as this file is loaded. Words change here and nowhere else.
import { SAY, WHO } from "../fivemin/lines.js";
Object.assign(WHO, { kaminer: ["KAMINER", "#d8b46a"], adler: ["MRS. ADLER", "#b9a6d8"], marisol: ["MARISOL", "#ffb45e"], six: ["MAN FROM SIX", "#a9c6b0"], street: ["SIDEWALK", "#e8d5b5"], signman: ["MAN ON THE LADDER", "#c9ccd2"], fein: ["MRS. FEIN", "#7fd0c4"], caller: ["CALLER", "#ffd98a"], peg: ["PEG", "#f4a7b9"], gus: ["GUS", "#a9c08a"], connie: ["CONNIE", "#ffb0a0"], winston: ["WINSTON", "#9fc4e8"] });
Object.assign(SAY, {
    // 1.3 the lobby and the elevator
    gotthepaper: ["kaminer", "You got the paper. It's real. One coin."], leavecoin: ["kaminer", "When you leave, you get one coin. That way nobody moves in for the money."], youoweme: ["kaminer", "You owe me a coin."], whichisit: ["lulu", "Which one is it?"], onthekey: ["kaminer", "It's on the key."],
    whatfloor: ["adler", "What floor? I'm not nosy. I'm on the board."], nicefloor: ["adler", "That's right over me. I'm a light sleeper."], thatsnotyou: ["adler", "That's not you."], mops: ["lulu", "Mops."],
    // 1.4 nothing in it
    echohello: ["lulu", "Hello!"], thatsmine: ["lulu", "That's mine! THAT'S MINE!"],
    // 1.5 it doesn't fit
    inparts: ["six", "The couch didn't fit. I'm bringing it up in parts. This is a leg."], howlongparts: ["lulu", "How long does that take?"], inapril: ["six", "I started in April."], comehere: ["kaminer", "All right. Come."],
    // 1.6 the cupboard behind the mailboxes
    notthatone: ["kaminer", "Not that one. That's for the painters."], pianos: ["kaminer", "It's from 1931. Everybody had a piano."],
    // 1.7 her wall comes off
    isthatallowed: ["street", "Is that allowed?"], bulknight: ["kaminer", "It's bulk night."],
    // 1.8 the hook
    imeating: ["marisol", "I'm eating. You do it."], nicebreeze: ["street", "There's a breeze up here."], nicetoit: ["street", "Be nice to it! It was my mother's!"], dripping: ["street", "It's dripping! Is that supposed to drip?"], takeittake: ["street", "Take it! Nine years it's in my hall!"],
    moreleft: ["street", "More left!"], herleft: ["street", "HER left!"], isthisforme: ["street", "Is that for me?"], isthisforme2: ["street", "Is that for me?"], mysandwich: ["marisol", "That's my sandwich."],
    // 1.1 the lamp
    inmyeyes: ["dina", "It's in my eyes."], whosthereima: ["ima", "Who's there? Is it morning?"], wantyourside: ["dina", "When you move out, can I have your side?"], notmoving: ["lulu", "I'm not moving out."], butwhenyoudo: ["dina", "But when you do."],
    // 1.2 a blue paper
    yoursisblue: ["dina", "Yours is blue."], whatswrong: ["ima", "What's wrong with it?"], potback: ["ima", "It's barley. I need the pot back. The pot I need."], nowmyside: ["dina", "It's MINE!"],
    // 1.10, 1.11 her rooms
    canhearyou: ["adler", "I can HEAR you!"], nightadler: ["lulu", "Good night, Mrs. Adler."],
    // 1.12 the sign
    iliveupthere: ["lulu", "I live here! Since today!"], congrats: ["signman", "Congratulations."],
    // 3.2 the switchboard
    treeoncar: ["caller", "There's a tree on my car."], wherefirewood: ["caller", "Where does a person get firewood?"], lostparrot: ["caller", "I lost a parrot. He says Morris."], iammorris: ["caller", "There's a bird in my kitchen. He knows my name."], toomuchlasagna: ["caller", "I made lasagna for forty. It was Thursday they're coming."], permitshungry: ["caller", "This is Permits. Did anybody order lunch?"],
    wantcommish: ["fein", "The Commissioner? Everybody wants the Commissioner."], whenisshe: ["lulu", "When does she have time?"], aftermylunch: ["fein", "After my lunch. I haven't finished a lunch since Tuesday."],
    itstopped: ["fein", "It stopped. It never stopped."], thursdayfour: ["fein", "Thursday at four. Four minutes. Standing up."], dontbelate: ["fein", "Don't be late. Don't be EARLY. I didn't say anything."], shehasthursday: ["street", "She's got THURSDAY AT FOUR."],
    // 3.3 the card room
    gusislosing: ["peg", "There you are, love. Gus is losing."], gusearly: ["gus", "It's early."], whatdoido: ["lulu", "What do I do?"], movesomething: ["connie", "You move something!"], yourturn3: ["winston", "It's your turn."], ifthebus: ["lulu", "If the bus stopped here, my mother could come."], didiwin: ["lulu", "Did I win?"], onlytuesday: ["winston", "It's only Tuesday."], justthecorner: ["gus", "That's just the corner. The rest is upstairs."],
});
export { SAY, WHO };
