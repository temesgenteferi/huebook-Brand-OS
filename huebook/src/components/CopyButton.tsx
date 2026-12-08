"use client";

import { useState } from "react";

export function CopyButton({
  value,
  label,
  className = "",
  style,
  children,
}: {
  value: string;
  label?: string;
  className?: string;
  style?: React.CSSProperties;
  children?: React.ReactNode;
}) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 1400);
    } catch {}
  }

  return (
    <button type="button" onClick={copy} aria-label={label ?? `Copy ${value}`} className={className} style={style}>
      {children ?? value}
      <span aria-live="polite" className="block text-[10px] opacity-75">
        {copied ? "Copied" : ""}
      </span>
    </button>
  );
}
