import { useDeferredValue, useMemo, useRef, useState } from "react";
import { totals } from "../data/roadmap";
import { rules, scoreOf, sevOrder } from "../data/rules";
import { tools } from "../data/toolchain";
import type { Severity } from "../data/types";
import { SAMPLE, scanText, staticRuleCount } from "../lib/engine";
import { cn } from "../utils/cn";
import { SevChip } from "./ui";

const verdictStyle: Record<string, string> = {
  BLOCKED: "bg-alert text-white",
  "FIX FIRST": "bg-amber text-ink",
  REVIEW: "bg-wire text-ink",
  CLEAN: "bg-pass text-white",
};

function TryWire() {
  const [code, setCode] = useState(SAMPLE);
  const deferred = useDeferredValue(code);
  const taRef = useRef<HTMLTextAreaElement>(null);
  const hits = useMemo(() => scanText(deferred), [deferred]);
  const counts = useMemo(() => {
    const c: Record<Severity, number> = { P0: 0, P1: 0, P2: 0, P3: 0 };
    hits.forEach((h) => (c[h.rule.severity] += 1));
    return c;
  }, [hits]);
  const { score, verdict } = scoreOf(counts);

  const jump = (line: number) => {
    const ta = taRef.current;
    if (!ta) return;
    const lines = ta.value.split("\n");
    let start = 0;
    for (let i = 0; i < line - 1; i++) start += lines[i].length + 1;
    const end = start + (lines[line - 1]?.length ?? 0);
    ta.focus();
    ta.setSelectionRange(start, end);
    ta.scrollTop = Math.max(0, (line - 1) * 20 - 80);
  };

  return (
    <div className="mt-10">
      <div className="mb-3 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="display text-4xl">Try the wire</h2>
          <p className="mt-1 max-w-[60ch] text-[15px] text-ink-2">
            Paste JSX, HTML or CSS. This runs {staticRuleCount} of the {rules.length} rules in your browser, the same JSON the Python CLI loads. Nothing
            leaves the page.
          </p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setCode(SAMPLE)}
            className="press min-h-9 border-2 border-ink bg-paper px-3 text-sm font-semibold hover:bg-wire"
          >
            Load sloppy sample
          </button>
          <button
            type="button"
            onClick={() => setCode("")}
            className="press min-h-9 border-2 border-ink bg-paper px-3 text-sm font-semibold hover:bg-wire"
          >
            Clear
          </button>
        </div>
      </div>

      <div className="grid border-[3px] border-ink bg-paper xl:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)]">
        <div className="flex flex-col border-b-[3px] border-ink bg-ink xl:border-b-0 xl:border-r-[3px]">
          <label htmlFor="try-code" className="border-b border-paper/20 px-3 py-1.5 text-[12px] text-paper/70">
            Code under review
          </label>
          <textarea
            id="try-code"
            ref={taRef}
            value={code}
            onChange={(e) => setCode(e.target.value)}
            spellCheck={false}
            wrap="off"
            placeholder="Paste a component, a page or a stylesheet here"
            className="scroll-thin mono h-[420px] w-full resize-y bg-ink p-3 text-[13px] text-paper placeholder:text-paper/65 xl:h-[520px]"
            style={{ lineHeight: "20px" }}
          />
        </div>

        <div className="flex min-w-0 flex-col">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 border-b-[3px] border-ink p-4" aria-live="polite" aria-atomic="true">
            <div className="display text-[5.5rem] leading-[0.8]">
              <span className="sr-only">Score </span>
              {score}
              <span className="text-2xl text-muted" aria-hidden="true">/100</span>
              <span className="sr-only"> out of 100</span>
            </div>
            <div>
              <span className={cn("display inline-block px-2.5 py-1 text-3xl leading-none", verdictStyle[verdict])}>{verdict}</span>
              <p className="mono mt-2 text-[12px] text-ink-2">
                {sevOrder.map((s) => `${s} ${counts[s]}`).join("  ·  ")}
              </p>
            </div>
          </div>

          <ul className="scroll-thin m-0 max-h-[340px] flex-1 list-none overflow-auto p-0 xl:max-h-[430px]">
            {hits.length === 0 && (
              <li className="p-4 text-[15px] text-ink-2">
                {code.trim()
                  ? "No static findings. That is not a clean UI: run the rendered and judgment phases."
                  : "Paste something to scan."}
              </li>
            )}
            {hits.map((h, i) => (
              <li key={`${h.rule.id}-${h.line}-${i}`} className="border-b border-ink/20">
                <button
                  type="button"
                  onClick={() => jump(h.line)}
                  className="press block w-full px-4 py-2.5 text-left hover:bg-paper-2"
                  aria-label={`${h.rule.severity} ${h.rule.name}, line ${h.line}. Select that line in the editor`}
                >
                  <span className="flex flex-wrap items-center gap-2">
                    <SevChip sev={h.rule.severity} />
                    <span className="mono text-[12px] text-ink-2">{h.rule.id}</span>
                    <span className="text-[15px] font-semibold">{h.rule.name}</span>
                    <span className="mono ml-auto text-[12px] text-muted">line {h.line}</span>
                  </span>
                  <span className="mono mt-1 block truncate text-[12px] text-ink-2">{h.evidence}</span>
                  <span className="mt-1 block text-[13px] text-muted">Fix: {h.rule.fix}</span>
                </button>
              </li>
            ))}
          </ul>
          <p className="border-t-[3px] border-ink bg-paper-2 px-4 py-2 text-[12px] text-ink-2">
            Static scan only. Hierarchy, real-background contrast, flow and identity need a rendered page (roadmap phases 4 to 7).
          </p>
        </div>
      </div>
    </div>
  );
}

