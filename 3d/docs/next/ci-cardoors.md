# ci/cardoors — real car doors

## Left
- NPC passengers (`rides`) still climb in with their own hop (they're not Lulu: no foot get-in to reuse).
- No springs dip on the parked car as she steps OUT (the driven car dips as she sits in).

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
