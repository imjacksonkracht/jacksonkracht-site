# Working on the site from a Mac and a Windows PC

GitHub keeps the two computers in sync: <https://github.com/imjacksonkracht/jacksonkracht-site>.
Use **dev** for work on both computers. Pull before editing and push reviewed
commits to **dev** when ready to sync. See [CONTENT-EDITING.md](CONTENT-EDITING.md)
for the local dashboard, preview and article conflict workflow.

> **Every push to `main` deploys the live site.** The GitHub Actions workflow
> (`.github/workflows/deploy.yml`) builds the site, runs `npm run verify`, and
> publishes to jacksonkracht.com within a few minutes. Changes to `main` require
> explicit approval. If verify fails in Actions, nothing is published and the previous
> version stays up. For unfinished work, see "Work in progress" below.

## 1. One-time setup on Windows

Install:

1. **Git for Windows**: <https://git-scm.com/download/win>. The defaults are fine.
2. **GitHub Desktop**: <https://desktop.github.com>. Sign in as `imjacksonkracht`.
3. **Node.js** from <https://nodejs.org>. Match `.nvmrc` (currently 26), which
   the deploy workflow also reads. Check with `node -v` in a new terminal.
4. **VS Code**: <https://code.visualstudio.com>. The "Astro" extension is optional
   but helpful.
5. **Codex** and/or **Claude Code**, if you use them (see section 4).
6. **poppler**, required to generate the inline resume preview and run the full PDF scan in `npm run verify` (see section 7).
   Install it with `scoop install poppler` or `choco install poppler`, then open a new
   terminal and check `pdftotext -v`.

### Clone with GitHub Desktop

1. Open GitHub Desktop and choose **File → Clone repository → GitHub.com**.
2. Pick `imjacksonkracht/jacksonkracht-site`.
3. Choose a local path, for example `C:\Users\<you>\Projects\jacksonkracht-site`.
   Avoid OneDrive-synced folders such as Desktop or Documents if OneDrive is on:
   it fights with `node_modules`.
4. Click **Clone** and choose **Current branch → dev**.

### Install dependencies

In GitHub Desktop, choose **Repository → Open in Command Prompt** (or open the folder
in VS Code and use **Terminal → New Terminal**), then:

```sh
npm ci
```

`npm ci` installs exactly what `package-lock.json` lists. Use it rather than
`npm install`, which can rewrite the lockfile. Only run `npm install <package>` when
you mean to add or upgrade a dependency, and commit the lockfile change with it.

## 2. Run the site locally (both computers)

In Windows PowerShell, use `npm.cmd` in place of `npm` if script execution
is restricted. Choose one local server at a time.

```sh
npm run dev       # live preview at http://localhost:4321, reloads as you edit
npm run editor    # website plus local dashboard at /keystatic
npm run build     # production build into dist/
npm run verify    # static checks on dist/ (run after build)
```

Stop the dev server with `Ctrl+C`. Always run `npm run build` and then
`npm run verify` before you push. That is exactly what the deploy runs.

## 3. Open the project in VS Code

GitHub Desktop: **Repository → Open in Visual Studio Code**. Or, in a terminal in the
project folder, run `code .`.

## 4. Codex and Claude Code

Both work on the cloned folder like any other project:

- **Codex**: open the project folder in the Codex app, or in the Codex extension
  inside VS Code, or run `codex` in a terminal in the project folder.
- **Claude Code**: run `claude` in a terminal in the project folder.

Before an agent session, pull. After it, review the changes in GitHub Desktop before
you commit and push. Remember that a push to `main` goes live.

## 5. Daily sync routine

### Starting work (either computer)

1. Open GitHub Desktop, choose `jacksonkracht-site` and verify **Current branch → dev**.
2. Click **Fetch origin**, then **Pull origin** if it appears.
3. If `package-lock.json` changed in what you pulled, run `npm ci` again.

From a terminal, the same thing is `git pull`.

### Finishing work

1. `npm run build` and `npm run verify`. Fix anything that fails.
2. In GitHub Desktop, review the changed files. Make sure nothing from the "never
   commit" list below is included.
3. Write a short summary and click **Commit to dev**.
4. Click **Push origin** to sync dev. The repository is public. Only include
   material suitable for public viewing.

