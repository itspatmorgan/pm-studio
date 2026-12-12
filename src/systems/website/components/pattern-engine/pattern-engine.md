---
title: Pattern engine
description: Sixteen generative patterns on one WebGL2 engine, each with a still, a motion, a pointer response and an ASCII rendering.
source: From @itspatmorgan/kit (itspatmorgan.com's packages/kit/src/pattern-engine/).
---

## When to use

Use `PatternCanvas` for a pattern in a page: give it a box with a size, such as an aspect ratio, and a pattern id from `patterns`. It sizes itself to the box at up to 2× pixel density, plays at up to 60 frames per second, pauses off screen and in hidden tabs, and holds its still for reduced motion.

Each pattern draws dark or light (`theme`), standard or ASCII (`mode`), moving or still (`motion`), and the same seed always draws the same picture. `onStats` reports frames per second, main-thread and GPU time per frame.

Pattern Engine, its own prototype in this studio, is where to try every pattern and read its meter. Article art still comes from the first engine (Generative art) until the theme mapping moves over.
