# Depth Type · 30-second edition

## Quick start

Use a fresh folder with Node.js 20 or newer and npm. Start with **node start.mjs** to install dependencies and render a preview. Run **node start.mjs render** for the full 30-second cut or **node start.mjs short** for the shorter version. The first install needs network access. A previous export with the same name is copied into out/history/ before rendering. Use **node start.mjs check** to validate the default input without installing or rendering.

The first render downloads Chrome Headless Shell for the installed Remotion version. The renderer uses this browser instead of a system Chrome window. Final exports are checked for frame count and isolated brightness changes. Review flagged frames before sharing. If a glitch is confirmed, back up the output and retry the corresponding npm render script with -- --concurrency=1. These checks cannot replace visual review.


![Sample frame](preview.png)

Use Node 20+ with npm and internet access for the initial setup. Extract the entire folder. In that folder run

    node setup.mjs
    npm run preview
    npm run render

The main export is out/depth-type-30.mp4. The standard canvas is 1080×1920, 30 fps, 900 frames. Edit input.json and rerun for your own 30-second video. Use npm run studio for timeline preview. Use npm run short to export out/short.mp4 from the separate 6-second preset in short.json. Back up previous files in out/ before rerunning.

## Customize

Set seven words and seven corresponding captions. Set brand and caption. Use ratio 16:9, 9:16, 4:3 or 3:4 and palette volt, ice or ivory. Adjust cropX and cropY between 0 and 1 and typeY between 0.09 and 0.42. Inspect title overlap, hair and shoulder edges. Only use the runner for an explicit demo.

For custom media, use Google Chrome and Node 20+. Run node scripts/prepare.mjs "/path/to/source.mp4" take1 0 30 and set media to take1. Replace the file with a local JPEG or PNG for a still. The last two numbers are start time and duration in seconds. Pick a fresh lowercase ID. A 30-second MP4 input must have 30 seconds after the offset. First use downloads a checksum-pinned MediaPipe model. Processing is local and saves 900 images and masks for video. Source audio is omitted. Stills remain still while the type moves. For the six-second cut, use 6 as the final argument and edit short.json. Keep the appropriate media ID in each JSON. The six-second version is silent.

Set audio.enabled to false to mute effects on the 30-second cut. Volume is a fraction from 0 to 1. For an interrupted install run node setup.mjs --repair. Use npm run render -- --port=3979 if the local renderer cannot open its port. For an agent installation put this folder directly in .agents/skills/ or .claude/skills/ and start a fresh session.

See [LICENSE.txt](LICENSE.txt) for free commercial video use and [NOTICES.md](NOTICES.md) for third-party terms. Sample names and figures are illustrative. Check third-party terms before sharing.

## Field edition

Use outline in input.json to add a fine title outline over the subject and repeat the keyword beside the caption counter. Disable it for an uninterrupted silhouette. The default example uses a still portrait in 9:16. A 4:3 example is in examples/classic.json.

After preparation run npm run mask-check -- take1 with the media ID. Inspect the largest changes and any warnings. Exit status 2 flags masks below 1.5% or above 98% coverage or a mean absolute alpha change above 12% between frames. These are review heuristics. Inspect fingers, hair and motion blur by eye. Copy an example over input.json in a fresh working copy to switch demos. The previous 30-second preset is saved as examples/original.json.

Set VSF_CHROME to an absolute path to a compatible Chrome executable when automatic discovery fails. Check the subject mask before rendering.

## Optional soundtrack

The demos use sound effects without background music. The six-second Depth Type sample is silent. Render first, then use a local recording you have permission to use. Keep it outside the Skill directory. For example, after generating a preview run

    node scripts/music.mjs out/preview.mp4 "/path/to/track.wav" 0.28

Use a WAV at least as long as the cut. The last number sets the music gain from above zero through 1. The mixer trims the music, fades its edges, preserves existing effects and writes a separate timestamped MP4 under out/. The original video stream is copied without re-encoding. Check the result by ear. Do not commit personal recordings or customer exports.
