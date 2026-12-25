import { useState } from "react";
import { allSubIds, totals } from "../data/roadmap";
import { useActiveSection, useApp } from "../lib/store";
import { cn } from "../utils/cn";

export const NAV = [
  { id: "top", label: "Try the wire", n: "00" },
  { id: "method", label: "Method", n: "01" },
  { id: "roadmap", label: "Roadmap", n: "02" },
  { id: "rules", label: "Rules", n: "03" },
  { id: "toolchain", label: "Toolchain", n: "04" },
  { id: "prompts", label: "Prompts", n: "05" },
  { id: "verdict", label: "Verdict", n: "06" },
  { id: "kit", label: "Repo kit", n: "07" },
  { id: "validation-lab", label: "Validation lab", n: "08" },
  { id: "skill-review", label: "Skill review", n: "09" },
  { id: "decisions", label: "Decisions", n: "10" },
  { id: "review-1-3", label: "Gate review", n: "11" },
  { id: "review-1-4", label: "Review 1.4", n: "12" },
];
const ids = NAV.map((n) => n.id);

function Wordmark() {
  return (
    <a href="#top" className="block leading-none no-underline">
      <span className="display block text-[2.6rem] text-ink">UI</span>
      <span className="display -mt-1 block text-[2.6rem] text-ink">
        Trip<span className="bg-wire px-0.5">wire</span>
      </span>
    </a>
  );
}

function Progress() {
  const { done } = useApp();
  const n = allSubIds.filter((id) => done[id]).length;
  const pct = Math.round((n / totals.subs) * 100);
  return (
    <div className="mt-6">
      <div className="flex items-baseline justify-between text-sm">
        <span className="font-semibold">Audit progress</span>
        <span className="mono">{pct}%</span>
      </div>
      <div
        className="mt-1.5 h-2.5 border-2 border-ink bg-paper"
        role="progressbar"
        aria-valuenow={pct}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label="Roadmap sub-steps completed"
      >
        <div className="h-full bg-ink transition-[width] duration-300 ease-out" style={{ width: `${pct}%` }} />
      </div>
      <p className="mono mt-1.5 text-[12px] text-muted">
        {n} / {totals.subs} sub-steps ticked
      </p>
    </div>
  );
}

export function Rail() {
  const active = useActiveSection(ids);
  const [open, setOpen] = useState(false);

  const links = (
    <ul className="m-0 list-none p-0">
      {NAV.map((item) => {
        const on = active === item.id;
        return (
          <li key={item.id}>
            <a
              href={`#${item.id}`}
              onClick={() => setOpen(false)}
              aria-current={on ? "location" : undefined}
              className={cn(
                "group flex min-h-11 items-baseline gap-3 border-l-4 py-2 pl-3 pr-2 no-underline transition-colors duration-150",
                on ? "border-ink bg-wire font-semibold" : "border-transparent hover:border-ink/50 hover:bg-paper-3"
              )}
            >
              <span className="mono w-6 text-[12px] text-ink-2">{item.n}</span>
              <span className="text-[15px]">{item.label}</span>
            </a>
          </li>
        );
      })}
    </ul>
  );

  return (
    <>
      {/* mobile top bar + menu share one sticky wrapper so they can never overlap */}
      <div className="sticky top-0 z-30 border-b-[3px] border-ink bg-paper lg:hidden">
        <div className="flex items-center justify-between px-4 py-2">
          <a href="#top" className="display text-3xl leading-none no-underline">
            UI Trip<span className="bg-wire px-0.5">wire</span>
          </a>
          <button
            type="button"
            className="press min-h-11 min-w-11 border-2 border-ink bg-paper px-3 text-sm font-semibold hover:bg-wire"
            aria-expanded={open}
            aria-controls="mobile-nav"
            onClick={() => setOpen((v) => !v)}
          >
            {open ? "Close" : "Sections"}
          </button>
        </div>
        {open && (
          <nav id="mobile-nav" aria-label="Sections" className="max-h-[calc(100dvh-64px)] overflow-y-auto border-t-2 border-ink px-2 pb-3">
            {links}
            <div className="px-3">
              <Progress />
            </div>
          </nav>
        )}
      </div>

      {/* desktop rail */}
      <aside className="scroll-thin fixed inset-y-0 left-0 z-20 hidden w-[272px] flex-col overflow-y-auto border-r-[3px] border-ink bg-paper-2 px-5 py-6 shadow-[4px_0_0_0_var(--color-wire)] lg:flex">
        <Wordmark />
        <p className="mt-3 text-[13px] leading-snug text-ink-2">
          Judge a repo's UI/UX for blockers, bugs and the sea of sameness.
        </p>
        <nav aria-label="Sections" className="-mx-5 mt-7">
          {links}
        </nav>
        <div className="mt-auto pt-6">
          <Progress />
          <a
            href="https://github.com/knarayanareddy/UI-tripwire"
            className="mono mt-5 block break-all py-1 text-[12px] text-ink-2 underline decoration-wire decoration-2 underline-offset-4 hover:text-ink"
          >
            knarayanareddy/UI-tripwire
          </a>
        </div>
      </aside>
    </>
  );
}
