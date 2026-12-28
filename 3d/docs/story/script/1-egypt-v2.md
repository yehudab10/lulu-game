# Chapter 1 · Egypt, the second pass

**Lines frozen, 2026-12-28.**
*Same scenes, same places, same people, same choices. What changes is what they say, and what stands on the glass. `1-egypt.md` stays the script for what one sees and does; where the two disagree, this page counts. By the rules of `../2-jerusalem-round-two.md`.*

**For the engine session:** everything is in [`1-egypt-v2.patch`](1-egypt-v2.patch), made against `3d/js/features/story/egypt/script.js` as it is in main and on ci/story-engine (0b20e7d2c and later): `git apply 3d/docs/story/script/1-egypt-v2.patch`. The stage's own checker (`check.js`) finds nothing wrong in it.
**For the sound session:** the list below, scene by scene. The first pass had 216 spoken lines. 64 stay, 142 are changed, 25 are new, 10 are gone. **So nearly everything is spoken again,** and Lulu needs a voice (10 lines), the same as in Jerusalem. Noa's good take can only be kept for the lines that aren't listed. Whatever isn't in the list stays word for word.

## What was wrong

Four readers who knew nothing got only what one sees, hears and reads: one the chapter as built, the others my three passes, one after the other. A fifth got only the talk, and judged nothing but how it sounds. They were machines, not people, and all of them knew the story of leaving Egypt; that they said so where it helped them is the best one can do here. A real person still has to.

The first one couldn't say, from the game alone: that these people were slaves · what "tonight" is · who Moshe is · that Meryt is Egyptian · that the lamb is going to be killed (Atara knew, the player didn't) · what Meryt is asking her · that somebody is going to die that night, and who · what the blood is for · that Paser is dead.
The last one could say all of it. They also found what the others had missed: some things were only said if the player says a lot. Whoever says little believed Paser would have lived if he'd stayed; and Uri answered a question nobody had asked. So now everybody hears "I know your door's only for your people." and "We have to kill him, Noa." After these last changes nobody has read it cold again.

What the last reader still didn't know, and what stays that way: who Yosef is, why the oldest child, where their own land lies. "Where this comes from" in the ❚❚ menu says where one can read it.

## What a player understands after each scene

| Scene | |
|---|---|
| 1 `tomorrow` | I'm Atara. We were slaves in Egypt. Tonight we're leaving. My father doesn't believe it, because the last time came to nothing. My daughter named the lamb |
| 2 `straw` | We still get up for work nobody makes us do. Terrible things have hit Egypt, not us. Meryt is Egyptian, lives behind our wall, and is hurt that I had light and said nothing |
| 3 `asking` `street` `asked` | Grandpa makes Noa a weight for spinning. We're all to ask the neighbors for silver. I'm ashamed to ask Meryt. She knows the lamb will be killed, gives me her grandmother's scarf, and asks if I'm coming back |
| 4 `wall` | Grandpa was a hidden baby. The two families saved each other's children through that wall. Tonight the oldest child in every house is to die, and Paser is one |
| 5 `rope` to `shoes` | We have to kill the lamb. His blood on the door keeps us alive. Nobody goes out till morning. Grandpa won't put his sandals on |
| 6 `meal` `awake` | Why Grandpa says "tomorrow": once he didn't go, and those who went were killed |
| 7 `knock` `lentils` | Meryt wants her boy to be with somebody. I can let him in; it won't save him. I talk to her through the wall until she screams |
| 8 `bread` to `last` | The king says go. Paser is dead, whichever way I walk. Grandpa is outside. The stone is chipped, and it still turns |

## Lulu's voice

Ten lines, at the start of 1 and 2, when Meryt first appears, before the neighbors in 3, and one at the very end. None from the evening on: there she keeps quiet. Her last one ("I always thought it was just chipped.") goes with the one that ends Jerusalem.

## What the engine changes besides words (all in the patch)

