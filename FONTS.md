# Type for 1980s broadcast titles

[Editor guide](README.md) · [Bundled fonts](#bundled-fonts) · [Font licences](licenses/)

Choose **Text → Load font...** or drop a TTF, OTF, WOFF or WOFF2 file onto the editor. A custom face stays available until you close the tab. Keep the original file alongside your project and reload it by filename when you reopen the project. Give each weight and style a distinct filename. If the file already contains a bold or italic face, turn off the corresponding synthetic style.

## Typefaces to try

Character sets varied by generator, broadcaster and country. The following suggestions are starting points for the style of the period. TV Titler 80 does not contain copies of the character ROMs from Vidifont, Aston or Chyron equipment. Supply your own licensed files for the typefaces in this table.

| Use | Typeface suggestions | Capital height in PAL or SECAM |
| --- | --- | --- |
| News caption | Helvetica Bold, Univers 65 Bold | 29–34 lines for a name, 20–24 for a role |
| Sports ticker | Univers 67 Bold Condensed, Helvetica Condensed Bold | 24–29 lines |
| Magazine programme opening | Futura Bold, ITC Avant Garde Gothic Demi | 44–56 lines |
| Film credits | ITC Bookman Demi, Clarendon Bold | 27–33 lines for names |
| Programme announcement | Helvetica Medium, Univers 55 Roman | 26–32 lines |
| Counter or technical caption | Courier Bold, OCR-B | 22–26 lines |

**Height** measures the capital H in scan lines. Check the result at the intended output size, especially after switching to a 480-line system.

## Four setups using the bundled fonts

### Polish television announcement

Open [Dziennik PL](https://tv-titler-80.github.io/?project=dziennik-pl) or choose **Project → Sample projects → Dziennik PL** offline. The greeting uses Plansza ’77 Raster at 30 lines and the ticker uses the same face at 20 lines. Switch to **Clean** under **Signal** to see the lettering before it passes through the SECAM and VHS filters. In **Text**, try **Plansza ’77 Regular** on the same line for comparison. Leave **Bold** off to see the original letterforms.

### Reporter caption

Set the name in Inter Bold at 31 lines, 96% width and 1 px tracking. Use warm white (`#f5f2e7`), a 1 px outline and a 4 px solid shadow down and to the right. Align the name with the left safe margin. Put the role on a separate layer below it at about 22 lines.

### Rolling credits

Set the names in Source Serif 4 Bold at 30 lines. Enable the second style for lines starting with `*`. For the roles, choose Outfit at 70% in yellow (`#ffe887`). Try **Motion → Set 2 lines per frame**. Crop the bottom of the window so each new line appears gradually as it enters.

### Sports results

Try Barlow Condensed Bold or Oswald at 26 lines with a navy backing. Choose the **1 px grid** kerning setting and use Source Code Pro for columns of scores. Compare **Clean** with **TV reception**.

## Check legibility

Try a short line such as **WAVE · AWAY · 10:08**. Check the spacing of WA and AV, the shape of the digits and the visibility of the colon. For multilingual titles, check that the font covers every character. Look for missing accents, clipped marks above capitals and tails cut off below the baseline.

Watch the text in motion at its final size. Thin strokes and small, saturated red letters can lose definition after colour decoding.

## Bundled fonts

All 16 WOFF2 files are local and work offline. The seven Google Fonts families include regular and bold weights. Plansza ’77 Regular and Plansza ’77 Raster each come in one weight. You can choose either face for the main text or for lines marked with an asterisk.

Projects that refer to local files named `Plansza77-Regular.ttf` or `Plansza77Raster-Regular.ttf` use the bundled faces automatically. The editor matches the filenames without the extension.

| Family | Suggested use |
| --- | --- |
| [Plansza ’77 Regular and Raster](https://github.com/TV-Titler-80/plansza-77) by Hubert Siemiński | Polish broadcast captions, announcements and tickers |
| [Inter](https://fonts.google.com/specimen/Inter) | News captions and lower thirds |
| [Oswald](https://fonts.google.com/specimen/Oswald) | Short tickers and title cards |
| [Barlow Condensed](https://fonts.google.com/specimen/Barlow+Condensed) | Narrow strips and sports scores |
| [Source Code Pro](https://fonts.google.com/specimen/Source+Code+Pro) | Figures, columns and technical labels |
| [Source Serif 4](https://fonts.google.com/specimen/Source+Serif+4) | End credits |
| [Outfit](https://fonts.google.com/specimen/Outfit) by Rodrigo Fuenzalida | Geometric titles and captions |
| [Kalam](https://fonts.google.com/specimen/Kalam) by Indian Type Foundry | Short handwritten captions |

If an older project references a missing font, load the file or choose a replacement under **Text**. Check the secondary style in the credits too. Different character widths can change line breaks and scroll timing. The [licence folder](licenses/) contains the notices for each bundled family.
