import type { BlockView } from "./types";

export const TextBlock: BlockView<"text"> = ({ block }) => (
  <div className="max-w-2xl space-y-4 text-lg leading-relaxed">
    {block.body.split(/\n{2,}/).map((p, i) => (
      <p key={i}>{p}</p>
    ))}
  </div>
);

export const PrinciplesBlock: BlockView<"principles"> = ({ block }) => (
  <ol className="grid gap-4 md:grid-cols-3">
    {block.items.map((it, i) => (
      <li key={i} className="rounded-2xl bg-surface p-6">
        <span className="font-heading text-4xl font-semibold text-accent">{i + 1}</span>
        <h3 className="mt-4 text-lg font-semibold">{it.title}</h3>
        <p className="mt-2 text-muted">{it.body}</p>
      </li>
    ))}
  </ol>
);

export const DoDontBlock: BlockView<"doDont"> = ({ block }) => (
  <div className="overflow-hidden rounded-2xl border border-line">
    {block.items.map((it, i) => (
      <div key={i} className="grid border-b border-line last:border-0 md:grid-cols-[140px_1fr_1fr]">
        <div className="bg-surface px-5 py-4 text-sm font-medium text-muted">{it.topic}</div>
        <div className="px-5 py-4">
          <span className="text-xs font-semibold uppercase tracking-wider text-accent">✓ Do</span>
          <p className="mt-1">{it.do}</p>
        </div>
        <div className="border-line px-5 py-4 md:border-l">
          <span className="text-xs font-semibold uppercase tracking-wider text-muted">✕ Don’t</span>
          <p className="mt-1 text-muted line-through decoration-1">{it.dont}</p>
        </div>
      </div>
    ))}
  </div>
);

export const VoiceBlock: BlockView<"voice"> = ({ block }) => (
  <div className="grid gap-4 md:grid-cols-3">
    {block.traits.map((t) => (
      <article key={t.name} className="flex flex-col rounded-2xl border border-line p-6">
        <h3 className="font-heading text-2xl font-semibold">{t.name}</h3>
        <p className="mt-2 text-muted">{t.body}</p>
        <dl className="mt-auto grid grid-cols-2 gap-4 pt-6 text-sm">
          <div>
            <dt className="font-medium">We are</dt>
            {t.is.map((w) => (
              <dd key={w} className="text-muted">{w}</dd>
            ))}
          </div>
          <div>
            <dt className="font-medium">We are not</dt>
            {t.isNot.map((w) => (
              <dd key={w} className="text-muted">{w}</dd>
            ))}
          </div>
        </dl>
      </article>
    ))}
  </div>
);

export const WordListBlock: BlockView<"wordList"> = ({ brand }) => {
  const v = brand.rules.voice;
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <div className="rounded-2xl border border-line p-6">
        <h3 className="font-semibold">Avoid</h3>
        <ul className="mt-3 divide-y divide-line">
          {v.avoid.map((a) => (
            <li key={a.word} className="flex justify-between gap-4 py-2">
              <span className="text-muted line-through decoration-1">{a.word}</span>
              {a.instead && <span>→ {a.instead}</span>}
            </li>
          ))}
        </ul>
      </div>
      <div className="rounded-2xl bg-surface p-6">
        <h3 className="font-semibold">Reach for</h3>
        <ul className="mt-3 flex flex-wrap gap-2">
          {v.prefer.map((w) => (
            <li key={w} className="rounded-full bg-accent px-3 py-1 text-sm text-on-accent">{w}</li>
          ))}
        </ul>
      </div>
    </div>
  );
};