- `rope`: Grandpa doesn't hold anything up any more. He only says "No, sweetheart. We can't."
- `shoes`: after the bar is down, Uri says one line.
- `noon`: Noa asks for help with her strap; between her sandal and his own he says a line.
- `step`: first he says he's outside, then the strap breaks.
- `meryt`: whoever walks past her hears it, too: "I have to bury Paser." So nobody leaves without knowing.
- `road`: two more lines about where they're going; one of the woman's lines is gone. The last answer about the stone has a line now instead of silence.
- `lentils`: the ninth piece is "and the salt", the tenth "only at the end."; the cry still comes after the ninth. **The silence after it stays as it is. No word there.**
- `knock`: **an old mistake is out:** whoever opened the door heard Meryt say "Go back to sleep" first. Meryt has a new line before she asks.
- `awake`: Grandpa's last line is gone; he holds the stone up and says nothing.
- `cast` has `lulu`: a name for the glass, nobody one sees.

## "Where this comes from": two lines more

- Scene 2: "The frogs, in the houses and in the dough (Shemos 7:28–29)."
- Scene 3: "That they had worked for so long without pay, as a claim made later (Sanhedrin 91a)."

## Music and sounds

The rule of the first version stays: it gets quieter from scene to scene. What exists already is in `../sound/EGYPT.md`.

| Scene | Music | What's missing |
|---|---|---|
| `tomorrow` | the family's tune, one string, quick and small | the baby waking; the cheese knocked on the wall (it's a joke, one has to hear it) |
| `straw` | the same tune, slower; it stops when Meryt says "Those three days in the dark" | bare feet in stubble; straw falling, bit by bit |
| `asking` | none: the drill is the music | nothing; the stone turns without a sound |
| `street` | the tune with a hand drum, nearly cheerful | many neighbors at once, doors, metal on metal |
| `asked` | none till they laugh, then the string, softly | the chest's lid; cloth |
| `wall` | one low note under the story, gone before "Is it true, about tonight?" | Meryt pottering about over there: a spoon, a pot |
| `rope` | none | the rope running through her hand; his feet, going away |
| `strokes` `cloth` `shoes` | the tune comes back with the mirror, and goes with the bar on the door | the bunch of twigs on wood; things put down on cloth |
| `meal` | none | six people eating standing up; sandals shifting |
| `awake` | one string, very slow, under Grandpa's story | everybody else's breathing |
| `knock` `lentils` | **none at all**, till the gray morning | nothing new |
| `bread` `noon` | a drum, like a heart, no tune | hurrying feet, bundles, animals |
| `step` | the family's tune the moment he's outside, all of it for the first time | the strap |
| `meryt` | it stops again when he looks over there | nothing |
| `road` `last` | the tune, wide, many strings; at the whistle only the string is left | thousands of feet, carts, a baby, sheep |

## What one hears and what's written on the glass, without a voice

What Atara says herself (hold, let go) has no voice; the lentils have theirs.

| Scene | Where | Was | Is now |
|---|---|---|---|
| `tomorrow` | button | Hold on | Pull (hold) |
| `tomorrow` | goal | Out, to the straw. | Go out and get straw. |
| `straw` | goal | The straw. | Go to the field. |
| `straw` | goal | The long way home, by the hand. | Walk home with Noa. |
| `straw` | tell | We were told to keep him four days · and this is the fourth · and after today he isn't ours any more. | Moshe said to keep a lamb for four days · and today's the fourth day · and after today we won't have him any more. |
| `asking` | button | Hold, and let go | Drill (hold, let go) |
| `street` | button | Hold when it wants to slop | Hold it steady |
| `asked` | tell | They haven't said · Papa says it's all talk · I've washed the big bowl · No. | I don't know · Papa says we're not even going · but I've started packing · No. We're not coming back. |
| `asked` | again | It's a simple question. | Atara. Are you coming back? |
| `wall` | button | Hold, and let go | Rock him (hold, let go) |
| `rope` | tell | He isn't going to be here tonight · we were told to keep him, and now we were told what for · tonight we're going to eat him, all of us together. | He can't stay with us tonight · we have to kill him · and tonight we're going to eat him, all of us together. |
| `rope` | button | Her hand | Hold her hand (hold) |
| `cloth` | button | Push, and let go | Knead (hold, let go) |
| `cloth` | goal | One cloth. What comes along? | Pack. Not everything fits. |
| `awake` | button | Hold, and let go | Rock him (hold, let go) |
| `knock` | tell | I can't come out · nobody's allowed out before morning · you can bring him in · I don't think it helps. | I can't come out · nobody's allowed out till morning · you can bring him in · but I don't think it'll help him. |
| `knock` | again | It's cold for him. | He's cold out here. |
| `knock` | or | Lift the bar | Let him in |
| `lentils` | button | Hold, and let go | Rock him (hold, let go) |
| `lentils` | sentence | Wash them · till the water's clear · take out the little stones · let them stand · water, two fingers over · an onion, whole · don't stir · not too much fire · and salt only · at the end. | Wash them · till the water's clear · take out the little stones · let them soak · water, two fingers over · an onion, whole · don't stir · not too much fire · and the salt · only at the end. |
| `lentils` | button | Hold, and let go | Rock him (hold, let go) |
| `bread` | button | Push, and let go | Knead (hold, let go) |
| `noon` | tell | Papa, it's morning · everybody's outside · I'm not going without you · I'm going without you. | Papa, it's time · everybody's outside · I'm not leaving without you · yes, I am. I'm leaving. |
| `road` | goal | With the others. | Go with the others. |
| `road` | tell | It fell down in the night · it fell out of Grandpa's hand · because somebody cried · next door. | Grandpa dropped it in the night · because somebody screamed next door · it was Meryt · Paser died. |
| `road` | again | Mama. It WAS in the middle. | Mama? What happened to it? |

