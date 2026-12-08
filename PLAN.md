# Huebook — Build Plan

Reference: Joisti's Sovera sample guide (https://joisti.com/sovera/introduction).
Goal: our own tool with two sides: a **viewer** (the public guide people read) and a **manager** (where we build and update guides).

---

## 1. What the reference does (teardown)

### Viewer shell
- **Routes:** `/{brand}/{chapter}`, with each section as an anchor (`#who-we-are`). It's a Next.js App Router app.
- **Sidebar:** brand mark and name, Search, the chapter list (the active chapter expands to show its sections, with scrollspy highlighting), "Updated {date}" at the bottom, and a collapse toggle.
- **Chapter cover:** a full-bleed hero image or gradient at the top of each chapter, with the logo and the updated date.
- **Section layout:** the title on the left, a short paragraph on the right, then a full-width visual block below. Blocks fade in on scroll.
- **Search (⌘K):** results are grouped by type ("Colors" shows a swatch and its hex; "In the guide" shows the section plus a snippet).
- **Essentials drawer:** a tab pinned to the right edge. It opens a quick panel with logo downloads, color swatches you click to copy, and the font with a link to get it.
- **Prev/next chapter** navigation at the bottom of each chapter.
- **For AI:** `/{brand}/brand.md`, one Markdown file with every rule, token and file link, regenerated on every publish.

### Chapters and the block types they use
| Chapter | Blocks seen |
|---|---|
| Introduction | Rich text, numbered principles (01/02/03) |
| Strategy | Rich text (mission, brand) |
| Logo | Logo tiles (white/black toggle, download), clearspace diagram, logo-on-background matrix |
| Color | Palette tiles (hex/RGB/CMYK, gradient support), proportion bar (%), contrast combinations (ratio + AA/AAA) |
| Typography | Typeface specimen, live type tester ("Try it"), type scale table |
| Motion | Easing curve demo, duration tokens, "in use" demos, do/don't |
| Photography | Principles, image gallery, treatment table, do/don't |
| Applications | Mockup gallery, social kit, app icon preview, **email signature generator** |
| Iconography | Icon grid with SVG downloads, grid spec, principles, sizes |
| Language | Voice cards ("we are / we are not"), copy examples, do/don't, writing tips |
| Resources | File list (list/grid view), "Download all" |

### Derived automatically (key insight)
- White logo variants are generated from the color file.
- CMYK is estimated from hex (SWOP), unless the brand gives its own printer values.
- Contrast ratios and WCAG grades are computed.
- `palette.css`, `palette.json`, logo/icon/social zips and `brand.md` are all **generated from structured data**, never uploaded by hand.

### Manager side (from the Joisti marketing site; we can't see it)
- "Fill in, don't build": every section is pre-designed, and you write into it.
- Onboarding from a logo, a website or a guidelines PDF, with an AI first draft.
- Publish to a live link, PDF and Illustrator export, custom domain, password protection, hand a brand over to a client.

---

## 2. Core architecture decision

**Tokens plus a typed block registry, rendered by the same components in the viewer and the editor.**

1. **Brand tokens are the single source of truth:** colors, typefaces, type styles, motion, logos and icons. Blocks *reference* tokens by id. If you change Cobalt's hex once, the palette, the combinations, the logo matrix, `palette.css` and `brand.md` all update.
2. **Block registry:** every block type is a single module:
   ```ts
   defineBlock({
     type: 'color-palette',
     schema: z.object({...}),          // validation + types
     defaults: {...},
     View: ColorPaletteView,           // used by the public guide AND the editor preview
     Inspector: ColorPaletteInspector, // the editor's side-panel form
     toMarkdown: (data, tokens) => '', // feeds brand.md
     toSearch: (data, tokens) => [],   // feeds ⌘K search
   })
   ```
   To add a new block type, you add one file. Nothing else changes.
3. **Draft vs published:** the editor writes a draft document. Publish freezes it as a snapshot (version history and rollback come for free), triggers on-demand revalidation of the static pages, and regenerates `brand.md` and the zips.

## 3. Stack (proposed)
- **Next.js 15 (App Router) + TypeScript + Tailwind**, deployed on Vercel
- **Postgres** (Supabase or Neon) + **Drizzle** ORM
- **Storage:** Supabase Storage or Cloudflare R2 for logos, photos and fonts
- **Auth:** Supabase Auth or Better Auth (email plus Google)
- **Editor:** dnd-kit for reordering, and Tiptap for rich text
- **Exports:** JSZip, Playwright or react-pdf for the PDF, and culori for color math (contrast, CMYK)