### Back on the Mac

Same routine. Open the folder (on the Mac:
`~/Desktop/Personal/Career/Portfolio/jacksonkracht-site`) in GitHub Desktop or a
terminal, pull, `npm ci` if the lockfile changed, work, build and verify, commit, push.

## 6. Uncommitted changes, work in progress and conflicts

**You forgot to push on the other computer.** Go back to it and push if you can. If
you can't, carry on, but expect to merge later. Keep the changes small.

**You have uncommitted changes and need to pull.** GitHub Desktop offers to
**stash** them: it sets them aside, pulls, and then lets you **Restore** them. From a
terminal, run `git stash`, `git pull`, `git stash pop`. If you would rather keep the
work, commit it first and then pull.

**Work in progress.** Use dev for routine work. If you use a separate topic
branch, bring reviewed changes back to dev. Keep confidential drafts outside
the public repository. Publishing is a separate step requiring explicit approval.

**A merge conflict.** This happens when both computers changed the same lines.
GitHub Desktop lists the conflicted files.

1. Open each file in VS Code. It shows *Current change* (yours) and *Incoming change*
   (from GitHub) with buttons to accept one, the other or both. Edit until the file is
   right, and remove any leftover `<<<<<<<`, `=======` and `>>>>>>>` lines.
2. Save, then `npm run build` and `npm run verify`.
3. In GitHub Desktop, click **Continue merge** (or commit), then push.

If you're unsure, **Repository → Abort merge** puts things back as they were before
the pull, so nothing is lost. Never force-push to fix a conflict.

**`package-lock.json` conflicts.** Accept the incoming version, run `npm ci`, and if
you had added a package, run `npm install <that package>` again. Then commit.

## 7. What `npm run verify` checks on each computer

The public checks run the same everywhere: routes, links, metadata, headings, alt
text, robots and sitemap, privacy patterns in every built file, and the structure
and metadata of the PDFs. A few checks depend on things that aren't in the
repository. When one can't run, verify lists it under **SKIPPED** at the end instead
of passing silently.

| Check | Needs | On a fresh Windows clone |
| --- | --- | --- |
| PDF page-text privacy scan | poppler (`pdftotext`, `pdfinfo`) | Installed for local builds and preview generation |
| Project-specific privacy patterns | `private/check-patterns.json` | Skipped: the file lives only on the Mac |
| Approved titles and descriptions | `docs/EDITORIAL-REVIEW-FINAL.md` | Skipped: the file lives only on the Mac |

The deploy workflow always installs poppler, and fails if it's missing, so the
PDF text scan always runs before anything goes live. The two private checks run only
on the Mac. If you change PDFs, page titles or descriptions on Windows, run
`npm run verify` on the Mac too before pushing, or soon after.

## 8. Never commit

`.gitignore` already excludes these. Don't override it, and don't move these files
into tracked folders:

- `node_modules/`, `dist/`, `.astro/`: generated. Recreate them with `npm ci` and
  `npm run build`.
- `.env` and `.env.*`, or any API key, token or password.
- `docs/` and `private/`: internal notes, editorial reviews, drafts, source assets and
  the private check patterns. They stay on the Mac and are never synced through this
  public repository. That includes copying them over to the Windows PC by way of
  GitHub.
- Original photos or documents with personal metadata. `src/assets/` holds only
  public-safe copies with metadata stripped.
- Anything confidential: client, candidate or employer material that isn't approved
  for publication.
- Editor and OS files: `.vscode/`, `.idea/`, `.DS_Store`, `Thumbs.db`.

The repository is public. Anything committed, even if deleted later, stays visible
in its history.

## 9. Cross-platform notes

- **Line endings:** `.gitattributes` stores and checks out text files with LF on both
  computers, so Windows won't show every file as changed.
- **File name case:** Windows ignores letter case in file names. The Linux deploy
  doesn't. An import of `./Photo.avif` for a file named `photo.avif` works on Windows
  but fails in GitHub Actions. Match the case exactly.
- **Paths:** use project-relative paths (`src/assets/...`, `/jackson-kracht-resume.pdf`),
  never `C:\...` or `/Users/...`. Verify fails the build if a local path appears in
  the output.
