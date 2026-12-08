/* eslint-disable @next/next/no-img-element */
import { CopyButton } from "@/components/CopyButton";
import { assetUrl, color, typeface } from "@/lib/brand";
import { contrast, estimateCmyk, hexToRgb, readableOn, wcagGrade } from "@/lib/color";
import type { BlockView } from "./types";

export const LogosBlock: BlockView<"logos"> = ({ block, brand }) => {
  const logos = block.logoIds
    ? brand.tokens.logos.filter((l) => block.logoIds!.includes(l.id))
    : brand.tokens.logos;
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {logos.map((l, i) => {
        const bg = color(brand, l.background).hex;
        return (
          <figure key={l.id} className={`overflow-hidden rounded-2xl border border-line ${i === 0 ? "sm:col-span-2" : ""}`}>
            <div className="flex h-56 items-center justify-center p-8" style={{ background: bg }}>
              <img src={assetUrl(brand, l.file)} alt={l.name} className={i === 0 ? "h-16 w-auto" : "h-12 w-auto"} />
            </div>
            <figcaption className="flex items-start justify-between gap-4 p-4 text-sm">
              <span>
                <span className="block font-medium">{l.name}</span>
                <span className="text-muted">{l.usage}</span>
              </span>
              <a href={assetUrl(brand, l.file)} download className="shrink-0 rounded-full border border-line px-3 py-1 hover:bg-surface">
                SVG ↓
              </a>
            </figcaption>
          </figure>
        );
      })}
    </div>
  );
};

