import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { RenderBlock } from "@/blocks/registry";
import { chapterRoles, neighbours, rolesAttr, sectionRoles } from "@/lib/brand";
import { ROLES } from "@/lib/schema";
import { getBrand, listBrands } from "@/lib/store";

export const dynamicParams = false;

export async function generateStaticParams() {
  const brands = await listBrands();
  return brands.flatMap((b) => b.chapters.map((c) => ({ brand: b.slug, chapter: c.slug })));
}

async function load(params: PageProps<"/[brand]/[chapter]">["params"]) {
  const { brand, chapter } = await params;
  const b = await getBrand(brand);
  const c = b?.chapters.find((c) => c.slug === chapter);
  return b && c ? { b, c } : null;
}

export async function generateMetadata({ params }: PageProps<"/[brand]/[chapter]">): Promise<Metadata> {
  const data = await load(params);
  return data ? { title: `${data.c.title} · ${data.b.name}`, description: data.c.summary } : {};
}

const ROLE_LABEL = { designer: "design", writer: "writing", developer: "code" } as const;

export default async function ChapterPage({ params }: PageProps<"/[brand]/[chapter]">) {
  const data = await load(params);
  if (!data) notFound();
  const { b, c } = data;
  const { prev, next, index } = neighbours(b, c.slug);
  const shownFor = chapterRoles(c);
  const emptyFor = shownFor ? ROLES.filter((r) => !shownFor.includes(r)) : [];

  return (
    <main className="mx-auto max-w-6xl px-4 sm:px-6">
      <header className="hb-rise border-b border-line py-12 sm:py-16">
        <p className="font-mono text-sm text-accent">Chapter {String(index + 1).padStart(2, "0")}</p>
        <h1 className="mt-2 font-heading text-5xl font-semibold tracking-tight sm:text-6xl">{c.title}</h1>
        <p className="mt-4 max-w-2xl text-lg text-muted">{c.summary}</p>
      </header>

      {emptyFor.length > 0 && (
        <div data-empty-for={emptyFor.join(" ")} className="my-10 rounded-xl border border-line bg-surface p-6 text-muted">
          Nothing in this chapter is tagged for your view. Switch to <strong className="text-ink">Everyone</strong> at the
          top to see it all.
        </div>
      )}

      <div className="grid gap-10 py-10 lg:grid-cols-[minmax(0,1fr)_200px] lg:gap-16">
        <div className="min-w-0 space-y-16">
          {c.sections.map((s) => (
            <section key={s.id} id={s.id} data-roles={rolesAttr(sectionRoles(s))} className="scroll-mt-32">
              <div className="flex items-baseline justify-between gap-4">
                <h2 className="font-heading text-3xl font-semibold tracking-tight">
                  <a href={`#${s.id}`} className="hover:text-accent">
                    {s.title}
                  </a>
                </h2>
                {sectionRoles(s) && (
                  <span className="hidden shrink-0 text-xs text-muted sm:inline">
                    For {sectionRoles(s)!.map((r) => ROLE_LABEL[r]).join(", ")}
                  </span>
                )}
              </div>
              {s.intro && <p className="mt-3 max-w-2xl text-muted">{s.intro}</p>}
              <div className="mt-6 space-y-6">
                {s.blocks.map((bl, i) => (
                  <div key={i} data-roles={rolesAttr(bl.roles)}>
                    <RenderBlock block={bl} brand={b} />
                  </div>
                ))}
              </div>
            </section>
          ))}
        </div>

        <aside className="hidden lg:block" data-roles={rolesAttr(shownFor)}>
          <nav aria-label="On this page" className="sticky top-36 text-sm">
            <p className="font-medium">On this page</p>
            <ul className="mt-3 space-y-2 border-l border-line">
              {c.sections.map((s) => (
                <li key={s.id} data-roles={rolesAttr(sectionRoles(s))}>
                  <a href={`#${s.id}`} className="-ml-px block border-l border-transparent pl-3 text-muted hover:border-accent hover:text-ink">
                    {s.title}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </aside>
      </div>

      <nav aria-label="Chapter navigation" className="grid gap-4 border-t border-line py-10 sm:grid-cols-2">
        {prev ? (
          <Link href={`/${b.slug}/${prev.slug}`} className="rounded-xl border border-line p-5 hover:bg-surface">
            <span className="text-xs text-muted">← Previous</span>
            <span className="mt-1 block font-heading text-xl font-semibold">{prev.title}</span>
          </Link>
        ) : (
          <span />
        )}
        {next && (
          <Link href={`/${b.slug}/${next.slug}`} className="rounded-xl border border-line p-5 text-right hover:bg-surface sm:col-start-2">
            <span className="text-xs text-muted">Next →</span>
            <span className="mt-1 block font-heading text-xl font-semibold">{next.title}</span>
          </Link>
        )}
      </nav>
    </main>
  );
}
