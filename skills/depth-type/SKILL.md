---
name: depth-type
description: Create a sports poster or behind-subject title sequence from a portrait or local footage. Use for kinetic text, foreground masking and vertical title cards. Supports 30-second and 6-second MP4 exports.
---

Work from a copy. Use node start.mjs for a preview, node start.mjs render for the main export or node start.mjs short for the short cut. These commands preserve previous exports and install missing dependencies. Inspect flagged frames before delivery.

Work from a fresh copy of this directory. Preserve the user's previous inputs and exports. Use only authorized assets and reserve built-in examples for demos. Confirm missing text or media before producing a custom export.

Use input.json for the standard 30-second cut or short.json for the 6-second cut. Preserve the exact requested wording.

Set seven words and seven corresponding captions. Set brand and caption. Use ratio 16:9, 9:16, 4:3 or 3:4 and palette volt, ice or ivory. Adjust cropX and cropY between 0 and 1 and typeY between 0.09 and 0.42. Inspect title overlap, hair and shoulder edges. Only use the runner for an explicit demo.

For custom media, use Google Chrome and Node 20+. Run node scripts/prepare.mjs "/path/to/source.mp4" take1 0 30 and set media to take1. Replace the file with a local JPEG or PNG for a still. The last two numbers are start time and duration in seconds. Pick a fresh lowercase ID. A 30-second MP4 input must have 30 seconds after the offset. First use downloads a checksum-pinned MediaPipe model. Processing is local and saves 900 images and masks for video. Source audio is omitted. Stills remain still while the type moves. For the six-second cut, use 6 as the final argument and edit short.json. Keep the appropriate media ID in each JSON. The six-second version is silent.

Run node setup.mjs on first use. Check Node 20+, npm and connectivity if installation fails. For a 30-second preview use npm run preview. Inspect the first frame, each transition and the end card. Stop after the preview if requested. For final output run npm run render and verify out/depth-type-30.mp4 contains 900 frames at 30 fps. For the shorter version run npm run short and verify out/short.mp4 contains 180 frames. Return the local MP4 and editable JSON. Keep work private.

## Field edition

Use outline in input.json to add a fine title outline over the subject and repeat the keyword beside the caption counter. Disable it for an uninterrupted silhouette. The default example uses a still portrait in 9:16. A 4:3 example is in examples/classic.json.

After preparation run npm run mask-check -- take1 with the media ID. Inspect the largest changes and any warnings. Exit status 2 flags masks below 1.5% or above 98% coverage or a mean absolute alpha change above 12% between frames. These are review heuristics. Inspect fingers, hair and motion blur by eye. Copy an example over input.json in a fresh working copy to switch demos. The previous 30-second preset is saved as examples/original.json.

Set VSF_CHROME to an absolute path to a compatible Chrome executable when automatic discovery fails. Check the subject mask before rendering.

## Optional soundtrack

The demos use sound effects without background music. The six-second Depth Type sample is silent. Render first, then use a local recording you have permission to use. Keep it outside the Skill directory. For example, after generating a preview run

    node scripts/music.mjs out/preview.mp4 "/path/to/track.wav" 0.28

Use a WAV at least as long as the cut. The last number sets the music gain from above zero through 1. The mixer trims the music, fades its edges, preserves existing effects and writes a separate timestamped MP4 under out/. The original video stream is copied without re-encoding. Check the result by ear. Do not commit personal recordings or customer exports.
