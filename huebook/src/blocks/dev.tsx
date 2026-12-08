import { CodeTabs } from "@/components/CodeTabs";
import { assetUrl } from "@/lib/brand";
import { tailwindTheme, tokensCss, tokensJson } from "@/lib/exports";
import type { BlockView } from "./types";

export const TokensBlock: BlockView<"tokens"> = ({ brand }) => (
  <CodeTabs
    tabs={[
      { label: "CSS variables", code: tokensCss(brand) },
      { label: "Tailwind v4", code: tailwindTheme(brand) },
      { label: "JSON", code: JSON.stringify(tokensJson(brand), null, 2) },
    ]}
  />
);

export const DownloadsBlock: BlockView<"downloads"> = ({ brand }) => {
  const files = [
    ...brand.tokens.logos.map((l) => ({ name: l.name, kind: "Logo · SVG", href: assetUrl(brand, l.file), download: true })),
    { name: "Design tokens", kind: "CSS", href: `/${brand.slug}/tokens.css`, download: true },
    { name: "Design tokens", kind: "JSON", href: `/${brand.slug}/tokens.json`, download: true },
    { name: "Brand file for AI tools", kind: "Markdown", href: `/${brand.slug}/brand.md`, download: false },
    ...brand.tokens.typefaces.map((t) => ({
      name: t.name,
      kind: "Font · Google Fonts",
      href: `https://fonts.google.com/specimen/${t.source.family.replace(/ /g, "+")}`,
      download: false,
    })),
  ];
  return (
    <ul className="divide-y divide-line rounded-2xl border border-line">
      {files.map((f) => {
        const external = f.href.startsWith("http");
        return (
          <li key={f.href}>
            <a
              href={f.href}
              download={f.download || undefined}
              target={external ? "_blank" : undefined}
              rel={external ? "noreferrer" : undefined}
              className="flex items-center justify-between gap-4 px-5 py-4 hover:bg-surface"
            >
              <span>
                <span className="block font-medium">{f.name}</span>
                <span className="text-sm text-muted">{f.kind}</span>
              </span>
              <span aria-hidden className="text-muted">{external ? "↗" : f.download ? "↓" : "→"}</span>
            </a>
          </li>
        );
      })}
    </ul>
  );
};
