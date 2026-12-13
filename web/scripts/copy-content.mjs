// Copies ../content to .content/ and its images to public/content/ (AR8).
// Runs as predev and prebuild. The dev server does not watch content/:
// restart `npm run dev` after a content change.
import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, statSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const webDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const source = process.env.FELLEKLAR_CONTENT_DIR ?? path.resolve(webDir, "../content");
const target = path.join(webDir, ".content");
const publicTarget = path.join(webDir, "public", "content");
const IMAGE = /\.(svg|png|jpe?g|webp)$/i;

if (!existsSync(source)) {
  console.error(`copy-content: fant ikke ${source}`);
  process.exit(1);
}

rmSync(target, { recursive: true, force: true });
rmSync(publicTarget, { recursive: true, force: true });
cpSync(source, target, { recursive: true });

let images = 0;
function copyImages(dir, rel = "") {
  for (const name of readdirSync(dir)) {
    const full = path.join(dir, name);
    const relPath = path.join(rel, name);
    if (statSync(full).isDirectory()) copyImages(full, relPath);
    else if (IMAGE.test(name)) {
      mkdirSync(path.join(publicTarget, rel), { recursive: true });
      cpSync(full, path.join(publicTarget, relPath));
      images++;
    }
  }
}
copyImages(source);
console.log(`copy-content: content/ -> .content/ (${images} bilder -> public/content/)`);
