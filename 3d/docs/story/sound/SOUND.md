# The sound of Story Mode

Two films to judge it by, the same scene, the same noises. Headphones first, then a phone held in the hand.

- **`corner-voices.mp4`**: Oro and Mosé speak.
- **`corner-breath.mp4`**: nobody says a word. The words are written, their mouths stay shut, and one hears them breathe.

## What I think, and what I can't know

**I can't hear.** I've chosen by measuring: a recognizer understands every word in the finished mix (all 43, in the room and over the noises), nothing is clipped, no metallic tone sticks out, the pitch falls where a tired man's would, there are real breaths and pauses. A line can pass all of that and still be read out instead of meant. Only the owner's ears settle it.

So listen to three places:

1. *"There. I'll look and see people."* (voices, 0:40). It's the tender line. If it sounds like a machine there, even slightly, voices like these aren't good enough for this story, whatever the other lines do.
2. *"How long?"* and *"And?"* (0:19, 0:24). Oro's lines are one or two words, and that's where such voices are weakest: the sound is right, but nothing went on in her beforehand. I trust these least.
3. *"Then the heel was finished"* (0:27): the thread has stopped just before. That works in both films, and needs no voice.

**My proposal: build on the version without words.** It can't play a line wrongly, costs nothing when the script changes, and leaves the reading to the player. If the owner wants the words spoken: real actors, once the script is final. The made voices would do as a sketch to time the scenes by. Bad acting would hurt this story more than silence.

## The rules

1. **The words are always on the screen.** Sound off, a quiet phone, a deaf player: nothing is lost. (`talk.js` works like that already.)
2. **What stops is louder than what starts.** Mosé works all through the talk: the thread goes through the leather every two and a half seconds. After "And?" it doesn't, and he says that the heel was finished. That silence is the effect; nothing is put on top of it.
3. **Nothing plays under a talk to say how to feel.** No music in either film. If the story wants an instrument, it gets one, alone, in a place where nobody speaks.
4. **Nothing holy comes out of a machine:** no blessing, no Shema, no psalm, no chant, and no voice over a scene of prayer. Where somebody prays, the room is heard: a floor, a sleeve, a flame. Whether even a murmur through a wall is right is for the rabbi.
5. **Voices belong to nobody.** Each is made from a written description of a voice. None is a copy of a person, named after one or given an accent.
6. **Children** (Luna, seven): proposed, not decided. A made-up child's voice is where a machine is most quickly heard and least forgiven. My proposal: Luna never speaks aloud, whatever is chosen for the grown-ups. One hears her feet, her breath asleep, a laugh from another room.

## What a chapter sounds like

| | The ground under everything | What comes near | What stops |
|---|---|---|---|
| 1 Egypt | straw, bare feet on dried mud, a lamb in the house | a bow drill in limestone: round and round, the player's own rhythm | the drill, when one voice is heard through the wall. After that, for a long time, nothing |
| 2 Jerusalem | far away, dull, regular: the siege. Never a battle | millstones, a hand over a mouth, somebody chewing | the millstones. Then, day by day, voices on the street |
| 3 Spain | work: hammers, the smith, spindles on stone; bells that belong to the town, not to danger (`places/3-spain/5-sound.md`) | leather, wool, her own breath when she listens at a wall | on May 1 every workshop at once; from then on fewer each day; at the end only feet |
| 4 Kishinev | a yard: a pump, hens, a sewing machine behind a window | a bolt, whispering on a stair, feathers, which make no sound | the bells. Glass is heard from behind a door and never close |
| 5 Europe | | | *Nothing is planned, made or tried. First the owner reads its page* |
| 6 Brooklyn | a radiator, a refrigerator, newspaper on a washed floor, a radio next door | a peeling knife, small buttons, a brush with paint | the knife, for a moment, at "It came with the window" |

And in all of them the stone: *tk, t-tk*. It's the only sound that goes through the whole story, and it's never pointed out.

## How it's made

**Noises.** `make/foley.py` reads the film's own timeline: in which picture her heel comes down, when his hand sets out with the thread, when the stool takes her. Each sound is put there, so nothing is synced by ear. Sources: recordings given away under CC0 (list in `CREDITS.md`) and sounds computed here (the awl, the air, the flame, the room itself). The thread is a fingernail drawn over ribbed cloth, run faster and slower with his hand.

**The room.** A computed echo of a small plastered stone room: a handful of early bounces, less than half a second of tail, its brightness gone first. The street has its own, open above.

**Voices.** First I wrote down who is speaking ("a man of about thirty-eight, tired at the end of a long working day, a child is asleep upstairs"), then had whole talks made from that, so that he stays one man from line to line. Three tools, ten different voices for Mosé and eleven for Oro; then more takes of the two that fitted, and single lines again in the same voice. The lines were cut by hand between the breaths and set so that his hands and his words take turns. Loudness of speech: -20 to -22 LUFS by line. What came of the tools:

- **Kokoro**: clear and clean, but it can't be told how to say something, and in the pictures of its sound there isn't a breath between the sentences.
- **VoxCPM2**: took "quiet" at its word and whispered, down to a croak. Too much for a kitchen table. Another description might have helped; I stopped there.
- **Qwen3-TTS**: breathed in before a sentence, hesitated, and let an ending fall. Both voices in the film are from it. Not every take: about one in three was worth cutting.

In the version without words, the two small "mm" sounds are from the same made voices; the breaths and the sighs are people's, from CC0 recordings.

