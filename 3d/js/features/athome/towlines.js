// features/athome/towlines.js — WHAT'S SAID IN THE BIG EVENT OF SEASON 2, CHAPTER 2 (docs/next/home/housewarming.md, 2.3 to 2.7). id: [who, words]; they go into the story's own list as soon as this file is loaded. Words change here and nowhere else.
import { SAY, WHO } from "../fivemin/lines.js";
Object.assign(WHO, { driver: ["DRIVER", "#d9b48a"], peg: ["PEG", "#bfe3cf"], winston: ["WINSTON", "#d98f7a"], connie: ["CONNIE", "#f08a7a"], gus: ["GUS", "#e0b45a"], neighbor: ["NEIGHBOR", "#b5dba2"] });
Object.assign(SAY, { thekugel: ["ima", "The kugel's in the car."], itssigned: ["driver", "It's signed, lady."], cantakekugel: ["lulu", "Can I take the kugel?"], notonorder: ["driver", "Kugel's not on it."], theresaspot: ["lulu", "There's a spot."], wellwalk: ["ima", "We'll walk. It's nice out."], isitfar: ["zaidy", "Is it far?"], andthepot: ["ima", "And bring the pot!"],
    // 2.6 the new button
    haventeaten: ["peg", "You haven't eaten, love."], wasmyparty: ["lulu", "It was my party."], nobodyeats: ["peg", "Nobody eats at their own party. Sit. Make yourself at home."], takemine: ["gus", "Take mine. I ate yesterday."], onthevan: ["connie", "We saw you from the terrace! On the VAN!"], fineform: ["winston", "Very fine form."], yourturn2: ["winston", "It's your turn."],
    yourtrucks: ["lulu", "Those are YOUR trucks?"], minelove: ["peg", "Mine, love. It's on the side. There was a sign, so I get a list."], yoursisdown: ["peg", "Yours is downstairs. I took it off the list."], whosigns: ["lulu", "Who puts up the signs?"], nobodysees: ["neighbor", "Nobody gets to see her."],
    // 2.7 the gray car
    thatsher: ["winston", "That's her."] });
