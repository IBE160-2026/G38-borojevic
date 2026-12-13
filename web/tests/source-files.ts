import { existsSync, readdirSync, statSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const webDir = fileURLToPath(new URL("..", import.meta.url));

/** Folders with app source: app/, components/, lib/ and features/ once it exists. */
export const sourceDirs = ["app", "components", "lib", "features"]
  .map((dir) => path.join(webDir, dir))
  .filter((dir) => existsSync(dir));

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const full = path.join(dir, name);
    if (statSync(full).isDirectory()) return walk(full);
    return /\.(tsx?|css)$/.test(name) ? [full] : [];
  });
}

/** Every .ts, .tsx and .css file under the source folders. */
export function sourceFiles(dirs: string[] = sourceDirs): string[] {
  return dirs.flatMap(walk);
}
