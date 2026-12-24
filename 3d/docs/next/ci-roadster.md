# ci/roadster: 🛸 THE LUFTMENSCH, a car that flies a little (roadmap 106)

Owner, 2026-12-23: "add another Tesla car option. It should be way more expensive than the other ones. It's going to be the
Roadster thing that Elon Musk unveiled recently. And it's going to be able to have some sort of flying power similar to the real one.
And I guess it wouldn't be street legal, but the person could buy it anyways, somehow. Maybe illegally, you know, maybe some
different ways of acquiring it."

## What is true about the real one (looked up 2026-12-24)

- Shown on **15 October 2026** near Waco, Texas, after years of delays; production is promised for 2028 ("2028, actually").
- **Looks:** a stark white, angular body taken from the SR-71 and the F-35; hidden headlights; one taillight across the whole back;
  flush aero that comes out; tinted glass like a visor; a yoke, a middle screen and two small driver displays.
- **Three kinds:** Performance (for the road), Thrust (cold-gas thrusters at the back, limited), Rocket (ten thrusters all round,
  one seat, by invitation only; the maker's own page says it is NOT approved for public roads).
- **What the "flying" is:** it does not fly like a plane. Cold gas (compressed air, 200 or 600 litres: the reports differ) blown out
  of ten nozzles gives hops, jumps and turns in the air. Fans suck it to the ground. At the show it drove up a curved ramp until it was
  upside down, dropped off, turned over and landed, and hopped over a row of five vehicles. The tank empties and is filled again.
- **Not settled:** the price (deposits of 50,000 and 250,000 are reported, no final price); how much of the show was live (at least one
  outlet says parts were recorded).
- Sources: electrek.co/2026/10/15/tesla-unveils-cyberfied-new-roadster-kickflip · techcrunch.com/2026/10/15/tesla-reveals-spacex-powered-roadster-that-flies-and-falls-with-style
  · insideevs.com/news/812151/2027-tesla-roadster-price-specs-release-date · click2houston.com (16 Oct 2026) · autonocion.com (the doubts)

## The game's own version

**The Tushla Luftmensch** (Yiddish: a person who lives on air). "It flies. It falls. Everything in between is yours." An own faceted
wedge, open on top (her sheitel didn't fit under the roof), ten brass nozzles, a tank of air. No real name, logo or person.

- **LIFT** sits on the nitro control (touch button, RB / R1, Shift): tap = a hop over the car in front; hold = up, about 6 m at most
  (the air under it gets thin); feather it = hover. The tank is about 5 s. Driving fills it, braking fills it faster.
- **Landing** is the skill: soft = a little push forward; hard = a dent (a heart) and her speed.
- **It is never over a house.** Buildings, tubes and portals are solid at every height; cars, booths' arms, hedges and fences aren't.

## Decided

- Flight is `play`'s jump (`ctx.play.jump`) with a pilot: traffic, leapfrogs, crashes, the damage veto and friends' screens (the
  height is already sent) all work without a new wire field.
- The body is a KIT (`car.js › KITS.luftmensch`) that swaps the convertible's body and wheels: every place that draws her car gets it.
- Price 240,000 (the dearest car until now: 38,000; the best honest hour in the benchmark: about 2,100).

- A bad landing costs a heart (so a dent), never coins. No daily limit anywhere: the tank, the cops and the ground limit her.
- Nothing about it can be sold back or traded in (no dealer buys cars), so there is no way round to coins.

## Steps

1. **Built 2026-12-24, ON:** the car, the flying, the law, two ways to get it (the broom 240,000 · the crate 150,000 + a tank + ten nozzles), papers at City Hall
   (honest: 3 stamps, 60,000 · a boat 1,800, a helicopter 5,200, a lawnmower 700), what people say (`connect/tales.js`, `standing.js`, Sal, Hoch, Ima), friends see it fly.
2. **Next:** the show-floor prototype (a real job with a way to fail), the launch evening for people with too much money, a closed field where it may fly.

## Not done / know this

- The insurance man only has a line; there is no policy for it. The raid, thieves and the impound treat it like any dear car (no scene of its own).
- On a phone held sideways LIFT sits over HONK, where NITRO was: one thumb can't hold GAS and LIFT. Up there the car keeps its speed, so it flies, but a bigger LIFT is worth trying on a real phone.
- About 10 draws more than the convertible (the body has more kinds of paint) and about 8,000 triangles fewer, on LOW, same spot.
- Never heard or felt on a real device: the sound, the rumble, the DualSense triggers were only written.