## Tools and licences

| | Licence | Used |
|---|---|---|
| Qwen3-TTS 1.7B VoiceDesign (weights, code) | Apache 2.0 | **used**, with the Base model of the same family (Apache 2.0) for single lines in the same voice |
| VoxCPM2 2B (weights, code) | Apache 2.0 | tried |
| Kokoro 82M (weights and its voices) | Apache 2.0; trained on free recordings | tried |
| OmniVoice | code Apache 2.0, **weights CC BY-NC** | not used: the licence doesn't allow it |
| F5-TTS, Fish S1-mini and other CC BY-NC weights | not for us | not used |
| ZONOS3-Mini | Apache 2.0, but its voices are clips of speakers with first names whose origin isn't said | not used |
| faster-whisper small.en (checks that every word is understood) | MIT | only for checking |
| DNSMOS (a machine's guess at how clean speech is) | MIT | only for checking |
| ffmpeg, NumPy, SciPy, librosa | free | tools, nothing of them is in the films |

All of it ran on one ordinary machine without a graphics card, without an account, key or payment. The licences are what the makers state on their pages (read 2026-12-27). Apache 2.0 covers the weights; what exactly a voice model has been trained on is stated only by Kokoro. **If that matters to the owner, it's a reason for real actors or for the version without words.**

## How the lines are kept in the game

- **One file a scene**, `3d/assets/story/3-spain/voice/<scene>.vox`: every line a small complete AAC sound of its own (m4a, mono, 24 kHz, 40 kbps), laid end to end, and a table in front: line, person, from, length, loudness, mouth. AAC because every iPhone plays it; Opus is smaller, but older iPhones don't open it.
- It's fetched **with the map's piece** (`pieces.<id>.files`), so it's there when the door opens. A line is only unpacked when the line before it is on the screen. One whole scene unpacked at once would be up to 19 MB, which is the chapter's whole sound budget (20 MB); two lines are half a megabyte.
- **How much:** today's Spain script has 286 lines and about 1,900 words, some 16 minutes at this pace. 40 kbps → **about 5 MB for the chapter**, the longest scene 1.1 MB; at 32 kbps 4 MB. The breaths and sighs of the version without words: 0.3 MB. Noises: 1 to 1.5 MB a chapter, most of them used again in every scene. The chapter may be 15 MB in all.
- **Whoever turns voices off doesn't download them.**

## How the mouth follows

Today the mouth spells the letters at a fixed speed. With a voice, each line brings its own list, `[seconds, shape]`, made beforehand from the sound: the recognizer says when each word is spoken, a small list says how it's pronounced ("heard" is four sounds, not five letters), and the loudness at that moment says how far the jaw opens. The shape comes 50 ms before the sound, as in people. The face already takes such a list (`face.say_`), so nothing in the look has to be rebuilt; both films here are drawn that way, with the look's own code. A breath opens the lips a little or not at all.

Without a list (a missing or new line) the face spells the letters as today.

## When it isn't there

| | What happens |
|---|---|
| **Sound off** | the words, at her own pace, as now; the mouths move by the list. Three switches: all sound, voices, noises. An iPhone's side switch is kept |
| **She taps on** | the voice goes away in 80 ms, not in the middle of a click; the next one waits a fifth of a second. A line is never cut by the clock, only by her |
| **She's slower than the voice** | the words stay. Nothing is repeated, nobody says "Well?" |
| **Lines she says herself** (`tell`) | each part up to a place to breathe is a sound of its own. While she holds, the words come at the voice's speed instead of a fixed one; when she lets go, it ends at the next place to breathe, not inside a word |
| **Behind a wall** (`listen`) | the same line, dull and at a third of the loudness, opening as her ear nears the crack; the words with holes stay the truth |
| **A file doesn't come** | the scene starts without it. No error, no waiting: the words are there |
| **Another tab, a phone call** | everything stops and goes on where it was (`sound.hush`) |

## What a new or changed line costs

- **Made voices:** the person's voice is kept as a description plus one reference take, so a line changed next month still sounds like Mosé. A line = six to ten takes, choosing, cutting, the mouth's list and a test: machine time of a few minutes, no money. Spain's 286 lines once: a day or two of machine time, and somebody with ears who listens to all of it. That can't be skipped, and an agent can't do it.
- **Without words:** a text change costs nothing at all.
- **Real actors:** every change is a new session. So: only record when the script is final, and keep the made voices as the placeholder until then.

## What is still weak

- **Nobody has listened to it.** See above.
- **Oro.** Three short lines aren't enough to know whether her voice carries. In Spain she has 58.
- **The hammer** is only heard over the black at the start and before one sees him: in the film he's sewing, not hammering. For a real heel the hands need another move.
- **The door** has no leaf in this scene. What one hears is the way in: cobbles, the threshold, then the floor and the small room.
- **No picture was changed, only its timing.** The talk now breathes at the speed of the words, so these films are about twelve seconds longer than the silent one, two of them black at the start.
- **The mouths** are right to about a twentieth of a second, but still the simple shapes of the look; an F or a B doesn't quite close.
- **A phone's own speaker** hasn't been tried. The quietest things (the flame, the air) will be lost there, and may be.
- **The noises are stitched together** by calculation. A person who does this for a living would want better leather.
- **No music.** I tried none: with one thin instrument the scene would start telling people what to feel. A hum of Mosé's would be better, and that has to be a person.
