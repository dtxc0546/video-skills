---
name: type-motion
description: Create a kinetic brand story from six short phrases, brand colors, product name and URL. Use for motion typography, launch slogans and text-only promos. Supports 30-second and 15-second MP4 exports.
---

Work from a copy. Use node start.mjs for a preview, node start.mjs render for the main export or node start.mjs short for the short cut. These commands preserve previous exports and install missing dependencies. Inspect flagged frames before delivery.

Work from a fresh copy of this directory. Preserve the user's previous inputs and exports. Use only authorized assets and reserve built-in examples for demos. Confirm missing text or media before producing a custom export.

Use input.json for the standard 30-second cut or short.json for the 15-second cut. Preserve the exact requested wording.

Set six lines in input.json. Single words are supported. Multiword phrases are balanced across two lines. Review the contrast correction on each color combination. Low-contrast type or accents can switch to black or white. Set productName, website and all three colors (#RRGGBB). Review the dot at the end of each phrase and the closing lockup. For the 15-second cut use three lines in short.json.

Run node setup.mjs on first use. Check Node 20+, npm and connectivity if installation fails. For a 30-second preview use npm run preview. Inspect the first frame, each transition and the end card. Stop after the preview if requested. For final output run npm run render and verify out/type-motion-30.mp4 contains 900 frames at 30 fps. For the shorter version run npm run short and verify out/short.mp4 contains 450 frames. Return the local MP4 and editable JSON. Keep work private.

## Optional soundtrack

The demos use sound effects without background music. The six-second Depth Type sample is silent. Render first, then use a local recording you have permission to use. Keep it outside the Skill directory. For example, after generating a preview run

    node scripts/music.mjs out/preview.mp4 "/path/to/track.wav" 0.28

Use a WAV at least as long as the cut. The last number sets the music gain from above zero through 1. The mixer trims the music, fades its edges, preserves existing effects and writes a separate timestamped MP4 under out/. The original video stream is copied without re-encoding. Check the result by ear. Do not commit personal recordings or customer exports.
