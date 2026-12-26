# Type Motion · 30-second edition

## Quick start

Use a fresh folder with Node.js 20 or newer and npm. Start with **node start.mjs** to install dependencies and render a preview. Run **node start.mjs render** for the full 30-second cut or **node start.mjs short** for the shorter version. The first install needs network access. A previous export with the same name is copied into out/history/ before rendering. Use **node start.mjs check** to validate the default input without installing or rendering.

The first render downloads Chrome Headless Shell for the installed Remotion version. The renderer uses this browser instead of a system Chrome window. Final exports are checked for frame count and isolated brightness changes. Review flagged frames before sharing. If a glitch is confirmed, back up the output and retry the corresponding npm render script with -- --concurrency=1. These checks cannot replace visual review.


![Sample frame](preview.png)

Use Node 20+ with npm and internet access for the initial setup. Extract the entire folder. In that folder run

    node setup.mjs
    npm run preview
    npm run render

The main export is out/type-motion-30.mp4. The standard canvas is 1920×1080, 30 fps, 900 frames. Edit input.json and rerun for your own 30-second video. Use npm run studio for timeline preview. Use npm run short to export out/short.mp4 from the separate 15-second preset in short.json. Back up previous files in out/ before rerunning.

## Customize

Set six lines in input.json. Single words are supported. Multiword phrases are balanced across two lines. Review the contrast correction on each color combination. Low-contrast type or accents can switch to black or white. Set productName, website and all three colors (#RRGGBB). Review the dot at the end of each phrase and the closing lockup. For the 15-second cut use three lines in short.json.

Set audio.enabled to false to mute effects on the 30-second cut. Volume is a fraction from 0 to 1. For an interrupted install run node setup.mjs --repair. Use npm run render -- --port=3979 if the local renderer cannot open its port. For an agent installation put this folder directly in .agents/skills/ or .claude/skills/ and start a fresh session.

See [LICENSE.txt](LICENSE.txt) for free commercial video use and [NOTICES.md](NOTICES.md) for third-party terms. Sample names and figures are illustrative. Check third-party terms before sharing.

## Optional soundtrack

The demos use sound effects without background music. The six-second Depth Type sample is silent. Render first, then use a local recording you have permission to use. Keep it outside the Skill directory. For example, after generating a preview run

    node scripts/music.mjs out/preview.mp4 "/path/to/track.wav" 0.28

Use a WAV at least as long as the cut. The last number sets the music gain from above zero through 1. The mixer trims the music, fades its edges, preserves existing effects and writes a separate timestamped MP4 under out/. The original video stream is copied without re-encoding. Check the result by ear. Do not commit personal recordings or customer exports.
