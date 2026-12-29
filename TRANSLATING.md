# Translating TV Titler 80

[Editor guide](README.md) · [Add a language](#add-a-language) · [Developer notes](#for-developers)

## Edit the guide

Open [languages/en.js](languages/en.js) or [languages/pl.js](languages/pl.js) in a UTF-8 text editor. Edit the text between the backticks in any of the first three blocks.

| Block | Where it appears |
| --- | --- |
| `help` | Instructions in **Help and sources** |
| `privacy` | How the editor handles files and data |
| `credits` | Project credits and licensing information |

Use a blank line for a new paragraph. Start a line with `## ` to make a collapsible heading in the manual. Text above the first heading stays visible. To emphasise a phrase, place two asterisks on each side. Other Markdown and HTML appear as plain text.

~~~text
Try the opening roll first.

## Your first title

Select a layer and choose **Text**.

Drag the title in the picture.
~~~

The blocks are JavaScript template literals. Avoid literal backticks, backslashes and a dollar sign immediately followed by an opening brace. The shared bibliography lives in [scripts/help.js](scripts/help.js). Change the list of sources there once for every language.

Save the language file and any open project before reloading `index.html`. The editor reads the updated file on reload, even offline. To check the Polish interface, choose Polish from the menu or append `?lang=pl` to the editor address.

## Add a language

1. Copy `languages/en.js` and name the new file after a canonical BCP 47 language tag. Examples include `es.js` for Spanish, `fr.js` for French and `ja.js` for Japanese. The steps below use `en-US.js` as an example of a regional variant.
2. Change `code` to the tag used in the filename and set `name` to the language name as its speakers would recognise it. For the example, use `code: "en-US"` and `name: "English (US)"`.
3. Translate the three long sections and the values in `strings`. Keep the keys unchanged. For example, the US variant can use `"textColour": "Text color"` for the label `"Text colour"`. Retain placeholders such as `{name}` and `{n}`. You may move them to suit the sentence. Escape double quotes within short strings with a backslash. Keep leading spaces in suffixes. The last group of strings is for the optional WebGL test.
4. Insert the following line below the other language scripts in [index.html](index.html). Change the filename to match the new language.

   ~~~html
   <script src="languages/en-US.js"></script>
   ~~~

5. Reload the page and choose your language. You can also append `?lang=en-US` to the editor address. For the optional diagnostic, add the same line in [tests/gpu.html](tests/gpu.html) with the path `../languages/en-US.js`.
6. Open each tab, the sample menu, help, privacy and export. Check the timeline, tooltips, placeholders and numeric labels at both desktop and phone widths. Try switching languages with an unsaved project. Run `node tests/release.cjs` and `node tests/check.cjs` from the root if Node.js is available. You can also let the pull request checks run them.

No build, package installation or server is needed. A partial translation can omit whole entries or long blocks. Missing values use English. The tests check English and Polish for completeness. Switching languages preserves a user's titles, project name, custom layer names and sample content. System fonts may affect glyph coverage. Full right-to-left composition is currently unsupported.

## For developers

Use a stable short identifier for a new message. Add its English and Polish values to both packs. Use `msg('saveProject')` for text or the token `@saveProject` in a static fragment processed by `translateTree`. Prefer `textContent`. Escape translated and user-supplied values before adding them to an HTML string. Keep [scripts/labels.js](scripts/labels.js) as an adapter for existing view labels and project defaults. It does not need edits when adding a language.

The files in `languages/` are executable scripts for offline compatibility. Review changes as code. A translation should consist of a single `registerLanguage` call with plain data.
