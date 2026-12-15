# Editing LexSheet locally

Keystatic edits the files in your checkout. **Save** writes to disk. It never commits, pushes, or publishes. Only LexSheet is enabled. Leave the other projects in their existing files.

## Start a session

1. Open this repository in GitHub Desktop. Confirm the branch is **dev** and review any local changes. Fetch and pull before editing when the working tree is clean.
2. Use the Node version in `.nvmrc`. On a new computer or after pulling a changed `package-lock.json`, run `npm.cmd ci` in Windows PowerShell or `npm ci` on macOS.
3. Stop an existing `npm run dev` session with Ctrl+C in its terminal. The editor command also serves the website. Keep the terminal open.

| Task | Windows PowerShell | macOS |
| --- | --- | --- |
| Start the editor and website | `npm.cmd run editor` | `npm run editor` |
| Build the public website | `npm.cmd run build` | `npm run build` |
| Verify the build | `npm.cmd run verify` | `npm run verify` |

Open two tabs using the address printed in the terminal. The usual links are
[Keystatic](http://127.0.0.1:4321/keystatic) and the [LexSheet preview](http://127.0.0.1:4321/work/lexsheet/).
If Astro picks a different port, use that port in both tabs. Keep the server on loopback. Anyone who can access this local editor can change files.

## Edit the article

- Choose **Projects → LexSheet**. Open the existing entry, which may display as `lexsheet`. Leave **Project URL** set to `lexsheet`. The dashboard includes generic create and delete actions. Avoid those during this single-project trial.
- Edit **Title** and **Introduction** in the sidebar. **Work index summary** appears on Work and **Search description** is page metadata. The homepage uses its own short selection in `src/data/site.ts`.
- Click in the article to write. Press Enter for a new paragraph. Use the toolbar or type `/` at the start of a paragraph to choose **Heading 2** for sections and **Heading 3** for subsections. The title supplies the only H1.
- Select text for bold, italics, links, or inline code. Use the list controls for numbered or bulleted lists. Choose **Blockquote** for a simple quote or **Quotation** and then **Edit** for a quote with an optional attribution.
- To move text, select it, cut it and paste at the new position. For a custom block, click its outer area to select the whole block before cutting. Paste on a blank line in the same editor. Check the result before saving. Use Ctrl on Windows or Command on Mac for the usual X, V and Z shortcuts.

## Insert images

Use only public-safe exports. Remove metadata and check the pixels for names, account details, private records or other sensitive material **before upload**. The original upload goes into Git. Optimizing the published image does not sanitize the original.

1. Start a blank paragraph where you want the image. Type `/` and select a layout.
2. Click **Edit** on the new block, then **Choose file**. Use a descriptively named PNG, JPEG, WebP or AVIF. Choose an existing local file or export one from your photo editor. There is no shared media library.
3. Write meaningful alt text for each image. Explain the important information someone would miss without the image. Captions are optional.
4. Choose the layout settings and click **Done**. Click **Save** at the top of the entry to write the changes.

| Layout | How it works |
| --- | --- |
| Standard image | **Text width** matches the reading column. Choose **Small** or **Medium** for a smaller image. **Wide** uses some open space toward the sidebar on larger screens. |
| Text-wrapped image | Place immediately before a paragraph. Choose **Left** or **Right** and **Small** or **Medium**. On phones the image sits above the paragraph. Headings and subsequent image blocks clear the float. |
| Image pair | Choose two files and supply separate alt text. Add individual captions, a shared caption, or both. The first image appears on the left on desktop and first on mobile. |

The editor shows thumbnails. Use the article tab to judge actual placement and spacing. Files are saved under `src/assets/work/lexsheet/` with a short unique suffix on new uploads. Uploading the same file twice can create two copies. Move an existing block to reposition it. Review image additions and removals in GitHub Desktop.

## Preview and share work between computers

1. Click **Save** and wait for the unsaved indicator to clear. The preview usually refreshes automatically. Reload it if needed. Check narrow and wide windows, headings, captions, links and the Work summary.
2. Stop the editor with Ctrl+C. Run the build and then verification from the table above. Check any reported skips. Poppler enables PDF text checks. The private pattern and approved-copy checks require the ignored files on the Mac.
3. In GitHub Desktop, review `src/content/work/lexsheet/index.mdx` and any changed images together. Check the branch again. Commit only intended files to **dev** and push **dev** when ready to sync.
4. On the other computer, fetch and pull **dev** before editing. Avoid simultaneous edits. Rerun the dependency install if the lockfile changed. Local drafts in the browser do not travel with Git.

Publishing is a separate, explicitly approved step. Pushing to `main` deploys the site.

## How the trial is isolated

`astro.editor.config.mjs` adds React and Keystatic to the regular Astro configuration only for the editor command. The normal dev and production commands use `astro.config.mjs` with no dashboard or API. No account, token, database or hosted editor is needed.

Keystatic's [Astro integration](https://keystatic.com/docs/installation-astro) uses [local storage](https://keystatic.com/docs/local-mode). Its [MDX editor](https://keystatic.com/docs/fields/mdx) expects named [content components](https://keystatic.com/docs/content-components) without imports in the article. Astro supplies those components in the Work template. The collection matches folder-based articles only. The URL guard in `keystatic.config.tsx` limits this trial to LexSheet. A future migration must explicitly allow each additional slug and update the route checks if adding new public URLs.
