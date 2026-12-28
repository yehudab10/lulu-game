"""Bayis Sheni in its last decades, from OUTSIDE: THE MEASURES AS DATA. python3 bayis.py -> measures.md (metres worked out) and bayis.json; draw_bayis.py draws from the same numbers, view.py looks at it.
Along the building: e = amos east of the middle of the Kodesh HaKodashim, s = amos south of the building's middle line, u = amos up from the floor of Har HaBayis. Nothing inside the Heichal, no vessels, no avodah."""
import json, math, os
HERE = os.path.dirname(os.path.abspath(__file__)); AMAH = .48                       # Rav Chaim Naeh's. Change it here, and everything follows
# ── the building, in amos ──
KK, TRAKSIN, HEICHAL, WALL_H, ULAM, WALL_U, TA, WALL_TA = 20, 1, 40, 6, 11, 5, 6, 5                                         # Middos 4:7, from west to east
W_END = -(KK / 2 + WALL_H + TA + WALL_TA); HE_E = KK / 2 + TRAKSIN + HEICHAL + WALL_H; E_END = HE_E + ULAM + WALL_U; assert E_END - W_END == 100
AZ_W = W_END - 11; AZ_E = E_END + 22 + 32 + 11 + 11; assert AZ_E - AZ_W == 187; NS_E = AZ_E + 135                           # 5:1, 2:5
HALF = dict(body=35, ulam=50, upper=16, azarah=67.5)                                                                        # 4:7: 70 behind, 100 in front; upper = 20 inside + two walls of 6
LV = dict(har=0, nashim=6, yisrael=13.5, kohanim=16, heichal=22, top=116, cells=16 + 60, azarah_wall=40, lamps=6 + 50)      # Rambam, Beis HaBechirah 6:1-5; 100 amos high from the floor of the Azarah
SQ = dict(w=AZ_W - 100, e=AZ_E + 213, s=67.5 + 250, n=-(67.5 + 115))                                                        # Tosafos Yom Tov 2:1, "for example"
# ── the ground, in metres: x east, y north of the rock; walls from OpenStreetMap ──
AXIS = 84.3; COURT = 737.6; ROCK = (31.77802, 35.23529)
SW, SE, NE, NW = (-63, -262), (214, -215), (167, 252), (-151, 223)
E_ = (math.sin(math.radians(AXIS)), math.cos(math.radians(AXIS))); S_ = (E_[1], -E_[0])
def ground(e, s): return ((E_[0] * e + S_[0] * s) * AMAH, (E_[1] * e + S_[1] * s) * AMAH)                                   # amos along the building -> metres on the map
HOUSE = (-190, -250, 738.7); STREET = 719.5                                                                                   # the baker's house: height of its floor, likely +-6 m; roof 3.2 above it; the street at the southwest corner
m = lambda a: f"{a * AMAH:.1f}".rstrip("0").rstrip(".")
# ── the table: part | amos | metres | source | who says otherwise | what we draw ──
T = [("Which amah", [
    ("Amah", "6 tefachim", "0.48", "Menachos 98a, Keilim 17:9", "0.48 (Rav Chaim Naeh) or 0.576 (Chazon Ish); 0.54 is also used *(all three from memory, not opened)*. Two measuring rods hung over the eastern gate, half a finger and a whole finger longer than Moshe's (Keilim 17:9). Researchers use about 0.525 *(memory)*", "**0.48**, one number in one place; with 0.576 everything grows by a fifth")]),
 ("Har HaBayis", [
    ("The holy square", "500 x 500", f"{m(500)} x {m(500)}", "Middos 2:1; Rambam, Beis HaBechirah 5:1", "The walls that still stand are no square: **281 m south, 469 east, about 315 to 319 north, 485 to 493 west** (OpenStreetMap measured here; the Jewish Virtual Library). Yosef ben Matisyahu: a furlong a side (Ant. XV.11.3), or six around with the Antonia (War V.5.2)", "**both:** the real walls outside, the 500 as a low line inside. Piskei Tosafos say so: the whole was bigger, only 500 x 500 was hallowed *(quoted in the notes to Rambam 5:1; not opened)*"),
    ("Azarah to the square's edge", "south 250, east 213, north 115, west 100", f"{m(250)}, {m(213)}, {m(115)}, {m(100)}", "Middos 2:1 says only: most in the south, then east, north, west. The numbers: Tosafos Yom Tov, \"for example\"", "Shiltei HaGiborim, in Tiferes Yisrael: 265, 250, 100, 63", "Tosafos Yom Tov. **With 0.48 they fit inside the standing walls, with the rock in the middle of the Kodesh HaKodashim: at least 18 m to spare in the east, 31 in the west, 84 in the south, 147 in the north**"),
    ("Its place", "", "", "That the Even HaShesiyah is the rock under the dome: a tradition", "some doubt it (notes to Rambam 4:1)", "the rock; the axis square to the old eastern wall"),
    ("Gates", "5: two south (Chuldah), west, north, east", "", "Middos 1:3", "Yosef: four in the west (Ant. XV.11.5), and four have been found there", "as found; from outside one sees them anyway"),
    ("Eastern gate", "20 high, 10 wide; the wall above it low", f"{m(20)}, {m(10)}", "Middos 2:3-4", "how low isn't said", "only seen from the east"),
    ("Halls round it", "30 wide, pillars 25 high, double", f"{m(30)}, {m(25)}", "War V.5.2; \"a hall within a hall\", R' Yehuda, Pesachim 13b", "", "both agree"),
    ("Royal hall, south", "three aisles, 30, 45 and 30 feet wide, 50, 100 and 50 feet high, 162 pillars", "9, 13.5, 9; 15, 30, 15", "Ant. XV.11.5", "he gives the pillars 27 feet in one line and 50 to the aisle in the next", "30 m in the middle: **it hides the House from everyone in the street below and in the Lower City**"),
    ("Soreg", "10 tefachim high", "0.8", "Middos 2:3", "Yosef: three amos, of stone (War V.5.2)", "10 tefachim; too low to be seen from outside"),
    ("Cheil", "10", m(10), "Middos 2:3", "Bartenura: an empty strip 10 wide. Rambam: a wall 10 high (5:3)", "the strip; some texts of the Mishnah itself say “ten amos **high**”, others leave out the word (facts/bayis-check.md). Nothing of it is seen from the roof")]),
 ("The courts and how they climb", [
    ("Up to the Ezras Nashim", "12 steps of half an amah = 6", m(6), "Middos 2:3; Rambam 6:1", "Yosef: 14 steps, then more (War V.5.2)", "Middos"),
    ("Ezras Nashim", "135 x 135, four corners of 40", f"{m(135)} x {m(135)}", "Middos 2:5", "", "Middos"),
    ("Up to the Ezras Yisrael", "15 round steps = 7.5", m(7.5), "Middos 2:5", "Yosef: 15 (War V.5.3): **agrees**", "Middos"),
    ("Azarah", "187 x 135", f"{m(187)} x {m(135)}", "Middos 5:1", "", "Middos"),
    ("Up to the Azarah of the Kohanim", "2.5", m(2.5), "R' Eliezer ben Yaakov, Middos 2:6; Rambam 6:3", "", "Rambam"),
    ("Up to the Ulam", "12 steps = 6", m(6), "Middos 3:6; Rambam 6:4", "Yosef: 12 (War V.5.4): **agrees**", "Middos"),
    ("**Floor of the Heichal over the eastern gate**", "**22**", m(22), "Rambam 6:5; Tosafos Yom Tov 2:4", "", "Rambam. The rock is about 4 m lower than this gives, if the court is where it is today; not solved"),
    ("Walls of the Azarah", "40 outside, 25 inside", f"{m(40)}, {m(25)}", "War V.5.2", "Middos 2:4 says only: high", "Yosef"),
    ("Gates of the Azarah", "20 high, 10 wide", f"{m(20)}, {m(10)}", "Middos 2:3", "Yosef: 30 and 15, with towers of 40 (War V.5.3)", "Middos"),
    ("Nikanor's gate", "20 high, 10 wide; doors of shining copper", f"{m(20)}, {m(10)}", "Middos 2:3; Yoma 38a", "Yosef: 50 high, doors 40, of Corinthian bronze (War V.5.3)", "Middos for the size. **Only seen from the east**")]),
 ("The House", [
    ("Length, east to west", "100: 5, 11, 6, 40, 1, 20, 6, 6, 5", m(100), "Middos 4:7", "", "all agree"),
    ("Width", "100 in front, 70 behind", f"{m(100)}, {m(70)}", "Middos 4:7", "Yosef: 100 and 60 (War V.5.4)", "Middos. \"Narrow behind and wide in front, like a lion\""),
    ("Height", "100: 6, 40, 1, 2, 1, 1, 40, 1, 2, 1, 1, 3, 1", m(100), "Middos 4:6", "Yosef: 100 (War V.5.4), or 120 of which 20 sank (Ant. XV.11.3). Whether the lowest 6 are seen: yes, R' Shemaya and Tosafos Yom Tov; Rambam's commentary: in the ground", "100, seen, from the floor of the Azarah of the Kohanim"),
    ("The cells at the sides", "three stories", "", "Middos 4:3", "How high? Yosef: 60, and above that the house is narrower (War V.5.5). Tosafos Yom Tov reckons 15 to 18 (4:4). The Rambam draws the outer wall straight up *(notes to 4:9)*", "60, then narrower, after Yosef. **A reading:** he says it of the lower part with the little houses and of the room inside, not of the outer wall in so many words. The other two shapes stay possible"),
    ("Opening of the Ulam", "40 high, 20 wide, no doors", f"{m(40)}, {m(20)}", "Middos 3:7", "Yosef: 70 and 25, no doors (War V.5.4)", "Middos"),
    ("Five beams over it", "22, 24, 26, 28, 30 long, a row of stone between", f"{m(22)} to {m(30)}", "Middos 3:7", "", "Middos"),
    ("Door of the Heichal", "20 high, 10 wide", f"{m(20)}, {m(10)}", "Middos 4:1", "Yosef: 55 and 16 (War V.5.4)", "a dark opening, no more"),
    ("The golden vine", "over the door, on poles", "", "Middos 3:8", "Yosef: bunches as tall as a man (War V.5.4)", "**not drawn as a thing;** a shimmer behind the opening, from the east only"),
    ("Queen Helene's lamp", "over the door of the Heichal", "", "Yoma 37b: sparks came off it at sunrise", "", "one point of light at sunrise, from the east only"),
    ("The stones", "rows of white, blue-gray and green marble, one row out, one in: \"like the waves of the sea\"", "", "Bava Basra 4a; Sukkah 51b", "Yosef: white, the front covered with gold, from afar \"like a mountain full of snow\" (War V.5.6). The Gemara: Herod wanted to cover it with gold and the Sages told him to leave it. Pesachim 57a: they covered **all** of it with gold plates an amah square, and took them down for the festivals so that people could see the work (so on Sukkos it is stone for everybody; in the last summer there could be gold on every side)", "the waves, very light, so that from afar it is snow. Gold: none on the walls"),
    ("Size of the stones", "45 x 5 x 6", f"{m(45)} x {m(5)} x {m(6)}", "War V.5.6", "25 x 8 x 12 (Ant. XV.11.3)", "rows 5 high"),
    ("Edge of the roof", "a rail of 3, and on it 1 of sharp iron against birds", f"{m(3)}, {m(1)}", "Middos 4:6; Rambam, Bartenura", "R' Yehuda: rail 4. Yosef: spikes with sharp points (War V.5.6)", "a fine dark comb"),
    ("Lamps of the Simchas Beis HaShoeva", "50 high, in the Ezras Nashim", m(50), "Sukkah 52b; that no courtyard in Yerushalayim was dark: Mishnah 5:3", "Yerushalmi 5:2: 100, and it asks how they'd fit", "50. **From the roof one doesn't see the lamps, only what they light**")]),
 ("The ground outside", [
    ("Height of the court", "", "737.6 above the sea", "L. Ritmeyer, 1989: 2,420 feet, the same today as then", "", "as measured"),
    ("Street under the wall", "", "8 wide, about 600 long, two steps and a landing by turns", "Stepped street; see sources", "30 wide at its southern end, says the City of David", "8"),
    ("Robinson's Arch", "", "spans 15, 15.2 wide, 17 over the street, 12 from the corner", "Wikipedia, from the excavations; Yosef's \"great number of steps\" (Ant. XV.11.5)", "", "as found"),
    ("Street to court at the southwest corner", "", "about 18", "worked out from the arch", "", "18"),
    ("The wall's stones", "", "up to 10.7 long; the largest known 14.5 x 3.5", "Ritmeyer: 35 feet; 47.5 by 11.5 feet, about 400 tons", "", "a flat rim round every stone, no mortar; flat below, half pillars above"),
    ("Broad steps in the south", "", "64 wide, 30 steps, narrow and wide by turns", "Ritmeyer: 210 feet", "", "as found"),
    ("The stone \"to the place of trumpeting\"", "", "its size: 0.84 long (Wikipedia) or 2.4 (others)", "found lying in the street under the southwest corner", "sources disagree on the size", "that corner has a parapet, about 15 over the court, where somebody could stand"),
    ("Pool of Shiloach", "", "625 above the sea", "Wikipedia", "", "112 m lower than the court, 600 m away")])]
