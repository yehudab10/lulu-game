# 🚇 The subway is a place (roadmap 87, `ci/subway`, `features/subway/`)

The owner, 2026-12-22: "let's add a view inside the train. I know when riding the train in Midwood, you can't see inside the train… maybe have the go into the
train station, pay a fare or avoid the fare, with consequences and risk, and other things to do. And you could even have crazy people come on the
train, on the subway, just like in real life, with occasional, like really crazy people. Just have like more immersion, more interaction, fit it all into
the rest of the game as well." To "which rides: the Midwood stops, the last stop before Manhattan, Coney Island?" the owner's own answer was "maybe both options": so ALL of them.

**Built on `features/qtrain/engine.js` (`ci/qtrain`: the car she's really in, on the long rides) and `useit/station.js` (Midwood's stations; between two
Midwood stops she is hidden in the train and watches it from outside).** Start from `ci/qtrain`; merge main when it has landed.

## 1. Inside the train, on EVERY ride (first, it's what the owner asked for first)
- Every Q ride starts **inside**: she sits, stands, holds a pole, walks the car, looks out. Between Midwood's stops the windows show the REAL Midwood going by:
  the car's inside is put round her on the moving train, not a painted view. The long rides keep the view they have.
- **Both options:** the look button changes inside ↔ outside at any time, on any ride where outside exists; the last choice is kept.
- One car, one look (seats, poles, ads, the stop sign counting the stops), lit by the hour, dark in a tunnel. Fuller at rush hour, nearly empty at night.
- Never slower or longer than today's ride: she can still doze to her stop.

## 2. The station: go in, pay, or don't
- ✋ the station house's doors → **inside**: a booth with an agent, turnstiles, the map, the board, a bench, stairs to the platform; then the train really comes in and
  she steps on. One room engine, a look per stop: Midwood's small tiled houses, Broadway's underground, Coney's terminal. Pressing on through with the fare paid takes seconds:
  an everyday ride must not become a chore (the walk from the door to the platform ≤ 10 s; a card in 📱 that taps by itself).
- **The fare:** a coin or two. **Nobody is ever stranded:** no coins → the agent sighs and opens the gate ("Pay me when you're rich"), and remembers it, and says so when she is.
- **On Shabbos and Yom Tov** the gates stand open and nobody pays; no buskers, no sellers. The trains run as they do today.
- **Not paying (golden rule 14: the world says no):** hop it, slip through close behind somebody, or the gate a stranger holds open. What stands in her way is people: an agent who
  shouts, an officer who may be on the platform, in plain clothes, or behind the pillar today (view cones, as in `homes`), a camera. Regulars notice. It gets riskier the more
  she does it on one line (patience, not a counter she's shown). Caught: walked out and a ticket worth many fares; unpaid tickets go to court like any other (`law`). It saves a coin or
  two and never pays any: no faucet. A crowd makes it easier; so does a friend who distracts the agent.
- Children pay nothing and never do any of this.

## 3. Who's on the train
**Ordinary people first** (reading, asleep on a stranger's shoulder, doing make-up at 40 mph, the family with a stroller and nine bags), so the odd ones stand out.
**Then the characters.** Most rides: nobody special. Some rides: one. **Once in a long while: somebody you'll tell your friends about.** Rare enough to be a story, seeded by
the train's own departure, so friends in the car meet the same person. Each one is a small SCENE with a beginning and an end, and her choices matter:
ignore it · play along · answer back · change cars · get off early. Ideas (the builder writes more, 20 at least, in rarity tiers):
- "SHOWTIME!": two teenagers and somebody's zaidy, who is by far the best dancer. The pole is involved. Clap, dance, or lose your hat.
- A man in full snorkel gear before the bridge. "You'll thank me." He's giving lessons.
- A woman auctioning her seat. It's going for eleven. There are thirty empty seats.
- A man walking a pigeon on a leash, who wants to see everybody's ticket. The pigeon has a badge.
- Someone cooking a whole cholent under the bench. The entire car is quietly waiting for it.
- A man having an argument with the map. The map is winning.
- A fellow who announces every stop wrong, with total confidence, and people get off.
- A whole wedding party going the wrong way. The groom is on the other train, waving.
- A lady who's sure Lulu is her niece Shprintzy, and is disappointed in her.
- THE LEGENDS (very rare): the man in the gold suit who says he owns the Q, and has the keys; the conductor who narrates her life over the loudspeaker and knows too much; the 3 a.m. car
  where everybody is dressed as Lulu.
**The line:** the joke is what they DO, big and strange and mostly delighted with themselves. Never illness, poverty, homelessness, race, faith or a drug as the joke; nobody
who frightens or touches her; no preacher and no politics. Some turn out to be right, kind, or famous.

## 4. Things to do
Give the seat up (or don't, and be looked at) · hold the doors for a runner, who may be a friend · read over a shoulder · the paper someone left (today's real stocks and gossip) · chips
from the machine that keeps your coin · a melody with the platform's busker, or a hat of her own (small and tapering: `earn`'s rules) · the lost-and-found: hand in a bag, or don't · mind the gap: a
dropped phone on the tracks is a job for the man with the long stick, never for her · a train held "because of a train ahead of us", when the whole car starts talking · a door
in the tunnel wall with a light behind it (an old closed station: a secret).

## 5. How it fits the rest of the game
Gelt Street's traders at rush hour, talking about real `stocks` · companies' ads in the car and on the platform (`ctx.timessq` ads, roadmap 85 B) · a pickpocket in a full car
(`thieves`, with its counters) · her fame: people stare, or a photo of a CEO hopping a turnstile is a `scandal` · partners (one looks out) · a visiting nurse, a dog in a bag (`pets`), things in her hand
(`houseitems`) · the Q as the quick way when Times Square is jammed, and to make a curtain · characters she's met turn up elsewhere (`react`): the pigeon man sits in the courtroom.
**Friends:** the same car, the same scene, at the same moment (seeded; no new relay traffic).

## Limits
Dina's mode gets nothing. No new pop-ups. Nothing holy as a gag. Nobody hurt, nobody on the tracks. Chased = the doors close without her, as on the Q now. Kill switch, `?subway=0` = today's rides.

## Speed
In the car or a station the town isn't drawn where it can't be seen; between Midwood's stops it is, so the car's inside is one merged mesh and the riders the instanced crowd.
Bar: no slower than the walk outside on LOW and MEDIUM (4 alternated pairs); nothing left on the graphics card after leaving.

## Order (land each when it's good, tested and looked at)
1 the inside view on every ride → 2 the stations and the fare → 3 the characters → 4 things to do and the ties. Pictures to the coordinator after each.
