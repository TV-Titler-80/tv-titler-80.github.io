# Contributing to TV Titler 80

Thanks for helping people make period broadcast titles. Language packs, reproducible bug reports, more accessible controls and small fixes are good first contributions.

## Working with the maintainer

1. Check open issues before starting. For new filters, changes to project files or major UI work, discuss the proposal first.
2. Fork the repository, create a branch and keep each pull request focused on one change. The project maintainer, Hubert Siemiński, reviews contributions and decides what goes into the main branch. A passing test run does not merge a change.
3. Describe what changed and how you tested it. If you used generated code or art, mention what was generated and what you checked. Provide sources and reuse terms for any new material.
4. Only contribute work you may distribute. By submitting original code, translations, documentation or project data, you agree to make them available under the project's [MIT licence](LICENSE). Keep third-party notices with their assets.

For bugs, include the browser version, OS, offline or hosted mode and a short reproduction. Remove personal data and file names. Follow the [security policy](SECURITY.md) for private reports.

## Development

Extract or clone the full directory. Open `index.html` in a recent browser and save any project before reloading. The editor uses classic JavaScript files in a fixed order so that the offline version runs from disk. No bundler or runtime package installation is required.

- Follow the [translation guide](TRANSLATING.md) for UI text and help. Add equivalent English and Polish entries when a control changes.
- Keep relative paths. Avoid external services, analytics, remote fonts and dependence on browser storage.
- Treat project strings and local filenames as data. Use text nodes or escape values before inserting them into HTML.
- For a bundled scene, edit the source JSON in `projects/` and run `node tools/prepare-projects.mjs`. Its ID list sets the menu order. For a photo, update [sources](images/SOURCES.txt) and run `node tools/prepare-images.mjs`. Commit the regenerated files with the sources.
- For signal work, read [SIGNAL.md](SIGNAL.md), identify the recording conditions, provide the source or a reproducible measurement and explain approximations. Include the frame number and before/after comparison. Check the CPU reference and the WebGL preview. Keep the clean path and transparent output intact.
- Check new project fields in the default state, importer, history and saved JSON.

## Checks

Use a current Node.js LTS release from the project root. No npm dependencies are needed.

~~~sh
node tools/prepare-projects.mjs --check
node tests/check.cjs
node tests/release.cjs
node tests/signal.cjs
~~~

For interface changes, test offline and from a subdirectory over HTTP. Check the menu, editing, keyboard controls, a narrow viewport and an export. For signal changes also open `tests/gpu.html` and report whether WebGL ran in software or on hardware. See [test instructions](tests/README.md) for details and tolerances.
