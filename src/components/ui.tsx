import { useEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "../utils/cn";
import type { Severity } from "../data/types";
import { sevName } from "../data/rules";

export async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    let ok = false;
    try {
      ok = document.execCommand("copy");
    } catch {
      ok = false;
    }
    document.body.removeChild(ta);
    return ok;
  }
}

export function CopyButton({
  text,
  label = "Copy",
  className,
  tone = "paper",
}: {
  text: string | (() => string);
  label?: string;
  className?: string;
  tone?: "paper" | "ink";
}) {
  const [state, setState] = useState<"idle" | "ok" | "fail">("idle");
  const t = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(t.current), []);
  return (
    <button
      type="button"
      onClick={async () => {
        const ok = await copyText(typeof text === "function" ? text() : text);
        setState(ok ? "ok" : "fail");
        window.clearTimeout(t.current);
        t.current = window.setTimeout(() => setState("idle"), 1600);
      }}
      className={cn(
        "press inline-flex min-h-8 items-center gap-1.5 border-2 px-2.5 text-[13px] font-semibold leading-none",
        tone === "ink"
          ? "border-paper/70 bg-transparent text-paper hover:bg-paper hover:text-ink"
          : "border-ink bg-paper text-ink hover:bg-wire",
        className
      )}
    >
      <span aria-live="polite">{state === "ok" ? "Copied" : state === "fail" ? "Copy failed" : label}</span>
    </button>
  );
}

const sevStyle: Record<Severity, string> = {
  P0: "bg-alert text-white",
  P1: "bg-amber text-ink",
  P2: "bg-wire text-ink",
  P3: "bg-paper-3 text-ink",
};

export function SevChip({ sev, long = false }: { sev: Severity; long?: boolean }) {
  return (
    <span className={cn("mono inline-block px-1.5 py-0.5 text-[12px] font-medium leading-none", sevStyle[sev])}>
      {sev}
      {long ? ` ${sevName[sev]}` : ""}
    </span>
  );
}

export function Chip({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span className={cn("inline-block border border-ink/40 px-1.5 py-0.5 text-[12px] leading-none text-ink-2", className)}>
      {children}
    </span>
  );
}

export function CodeBlock({ code, label, maxH }: { code: string; label?: string; maxH?: string }) {
  return (
    <div className="min-w-0 bg-ink text-paper">
      <div className="flex items-center justify-between gap-3 border-b border-paper/20 px-3 py-1.5">
        <span className="text-[12px] text-paper/70">{label ?? "terminal"}</span>
        <CopyButton text={code} tone="ink" className="min-h-7 px-2 text-[12px]" />
      </div>
      <pre
        className={cn("scroll-thin m-0 overflow-auto p-3 text-[13px] leading-relaxed", maxH)}
        tabIndex={0}
        role="region"
        aria-label={label ?? "code"}
      >
        <code>{code}</code>
      </pre>
    </div>
  );
}

export function SectionHead({
  id,
  index,
  title,
  lede,
  children,
}: {
  id: string;
  index: string;
  title: string;
  lede: ReactNode;
  children?: ReactNode;
}) {
  return (
    <header className="mb-8 grid gap-x-8 gap-y-3 border-t-[3px] border-ink pt-4 md:grid-cols-[minmax(0,7.5rem)_1fr]">
      <p className="mono text-sm text-muted md:pt-2" aria-hidden="true">
        § {index}
      </p>
      <div>
        <h2 id={`${id}-title`} className="display text-[clamp(2.4rem,5.2vw,4.2rem)]">
          {title}
        </h2>
        <div className="mt-3 max-w-[62ch] text-[17px] leading-relaxed text-ink-2">{lede}</div>
        {children}
      </div>
    </header>
  );
}
