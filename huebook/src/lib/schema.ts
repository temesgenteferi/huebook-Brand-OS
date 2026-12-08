import { z } from "zod";

/**
 * Huebook content model.
 *
 * A guide is one JSON document: brand tokens (the single source of truth),
 * structured rules, and chapters -> sections -> blocks. Blocks reference
 * tokens by id, so changing a token updates every place it appears.
 */

export const ROLES = ["designer", "writer", "developer"] as const;
export const Role = z.enum(ROLES);
export type Role = z.infer<typeof Role>;

const id = z.string().regex(/^[a-z0-9-]+$/, "use lowercase letters, numbers and dashes");
const hex = z.string().regex(/^#[0-9A-Fa-f]{6}$/, "use a 6-digit hex like #2F5D46");
const roles = z.array(Role).optional();

// ---------- Tokens ----------

export const Color = z.object({
  id,
  name: z.string(),
  hex,
  role: z.enum(["primary", "accent", "ink", "paper", "support"]).optional(),
  /** The brand's own print values. When missing, CMYK is estimated. */
  cmyk: z.tuple([z.number(), z.number(), z.number(), z.number()]).optional(),
  usage: z.string().optional(),
});

export const Typeface = z.object({
  id,
  name: z.string(),
  source: z.object({
    type: z.literal("google"),
    family: z.string(),
    weights: z.array(z.number()).min(1),
    italic: z.boolean().optional(),
  }),
  fallback: z.string(),
  usage: z.string(),
});

export const TypeStyle = z.object({
  id,
  name: z.string(),
  typeface: id,
  size: z.number(),
  lineHeight: z.number(),
  /** Letter spacing in percent of the font size, e.g. -2 = -0.02em. */
  tracking: z.number(),
  weight: z.number(),
  sample: z.string().optional(),
});

export const Logo = z.object({
  id,
  name: z.string(),
  /** Path relative to the brand's assets folder. */
  file: z.string(),
  /** Background color id to preview the logo on. */
  background: id,
  usage: z.string(),
});

// ---------- Rules (structured, machine-readable) ----------

export const Rules = z.object({
  colorPairs: z.array(z.object({ background: id, foreground: id, usage: z.string().optional() })),
  logo: z.object({
    minWidthPx: z.number(),
    clearspace: z.string(),
    never: z.array(z.string()),
  }),
  voice: z.object({
    avoid: z.array(z.object({ word: z.string(), instead: z.string().optional() })),
    prefer: z.array(z.string()),
  }),
});

// ---------- Blocks ----------

const base = { roles };

export const Block = z.discriminatedUnion("type", [
  z.object({ ...base, type: z.literal("text"), body: z.string() }),
  z.object({
    ...base,
    type: z.literal("principles"),
    items: z.array(z.object({ title: z.string(), body: z.string() })),
  }),
  z.object({ ...base, type: z.literal("logos"), logoIds: z.array(id).optional() }),
  z.object({ ...base, type: z.literal("logoRules") }),
  z.object({ ...base, type: z.literal("palette"), colorIds: z.array(id).optional() }),
  z.object({ ...base, type: z.literal("colorPairs") }),
  z.object({ ...base, type: z.literal("typeSpecimen"), typefaceId: id, sample: z.string().optional() }),
  z.object({ ...base, type: z.literal("typeScale") }),
  z.object({
    ...base,
    type: z.literal("voice"),
    traits: z.array(
      z.object({ name: z.string(), body: z.string(), is: z.array(z.string()), isNot: z.array(z.string()) }),
    ),
  }),
  z.object({ ...base, type: z.literal("wordList") }),
  z.object({
    ...base,
    type: z.literal("doDont"),
    items: z.array(z.object({ topic: z.string(), do: z.string(), dont: z.string() })),
  }),
  z.object({ ...base, type: z.literal("tokens") }),
  z.object({ ...base, type: z.literal("downloads") }),
]);

export const Section = z.object({
  id,
  title: z.string(),
  intro: z.string().optional(),
  roles,
  blocks: z.array(Block),
});

export const Chapter = z.object({
  slug: id,
  title: z.string(),
  summary: z.string(),
  sections: z.array(Section).min(1),
});

export const Brand = z.object({
  slug: id,
  name: z.string(),
  tagline: z.string(),
  description: z.string(),
  updated: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  contact: z.string().optional(),
  theme: z.object({
    layout: z.literal("editorial"),
    paper: id,
    ink: id,
    accent: id,
    onAccent: id,
    headingFont: id,
    bodyFont: id,
    symbol: z.string(),
  }),
  tokens: z.object({
    colors: z.array(Color).min(1),
    typefaces: z.array(Typeface).min(1),
    typeStyles: z.array(TypeStyle),
    logos: z.array(Logo),
  }),
  rules: Rules,
  chapters: z.array(Chapter).min(1),
});

export type Color = z.infer<typeof Color>;
export type Typeface = z.infer<typeof Typeface>;
export type TypeStyle = z.infer<typeof TypeStyle>;
export type Logo = z.infer<typeof Logo>;
export type Rules = z.infer<typeof Rules>;
export type Block = z.infer<typeof Block>;
export type BlockType = Block["type"];
export type Section = z.infer<typeof Section>;
export type Chapter = z.infer<typeof Chapter>;
export type Brand = z.infer<typeof Brand>;
