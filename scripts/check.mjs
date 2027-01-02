#!/usr/bin/env node
// Static checks against the production build in dist/. Run `npm run build` first.
// Usage: node scripts/check.mjs
//
// Checks: the exact set of public routes; internal links and assets resolve;
// every page has a title, description, canonical and Open Graph tags; one h1 and
// no skipped heading levels; every <img> has alt text; the robots meta tag,
// robots.txt and sitemap follow the launch switch in src/data/site.ts; no phone
// number, student ID, local path or unapproved email address appears in any
// built file or PDF. Extra patterns can be kept outside
// the repository in private/check-patterns.json. If the private editorial file
// is present locally, titles and descriptions are compared with it as well.
//
// Runs on macOS, Windows and Linux. PDF structure and metadata are checked with
// Node alone; PDF page text needs poppler (pdftotext/pdfinfo). Any check that
// cannot run is listed as SKIPPED at the end; under CI (CI=true) a missing
// poppler is a failure, so the deploy workflow always runs the full scan.

import { readFileSync, readdirSync, statSync, existsSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { inflateSync, constants as zlib } from "node:zlib";
import { join, relative, extname, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { parse as parseYaml } from "yaml";

const root = fileURLToPath(new URL("..", import.meta.url));
const dist = join(root, "dist");
const failures = [];
const fail = (msg) => failures.push(msg);
const skipped = [];
const skip = (msg) => skipped.push(msg);

const siteSource = readFileSync(join(root, "src/data/site.ts"), "utf8");
const indexable = /export const indexable = true;/.test(siteSource);
const settings = JSON.parse(readFileSync(join(root, "src/data/settings.json"), "utf8"));
const approvedEmail = settings.email.trim().toLowerCase();
if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(approvedEmail)) fail("Invalid site contact address");

if (!existsSync(dist)) {
  console.error("dist/ not found. Run `npm run build` first.");
  process.exit(1);
}

const walk = (dir) =>
  readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
const files = walk(dist);
const htmlFiles = files.filter((f) => f.endsWith(".html"));
// Path of a built file relative to dist/, always with forward slashes (Windows uses \).
const rel = (f) => relative(dist, f).split(sep).join("/");
const routeOf = (f) => "/" + rel(f).replace(/index\.html$/, "");

// --- Routes ------------------------------------------------------------------
// Protect established slugs independently of the build. A writing entry in
// progress belongs on the index only, even if its MDX contains draft text.
const expectedRoutes = ["/", "/about/", "/work/", "/writing/", "/photography/", "/resume/"];
const established = {
  work: ["lexsheet", "kracht-law-firm", "personal-os", "chamber-archive"],
  writing: ["imf-central-bank-independence", "human-achievement-and-ai", "independent-ballot"],
};
for (const [section, required] of Object.entries(established)) {
  const dir = join(root, "src/content", section);
  const slugs = readdirSync(dir).filter((slug) => existsSync(join(dir, slug, "index.mdx")));
  for (const slug of required) if (!slugs.includes(slug)) fail(`missing original entry: ${section}/${slug}`);
  for (const slug of slugs) {
    if (section === "writing") {
      const mdx = readFileSync(join(dir, slug, "index.mdx"), "utf8");
      const header = /^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/.exec(mdx);
      const status = header && parseYaml(header[1]).status;
      if (status === "in-progress") continue;
      if (status !== "complete") fail(`missing publication status: ${slug}`);
    }
    expectedRoutes.push(`/${section}/${slug}/`);
  }
}
// GitHub Pages serves Astro's static redirects outside the canonical sitemap.
const redirects = new Map([
  ["/work/ledger/", "/work/personal-os/"],
  ["/work/winter-park-chamber-archive/", "/work/chamber-archive/"],
]);
const routes = htmlFiles.map(routeOf).sort();
for (const route of redirects.keys()) if (!routes.includes(route)) fail(`missing redirect ${route}`);
for (const r of expectedRoutes) if (!routes.includes(r)) fail(`missing route ${r}`);
for (const r of routes) if (!expectedRoutes.includes(r) && !redirects.has(r)) fail(`unexpected route ${r}`);

// --- Per-page checks -----------------------------------------------------------
const attr = (tag, name) => tag.match(new RegExp(`\\s${name}="([^"]*)"`))?.[1];
const decode = (s) =>
  s
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">");
const pageMeta = {};

