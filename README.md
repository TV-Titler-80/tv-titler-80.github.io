# ![TV Titler 80](branding/github-header.svg)

**[Open TV Titler 80](https://tv-titler-80.github.io/)** · [Polish interface](https://tv-titler-80.github.io/?lang=pl) · [Download offline ZIP](https://github.com/tv-titler-80/tv-titler-80.github.io/archive/refs/heads/main.zip)

**TV Titler 80** is a free, browser-based television character generator and analogue video simulator. Create 4:3 broadcast titles, rolling credits, crawls and lower thirds in the style of the 1980s and 1990s. Try VHS, S-VHS and Betacam SP effects in PAL, SECAM or NTSC. Your footage stays on your device.

[Quick start](#run-it) · [Release notes](CHANGELOG.md) · [Typefaces](FONTS.md) · [Signal model](SIGNAL.md) · [Translation](TRANSLATING.md) · [Contributing](CONTRIBUTING.md) · [Publishing](PUBLISHING.md) · [Credits](CREDITS.md) · [MIT licence](LICENSE)

| Late 1970s · SECAM | Early 1980s · NTSC | Mid-1990s · PAL |
| --- | --- | --- |
| ![Widely spaced capitals over colour bars with satellite interference](examples/SECAM_color-bars_vhs_satellite_1970s.png) | ![A turquoise title and white subtitle over a mountain meadow](examples/NTSC_meadow_vhs_satellite_1980s.png) | ![A mid-1990s title over PAL colour bars on a worn Betacam SP tape](examples/PAL_color-bars_betacam_worn-tape_1990s.png) |
| [Satellite feed on VHS (MP4)](examples/SECAM_color-bars_vhs_satellite_1970s.mp4) | [Satellite feed on VHS (MP4)](examples/NTSC_meadow_vhs_satellite_1980s.mp4) | [Worn Betacam SP tape (MP4)](examples/PAL_color-bars_betacam_worn-tape_1990s.mp4) |

These [examples](examples/) were made with TV Titler 80. The dates describe the lettering styles. Each clip lasts five seconds.

<details>
<summary>Compare more examples, including clean titles and Betacam SP</summary>

- **Late 1970s.** Compare the SECAM satellite example above with the [NTSC still (PNG)](examples/NTSC_color-bars_vhs_satellite_1970s.png) or [NTSC clip (MP4)](examples/NTSC_color-bars_vhs_satellite_1970s.mp4).
- **Early 1990s.** Compare [clean PAL (PNG)](examples/PAL_color-bars_clean-feed_1990s.png) with [worn SECAM VHS (PNG)](examples/SECAM_color-bars_vhs_worn-tape_1990s.png). The [transparent PAL overlay (PNG)](examples/PAL_titles_clean-feed-transparent_1990s.png) shows just the lettering and shadows.
- **Late 1990s.** Compare a simulated NTSC Betacam SP [master tape (PNG)](examples/NTSC_color-bars_betacam_master-tape_1990s.png) with a [worn tape (PNG)](examples/NTSC_color-bars_betacam_worn-tape_1990s.png). [Watch the worn tape clip (MP4)](examples/NTSC_color-bars_betacam_worn-tape_1990s.mp4).

</details>

## Run it

**Online.** [Open the editor](https://tv-titler-80.github.io/) and press Play below the preview. To try the effects straight away, open the [SECAM VHS sample](https://tv-titler-80.github.io/?project=secam_early-1980s-cg_vhs). Hide the title layers to use the signal effects on their own.

**Offline.** [Download the current version](https://github.com/tv-titler-80/tv-titler-80.github.io/archive/refs/heads/main.zip), extract the entire folder and open `index.html` in a recent browser. Chrome or Edge on a desktop is a good starting point. No installation, local server or build step is required.

Choose **Project → Sample projects** to load a different scene or **Project → Restore introduction...** to return to the opening roll. Use a phone to try a scene or check a short preview. A larger screen is useful for timeline work. Export speed, available encoders and memory limits depend on your device.

The interface and built-in help are available in English and Polish. The editor opens in English by default. Choose Polish from the language menu or bookmark the editor URL with `?lang=pl`. Switching languages preserves your titles and custom names. The editor does not store preferences. See the [translation guide](TRANSLATING.md) to edit the help text or add a language.

## Sample projects

Choose **Project → Sample projects** to edit any of these six scenes. [Open Dziennik PL](https://tv-titler-80.github.io/?project=dziennik-pl) to see Plansza ’77 Raster in a Polish New Year greeting.

| Project | Try this |
| --- | --- |
| [SECAM · Early 1980s CG · VHS](projects/secam_early-1980s-cg_vhs.json) | Watch the moving text cross the saturated bars. |
| [PAL · Late 1980s CG · VHS](projects/pal_late-1980s-cg_vhs.json) | Compare VHS with the clean EBU bars. |
| [NTSC · 1990s CG · VHS](projects/ntsc_1990s-cg_vhs.json) | Inspect the type against the SMPTE bars. |
| [NTSC · Late 1990s CG · Betacam SP](projects/ntsc_late-1990s-cg_betacam-sp.json) | Compare this tape path with the NTSC VHS example. |
| [Various Alphabets](projects/various-alphabets.json) | Check greetings in seven languages. Some scripts rely on system fonts. Full right-to-left layout is unsupported. |
| [Dziennik PL](projects/dziennik-pl.json) | Compare the lettering on the title card and the moving ticker. Both use Plansza ’77 Raster with SECAM and VHS effects. |

The [opening roll](projects/about-roll.json) is paused where you can read the first paragraph. Movie export starts at frame zero. To link directly to a sample, add its filename without `.json` to the editor URL, for example `?project=various-alphabets`.

## Editing

1. **Choose a starting point.** A sample project replaces the whole scene. The seven templates below the timeline replace the titles and timing while keeping the background and signal settings. You can undo either action.
2. **Edit a title.** Select a layer in the picture or on the timeline and change its content under **Text**. Use the three buttons beside **All caps** to align the lines. Drag the title in the preview or choose one of the nine position buttons. Moving titles can be repositioned across their direction of travel.
3. **Set the timing.** Drag the middle of a timeline bar to move it, either edge to trim it or the grip beside its name to reorder layers. Under **Motion**, choose **Still** or a direction, then set the timing and fades.
4. **Crop the lettering.** The **Crop** window clips the letters, shadows and outlines. You can choose whether to clip the backing as well. Safe areas and other guides appear only in the editor.
5. **Choose a background.** Under **Background → Your file**, load an image or video. MP4 with H.264 is a useful starting point. Playback depends on your browser. The **Chroma key** controls provide solid green and blue backgrounds.

### Process a video without titles

Hide each layer with its eye button on the timeline. This preserves the selected layer, tab, playhead and text. Load your video, set its starting point and choose **Match scene to video**. Check how it fits the 4:3 picture. Compare your selected signal path with **Clean** and turn off **Side borders** for an unobstructed view.

Export the full picture. With all layers hidden, a titles-only export is transparent. The editor exports silent video, so keep the original soundtrack if you plan to reattach it in a video editor.

## Signal and tape

Choose the refresh rate first, then the colour system under **Signal**. Each project remembers the last selection in each frequency family.

| Family | System | Working raster | Square-pixel output | Typical use |
| --- | --- | --- | --- | --- |
| 50 Hz | PAL | 720 × 576 | 768 × 576 at 50 fps | Western European broadcasts, including the UK and West Germany |
| 50 Hz | SECAM | 720 × 576 | 768 × 576 at 50 fps | France, Poland and much of Eastern Europe |
| 60 Hz | NTSC 59.94 | 720 × 480 | 640 × 480 at 60000/1001 fps | Colour television in the United States and Japan |
| 60 Hz | NTSC 60 | 720 × 480 | 640 × 480 at 60 fps | Modern 60p editing workflows |

One progressive frame represents each field instant. The counter uses non-drop numbering at 59.94 fps. Switching to 480 lines can change how the editor rounds letter dimensions.

### Choose a video path

- **Clean** retains the title raster and its characteristic pixel edges.
- **TV reception** simulates colour decoding. PAL reverses the phase of one component on alternate lines. In NTSC, phase errors can shift the hue. SECAM alternates two frequency-modulated colour differences and uses a one-line delay of 64 µs to recover the other component. Compare horizontal boundaries between saturated colours.
- **Tape** simulates a video recorder. Enable **Include TV reception** and choose **TV reception first** for an off-air recording or **Tape first** for a broadcast from a cassette. The editor decodes colour once. Betacam SP records component video, so enable reception to see the PAL and SECAM decoding differences.

### Compare colour bars

Choose **Background → Sample images → Colour bars**. The pattern follows the TV system. For a clean reference, hide the titles, select **Clean**, disable **Side borders** and export the full frame as a PNG. Then switch on reception or tape to see how the same filters affect the chart.

| System | Pattern | What to look for |
| --- | --- | --- |
| PAL and SECAM | EBU 100/0/75/0 | Eight full-height bars. Look for colour bleed at the yellow-to-cyan transition. |
| Both NTSC rates | SD SMPTE EG 1 | Seven 75% bars, a narrow reverse-blue strip and a lower row with −I, white, +Q and PLUGE. Compare the three dark patches. |

These RGB patterns support visual checks. The [colour bar notes](SIGNAL.md#colour-bars) explain the levels, geometry and limitations.

### Starting settings

| Effect | Control | Try this |
| --- | --- | --- |
| Softer VHS picture | **Playback blur** | Use 32% for VHS SP, 52% for worn tape or 0% for S-VHS. The horizontal filter also softens tape noise. |
| Head switching | **Head switching at the bottom** | Try 100% strength and 9 lines from the bottom. Raising the distance moves the band upwards. The distance scales to 480 lines in NTSC. |
| Short colour streaks | **SECAM colour trails** | Choose 50 Hz and SECAM. Compare 34% on VHS SP with 17% on S-VHS at the yellow-to-cyan transition. |
| Major dropouts | **Major tape dropouts** | Try an 8 s mean interval, 48% size and 55% softness. On Betacam SP and SP copy, most major dropouts last one frame. High compensation repeats the luma of the line above the gap. Try a detailed photograph to see the vertical streaks. |
| Weak satellite reception | **TV reception → Analogue satellite → Satellite FM interference** | Start at 35% density and 82% strength. Increase density to 60–70% to see more short white and black streaks. With tape, enable TV reception first. |

The introduction uses both major tape dropouts and satellite interference. You can disable them independently. **Dropouts** controls smaller faults. **Go to dropout** pauses at the start of the next major burst and wraps to the first one. In a short scene, try a shorter mean interval. **Reshuffle** changes event times and positions. The project saves this pattern.

To compare **Dropout softness**, pause on a fault and try 0%, 55% and 100%. The control affects only the damaged band. On Betacam SP the vertical streaks soften while most colour still comes from the current picture. Undo and redo also restore the saved playhead position.

### Side borders and colour

**Signal → Video path → Side borders** works with any system, including **Clean**. Borders cover the picture and titles before tape and reception filtering. Transparent exports omit them. The green and blue key shortcuts turn them off.

- **VHS frame** gives slightly curved edges, 15.5 samples on the left, 8.5 on the right and 4 samples of softness.
- **Centred frame** sets 9 samples on each side for PAL and SECAM or 6 for NTSC. These are starting points based on [EBU R92](https://tech.ebu.ch/docs/r/r092.pdf) and [SMPTE RP 187, table 2](https://pub.smpte.org/latest/rp187/rp0187-1995.PDF#page=5).
- Adjust widths in half-sample steps on the 720-sample grid. Set either width to zero to disable that side. Widths persist across system changes. Select **Centred frame** again to recalculate them for the new system.

For VHS or S-VHS, try **Colour instability** with 25% fluctuation and 30% saturated colour bleed. Watch strong reds. With SECAM you can also add a violet or burgundy edge tint. Start on the right at 20–40%. The [signal model](SIGNAL.md) describes the visual approximations and their limits.

## Saving your work

**Project → Save project** downloads a `.titler.json` file with settings, titles and filenames. Save before closing or reloading the tab. There is no autosave. Keep your media and custom fonts separately and relink them by filename when you reopen the project.

The editor also opens older `.raster.json` projects. Fallingwater replaces missing built-in photographs. If a font is missing, load the original or choose a replacement and check the layout. Older projects without playback blur or SECAM trail settings open with those values at zero. Selecting a deck profile restores its current defaults.

### Export

**Export** saves a PNG at the playhead or the entire scene as a silent movie.

| Format | Contents and requirements |
| --- | --- |
| PNG | A full frame or transparent titles and backings |
| MP4 or WebM | H.264 for MP4, VP8 or VP9 for WebM, depending on browser encoder support |
| MOV with Motion JPEG | Full picture, potentially large files |
| MOV with PNG | Transparent titles and backings, requires an editor that reads PNG tracks in MOV |

Transparent output omits the background, side borders and signal effects. The editor keeps up to 500 MB of encoded image data in memory. Shorten the scene or choose a more efficient codec if you reach this limit.

### Preview performance

Slower devices may skip preview frames, including a brief dropout. The GPU switch affects the preview filters. Export renders every frame through the reference CPU filters. The video encoder itself may use hardware acceleration.

Open `tests/gpu.html` in the extracted folder to compare 52 frames on your device. The editor falls back to the CPU when WebGL 2 with floating-point render targets is unavailable. See the [release checks](tests/README.md) for details.

## Code and assets

No build step or runtime packages are required. The order of the classic scripts in `index.html` lets browsers open the editor directly from disk. Keep the directory structure intact.

| Folder | Contents |
| --- | --- |
| `scripts/` | Project state in `model.js`, SD colour bars in `bars.js`, raster and compositing in `render.js`, editor controls in `app.js`, `panels.js` and `timeline.js`. |
| `scripts/` | Side borders in `blanking.js`, video path in `signal.js`, tape models in `tape.js` and `betacam.js`, SECAM receiver in `secam.js`, playback blur and scheduled faults in `transport.js`, WebGL in `studiogl.js`. |
| `scripts/` | File handling in `io.js`, video writers in `codecs.js`, language switching in `i18n.js`, help formatting and references in `help.js`. |
| `languages/` | UI labels, help, privacy and credits. English is the fallback language. |
| `projects/` | JSON sources for the introduction and six menu projects. `compat/projects.js` mirrors them for local use. |
| `styles/`, `fonts/` | Stylesheets and 16 local WOFF2 files, including both versions of Plansza ’77. |
| `images/`, `compat/` | Original JPEGs and byte-identical copies encoded in separate scripts for browsers that restrict canvas access on local file URLs. |
| `examples/` | Nine PNG stills and five MP4 clips for this guide. The editor runs without them. |
| `branding/` | [Black logo](branding/tv-titler_logo.svg), [white logo](branding/tv-titler_logo-white.svg), [app icon](branding/tv-titler_icon.svg), browser icons and GitHub artwork. |
| `tests/`, `tools/` | Optional [regression tests](tests/README.md) and helpers for regenerating the project and image data. |

After changing a sample JPEG, update its credit and run `node tools/prepare-images.mjs`. After editing a bundled project, run `node tools/prepare-projects.mjs`. Commit the updated files in `compat/` with the sources. Translation edits take effect on reload.

## Privacy and licensing

The editor processes files on your device. It uses no application cookies, analytics, accounts, remote fonts or media uploads. Following a reference link opens the linked site. [GitHub Pages logs visitor IP addresses for security](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages). You can use the downloaded version without a network connection.

**Hubert Siemiński** designed the project, prepared the sample scenes and reviewed the output. **ChatGPT (OpenAI), with Codex**, helped research, implement and test the editor and write its documentation. No AI service runs in the editor.

The [MIT licence](LICENSE) covers the project code and documentation and permits commercial use. See [credits and material sources](CREDITS.md), [type recommendations](FONTS.md) and [third-party notices](licenses/) for the bundled assets.
