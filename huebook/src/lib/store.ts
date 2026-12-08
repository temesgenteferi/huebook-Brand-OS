import "server-only";
import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";
import { cache } from "react";
import { Brand } from "./schema";

/**
 * All content access goes through ContentStore.
 * Stage A uses FileStore (JSON in the repo). Stage B swaps in a
 * Supabase-backed store with the same interface; nothing else changes.
 */
export interface ContentStore {
  listBrands(): Promise<Brand[]>;
  getBrand(slug: string): Promise<Brand | null>;
}

const BRANDS_DIR = join(process.cwd(), "content", "brands");

class FileStore implements ContentStore {
  async listBrands() {
    const slugs = await readdir(BRANDS_DIR);
    const brands = await Promise.all(slugs.map((s) => this.getBrand(s)));
    return brands.filter((b): b is Brand => b !== null);
  }

  async getBrand(slug: string) {
    let raw: string;
    try {
      raw = await readFile(join(BRANDS_DIR, slug, "guide.json"), "utf8");
    } catch {
      return null;
    }
    const parsed = Brand.safeParse(JSON.parse(raw));
    if (!parsed.success) {
      throw new Error(
        `content/brands/${slug}/guide.json is invalid:\n` +
          parsed.error.issues.map((i) => `  - ${i.path.join(".")}: ${i.message}`).join("\n"),
      );
    }
    assertReferences(parsed.data);
    return parsed.data;
  }
}

/** Fail the build early if a block or rule points at a token that doesn't exist. */
function assertReferences(b: Brand) {
  const colors = new Set(b.tokens.colors.map((c) => c.id));
  const faces = new Set(b.tokens.typefaces.map((t) => t.id));
  const logos = new Set(b.tokens.logos.map((l) => l.id));
  const missing: string[] = [];
  const need = (set: Set<string>, ref: string, where: string) => {
    if (!set.has(ref)) missing.push(`${where} -> "${ref}"`);
  };

  const t = b.theme;
  [t.paper, t.ink, t.accent, t.onAccent].forEach((c) => need(colors, c, "theme"));
  [t.headingFont, t.bodyFont].forEach((f) => need(faces, f, "theme"));
  b.tokens.typeStyles.forEach((s) => need(faces, s.typeface, `typeStyle ${s.id}`));
  b.tokens.logos.forEach((l) => need(colors, l.background, `logo ${l.id}`));
  b.rules.colorPairs.forEach((p) => {
    need(colors, p.background, "rules.colorPairs");
    need(colors, p.foreground, "rules.colorPairs");
  });
  for (const ch of b.chapters)
    for (const s of ch.sections)
      for (const bl of s.blocks) {
        const where = `${ch.slug}#${s.id} (${bl.type})`;
        if (bl.type === "palette") bl.colorIds?.forEach((c) => need(colors, c, where));
        if (bl.type === "logos") bl.logoIds?.forEach((l) => need(logos, l, where));
        if (bl.type === "typeSpecimen") need(faces, bl.typefaceId, where);
      }

  if (missing.length) throw new Error(`Brand "${b.slug}" has broken references:\n  ${missing.join("\n  ")}`);
}

const store: ContentStore = new FileStore();

export const listBrands = cache(() => store.listBrands());
export const getBrand = cache((slug: string) => store.getBrand(slug));
