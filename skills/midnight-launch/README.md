# Midnight Launch · 0.4.0-rc.1

## Quick start

Use a fresh folder with Node.js 20 or newer and npm. Start with **node start.mjs** to install dependencies and render a preview. Run **node start.mjs render** for the full 30-second cut or **node start.mjs short** for the shorter version. The first install needs network access. A previous export with the same name is copied into out/history/ before rendering. Use **node start.mjs check** to validate the default input without installing or rendering.

The first render downloads Chrome Headless Shell for the installed Remotion version. The renderer uses this browser instead of a system Chrome window. Final exports are checked for frame count and isolated brightness changes. Review flagged frames before sharing. If a glitch is confirmed, back up the output and retry the corresponding npm render script with -- --concurrency=1. These checks cannot replace visual review.

Use **node start.mjs story** for the three-screen Story30 demo. For custom screenshots run scan and direct first as described below.


## Story30 with on-device text recognition

Start in a fresh project directory with Node 20+ and npm. Run node setup.mjs. Try npm run story to render the included demo from its saved plan. Use npm run studio to edit or preview Story30. Other presets remain available below.

For a new story, place three redacted PNG or JPEG screenshots under public/. Set images, productName and website in sources.json. Use simple relative filenames. Use a Mac with Swift command line tools and Apple Vision for the scan.

    npm run scan

Inspect out/evidence.json and the originals. A visual agent or editor chooses the sequence and writes direction.json. The scan reads English labels and positions locally. It does not decide what the product promises. Choose paper or night and a headline of up to 48 printable ASCII characters. Each shot needs file, caption (up to 48 characters), target (an exact visible value up to 24 characters) and context (one or more exact labels). Use near to disambiguate repeated values by proximity. Use digits only in the target. The matcher checks for label presence, not the meaning of the claim.

    npm run direct

Check out/review.html in a browser. It embeds all three images. Keep this file private. If a source changes, scan again. If copy changes, rerun direct. The commands replace derived files in this working copy. Back up prior exports.

    npm run story

The 30-second output is out/story.mp4. To recheck it run node scripts/verify.mjs out/story.mp4 900. If the scan is unavailable, inspect screenshots manually and use Tour30 below. Set keepOrder, caption and focus in brief.json. That workflow does not verify OCR evidence.

The Wind Atlas demo is fictional. Run npm test for planner tests. To check recognition on the unchanged demo run npm run scan and then node scripts/test-story.mjs. OCR results can vary by OS version.


## Three-screen product tour

Use Tour30 for three related product screenshots. In a fresh folder run node setup.mjs. Edit brief.json, then run the following commands in order.

    npm run plan
    npm run tour-preview
    npm run tour

After npm run tour, the posttour check decodes 900 frames and flags isolated brightness changes. Inspect flagged frames and rerender with npm run tour -- --concurrency=1 if necessary. Use npm run verify-tour to check an existing out/tour.mp4. This heuristic cannot guarantee visual quality.

Review out/tour-preview.mp4 before the final render. The finished video is out/tour.mp4 at 1920 by 1080, 30 fps, 30 seconds. Use npm run studio and select Tour30 for timeline editing. The other two compositions use their own inputs.

Supply productName, website and exactly three screens. Each screen needs a file in public/ with a relative path such as tour/overview.png. Use PNG or JPEG with simple English filenames. Use approved screenshots with private information removed. Supply a short English noun phrase in topic for each screen. The local planner matches English keywords and proportions to suggest a sequence. It turns topics into short captions. Without a topic it uses the filename. It does not read text from screenshots or verify product features. Review every line.

- Set keepOrder to true to preserve the input order.
- Supply headline and per-screen caption to override generated text. Use up to 48 printable ASCII characters per line of copy. Keep the product name within 32 characters.
- Omit theme for a brightness-based choice, or set paper or night.
- Set focus to a pair of fractions measured from the top left. For example [0.5, 0.5] selects the center. Automatic focus favors saturated areas and can select an unrelated control. Check around seconds 8, 15 and 22.
- Set audio.enabled to false for a silent tour. Otherwise local sound effects are used.

The plan command replaces tour.json. Save manual edits in brief.json first. Back up previous exports before rendering. The sample Wind Atlas screens and figures are fictional. Keep all work local.

## Single-screen product reveal


![Sample frame](preview.png)

Use Node 20+ with npm and internet access for the initial setup. Extract the entire folder. In that folder run

    node setup.mjs
    npm run preview
    npm run render

The main export is out/midnight-launch-30.mp4. The standard canvas is 1920×1080, 30 fps, 900 frames. Edit input.json and rerun for your own 30-second video. Use npm run studio for timeline preview. Use npm run short to export out/short.mp4 from the separate 15-second preset in short.json. Back up previous files in out/ before rerunning.

## Customize

Place an approved PNG or JPEG in public/. Set screenshot to its relative filename. Set hero to the subject used in the opening. Choose exactly three stops with x, y and a short feature label. Coordinates are fractions of the original image from the upper left. Keep each feature true to the screenshot. Change headline, productName, website and accent. Inspect camera framing around seconds 9, 15 and 22. The 15-second cut uses one focusPoint and feature in short.json.

Set audio.enabled to false to mute effects on the 30-second cut. Volume is a fraction from 0 to 1. For an interrupted install run node setup.mjs --repair. Use npm run render -- --port=3979 if the local renderer cannot open its port. For an agent installation put this folder directly in .agents/skills/ or .claude/skills/ and start a fresh session.

See [LICENSE.txt](LICENSE.txt) for free commercial video use and [NOTICES.md](NOTICES.md) for third-party terms. Sample names and figures are illustrative. Check third-party terms before sharing.

## Field edition

The 30-second cut balances English feature labels across up to two lines. Extremely long words can still require editing. Dark accents are lightened for contrast. Review the result against brand requirements. The Wind Atlas demo uses fictional weather data. Alternate local inputs are examples/phone.json and examples/wide.json. Copy an example over input.json in a fresh working copy to switch demos. The previous 30-second preset is saved as examples/original.json.

## Optional soundtrack

The demos use sound effects without background music. The six-second Depth Type sample is silent. Render first, then use a local recording you have permission to use. Keep it outside the Skill directory. For example, after generating a preview run

    node scripts/music.mjs out/preview.mp4 "/path/to/track.wav" 0.28

Use a WAV at least as long as the cut. The last number sets the music gain from above zero through 1. The mixer trims the music, fades its edges, preserves existing effects and writes a separate timestamped MP4 under out/. The original video stream is copied without re-encoding. Check the result by ear. Do not commit personal recordings or customer exports.
