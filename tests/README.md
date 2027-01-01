# TV Titler 80 release checks

[Editor guide](../README.md) · [Signal model](../SIGNAL.md) · [Contributing](../CONTRIBUTING.md)

## Compare CPU and WebGL on your device

Extract the ZIP, open [gpu.html](gpu.html) in the target browser and select **Run**. The diagnostic uses the same filters and shaders as the editor. It compares 52 synthetic frames without reading your saved projects or collecting device identifiers.

A row marked **Check** exceeds one or more of the thresholds listed below. If you see a difference in the editor, turn off GPU acceleration under **Signal** and compare the same frame again. The editor uses the CPU automatically when WebGL 2 or floating-point render targets are unavailable.

WebGL can run in software. This test measures agreement between two implementations of the filters. It cannot establish how closely the model matches a particular tape deck.

## Local checks

Run these commands from the project root with Node.js. No npm dependencies are required.

```sh
node tools/prepare-projects.mjs --check
node tests/check.cjs
node tests/release.cjs
node tests/signal.cjs
```

The preparation check detects stale project mirrors. The release test checks the seven bundled projects, their names and layers, language registration, placeholder parity, English fallback and data isolation. The main offline test covers local assets, exact JPEG mirrors, EBU and SMPTE geometry and level checks, common storage and network calls, side border widths, softness, curvature, bypass, project migration, invalid inputs, templates, timing and zero-strength bypass. The signal test isolates SECAM line memory, channel noise, red trails, neutral grey, phase and gain changes, Betacam isolation and the location of the optional edge tint. It also checks playback blur with a grey noise field, switching position, colour trails on a yellow/cyan step, dropout timing, preservation of local chroma, the reduction of alternating luma and noise inside the band, FM impulse density and receiver bypass. The offline test also saves and reopens three scenes in memory. It checks that the first dropout still falls on frame 90 for the VHS settings and frame 108 for Betacam SP.

## Optional browser check

Use Python 3 and Playwright for Python with Chromium in a separate development environment. The editor and the Node tests do not depend on these packages.

~~~sh
python3 -m pip install playwright
python3 -m playwright install chromium
python3 tests/browser.py
~~~

If you already have a compatible Chromium executable, you can set `CHROMIUM_PATH` to its absolute path. This optional test runs offline, with WebGL disabled. It exercises the introduction, language changes with unsaved edits, sample projects, both Plansza ’77 faces, a byte comparison of Motion JPEG frame encoding against the original Blob path, switching layers with an active text edit, alignment and motion buttons in both languages, undo and redo, templates, the export menu and touch layouts at 320, 390 and 768 CSS pixels. Touch emulation cannot predict performance on a specific phone.

## Reproducing the shader comparison

Use Linux with Node.js, Python 3, NumPy, Mesa EGL and GLES 3 supporting floating-point targets. Start in the project root.

```sh
ROOT="$PWD"
WORK="$(mktemp -d)"
node tests/fixtures.cjs "$WORK"
(cd "$WORK" && LIBGL_ALWAYS_SOFTWARE=1 python3 "$ROOT/tests/gles.py")
```

The disposable output directory contains reference pixels and filter metadata. The browser and EGL checks share [cases.js](cases.js). The first 20 cases exercise the original settings. The next 12 cover colour instability, edge tint, partial mixes, the two stage orders, field parity and isolation of the component deck. Cases 33–38 use side borders applied before the video filters for VHS, SECAM, Betacam SP and both NTSC cadences. They include a single hard border and a combination with the SECAM edge tint. Cases 39–48 add playback filtering, head position and zero strength, SECAM trails, satellite impulses and both types of large tape dropout. Cases 49–52 vary softness from 0% to 100%, including fully compensated and uncompensated SP bands, SECAM reception first and a partial S-VHS mix. Cases with dropouts select an actual event frame. The Node runner seeks forward and back to verify repeatability.

The table reports mean absolute error, 99.9th percentile and maximum difference in 8-bit RGB levels on the 720-sample grid. The thresholds are mean below 0.1, percentile up to 2 and maximum up to 4. In the release run Mesa and Chromium/SwiftShader each passed all 52 cases, with a maximum of 2 on the SD grid. On eight test scenes in Chromium, the square-pixel editor preview differed by at most 2 levels. The editor checks also compared the bare EBU and SMPTE PNG exports with WebGL enabled and disabled. All four pairs were byte-identical in the test browser. Both WebGL implementations ran in software. Hardware-specific drivers may differ.

## Movie checks

