"""How Ocean of Memories was made: what the scripts in _making/ read. README.md in _records/ says what each part means."""

SONG = {
    'stems': 'Ocean of Memories/Ocean of Memories ',
    'parts': {
        'piano': ['6 Upright Piano - High', '7 Upright Piano'],
        'guitar': ['8 Guitar - Sampled', '11 Guitar'],
        'strings': ['1 Tron Strings - 360'],
        'bass': ['12 Slapped Bass'],
        'percussion': ['13 Percussion'],
    },
    'returns': ['A-Convolution Reverb', 'B-Delay'],
    'rings': (3.6, 6.4, 7),
    'finish': 'volume=8.8dB,alimiter=limit=0.8:level=false',
}

# Every film is brought to one black and white.
GREY = "format=gray,curves=all='0/0 0.06/0.01 0.5/0.52 0.92/0.98 1/1',format=yuv420p"

FILM = {
    'unit': 10.43537 / 4,
    'seconds': 189.13,
    'fades': (30, 186.13, 2.8),
    'crop': '620:465',
    'quality': 26,
    'films': {
        'b': {'film': 'Boats1938/Boats1938.mp4', 'repeats': 1, 'look': GREY},
        'c': {'film': 'ThisChar1950/ThisChar1950.mp4', 'repeats': 1, 'look': GREY},
        'h': {'film': 'HaveITol1958/HaveITol1958.mp4', 'repeats': 1, 'look': GREY},
        'w': {'film': 'Wherethe1959/Wherethe1959.mp4', 'repeats': 1, 'look': GREY},
        'x': {'film': 'Wherethe1959_2/Wherethe1959_2.mp4', 'repeats': 1, 'look': GREY},
    },
    'shots': [
        ('w',73.05,1,1),('w',586.6,1,1),('c',76,2,1),                         # the sea, then the two of them
        ('c',86,2,1),('w',796,1,1),('w',815.1,1,.9),                           # a small boat, and what the sea brings in
        ('w',404.7,2,1),('c',96,2,1),
        ('c',296.4,4,.5),                                                  # held
        ('c',162,1,1),('c',170,1,1),('w',69,1,1),('c',194,1,1),('c',218,1,1),('w',100,1,.9),('c',346,1,1),('c',378,1,1),
        ('h',505.5,1,1),('h',727,1,1),('c',592,1,1),('c',598,1,1),          # the cigarette, the car, the whole night
        ('c',610,2,1),('h',819.5,2,1),
        ('h',706.5,2,.8),('w',74,1,.6),('h',747,1,1),                       # but now we're here
        ('c',186,1,1),('w',792.4,1,.9),('c',238,1,1),('c',100,1,1),('w',101.6,1,1),('c',354,1,1),('x',24,1,1),('c',362,1,1),
        ('h',716,2,.8),('w',406,2,.6),                                      # everything stops
        ('b',507,1,1),('b',518,1,1),('b',562,1,1),('b',571,1,1),            # how far away I go
        ('x',26.6,2,1),('w',94.2,1,1),('c',370,1,1),                         # by my side
        ('w',68.8,1,1),('c',162+2.7,1,1),('w',787.8,1,1),('c',226,1,1),('h',822,1,1),('c',90,1,1),('w',100.2,1,.8),('c',340,1,1),
        ('x',30,1,1),('c',302,2,.7),('w',103,1,1),
        ('b',585,4.5,1),                                                    # the ship goes into the fog
    ],
}

SLEEVE = {
    'picture': """A folk and soul record from about 1973. A surreal, tender photographic collage: a calm dark teal sea at dusk under a huge pale sky, and rising out of the water, standing alone on the horizon, a small wooden upright piano, half submerged, with a glass bottle floating in front of it catching the last light. Two inks and a third accidental one: deep sea green, faded cyan and a warm coral blush where the sun was. Vast empty space above. At the top, in a loose, elegant, hand-drawn 1970s serif in cream: "Ocean of Memories". Small beneath it, in the same hand: "Patrick Morgan".""",
    'trim': (0.903, 0.0475, 0.049),
}

BACK = {
    'picture': """The other side of the scene on the front, as if you stood at the piano and turned round towards land. The same calm sea a few minutes later, dark blue-green dusk above it, the left two thirds deep, even and quiet. On the horizon at the right, far off, an old round stone tower on a low rock, its arches glowing with candlelight that lies in a thin line on the water. Nearer, low on the right, the same bottle drifts towards it.""",
    'trim': (0.996, 0.002, 0.002),
}
