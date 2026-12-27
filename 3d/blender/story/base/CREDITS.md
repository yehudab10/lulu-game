# The measured base of the heads and hands, forearms, feet

Heads (since 2026-12-27) start from the **MakeHuman** base mesh and shape targets: `3dobjs/base.obj` and `targets/` of [makehumancommunity/makehuman](https://github.com/makehumancommunity/makehuman), commit a8bc2d5.
Those files are assets, released as **CC0 1.0** in September 2020 (`LICENSE.md` part C and `LICENSE.ASSETS.md` there; each file says so in its own head; read on 2026-12-27). Hands (since 2026-12-27) come from the same mesh, with `rigs/default_weights.mhw` for the finger joints (its own head says: license CC0). The program itself is AGPL: **none of its code is used or copied.** We read the data with our own `mh.py`.
MakeHuman Team, www.makehumancommunity.org. CC0 asks for no credit; we give it gladly.

The data isn't in this repository. To build a person: `git clone --depth 1 https://github.com/makehumancommunity/makehuman` and `MH_DATA=…/makehuman/makehuman/data`.
Nothing here is scanned from, or modelled on, a real person.