## Every spoken line that changes

### `tomorrow`

| Who | Was | Is now |
|---|---|---|
| Lulu | *new* | I'm somebody's mother. My name's Atara, and that's my little girl, Noa. |
| Lulu | *new* | We're in Egypt. We were slaves here, making bricks for the king. |
| Lulu | *new* | But Hashem sent Moshe to get us out. And he says it's tonight. |
| Noa | Mama! Tomorrow's eating my stone! | **gone** |
| Noa | You have to let go, Mama. He only wants it if you want it. | You have to let go, Mama. When you pull, he pulls. |
| Lulu | *new* | Noa calls the lamb Tomorrow. Because that's what Grandpa says about everything. |
| Atara | No. | Tomorrow! Get out of there! |
| Atara | Uri. There hasn't been any work since the fall. | There's no work, Uri. There hasn't been for six months. |
| Uri | What does one do with a day? | So what do people do all day? |
| Atara | Papa. Today you have to pack. | Papa, you have to pack. We're leaving tonight. |
| Grandpa | I've packed. | I'm packed. |
| Atara | When? | Since when? |
| Grandpa | The last time. | Since the last time. |
| Atara | *new* | That was thirty years ago! |
| Uri | I've built with worse. | I've built walls with worse than this. |
| Atara | Moshe says it's tonight. | Why's your strap all wet? |
| Grandpa | Moshe. We're the same age. He got the river, I got the wall. | Noa's lamb was chewing on it. |
| Atara | Don't you want to? | Put them on, Papa. Moshe says it's really tonight. |
| Grandpa | I've wanted to for eighty years. When I'm outside, I'll believe it. | Moshe's my age, you know. He's got better knees. |
| Atara | Come on. The straw. | Don't you want to get out of here? |
| Grandpa | Wake me when it's tomorrow. | Sure I do. I'll believe it when I'm outside. |
| Grandpa | *new* | Wake me up tomorrow. |
| Noa | Tomorrow's in the bowl. | Grandpa! Tomorrow's in the bowl! |
| Atara | I know nobody's asked. Tell THEM. | Come on, we have to get the straw. |
| Uri | Nobody's asked for straw. | What for? Nobody's making us any more. |
| Atara | *new* | I know. I can't just sit here. |

### `straw`

