"""How Noir was made: what the scripts in _making/ read. README.md in _records/ says what each part means."""

SONG = {
    'stems': 'Noir/Noir - ',
    'parts': {
        'horns': ['2 Trumpet', '5 Clarinet'],
        'keys': ['6 Noir Keys', '7 Keys'],
        'bells': ['1 Bells'],
        'bass': ['8 Bass 1', '9 808'],
        'drums': ['10 Drums'],
    },
    'returns': ['A-Bright Long Verb', 'B-Delay'],
    'rings': (4.2, 6.5, 7),
    'finish': None,
}

BIG_COMBO = "format=gray,curves=all='0/0 0.07/0 0.3/0.37 0.6/0.8 1/1'"
WALKED_BY_NIGHT = "format=gray,curves=all='0/0 0.03/0 0.25/0.38 0.6/0.8 1/1'"

FILM = {
    'unit': 60 / 87 * 4,
    'seconds': 165.5,
    'fades': (20, 163.6, 1.9),
    'crop': '624:468',
    'quality': 24,
    'films': {
        'c1': {'film': 'Big_Combo_1955/Big_Combo_1955.mp4', 'from': 86, 'for': 100, 'look': BIG_COMBO},
        'c2': {'film': 'Big_Combo_1955/Big_Combo_1955.mp4', 'from': 1400, 'for': 90, 'look': BIG_COMBO},
        'c3': {'film': 'Big_Combo_1955/Big_Combo_1955.mp4', 'from': 4120, 'for': 90, 'look': BIG_COMBO},
        'c4': {'film': 'Big_Combo_1955/Big_Combo_1955.mp4', 'from': 4780, 'for': 215, 'look': BIG_COMBO},
        'c5': {'film': 'Big_Combo_1955/Big_Combo_1955.mp4', 'from': 4984, 'for': None, 'look': BIG_COMBO},
        'w1': {'film': 'He_Walked_by_Night_1948/He_Walked_by_Night.mp4', 'from': 170, 'for': 170, 'look': WALKED_BY_NIGHT},
        'w2': {'film': 'He_Walked_by_Night_1948/He_Walked_by_Night.mp4', 'from': 4060, 'for': 110, 'look': WALKED_BY_NIGHT},
        'w3': {'film': 'He_Walked_by_Night_1948/He_Walked_by_Night.mp4', 'from': 4290, 'for': 220, 'look': WALKED_BY_NIGHT},
        'w4': {'film': 'He_Walked_by_Night_1948/He_Walked_by_Night.mp4', 'from': 4510, 'for': 215, 'look': WALKED_BY_NIGHT},
    },
    'shots': [
        ('c2',5,2,1),('w1',27.4,2,1),                      # 0 keys alone: the city at night, a street
        ('c3',1.2,3,1),('w1',34,1,1),                      # 4 the bass arrives with the headlights
        ('w1',38,2,1),('c2',14,2,1),                       # 8 neon; a man walks in
        ('c2',35.6,2,1),('c2',31.8,1,1),('c4',70.7,1,1),   # 12 trumpet: she comes out of the fog
        ('w2',20,2,1),('w2',10.5,1,1),('w2',95.3,1,1),     # 16 blinds
        ('w3',13.7,1,.95),('w4',93.7,1,1),('w3',90,1,1),('w4',8,1,1), # 20 bells: water and light
        ('c1',28.5,2,1),('c1',35,1,1),('w1',119,1,1),      # 24
        ('w4',68.1,1,.8),('w3',18,1,1),('c4',76,2,1),                     # 28 ; 30 everything drops out: into the fog
        ('c4',173.5,2,1),('c4',88.6,1,1),('w3',55,1,1),    # 32 the beat comes back with the lamp
        ('w3',62,2,1),('w1',96.5,1,1),('w1',88.2,1,1),     # 36
        ('c2',79,2,1),('w2',28.5,2,1),                     # 40 trumpet again
        ('c4',58,2,1),('c3',18.5,2,1),    # 44
        ('w3',93,1,1),('w4',131,1,1),('c3',5,1,1),('w4',117,1,1), # 48 bells again
        ('c1',7,2,1),('c1',28.8,1,1),                      # 52
        ('c5',11,5,1),                                  # 56 two figures, and the fog
    ],
}

# The second sleeve, painted once the room was finished so that the two share one light. The first one (a trumpet on a wet
# street, cut across by a flat red shape) went with the request, for its lettering, and so did a picture of the room, for its
# light and colour. The painted ring wear was then retouched down to a trace. The finished sleeve is sleeve.jpg in this
# folder; the ones in hosted-media/ are the first.
SLEEVE = {
    'picture': """One photograph from a late 1950s film noir, printed beautifully on card: nearly black, with warm amber light and deep red neon, restrained, dangerous and seductive. Looking out from inside a completely dark room through a tall window running with rain. The wet glass is in focus, beads and runs of water; beyond it, out of focus, a red neon sign with no readable letters melts and smears down the glass, and one amber streetlight glows. Under the streetlight, small and blurred, somebody stands looking up at this window. The dark window frame and the edge of a half-raised blind hold the picture at the sides. Very large, tightly set, bold grotesque type in warm off-white at the bottom left: "Noir". Small, set beside it: "Patrick Morgan".""",
    'trim': (0.977, 0.012, 0.012),
}

# The back is the same moment from the street, painted from the front and printed over in code (_components/Colophon.tsx), so
# that the words and the shapes of the instruments stay exact. The picture asked for no lettering.
BACK = {
    'picture': """The other side of the scene on the front, as if you had walked down into that street and turned round to look up at the window. The left two thirds are the plain dark brick side of the building, wet and almost black. High up on the right, one tall sash window is lit from inside with warm amber light through half-lowered blinds. Far below it, small, the man in the hat and long coat stands on the wet pavement with his back to us, looking up at it. Red neon glows on the wet wall and pavement along the right edge.""",
    'trim': (0.977, 0.012, 0.012),
}