export const LogoRulesBlock: BlockView<"logoRules"> = ({ brand }) => {
  const r = brand.rules.logo;
  const symbol = brand.tokens.logos.find((l) => l.file === brand.theme.symbol) ?? brand.tokens.logos[0];
  return (
    <div className="grid gap-4 md:grid-cols-3">
      <div className="rounded-2xl border border-line p-6">
        <p className="text-sm text-muted">Minimum width</p>
        <p className="mt-1 font-heading text-4xl font-semibold">{r.minWidthPx}px</p>
        <div className="mt-6 flex items-end gap-4">
          <img src={assetUrl(brand, brand.tokens.logos[0].file)} alt="" style={{ width: r.minWidthPx }} />
        </div>
      </div>
      <div className="rounded-2xl border border-line p-6">
        <p className="text-sm text-muted">Clearspace</p>
        <div className="mt-4 flex justify-center">
          <div className="border border-dashed border-accent p-6">
            <img src={assetUrl(brand, symbol.file)} alt="" className="h-12 w-12" />
          </div>
        </div>
        <p className="mt-4 text-sm">{r.clearspace}</p>
      </div>
      <div className="rounded-2xl bg-surface p-6">
        <p className="text-sm text-muted">Never</p>
        <ul className="mt-3 space-y-2">
          {r.never.map((n) => (
            <li key={n} className="flex gap-2">
              <span aria-hidden className="text-muted">✕</span>
              {n}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};

export const PaletteBlock: BlockView<"palette"> = ({ block, brand }) => {
  const colors = block.colorIds
    ? brand.tokens.colors.filter((c) => block.colorIds!.includes(c.id))
    : brand.tokens.colors;
  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {colors.map((c, i) => {
        const fg = readableOn(c.hex);
        const cmyk = c.cmyk ?? estimateCmyk(c.hex);
        return (
          <article key={c.id} className={`overflow-hidden rounded-2xl border border-line ${i === 0 ? "sm:col-span-2 lg:row-span-2" : ""}`}>
            <div className={`flex flex-col justify-between p-5 ${i === 0 ? "min-h-64" : "min-h-32"}`} style={{ background: c.hex, color: fg }}>
              <span className="flex items-center justify-between text-sm">
                <span className="font-semibold">{c.name}</span>
                {c.role && <span className="opacity-75">{c.role}</span>}
              </span>
              {c.usage && <span className="mt-6 max-w-xs text-sm opacity-90">{c.usage}</span>}
            </div>
            <dl className="grid grid-cols-3 gap-2 p-4 text-xs">
              <div>
                <dt className="text-muted">HEX</dt>
                <dd><CopyButton value={c.hex} className="font-mono hover:text-accent" /></dd>
              </div>
              <div>
                <dt className="text-muted">RGB</dt>
                <dd className="font-mono">{hexToRgb(c.hex).join(" ")}</dd>
              </div>
              <div>
                <dt className="text-muted">CMYK{c.cmyk ? "" : " ≈"}</dt>
                <dd className="font-mono">{cmyk.join(" ")}</dd>
              </div>
            </dl>
          </article>
        );
      })}
    </div>
  );
};

export const ColorPairsBlock: BlockView<"colorPairs"> = ({ brand }) => (
  <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
    {brand.rules.colorPairs.map((p) => {
      const bg = color(brand, p.background);
      const fg = color(brand, p.foreground);
      const ratio = contrast(bg.hex, fg.hex);
      const grade = wcagGrade(ratio);
      return (
        <article key={`${p.background}-${p.foreground}`} className="overflow-hidden rounded-2xl border border-line">
          <div className="p-5" style={{ background: bg.hex, color: fg.hex }}>
            <p className="font-heading text-3xl font-semibold">Aa</p>
            <p className="mt-1 text-sm">
              {fg.name} on {bg.name}
            </p>
          </div>
          <div className="flex items-center justify-between gap-3 p-4 text-sm">
            <span className="text-muted">{p.usage}</span>
            <span className="shrink-0 font-mono">
              {ratio.toFixed(1)}:1 <strong className={grade === "Fail" ? "text-red-600" : ""}>{grade}</strong>
            </span>
          </div>
        </article>
      );
    })}
  </div>
);

export const TypeSpecimenBlock: BlockView<"typeSpecimen"> = ({ block, brand }) => {
  const t = typeface(brand, block.typefaceId);
  const family = `"${t.source.family}", ${t.fallback}`;
  return (
    <article className="overflow-hidden rounded-2xl border border-line">
      <div className="grid md:grid-cols-[1fr_260px]">
        <div className="p-6 sm:p-8" style={{ fontFamily: family }}>
          <p className="text-7xl leading-none sm:text-8xl">Aa</p>
          <p className="mt-6 text-2xl leading-snug sm:text-3xl" contentEditable suppressContentEditableWarning spellCheck={false}>
            {block.sample ?? "The quick brown fox jumps over the lazy dog."}
          </p>
          <p className="mt-6 break-all text-muted">ABCDEFGHIJKLMNOPQRSTUVWXYZ abcdefghijklmnopqrstuvwxyz 0123456789</p>
        </div>
        <dl className="space-y-4 border-t border-line bg-surface p-6 text-sm md:border-t-0 md:border-l">
          <div>
            <dt className="text-muted">Typeface</dt>
            <dd className="font-medium">{t.name}</dd>
          </div>
          <div>
            <dt className="text-muted">Weights</dt>
            <dd className="flex flex-wrap gap-3" style={{ fontFamily: family }}>
              {t.source.weights.map((w) => (
                <span key={w} style={{ fontWeight: w }}>{w}</span>
              ))}
            </dd>
          </div>
          <div>
            <dt className="text-muted">Use</dt>
            <dd>{t.usage}</dd>
          </div>
          <a
            className="inline-block rounded-full border border-line px-3 py-1 hover:bg-paper"
            href={`https://fonts.google.com/specimen/${t.source.family.replace(/ /g, "+")}`}
            target="_blank"
            rel="noreferrer"
          >
            Get it on Google Fonts ↗
          </a>
        </dl>
      </div>
      <p className="border-t border-line px-6 py-2 text-xs text-muted">Tip: click the sample line to type your own text.</p>
    </article>
  );
};

export const TypeScaleBlock: BlockView<"typeScale"> = ({ brand }) => (
  <div className="divide-y divide-line rounded-2xl border border-line">
    {brand.tokens.typeStyles.map((s) => {
      const t = typeface(brand, s.typeface);
      return (
        <div key={s.id} className="grid gap-3 p-5 md:grid-cols-[170px_1fr] md:items-center">
          <div className="text-sm">
            <p className="font-medium">{s.name}</p>
            <p className="font-mono text-xs text-muted">
              {s.size}/{s.lineHeight} · {s.tracking}% · {s.weight}
            </p>
            <p className="text-xs text-muted">{t.name}</p>
          </div>
          <p
            className="min-w-0 truncate"
            style={{
              fontFamily: `"${t.source.family}", ${t.fallback}`,
              fontSize: `clamp(${Math.min(s.size, 16)}px, ${s.size / 16}rem, 9vw)`,
              lineHeight: s.lineHeight,
              letterSpacing: `${s.tracking / 100}em`,
              fontWeight: s.weight,
            }}
          >
            {s.sample ?? s.name}
          </p>
        </div>
      );
    })}
  </div>
);
