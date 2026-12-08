import Link from "next/link";
import { notFound } from "next/navigation";
import { ChapterTabs } from "@/components/ChapterTabs";
import { RoleSwitcher } from "@/components/RoleSwitcher";
import { assetUrl, chapterRoles, color, fontStack, formatDate, googleFontsHref, rolesAttr } from "@/lib/brand";
import { roleInitScript } from "@/lib/role-script";
import { getBrand, listBrands } from "@/lib/store";

export const dynamicParams = false;

export async function generateStaticParams() {
  return (await listBrands()).map((b) => ({ brand: b.slug }));
}

export default async function BrandLayout({ children, params }: LayoutProps<"/[brand]">) {
  const { brand: slug } = await params;
  const b = await getBrand(slug);
  if (!b) notFound();

  const t = b.theme;
  const themeVars = {
    "--hb-paper": color(b, t.paper).hex,
    "--hb-ink": color(b, t.ink).hex,
    "--hb-accent": color(b, t.accent).hex,
    "--hb-on-accent": color(b, t.onAccent).hex,
    "--hb-heading": fontStack(b, t.headingFont),
    "--hb-body": fontStack(b, t.bodyFont),
  } as React.CSSProperties;

  return (
    <div style={themeVars} className="flex min-h-dvh flex-col bg-paper font-body text-ink">
      <script dangerouslySetInnerHTML={{ __html: roleInitScript }} />
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
      <link rel="stylesheet" href={googleFontsHref(b)} />

      <header className="sticky top-0 z-20 border-b border-line bg-paper/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 pt-3 sm:px-6">
          <Link href={`/${b.slug}`} className="flex items-center gap-2.5">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={assetUrl(b, t.symbol)} alt="" width={28} height={28} />
            <span className="font-heading text-lg font-semibold tracking-tight">{b.name}</span>
            <span className="hidden text-sm text-muted sm:inline">Brand guide</span>
          </Link>
          <RoleSwitcher />
        </div>
        <div className="mx-auto max-w-6xl px-2 sm:px-4">
          <ChapterTabs
            items={b.chapters.map((c) => ({
              href: `/${b.slug}/${c.slug}`,
              title: c.title,
              roles: rolesAttr(chapterRoles(c)),
            }))}
          />
        </div>
      </header>

      <div className="flex-1">{children}</div>

      <footer className="border-t border-line">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-6 text-sm text-muted sm:px-6">
          <span>Updated {formatDate(b.updated)}</span>
          <span className="flex flex-wrap gap-4">
            <a className="hover:text-ink" href={`/${b.slug}/brand.md`}>brand.md</a>
            <a className="hover:text-ink" href={`/${b.slug}/tokens.css`}>tokens.css</a>
            <a className="hover:text-ink" href={`/${b.slug}/tokens.json`}>tokens.json</a>
            <span>Made with Huebook</span>
          </span>
        </div>
      </footer>
    </div>
  );
}