| Who | Was | Is now |
|---|---|---|
| Lulu | *new* | The king kept saying no. And every time, something terrible hit Egypt. |
| Lulu | *new* | Frogs. Hail. Three days of dark. Everywhere but in our houses. |
| Atara | I woke up. | I woke up, and my feet just went. |
| A woman | Me too. | Mine too. All that straw we picked for their bricks, and we come back for more. |
| A woman | Idiots. | We're idiots. |
| Lulu | *new* | That's Meryt. She's Egyptian. She lives right on the other side of our wall. |
| Meryt | Good morning, Atara. You've got a lot of straw for somebody who's free. | Good morning, Atara. What are you doing with all that straw? |
| Atara | I don't know how to carry less. | I can't help it. |
| Meryt | Strange, how much straw grows on this path. | Funny. There's always straw on this path. |
| Meryt | You carry like a donkey with three legs. | You're leaving half of it on the road. |
| Meryt | My mother always lost straw on this path. When you were small, and they counted yours. | My mother used to drop straw here on purpose. So you'd have enough when they counted. |
| Atara | I know. I was the one who picked it up. | I know. I'm the one who picked it up. |
| Meryt | When it was dark. Those three days. You talked to me through the wall. | Those three days in the dark. You talked to me through the wall. |
| Atara | You didn't answer. | You never answered. |
| Meryt | I was listening. | I heard you. |
| Meryt | You had light, over there. | It wasn't dark on your side, was it? |
| Atara | …Yes. | …No. |
| Meryt | You never said so. | You didn't tell me. |
| Atara | No. | I didn't know how. |
| Meryt | They were wrong the third time. | The third time you got it wrong. |
| Noa | Why does Tomorrow live with us? | Why does Tomorrow live in our house? |
| Noa | Four's a lot. Can we have five? | Can we have him for five? |
| Noa | Then what's he going to do tomorrow? | So where's he going? |
| Noa | Does he know? | Why not? |

### `asking`

| Who | Was | Is now |
|---|---|---|
| Atara | What are you doing? | What are you making? |
| Grandpa | A weight. For a spindle. For the little one. | A weight for a spindle. So Noa can learn to spin. |
| Grandpa | If we go, she'll need one. If we stay, she'll need one. | She'll need it here too, if you're all wrong. |
| Grandpa | If your mother breathes. | If your mother holds still. |
| Grandpa | Look at that. In the middle. | Look at that. Right in the middle. |

### `street`

| Who | Was | Is now |
|---|---|---|
| Lulu | *new* | Moshe told us all to go ask the neighbors for silver and gold. |
| Lulu | *new* | Fair enough, nobody ever paid us. But I'd never even asked Meryt for an onion. |
| A man | I said, “Silver.” She gave me this. What do I do with it? | I asked her for silver, and she gave me a mirror. What do I do with a mirror? |
| Uri | Look in it. | Keep it. It's worth something. |
| A woman | I only asked how she was! | I only asked how she was, and she gave me her ring! |
| Another | “Please,” he said. Moshe. PLEASE. What can you say to that? | I didn't want to ask. But Moshe said please. |
| A man | I have. | **gone** |
| Paser | It isn't broken. You are. Keep it. | It isn't broken. Keep it. You have to practice. |

### `asked`

| Who | Was | Is now |
|---|---|---|
| Meryt | He bleats all night. | Your lamb was at it all night. |
| Meryt | I know what he's for. The whole street knows. | I know what he's for. You're going to kill him and eat him. |
| Atara | Yes. | Tonight. Yes. |
| Meryt | My mother would have bowed to him. I've only told him to be quiet. | My mother prayed to sheep, you know. I just want to sleep. |
| Meryt | Lentils. | Are those lentils? |
| Meryt | You did them right. | You got them right this time. |
| Meryt | You've come for something. | That's not why you came. |
| Atara | They've told us to ask. | We're supposed to ask you for something. |
| Atara | …Silver. Gold. | …Silver. And gold. |
| Meryt | Give it here, before you water the floor. | Give it here, you're spilling it. |
| Meryt | What do you still WANT, all of you? | We had frogs in the bread. We had hail. And now you want my SILVER? |
| Atara | Clothes would do. | Or clothes. Clothes would be fine. |
| Meryt | It was my grandmother's. | This scarf was my grandmother's. |
| Meryt | *new* | If you go… are you coming back? |
| Meryt | Your father's been right for thirty years. | You don't know? |
| Meryt | You never wash the big bowl. | Your father's been saying that for thirty years. |
| Meryt | Good. Somebody should. | You're packing? Then you mean it. |
| Meryt | *new* | Good. I wouldn't either. |

### `wall`

| Who | Was | Is now |
|---|---|---|
| Meryt | Like that. Exactly like that. | Hear that? That's how he screamed. |
| Meryt | Eat. | Eat your food. |

### `rope`

