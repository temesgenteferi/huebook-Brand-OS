"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export type TabItem = { href: string; title: string; roles?: string };

export function ChapterTabs({ items }: { items: TabItem[] }) {
  const pathname = usePathname();
  return (
    <nav aria-label="Chapters" className="-mb-px flex gap-1 overflow-x-auto">
      {items.map((it) => {
        const active = pathname === it.href;
        return (
          <Link
            key={it.href}
            href={it.href}
            data-roles={it.roles}
            aria-current={active ? "page" : undefined}
            className={`shrink-0 border-b-2 px-3 py-3 text-sm transition-colors ${
              active ? "border-accent text-ink font-medium" : "border-transparent text-muted hover:text-ink"
            }`}
          >
            {it.title}
          </Link>
        );
      })}
    </nav>
  );
}
