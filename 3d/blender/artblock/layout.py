"""ONE BLOCK OF AVENUE J (roadmap 91) - where everything lives on the shared atlas.

One 2048 x 2048 picture for the whole block (walls, trim, cloth, paving, windows, shop interiors, props). RGB = the
painted surface, ALPHA = how much of the shop's own colour it takes (1 = all of it: a neutral brick; 0 = keeps its paint).
Left half: BANDS that repeat along U every `m` metres (the mesh is cut there, so no shader wrap is needed).
Right half: single pictures.   band: (x, y, w, h, metres wide, metres tall)   (y from the TOP, pixels)
"""
SIZE = 2048
BANDS = {
    "brick":   (0, 0, 1024, 512, 4.0, 2.0),
    "paving":  (0, 512, 512, 512, 3.0, 3.0),
    "asphalt": (512, 512, 512, 512, 4.0, 4.0),
    "stone":   (0, 1024, 1024, 128, 4.0, 0.5),
    "awning":  (0, 1152, 1024, 128, 4.0, 1.0),
    "panel":   (0, 1280, 1024, 128, 4.0, 0.5),
    "cornice": (0, 1408, 1024, 96, 4.0, 0.42),
    "shutter": (0, 1504, 1024, 96, 4.0, 0.42),
    "roof":    (0, 1600, 1024, 64, 4.0, 0.25),
    "paint":   (0, 1664, 1024, 64, 4.0, 0.25),
    "leaves":  (0, 1728, 1024, 192, 4.0, 0.75),
    "bark":    (0, 1920, 1024, 64, 4.0, 0.25),
    "iron":    (0, 1984, 1024, 64, 4.0, 0.25),
}
PICS = {}
for i in range(4):
    PICS["win%d" % i] = (1024 + i * 256, 0, 256, 320)
for i in range(4):
    PICS["door%d" % i] = (1024 + i * 192, 320, 192, 384)
PICS["posters"] = (1792, 320, 256, 384)
for i in range(4):
    PICS["goods%d" % i] = (1024 + i * 256, 704, 256, 128)      # the row of things standing right behind the glass (cut out)
PICS["carside"] = (1024, 832, 512, 192)
PICS["carend"] = (1536, 832, 256, 192)
PICS["wheel"] = (1792, 832, 128, 128)
PICS["misc"] = (1920, 832, 128, 192)
for i in range(8):
    PICS["room%d" % i] = (1024 + (i % 2) * 512, 1024 + (i // 2) * 256, 512, 256)
