# Video Skill Factory
### Three editable launch videos for coding agents

Turn product screenshots, a portrait or six lines of copy into a short MP4. Each Skill is a self-contained Remotion project. Ask a coding agent to run it, or edit the JSON yourself.

![Midnight Launch, Depth Type and Type Motion in a silent demo](media/teaser.gif)

[Watch the silent MP4 reel](media/teaser.mp4) · **Type Motion RC2 · Midnight Launch and Depth Type RC1** · Free commercial use for finished videos

| Choose a Skill | Bring | Get |
|---|---|---|
| [Midnight Launch](skills/midnight-launch/README.md) | One screenshot or a set of three | 15 or 30 seconds, horizontal |
| [Depth Type](skills/depth-type/README.md) | A portrait or local clip and short titles | 6 or 30 seconds, including portrait layouts |
| [Type Motion](skills/type-motion/README.md) | A product name, colors and three or six phrases | 15 or 30 seconds, horizontal |

## Make your first video

Install Node.js 20 or newer with npm. Start in the project root. Try the included example before changing the inputs.

```sh
cd skills/type-motion
node start.mjs
```

Open **out/preview.mp4**. Change the six phrases in **input.json**, save, then run the full export.

```sh
node start.mjs render
```

Your file is **out/type-motion-30.mp4**. The first run downloads dependencies and Chrome Headless Shell. No video API key is required. Rendering happens on your computer.

## Work with an agent

Copy the desired Skill folder into a project's `.agents/skills/` for Codex or `.claude/skills/` for Claude Code. Keep the folder name. Open a fresh session. Work in a separate copy for each client.

**Product tour**

> Use $midnight-launch to make a 30-second product demo from my three screenshots. Show me the screen order, the exact facts behind each caption and the highlighted areas before exporting.

For the included three-screen example, run `node start.mjs story` in the Midnight Launch folder. The saved plan works without rescanning. New local OCR scans require macOS and Swift. Use Tour30 with reviewed focus points on other platforms.

**Portrait campaign**

> Use $depth-type for a vertical 30-second film. Keep each title readable as it passes behind the subject. Inspect the silhouette and return the editable inputs with the video.

New subject extraction requires Chrome and a separate model download. The six-second cut is silent. Check moving hands and hair on your footage.

**Kinetic typography**

> Use $type-motion to animate six short English phrases in our brand colors. Preview the title breaks and contrast before rendering.

## Controls

| Command in the chosen Skill directory | Purpose |
|---|---|
| `node start.mjs check` | Check the default input without installing anything |
| `node start.mjs` | Install missing dependencies and make a preview |
| `node start.mjs render` | Export the main 30-second composition |
| `node start.mjs short` | Export the shorter cut from short.json |
| `npm run studio` | View the editable timeline after installation |

The launcher backs up a previous export with the same name in out/history/. A frame check flags unusual changes after the final render. Always watch the result. Redact private information before sharing screenshots, videos or review pages.

## Add your own music

The reel is silent. Demo projects include sound effects only, and the six-second Depth Type sample is silent. To mix a licensed WAV into an existing preview, run this inside the installed Skill folder.

    node scripts/music.mjs out/preview.mp4 "/path/to/music.wav" 0.28

Keep the original recording outside the project. Choose a track at least as long as the video. The new MP4 keeps the source video and mixes the soundtrack with the effects. See the individual README for details.

## Status and rights

Tested on Apple silicon with Node 20 and 22. All three examples installed and exported covers in an Ubuntu ARM64 virtual machine with browser libraries installed. Windows compatibility remains under evaluation. Check the requirements of each Skill before using your own assets. The example brands and data are fictional.

Free for personal and commercial video exports. Template redistribution and hosted services are restricted. Read the [Type Motion](skills/type-motion/LICENSE.txt), [Midnight Launch](skills/midnight-launch/LICENSE.txt) and [Depth Type](skills/depth-type/LICENSE.txt) notices. [Remotion licensing](https://www.remotion.dev/docs/license) applies separately.

## Recover from an interrupted installation

If the terminal shows ECONNRESET or a network timeout, check your connection to the npm registry and the browser download host printed in the log. Run node start.mjs cover again. If the dependency installation was interrupted and remains incomplete, run node setup.mjs --repair in that Skill directory and retry the cover. An error about a missing Linux shared library requires installing the named dependency on the host. Save the first error when reporting a problem.
