import type { Brand, Chapter, Role, Section } from "./schema";

export const color = (b: Brand, id: string) => {
  const c = b.tokens.colors.find((c) => c.id === id);
  if (!c) throw new Error(`Unknown color "${id}"`);
  return c;
};

export const typeface = (b: Brand, id: string) => {
  const t = b.tokens.typefaces.find((t) => t.id === id);
  if (!t) throw new Error(`Unknown typeface "${id}"`);
  return t;
};

export const fontStack = (b: Brand, id: string) => {
  const t = typeface(b, id);
  return `"${t.source.family}", ${t.fallback}`;
};

export const assetUrl = (b: Brand, file: string) => `/brands/${b.slug}/${file}`;

/**
 * Role visibility. `undefined` means "everyone".
 * A section is shown for the union of its blocks' roles, unless it sets its own.
 * A chapter is shown for the union of its sections' roles.
 */
export function sectionRoles(s: Section): Role[] | undefined {
  if (s.roles) return s.roles;
  if (s.blocks.length === 0 || s.blocks.some((b) => !b.roles)) return undefined;
  return [...new Set(s.blocks.flatMap((b) => b.roles!))];
}

export function chapterRoles(c: Chapter): Role[] | undefined {
  const all = c.sections.map(sectionRoles);
  if (all.some((r) => !r)) return undefined;
  return [...new Set(all.flatMap((r) => r!))];
}

/** Value for the `data-roles` attribute used by the role filter CSS. */
export const rolesAttr = (r: Role[] | undefined) => (r ? r.join(" ") : undefined);

export function neighbours(b: Brand, slug: string) {
  const i = b.chapters.findIndex((c) => c.slug === slug);
  return { prev: b.chapters[i - 1], next: b.chapters[i + 1], index: i };
}

export function googleFontsHref(b: Brand) {
  const families = b.tokens.typefaces.map((t) => {
    const fam = t.source.family.replace(/ /g, "+");
    const w = [...t.source.weights].sort((a, z) => a - z);
    if (t.source.italic) {
      const pairs = [...w.map((x) => `0,${x}`), ...w.map((x) => `1,${x}`)];
      return `family=${fam}:ital,wght@${pairs.join(";")}`;
    }
    return `family=${fam}:wght@${w.join(";")}`;
  });
  return `https://fonts.googleapis.com/css2?${families.join("&")}&display=swap`;
}

export const formatDate = (iso: string) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  });