| Who | Was | Is now |
|---|---|---|
| Noa | Where IS he then? | So where's he going to sleep? |
| Noa | What for? | WHY? |
| Uri | I'm going to do it. Me, nobody else. I'm quick, and he knows me. | We have to kill him, Noa. I'll do it. I'm quick, and he knows me. |
| Uri | For a moment. | For a second. |
| Noa | Why HIM? | But why HIM? |
| Uri | Because it's from him, what goes on the door. So that WE know who's in here. | We need his blood for our door. Then none of us dies tonight. |
| Noa | And if we just keep him? | Can't we just keep him? |
| Grandpa | They've said, nothing's to be left till the morning. Not a bit. | No, sweetheart. We can't. |
| Noa | You should have told me on the first day. | You should've told me the first day. |
| Uri | And tonight it goes past. Past this door. | **gone** |
| Grandpa | I've been keeping something for tomorrow for thirty years. Look at it. | **gone** |

### `cloth`

| Who | Was | Is now |
|---|---|---|
| Atara | That one's for the morning. | This is just for tonight. We'll make more for the road in the morning. |
| Grandpa | Your mother's. She used to come out to the field with it, when I couldn't lift my arms. | This was your mother's. She'd come out to the field with it, when I was dead tired. |
| Grandpa | With fish, and warm water. And then she held it up, for both of us. “Look. I'm prettier.” | She'd bring me fish. And then she'd hold it up and say, “Look, I'm prettier than you.” |
| Atara | And? | Was she? |
| Grandpa | She was. | Oh, by a mile. |
| Atara | What do you want with a brick mold? | What do we need a brick mold for? |
| Uri | There'll be walls there. | I'm going to build us a house. |
| Uri | Wherever there are people. | I don't know. Wherever we stop. |
| Noa | Then they'll think we're dirty. | Then people will think we're dirty. |
| Grandpa | That one's been ready for thirty years. I don't know what you're all running around for. | I don't know what you're all running around for. |

### `shoes`

| Who | Was | Is now |
|---|---|---|
| Atara | Papa. | Papa. Your sandals. |
| Grandpa | I'm sitting very well. | I'm fine like this. |
| Atara | Everybody's got them on. | Everybody's got theirs on. |
| Grandpa | Everybody's young. | My feet hurt. |
| Uri | Whoever eats of it has to have his shoes on, Papa. That's what they said. | You need shoes on to eat it, Papa. We all do tonight. |
| Grandpa | I can't chew it. Then I don't need the shoes. | I can't even chew it. |
| A woman | You too? | Are we late? |
| Atara | Come in. | No, come in. It's a whole lamb, we need you. |
| Uri | *new* | That's it. Nobody goes out till morning. |

### `meal`

| Who | Was | Is now |
|---|---|---|
| Atara | Everybody's standing. | Everybody's standing, Papa. |
| Grandpa | I've been standing for eighty years. | All night? |
| Noa | Is it supposed to be like that? | It's bitter! Is it supposed to be like that? |
| Grandpa | So that you know how it was. | Because it was bad here. Really bad. |
| Noa | All of him? | Are we eating ALL of him? |
| Uri | *new* | All of him. There can't be any left. |
| Noa | Then there won't be a Tomorrow any more. | So he's all gone. |
| Grandpa | He was good company. | Yes. …I liked him too. |
| Grandpa | All of him. Nothing for tomorrow. | **gone** |
| Grandpa | No. | **gone** |
| Grandpa | There'll be a morning. | **gone** |

### `awake`

| Who | Was | Is now |
|---|---|---|
| Grandpa | They knocked, that time. At night. “Come on,” they said. “It's now.” | Thirty years ago some of our people left. They knocked here, at night. “Come on, now!” |
| Grandpa | I had one of them on already. The left one. | I already had one sandal on. The left one. |
| Grandpa | I said, “Tomorrow.” | So I told them, “Tomorrow.” |
| Grandpa | There were a lot of them. I knew every one. I'd have been in the third row. | They got killed on the way. I knew them. |
| Atara | You never told me that. | Papa. You never said. |
| Grandpa | You weren't born yet. If I'd put on the other one, you wouldn't be. | You weren't born yet. If I'd gone, you wouldn't be here. |
| Grandpa | Since then I've been saying it. Tomorrow. It's a good word. Nobody can prove you wrong. | **gone** |

### `knock`

