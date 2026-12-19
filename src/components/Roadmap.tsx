import { useState } from "react";
import { phases, subId, totals } from "../data/roadmap";
import { fillPrompt, useApp } from "../lib/store";
import { cn } from "../utils/cn";
import { Rich } from "./Rich";
import { Chip, CodeBlock, CopyButton, SectionHead } from "./ui";

const lensLabel = {
  setup: "Setup",
  scan: "Deterministic",
  judge: "Judgment",
  report: "Reporting",
  fix: "Remediation",
} as const;

function phaseProgress(n: number, done: Record<string, true>) {
  const p = phases[n];
  const ids = p.steps.flatMap((s) => s.subs.map((_, i) => subId(s.id, i)));
  const d = ids.filter((id) => done[id]).length;
  const gates = p.gate.filter((_, i) => done[`g${p.n}.${i}`]).length;
  return { d, total: ids.length, gates, gateTotal: p.gate.length };
}

function Strip() {
  const { phase, setPhase, done } = useApp();
  return (
    <nav aria-label="Roadmap phases" className="mb-8">
      <ol className="m-0 grid list-none grid-cols-2 gap-0 border-l-2 border-t-2 border-ink p-0 sm:grid-cols-4 xl:grid-cols-7">
        {phases.map((p, i) => {
          const pr = phaseProgress(i, done);
          const on = phase === i;
          const complete = pr.d === pr.total && pr.gates === pr.gateTotal;
          return (
            <li key={p.id} className="contents">
              <button
                type="button"
                onClick={() => setPhase(i)}
                aria-current={on ? "step" : undefined}
                className={cn(
                  "press relative flex min-h-[92px] flex-col justify-between border-b-2 border-r-2 border-ink p-2.5 text-left",
                  on ? "bg-ink text-paper" : "bg-paper hover:bg-wire"
                )}
              >
                <span className="flex items-baseline justify-between">
                  <span className="display text-3xl leading-none">{String(p.n).padStart(2, "0")}</span>
                  {complete && (
                    <span
                      className={cn("mono px-1 text-[12px]", on ? "bg-wire text-ink" : "bg-ink text-wire")}
                      title="self-ticked, unevidenced"
                    >
                      self-ticked
                    </span>
                  )}
                </span>
                <span className="mt-1 block text-[13px] font-semibold leading-tight">{p.title.split(":")[0]}</span>
                <span
                  className={cn("mt-2 block h-1.5 w-full", on ? "bg-paper/30" : "bg-ink/15")}
                  aria-hidden="true"
                >
                  <span
                    className={cn("block h-full", on ? "bg-wire" : "bg-ink")}
                    style={{ width: `${pr.total ? (pr.d / pr.total) * 100 : 0}%` }}
                  />
                </span>
                <span className="sr-only">
                  {pr.d} of {pr.total} sub-steps self-ticked, unevidenced
                </span>
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

function Detail() {
  const { phase, setPhase, done, toggle, audit } = useApp();
  const p = phases[phase];
  const pr = phaseProgress(phase, done);

  const checklist = () =>
    [
      `# Phase ${p.n}: ${p.title}`,
      "",
      "Self-ticked checklist (unevidenced; ticks do not mark a phase as passed).",
      "",
      "## Exit gate",
      ...p.gate.map((g, i) => `- [${done[`g${p.n}.${i}`] ? "x" : " "}] ${g}`),
      "",
      ...p.steps.flatMap((s) => [
        `## ${s.id} ${s.title}`,
        ...s.subs.map((t, i) => `- [${done[subId(s.id, i)] ? "x" : " "}] ${t}`),
        "",
      ]),
    ].join("\n");

  return (
    <article aria-labelledby="phase-title" key={p.id} className="rise">
      <header className="grid gap-6 border-b-[3px] border-ink pb-6 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <div>
          <p className="mono text-sm text-ink-2">
            Phase {p.n} · {p.n + 1} of {totals.phases}
          </p>
          <h3 id="phase-title" className="display mt-1 text-[clamp(2.4rem,5vw,4rem)]">
            {p.title}
          </h3>
          <p className="mt-3 max-w-[60ch] text-[17px] leading-relaxed">{p.goal}</p>
          <p className="mt-3 text-[14px] text-ink-2">
            <span className="font-semibold text-ink">SAAF equivalent:</span> {p.saaf}
          </p>
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <Chip>{lensLabel[p.lens]}</Chip>
            <Chip>{p.time}</Chip>
            <span className="mono text-[12px] text-ink-2">
              {pr.d}/{pr.total} sub-steps self-ticked · {pr.gates}/{pr.gateTotal} gate boxes self-ticked
            </span>
          </div>
        </div>
        <div className="space-y-5">
          <div>
            <h4 className="text-sm font-semibold">Tools</h4>
            <ul className="mt-1.5 flex list-none flex-wrap gap-1.5 p-0">
              {p.tools.map((t) => (
                <li key={t}>
                  <Chip>{t}</Chip>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h4 className="text-sm font-semibold">Outputs</h4>
            <ul className="mt-1.5 list-disc space-y-1 pl-5 text-[14px] text-ink-2 marker:text-ink">
              {p.outputs.map((o) => (
                <li key={o}>{o}</li>
              ))}
            </ul>
          </div>
        </div>
      </header>

      <div className="mt-6 border-2 border-ink bg-wire/90 p-4">
        <h4 className="display text-2xl">Exit gate</h4>
        <p className="text-[13px] text-ink-2">
          Do not leave this phase until every box is true. These boxes are self-ticked and unevidenced; they do not certify a pass.
        </p>
        <ul className="mt-2 list-none space-y-1.5 p-0">
          {p.gate.map((g, i) => {
            const id = `g${p.n}.${i}`;
            return (
              <li key={id}>
                <label className="flex min-h-8 cursor-pointer items-start gap-3 py-0.5">
                  <input type="checkbox" className="tick mt-0.5" checked={!!done[id]} onChange={() => toggle(id)} />
                  <span className="text-[15px] font-medium">
                    <Rich text={g} />
                  </span>
                </label>
              </li>
            );
          })}
        </ul>
      </div>

      <div className="mt-8 space-y-10">
        {p.steps.map((s) => {
          const sd = s.subs.filter((_, i) => done[subId(s.id, i)]).length;
          return (
            <section key={s.id} aria-labelledby={`step-${s.id}`} className="grid gap-x-6 gap-y-2 md:grid-cols-[4.2rem_1fr]">
              <p className="display text-[2.6rem] leading-none text-ink/55" aria-hidden="true">
                {s.id}
              </p>
              <div className="min-w-0">
                <h4 id={`step-${s.id}`} className="display text-3xl">
                  {s.title}
                </h4>
                <p className="mt-1 text-[15px] italic text-ink-2">{s.why}</p>
                <ul className="mt-3 list-none space-y-0.5 border-t-2 border-ink p-0">
                  {s.subs.map((sub, i) => {
                    const id = subId(s.id, i);
                    const on = !!done[id];
                    return (
                      <li key={id} className="border-b border-ink/20">
                        <label className="flex min-h-10 cursor-pointer items-start gap-3 py-2 hover:bg-paper-2">
                          <input type="checkbox" className="tick mt-0.5" checked={on} onChange={() => toggle(id)} />
                          <span className="mono w-11 shrink-0 pt-0.5 text-[12px] text-muted">{id}</span>
                          <span className={cn("text-[15px] leading-relaxed", on && "text-muted")}>
                            <Rich text={sub} />
                          </span>
                        </label>
                      </li>
                    );
                  })}
                </ul>
                <p className="mono mt-1.5 text-[12px] text-muted">
                  {sd}/{s.subs.length} ticked (self-reported)
                </p>
                {s.cmd && (
                  <div className="mt-3">
                    <CodeBlock code={s.cmd} label={`step ${s.id}`} />
                  </div>
                )}
              </div>
            </section>
          );
        })}
      </div>

      <details className="group mt-10 border-2 border-ink">
        <summary className="flex min-h-11 cursor-pointer items-center justify-between gap-3 bg-paper-2 px-4 py-2 font-semibold">
          <span>Run this phase with an agent: copy-paste prompt</span>
          <span className="mono text-[12px] text-ink-2 group-open:hidden">show</span>
          <span className="mono hidden text-[12px] text-ink-2 group-open:inline">hide</span>
        </summary>
        <div className="p-4">
          <p className="mb-3 text-[13px] text-ink-2">
            Filled with the context from the Prompts section. Run Phase 10 in a <b>fresh</b> session so the verifier never saw the hunt.
          </p>
          <CodeBlock code={fillPrompt(p.prompt, audit)} label={`phase ${p.n} prompt`} />
        </div>
      </details>

      <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t-[3px] border-ink pt-4">
        <button
          type="button"
          disabled={phase === 0}
          onClick={() => setPhase(phase - 1)}
          className="press min-h-11 border-2 border-ink bg-paper px-4 font-semibold hover:bg-wire disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-paper"
        >
          ← Previous phase
        </button>
        <CopyButton text={checklist} label="Copy this phase as a markdown checklist" className="min-h-11 px-3" />
        <button
          type="button"
          disabled={phase === phases.length - 1}
          onClick={() => {
            setPhase(phase + 1);
            document.getElementById("roadmap")?.scrollIntoView();
          }}
          className="press min-h-11 border-2 border-ink bg-ink px-4 font-semibold text-paper hover:bg-wire hover:text-ink disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-ink disabled:hover:text-paper"
        >
          Next phase →
        </button>
      </div>
    </article>
  );
}

export function Roadmap() {
  const { resetProgress } = useApp();
  const [confirming, setConfirming] = useState(false);
  return (
    <section id="roadmap" aria-labelledby="roadmap-title" className="py-16">
      <SectionHead
        id="roadmap"
        index="02"
        title="The roadmap"
        lede={
          <>
            {totals.phases} phases, {totals.steps} steps, {totals.subs} sub-steps. Each phase has a goal, tools, outputs and an exit gate. Tick as you
            go; progress is saved in this browser only. Ticks are self-reported and unevidenced: they never mark a phase as passed. Work them in order:
            deterministic tools first, judgment second, disproof before you report.
          </>
        }
      >
        <div className="mt-4 flex flex-wrap items-center gap-3">
          {!confirming ? (
            <button
              type="button"
              onClick={() => setConfirming(true)}
              className="press min-h-9 border-2 border-ink bg-paper px-3 text-sm font-semibold hover:bg-wire"
            >
              Reset progress
            </button>
          ) : (
            <span className="flex items-center gap-2 border-2 border-alert bg-paper px-3 py-1 text-sm" role="alert">
              Clear every tick?
              <button
                type="button"
                onClick={() => {
                  resetProgress();
                  setConfirming(false);
                }}
                className="press min-h-8 bg-alert px-3 font-semibold text-white"
              >
                Yes, reset
              </button>
              <button type="button" onClick={() => setConfirming(false)} className="press min-h-8 border border-ink px-3 font-semibold">
                Cancel
              </button>
            </span>
          )}
        </div>
      </SectionHead>
      <Strip />
      <Detail />
    </section>
  );
}
