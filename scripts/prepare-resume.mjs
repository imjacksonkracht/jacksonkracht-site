// Build an inline, vector-sharp representation of the configured public PDF.
// The downloaded PDF remains the source of truth. Nothing runs in the browser.
import { execFileSync } from "node:child_process";
import { mkdtempSync, mkdirSync, readFileSync, rmSync, copyFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve, relative, isAbsolute } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const publicDir = join(root, "public");
const previewDir = join(publicDir, "resume-pages");
const manifest = join(root, "src/data/resume-preview.generated.json");
const { resume } = JSON.parse(readFileSync(join(root, "src/data/settings.json"), "utf8"));

function savePreview(pages, text, temp) {
  rmSync(previewDir, { recursive: true, force: true });
  mkdirSync(previewDir, { recursive: true });
  for (const page of pages) copyFileSync(join(temp, page.file), join(previewDir, page.file));
  writeFileSync(manifest, JSON.stringify({ pages, text }, null, 2) + "\n");
}

// External PDFs can still be opened or downloaded, but are never fetched as part
// of a site build. A local, reviewed PDF is needed for an inline preview.
if (!resume.startsWith("/") || resume.startsWith("//")) {
  savePreview([], "", "");
  console.warn("Resume preview: use a PDF in public/ to generate an inline preview.");
} else {
  const pdf = resolve(publicDir, "." + resume);
  const rel = relative(publicDir, pdf);
  if (rel.startsWith("..") || isAbsolute(rel) || !pdf.toLowerCase().endsWith(".pdf"))
    throw new Error("The resume must point to a PDF inside public/.");

  const temp = mkdtempSync(join(tmpdir(), "resume-preview-"));
  try {
    const info = execFileSync("pdfinfo", [pdf], { encoding: "utf8" });
    const count = Number(info.match(/^Pages:\s+(\d+)\s*$/m)?.[1]);
    if (!Number.isInteger(count) || count < 1) throw new Error("Could not determine resume page count.");
    const pages = [];
    for (let i = 1; i <= count; i++) {
      const file = `page-${i}.svg`;
      const path = join(temp, file);
      execFileSync("pdftocairo", ["-f", String(i), "-l", String(i), "-svg", pdf, path]);
      const svg = readFileSync(path, "utf8");
      const dimensions = svg.match(/viewBox="0 0 ([\d.]+) ([\d.]+)"/);
      if (!dimensions) throw new Error(`Could not determine dimensions of resume page ${i}.`);
      pages.push({ file, src: `/resume-pages/${file}`, width: +dimensions[1], height: +dimensions[2] });
    }
    // Reading-order text also gives visitors a selectable alternative to the
    // visual PDF pages, including on narrow screens and with assistive technology.
    const text = execFileSync("pdftotext", ["-layout", pdf, "-"], { encoding: "utf8" })
      .replace(/\f/g, "\n\n")
      .split("\n")
      .map((line) => line.trim().replace(/^•\s+/, "• ").replace(/ {3,}/g, " · "))
      .join("\n")
      .trim();
    savePreview(pages, text, temp);
    console.log(`Generated ${count} inline resume page(s).`);
  } catch (error) {
    if (error.code === "ENOENT") {
      console.error("Resume previews require Poppler (pdfinfo, pdftocairo and pdftotext). Install poppler and retry.");
    }
    throw error;
  } finally {
    rmSync(temp, { recursive: true, force: true });
  }
}
