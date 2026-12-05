# ci/cardoors — real car doors

## Left
- Nothing from the brief. (The 🚌 bus / 🚑 ambulance riders in `rides` board their own vehicles' doors, not a car door.)

## Done (landing 4)
Fares and the crew (`hustle/rider.js`) open her passenger door to step in and out, it shuts after them (cardoors › FARES;
picture `3d/docs/qa/cardoors-4-fare-stepping-in-2026-12-04.png`); the parked car rises a touch on its springs as she steps out.

## Done (landing 3)
A speech bubble over her head is nudged down under the road sign (foot/bubbles.js › `sign()`), never on it (cardoors › THE SIGN).

## Done (landing 2)
Her other parked cars (`features/cars` getIn) open their own door, the parked car stays until she's seated (test `cardoorscars`);
a friend's 🚗 RIDE opens their passenger door from that side and it swings shut on their car (cardoors › PASSENGER).

## Done (landing 1)
Her convertible's doors carved from the merged body (0 extra draws shut), get in / out through the door (hand to the handle, an
overshoot on the swing, a duck through the doorway, the door's latch + thunk), the hurried 0.42 s hop, a second press skips, out on
the clear side, the hard-tops she borrows / hails / valets / Ima's minivan through their full build's door, other players see it
(foot code 8). Tests `cardoors`, `cardoorsmp`. Pictures `3d/docs/qa/cardoors-*-2026-12-04.png`.
