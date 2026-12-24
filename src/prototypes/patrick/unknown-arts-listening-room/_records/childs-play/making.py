"""How Child’s Play was made: what the scripts in _making/ read. README.md in _records/ says what each part means."""

SONG = {
    'stems': 'Childs Play/childs-play ',
    'parts': {
        'keys': ['4 Keys'],
        'pad': ['7 Pad'],
        'synths': ['1 Lead Synth', '2 Synth Arp', '3 Synth Arp'],
        'bass': ['8 Bass'],
        'percussion': ['11 Percussion'],
    },
    'returns': ['A-Convolution Reverb', 'B-Delay'],
    'rings': None,
    'finish': None,
}

FILM = {
    'unit': 60 / 170 * 8,
    'seconds': 216,
    'fades': (30, 213, 2.8),
    'crop': '620:465',
    'quality': 26,
    'films': {
        'f': {'film': 'tmp_AmateurF/tmp_AmateurF.mp4', 'repeats': 2, 'look': "eq=saturation=1.5:gamma=1.5:contrast=1.35:brightness=-.04"},
        'i': {'film': 'ConeyIslandU/ConeyIslandU.mp4', 'repeats': 1, 'look': "colorbalance=rm=.12:gm=.02:bm=-.12:rh=.06:bh=-.1,eq=saturation=1.5:contrast=1.08"},
        'j': {'film': 'ConeyIslandU/ConeyIslandU.mp4', 'repeats': 1, 'look': "colorbalance=rm=.08:gm=-.02:bm=-.02:rh=.05,eq=saturation=1.15:contrast=1.08"},
        'k': {'film': 'tmp_AmateurF/tmp_AmateurF.mp4', 'repeats': 2, 'look': "eq=saturation=1.15:gamma=1.12,colorbalance=rm=.05:bm=-.05"},
        'p': {'film': 'penneys_toys/penneys_toys.mp4', 'repeats': 1, 'look': "colorbalance=rm=.07:bm=-.07:gm=-.02,eq=contrast=1.12:saturation=1.6:brightness=-.09"},
        's': {'film': 'VisittoS1963/VisittoS1963.mp4', 'repeats': 1, 'look': "normalize=smoothing=40:independence=1,eq=saturation=1.0:gamma=1.02,colorbalance=rm=-.03:gm=.03:bm=-.04"},
    },
    'shots': [
        ('j',118,1,1),('j',113,1,1),('s',347,2,1),('s',368.4,1,1),('p',14.55,1,.62),('s',502,2,1),   # nobody is awake yet
        ('s',449,1,1),('s',457,1,1),('s',512,2,1),('p',11.7,1,.66),('p',9.6,1,.7),('s',560.6,2,1),    # the toys start
        ('s',567,2,1),('s',570.4,1,1),('s',574.3,1,1),('s',578.3,2,1),('p',.75,1,.6),('p',2.6,1,.5),  # the trains
        ('k',373.5,2,1),('p',3.6,1,.9),('k',393,1,1),('k',261.5,2,1),('k',397.5,2,1),('k',405,1,1),('k',273.5,1,1),
        ('p',17.9,2,.6),('s',354.5,2,1),
        ('k',476.5,3,1),('k',336,1,1),('k',528.5,2,1),('k',557,2,1),
        ('j',141.5,1,1),('j',131,1,1),('j',255.5,1,1),('j',250.5,1,1),('j',381,2,1),('j',361,1,1),('j',370,1,1),
        ('i',1097.4,1,1),('i',1100.2,1,1),('i',1104,6,1),
        ('i',1138,4,1),('i',1149.4,2,1),('i',1166,2,1),
        ('i',1172.8,3,1),('f',701.2,3.5,1),
    ],
}

SLEEVE = {
    'picture': """A strange, joyful electronic record from about 1977, from a tiny label in Eastern Europe or Japan. A cut-paper and gouache picture made as if by a brilliant illustrator remembering being six: a lopsided stack of wooden blocks and simple shapes that is also a creature, or a synthesizer, or a small city, balanced impossibly high, with one round eye, a paper moon beside it and a tiny ladder leaning on it. Mustard, tomato red, cobalt, leaf green and black on warm unbleached paper; visible scissor edges, brush drag and overlapping torn tissue. Generous empty paper around it. The title in wobbly hand-cut paper letters, each a different colour, along the bottom: "Child’s Play". Small, in one neat typewritten line: "Patrick Morgan".""",
    'trim': (0.968, 0.013, 0.016),
}
