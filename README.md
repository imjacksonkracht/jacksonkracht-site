# jacksonkracht.com

Personal website of Jackson Kracht. Static site built with Astro and plain CSS, with no client-side JavaScript, analytics, cookies or tracking.

```sh
npm install
npm run dev      # http://localhost:4321
npm run build    # static output in dist/
npm run verify   # checks the build in dist/ (run after build)
```

Working from both a Mac and a Windows PC: see [CROSS-PLATFORM-SETUP.md](CROSS-PLATFORM-SETUP.md).

For the local LexSheet editor, see [CONTENT-EDITING.md](CONTENT-EDITING.md).
Run `npm run editor` to serve both the dashboard and article preview.

## Where things live

- `src/data/site.ts`: contact links, the homepage "Selected work" list, and the launch switch (`indexable`).
- `src/pages/`: one file per page, plus generated `robots.txt` and `sitemap.xml`.
- `src/content/`: case studies (`work/`) and writing (`writing/`) in MDX.
- `src/styles/global.css`: design tokens (color, type scale, spacing) and base styles.
- `src/assets/`: images processed at build time. They are public-safe copies with metadata stripped, never originals.
- `public/`: files served as-is, including the résumé and research paper PDFs.
- `scripts/check.mjs`: static checks on the build: routes, internal links, metadata, headings, alt text, robots and sitemap, and a privacy scan of every built file and PDF.

## Deployment

GitHub Actions (`.github/workflows/deploy.yml`) builds the site, runs `npm run verify`, and publishes `dist/` to GitHub Pages on every push to `main`. `public/CNAME` sets the custom domain.

Search indexing is off until `indexable` in `src/data/site.ts` is set to `true`. That one switch controls both the `noindex` meta tag and `robots.txt`.
