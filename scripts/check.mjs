#!/usr/bin/env node
// Static checks against the production build in dist/. Run `npm run build` first.
// Usage: node scripts/check.mjs
//
// Checks: the exact set of public routes; internal links and assets resolve;
// every page has a title, description, canonical and Open Graph tags; one h1 and
// no skipped heading levels; every <img> has alt text; the robots meta tag,
// robots.txt and sitemap follow the launch switch in src/data/site.ts; no phone
// number, student ID, local path or email address other than the approved UF
// address appears in any built file or PDF. Extra patterns can be kept outside
// the repository in private/check-patterns.json. If the private editorial file
// is present locally, titles and descriptions are compared with it as well.

import { readFileSync, readdirSync, statSync, existsSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { join, relative, extname } from "node:path";

const root = new URL("..", import.meta.url).pathname;
const dist = join(root, "dist");
const failures = [];
const fail = (msg) => failures.push(msg);

const siteSource = readFileSync(join(root, "src/data/site.ts"), "utf8");
const indexable = /export const indexable = true;/.test(siteSource);
const approvedEmail = siteSource.match(/export const email = "([^"]+)"/)?.[1];
if (approvedEmail !== "jkracht@ufl.edu") fail(`site email is ${approvedEmail}, expected jkracht@ufl.edu`);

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
const routeOf = (f) => "/" + relative(dist, f).replace(/index\.html$/, "");

// --- Routes ------------------------------------------------------------------
const expectedRoutes = [
  "/",
  "/about/",
  "/work/",
  "/work/lexsheet/",
  "/work/kracht-law-firm/",
  "/work/ledger/",
  "/work/winter-park-chamber-archive/",
  "/writing/",
  "/writing/imf-central-bank-independence/",
  "/writing/human-achievement-and-ai/",
  "/photography/",
];
const routes = htmlFiles.map(routeOf).sort();
for (const r of expectedRoutes) if (!routes.includes(r)) fail(`missing route ${r}`);
for (const r of routes) if (!expectedRoutes.includes(r)) fail(`unexpected route ${r}`);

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
  const rel = relative(dist, f);
  if (/^docs\/|review\/|private\/|\.mdx?$|EDITORIAL|HANDOFF/i.test(rel)) fail(`private file in build: ${rel}`);
}
const pdfs = files.filter((f) => extname(f) === ".pdf").map((f) => relative(dist, f)).sort();
const allowedPdfs = ["jackson-kracht-imf-central-bank-independence.pdf", "jackson-kracht-resume.pdf"];
if (JSON.stringify(pdfs) !== JSON.stringify(allowedPdfs)) fail(`unexpected PDF set: ${pdfs.join(", ")}`);

// --- Private strings in any built text file or PDF ---------------------------
// The first four entries are generic; private entries are appended after them.
const banned = [
  [/\(?\b\d{3}\)?[\s.-]\d{3}[\s.-]\d{4}\b/, "phone-number pattern"],
  [/\bUF ?ID\b|\bstudent (?:id|number)\b/i, "student ID label"],
  [/\/Users\/|localhost|127\.0\.0\.1/, "local path or host"],
  [/(?<![\d:])9 ?(?:pm\b|p\.m\.)/i, "9 pm email promise"],
];
// Project-specific terms (unapproved names, removed anecdotes) are kept out of
// the public repository: private/check-patterns.json is an array of
// [regex source, flags, label, files to skip?] entries.
const privatePatterns = join(root, "private/check-patterns.json");
if (existsSync(privatePatterns))
    for (const [src, flags, label, skip = []] of JSON.parse(readFileSync(privatePatterns, "utf8")))
    banned.push([new RegExp(src, flags), label, skip]);
else console.log("(private/check-patterns.json not present; project-specific patterns skipped)");
// File names are checked against the same patterns (an unpublished draft's images, for example).
for (const f of files)
  for (const [re, label, skip = []] of banned.slice(4))
    if (!skip.includes(relative(dist, f)) && re.test(relative(dist, f))) fail(`${relative(dist, f)}: file name matches ${label}`);

const emailRe = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g;
const scan = (name, text, visible) => {
  for (const [re, label, skip = []] of banned) {
    if (skip.includes(name)) continue;
    const m = text.match(re);
    if (m) fail(`${name}: ${label}: “${m[0]}”`);
  }
  for (const m of text.matchAll(emailRe))
    if (m[0].toLowerCase() !== approvedEmail && !/@\d+x\./.test(m[0])) fail(`${name}: unapproved email address “${m[0]}”`);
  // Eight-digit runs in visible text could be a UF student ID.
  const id = visible.match(/(?<![\d,.$])\b\d{8}\b(?![\d,])/);
  if (id) fail(`${name}: eight-digit number (possible student ID): “${id[0]}”`);
};
const textExt = new Set([".html", ".txt", ".xml", ".json", ".css", ".js", ".svg", ".webmanifest"]);
for (const f of files.filter((f) => textExt.has(extname(f)))) {
  const text = readFileSync(f, "utf8");
  const visible = extname(f) === ".html" ? text.replace(/<(script|style)[\s\S]*?<\/\1>/g, " ").replace(/<[^>]+>/g, " ") : "";
  scan(relative(dist, f), text, visible);
}
let pdftotext = true;
for (const f of files.filter((f) => extname(f) === ".pdf")) {
  try {
    const text = execFileSync("pdftotext", ["-q", f, "-"], { encoding: "utf8" });
    const info = execFileSync("pdfinfo", [f], { encoding: "utf8" });
    scan(relative(dist, f), text + "\n" + info, text);
    if (/^JavaScript:\s+yes/m.test(info) || /^Form:\s+(?!none)\S/m.test(info)) fail(`${relative(dist, f)}: contains JavaScript or form fields`);
  } catch {
    pdftotext = false;
  }
}
if (!pdftotext) console.log("(pdftotext/pdfinfo not available; PDF contents not scanned)");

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
  console.log("(docs/EDITORIAL-REVIEW-FINAL.md not present; skipped metadata comparison)");
}

// --- Report ------------------------------------------------------------------
console.log(`Checked ${htmlFiles.length} pages and ${files.length} files in dist/.`);
if (failures.length) {
  console.log(`\n${failures.length} problem(s):`);
  for (const f of failures) console.log(`  ✗ ${f}`);
  process.exit(1);
}
console.log("All checks passed.");
