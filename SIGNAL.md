# How TV Titler 80 renders the picture

[Editor guide](README.md) · [Colour bars](#colour-bars) · [Tape dropouts](#tape-dropouts) · [Technical references](#technical-references) · [Release checks](tests/README.md)

TV Titler 80 simulates the appearance of an analogue picture after decoding to RGB. Each output frame corresponds to one television field instant. With the same settings, seeking to the same frame reproduces the same tape faults. You can compare the appearance of a dropout without replaying the scene from the start.

## Processing order

1. **Composition.** The editor combines the background, backings, shadows, outlines and letters. Each layer has its own crop window. Optional [side borders](scripts/blanking.js) cover the entire composite before the video filters run.
2. **Field timing.** With **Simulate fields** enabled, the editor softens alternate rows and switches between odd and even rows on successive frames. The working raster is 720 × 576 or 720 × 480 samples. The result approximates field motion in progressive video.
3. **Video path.** For an off-air recording, choose **TV reception first**. Satellite impulses pass through the colour decoder and then through the deck’s playback filter. For a broadcast from a studio tape, choose **Tape first**. Noise introduced during reception then keeps sharper edges. Each enabled stage runs once. **Clean** bypasses both stages.
4. **Output.** The editor adjusts the width to produce a 4:3 image with square pixels. Transparent exports include the titles and backings only. To process a video with all titles hidden, export the full picture.

The MHz, sample and nanosecond values describe filter approximations on a 13.5 MHz sampling grid. Percentages control the appearance of the picture. They cannot establish the signal-to-noise ratio of a real cassette.

The CPU implementation and the [WebGL shaders](scripts/studiogl.js) share filter coefficients, event tables and per-line data. See the [release checks](tests/README.md) for the comparison procedure and tolerances.

## Colour bars

The [pattern generator](scripts/bars.js) derives each boundary from a fraction of the full width. When filters or side borders are active, it draws the bars on the 720-sample grid. With the **Clean** path and borders off, it draws directly at the output resolution and overlays the title layer. This keeps adjacent colours separate at the boundaries. The pattern follows the selected TV system, including when a project is reopened.

### PAL and SECAM

The full-field EBU 100/0/75/0 pattern has eight equal vertical bars. From left to right they are white, yellow, cyan, green, magenta, red, blue and black. In 8-bit RGB, white uses 255 in each channel. The six colours use 191 for active channels and 0 for inactive ones. See [ITU-R BT.471-1, figure 1b](https://www.itu.int/dms_pubrec/itu-r/rec/bt/R-REC-BT.471-1-198607-I!!PDF-E.pdf).

### NTSC at 59.94 and 60 fps

Both rates use the classic SD layout from SMPTE EG 1. [Tektronix, figure 6](https://download.tek.com/document/tv_ntsc_sys_2.pdf#page=5) shows the heights and relative widths of the patches.

| Rows, starting at zero | Contents |
| --- | --- |
| 0–319 | Seven equal 75% bars from grey to blue. |
| 320–359 | Blue, black, magenta, black, cyan, black and grey. In the blue channel alone, each patch matches the bar above it. |
| 360–479 | The −I, 100% white, +Q and black patches each occupy 5/28 of the width. Three PLUGE patches each occupy 1/21. Black fills the final 1/7. |

The editor uses the US variant with black at 7.5 IRE. For this pattern, 0–100 IRE maps to 0–255 on the RGB display. The 75% grey bar measures about 76.9 IRE. The PLUGE patches at 3.5, 7.5 and 11.5 IRE map to 9, 19 and 29. This makes the below-black patch visible on a computer display. The mapping applies only to the pattern and leaves the black level of imported footage unchanged.

The editor derives −I and +Q from Y′IQ at an amplitude of 20 IRE relative to black. Some values fall outside the RGB gamut and are clipped for display. Video encoding may change colour samples further. Use these bars for visual comparisons. Hardware calibration requires a measurement signal generator. See [Texas Instruments on NTSC levels](https://www.ti.com/lit/an/sloa040/sloa040.pdf#page=21) and [Telestream SPG9000 on RGB limits for EG 1](https://primary.telestream.net/pdfs/user-guides/SPG9000-User-Manual-D00013571B.pdf#page=181).

## VHS and S-VHS

In [tape.js](scripts/tape.js), a short filter with adjustable edge enhancement processes luma. Chroma has a narrower bandwidth, its own delay and a memory of earlier lines. The model then adds time-base errors, noise, head switching and dropouts.

**Playback blur** in [transport.js](scripts/transport.js) acts after the deck introduces grain and tape damage. Reducing the input bandwidth alone leaves this added grain sharp. The playback filter combines nine horizontal samples with symmetrical weights that sum to one. It works within a single scan line and frame. At 0% the editor bypasses this extra filter.

**Head switching at the bottom** changes horizontal position, noise and saturation near the bottom of the picture. In [signal.js](scripts/signal.js), the effect peaks at the start of the band and decays towards the bottom. Its position can vary by one line between fields. **From bottom** sets the start of the band in lines of a 576-line picture. The distance scales to 480 lines for NTSC. Switching this effect off or setting its strength to 0% leaves other tape faults unchanged.

## SECAM colour and reference footage

The [SECAM receiver](scripts/secam.js) alternates two frequency-modulated colour-difference signals on successive lines. The reference frequencies are 4.25 MHz for Dᵦ and 4.40625 MHz for Dᵣ. The model applies pre-emphasis, deviation limiting and de-emphasis. It reconstructs the missing component from the preceding line of the same field, two rows above on the working raster. The model calculates phase to simulate residual subcarrier patterns and uses instantaneous frequency for demodulation. Its output is a decoded picture. It generates no RF signal.

### What the reference material showed

The comparison used three stills and 501 decoded frames from a 900 × 720, 50 fps clip showing the Philips PM 5544 test card in recordings of Polish broadcaster TVP. Some frames show short pink or red streaks just to the right of the yellow-to-cyan boundary. Their length and intensity vary across lines and copies. In another still, the streaks extend across much of the colour bars.

For each sample of the Cr plane in the 4:2:0 clip, the comparison measured the standard deviation over time. The table gives the median of those deviations within each region. Coordinates refer to the 900 × 720 picture in pixels, starting at zero. Each range excludes the right or bottom endpoint.

| Region | X range | Y range | Median Cr standard deviation in 8-bit levels |
| --- | --- | --- | ---: |
| Leading edge of cyan beside yellow | 258–278 | 236–322 | 31.6 |
| Interior of the cyan bar | 292–324 | 236–322 | 12.1 |
| Grey patch | 608–670 | 400–480 | 1.6 |

The clip was scaled and compressed. Edge movement, field reconstruction, colour conversion and compression all affect these figures. They helped locate the transitions where colour should fluctuate. They cannot identify a deck model or calibrate its noise level. The source recordings and stills are excluded from the distribution.

### How the tape model uses those observations

For VHS and S-VHS, **SECAM colour trails** controls brief errors around colour transitions. The model compares the current colour components with their values 13 and 28 samples earlier. The weights differ between components and depend on line order. A red trail is particularly visible where B−Y rises sharply and R−Y falls. This visual approximation leaves uniform greys free of a persistent tint. Chroma noise, saturation fluctuations and edge tint have separate controls.

Real decks used several methods to record and transcode SECAM. The S-VHS profile here retains finer luma detail and defaults to milder trails. The simulation does not reproduce the circuitry of a particular SECAM or MESECAM deck or SECAM-to-PAL converter. Component Betacam SP bypasses this tape-specific trail control. When enabled, the SECAM receiver runs once, before or after the tape stage.

## Tape dropouts

**Dropouts** controls minor faults that usually affect a single line. **Major tape dropouts** adds independent bursts. The model schedules one onset per interval of the selected length. A partial interval at the end can place an event outside the scene. Each burst lasts one to four frames, depending on the size and pattern.

- **VHS and S-VHS** produce clusters of irregular light and dark streaks. Some damaged lines reuse data from a previous scan.
- **Betacam SP** at high compensation repeats mainly the luma of the last intact pair of rows. Vertical streaks cross a horizontal band. Reducing compensation allows more noisy lines to show through.

### Why large Betacam SP faults mainly affect luma

Betacam SP records luma and colour-difference signals separately. The compensated dropouts illustrated by Song and colleagues show vertical edges of similar height with little vertical variation in luma. These observations informed the shape of the damaged band. The affected track and the response of the compensation circuit depend on the fault and the deck. The major dropout model represents a predominantly Y′ loss. Minor Betacam faults can affect luma and chroma independently.

**Dropout softness** in [transport.js](scripts/transport.js) controls a nine-sample horizontal filter, the luma contribution from the other line of the pair and the taper at the top and bottom of the band. It also softens noise in uncompensated sections.

| Setting | Effect within the damaged band |
| --- | --- |
| 0% softness | Each row sharply repeats luma from the matching line parity. |
| 55% softness | The other line contributes about 37% of the luma in the compensated part of a Betacam SP band. |
| Full tape strength | The model retains 94.5% of the current row’s colour differences in compensated sections and 84% in noisy sections, before RGB clipping and subsequent filtering. |

These weights were chosen by eye. They are independent of any particular deck specification. Adjusting softness leaves the event schedule intact. Location and timing still depend on the saved pattern, interval, size, profile and system. Older projects without a softness setting open at 55%.

## Analogue satellite reception

As FM reception approaches the demodulator threshold, a small drop in signal quality can cause a steep rise in short impulses. They appear as bright or dark streaks known as *sparklies*.

**Impulse density** increases their frequency nonlinearly. **Impulse strength** sets their contrast at the selected TV reception level. The streaks span 3–9 samples and decay rapidly along the line. The receiver adds them before PAL, NTSC or SECAM decoding, so their effect on colour varies with the decoder. The reception noise control adjusts fine grain separately.

The simulation omits antenna characteristics, weather, the actual carrier-to-noise ratio in dB, loss of synchronisation and audio.

## Technical references

- [ITU-R BT.470, Conventional analogue television systems](https://www.itu.int/rec/R-REC-BT.470/en) and [ITU-R BT.601](https://www.itu.int/rec/R-REC-BT.601/en) cover analogue systems and the SD sampling grid.
- [JVC Video Technical Guide VTG82063, part 1](https://decode-orc.github.io/analogue-video-specifications/vhs/JVC-Video-Technical-Guide-VTG82063/section-1/) covers SECAM recording and playback in sections 1.1.10 and 1.1.11, and S-VHS and European variants in section 1.2.
- The AV Artifact Atlas entries for [head switching noise](https://www.avartifactatlas.com/artifacts/head_switching_noise.html) and [video dropout](https://www.avartifactatlas.com/artifacts/video_dropout.html) show where these faults occur and how they look.
- [Sony PVW-2800P, Betacam PALsite](https://www.palsite.com/umatic/betamax/betacam/pvw2800feat.shtml) describes component recording and separate luma and chroma tracks.
- Song et al., [*Structural pattern-based approach for Betacam dropout detection in degraded archived media*](https://doi.org/10.1049/iet-ipr.2018.5859), IET Image Processing, 2019, section 2 and figures 1–2. See also the [ResearchGate record](https://www.researchgate.net/publication/328690175_Structural_Pattern-based_Approach_for_Betacam_Dropout_Detection_in_Degraded_Archived_Media).
- [VHF Communications 1/1987, chapter 7, *Threshold Extension Demodulators*](https://www.worldradiohistory.com/Archive-DX/VHF-Communications/VHF-COMM.1987.1.pdf#page=34) discusses fine noise and impulse interference in analogue FM satellite reception.
