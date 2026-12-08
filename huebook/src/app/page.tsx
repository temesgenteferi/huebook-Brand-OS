import Link from "next/link";
import { assetUrl, color } from "@/lib/brand";
import { listBrands } from "@/lib/store";

export default async function Home() {
  const brands = await listBrands();
  return (
    <main className="hb-app min-h-dvh bg-paper text-ink">
      <div className="mx-auto max-w-4xl px-4 py-20 sm:px-6">
        <p className="font-mono text-sm text-accent">huebook</p>
        <h1 className="mt-3 text-5xl font-semibold tracking-tight">Brand guidelines as code.</h1>
        <p className="mt-4 max-w-xl text-lg text-muted">
          Each guide is a folder of plain files, published as a fast static site, and it wears its own brand.
        </p>

        <h2 className="mt-16 text-sm font-medium text-muted">Guides</h2>
        <ul className="mt-4 grid gap-4 sm:grid-cols-2">
          {brands.map((b) => (
            <li key={b.slug}>
              <Link
                href={`/${b.slug}`}
                className="block overflow-hidden rounded-2xl border border-line transition-transform hover:-translate-y-0.5"
              >
                <div className="flex h-32 items-center px-6" style={{ background: color(b, b.theme.paper).hex }}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={assetUrl(b, b.tokens.logos[0].file)} alt={b.name} className="h-10 w-auto" />
                </div>
                <div className="flex h-2">
                  {b.tokens.colors.map((c) => (
                    <span key={c.id} className="flex-1" style={{ background: c.hex }} />
                  ))}
                </div>
                <div className="p-5">
                  <p className="font-medium">{b.name}</p>
                  <p className="text-sm text-muted">{b.tagline}</p>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </main>
  );
}