## 4. Data model (first cut)
```
Workspace ─< Member(role: owner|editor|viewer)
Workspace ─< Brand(slug, name, access: public|password|private, customDomain)
Brand ─< Version(status: draft|published, publishedAt, document JSON)
document = {
  tokens: { colors[], typefaces[], typeStyles[], motion{}, logos[], icons[] },
  chapters: [{ id, slug, title, cover, hidden, sections: [{ id, slug, title, intro, blocks: [{ id, type, data }] }] }]
}
Brand ─< Asset(kind: logo|icon|photo|font|file, url, meta)
```
Keeping the whole guide as one JSON document per version makes publishing, rollback and export simple. Assets live in their own table because they are binary.

## 5. Manager UX
- **Dashboard:** a brand list, plus new brand (from a template, or "start from a logo").
- **Editor, in three panes:**
  - Left: the chapter/section tree (drag to reorder, show/hide, add from templates).
  - Center: a **live preview of the real guide**. Click a block to select it, and edit text in place.
  - Right: the inspector for the selected block or token.
- **Brand tokens panel:** a color editor with a live contrast check and automatic CMYK, a typeface picker (Google Fonts or upload), the type scale and motion tokens.
- **Asset library:** upload, tag, and replace in place (every reference updates).
- **Publish** button, version history, preview link, and access settings.

## 6. Phased roadmap

**Status (2026-12-08):** Phase 1 viewer is scaffolded in `huebook/`. It has the themed shell, role views, 13 block types, a sample brand (Bramble) and generated brand.md / tokens.css / tokens.json. The static build works. Not built yet: single-file HTML export, ⌘K search, zips, editor.

| Phase | Scope | Outcome |
|---|---|---|
| **1. Viewer MVP** | Shell (sidebar, scrollspy, covers, prev/next), with a seed brand in a local JSON file and no DB. Core blocks: rich text, principles, palette, combinations, logo tiles, type scale, do/don't, gallery, resources | A real guide renders, and the block model is proven |
| **2. Manager MVP** | Auth, DB, brands CRUD, three-pane editor, inspectors for the Phase 1 blocks, asset uploads, draft → publish | We can build and publish a guide without touching code |
| **3. Generated outputs** | `brand.md`, palette.css/json, zips, ⌘K search, Essentials drawer, copy-to-clipboard | Parity on the "use the guide" side |
| **4. Rich blocks** | Type tester, motion curve demo, clearspace diagram, logo-on-background matrix, icon grid, email signature generator, social kit, auto white logo variants | Parity on visuals |
| **5. Extras** | PDF export, password/private guides, custom domains, roles, comments, AI first draft from a logo or URL, client handover | Beyond MVP |

## 7. Zero-cost v1 strategy

**The principle:** put all storage behind one `ContentStore` interface, so we can start with no infrastructure and switch to a hosted backend later without rewriting anything.
```ts
interface ContentStore {
  listBrands(); getBrand(slug, { draft });
  saveDraft(slug, doc); publish(slug);
  uploadAsset(slug, file); deleteAsset(slug, id);
}
// v1: FileStore (JSON + assets on disk, in git)
// v2: SupabaseStore (Postgres + Storage + Auth)
```

### Stage A: internal use, $0, nothing to run or maintain
- **Content:** one brand is one folder in the repo: `content/{brand}/guide.json` plus `content/{brand}/assets/*`.
- **Manager:** the editor runs **locally only** (`npm run dev`, at `/admin`) and saves straight to those files. No login is needed, because only people with the repo can edit. Commit to publish (git history gives us versions).
- **Viewer:** built as static pages. `brand.md`, `palette.css`/`palette.json` and the zips are generated at build time.
- **Hosting:** **Cloudflare Pages, free tier.** It allows commercial use and bandwidth is unlimited. The address is `{project}.pages.dev`; a custom domain is optional, at about $10 a year.
- **PDF:** a print stylesheet plus the browser's "Save as PDF". No server-side rendering is needed.
- **Skip:** AI drafts (paid API), custom domains per brand, password protection. If we need a private guide, use Cloudflare Access, which is free for up to 50 users.
- **Limits:** only developers can edit. Keep it to a few brands, and compress photos so the repo stays small.

### Stage B: a few outside users, still $0
- Swap in `SupabaseStore`, on Supabase's free tier: Postgres, Auth, Storage and row-level security for each workspace.
- Sign-in with Google OAuth, which avoids the email limits of Supabase's built-in mailer.
- Large photos go on **Cloudflare R2**, whose free tier includes 10 GB with no charge for downloads.
- The app runs on Cloudflare Workers via OpenNext. Vercel Hobby also works, but its terms forbid commercial use, so it's fine only for testing.
- **Limits:** Supabase free projects pause after about a week of no activity (a cron ping keeps them awake). Storage and database size are small, so watch them.

