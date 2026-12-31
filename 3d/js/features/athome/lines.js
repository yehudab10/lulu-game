// features/athome/lines.js — WHAT'S SAID IN SEASON 2, CHAPTER 1 (docs/next/home/key.md) AND THE FIRST HALF OF CHAPTER 3 (up.md). id: [who, words]. talk.js reads them out of the story's own list, where they go as soon as this file is loaded. Words change here and nowhere else.
import { SAY, WHO } from "../fivemin/lines.js";
Object.assign(WHO, { kaminer: ["KAMINER", "#d8b46a"], adler: ["MRS. ADLER", "#b9a6d8"], marisol: ["MARISOL", "#ffb45e"], robe: WHO.bathrobe, six: ["MAN FROM SIX", "#a9c6b0"], street: ["SIDEWALK", "#e8d5b5"], signman: ["MAN ON THE LADDER", "#c9ccd2"], fein: ["MRS. FEIN", "#7fd0c4"], caller: ["CALLER", "#ffd98a"], peg: ["PEG", "#f4a7b9"], gus: ["GUS", "#a9c08a"], connie: ["CONNIE", "#ffb0a0"], winston: ["WINSTON", "#9fc4e8"], platz: ["PLATZ", "#d9c39a"], thedoor: ["THE DOOR", "#d9c39a"], doorman: ["DOORMAN", "#e0a0a0"], host: ["HOST", "#f0d08c"], moved: ["A LADY", "#c9a6e0"] });
Object.assign(SAY, {
    // 1.1 the lamp
    inmyeyes: ["dina", "It's in my eyes."], whosthereima: ["ima", "Who's there? Is it morning?"], wantyourside: ["dina", "When you move out, can I have your side?"], notmoving: ["lulu", "I'm not moving out."], butwhenyoudo: ["dina", "But when you do."],
    // 1.2 a blue paper
    yoursisblue: ["dina", "Yours is blue."], whatswrong: ["ima", "What's wrong with it?"], potback: ["ima", "It's barley. I need the pot back. The pot I need."], nowmyside: ["dina", "It's MINE!"],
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
    // 1.10, 1.11 her rooms
    canhearyou: ["adler", "I can HEAR you!"], nightadler: ["lulu", "Good night, Mrs. Adler."],
    // 1.12 the sign
    iliveupthere: ["lulu", "I live here! Since today!"], congrats: ["signman", "Congratulations."],
    // 2.1 the bell
    saytheyknow: ["kaminer", "There's people here. They say they know you."], smallsign: ["ima", "I parked in front. There's a sign, but it's a small one."], wheresmypot: ["ima", "Where's my pot?"],
    // 2.2 who sits where
    adraft: ["bubbe", "There's a draft here. I'm going over there."], goodhere: ["zaidy", "Here is good."], cantsee: ["adler", "I can't see anybody from here."], roomforleg: ["six", "I'll go there. There's room for the leg."], notstaying: ["kaminer", "I'm not staying. I'll sit here."], isanybody: ["robe", "Is anybody sitting there?"], sheisnteating: ["ima", "Excuse me. That one isn't eating."],
    // 2.2 the three who don't fit, second and third step; three who do; and when six are happy
    fromhouse: ["kaminer", "Is that from this building?"], fromcouch: ["six", "It's from the couch."], nowobble: ["kaminer", "Now it doesn't wobble."],
    needsit: ["bubbe", "It needs something."], needsnothing: ["ima", "It needs nothing."], verygood: ["bubbe", "Very good."], delicious: ["ima", "Delicious."],
    notbetter: ["adler", "It's not better from up close."], softpart: ["robe", "That was the soft part."], thankyou: ["zaidy", "Thank you."],
    saidno: ["bubbe", "And I said no."], saidnotoo: ["adler", "And I said no."], littlemore: ["ima", "A little more."], yousitthere: ["adler", "No, you sit there."],
    // 2.3 the glasses
    notme: ["adler", "That's not me."],
    // 3.1 lunch
    wantcommish: ["fein", "The Commissioner? Everybody wants the Commissioner."], whenisshe: ["lulu", "When does she have time?"], aftermylunch: ["fein", "After my lunch. I haven't finished a lunch since Tuesday."],
    // 3.2 the switchboard
    treeoncar: ["caller", "There's a tree on my car."], wherefirewood: ["caller", "Where does a person get firewood?"], lostparrot: ["caller", "I lost a parrot. He says Morris."], iammorris: ["caller", "There's a bird in my kitchen. He knows my name."], toomuchlasagna: ["caller", "I made lasagna for forty. It was Thursday they're coming."], permitshungry: ["caller", "This is Permits. Did anybody order lunch?"],
    itstopped: ["fein", "It stopped. It never stopped."], thursdayfour: ["fein", "Thursday at four. Four minutes. Standing up."], dontbelate: ["fein", "Don't be late. Don't be EARLY. I didn't say anything."], shehasthursday: ["street", "She's got THURSDAY AT FOUR."],
    // 3.3 the card room
    gusislosing: ["peg", "There you are, love. Gus is losing."], gusearly: ["gus", "It's early."], whatdoido: ["lulu", "What do I do?"], movesomething: ["connie", "You move something!"], yourturn3: ["winston", "It's your turn."], ifthebus: ["lulu", "If the bus stopped here, my mother could come."], didiwin: ["lulu", "Did I win?"], onlytuesday: ["winston", "It's only Tuesday."], justthecorner: ["gus", "That's just the corner. The rest is upstairs."],
    // 3.5 mail
    itsallforyou: ["adler", "It's all for YOU!"],
    // 3.6 the way in
    thursdaythisway: ["doorman", "Thursday at four? This way, please."], whatdoyouthink: ["host", "Everybody's dying to know. What do you think of it?"], itgoesup: ["lulu", "It goes up."], itgoesuptoo: ["moved", "It goes up."],
    // 3.8 Thursday, 3:58
    threefiftyeight: ["thedoor", "It is three fifty-eight."],
    // 4.6 four screws
    whatfor3: ["platz", "I still don't know what it's for."], goodmorning4: ["platz", "Good morning."],
    // 4.7 the terrace
    wheresleep: ["peg", "Where does she sleep, love?"], takeherapiece: ["peg", "Take her a piece."],
    // 4.3 the sandwich
    itsegg: ["platz", "It is egg. On Tuesday it was also egg."], itsgood: ["lulu", "It's good."], slowerhere: ["platz", "Slower here, please. There's a hydrant."], newcurtains: ["platz", "The third floor has new curtains."],
    // 4.4 that one
    thatone: ["platz", "That one. With the lamp."], thatsme: ["lulu", "That's ME!"], couchalot: ["platz", "You move the couch a lot."], leavelighton: ["platz", "You leave it on when you go out."], arefourover: ["lulu", "Are my four minutes over?"], notover: ["platz", "No."],
    // 2.3
    thekugel: ["ima", "The kugel's in the car."],
    // 2.4
    itssigned: ["driver", "It's signed, lady."], cantakekugel: ["lulu", "Can I take the kugel?"], notonorder: ["driver", "Kugel's not on it."],
    // 2.5
    theresaspot: ["lulu", "There's a spot."], wellwalk: ["ima", "We'll walk. It's nice out."], isitfar: ["zaidy", "Is it far?"], andthepot: ["ima", "And bring the pot!"],
    // 2.6
    haventeaten: ["peg", "You haven't eaten, love."], wasmyparty: ["lulu", "It was my party."], nobodyeats: ["peg", "Nobody eats at their own party. Sit. Make yourself at home."], takemine: ["gus", "Take mine. I ate yesterday."], onthevan: ["connie", "We saw you from the terrace! On the VAN!"], fineform: ["winston", "Very fine form."], yourturn2: ["winston", "It's your turn."], yourtrucks: ["lulu", "Those are YOUR trucks?"], minelove: ["peg", "Mine, love. It's on the side. There was a sign, so I get a list."], yoursisdown: ["peg", "Yours is downstairs. I took it off the list."], whosigns: ["lulu", "Who puts up the signs?"], nobodysees: ["neighbor", "Nobody gets to see her."],
    // 2.7
    thatsher: ["winston", "That's her."],
    // 3.4
    rightatyourdoor: ["ima", "It stops right at your DOOR!"], closer: ["ima", "There. No, closer. I want the DOOR."], thatsthursday: ["sidewalk", "That's her! That's THURSDAY AT FOUR!"], fish4: ["ima", "Now the fish."], idontneed: ["ima", "I don't need anything there. Go there anyway."],
    // 4.1
    fourminutes4: ["platz", "You have four minutes. Please don't lean on that."], signinfront: ["lulu", "There's a sign in front of my house. It took everybody's car."], whatisitfor: ["platz", "What is it for?"], idontknow4: ["lulu", "I don't know! That's why I came!"], itdoesntsay: ["platz", "It doesn't say."], youdrive: ["platz", "You drive. I look."],
    // 4.2
    standhere: ["platz", "Stand here, please. Look like a car."], everyevening: ["nurse", "Every evening there's a spot! I'm so lucky!"], sixfortyone: ["platz", "It's six forty-one. Get in, please."], doubleparked: ["platz", "I was double-parked."],
    // 4.5
    itstwofiftyeight: ["platz", "It is two fifty-eight. Shoes."], oneavenue: ["platz", "One avenue. Gently, please."], thatwasstraight: ["platz", "That was straight."], thecircle: ["platz", "The circle was not necessary."],
    // 5.8
    thereyouare5: ["peg", "There you are, love! The cake was stuck."], foundyours: ["connie", "You found yours! Isn't it good? I did the lamp!"], foundyours2: ["connie", "You found yours! Look at the little COUCH!"], bytheboiler: ["gus", "Who put the boiler next to me?"], youliked: ["connie", "You LIKE the boiler!"], youmovedme: ["lulu", "That's ME. You put me in there."], onaspoon: ["peg", "On a spoon, love. You were dry. Do you like it there?"], andplatz: ["lulu", "And Platz?"], alwayslookingup: ["winston", "She was always looking up. We thought, somebody should ask her in."], andyoudid: ["peg", "And you did."],
    // 5.9
    putitback: ["lulu", "Put it back. All of it."], yourself5: ["peg", "Put it back yourself, love. It's your turn."], whyisshewalking: ["lulu", "That's my Bubbe. Why's she WALKING?"], flagsyours: ["gus", "The flag's yours. Last Tuesday."], havenotpicked: ["connie", "They haven't picked up yet."], itneverdid: ["gus", "It never did THAT."], lookatthat: ["peg", "The bench came back once. We said, look at that."], again5: ["kid5", "Again."],
    // 5.10
    nosunthere: ["winston", "He never gets any sun there."], imeating5: ["clockman", "I'm EATING!"],
    // 5.11
    alittleleft: ["connie", "That one on the corner. A little left."], whoseisthat: ["gus", "Whose pot is that?"], themother: ["peg", "The mother's. She comes every evening."], cantyoumove: ["gus", "Can't you move it?"], wevetried: ["peg", "We've tried."],
    // 6.2
    callfirst: ["peg", "Call first, love. So they know."], comingup: ["connie", "Coney Island? You're coming up. Hold on to your towels."], isthisthebeach: ["sidewalk", "Is this still the beach?"], nowetfeet: ["baker", "No wet feet in the store!"], thatllbe: ["peg", "That'll be the mother."], oneminute6: ["lulu", "One MINUTE!"],
    // 6.3
    yourstreet: ["lulu", "It's Lulu. Your street's going up. Hold your coffee."], goodevening6: ["sidewalk", "Good evening! You're upside down!"], youare6: ["sidewalk", "YOU'RE upside down!"], enoughforme: ["neighbor", "That's enough for me. Good night, everybody!"],
    // 6.4
    aview: ["sidewalk", "We have a VIEW!"], doagain: ["connie", "Do the HOUSES again!"],
    // 5.1
    emptyapartment: ["lulu", "There's an apartment. On my floor. It's empty."], haveacar: ["platz", "I have a car."], justlook: ["lulu", "You could just look at it."], tuesdayfour: ["platz", "Tuesday at four. I'll look at it."], 
    // 5.2
    yoursfirst: ["platz", "Yours first, please. For comparison."], fourdegrees: ["platz", "Four degrees. Leave it."], itsstraight: ["platz", "It's straight. I wouldn't have guessed."], isthatonpurpose: ["platz", "Is that on purpose? Leave it."], 
    // 5.3
    couldyouhelp: ["platz", "Could you help me, please."], whatisthisfor: ["platz", "What is this for?"], yesplatz: ["platz", "Yes."],
    // 5.5
    theodora: ["platz", "It's Theodora."], lulu5: ["lulu", "Lulu."], itwasontheform: ["platz", "Yes. It was on the form."], meetingtonight: ["platz", "At eight there's a meeting. It says all welcome."], nobodygoes: ["lulu", "Nobody goes to that."], itsayscake: ["platz", "It says there is cake."], 
    // 5.6
    itsme5: ["lulu", "I just wanted to say…"], 
    // 6.1
    onlythelamp: ["lulu", "Only the lamp. By the door. One minute."], fineeye: ["winston", "You have a very fine eye."], itpullsapart: ["winston", "It pulls apart, you know."], 
    // 6.5
    theresaline: ["lineman", "Miss. There's a line."], madethesea: ["lulu", "I know. I made the sea."], nicesea: ["lineman", "It's a very nice sea. There's a line."], thatishers: ["winston", "That's hers, you know."], giveitback: ["lulu", "I'll give it back."], 
    // 6.6
    leaveit6: ["sidewalk", "LEAVE it! Lulu! Leave it like THAT!"], 
    // 6.7
    ninehours: ["platz", "It has been seven o'clock for nine hours."], forwhat6: ["platz", "What is it for?"], lulu6: ["platz", "Lulu?"], inaminute: ["lulu", "In a minute."], itslate6: ["winston", "It's late."], isntlate: ["connie", "It ISN'T late. That's the trouble."], myturn: ["lulu", "It's MY turn."], 
    // 6.9
    dontcomeout: ["peg", "They don't come out, love. That's why we stopped."], didntsay6: ["lulu", "You didn't SAY!"], didntask: ["peg", "You didn't ask, love."], enoughlove: ["peg", "That's enough for me, love."], 
    // 6.10
    goodnight6: ["lulu", "Good night, Mrs. Adler."], 
    // 7.1
    gotcake: ["peg", "She's got cake on her chin, love."], thatsme7: ["lulu", "That's ME."], 
    // 7.2
    gentle7: ["lulu", "I'm being GENTLE!"], stophelping: ["connie", "Stop HELPING!"], noleg: ["gus", "There's no leg on this end."], 
    // 7.3
    foryoutoo: ["lulu", "It works for YOU?"], takehandsoff: ["peg", "Love. Take your hands off."], 
    // 7.4
    nojacket: ["ima", "You're out without a JACKET."], goodevening7: ["man", "Good evening."], goodevening7b: ["man", "Good evening."], goodevening7c: ["man", "Good evening."],
    // 7.5
    needsweight: ["platz", "It needs weight. Up here."], dotheleft: ["platz", "No. You do the left."], pullyourhouse: ["lulu", "It's Lulu. We're pulling your house. So you know."], thankyou75: ["lulu", "Thank you."], hornsallowed: ["platz", "Horns are allowed."], aleg7: ["six", "This is a leg."], needaleg: ["six", "Now I need a leg."], 
    // 7.6
    gottencold: ["ima", "It's gotten cold."], wholetime: ["lulu", "You walked the whole TIME?"], inthearea: ["ima", "I was in the area."], shouldbesix: ["ima", "There should be six."], itiseight: ["platz", "It is eight. There's a meeting."], clearatable: ["ima", "Go on up. Clear a table."], 
    // 7.7
     
    // 7.8 A
    lobby6: ["kaminer", "Lobby."], thebigone: ["lulu", "The big one."], forthepainters: ["kaminer", "Are the painters here?"], thepaintersarehere: ["lulu", "Yes."], myhouse7: ["sidewalk", "That's my HOUSE!"], takeit7: ["peg", "Take it, love. It's yours."], didyouknow: ["platz", "Did you know?"], sinceyesterday: ["lulu", "Since yesterday."], didntshelikeit: ["peg", "Didn't she like it?"], 
    // 7.8 B
    heresatable: ["ima", "Here's a table!"], needsdusting: ["gus", "It needs dusting. Thursdays. Leave the cars ON."], isthisaman: ["platz", "Seven o'clock tomorrow. I have two chairs."], oneminute7: ["lulu", "One minute."], 
    // 7.8 C
    usingthis: ["ima", "Is anybody using this?"], sitalready: ["ima", "Sit. Everybody. It's cold already."], 
});
Object.assign(WHO, { driver: ["DRIVER", "#d9b48a"], sidewalk: ["SIDEWALK", "#d9c9b0"], platz: ["PLATZ", "#d9c7a0"], nurse: ["NURSE", "#a9d8e0"], clockman: ["MAN WITH A CLOCK", "#d8c39a"], kid5: ["FROM THE DOOR", "#a9c8f0"], baker: ["BAKER", "#f0d9a8"], lineman: ["MAN IN LINE", "#c9d0b0"], neighbor: ["NEIGHBOR", "#e6b8c8"] });
export { SAY, WHO };