Use Python 3.10+ and FFmpeg with ffprobe. Substitute the exported filenames, frame counts and rates. To test alpha, choose a frame with visible text over a transparent background.

```sh
python3 tests/video.py --frames 5 --rate 50 title.mp4 title-vp9.webm title-vp8.webm title-mjpeg.mov
python3 tests/video.py --frames 5 --rate 50 --alpha overlay.mov
python3 tests/video.py --frames 5 --rate 60000/1001 ntsc.mp4
python3 tests/video.py --frames 1 scene.png
python3 tests/video.py --frames 1 --alpha title.png
```

The release check decoded five-frame PAL/H.264, PAL/VP8, SECAM/VP9, NTSC/Motion JPEG, NTSC 59.94/H.264 and PAL/MOV-PNG alpha exports. It also imported an MP4 with all title layers hidden, applied tape and TV filters, and decoded the resulting Motion JPEG movie. Still PNGs were checked with and without transparency. These are short functional checks. Long renders depend on encoder support and memory available on the target machine.

To check Motion JPEG scheduling, open **Dziennik PL** in the foreground. Export all 500 frames without moving the pointer. Repeat while moving it and compare elapsed times on the same device. Keep the tab visible in both runs. Use `python3 tests/video.py --frames 500 --rate 50 Dziennik-PL-SECAM.mov` to check the file. Compare the output with a short export using the fallback path and verify that cancellation returns to the original frame.

## Manual checks after UI changes

- Extract the folder, disconnect from the network and open the main entry. All three provided photographs and all bundled fonts, including both Plansza ’77 variants, should work without an HTTP server.
- Choose **Background → Sample images → Colour bars** and hide the titles. Select Clean and disable Side borders. In both 50 Hz systems check eight 96-pixel-wide bars on the 768-pixel PNG. In both NTSC modes check rows 320 and 360 and PLUGE. At y = 400, x = 472, 503 and 534 should read 9, 19 and 29 respectively in all RGB channels. Restore the photo, reselect the pattern, save and reopen the project.
- Start in English on the opening roll. Switch to Polish and back with an unsaved change. Check that the selected layer, frame, text, settings and custom names are unchanged. Open each of the six samples. Restore the introduction from the Project menu. Check undo, redo, moving and trimming a clip, reordering layers and clipping the shadow.
- In Signal, choose SECAM, switch to 60 Hz and choose NTSC 59.94. Switch back to 50 Hz. The editor should remember SECAM. Check the same behaviour after saving and reopening a project.
- Compare a paused frame with acceleration on and off. Check the engine in the status bar. Export uses the CPU reference filters in either case.
- Turn on colour instability and edge tint in SECAM/VHS and switch to Betacam SP. Both controls should disappear. Switch to PAL/VHS and check that edge tint is absent. Restore SECAM/VHS to check the stored settings.
- In Signal, enable Side borders. Check VHS frame, Centred frame and the zero width setting on one side at a time. Compare Clean with VHS and SECAM reception. The picture should retain its original size. The borders must appear in ordinary exports, while alpha exports must remain unchanged.
- In VHS, pause on a detailed frame. Check 0%, 32% and 80% playback blur. Set switching strength to 0%, raise it and move the band up. Select SECAM and compare the edge trails in VHS and S-VHS. The additional tape colour control must disappear under PAL, NTSC or Betacam SP.
- Open the SECAM VHS sample from **Project → Sample projects**. Choose a detailed photograph under **Background**. In **Signal**, choose **Tape**, enable **Major tape dropouts**, set **Mean interval** to 3 seconds and use **Go to dropout**. Compare **Dropout softness** at 0%, 55% and 100%. Repeat with Betacam SP and SP copy. At 100% **Dropout compensation**, look for vertical streaks over the original colour. Changing softness should affect the band edges and leave the streaks sharp. At 0% compensation, check that the noise softens. Step one frame in each direction. Most SP events should occupy only the selected frame. Toggle a layer’s visibility, undo and redo. The selected layer, tab and frame should stay put. Use **Reshuffle**, save and reload. Check that the dropout occurs in the same place at the same frame.
- Select PAL and **TV reception**. Enable **Satellite interference (FM)** and vary **Impulse density** from 0% to 80%. Choose **Tape**, enable **Include TV reception** and compare both orders. The impulses should be softer with reception first. Tape alone and Clean should have no satellite clicks.
- Verify that the export panel and privacy dialog do not display a photograph credit. Check for zero HTTP requests in offline mode. Over HTTP, all startup requests should be local to the hosted editor folder. Try a subdirectory with `?lang=pl&project=various-alphabets`, a narrow screen and touch input.
