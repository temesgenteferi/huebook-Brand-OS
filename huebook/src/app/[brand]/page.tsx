import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CopyButton } from "@/components/CopyButton";
import { assetUrl, chapterRoles, color, rolesAttr, typeface } from "@/lib/brand";
import { readableOn } from "@/lib/color";
import { getBrand } from "@/lib/store";

export async function generateMetadata({ params }: PageProps<"/[brand]">): Promise<Metadata> {
  const b = await getBrand((await params).brand);
  return { title: b ? `${b.name} brand guide` : "Not found", description: b?.tagline };
}

export default async function BrandHome({ params }: PageProps<"/[brand]">) {
  const b = await getBrand((await params).brand);
  if (!b) notFound();
  const lockup = b.tokens.logos[0];

  return (
    <main className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
      <section className="hb-rise max-w-3xl">
        <p className="text-sm font-medium uppercase tracking-widest text-accent">{b.name} brand guide</p>
        <h1 className="mt-3 font-heading text-5xl font-semibold leading-[1.02] tracking-tight sm:text-7xl">{b.tagline}</h1>
        <p className="mt-6 max-w-2xl text-lg text-muted">{b.description}</p>
      </section>

      {/* Quick kit: the three things people grab most. */}
      <section aria-labelledby="kit" className="mt-14 grid gap-4 md:grid-cols-3">
        <h2 id="kit" className="sr-only">Quick kit</h2>

        {lockup && (
          <a
            href={assetUrl(b, lockup.file)}
            download
            className="group flex flex-col justify-between rounded-2xl border border-line p-5"
            style={{ background: color(b, lockup.background).hex }}
          >
            <span className="text-xs font-medium" style={{ color: readableOn(color(b, lockup.background).hex) }}>
              Logo
            </span>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={assetUrl(b, lockup.file)} alt={`${b.name} logo`} className="my-8 h-12 w-auto self-center" />
            <span className="text-xs opacity-70 group-hover:opacity-100" style={{ color: readableOn(color(b, lockup.background).hex) }}>
              Download SVG ↓
            </span>
          </a>
        )}

        <div className="flex flex-col rounded-2xl border border-line p-5">
          <span className="text-xs font-medium text-muted">Colors · click to copy</span>
          <div className="mt-4 grid flex-1 grid-cols-5 gap-1.5">
            {b.tokens.colors.map((c) => (
              <CopyButton
                key={c.id}
                value={c.hex}
                label={`Copy ${c.name} ${c.hex}`}
                className="flex min-h-24 flex-col items-start justify-end rounded-lg p-2 text-left text-[11px] leading-tight ring-1 ring-line ring-inset"
                style={{ background: c.hex, color: readableOn(c.hex) }}
              >
                <span className="block font-medium">{c.name}</span>
                <span className="block break-all font-mono text-[10px]">{c.hex}</span>
              </CopyButton>
            ))}
          </div>
        </div>

        <div className="flex flex-col rounded-2xl border border-line p-5">
          <span className="text-xs font-medium text-muted">Typefaces</span>
          <div className="mt-4 space-y-3">
            {b.tokens.typefaces.map((t) => (
              <a
                key={t.id}
                href={`https://fonts.google.com/specimen/${t.source.family.replace(/ /g, "+")}`}
                target="_blank"
                rel="noreferrer"
                className="flex items-baseline justify-between gap-3 border-b border-line pb-3 last:border-0"
              >
                <span className="text-3xl" style={{ fontFamily: `"${typeface(b, t.id).source.family}"` }}>
                  Aa
                </span>
                <span className="text-right text-sm">
                  <span className="block font-medium">{t.name}</span>
                  <span className="text-muted">Google Fonts ↗</span>
                </span>
              </a>
            ))}
          </div>
        </div>
      </section>

      <section aria-labelledby="chapters" className="mt-16">
        <h2 id="chapters" className="font-heading text-2xl font-semibold tracking-tight">
          Chapters
        </h2>
        <ol className="mt-6 grid gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-2 lg:grid-cols-3">
          {b.chapters.map((c, i) => (
            <li key={c.slug} data-roles={rolesAttr(chapterRoles(c))} className="bg-paper">
              <Link href={`/${b.slug}/${c.slug}`} className="group block h-full p-6 transition-colors hover:bg-surface">
                <span className="font-mono text-xs text-muted">{String(i + 1).padStart(2, "0")}</span>
                <span className="mt-2 block font-heading text-xl font-semibold tracking-tight group-hover:text-accent">
                  {c.title}
                </span>
                <span className="mt-1 block text-sm text-muted">{c.summary}</span>
              </Link>
            </li>
          ))}
        </ol>
      </section>
    </main>
  );
}
