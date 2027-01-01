// UTF-8. Edit the text inside each pair of backticks. Use ## for section
// headings, blank lines for paragraphs and **bold** for emphasis.
// Translation guide: ../TRANSLATING.md. No compilation required.
registerLanguage({
  code: "en",
  name: "English",

  help: `
TV Titler 80 is a simple HTML and JavaScript editor for making titles in the style of 1980s and 1990s television. You can also load a video of your own and give it the look of a VHS recording.

Press Play below the preview to watch the introduction. You’ll find more scenes under **Project → Sample projects**. Choose **Project → Restore introduction** to return to the opening scene.

## Titles and layers

Click a title in the preview or select its name on the timeline. Open **Text** to edit the title. The three alignment buttons beside **All caps** line up the text on the left, in the centre or on the right. To move the whole title, drag it in the preview.

Under **Motion**, choose **Still** or one of the four directions. You can move a still title anywhere in the frame. Drag rolling credits left or right, or move a horizontal crawl up or down.

Click the eye beside a layer name to hide that layer. Click it again to show it. This lets you compare the same frame with and without the title.

The templates below the timeline replace all titles and set a new scene duration. Your background and signal settings stay the same. Loading a sample project replaces the entire scene, including the background and signal settings. Select **Undo** to reverse either change.

## Timeline

The bar beside each layer shows when its title is visible. Drag the left edge to change when the title appears or the right edge to change when it disappears. Drag the middle to move the whole bar. If it fills the timeline, shorten it first.

You can also enter times in seconds from the start of the scene under **Motion**. For a caption that appears after two seconds and stays on screen for three, set **Title in** to 2 s and **Title out** to 5 s. **Scene duration** applies to all layers.

A scene can have up to 16 layers. Layers higher on the list appear in front of those below. Drag the grip beside a layer name to change the order.

## Rolling credits and horizontal crawls

For rolling credits, open **Motion** and choose **Roll up**. Go back to **Text** and put each role and each name on a separate line.

To give the roles a different look, select **Style lines marked with an asterisk**. Type *Camera on one line and the camera operator’s name on the next. You can now choose a separate typeface, size and colour for “Camera”. The asterisk won’t appear on screen.

In a horizontal crawl, the editor joins all the lines into a single ticker. The more text you fit into the same time, the faster it moves.

If the motion looks uneven, try **Set 2 lines per frame** for a roll or **Set 2 pixels per frame** for a crawl. The title still starts at the same time. The editor adjusts the duration of the entire scene so that it ends when the text finishes scrolling.

## Typefaces and lettering

Height is the number of scan lines a capital H occupies. Line spacing is the distance from one baseline to the next. With a height of 30 lines and line spacing at 150%, the baselines are 45 scan lines apart.

For a name in the lower third of the picture, try Inter Bold at 30 lines with a 1 px outline and a solid shadow offset by 4 px. Source Serif 4 works well for closing credits.

To compare the two versions of Plansza ’77, open **Project → Sample projects → Dziennik PL**. The greeting and the ticker both use **Plansza ’77 Raster**. Select either layer and switch to **Plansza ’77 Regular** under **Text**. Both versions work offline.

Choose **Text → Load font** to use a TTF, OTF, WOFF or WOFF2 file. If you load a bold typeface, leave **Bold** off. The browser may use another typeface for missing characters. The editor does not support right-to-left text layout.

Under **Signal → Character raster**, you can adjust edge smoothing and letter spacing. If thin horizontal lines flicker, try increasing the vertical filter setting.

## Backings and cropping

Under **Text → Backing**, choose a box, a full-width band or a pair of lines. You can adjust the spacing around the letters, change the opacity, move the backing up or down and add a border to a box or band.

Use **Crop** to define where the title can appear. For example, increase **Top** to make rolling credits disappear just below the top edge of the frame. The text, outline and shadow scroll behind the fixed boundary. You can crop the backing as well. Guides appear only in the preview.

## Scene background

Under **Background**, choose a sample image, a file of your own or a solid colour. You can also drag a photo or video onto the preview. Supported formats depend on your browser. For video, try an MP4 file encoded with H.264.

Set **Video start time** to the number of seconds you want to skip at the beginning of the file. **Match scene to video** makes the scene last as long as the remaining footage. To apply effects to the video alone, hide all title layers.

**Loop video** repeats the background video if it ends before the scene does. The **Loop** checkbox below the preview repeats the entire scene during playback in the editor.

If you plan to key out the background in a video editor, choose **Green** or **Blue** under **Chroma key**. Both buttons select the **Clean** video path and turn off the side borders.

## Colour bars

Under **Background**, choose **Sample images** and select the colour bars. The editor automatically picks the pattern for your system. PAL and SECAM use the EBU 100/0/75/0 pattern. Both NTSC options use SMPTE EG 1 with PLUGE patches for checking black level.

To see the bars on their own, hide the titles on the timeline, choose **Clean** and turn off **Side borders**. You can use these RGB patterns to compare how different effects change the colours.

## PAL, SECAM and NTSC

In the **Signal** tab, choose a refresh rate and then a colour system. At **50 Hz**, you can choose PAL or SECAM. PAL was common in Western Europe. France and parts of Eastern Europe, including Poland in the 1980s, used SECAM.

At **60 Hz**, you have two NTSC options. The 59.94 fps setting matches the field rate of colour television in the US and Japan. Choose exactly 60 fps for a 60p editing timeline.

In interlaced television, two fields make up a frame. The editor produces one progressive frame for each field, giving you 50 frames per second for PAL and SECAM. The exported picture has a 4:3 aspect ratio, with 768 × 576 pixels for PAL and SECAM or 640 × 480 pixels for NTSC.

## TV reception and tape

The **Clean** video path preserves the slightly stepped edges of the lettering. **TV reception** simulates a broadcast received through an aerial. Choose **Tape** to see how the picture would look on VHS, S-VHS or Betacam SP.

To combine the two effects, select **Include TV reception**. Choose **TV reception first** to simulate a home recording of a broadcast. Choose **Tape first** to simulate a TV station broadcasting a programme from tape.

Betacam SP records brightness and colour separately. To see the difference between PAL and SECAM with this deck, include TV reception.

**Side borders** cover the edges of the frame, including any titles. The editor adds the borders before applying signal effects, so VHS playback softens their edges too. Widths are measured in samples, with 720 samples across the frame. Set either width to 0 to hide that border.

## Picture interference

On VHS and S-VHS, **Playback blur** also softens noise and streaks. Try 32% for VHS SP and 0% for S-VHS. The head switching controls adjust the position and strength of the distortion near the bottom of the frame.

Colour fluctuations and bleed are easiest to see on bright reds. In SECAM, you can also adjust colour trails where two colours meet and add a tint along the edges of the frame.

Enable **Major tape dropouts** and select **Go to dropout**. **Reshuffle** changes when and where the dropouts occur. If there are none in the scene, reduce **Mean interval** or extend the scene.

With **Betacam SP** or **SP copy**, most major dropouts last just one frame. At full **Dropout compensation**, the deck repeats the brightness of the last intact scan line across the damaged band. Each line keeps its own colour. Reduce compensation to reveal more noise. **Dropout softness** softens the noise and the top and bottom edges of the band.

With TV reception enabled, you can also simulate weak analogue satellite reception. The sliders control how often short light and dark streaks appear and how pronounced they are.

## Saving and opening projects

Choose **Project → Save project** before closing the tab. The editor does not save changes automatically. The .titler.json file contains your titles, settings and filenames. Keep your own fonts, images and videos separately.

To resume work, choose **Project → Open project**. If the editor reports missing files, reload them using their original filenames. Load fonts under **Text** and the background image or video under **Background**.

## Exporting a frame or video

Select **Export** and choose a file format. PNG saves the current frame. Video export covers the entire scene from the first frame, regardless of where you paused the preview. The exported video has no audio.

MP4 (H.264) and WebM (VP8 or VP9) depend on your browser’s encoders. You can also export a MOV file for editing. The Motion JPEG option produces large files.

To overlay the titles on another video, choose PNG or MOV with alpha. These options preserve the lettering, outlines, shadows and backings on a transparent background. Side borders and signal effects are omitted. For MOV with alpha, check that your video editor can read PNG frames in a MOV file.

Select **Prepare file**, then **Download file** when the export is complete. The editor always uses the CPU for export, even when the preview uses GPU acceleration. If the encoded data exceeds 500 MB, shorten the scene or choose a format with stronger compression.

## Keyboard shortcuts

**Space** plays or pauses the preview. **Left** and **Right** step back or forward one frame. **Home** jumps to the start of the scene and **End** to the last frame.

**G** shows or hides the safe areas. **F** toggles full screen and **L** toggles looping in the preview.

**Ctrl+S** saves the project. **Ctrl+Z** undoes the last change and **Ctrl+Shift+Z** redoes it. On a Mac, use ⌘ in place of Ctrl.

Use **Tab** to focus a layer bar on the timeline. **Left** and **Right** move the bar one frame at a time. Hold **Alt** to move just the start or **Shift** to move just the end. **Up** and **Down** change the layer order.

Outside the timeline and editing fields, hold **Alt** and use the arrow keys to fine-tune the position of a title in the preview.
`,

  privacy: `
The editor processes files in your browser on your device. It does not upload your projects, images, videos or fonts to a server. It uses no cookies and collects no usage statistics. Save your project before reloading the page or closing the tab.

The downloaded version runs offline. If you use the version on GitHub Pages, your browser requests the site files from GitHub’s servers. GitHub logs your IP address for security purposes. External references open only when you follow a link.
`,

  credits: `
**Hubert Siemiński** conceived TV Titler 80, directed the interface design, selected reference material, created the sample projects and reviewed the appearance of the titles and video effects. He also designed **Plansza ’77**, included in Regular and Raster versions.

**ChatGPT (OpenAI)** and the Codex tools helped with research, writing the editor and its video filters, testing, translation and documentation. The editor runs without any AI services.

The application code and documentation are available under the MIT licence. Lucide icons use the ISC and MIT licences. The bundled fonts use the SIL Open Font License 1.1. See LICENSE, CREDITS.md and the licenses folder for details.
`,

  // Translate only the values. Keep {placeholders} and keys unchanged.
  strings: {
    "ttfOtfWoffOrWoff2": "TTF, OTF, WOFF or WOFF2",
    "theTitleCrossesTheFrameIn": "The title travels across the frame in the time you set.",
    "aTelevisionTitlerInspiredByThe": "Broadcast title generator and analogue TV simulator",
    "language": "Language",
    "project": "Project...",
    "rename": "Rename...",
    "saveProject": "Save project",
    "openProject": "Open project...",
    "sampleProjects": "Sample projects",
    "refreshRate": "Refresh rate",
    "colourSystem": "Colour system",
    "includeTvReception": "Include TV reception",
    "colourInstability": "Colour instability",
    "colourFluctuations": "Colour fluctuations",
    "saturatedColourBleed": "Colour bleed",
    "onlyTheColourFluctuatesBleedShows": "The colour fluctuates while the brightness stays constant. Bleed is easiest to see where a saturated red meets another colour.",
    "edgeTint": "Tint along the edges",
    "tintStrength": "Tint strength",
    "hue": "Hue",
    "deepViolet": "Deep violet",
    "burgundy": "Burgundy",
    "edge": "Side",
    "right": "Right",
    "left": "Left",
    "bothSides": "Both sides",
    "resetProject": "Restore introduction...",
    "untitledProject": "Untitled project",
    "undo": "Undo",
    "redo": "Redo",
    "undoCtrlZ": "Undo (Ctrl+Z)",
    "redoCtrlShiftZ": "Redo (Ctrl+Shift+Z)",
    "helpAndSources": "Help and sources",
    "export": "Export",
    "preview": "Preview",
    "tvStandard": "TV standard",
    "pal50Fps": "PAL 50 fps",
    "secam50Fps": "SECAM 50 fps",
    "ntsc60Fps": "NTSC 60 fps",
    "ntsc5994Fps": "NTSC 59.94 fps",
    "safeAreas": "Safe areas",
    "safeAreasG": "Show or hide safe areas (G)",
    "fullScreen": "Full screen",
    "fullScreenF": "Full screen (F)",
    "value4By3Output": "4:3 output frame",
    "exitFullScreen": "Exit full screen",
    "startHome": "Go to the start of the scene (Home)",
    "previousFrame": "Previous frame",
    "playSpace": "Play (Space)",
    "pauseSpace": "Pause (Space)",
    "nextFrame": "Next frame",
    "endEnd": "Go to the end of the scene (End)",
    "loopPreviewL": "Loop preview (L)",
    "loop": "Loop",
    "duration": "Duration",
    "timeline": "Timeline",
    "layers": "Layers",
    "moveLayerUp": "Move layer up",
    "moveLayerDown": "Move layer down",
    "addLayer": "Add layer",
    "dragTheClipOrItsEdges": "Drag the middle of the bar to move it or either end to change how long the title appears.",
    "dragToReorder": "Drag to reorder layers",
    "layerOrder": "Reorder layer",
    "titleTemplates": "Title templates",
    "editing": "Editing",
    "text": "Text",
    "motion": "Motion",
    "crop": "Crop",
    "background": "Background",
    "signal": "Signal",
    "privacyAndLicences": "Privacy and licences",
    "openingTitle": "Opening title",
    "lowerThird": "Lower third",
    "credits": "Credits",
    "ticker": "Ticker",
    "titleCard": "Title card",
    "filmCrew": "Film crew",
    "ruledTicker": "Ticker between lines",
    "subtitle": "Subtitle",
    "title": "Title",
    "name": "Name",
    "role": "Role",
    "list": "List",
    "comingUp": "Coming up",
    "crew": "Crew",
    "content": "Content",
    "layer": "Layer",
    "selectLayer": "Select layer",
    "hidden": " (hidden)",
    "copy": " · copy",
    "hide": "Hide",
    "show": "Show",
    "add": "Add",
    "duplicate": "Duplicate",
    "delete": "Delete",
    "typeHere": "Enter title text",
    "titleText": "Title text",
    "longLine": "A line spans over 90% of the frame width.",
    "fitToFrame": "Fit to frame",
    "thisLayerIsHiddenSelectShow": "This layer is hidden. Click the eye beside its name to show the title.",
    "styleLinesStartingWithAnAsterisk": "Style lines marked with an asterisk",
    "startALineWithForExample": "Start the line with an asterisk, as in *Camera. Only the word “Camera” will appear on screen.",
    "typefaceFor": "Typeface",
    "height": "Relative height",
    "colour": "Text colour",
    "typography": "Typography",
    "typeface": "Typeface",
    "typeface2": "Typeface",
    "loadFont": "Load font...",
    "bold": "Bold",
    "italic": "Italic",
    "allCaps": "All caps",
    "alignment": "Alignment",
    "left2": "Left",
    "centre": "Centre",
    "right2": "Right",
    "height2": "Height",
    "width": "Width",
    "tracking": "Letter spacing",
    "lineSpacing": "Line spacing",
    "textColour": "Text colour",
    "titleOpacity": "Title opacity",
    "lines": "lines",
    "outlineAndShadow": "Outline and shadow",
    "outline": "Outline",
    "shadow": "Shadow",
    "outlineColour": "Outline colour",
    "shadowColour": "Shadow colour",
    "outlineWidth": "Outline width",
    "shadowDistance": "Shadow offset",
    "solidShadow": "Solid shadow",
    "shadowDirection": "Shadow direction",
    "bottom": "Bottom",
    "bottomRight": "Bottom right",
    "right3": "Right",
    "topRight": "Top right",
    "top": "Top",
    "topLeft": "Top left",
    "left3": "Left",
    "bottomLeft": "Bottom left",
    "backing": "Backing",
    "type": "Type",
    "none": "None",
    "box": "Box",
    "fullWidthBand": "Full-width band",
    "sideRules": "Lines on either side",
    "rulesAboveAndBelow": "Lines above and below",
    "backingColour": "Backing colour",
    "opacity": "Opacity",
    "horizontalGap": "Horizontal gap",
    "verticalGap": "Vertical gap",
    "verticalOffset": "Vertical offset",
    "lineThickness": "Line thickness",
    "lineLength": "Line length",
    "setThicknessTo0ForAutomatic": "Set the thickness to 0 to scale the lines with the lettering.",
    "border": "Border width",
    "borderColour": "Border colour",
    "gapsAndLineLengthAreRelative": "Gaps and line lengths are percentages of the height of a capital H.",
    "layerPosition": "Layer position",
    "horizontalPosition": "Horizontal position",
    "verticalPosition": "Vertical position",
    "centre2": "Centre",
    "dragTheTitleInThePreview": "Drag the title in the preview. For finer adjustments, hold Alt and use the arrow keys.",
    "chooseColour": "Choose colour",
    "white": "White",
    "black": "Black",
    "yellow": "Yellow",
    "red": "Red",
    "skyBlue": "Sky blue",
    "purple": "Purple",
    "green": "Green",
    "blue": "Blue",
    "navy": "Navy",
    "maroon": "Maroon",
    "lightGrey": "Light grey",
    "titleWindow": "Crop window",
    "cropTheTextOutlineAndShadow": "Crop the title, outline and shadow",
    "theWindowStaysFixedMovingText": "The window stays in place. As the title scrolls, only the part inside the window is visible. The background stays the same.",
    "distanceFromTheFrameEdge": "Distance from each edge",
    "left4": "Left",
    "right4": "Right",
    "visibleSdRaster": "Crop size (SD)",
    "alsoCropTheBackingAndRules": "Also crop the backing and lines",
    "showGuidesInPreviewOnly": "Show crop guides in the preview",
    "presets": "Presets",
    "topAndBottom": "Top and bottom",
    "sides": "Sides",
    "value8AllAround": "8% all around",
    "reset": "Reset",
    "topAndBottomCrops5At": "“Top and bottom” crops 5% of the frame height at the top and 9% at the bottom. “Sides” crops 8% of the width on each side.",
    "applyToAllLayers": "Apply to all layers",
    "titleMotion": "Title motion",
    "still": "Still",
    "upRoll": "Roll up",
    "downRoll": "Roll down",
    "leftCrawl": "Crawl left",
    "rightCrawl": "Crawl right",
    "theTextCrossesTheFrameIn": "The lines join to form a single ticker that travels across the frame in the time you set.",
    "theTextCrossesTheFrameIn2": "The text scrolls vertically through the frame in the time you set. Line breaks are preserved.",
    "theTitleStaysInPlaceSet": "The title stays in place. Use the timing controls below to set when it appears and disappears.",
    "playFromStart": "Play from start",
    "timing": "Timing",
    "sceneDuration": "Scene duration",
    "titleIn": "Title in",
    "titleOut": "Title out",
    "toEnd": "To end",
    "travelPerFrame": "Travel per frame",
    "set2LinesPerFrame": "Set 2 lines per frame",
    "set2PixelsPerFrame": "Set 2 pixels per frame",
    "keepsTheInPointAndAdjusts": "The title starts at the same time. The editor adjusts the length of the entire scene so that it ends when the text finishes scrolling.",
    "fades": "Fades",
    "fadeIn": "Fade in",
    "fadeOut": "Fade out",
    "imageSource": "Background source",
    "sampleImages": "Sample images",
    "yourFile": "Your file",
    "colour2": "Colour",
    "image": "Image",
    "colourBarsSmpte": "Colour bars · SMPTE",
    "colourBarsEbu": "Colour bars · EBU",
    "smpteEg1Ntsc75Bars": "The SMPTE EG 1 pattern for NTSC includes 75% bars, a narrow strip of reverse blue bars and PLUGE patches for checking black level. The pattern changes automatically with the TV system.",
    "ebuPalAndSecam100White": "The EBU pattern for PAL and SECAM uses 100% white, 75% colour bars and 0% black. The pattern changes automatically with the TV system.",
    "forTheBareTestCardHide": "To see the test pattern on its own, hide the titles on the timeline. Under Signal, select Clean and turn off Side borders.",
    "bavarianMeadow": "Bavarian meadow",
    "parliamentInBudapest": "Parliament in Budapest",
    "backgroundColour": "Background colour",
    "enterAHexColourOrChoose": "Choose a colour from the palette or enter its hex code.",
    "detachFile": "Detach file",
    "replaceFile": "Replace file",
    "loadVideoOrImage": "Load video or image",
    "youCanAlsoDropAFile": "You can also drag a file onto the preview. Your browser determines which formats you can open. The editor ignores the audio track.",
    "framing": "Framing",
    "fill": "Fill",
    "fit": "Fit",
    "stretch": "Stretch",
    "barColour": "Bar colour",
    "videoOffset": "Video start time",
    "loopVideo": "Loop video",
    "matchSceneToVideo": "Match scene to video",
    "green2": "Green",
    "bothButtonsSetASolidBackground": "Choose green or blue for chroma keying. Both buttons select the Clean video path and turn off the side borders. You can also export the titles as a transparent PNG.",
    "deckBetacamSp": "Betacam SP deck",
    "deckVhsSVhs": "VHS / S-VHS deck",
    "wornTape": "Worn tape",
    "spCopy": "SP copy",
    "betacamSpRecordsLumaAndColour": "Betacam SP records luma and chroma on separate tracks. The “SP copy” preset makes noise, colour shifts and brief dropouts more noticeable.",
    "vhsSoftensColourMoreThanLuma": "VHS blurs colour detail more than luma detail. S-VHS preserves finer picture detail.",
    "effectMix": "Effect strength",
    "lumaBandwidth": "Luma bandwidth",
    "chromaBandwidth": "Chroma bandwidth",
    "yCDelay": "Y/C delay",
    "bYAndRYSkew": "B–Y and R–Y skew",
    "samp": "samp.",
    "edgeRinging": "Edge ringing",
    "lumaNoise": "Luma noise",
    "chromaNoise": "Chroma noise",
    "lineJitter": "Line jitter",
    "dropouts": "Minor dropouts",
    "playbackBlur": "Playback blur",
    "softensThePictureAndDeckNoise": "This filter softens both the picture and the tape noise horizontally. Set it to 0% to see the effect of the luma and chroma bandwidth settings alone.",
    "secamColourTrails": "SECAM colour trails",
    "switchingStrength": "Distortion strength",
    "fromBottom": "Distance from bottom",
    "lines2": "lines",
    "distanceIsInLinesOfA": "The distance from the bottom edge is measured in lines of a 576-line frame. The editor scales it to fit the 480-line NTSC frame.",
    "majorTapeDropouts": "Major tape dropouts",
    "meanInterval": "Mean interval",
    "dropoutSize": "Dropout size",
    "dropoutSoftness": "Dropout softness",
    "goToDropout": "Go to dropout",
    "reshuffle": "Reshuffle",
    "atHighCompensationTheDeckMainly": "Most dropouts last one frame. The deck repeats the brightness of the line above the gap. Dropout softness affects the edges of the band and any noise inside it.",
    "shortBurstsOfLightAndDark": "Short bursts of light and dark streaks appear independently of minor dropouts.",
    "analogueSatellite": "Analogue satellite TV",
    "satelliteFmInterference": "Satellite interference (FM)",
    "impulseDensity": "Impulse density",
    "impulseStrength": "Impulse strength",
    "lightAndDarkStreaksMultiplyRapidly": "Weak reception produces more light and dark streaks. The TV reception effect also controls how visible they are.",
    "increaseTheTapeMixToSee": "Increase the effect strength in the deck settings to see the dropout.",
    "noDropoutInThisSceneMake": "There are no major dropouts in this scene. Extend the scene or reduce the mean interval.",
    "dropoutCompensation": "Dropout compensation",
    "atHighCompensationTheDeckReplaces": "As you increase compensation, the deck replaces more of the missing signal with samples from the previous scan line.",
    "headSwitchingAtTheBottom": "Head switching at the bottom of the frame",
    "oneYCSampleIsAbout": "One sample of Y/C delay is about 74 ns. On most CRT televisions, the distortion caused by head switching fell outside the visible picture.",
    "secamReception": "SECAM reception",
    "goodReception": "Good reception",
    "weakReception": "Weak reception",
    "secamMix": "SECAM effect strength",
    "residualCarrier": "Residual subcarrier",
    "chromaDelay": "Chroma delay",
    "receptionNoise": "Reception noise",
    "colourImpulses": "Bursts of colour",
    "theDecoderCombinesColourFromTwo": "The SECAM decoder combines colour information from two successive lines of the same field. Small steps can appear along horizontal boundaries between colours. Set the SECAM effect strength to 0% to bypass this stage.",
    "reception": "Reception",
    "compositeMix": "Composite video mix",
    "yCCrosstalk": "Y/C crosstalk",
    "videoPath": "Video path",
    "sideBorders": "Side borders",
    "vhsFrame": "VHS frame",
    "centredFrame": "Centred frame",
    "leftBorder": "Left border",
    "rightBorder": "Right border",
    "edgeSoftness": "Edge softness",
    "slightlyCurvedEdges": "Slightly curved edges",
    "theBordersCoverThePictureAnd": "The borders cover the edges of the picture, including any titles, before the editor applies the effects. Widths are in SD samples. Set either width to 0 to hide that border.",
    "clean": "Clean",
    "tape": "Tape",
    "tvReception": "TV reception",
    "order": "Order",
    "tapeFirst": "Tape first",
    "tvReceptionFirst": "TV reception first",
    "theCleanPicturePreservesTheText": "The titles retain the slightly stepped edges of the original raster.",
    "playBackTheTapeThenTransmit": "Simulates a programme played from tape and broadcast to a TV receiver.",
    "receiveAnOffAirSignalThen": "Simulates a programme recorded off air and played back from tape.",
    "betacamSpRecordsComponentVideoEnable": "Betacam SP records component video. Select “Include TV reception” to see the difference between PAL and SECAM.",
    "tapePlaybackOnly": "Simulates playback directly from the tape deck.",
    "offAirReceptionOnly": "Simulates a broadcast received through an aerial.",
    "simulateFields": "Simulate interlaced fields",
    "unavailable": "unavailable",
    "gpuAcceleration": "GPU acceleration",
    "accelerationAffectsThePreviewAllExports": "GPU acceleration applies only to the preview. The editor always uses the CPU to render exports.",
    "characterRaster": "Character raster",
    "early": "Early",
    "classic": "Classic",
    "late": "Late",
    "edges": "Letter edges",
    "value2LevelsHard": "2 levels (sharp)",
    "value4LevelsClassic": "4 levels (classic)",
    "value16LevelsSoft": "16 levels (soft)",
    "value256Levels": "256 levels",
    "fontPairs": "Use font kerning",
    "value1PxGrid": "1 px grid",
    "value2PxGrid": "2 px grid",
    "value3PxGrid": "3 px grid",
    "verticalFilter": "Vertical filter",
    "theGridRoundsAdvanceWidthsAnd": "With a grid selected, the editor rounds each character’s advance width to the nearest grid step and ignores the font’s kerning pairs. The vertical filter reduces flicker in thin horizontal lines.",
    "outputFormat": "Output format",
    "sdSamples": "SD raster",
    "value43File": "Exported frame",
    "pixelAspectCorrectionGivesA4": "The editor adjusts the width on export to produce a 4:3 picture with square pixels.",
    "close": "Close",
    "layerName": "Layer name",
    "projectName": "Project name",
    "name2": "Name",
    "save": "Save",
    "seconds": "Scene duration in seconds",
    "from01To600S": "Enter a duration between 0.1 and 600 seconds. Changing the scene length can affect how fast titles scroll.",
    "apply": "Apply",
    "resetTheScene": "Restore the introduction?",
    "thisReplacesTheCurrentTitlesAnd": "The opening scene will replace your titles, background and signal settings. You can undo this change.",
    "reset2": "Restore",
    "projectsStoreTitlesAndSettingsKeep": "The project file contains your titles and settings. Keep your videos, images and fonts separately.",
    "theSamplePhotosHaveChangedCheck": "The sample photos have changed. Check that the right photo appears in the background.",
    "relinkSourceFiles": "Relink source files",
    "readError": "Read error",
    "chooseATitlerJsonOrRaster": "Select a .titler.json or .raster.json project file saved in this editor.",
    "cannotReadFile": "Cannot read file",
    "checkThatTheFontIsA": "Check that the font is a valid TTF, OTF, WOFF or WOFF2 file.",
    "chooseAnImageOrAVideo": "Choose an image or video in a format your browser supports. For video, try an MP4 file encoded with H.264 or a WebM file.",
    "fileReady": "File ready to download",
    "savedFrame": "Preview of the exported frame",
    "downloadFile": "Download file",
    "exportError": "Export error",
    "fileFormat": "File format",
    "movPngWithAlphaTitlesOnly": "MOV · PNG with alpha (titles only)",
    "pngCurrentFrame": "PNG · current frame",
    "pngTitleWithAlpha": "PNG · titles with alpha",
    "value43Dimensions": "Frame size (4:3)",
    "prepareFile": "Prepare file",
    "exporting": "Exporting",
    "preparingFrames": "Preparing frames…",
    "keepThisTabOpenUntilThe": "Keep this tab open until the export is complete.",
    "cancel": "Cancel",
    "cancelling": "Cancelling…",
    "exportCancelled": "Export cancelled",
    "solidColourAndCleanSignal": "The background is now a solid colour. Signal effects and side borders are off.",
    "windowSettingsAppliedToAllLayers": "Crop settings applied to all layers.",
    "thisTitleNeedsOver10Minutes": "At this speed, the title would take more than 10 minutes to scroll. Split the text into shorter sections.",
    "all16LayersAreInUse": "A scene can have up to 16 layers.",
    "previewingTheMidpointExportIncludesThe": "The preview shows the title halfway across the frame. Video export starts at the beginning of the scene.",
    "theBrowserPausedTheVideoStart": "The browser paused the video. Press Play again to resume.",
    "splitTheLongestLineOrChoose": "Break the longest line into shorter lines or switch to horizontal scrolling.",
    "noH264ConfigurationChooseAnother": "The H.264 encoder did not provide the settings needed to create an MP4 file. Choose another format.",
    "couldNotCreateTheImage": "Could not create the image.",
    "couldNotReadTheVideoFrame": "The browser could not read a frame from the background video. Try converting the video to MP4 or WebM.",
    "theEncoderSkippedOrReorderedA": "The encoder skipped a frame or changed the frame order. Try another format, such as MOV.",
    "theFileExceeded500MbIn": "The export exceeded the 500 MB memory limit. Shorten the scene or choose a format with stronger compression.",
    "someFramesAreMissingTryMov": "Some frames are missing. Try a different codec or export as MOV.",
    "chromaKey": "Chroma key",
    "tvSat": "TV (SAT)",
    "ntsc5994Fps2": "NTSC 59.94 fps",
    "ntsc60Fps2": "NTSC 60 fps",
    "pageTitle": "TV Titler 80 – television character generator",
    "applyTemplate": "Apply template “{name}”",
    "layerNumber": "Layer {n}",
    "paletteLabel": "Colour palette for “{name}”",
    "missingFont": "The font “{name}” is missing. Load it again.",
    "cropReadout": "{size} (full frame {frame})",
    "lineOne": "line",
    "lineFew": "lines",
    "lineOther": "lines",
    "durationHint": "The video is {duration} s long. If it ends before the scene does, the last frame stays on screen unless you select Loop video.",
    "relinkFiles": "Reload the missing files ({files}). Use Text for fonts and Background for an image or video.",
    "loadedFont": "Loaded font “{name}”",
    "loadedFile": "Loaded “{name}”",
    "noPreview": "This browser cannot preview the file. Download it and open it in a compatible player or editor.",
    "transparentTitles": "Titles on a transparent background",
    "fpsUnit": "fps",
    "kerning": "Kerning",
    "frameOne": "frame",
    "frameFew": "frames",
    "frameCount": "frames",
    "noAudio": "silent",
    "movForEditing": "MOV for editing",
    "missingSources": "Before exporting, reload the missing files ({files}).",
    "saveStill": "The PNG will contain the frame currently shown in the preview.",
    "saveAlpha": "The PNG will contain the titles and backings on a transparent background, without side borders or signal effects.",
    "saveMovie": "The export includes the entire scene from the first frame, without sound.",
    "savePngMovie": "The titles and backings appear on a transparent background without signal effects. You’ll need an editor that can read PNG frames in a MOV file. The file may be large.",
    "saveJpegMovie": "Motion JPEG files take up a lot of space. For longer scenes, consider a format with stronger compression.",
    "saveEncoded": "When encoding finishes, select “Download file”.",
    "missingAssets": "Missing application files",
    "extractFolder": "Extract the entire TV-Titler-80 folder and check that it contains the images, fonts and compat subfolders.",
    "sourcesHeading": "Technical references",
    "privacyHeading": "Privacy",
    "creditsHeading": "Credits and licences",

    // Optional diagnostic page (tests/gpu.html)
    "gpuIntro": "The test compares RGB values in {n} frames rendered by the CPU and by WebGL 2. Some browsers run WebGL in software.",
    "gpuLimits": "For 8-bit RGB values, the mean difference must be below 0.1. At least 99.9% of differences must be 2 or less, and none may exceed 4. If a test fails, turn off GPU acceleration under Signal. Exports always use the CPU.",
    "gpuRow": "#",
    "gpuSystem": "System",
    "gpuPath": "Path",
    "gpuMean": "Mean",
    "gpuPercentile": "P99.9",
    "gpuMax": "Max",
    "gpuResult": "Result",
    "gpuRun": "Run",
    "gpuUnavailable": "WebGL 2 is unavailable. The editor will use the CPU.",
    "gpuLoss": "dropout",
    "gpuBorders": "borders",
    "gpuCheck": "Check",
    "gpuPassed": "Passed {n} of {total}",
    "gpuInterrupted": "Test interrupted."
  }
});
