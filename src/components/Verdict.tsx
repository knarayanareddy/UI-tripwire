import { useMemo } from "react";
import { scoreOf, sevName, sevOrder } from "../data/rules";
import type { Severity } from "../data/types";
import { compileFailures } from "../lib/engine";
import { useLocalState } from "../lib/store";
import { cn } from "../utils/cn";
import { CopyButton, SectionHead, SevChip } from "./ui";

const heuristics = [
  "Visibility of system status",
  "Match between system and the real world",
  "User control and freedom",
  "Consistency and standards",
  "Error prevention",
  "Recognition rather than recall",
  "Flexibility and efficiency of use",
  "Aesthetic and minimalist design",
  "Help users recognise, diagnose and recover from errors",
  "Help and documentation",
];
const axes = ["Colour", "Type", "Layout", "Imagery", "Copy", "Motion"];
const cogLoad = [
  "One primary focus",
  "Chunked information",
  "Related items grouped",
  "Clear visual hierarchy",
  "Choices are manageable",
  "Recognition over recall",
  "Progressive disclosure",
  "Recovery and feedback",
];

interface State {
  counts: Record<Severity, number>;
  nielsen: (number | null)[];
  axes: number[];
  cog: boolean[];
  lookalike: { judges: number; correct: number };
  rejected: number;
  needsValidation: number;
}
const initial: State = {
  counts: { P0: 0, P1: 0, P2: 0, P3: 0 },
  nielsen: heuristics.map(() => 2),
  axes: axes.map(() => 2),
  cog: cogLoad.map(() => false),
  lookalike: { judges: 0, correct: 0 },
  rejected: 0,
  needsValidation: 0,
};

const band = (pct: number) =>
  pct >= 0.9 ? "Excellent" : pct >= 0.7 ? "Good" : pct >= 0.5 ? "Acceptable" : pct >= 0.3 ? "Poor" : "Critical";

const verdictStyle: Record<string, string> = {
  BLOCKED: "bg-alert text-white",
  "FIX FIRST": "bg-amber text-ink",
  REVIEW: "bg-wire text-ink",
  CLEAN: "bg-pass text-white",
};

function Stepper({ sev, v, on }: { sev: Severity; v: number; on: (n: number) => void }) {
  return (
    <div className="flex items-center justify-between gap-3 border-b border-ink/25 py-2">
      <span className="flex items-center gap-2">
        <SevChip sev={sev} />
        <span className="text-[15px]">{sevName[sev]}</span>
      </span>
      <span className="flex items-center">
        <button
          type="button"
          aria-label={`Decrease ${sev} count`}
          onClick={() => on(Math.max(0, v - 1))}
          className="press min-h-11 min-w-11 border-2 border-ink bg-paper text-lg font-semibold hover:bg-wire"
        >
          −
        </button>
        <input
          aria-label={`${sev} finding count`}
          inputMode="numeric"
          className="mono min-h-11 w-14 border-y-2 border-ink bg-paper text-center text-lg"
          value={v}
          onChange={(e) => on(Math.max(0, Math.min(999, parseInt(e.target.value.replace(/\D/g, ""), 10) || 0)))}
        />
        <button
          type="button"
          aria-label={`Increase ${sev} count`}
          onClick={() => on(v + 1)}
          className="press min-h-11 min-w-11 border-2 border-ink bg-paper text-lg font-semibold hover:bg-wire"
        >
          +
        </button>
      </span>
    </div>
  );
}