if __name__ == "__main__":
    o = ["# Bayis Sheni from outside: the measures", "", f"Made by [`bayis.py`](bayis.py). **1 amah = {AMAH} m here.** What stands under \"we draw\" is a proposal until a rabbi has seen [the questions](questions.md). Where I didn't open a source myself, it says so. Yosef = Yosef ben Matisyahu (Josephus), in Whiston's old translation: *War* and *Antiquities*. Middos, the Gemaras and the commentators: read on Sefaria, in Hebrew or English.", ""]
    for h, rows in T:
        o += [f"## {h}", "", "| Part | Amos | Metres | Who says so | Who says otherwise | We draw |", "|---|---|---|---|---|---|"] + ["| " + " | ".join(c or "–" for c in r) + " |" for r in rows] + [""]
    open(os.path.join(HERE, "measures.md"), "w").write("\n".join(o)); json.dump(dict(note="For learning only: the measures of the sources. NEVER make a shape or a picture for the game from these numbers as they are (view.md: painted, and every measure changed).", amah=AMAH, axis=AXIS, court=COURT, rock=ROCK, levels=LV, half=HALF, along=dict(w_end=W_END, heichal_e=HE_E, ulam_e=E_END, azarah_w=AZ_W, azarah_e=AZ_E, nashim_e=NS_E), square=SQ, walls=dict(sw=SW, se=SE, ne=NE, nw=NW), house=HOUSE), open(os.path.join(HERE, "bayis.json"), "w"), indent=1)
    for a, b, n in ((SW, SE, "south"), (SE, NE, "east"), (NE, NW, "north"), (NW, SW, "west")): print(n, round(math.dist(a, b)))
    print("square, corners on the map:", [tuple(round(v) for v in ground(e, s)) for e in (SQ["w"], SQ["e"]) for s in (SQ["n"], SQ["s"])], "| rock level", COURT + LV["heichal"] * AMAH)
    def dist(p, a, b): L = math.dist(a, b); return ((b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0])) / L      # >0 = inside, walking counterclockwise
    for a, b, n in ((SW, SE, "south"), (SE, NE, "east"), (NE, NW, "north"), (NW, SW, "west")): print("least room to the", n, "wall:", round(min(dist(ground(e, s), a, b) for e in (SQ["w"], SQ["e"]) for s in (SQ["n"], SQ["s"]))))
