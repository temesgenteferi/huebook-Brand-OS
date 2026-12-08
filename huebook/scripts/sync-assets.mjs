// Copies each brand's assets from content/brands/<slug>/assets
// to public/brands/<slug>/ so they are served next to the guide.
// The content folder stays the single, portable source of truth.
import { cpSync, existsSync, mkdirSync, readdirSync, rmSync } from "node:fs";
import { join } from "node:path";

const root = process.cwd();
const brandsDir = join(root, "content", "brands");
const outDir = join(root, "public", "brands");

rmSync(outDir, { recursive: true, force: true });
mkdirSync(outDir, { recursive: true });

for (const slug of readdirSync(brandsDir)) {
  const assets = join(brandsDir, slug, "assets");
  if (!existsSync(assets)) continue;
  cpSync(assets, join(outDir, slug), { recursive: true });
  console.log(`[huebook] synced assets for ${slug}`);
}
