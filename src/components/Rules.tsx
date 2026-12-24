import { useMemo, useState } from "react";
import { basisDefinitions, basisOrder, categories, rules, sevName, sevOrder } from "../data/rules";
import type { Rule, RuleBasis, Severity } from "../data/types";
import { cn } from "../utils/cn";
import { CopyButton, SectionHead, SevChip } from "./ui";

const detectLabel: Record<Rule["detect"], string> = {
  static: "Static: scanner",
  rendered: "Rendered: browser",
  judgment: "Judgment: eyes",
};

function Row({ r }: { r: Rule }) {
  return (
    <details className="group border-b border-ink/25">
      <summary className="grid min-h-12 cursor-pointer grid-cols-[3rem_1fr] items-center gap-x-3 gap-y-1 px-2 py-2.5 hover:bg-paper-2 md:grid-cols-[3rem_5.5rem_1fr_8.5rem]">
        <SevChip sev={r.severity} />
        <span className="mono text-[12px] text-ink-2 md:order-none">{r.id}</span>
        <span className="col-span-2 text-[15px] font-semibold md:col-span-1">{r.name}</span>
        <span className="col-span-2 flex flex-wrap items-center gap-x-2 text-[12px] text-muted md:col-span-1 md:justify-end md:text-right">
          <span>{detectLabel[r.detect]} · {r.category} · {basisDefinitions[r.basis].label}</span>
          {r.basis === "tool-heuristic" && (
            <span className="border border-ink px-1 text-[12px] font-semibold text-ink">heuristic only</span>
          )}{" "}
          <span aria-hidden="true" className="inline-block transition-transform duration-150 group-open:rotate-90">
            ▸
          </span>
        </span>
      </summary>
      <div className="grid gap-4 bg-paper-2/70 px-3 pb-4 pt-3 text-[15px] md:grid-cols-2">
        <div className="space-y-2">
          <p>
            <b>Basis: {basisDefinitions[r.basis].label}.</b> {r.basis_note}
          </p>
          <p>
            <b>Why it matters.</b> {r.why}
          </p>
          <p>
            <b>Fix.</b> {r.fix}
          </p>
          {r.how && (
            <p>
              <b>How to check.</b> {r.how}
            </p>
          )}
          {r.refs && <p className="text-[13px] text-muted">Seen in: {r.refs.join(" · ")}</p>}
        </div>
        <div className="min-w-0 space-y-2">
          {r.pattern ? (
            <>
              <div className="flex items-center justify-between gap-2">
                <span className="text-[13px] font-semibold">
                  Pattern{r.flags ? ` (flags: ${r.flags})` : ""}
                  {r.unless ? ", fires unless:" : ""}
                </span>
                <CopyButton text={r.pattern} className="min-h-7 px-2 text-[12px]" />
              </div>
              <pre className="scroll-thin m-0 overflow-auto bg-ink p-2.5 text-[12px] leading-relaxed text-paper">
                <code>{r.pattern}</code>
              </pre>
              {r.unless && (
                <pre className="scroll-thin m-0 overflow-auto bg-ink p-2.5 text-[12px] leading-relaxed text-wire">
                  <code>unless: {r.unless}</code>
                </pre>
              )}
              <p className="text-[12px] text-muted">
                Scope: {r.scope ?? "file"} · applies to {r.kinds === "style" ? "stylesheets" : r.kinds === "all" ? "markup, scripts, stylesheets" : "markup and scripts"}
              </p>
            </>
          ) : (
            <p className="text-[14px] text-ink-2">
              {r.detect === "rendered"
                ? "Needs a rendered page. Use the Playwright + axe templates in the repo kit."
                : "Needs a human or an agent looking at pixels. Covered by the sameness and UX phases."}
            </p>
          )}
        </div>
      </div>
    </details>
  );
}