### Stage C: start paying when one of these happens
- A real user depends on it and can't tolerate a paused project. Supabase Pro is about $25 a month.
- We need more storage, more than two projects, backups, or AI first drafts (paid per use).

*Free-tier limits change, so check each provider's pricing page before relying on these numbers.*

## 8. Making it our own (differentiation + clean-room rules)

*This is not legal advice. In general, copyright protects **expression** (code, text, images, the exact visual design), not **ideas or features**. "An online brand guide with a sidebar, color tiles and a Markdown file for AI" is an idea, and many tools do it (Frontify, Zeroheight, Corebook, Standards). The risk comes from copying *their expression*, or from confusing people about whose product ours is.*

### 8.1 Clean-room rules (do not do)
- Don't copy Joisti's source, CSS, class names, component structure or JS bundles. We never open their code; we only used their public pages as a feature reference.
- Don't reuse any of their text: marketing copy, section intros, onboarding wording, error messages.
- Don't use Sovera or any of their sample brands, or their photos, logos or icons, even as placeholders.
- Don't use their name, logo, colors or overall look. Avoid confusingly similar names, URLs or phrases (no "joist-", and no "live at one link").
- Don't reproduce their exact page composition, meaning the full-bleed hero cover, then the dark sidebar, then "title left, text right" sections, then the right-edge Essentials tab.
- Generic chapter names (Logo, Color, Typography) and standard features (search, downloads, contrast ratios) are fine. They're industry-standard.

### 8.2 Our own identity
- **Name: Huebook** (said HEW-book: hue + book, as in "brand book"). Chosen 2026-12-08. No existing brand or design tool turned up under this name.
  - Free when checked: `huebook.app`, `huebook.dev`, `gethuebook.com`, `huebookhq.com`. `huebook.com` is registered.
  - Start on `huebook.pages.dev` ($0), then register `huebook.app` (~$15/yr) when ready.
  - TODO before spending money: search the USPTO (tmsearch.uspto.gov) and WIPO Global Brand Database.
  - Rejected: Tenet (a branding agency sells style guides under that name), Keystone (crowded), Guidewell (GuideWell is a big US insurer), Brio (BRIO toys), Looma (too close to Loom), and Plumbline, Bylaw, Marka and Guidely (domains taken).
- **Our own sample brand:** a fictional company with original copy, a logo we draw, and properly licensed or generated imagery.
- **Our own UI system:** our own fonts, colors, spacing and motion for the app chrome.

### 8.3 Product-level differences (the real moat)
Positioning: **"Brand guidelines as code: local-first, developer-friendly, and the guide wears the brand."** This fits the $0 Stage A naturally.

| # | Feature | How it differs from the reference |
|---|---|---|
| 1 | **Guide themes itself from the brand's tokens** | The reader's chrome uses the brand's own colors and fonts, not a fixed dark shell. There's a choice of layouts: *Editorial* (top nav, long scroll), *Board* (a home page of cards), *Docs* (a compact chapter rail). |
| 2 | **Role views:** Designer / Writer / Developer / Partner | One toggle filters and reorders the guide. The developer view shows tokens as CSS variables, Tailwind config, JSON and Figma-variable snippets. |
| 3 | **Guidelines as files** | Each guide is a portable folder (`guide.json` + assets), versioned in git and exportable as a **single self-contained HTML file** or a static zip anyone can host. No lock-in. |
| 4 | **Rules engine** | Do/don't rules are structured data (allowed color pairs, minimum logo size, banned words), not just prose. They power the checker and the AI file. |
| 5 | **Brand checker** | Drop an image or paste copy. It runs in the browser for free: colors are pulled from the image and matched to the palette, contrast is checked, and the copy is scanned for banned words. AI checks come later. |
| 6 | **Make-it playground** | Generators built from tokens: social post, business card, slide cover, email signature, OG image. You edit the text and download a PNG or SVG. |
| 7 | **Changelog + "what's new since your last visit"** | Every publish records a human-readable diff, and readers can see or subscribe to changes. |
| 8 | **AI access beyond one file** | An `llms.txt`-style index, per-chapter Markdown, plus a later **MCP server** so AI tools can query tokens and rules directly. |

**For v1, pick 3–4:** #1 (self-theming, with one layout to start), #2 (developer view), #3 (portable folder + static export) and #4 (structured rules). The rest come in later phases.

## 9. Open decisions
- Is this an **internal tool** (our brands only, one workspace) or a **multi-tenant SaaS** like Joisti? This decides auth, billing, domains and how much we build in Phase 2.
- Supabase (auth, DB and storage in one) or a separate set of services.
- The visual direction of the viewer: copy the dark-sidebar look, or theme it per brand.
