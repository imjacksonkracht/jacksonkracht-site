# Editing jacksonkracht.com locally

**Save** in Keystatic writes to the files on this computer. You can preview changes immediately. GitHub Desktop handles commits and syncing. Only an explicitly approved change to `main` should publish the site.

## Start a session

1. Open the repository in GitHub Desktop and check **Current branch → dev**. Review any existing changes before pulling. With a clean working tree, **Fetch origin** and **Pull origin** if offered.
2. Use the Node version in `.nvmrc`. Install dependencies on a new computer or whenever the lockfile changes. Stop any running site server with Ctrl+C first.
3. Start the editor in a terminal in the repository. It serves both the dashboard and the website. Keep the terminal open.

| Task | Windows PowerShell | macOS |
| --- | --- | --- |
| Install locked dependencies | `npm.cmd ci` | `npm ci` |
| Start the editor and website | `npm.cmd run editor` | `npm run editor` |
| Build the public website | `npm.cmd run build` | `npm run build` |
| Verify the latest build | `npm.cmd run verify` | `npm run verify` |

Open [Keystatic](http://127.0.0.1:4321/keystatic) and the [website](http://127.0.0.1:4321/) in separate tabs. Use the port printed by Astro for both links if it differs. Keep the server on loopback. Anyone who can reach the local editor can change files.

## Choose what to edit

### Projects

Open **Articles → Projects** and select a case study. Edit the title, introduction and article. **Work index summary** appears on `/work/`. Lower **Work index order** numbers appear first. The search description appears in page metadata. Review **When**, role and implementation credits, tools, links and status. Status records the project's maturity. Every project gets a public page, including prototypes. Keep disclosures and permission limits in the prose.

Leave existing **URL slug** values alone. Changing a title keeps its address. For a new article, use a unique slug like `my-project`. Preview at `/work/<slug>/`. Before removing an entry, check homepage selections and other links. Verification protects the original slugs.

### Writing

Open **Articles → Writing**. Edit the index summary, introduction, body, category, course, dates and status. The introduction and search description each fall back to the summary. **Sort date** orders the list newest first. **Display date** is the date readers see for completed pieces.

- **In progress** lists the summary on `/writing/` without generating a detail page, PDF link or sitemap entry. Keep The Independent Ballot here until findings are ready. Everything pushed to this public repository, including unpublished body text, is readable on GitHub.
- **Complete** adds `/writing/<slug>/`. Preview from the Writing index by following the linked title. Check the category, dates, links and body before changing status.
- **Research table** lets you edit a caption, four column headings and rows. Review all values, signs, decimal places, notes and limitations when editing the IMF paper.
- **References and supporting links** appear beside the article. Use the link tool for citations in the text. **Paper PDF** accepts an existing reviewed path such as `/jackson-kracht-imf-central-bank-independence.pdf` or a public HTTPS address. A blank field shows the existing email request option. New local PDFs require privacy review, placement in `public/` and an update to the approved PDF list in `scripts/check.mjs`. Linked external documents are outside the local PDF scan.

### Homepage

Open **Pages → Homepage** to edit the headline, introduction, portrait, alt text, Selected work heading and optional introduction. Use a portrait that crops well at 3:4.

Under **Selected work**, add or open a row, choose Projects or Writing, then select an entry. Drag the handles to reorder. Removing a row removes the selection only. Titles and links follow the source entry. Clear **Short description** to use its index summary. The original three selections have their own shorter descriptions. An in-progress selection links to the Writing index.

### About

Open **Pages → About** to revise the heading and article. Edit Education and Interests separately in the sidebar and choose which contact links appear. **Site contact link** in the article inserts a link maintained in Site Settings. Check the sidebar and article at `/about/`.

### Photography

Open **Pages → Photography**. Edit the two introduction paragraphs and the portfolio note. The full portfolio link below the gallery uses the Photos by Jackson URL from Site Settings. Under **Photographs**, open a caption to change the file, caption or alt text. Add a row for a new image and leave the generated **Photo ID** unchanged. Drag the handles to reorder or remove a row to take a photo out of the gallery. Save and check the file changes in GitHub Desktop.

**Editorial** starts with a full-width image, then a pair and a tall photo beside two stacked images. Put a vertical photo fourth for this layout. **Pairs** uses equal columns. **Single column** stacks the gallery. All layouts read in list order on phones. Check `/photography/` after reordering.

### Site Settings

Open **Website → Site Settings** for the display name, public email, LinkedIn, resume link, Photos by Jackson URL, footer text and default search description. A blank footer uses the display name after the copyright year. The homepage headline is separate. Check the header, footer, About links, photography portfolio and writing contact links after a change. Keep the resume link pointed at a reviewed PDF in `public/`. The development server and production build automatically generate the inline pages and text version from that PDF using Poppler. Open and download links always use the original PDF. After replacing the PDF, restart the local server (or run `npm run prepare:resume`).

## Write and add images

Projects, Writing and About use the same editor. Press Enter for a paragraph. Use the toolbar or type `/` on a new line. The page title supplies H1. Start with H2, then use H3 for subsections. Select text to apply bold, italics, links or inline code. Use numbered and bulleted lists, **Blockquote** or **Quotation** with an optional attribution.

1. Prepare a public-safe JPEG, PNG, WebP or AVIF. Remove location and camera metadata, crop private details, and check permissions **before upload**. Astro optimizes the published output, but Git keeps the uploaded file.
2. On a blank line, type `/` and choose an image layout. Click **Edit → Choose file**, write meaningful alt text for each image and add optional article captions.
3. Choose the placement and click **Done**, then **Save** at the top. Thumbnails show the content. Check the website tab for actual sizes and spacing.

| Layout | Use |
| --- | --- |
| Standard image | Choose Small, Medium, Text width or Wide. Wide uses extra space on large screens. |
| Text-wrapped image | Place before a paragraph. Choose Left or Right and Small or Medium. It stacks above the paragraph on phones. |
| Image pair | Supply two files, independent alt text and optional individual or shared captions. The left image appears first on phones. |

Select the whole block before cutting and pasting it to a new blank line. Moving a block avoids uploading a duplicate. Check file additions and removals under `src/assets/` with the content changes. There is no shared media library. Keep original photos and full-resolution archives outside Git. Use a small set of web exports here and link to Photos by Jackson for the larger portfolio.

## Preview, verify and sync

1. Save and wait for the unsaved indicator to clear. Reload the website tab if needed. Check the page, index, links, headings, captions and homepage references in narrow and wide windows. If you see “Outdated Optimize Dep” after a dependency change, stop the editor, restart it and reload the tab.
2. Stop the editor with Ctrl+C. Run the build, then verify. Check reported skips. Poppler enables PDF text checks. The private patterns and approved-copy comparison require the ignored files on the Mac. Run those before publishing. Check external links separately.
3. In GitHub Desktop, review **Changes** on **dev**. Include the changed content and its images together. Exclude credentials, private drafts, originals, generated files and local review material. **Commit to dev** and **Push origin** when ready to sync. A push to dev is public on GitHub.
4. On the other computer, fetch and pull **dev** before editing. Reinstall dependencies if the lockfile changed. Reopen the dashboard after pulling so a stale browser draft cannot overwrite the incoming article. Avoid editing the same entry on two computers at once.

### If both computers changed the same article

Stop the editors. Save a copy of each version and its images outside the repository before resolving anything. Preserve local work with a reviewed local commit on dev, then fetch and pull. In GitHub Desktop, open conflicted files in a text editor. Compare both versions, combine the intended edits into one article, keep one metadata section and remove conflict markers. Check image paths and photo IDs. For conflicting binary files, keep separate copies and choose the intended image in Keystatic after resolving the file conflict.

Reopen the entry, check the preview, build and verify. Review the resolved files and complete the merge on dev. If uncertain, abort the merge and compare your backups before trying again. Never force-push to resolve a conflict.

## Where changes live

| Area | Source |
| --- | --- |
| Projects and Writing | `src/content/work/<slug>/index.mdx` and `src/content/writing/<slug>/index.mdx` |
| About | `src/content/pages/about.mdx` |
| Homepage, Photography and Site Settings | `src/data/homepage.json`, `photography.json` and `settings.json` |
| Images | `src/assets/work/<slug>/`, `writing/<slug>/`, `about/`, `home/` and `photos/gallery/<photo-id>/` under `src/assets/` |
| Editor fields and reusable blocks | `keystatic.config.tsx` and `editor/article.tsx` |

Astro controls navigation, the Work and Writing index introductions, templates, styles, shared labels, routes, sitemap, indexing and deployment. The editor configuration in `astro.editor.config.mjs` loads React and Keystatic only for the local editor. Regular development and production builds use `astro.config.mjs`. No CMS login, remote storage or API key is required.