export function Verdict() {
  const [saved, setS] = useLocalState<State>("ut:verdict:v1", initial);
  const s: State = {
    ...initial,
    ...saved,
    counts: { ...initial.counts, ...saved.counts },
    nielsen: Array.isArray(saved.nielsen) ? saved.nielsen : initial.nielsen,
    axes: Array.isArray(saved.axes) ? saved.axes : initial.axes,
    cog: Array.isArray(saved.cog) ? saved.cog : initial.cog,
    lookalike: { ...initial.lookalike, ...saved.lookalike },
    needsValidation: saved.needsValidation ?? 0,
  };
  const { score, verdict } = scoreOf(s.counts);

  const nielsen = useMemo(() => {
    const vals = s.nielsen.filter((v): v is number => v !== null);
    const max = vals.length * 4;
    const total = vals.reduce((a, b) => a + b, 0);
    return { total, max, pct: max ? total / max : 0, na: s.nielsen.length - vals.length };
  }, [s.nielsen]);
  const cogFails = s.cog.filter(Boolean).length;
  const cogLabel = cogFails <= 1 ? "few flags" : cogFails <= 3 ? "some flags" : "many flags";
  const axisAvg = s.axes.reduce((a, b) => a + b, 0) / s.axes.length;
  const sameness = axisAvg >= 3 ? "Distinctive" : axisAvg >= 2 ? "Mixed" : axisAvg >= 1 ? "Mostly default" : "Sea of sameness";
  const rejectRate = (() => {
    const total = Object.values(s.counts).reduce((a, b) => a + b, 0) + s.rejected + s.needsValidation;
    return total ? s.rejected / total : 0;
  })();

  const summary = () =>
    [
      "# UI Tripwire verdict",
      "",
      `**${verdict}**: score ${score}/100`,
      `P0 ${s.counts.P0} | P1 ${s.counts.P1} | P2 ${s.counts.P2} | P3 ${s.counts.P3} | rejected ${s.rejected} | needs-validation ${s.needsValidation}`, 
      `Nielsen: ${nielsen.total}/${nielsen.max} (${band(nielsen.pct)}${nielsen.na ? `, ${nielsen.na} n/a, renormalised` : ""})`,
      `Cognitive load: ${cogFails}/8 failures (${cogLabel})`,
      `Sameness profile: ${axisAvg.toFixed(1)}/4 (${sameness}): ${axes.map((a, i) => `${a} ${s.axes[i]}`).join(", ")}`,
      `Lookalike test: ${s.lookalike.correct}/${s.lookalike.judges} judges picked the real product`,
    ].join("\n");

  return (
    <section id="verdict" aria-labelledby="verdict-title" className="py-16">
      <SectionHead
        id="verdict"
        index="06"
        title="Verdict"
        lede={
          <>
            This widget does not inspect your app. After completing the review, enter <em>confirmed</em> findings (not candidates), score the heuristics
            and six sameness axes, and use the result as a triage summary for the tested scope. Saved in this browser only.
          </>
        }
      />

      <div className="grid gap-8 xl:grid-cols-[minmax(0,1fr)_minmax(0,24rem)]">
        <div className="space-y-10">
          <div>
            <h3 className="display text-3xl">Confirmed findings</h3>
            <div className="mt-2 border-t-2 border-ink">
              {sevOrder.map((sv) => (
                <Stepper key={sv} sev={sv} v={s.counts[sv]} on={(n) => setS({ ...s, counts: { ...s.counts, [sv]: n } })} />
              ))}
              <div className="flex items-center justify-between gap-3 border-b border-ink/25 py-2">
                <label htmlFor="rejected" className="text-[15px]">
                  Rejected candidates <span className="text-muted">(record only after an attempted disproof)</span>
                </label>
                <input
                  id="rejected"
                  inputMode="numeric"
                  className="mono min-h-11 w-20 border-2 border-ink bg-paper text-center text-lg"
                  value={s.rejected}
                  onChange={(e) => setS({ ...s, rejected: Math.max(0, parseInt(e.target.value.replace(/\D/g, ""), 10) || 0) })}
                />
              </div>
              <div className="flex items-center justify-between gap-3 border-b border-ink/25 py-2">
                <label htmlFor="needs-validation" className="text-[15px]">Needs validation</label>
                <input
                  id="needs-validation"
                  inputMode="numeric"
                  className="mono min-h-11 w-20 border-2 border-ink bg-paper text-center text-lg"
                  value={s.needsValidation}
                  onChange={(e) => setS({ ...s, needsValidation: Math.max(0, Math.min(999, parseInt(e.target.value.replace(/\D/g, ""), 10) || 0)) })}
                />
              </div>
            </div>
          </div>

          <div>
            <h3 className="display text-3xl">Nielsen's 10 heuristics</h3>
            <p className="text-[13px] text-muted">0 = catastrophic, 4 = none found. Mark n/a where a heuristic cannot apply; the total renormalises.</p>
            <ul className="m-0 mt-2 list-none border-t-2 border-ink p-0">
              {heuristics.map((h, i) => {
                const v = s.nielsen[i];
                return (
                  <li key={h} className="grid items-center gap-x-4 gap-y-1 border-b border-ink/25 py-2 md:grid-cols-[1fr_12rem_4.5rem]">
                    <span className="text-[15px]">
                      <span className="mono mr-2 text-[12px] text-muted">{i + 1}</span>
                      {h}
                    </span>
                    <input
                      type="range"
                      min={0}
                      max={4}
                      step={1}
                      disabled={v === null}
                      aria-label={`${h}: score`}
                      value={v ?? 0}
                      onChange={(e) => {
                        const next = [...s.nielsen];
                        next[i] = Number(e.target.value);
                        setS({ ...s, nielsen: next });
                      }}
                    />
                    <span className="flex items-center justify-between gap-2">
                      <span className="mono w-6 text-center text-lg">{v === null ? "–" : v}</span>
                      <label className="flex min-h-8 items-center gap-1.5 text-[12px]">
                        <input
                          type="checkbox"
                          className="tick"
                          checked={v === null}
                          onChange={(e) => {
                            const next = [...s.nielsen];
                            next[i] = e.target.checked ? null : 2;
                            setS({ ...s, nielsen: next });
                          }}
                        />
                        n/a
                      </label>
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="grid gap-10 md:grid-cols-2">
            <div>
              <h3 className="display text-3xl">Sameness axes</h3>
              <p className="text-[13px] text-muted">0 = pure default, 4 = distinctive and owned.</p>
              <ul className="m-0 mt-2 list-none border-t-2 border-ink p-0">
                {axes.map((a, i) => (
                  <li key={a} className="grid grid-cols-[5rem_1fr_1.5rem] items-center gap-3 border-b border-ink/25 py-2">
                    <span className="text-[15px]">{a}</span>
                    <input
                      type="range"
                      min={0}
                      max={4}
                      step={1}
                      aria-label={`${a}: distinctiveness`}
                      value={s.axes[i]}
                      onChange={(e) => {
                        const next = [...s.axes];
                        next[i] = Number(e.target.value);
                        setS({ ...s, axes: next });
                      }}
                    />
                    <span className="mono text-center text-lg">{s.axes[i]}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-4 grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="judges" className="text-sm font-semibold">
                    Lookalike judges
                  </label>
                  <input
                    id="judges"
                    inputMode="numeric"
                    className="mono mt-1 min-h-11 w-full border-2 border-ink bg-paper px-2 text-lg"
                    value={s.lookalike.judges}
                    onChange={(e) => {
                      const judges = Math.max(0, Math.min(999, parseInt(e.target.value.replace(/\D/g, ""), 10) || 0));
                      setS({ ...s, lookalike: { judges, correct: Math.min(s.lookalike.correct, judges) } });
                    }}
                  />
                </div>
                <div>
                  <label htmlFor="correct" className="text-sm font-semibold">
                    Picked the real one
                  </label>
                  <input
                    id="correct"
                    inputMode="numeric"
                    className="mono mt-1 min-h-11 w-full border-2 border-ink bg-paper px-2 text-lg"
                    value={s.lookalike.correct}
                    onChange={(e) => {
                      const correct = Math.max(0, Math.min(s.lookalike.judges, parseInt(e.target.value.replace(/\D/g, ""), 10) || 0));
                      setS({ ...s, lookalike: { ...s.lookalike, correct } });
                    }}
                  />
                </div>
              </div>
              <p className="col-span-2 text-[13px] text-muted">
                Exploratory signal only: record the participant count and comparison protocol. The axes are unvalidated ratings. The lookalike test is the
                proposed distinctiveness measure; see docs/validation/DISTINCTIVENESS.md. A small sample or low recognition rate is not a finding by itself.
              </p>
            </div>
            <div>
              <h3 className="display text-3xl">Cognitive load: failures</h3>
              <p className="text-[13px] text-muted">Tick observed friction. This is an investigation prompt, not a validated cognitive-load measurement.</p>
              <ul className="m-0 mt-2 list-none border-t-2 border-ink p-0">
                {cogLoad.map((c, i) => (
                  <li key={c} className="border-b border-ink/25">
                    <label className="flex min-h-10 cursor-pointer items-center gap-3 py-1.5 hover:bg-paper-2">
                      <input
                        type="checkbox"
                        className="tick"
                        checked={s.cog[i]}
                        onChange={() => {
                          const next = [...s.cog];
                          next[i] = !next[i];
                          setS({ ...s, cog: next });
                        }}
                      />
                      <span className="text-[15px]">{c}</span>
                    </label>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        <aside aria-label="Result" className="self-start border-[3px] border-ink bg-paper xl:sticky xl:top-6">
          <div className={cn("p-4", verdictStyle[verdict])}>
            <p className="text-sm font-semibold opacity-80">Verdict</p>
            <p className="display text-[4.4rem] leading-[0.9]">{verdict}</p>
            {verdict === "CLEAN" && <p className="text-[13px] font-semibold opacity-80">within tested scope</p>}
          </div>
          <div className="space-y-3 p-4">
            <p className="display text-[5rem] leading-[0.85]">
              {score}
              <span className="text-2xl text-muted">/100</span>
            </p>
            <p className="text-[13px] text-muted">Triage aid for the counts entered; CLEAN means no confirmed P0–P2 in the tested scope, not certification.</p>
            {compileFailures.length > 0 && (
              <p className="border-2 border-ink bg-wire p-2 text-[13px]">
                Browser scanner skipped {compileFailures.length} rule{compileFailures.length === 1 ? "" : "s"} whose regex failed to compile:{" "}
                {compileFailures.map((f) => f.ruleId).join(", ")}. Use the Python CLI as the reference scanner.
              </p>
            )}
            <dl className="m-0 space-y-2 text-[15px]">
              <div className="flex justify-between gap-3 border-b border-ink/20 pb-1.5">
                <dt>Nielsen</dt>
                <dd className="m-0 mono">
                  {nielsen.total}/{nielsen.max} · {band(nielsen.pct)}
                </dd>
              </div>
              <div className="flex justify-between gap-3 border-b border-ink/20 pb-1.5">
                <dt>Cognitive load</dt>
                <dd className="m-0 mono">
                  {cogFails}/8 · {cogLabel}
                </dd>
              </div>
              <div className="flex justify-between gap-3 border-b border-ink/20 pb-1.5">
                <dt>Sameness</dt>
                <dd className="m-0 mono">
                  {axisAvg.toFixed(1)}/4 · {sameness}
                </dd>
              </div>
              <div className="flex justify-between gap-3 border-b border-ink/20 pb-1.5">
                <dt>Lookalike</dt>
                <dd className="m-0 mono">
                  {s.lookalike.judges ? `${s.lookalike.correct}/${s.lookalike.judges} (${Math.round((s.lookalike.correct / s.lookalike.judges) * 100)}%)` : "not run"}
                </dd>
              </div>
              <div className="flex justify-between gap-3 border-b border-ink/20 pb-1.5">
                <dt>Needs validation</dt>
                <dd className="m-0 mono">{s.needsValidation}</dd>
              </div>
              <div className="flex justify-between gap-3 pb-1">
                <dt>Rejection rate</dt>
                <dd className="m-0 mono">{Math.round(rejectRate * 100)}%</dd>
              </div>
            </dl>
            {s.rejected === 0 && Object.values(s.counts).some((n) => n > 0) && (
              <p className="border-2 border-ink bg-wire p-2 text-[13px]">
                No candidates rejected. Confirm the independent disproof attempts are documented; there is no required rejection quota.
              </p>
            )}
            <div className="flex flex-wrap gap-2 pt-1">
              <CopyButton text={summary} label="Copy summary" className="min-h-10 px-3" />
              <button
                type="button"
                onClick={() => setS(initial)}
                className="press min-h-10 border-2 border-ink bg-paper px-3 text-[13px] font-semibold hover:bg-wire"
              >
                Reset
              </button>
            </div>
          </div>
        </aside>
      </div>
    </section>
  );
}
