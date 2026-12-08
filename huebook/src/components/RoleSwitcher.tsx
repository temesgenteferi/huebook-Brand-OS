"use client";

import { useEffect, useState } from "react";
import { ROLE_STORAGE_KEY as KEY } from "@/lib/role-script";

const OPTIONS = [
  { value: "all", label: "Everyone" },
  { value: "designer", label: "Design" },
  { value: "writer", label: "Writing" },
  { value: "developer", label: "Code" },
] as const;

type Value = (typeof OPTIONS)[number]["value"];

function applyRole(v: Value) {
  const el = document.documentElement;
  if (v === "all") delete el.dataset.role;
  else el.dataset.role = v;
}

export function RoleSwitcher() {
  const [role, setRole] = useState<Value>("all");

  useEffect(() => {
    // Sync React state with what the init script already applied.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setRole((document.documentElement.dataset.role as Value) ?? "all");
  }, []);

  function pick(v: Value) {
    setRole(v);
    applyRole(v);
    try {
      localStorage.setItem(KEY, v);
    } catch {}
  }

  return (
    <div role="radiogroup" aria-label="View this guide as" className="flex rounded-full border border-line bg-surface p-0.5 text-sm">
      {OPTIONS.map((o) => (
        <button
          key={o.value}
          role="radio"
          aria-checked={role === o.value}
          onClick={() => pick(o.value)}
          className={`rounded-full px-3 py-1 transition-colors ${
            role === o.value ? "bg-accent text-on-accent" : "text-muted hover:text-ink"
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}
