# ci/bugs-town: bug hunt 3 of 7, the home towns on foot (2026-12-25 21:00 → 2026-12-26 21:00 UTC)

Fixes only. How I play: a page I drive by hand with a finger at 390x844 / 844x390, and random players who walk through town, press every ✋
and interrupt themselves (phone, pause, arrest, reload, out of town). Plus checks over the whole source: undefined names, imports, `ctx.x.y`
that doesn't exist in the running game, events nobody sends.

## Fixed
1. **The bunker hides her from the cops** (it was meant to and never did: `ctx.law.stars` doesn't exist). With a cop right behind her it doesn't, like at home. Test `bunker`.
2. **The people who vanished go home at night**: at home their carts stood manned at three in the morning (`ctx.atmos.hour` doesn't exist). Test `gone`.
3. **Lulu moves again in street scenes**: she stood still while she frightens, claps, eats, takes, gives, sings (`ctx.foot.lulu` didn't exist; vanish, missing, gone, animals, ilbeach, iltrouble). A bug report now says where she stands on foot, too. Test `foot`.
4. **Stars after a BONK** (a robbery that ends under a kugel pan: `ctx.foot.stars` didn't exist). Test `foot`.
5. **The hotwire slider let nobody go**: ✋ at somebody's car and the only ways out were taking it or setting off its alarm. The stick (let go, pushed again) or back walks her off; a slip already made still counts when she comes back. Test `foot`.

## Told the session it belongs to
- 4: the cinema counter, "Something else…" crashes (`B is not defined`, cinema/room.js:52), played.
- 2: the vending route at the precinct while wanted (`ctx.law.wanted()` is a number), read.
- 5: ilstreet/war.js `react.deed`, iltrouble/street.js `town.here`, ilstreet/life.js `foot.quiet`, read.

## Seen, not fixed