for (const f of htmlFiles) {
  const route = routeOf(f);
  const html = readFileSync(f, "utf8");
  if (/<script\b|<astro-island\b|(?:href|src)="\/(?:api\/)?keystatic\b/i.test(html))
    fail(`${route}: unexpected script, island or editor link`);
  const target = redirects.get(route);
  if (target) {
    if (!routes.includes(target) || !html.includes(`http-equiv="refresh" content="0;url=${target}"`) ||
        !html.includes(`rel="canonical" href="https://jacksonkracht.com${target}"`) ||
        !html.includes('name="robots" content="noindex"') || !html.includes(`<a href="${target}">`))
      fail(`${route}: invalid redirect to ${target}`);
    continue;
  }
  const title = decode(html.match(/<title>([^<]*)<\/title>/)?.[1] ?? "");
  const desc = decode(html.match(/<meta name="description" content="([^"]*)"/)?.[1] ?? "");
  pageMeta[route] = { title, desc };
  if (!title) fail(`${route}: no <title>`);
  if (!desc) fail(`${route}: no meta description`);
  const canonical = html.match(/<link rel="canonical" href="([^"]*)"/)?.[1];
  if (canonical !== `https://jacksonkracht.com${route}`) fail(`${route}: canonical is ${canonical}`);
  for (const p of ["og:title", "og:description", "og:url", "og:type"])
    if (!html.includes(`property="${p}"`)) fail(`${route}: missing ${p}`);
  if (decode(html.match(/property="og:title" content="([^"]*)"/)?.[1] ?? "") !== title)
    fail(`${route}: og:title differs from <title>`);
  if (decode(html.match(/property="og:description" content="([^"]*)"/)?.[1] ?? "") !== desc)
    fail(`${route}: og:description differs from description`);
  const noindex = html.includes('<meta name="robots" content="noindex, nofollow"');
  if (!indexable && !noindex) fail(`${route}: noindex meta tag missing while the launch switch is off`);
  if (indexable && noindex) fail(`${route}: noindex meta tag present although the launch switch is on`);
  if (!html.includes('href="#main"') || !html.includes('id="main"')) fail(`${route}: skip link or target missing`);
  if (!/<html lang="en"/.test(html)) fail(`${route}: missing lang`);

  if (/résumé/i.test(html)) fail(`${route}: use the unaccented spelling of resume`);
  if (route === "/resume/") {
    if (/<(?:iframe|embed|object)\b/i.test(html)) fail("resume: browser PDF viewer must not be embedded");
    if (!/<a\b[^>]*href="\/resume\/"[^>]*aria-current="page"/i.test(html))
      fail("resume: active navigation link missing");
    if (settings.resume.startsWith("/") && !settings.resume.startsWith("//")) {
      if (!/<img\b[^>]*src="\/resume-pages\/page-1\.svg"/.test(html))
        fail("resume: inline document preview missing");
      if (!html.includes("Text version")) fail("resume: accessible text version missing");
    }
  }

  const h1s = html.match(/<h1[\s>]/g) ?? [];
  if (h1s.length !== 1) fail(`${route}: ${h1s.length} h1 elements`);
  const levels = [...html.matchAll(/<h([1-6])[\s>]/g)].map((m) => +m[1]);
  levels.forEach((l, i) => {
    if (i > 0 && l > levels[i - 1] + 1) fail(`${route}: heading jumps from h${levels[i - 1]} to h${l}`);
  });

  for (const [img] of html.matchAll(/<img\b[^>]*>/g)) {
    const alt = attr(img, "alt");
    if (alt === undefined || alt.trim() === "") fail(`${route}: <img> without alt text: ${img.slice(0, 80)}`);
  }

  // Internal links and assets.
  for (const m of html.matchAll(/\s(?:href|src)="([^"]+)"/g)) {
    const url = m[1];
    if (/^(https?:|mailto:|#|data:)/.test(url)) continue;
    const path = decodeURIComponent(url.split("#")[0].split("?")[0]);
    const target = join(dist, path);
    const ok =
      (existsSync(target) && statSync(target).isFile()) || existsSync(join(target, "index.html"));
    if (!ok) fail(`${route}: broken internal link ${url}`);
  }
  for (const m of html.matchAll(/\ssrcset="([^"]+)"/g))
    for (const part of m[1].split(",")) {
      const u = part.trim().split(/\s+/)[0];
      if (u.startsWith("/") && !existsSync(join(dist, decodeURIComponent(u)))) fail(`${route}: missing srcset file ${u}`);
    }
}

// --- Robots ------------------------------------------------------------------
const robots = existsSync(join(dist, "robots.txt")) ? readFileSync(join(dist, "robots.txt"), "utf8") : "";
const disallowAll = /Disallow:\s*\/\s*$/m.test(robots);
if (!indexable && !disallowAll) fail("robots.txt must disallow all crawlers while the launch switch is off");
if (indexable && (disallowAll || !/Sitemap: https:\/\/jacksonkracht\.com\/sitemap\.xml/.test(robots)))
  fail("robots.txt must allow crawling and name the sitemap when the launch switch is on");
const sitemap = existsSync(join(dist, "sitemap.xml")) ? readFileSync(join(dist, "sitemap.xml"), "utf8") : "";
const sitemapRoutes = [...sitemap.matchAll(/<loc>https:\/\/jacksonkracht\.com([^<]*)<\/loc>/g)].map((m) => m[1]).sort();
if (JSON.stringify(sitemapRoutes) !== JSON.stringify([...expectedRoutes].sort()))
  fail(`sitemap.xml routes differ from the public routes: ${sitemapRoutes.join(", ")}`);

// --- Files that must not ship ------------------------------------------------
for (const f of files) {
  const name = rel(f);
  if (/^(?:api\/)?keystatic(?:[./]|$)/i.test(name)) fail(`editor route in build: ${name}`);
  if (/^docs\/|review\/|private\/|\.mdx?$|EDITORIAL|HANDOFF/i.test(name)) fail(`private file in build: ${name}`);
}
const pdfs = files.filter((f) => extname(f) === ".pdf").map(rel).sort();
const allowedPdfs = ["jackson-kracht-imf-central-bank-independence.pdf", "jackson-kracht-resume.pdf"];
if (JSON.stringify(pdfs) !== JSON.stringify(allowedPdfs)) fail(`unexpected PDF set: ${pdfs.join(", ")}`);

// --- Private strings in any built text file or PDF ---------------------------
// The first four entries are generic; private entries are appended after them.
const banned = [
  [/\(?\b\d{3}\)?[\s.-]\d{3}[\s.-]\d{4}\b/, "phone-number pattern"],
  [/\bUF ?ID\b|\bstudent (?:id|number)\b/i, "student ID label"],
  [/\/Users\/|\b[A-Za-z]:[\\/]Users[\\/]|localhost|127\.0\.0\.1/, "local path or host"],
  [/(?<![\d:])9 ?(?:pm\b|p\.m\.)/i, "9 pm email promise"],
];
// Project-specific terms (unapproved names, removed anecdotes) are kept out of
// the public repository: private/check-patterns.json is an array of
// [regex source, flags, label, files to skip?] entries.
const privatePatterns = join(root, "private/check-patterns.json");
if (existsSync(privatePatterns))
    for (const [src, flags, label, skip = []] of JSON.parse(readFileSync(privatePatterns, "utf8")))
    banned.push([new RegExp(src, flags), label, skip]);
else skip("project-specific patterns: private/check-patterns.json is not on this computer (it is git-ignored; see CROSS-PLATFORM-SETUP.md)");
// File names are checked against the same patterns (an unpublished draft's images, for example).
for (const f of files)
  for (const [re, label, skip = []] of banned.slice(4))
    if (!skip.includes(rel(f)) && re.test(rel(f))) fail(`${rel(f)}: file name matches ${label}`);

const emailRe = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g;
const scan = (name, text, visible) => {
  for (const [re, label, skip = []] of banned) {
    if (skip.includes(name)) continue;
    const m = text.match(re);
    if (m) fail(`${name}: ${label}: “${m[0]}”`);
  }
  for (const m of text.matchAll(emailRe)) {
    const address = m[0].toLowerCase();
    if (name === "work/lexsheet/index.html" && address === "jackson@lexsheet.app") continue;
    if (name === "jackson-kracht-resume.pdf" && address === "jkracht@ufl.edu") continue;
    if (address !== approvedEmail && !/@\d+x\./.test(address)) fail(`${name}: unapproved email address “${m[0]}”`);
  }
  // Eight-digit runs in visible text could be a UF student ID.
  const id = visible.match(/(?<![\d,.$])\b\d{8}\b(?![\d,])/);
  if (id) fail(`${name}: eight-digit number (possible student ID): “${id[0]}”`);
};
const textExt = new Set([".html", ".txt", ".xml", ".json", ".css", ".js", ".svg", ".webmanifest"]);
for (const f of files.filter((f) => textExt.has(extname(f)))) {
  const text = readFileSync(f, "utf8");
  const visible = extname(f) === ".html" ? text.replace(/<(script|style)[\s\S]*?<\/\1>/g, " ").replace(/<[^>]+>/g, " ") : "";
  scan(rel(f), text, visible);
}

// PDFs, part 1 (Node only, every platform): active content and metadata.
// Inflates compressed object streams, then looks for JavaScript, forms, launch
// actions and embedded files, and scans document metadata, XMP and bookmark
// strings with the same patterns as above. Page text is not readable this way
// (fonts are subset-encoded), so part 2 below still needs poppler.
const pdfStructure = (buf) => {
  const raw = buf.toString("latin1");
  const dicts = [raw.replace(/(?<!end)stream\r?\n[\s\S]*?endstream/g, "stream endstream")];
  const re = /(?<!end)stream\r?\n/g;
  for (let m; (m = re.exec(raw)); ) {
    const start = m.index + m[0].length;
    const end = raw.indexOf("endstream", start);
    if (end < 0) break;
    re.lastIndex = end;
    const head = raw.slice(raw.lastIndexOf("obj", m.index), m.index);
    const isMeta = /\/Type\s*\/Metadata/.test(head);
    if (!/\/Type\s*\/ObjStm/.test(head) && !isMeta) continue; // page content: glyph codes, not text
    let body = raw.slice(start, end);
    if (/\/FlateDecode/.test(head))
      try {
        body = inflateSync(buf.subarray(start, end), { finishFlush: zlib.Z_SYNC_FLUSH }).toString("latin1");
      } catch {
        fail("PDF object stream could not be decompressed for the structure check");
        continue;
      }
    dicts.push(isMeta ? Buffer.from(body, "latin1").toString("utf8") : body);
  }
  const all = dicts.join("\n");
  const strings = [...all.matchAll(/\((?:\\.|[^\\)])*\)/g)].map((m) => m[0].slice(1, -1));
  const xmp = dicts.filter((d) => d.includes("<x:xmpmeta")).map((d) => d.replace(/<[^>]+>/g, " "));
  return { all, text: [...strings, ...xmp].join("\n") };
};
for (const f of files.filter((f) => extname(f) === ".pdf")) {
  const { all, text } = pdfStructure(readFileSync(f));
  if (/\/(JavaScript|JS|AcroForm|Launch|XFA)\b/.test(all)) fail(`${rel(f)}: contains JavaScript, forms or launch actions`);
  // Word attaches MathML copies of equations as embedded files; anything else fails.
  for (const [m] of all.matchAll(/\/Type\s*\/EmbeddedFile\b[^>]*/g))
    if (!/\/Subtype\s*\/application#2Fmathml\+xml\b/.test(m)) fail(`${rel(f)}: embedded file that is not Word MathML: ${m.slice(0, 80)}`);
  scan(`${rel(f)} (metadata)`, text, "");
}

// PDFs, part 2 (poppler): page text and pdfinfo.
const pdfFailures = [];
let popplerMissing = false;
for (const f of files.filter((f) => extname(f) === ".pdf")) {
  try {
    const text = execFileSync("pdftotext", ["-q", f, "-"], { encoding: "utf8" });
    const info = execFileSync("pdfinfo", [f], { encoding: "utf8" });
    scan(rel(f), text + "\n" + info, text);
    if (/^JavaScript:\s+yes/m.test(info) || /^Form:\s+(?!none)\S/m.test(info)) fail(`${rel(f)}: contains JavaScript or form fields`);
  } catch (e) {
    if (e.code === "ENOENT") popplerMissing = true;
    else pdfFailures.push(`${rel(f)}: pdftotext/pdfinfo failed (${e.message.split("\n")[0]})`);
  }
}
pdfFailures.forEach(fail);
if (popplerMissing) {
  const msg = "PDF page-text scan: pdftotext/pdfinfo (poppler) not installed; PDF structure and metadata were still checked";
  if (process.env.CI) fail(msg);
  else skip(msg);
}

// --- Compare titles and descriptions with the private editorial file ---------
const editorial = join(root, "docs/EDITORIAL-REVIEW-FINAL.md");
if (existsSync(editorial)) {
  const doc = readFileSync(editorial, "utf8").split("## Private draft")[0];
  for (const section of doc.split(/\n## /).slice(1)) {
    const url = section.match(/URL: `([^`]+)`/)?.[1];
    if (!url) continue;
    const t = section.match(/\*\*Browser tab title:\*\* (.+)/)?.[1].trim();
    const d = section.match(/\*\*Search and sharing description:\*\* (.+)/)?.[1].trim();
    const got = pageMeta[url];
    if (!got) {
      fail(`editorial route ${url} not built`);
      continue;
    }
    if (t && got.title !== t) fail(`${url}: title “${got.title}” ≠ approved “${t}”`);
    if (d && got.desc !== d) fail(`${url}: description differs from approved copy\n    built:    ${got.desc}\n    approved: ${d}`);
  }
} else {
  skip("approved-copy comparison: docs/EDITORIAL-REVIEW-FINAL.md is not on this computer (it is git-ignored)");
}

// --- Report ------------------------------------------------------------------
console.log(`Checked ${htmlFiles.length} pages and ${files.length} files in dist/.`);
if (skipped.length) {
  console.log(`\nSKIPPED ${skipped.length} check(s) on this computer:`);
  for (const s of skipped) console.log(`  - ${s}`);
}
if (failures.length) {
  console.log(`\n${failures.length} problem(s):`);
  for (const f of failures) console.log(`  ✗ ${f}`);
  process.exit(1);
}
console.log("All checks passed.");
