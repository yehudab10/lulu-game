# Egypt: the row

![the plan](plan.png)

**First version** (27 December), drawn after scenes 1 to 3 of `script/1-egypt.md` and the outline for the rest. The row is ours: such a mixed row isn't known.

- [`../ch1-graybox.json`](../ch1-graybox.json): the gray box: `blocks`, `spots` (id, x, z, facing, scene), `cams` (one or more a scene, for a phone on its side and `up` standing up), `pieces`. Same form as Segovia's, made by `plan.py`.
- `plan.py` checks itself: every spot can be reached by somebody 0.7 m wide, nobody gets out of the world, and from every camera nothing hides what it must show, on its side and upright.
- `python3 plan.py && python3 draw.py` makes everything again.

**Everything is one piece**, the row with both houses inside, the stubble behind and the road's beginning: nothing loads in the middle of a scene. The roof is a small second piece.
