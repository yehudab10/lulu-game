# ci/cardoors — real car doors

## Left
- Her other parked cars (`features/cars` › getIn) still hop: that feature takes the parked car off the street before the hop; move `drop(k)` into hopInto's `before` once its props tick tolerates a car being got into.
- Friends' passenger seat (`together/car.js`) and NPC passengers (`rides`) still hop (no car object of hers to open there).
- No springs dip on the parked car as she steps OUT (the driven car dips as she sits in).

## Done (landing 1)
Her convertible's doors carved from the merged body (0 extra draws shut), get in / out through the door (hand to the handle, an
overshoot on the swing, a duck through the doorway, the door's latch + thunk), the hurried 0.42 s hop, a second press skips, out on
the clear side, the hard-tops she borrows / hails / valets / Ima's minivan through their full build's door, other players see it
(foot code 8). Tests `cardoors`, `cardoorsmp`. Pictures `3d/docs/qa/cardoors-*-2026-12-04.png`.
