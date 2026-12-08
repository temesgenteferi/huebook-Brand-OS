# Huebook

Brand guidelines as code. Each guide is a folder of plain files, published as a fast static site, and it wears its own brand.

See `../PLAN.md` for the product plan.

## Run it

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # static site in out/
npm run start    # serve out/ locally
```

## Where things live

```
content/brands/<slug>/
  guide.json      # the whole guide: tokens, rules, chapters -> sections -> blocks
  assets/         # logos and other files (copied to public/brands/<slug>/ on dev/build)
src/lib/schema.ts   # the content model (zod). The build fails on invalid content or broken token references
src/lib/store.ts    # ContentStore interface. FileStore now, Supabase later
src/lib/exports.ts  # brand.md, tokens.css, tokens.json, Tailwind theme, all generated
src/blocks/         # one view per block type; registry.tsx maps type -> view
src/app/[brand]/    # the public guide (themed from the brand's own tokens)
```

## Adding a brand

Copy `content/brands/bramble`, rename the folder, and edit `guide.json`. Restart `npm run dev`.

## Role views

Tag a section or block with `"roles": ["designer" | "writer" | "developer"]`. Readers pick a view at the top of the guide (or use a link like `/bramble?role=writer`). Untagged content is for everyone.

## Deploying (free)

Cloudflare Pages: build command `npm run build`, output directory `out`.