export function Rules() {
  const [sev, setSev] = useState<Severity[]>([]);
  const [detect, setDetect] = useState<"all" | Rule["detect"]>("all");
  const [cat, setCat] = useState("all");
  const [basis, setBasis] = useState<"all" | RuleBasis>("all");
  const [q, setQ] = useState("");

  const shown = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return rules.filter(
      (r) =>
        (sev.length === 0 || sev.includes(r.severity)) &&
        (detect === "all" || r.detect === detect) &&
        (cat === "all" || r.category === cat) &&
        (basis === "all" || r.basis === basis) &&
        (!needle || `${r.id} ${r.name} ${r.why} ${r.fix} ${r.basis} ${basisDefinitions[r.basis].label} ${(r.refs ?? []).join(" ")}`.toLowerCase().includes(needle))
    );
  }, [sev, detect, cat, basis, q]);

  const toggleSev = (s: Severity) => setSev((cur) => (cur.includes(s) ? cur.filter((x) => x !== s) : [...cur, s]));

  const field = "min-h-11 border-2 border-ink bg-paper px-2.5 text-[15px]";

  return (
    <section id="rules" aria-labelledby="rules-title" className="py-16">
      <SectionHead
        id="rules"
        index="03"
        title="Rule catalogue"
        lede={
          <>
            {rules.length} rules in <code className="mono bg-paper-3 px-1">rules/ui-tripwire-rules.json</code>, each with a severity, why it matters, how
            to fix it and where it was seen. Static rules run in the CLI and in the scanner above; rendered rules need a browser; judgment rules need
            eyes. Basis shows how each rule is justified: a WCAG criterion, published guidance, another tool's heuristic (a prompt only), or the author's
            judgement. Every rule also lists the upstream project that inspired it.
          </>
        }
      />

      <div className="mb-4 grid gap-3 md:grid-cols-[1fr_auto_auto_auto_auto]">
        <div>
          <label htmlFor="rule-q" className="mb-1 block text-sm font-semibold">
            Search rules
          </label>
          <input
            id="rule-q"
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="focus, gradient, Inter, contrast..."
            className={cn(field, "w-full")}
          />
        </div>
        <div>
          <label htmlFor="rule-detect" className="mb-1 block text-sm font-semibold">
            Detection
          </label>
          <select id="rule-detect" value={detect} onChange={(e) => setDetect(e.target.value as typeof detect)} className={field}>
            <option value="all">All kinds</option>
            <option value="static">Static</option>
            <option value="rendered">Rendered</option>
            <option value="judgment">Judgment</option>
          </select>
        </div>
        <div>
          <label htmlFor="rule-basis" className="mb-1 block text-sm font-semibold">
            Basis
          </label>
          <select id="rule-basis" value={basis} onChange={(e) => setBasis(e.target.value as typeof basis)} className={field}>
            <option value="all">All bases</option>
            {basisOrder.map((b) => (
              <option key={b} value={b}>
                {basisDefinitions[b].label}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="rule-cat" className="mb-1 block text-sm font-semibold">
            Category
          </label>
          <select id="rule-cat" value={cat} onChange={(e) => setCat(e.target.value)} className={cn(field, "capitalize")}>
            <option value="all">All categories</option>
            {categories.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
        <fieldset className="m-0 border-0 p-0">
          <legend className="mb-1 text-sm font-semibold">Severity</legend>
          <div className="flex gap-1.5">
            {sevOrder.map((s) => (
              <button
                key={s}
                type="button"
                aria-pressed={sev.includes(s)}
                title={sevName[s]}
                onClick={() => toggleSev(s)}
                className={cn(
                  "press mono min-h-11 min-w-11 border-2 border-ink px-2 text-sm font-medium",
                  sev.includes(s) ? "bg-ink text-paper" : "bg-paper hover:bg-wire"
                )}
              >
                {s}
              </button>
            ))}
          </div>
        </fieldset>
      </div>

      <p className="mono mb-1 text-[13px] text-ink-2" aria-live="polite">
        showing {shown.length} of {rules.length}
      </p>
      <div className="border-t-[3px] border-ink">
        {shown.map((r) => (
          <Row key={r.id} r={r} />
        ))}
        {shown.length === 0 && <p className="p-4 text-ink-2">No rule matches those filters.</p>}
      </div>
    </section>
  );
}
