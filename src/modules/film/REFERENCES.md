# What Videos learns from

Videos owns its tooling from end to end: nothing here runs another video tool. Others have solved many of the same problems, so look at how before building something new, then
make it Videos' own: only the part that's needed, in Videos' own words and conventions.

## HyperFrames

[HyperFrames](https://github.com/heygen-com/hyperframes), by HeyGen, turns a web page into a video. Videos' edits were rendered with it (0.10.55) before `compositor.js` and
`node/compose.ts`, and an edit's `data-composition-id`, `data-start` and `data-duration` are its conventions. The links are to that version; its main branch has moved on.

| For | Videos has | Look at |
| --- | --- | --- |
| Checking an edit's text and layout | `worries` in `timeline.ts`, and the sheets to look over | [layout-audit.browser.js](https://github.com/heygen-com/hyperframes/blob/v0.10.55/packages/cli/src/commands/layout-audit.browser.js) and [layoutAudit.ts](https://github.com/heygen-com/hyperframes/blob/v0.10.55/packages/cli/src/utils/layoutAudit.ts): text that's cut off, covered, overlapping or outside its box or the frame |
| Text that's hard to read | Nothing | [contrast-audit.browser.js](https://github.com/heygen-com/hyperframes/blob/v0.10.55/packages/cli/src/commands/contrast-audit.browser.js) and [contrast-measure.ts](https://github.com/heygen-com/hyperframes/blob/v0.10.55/packages/cli/src/commands/contrast-measure.ts): contrast measured against what's really behind the words |
| A video's craft | The `Look at this` warnings | [craftAudit.ts](https://github.com/heygen-com/hyperframes/blob/v0.10.55/packages/cli/src/utils/craftAudit.ts): stretches where nothing happens, an empty first frame, a line too short to read, text too small |
| Movement | `motion.ts` | [motionAudit.ts](https://github.com/heygen-com/hyperframes/blob/v0.10.55/packages/cli/src/utils/motionAudit.ts): what appears late, freezes, or leaves the frame |
| Drawing and saving frames | `compositor.js`, `node/compose.ts` | [frameCapture.ts](https://github.com/heygen-com/hyperframes/blob/v0.10.55/packages/engine/src/services/frameCapture.ts), [streamingEncoder.ts](https://github.com/heygen-com/hyperframes/blob/v0.10.55/packages/engine/src/services/streamingEncoder.ts) and [parallelCoordinator.ts](https://github.com/heygen-com/hyperframes/blob/v0.10.55/packages/engine/src/services/parallelCoordinator.ts): a video drawn by several browsers at once |
| Motion blur | Nothing | [motionBlur.ts](https://github.com/heygen-com/hyperframes/blob/v0.10.55/packages/engine/src/services/motionBlur.ts), and [its guide](https://github.com/heygen-com/hyperframes/blob/v0.10.55/docs/guides/motion-blur.mdx) |
| Mixing sound | `mix` in `node/compose.ts` | [audioMixer.ts](https://github.com/heygen-com/hyperframes/blob/v0.10.55/packages/engine/src/services/audioMixer.ts) and [audioLeveller.ts](https://github.com/heygen-com/hyperframes/blob/v0.10.55/packages/core/src/audioLeveller.ts) |
| Cutting to music | Nothing | [beatDetection.ts](https://github.com/heygen-com/hyperframes/blob/v0.10.55/packages/core/src/beats/beatDetection.ts) |
| From one shot to the next | `cuts.js` | [shader-transitions](https://github.com/heygen-com/hyperframes/tree/v0.10.55/packages/shader-transitions/src), and the transitions in [its catalog](https://github.com/heygen-com/hyperframes/tree/v0.10.55/docs/catalog/blocks) |

Its licence is [Apache 2.0](https://github.com/heygen-com/hyperframes/blob/v0.10.55/LICENSE). Ideas are free to use. Code that's copied or adapted keeps its notice: say in the file that it's changed and where it came from, and add the
source, its commit and the licence to [THIRD_PARTY.md](THIRD_PARTY.md) in the same change.

## scriptcam

[scriptcam](https://github.com/intincrab/scriptcam) films a page with its clock held. Parts of `node/clock.ts` and `camera.ts` are adapted from it, as [THIRD_PARTY.md](THIRD_PARTY.md) says.
