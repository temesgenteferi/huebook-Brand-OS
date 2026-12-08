"use client";

import { useState } from "react";
import { CopyButton } from "./CopyButton";

export function CodeTabs({ tabs }: { tabs: { label: string; code: string }[] }) {
  const [active, setActive] = useState(0);
  const tab = tabs[active];
  return (
    <div className="overflow-hidden rounded-2xl border border-line">
      <div className="flex items-center justify-between gap-2 border-b border-line bg-surface px-2">
        <div role="tablist" className="flex">
          {tabs.map((t, i) => (
            <button
              key={t.label}
              role="tab"
              aria-selected={i === active}
              onClick={() => setActive(i)}
              className={`border-b-2 px-3 py-2.5 text-sm ${i === active ? "border-accent font-medium" : "border-transparent text-muted"}`}
            >
              {t.label}
            </button>
          ))}
        </div>
        <CopyButton value={tab.code} label={`Copy ${tab.label}`} className="flex items-center rounded-full px-3 py-1 text-sm hover:bg-paper">
          Copy
        </CopyButton>
      </div>
      <pre role="tabpanel" className="max-h-96 overflow-auto p-5 font-mono text-[13px] leading-relaxed">
        <code>{tab.code}</code>
      </pre>
    </div>
  );
}