| Who | Was | Is now |
|---|---|---|
| Meryt | Atara. | Atara. It's me. I've got Paser with me. |
| Meryt | I'm not going to stay long. | You heard what they're saying about tonight. |
| Meryt | You've heard what they say. I didn't believe the other things either. | I didn't believe the other things either. And they all happened. |
| Meryt | He could sit by the wall. He's very quiet. He wouldn't be in the way. | I know your door's only for your people. |
| Meryt | I've woken you. Go back to sleep. | But could he sit with you? He's very quiet. He won't be in the way. |
| Meryt | *new* | I woke you up. I'm sorry. Go back to sleep. |
| Grandpa | I came through there. I was smaller. | I came through that wall once. I was smaller. |
| Paser | Is there any left? | Is there any meat left? |
| Grandpa | No. There isn't supposed to be. | No. We had to finish it. |
| Meryt | Give him back to me. | Give him back. |
| Paser | That's a good one. | That's a good stone. |

### `lentils`

| Who | Was | Is now |
|---|---|---|
| Atara | About what? | What about? |
| Meryt | You know about what. | The lentils. Do the lentils again. |

### `bread`

| Who | Was | Is now |
|---|---|---|
| Voices | Go. Please. All of you. Go! | Go! The king says go! Please, just go! |
| Voices | *new* | My son's dead! Go, before we all die! |
| Atara | It hasn't got time. It has to come the way it is. | There's no time. We'll take it like this. |

### `noon`

| Who | Was | Is now |
|---|---|---|
| Uri | Atara. They're going. | Atara, come on! Everybody's leaving! |
| Grandpa | I can hear them. They've got feet like oxen. | I can hear them. They sound like oxen. |
| Grandpa | That's what your mother would've said. That's why I didn't wake her. | Your mother never got me up either. |
| Noa | It won't. | Grandpa, my strap keeps coming off. |
| Grandpa | *new* | Well. Now that I'm down here anyway. |

### `step`

| Who | Was | Is now |
|---|---|---|
| Grandpa | I told you. | Look at that. I'm outside. |
| Noa | That was Tomorrow. | Grandpa! Your strap broke! |
| Grandpa | There's a rope in there. | That was Tomorrow. He was chewing on it. |
| Grandpa | *new* | There's a rope in my bundle. That'll hold it. |

### `meryt`

| Who | Was | Is now |
|---|---|---|
| Meryt | And who'd stay with him? | I have to bury Paser. |
| Meryt | For the baby. | This is for the baby. To carry him in. |
| Meryt | I heard you. | I heard you last night. The whole thing. |
| Meryt | Go. | Go on. Go. |
| Meryt | *new* | Atara! Take it, it's for the baby. I have to bury Paser. |

### `road`

| Who | Was | Is now |
|---|---|---|
| A man | What are we waiting for up there? | So where are we going? |
| A woman | For Yosef. They're bringing him along. Somebody promised him. | Back to our own land, Moshe says. |
| A man | *new* | Then why's everybody stopping? |
| A woman | You too? | They're bringing Yosef's coffin. He made us promise to take him home. |
| Grandpa | Good. I'm not the slowest, then. | Good. So I'm not the slowest. |
| A woman | Don't let it rest, or it'll rise. | Keep kneading, or it'll rise on you! |
| Noa | There's a bit missing. | There's a piece missing. |
| Noa | It isn't in the middle any more. | The hole's not in the middle any more. |
| Noa | You should have looked for the piece. | A piece broke off. You should've looked for it. |
| Atara | I woke up. | **gone** |
| Noa | Doesn't matter. It's still nearly round. | **gone** |
| Noa | *new* | Why was she screaming? |
| Noa | *new* | But he was teaching me to whistle. |

### `last`

| Who | Was | Is now |
|---|---|---|
| Grandpa | Come here. Now we'll see what it can do. | Come here. Let's see if it still works. |
| Grandpa | It's going, isn't it? | So what? Look at it go. |
| Lulu | *new* | I always thought it was just chipped. |

## Checked

- **Facts:** the facts session went through seventeen of the sentences that are now said outright. Two needed a small change and have it: the order of the plagues, and that *all* who left early were killed.
- **Played** by a script with the controller: from start to end, saying nothing (31½ minutes) and, just before the last few changes, saying everything (29½; the old one took 27); the knock once more with the door opened; and once walking past Meryt. No trouble. The game's own tests `storyegypt`, `storynight`, `storynightlook`, `storyreal` and `storytomorrow` ask for old words and need the new ones.
- **Not checked:** how it sounds, how it looks with the new lines, and what a person says who doesn't know the story.
