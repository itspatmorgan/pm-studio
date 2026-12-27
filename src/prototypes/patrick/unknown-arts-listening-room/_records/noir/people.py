"""The two people in the headlights: their outlines, cut from the last scene of the record's own film.

They are real people, lit from behind by fog. A figure drawn from shapes never passed for one.
Writes place/people.webp: her on the left half, him on the right, white where each stands in the light.
Each half is 1.8 by 3.5 metres of the wall, with the floor at the bottom (`someone` in _lib/galleryShader.ts).

    python3 _records/noir/people.py     # needs ffmpeg, numpy and opencv
"""
import subprocess
from pathlib import Path

import cv2
import numpy as np

HERE = Path(__file__).parent
WIDE, HIGH = 1.8, 3.5
W, H = 480, 932
FINE = 5  # the film is 480 lines tall, so an outline is found on an enlarged frame


def frame(at):
    cmd = ['ffmpeg', '-v', 'error', '-ss', str(at), '-i', str(HERE / 'hosted-media/film.mp4'), '-frames:v', '1', '-f', 'image2pipe', '-c:v', 'png', '-']
    return cv2.imdecode(np.frombuffer(subprocess.run(cmd, check=True, capture_output=True).stdout, np.uint8), cv2.IMREAD_GRAYSCALE)


def outline(at, box, dark, below=None):
    """Whoever is in `box` (x0, y0, x1, y1): anything darker than `dark`. `below` is (y, darker), where the floor is dark as well."""
    x0, y0, x1, y1 = box
    part = cv2.resize(frame(at)[y0:y1, x0:x1], None, fx=FINE, fy=FINE, interpolation=cv2.INTER_CUBIC)
    part = cv2.GaussianBlur(part, (0, 0), 4)
    limit = np.full((len(part), 1), dark)
    if below:
        limit[(below[0] - y0) * FINE:] = below[1]
    found = (part < limit).astype(np.uint8)
    _, names, sizes, _ = cv2.connectedComponentsWithStats(found)
    found = (names == 1 + np.argmax(sizes[1:, 4])).astype(np.uint8)
    edges, _ = cv2.findContours(found, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
    found = cv2.drawContours(np.zeros_like(found), edges, -1, 1, -1)
    ys, xs = np.where(found)
    return found[ys.min():ys.max() + 1, xs.min():xs.max() + 1].astype(np.float32)


def stand(who, tall, sunk=0.0, grow=1.0, lean=0.0, soft=(5, 8.5)):
    """On the wall, `tall` metres high, with the lowest `sunk` of them below the floor: whoever is nearer the lights throws a shadow too big for the wall.
    A light at the height of a car's throws the head a little wider, and softer, than the feet. `soft` is how soft, low down and high up."""
    h, w = who.shape
    up, down, half = (tall - sunk) / HIGH * H, sunk / HIGH * H, w / h * tall / WIDE * W / 2
    middle, over = W / 2, lean / WIDE * W
    to = np.float32([[middle + over - half * grow, H - up], [middle + over + half * grow, H - up], [middle + half, H + down], [middle - half, H + down]])
    on = cv2.warpPerspective(who, cv2.getPerspectiveTransform(np.float32([[0, 0], [w, 0], [w, h], [0, h]]), to), (W, H), flags=cv2.INTER_AREA)
    near, far = (cv2.GaussianBlur(on, (0, 0), s, borderType=cv2.BORDER_REPLICATE) for s in soft)
    rise = np.clip((H - np.arange(H)) / up, 0, 1)[:, None]
    return near * (1 - rise) + far * rise


# She stands across the street, all of her on the wall. He is right outside, and only his head and shoulders and coat are.
her = stand(outline(157.0, (42, 160, 155, 392), 62, below=(250, 24)), 2.97, grow=1.04, lean=0.06)
him = stand(outline(157.0, (285, 165, 346, 371), 150), 7.94, sunk=4.66, lean=0.07, soft=(7, 10))
cv2.imwrite(str(HERE / 'place/people.webp'), (np.hstack([her, him]) * 255).astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 92])