export function Hero() {
  const facts: [string, string][] = [
    [String(totals.phases), "phases"],
    [String(totals.steps), "steps"],
    [String(totals.subs), "sub-steps"],
    [String(rules.length), "rules"],
  ];
  const postCount = tools.filter((t) => t.kind === "post").length;
  return (
    <section id="top" aria-labelledby="top-title" className="pb-20 pt-10 lg:pt-14">
      <p className="rise rise-1 mb-5 max-w-[60ch] text-[15px] text-ink-2">
        Companion to{" "}
        <a
          href="https://github.com/knarayanareddy/saaf-tripwire"
          className="font-semibold text-ink underline decoration-wire decoration-[3px] underline-offset-4 hover:bg-wire"
        >
          saaf-tripwire
        </a>
        . Same discipline, aimed at the interface instead of the attack surface.
      </p>
      <h1 id="top-title" className="display rise rise-2 text-[clamp(3.6rem,10.5vw,9.5rem)]">
        Trip the <span className="bg-wire px-2 [box-decoration-break:clone]">wire</span> before your users do.
      </h1>

      <div className="relative mt-8" aria-hidden="true">
        <div className="wire-draw h-2 bg-wire" />
        <div className="absolute -top-2 left-0 h-6 w-2 bg-ink" />
        <div className="absolute -top-2 right-0 h-6 w-2 bg-ink" />
      </div>

      <div className="mt-8 grid gap-8 md:grid-cols-[minmax(0,1fr)_minmax(0,22rem)]">
        <div className="rise rise-3">
          <p className="max-w-[58ch] text-[19px] leading-relaxed">
            A review method, a {rules.length}-rule scanner and a {totals.phases}-phase roadmap for judging any repo's UI/UX for blockers, bugs and
            accessibility failures, and for the <strong className="font-semibold">sea of sameness</strong>: the purple-gradient, Inter,
            three-icon-cards look a model produces when nobody told it what this product is.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <a
              href="#roadmap"
              className="press inline-flex min-h-11 items-center border-2 border-ink bg-ink px-5 font-semibold text-paper no-underline hover:bg-wire hover:text-ink"
            >
              Start the roadmap
            </a>
            <a
              href="#kit"
              className="press inline-flex min-h-11 items-center border-2 border-ink bg-paper px-5 font-semibold text-ink no-underline hover:bg-wire"
            >
              Get the repo kit
            </a>
          </div>
        </div>
        <div className="rise rise-4">
        <dl className="m-0 grid grid-cols-2 border-t-2 border-ink">
          {facts.map(([n, label]) => (
            <div key={label} className="border-b-2 border-ink py-2 pr-3 odd:border-r-2 even:pl-4">
              <dt className="sr-only">{label}</dt>
              <dd className="m-0">
                <span className="display text-[3.4rem] leading-none">{n}</span>
                <span className="ml-2 text-sm text-ink-2">{label}</span>
              </dd>
            </div>
          ))}
        </dl>
        <p className="py-2 text-sm text-ink-2">
          built on the {postCount} skills from the thread, plus {tools.length - postCount} more tools and standards
        </p>
        </div>
      </div>

      <TryWire />
    </section>
  );
}
