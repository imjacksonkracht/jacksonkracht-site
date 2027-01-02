# jacksonkracht.com

Personal website of Jackson Kracht. Static site built with Astro and plain CSS, with no client-side JavaScript, analytics, cookies or tracking.

```sh
# Install Poppler (macOS: brew install poppler; Windows: scoop install poppler)
npm ci
npm run dev      # http://localhost:4321
npm run build    # static output in dist/
npm run verify   # checks the build in dist/ (run after build)
```

Working from both a Mac and a Windows PC: see [CROSS-PLATFORM-SETUP.md](CROSS-PLATFORM-SETUP.md).

For local content editing, see [CONTENT-EDITING.md](CONTENT-EDITING.md).
Run `npm run editor` (`npm.cmd run editor` in Windows PowerShell) to serve
the dashboard at `/keystatic` and preview the site. Save locally and sync on
`dev`. Publishing through `main` requires explicit approval.

## Where things live

- `keystatic.config.tsx` and `editor/article.tsx` define the local dashboard and rich-text blocks.
- `src/data/` contains Homepage, Photography and Site Settings JSON. `site.ts` supplies shared links and the indexing switch.
- `src/pages/`: one file per page, plus generated `robots.txt` and `sitemap.xml`.
- `src/content/` holds MDX case studies (`work/`), writing (`writing/`) and About (`pages/`).
- `src/styles/global.css`: design tokens (color, type scale, spacing) and base styles.
- `src/assets/`: images processed at build time. They are public-safe copies with metadata stripped, never originals.
- `public/`: files served as-is, including the resume and research paper PDFs.
- `scripts/check.mjs`: static checks on the build: routes, internal links, metadata, headings, alt text, robots and sitemap, and a privacy scan of every built file and PDF.

## Deployment

GitHub Actions (`.github/workflows/deploy.yml`) builds the site, runs `npm run verify`, and publishes `dist/` to GitHub Pages on every push to `main`. `public/CNAME` sets the custom domain.

The `indexable` switch in `src/data/site.ts` controls both the `noindex` meta tag and `robots.txt`.
