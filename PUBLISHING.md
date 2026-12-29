# Publishing and maintaining TV Titler 80

[Editor guide](README.md) · [Contributing](CONTRIBUTING.md) · [Release checks](tests/README.md) · [Publishing checklist](#publishing-checklist)

The same folder serves as the offline application and the source for GitHub Pages. These instructions use `hsieminski` as the owner and `tv-titler-80` as the repository name. Substitute the actual values for a fork.

## Before the first commit

1. Extract the entire ZIP. Use the **contents** of the `tv-titler-80` folder as the repository root. Keep `index.html`, `LICENSE`, `README.md`, `.nojekyll`, `.gitignore`, `.gitattributes` and the `.github` folder at that level. In Finder on macOS, press Command + Shift + Period to show hidden files.
2. Create an empty repository on GitHub. Skip the options to generate a README, licence or ignore file. The distribution already includes them. You can initialise Git in the extracted folder.
3. Check the public profile and commit identity before committing. To use a pseudonym, turn on email privacy under **Settings → Emails** and copy your exact GitHub-provided `noreply` address.
4. Review the file list with `git status --short`. Inspect the title text and filenames in project JSON files. Keep `licenses/`, `compat/` and `images/` with the application. Exclude private footage and reference recordings.
5. Run the [contributor checks](CONTRIBUTING.md#checks). Open the local editor, load a sample project, switch languages and export a short movie.

### Upload through the browser

For a private preview, choose **Private** when creating the repository. You can [upload files through GitHub](https://docs.github.com/en/repositories/working-with-files/managing-files/adding-a-file-to-a-repository) in two batches.

1. In the empty repository, choose **uploading an existing file**. Drag in the contents of the extracted folder except `examples/`. Commit the changes to `main`.
2. At the repository root, choose **Add file → Upload files**. Drag in the **entire** `examples` folder so that the images and clips keep their paths. Commit the changes.
3. Check the three previews in the README. Look for `.gitattributes`, `.gitignore` and `.nojekyll` at the root and four files under `.github/`. Download the ZIP from **Code → Download ZIP** and check the extracted copy.

### Check the local Git identity

Run these commands inside the local repository. Replace the email placeholder with your own address from GitHub before running the second command.

~~~sh
git config --local user.name "hsieminski"
git config --local user.email "YOUR_GITHUB_NOREPLY_ADDRESS"
git var GIT_AUTHOR_IDENT
git var GIT_COMMITTER_IDENT
~~~

Check both printed identities before creating the first commit. A change to the configuration applies to future commits. See [setting your commit email address](https://docs.github.com/en/account-and-profile/how-tos/email-preferences/setting-your-commit-email-address).

## Publish the browser version

1. Push the tested files to the `main` branch of the public repository.
2. Open **Settings → Pages**. Under **Build and deployment**, choose **Deploy from a branch**.
3. Select `main` and `/(root)`, then save. The empty `.nojekyll` file lets Pages serve the static files directly. The editor uses relative paths and needs no backend, API keys or build step.
4. After deployment, check the address in **Settings → Pages**. With the example account and repository name, the expected address is `https://hsieminski.github.io/tv-titler-80/`. A custom domain or a different repository name changes the address.
5. Test the actual URL on a desktop and a phone. Add the confirmed link to the repository’s **Website** field and the README.

### Repository artwork

The README displays the [project header](branding/github-header.svg) automatically. To set the image used when someone shares the repository link, open **Settings → General → Social preview → Edit → Upload an image** and choose [github-social-preview.png](branding/github-social-preview.png) (1280 × 640). GitHub enables first-time uploads for public repositories. See [GitHub’s social preview guide](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/customizing-your-repositorys-social-media-preview).

The logo and icon in `branding/` are the source files for the other sizes and layouts. To update the artwork, edit `tv-titler_logo.svg` and `tv-titler_icon.svg`, then run `node tools/prepare-branding.mjs` with Inkscape on your PATH. Commit the regenerated files with `index.html`. The editor and offline checks use the files already in the repository.

### Test direct links

Append the following suffixes to the editor address, including its trailing slash.

| Destination | Suffix |
| --- | --- |
| Introduction in English | Leave the address unchanged |
| Polish interface | `?lang=pl` |
| Multilingual sample | `?project=various-alphabets` |
| SECAM and VHS sample with the Polish interface | `?lang=pl&project=secam_early-1980s-cg_vhs` |
| CPU and WebGL comparison | `tests/gpu.html` |

### Hosting and privacy

Treat files in the publishing branch as public. Each change merged into `main` can reach the live site. The editor processes media in the browser. GitHub logs visitor IP addresses for security. The privacy notice explains this in both interface languages.

The MIT licence allows commercial use of the code. GitHub has separate terms for Pages hosting. This configuration is intended for a free demonstration of the project.

- [Configure a publishing source for GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)
- [GitHub Pages and IP address logging](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages)
- [GitHub Pages limits](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits)

## Review contributions

Start with a single maintainer who has write access. Other contributors can fork the repository and submit pull requests. The [CODEOWNERS file](.github/CODEOWNERS) requests a review from `@hsieminski`. Update the entry if the account name or maintainer changes.

The [GitHub Actions workflow](.github/workflows/checks.yml) runs the **Offline checks** job on pull requests and pushes to `main`. It has read access to repository contents. Testing, merging and publishing are separate operations. Review the code before approving any workflow run that GitHub holds for a new contributor.

After the first successful run, configure protection for `main` in **Settings → Branches** or create a ruleset under **Settings → Rules**.

- Require a pull request and the **Offline checks** status check. Block force pushes and branch deletion. Review who is covered by the rules and who can bypass them.
- Leave a workable review path for a sole maintainer. Authors cannot approve their own pull requests. Once a second trusted reviewer has write access, add that reviewer to CODEOWNERS and consider requiring code owner approval. The review request and the mandatory approval setting are separate.
- Pay particular attention to changes in `.github/`, scripts, language packs and generated copies in `compat/`.
- Enable [private vulnerability reporting](https://docs.github.com/en/code-security/how-tos/report-and-fix-vulnerabilities/configure-vulnerability-reporting/configure-for-a-repository) and check the [security policy](SECURITY.md).

See GitHub’s guides to [code owners](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/about-code-owners) and [protected branches](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/about-protected-branches).

## Create an offline release

**Code → Download ZIP** gives users a copy of the selected branch. To provide a stable download, tag a tested commit and create a GitHub Release from that tag. Build the offline ZIP from the same commit.

When `HEAD` points to the tested commit, run this command from the repository root.

~~~sh
git archive --format=zip --prefix=TV-Titler-80/ --output=../TV-Titler-80-offline.zip HEAD
~~~

Extract the archive into a fresh folder and test it without a network connection. Attach the ZIP to the release. Keep the archive outside the source branch.

## Publishing checklist

- [ ] Verify the Git author and committer identities, tracked files and third-party notices.
- [ ] Run the [release checks](tests/README.md) and try the offline application.
- [ ] Confirm the Pages URL, test it on desktop and mobile, and add the link to the repository and README.
- [ ] Verify ownership, branch protection, required checks and private security reports.
- [ ] Tag the tested commit and attach the verified offline ZIP to the corresponding GitHub Release.
