import { useEffect, useMemo, useRef, useState } from "react";
import { VALIDATION_PHASES, VALIDATION_SUBSTEPS } from "../data/refinement-pathway";
import CLAIMS_MD from "../../docs/validation/CLAIMS.md?raw";
import PREREG_MD from "../../docs/validation/PREREGISTRATION.md?raw";

// The lab implements the legacy V0–V10 refinement pathway only. It is not P-progress.
const PATHWAY_ID = "V0-V10";
const PATHWAY_VERSION = "1";
const APP_VERSION = "1.0.0";
const SCHEMA_VERSION = 2;
const LEGACY_KEY = "ui-tripwire-validation-lab-v1";
const KEY = `ui-tripwire-validation-lab:v${SCHEMA_VERSION}:${PATHWAY_ID}@${PATHWAY_VERSION}`;
const MIN_REVIEWERS = 2;

type EvidenceResult = "pass" | "fail" | "inconclusive" | "not_tested";
type Disposition = "not_started" | "in_progress" | "blocked" | "not_applicable" | "out_of_scope";
type EffectiveStatus = Disposition | "done" | "failed" | "inconclusive" | "not_tested" | "stale";
type EvidenceRecord = {
  id: string;
  result: EvidenceResult;
  reviewer: string;
  independent: boolean;
  title: string;
  fileName: string;
  sha256: string;
  reference: string;
  limitation: string;
  targetCommit: string;
  toolVersion: string;
  environment: string;
  createdAt: string;
};
type ProgressRecord = {
  status: Disposition;
  reason: string;
  approver: string;
  approvedAt: string;
  revisitTrigger: string;
  evidence: EvidenceRecord[];
};
type Ledger = {
  schemaVersion: 2;
  pathwayId: string;
  pathwayVersion: string;
  currentTargetCommit: string;
  entries: Record<string, ProgressRecord>;
};
type Counts = Record<EffectiveStatus, number>;

const DISPOSITIONS: Disposition[] = ["not_started", "in_progress", "blocked", "not_applicable", "out_of_scope"];
const EXCLUSIONS: Disposition[] = ["blocked", "not_applicable", "out_of_scope"];
const RESULTS: EvidenceResult[] = ["pass", "fail", "inconclusive", "not_tested"];
const LABEL: Record<EffectiveStatus, string> = {
  not_started: "Not started",
  in_progress: "In progress",
  blocked: "Blocked",
  done: "Done · evidence quorum met",
  failed: "Failed · latest evidence",
  inconclusive: "Inconclusive · latest evidence",
  not_tested: "Not tested · latest evidence",
  stale: "Stale · target commit changed",
  not_applicable: "Not applicable",
  out_of_scope: "Out of scope",
};
const DISPOSITION_LABEL: Record<Disposition, string> = {
  not_started: LABEL.not_started,
  in_progress: LABEL.in_progress,
  blocked: LABEL.blocked,
  not_applicable: LABEL.not_applicable,
  out_of_scope: LABEL.out_of_scope,
};
const blank: ProgressRecord = { status: "not_started", reason: "", approver: "", approvedAt: "", revisitTrigger: "", evidence: [] };
function emptyLedger(): Ledger {
  return { schemaVersion: SCHEMA_VERSION, pathwayId: PATHWAY_ID, pathwayVersion: PATHWAY_VERSION, currentTargetCommit: "", entries: {} };
}

const isObject = (v: unknown): v is Record<string, unknown> => !!v && typeof v === "object" && !Array.isArray(v);
const isString = (v: unknown): v is string => typeof v === "string";
const isValidDate = (v: string) => /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(`${v}T00:00:00Z`));

function parseEvidence(raw: unknown): EvidenceRecord | null {
  if (!isObject(raw)) return null;
  const { id, result, reviewer, independent, title, fileName, sha256, reference, limitation, targetCommit, toolVersion, environment, createdAt } = raw;
  if (!isString(id) || !id) return null;
  if (!isString(result) || !RESULTS.includes(result as EvidenceResult)) return null;
  if (
    !isString(reviewer) || !isString(title) || !isString(fileName) || !isString(sha256) ||
    !isString(reference) || !isString(limitation) || !isString(targetCommit) ||
    !isString(toolVersion) || !isString(environment) || !isString(createdAt)
  ) return null;
  if (typeof independent !== "boolean") return null;
  return {
    id,
    result: result as EvidenceResult,
    reviewer,
    independent,
    title,
    fileName,
    sha256,
    reference,
    limitation,
    targetCommit,
    toolVersion,
    environment,
    createdAt,
  };
}

function parseProgress(raw: unknown): ProgressRecord | null {
  if (!isObject(raw)) return null;
  if (!isString(raw.status) || !DISPOSITIONS.includes(raw.status as Disposition)) return null;
  const { reason, approver, approvedAt, revisitTrigger } = raw;
  if (!isString(reason) || !isString(approver) || !isString(approvedAt) || !isString(revisitTrigger)) return null;
  if (!Array.isArray(raw.evidence)) return null;
  const evidence: EvidenceRecord[] = [];
  for (const item of raw.evidence) {
    const parsed = parseEvidence(item);
    if (!parsed) return null;
    evidence.push(parsed);
  }
  return {
    status: raw.status as Disposition,
    reason,
    approver,
    approvedAt,
    revisitTrigger,
    evidence,
  };
}

/** Validate untrusted JSON (storage or import). Return null when the shape is wrong. */
function parseLedger(raw: unknown): Ledger | null {
  if (!isObject(raw)) return null;
  if (raw.schemaVersion !== SCHEMA_VERSION) return null;
  if (raw.pathwayId !== PATHWAY_ID || raw.pathwayVersion !== PATHWAY_VERSION) return null;
  if (!isString(raw.currentTargetCommit)) return null;
  if (!isObject(raw.entries)) return null;
  const entries: Record<string, ProgressRecord> = {};
  for (const [id, value] of Object.entries(raw.entries)) {
    const parsed = parseProgress(value);
    if (!parsed) return null;
    entries[id] = parsed;
  }
  return {
    schemaVersion: SCHEMA_VERSION,
    pathwayId: PATHWAY_ID,
    pathwayVersion: PATHWAY_VERSION,
    currentTargetCommit: raw.currentTargetCommit,
    entries,
  };
}

function readLedger(): { ledger: Ledger; invalid: boolean; legacy: boolean } {
  let invalid = false;
  let legacy = false;
  try {
    legacy = localStorage.getItem(LEGACY_KEY) !== null;
  } catch {
    legacy = false;
  }
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return { ledger: emptyLedger(), invalid, legacy };
    const parsed = parseLedger(JSON.parse(raw));
    if (!parsed) invalid = true;
    return { ledger: parsed ?? emptyLedger(), invalid, legacy };
  } catch {
    return { ledger: emptyLedger(), invalid: true, legacy };
  }
}
function saveLedger(ledger: Ledger) {
  try {
    localStorage.setItem(KEY, JSON.stringify(ledger));
    return true;
  } catch {
    return false;
  }
}
function digest(buffer: ArrayBuffer) {
  return crypto.subtle.digest("SHA-256", buffer).then((hash) =>
    [...new Uint8Array(hash)].map((b) => b.toString(16).padStart(2, "0")).join(""),
  );
}
function download(name: string, text: string) {
  const url = URL.createObjectURL(new Blob([text], { type: "application/json" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  URL.revokeObjectURL(url);
}

function exclusionIssues(entry: ProgressRecord): string[] {
  const issues: string[] = [];
  if (entry.reason.trim().length < 10) issues.push("reason of at least 10 characters");
  if (entry.approver.trim().length < 2) issues.push("approver");
  if (!isValidDate(entry.approvedAt)) issues.push("date (YYYY-MM-DD)");
  if (entry.revisitTrigger.trim().length < 3) issues.push("revisit trigger");
  return issues;
}

/** Done is derived, never stored: latest evidence must be a pass, have complete
 *  context (commit, tool version, environment) and at least two distinct reviewers. */
function deriveStatus(entry: ProgressRecord, ledger: Ledger): EffectiveStatus {
  if (EXCLUSIONS.includes(entry.status)) return entry.status;
  const latest = entry.evidence[0];
  if (!latest) return entry.status === "in_progress" ? "in_progress" : "not_started";
  if (latest.result === "fail") return "failed";
  if (latest.result === "inconclusive") return "inconclusive";
  if (latest.result === "not_tested") return "not_tested";
  if (!latest.targetCommit || !latest.toolVersion || !latest.environment) return "in_progress";
  if (ledger.currentTargetCommit && latest.targetCommit !== ledger.currentTargetCommit) return "stale";
  const passing = entry.evidence.filter(
    (ev) =>
      ev.result === "pass" &&
      ev.sha256 &&
      ev.targetCommit === latest.targetCommit &&
      ev.toolVersion === latest.toolVersion &&
      ev.environment === latest.environment,
  );
  const reviewers = new Set(passing.map((ev) => ev.reviewer.trim().toLowerCase()).filter(Boolean));
  return reviewers.size >= MIN_REVIEWERS ? "done" : "in_progress";
}

function counts(ids: string[], ledger: Ledger): Counts {
  const c: Counts = {
    not_started: 0,
    in_progress: 0,
    blocked: 0,
    done: 0,
    failed: 0,
    inconclusive: 0,
    not_tested: 0,
    stale: 0,
    not_applicable: 0,
    out_of_scope: 0,
  };
  for (const id of ids) {
    c[deriveStatus(ledger.entries[id] ?? blank, ledger)] += 1;
  }
  return c;
}

export function ValidationLab() {
  const [ledger, setLedger] = useState<Ledger>(emptyLedger);
  const [pendingStatus, setPendingStatus] = useState<Record<string, Disposition>>({});
  const [loaded, setLoaded] = useState(false);
  const [message, setMessage] = useState("");
  const [filter, setFilter] = useState("all");
  const importInput = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const { ledger: stored, invalid, legacy } = readLedger();
    setLedger(stored);
    setLoaded(true);
    if (invalid) setMessage("Saved lab data was malformed and was not loaded. Import a valid export or start again.");
    else if (legacy) setMessage("A legacy v1 ledger exists in this browser. It is not loaded into this pathway version and was left untouched.");
  }, []);
  const total = VALIDATION_SUBSTEPS.length;
  const overall = useMemo(() => counts(VALIDATION_SUBSTEPS.map((s) => s.id), ledger), [ledger]);

  function persist(next: Ledger, saved = "Saved in this browser only.") {
    setLedger(next);
    if (loaded) setMessage(saveLedger(next) ? saved : "Browser storage is full. Export your ledger and remove large data.");
  }

  function updateEntry(id: string, patch: Partial<ProgressRecord>, saved?: string) {
    const next = { ...ledger, entries: { ...ledger.entries, [id]: { ...blank, ...ledger.entries[id], ...patch } } };
    persist(next, saved);
  }

  async function addEvidence(id: string, form: HTMLFormElement) {
    const data = new FormData(form);
    const file = data.get("artifact");
    if (!(file instanceof File) || file.size === 0) {
      setMessage("Choose an evidence file so the browser can calculate its SHA-256 digest.");
      return;
    }
    if (file.size > 25 * 1024 * 1024) {
      setMessage("For this local prototype, choose an artifact smaller than 25 MB.");
      return;
    }
    const reviewer = String(data.get("reviewer") ?? "").trim();
    if (reviewer.length < 2) {
      setMessage("Enter the reviewer’s name or study ID.");
      return;
    }
    const targetCommit = String(data.get("targetCommit") ?? "").trim();
    const toolVersion = String(data.get("toolVersion") ?? "").trim();
    const environment = String(data.get("environment") ?? "").trim();
    if (!targetCommit || !toolVersion || !environment) {
      setMessage("Enter the target commit, tool version and environment for this evidence.");
      return;
    }
    const sha256 = await digest(await file.arrayBuffer());
    const item: EvidenceRecord = {
      id: crypto.randomUUID(),
      result: data.get("result") as EvidenceResult,
      reviewer,
      independent: data.get("independent") === "on",
      title: String(data.get("title") ?? "").trim() || file.name,
      fileName: file.name,
      sha256,
      reference: String(data.get("reference") ?? "").trim(),
      limitation: String(data.get("limitation") ?? "").trim(),
      targetCommit,
      toolVersion,
      environment,
      createdAt: new Date().toISOString(),
    };
    const existing = ledger.entries[id] ?? blank;
    updateEntry(id, { evidence: [item, ...existing.evidence] });
    form.reset();
    setMessage(`Attached ${file.name}; SHA-256 ${sha256.slice(0, 12)}… Evidence metadata only is stored in this browser; the file was not uploaded.`);
  }

  function setStatus(id: string, status: Disposition) {
    if (!EXCLUSIONS.includes(status)) {
      setPendingStatus(({ [id]: _discard, ...rest }) => rest);
      updateEntry(id, { status });
      return;
    }
    const entry = ledger.entries[id] ?? blank;
    const issues = exclusionIssues(entry);
    setPendingStatus((current) => ({ ...current, [id]: status }));
    if (issues.length > 0) {
      if (entry.status !== "in_progress" && entry.status !== "not_started" && !EXCLUSIONS.includes(entry.status)) {
        updateEntry(id, { status: "in_progress" });
      }
      setMessage(`Add ${issues.join(", ")}; the disposition saves after that.`);
      return;
    }
    updateEntry(id, { status }, `Saved ${DISPOSITION_LABEL[status].toLowerCase()} with approver, date and revisit trigger.`);
  }

  function changeExclusionField(id: string, field: "reason" | "approver" | "approvedAt" | "revisitTrigger", value: string) {
    const current = { ...blank, ...ledger.entries[id] };
    const pending = pendingStatus[id];
    if (!pending) {
      updateEntry(id, { [field]: value });
      return;
    }
    const merged = { ...current, [field]: value };
    if (exclusionIssues(merged).length === 0) {
      setPendingStatus(({ [id]: _discard, ...rest }) => rest);
      updateEntry(id, { ...merged, status: pending }, `Saved ${DISPOSITION_LABEL[pending].toLowerCase()} with approver, date and revisit trigger.`);
      return;
    }
    // Keep the draft while incomplete; do not leave an excluded status with missing fields.
    const nextStatus = EXCLUSIONS.includes(current.status) ? "in_progress" : current.status;
    updateEntry(id, { ...merged, status: nextStatus });
  }

  function clearAll() {
    if (!window.confirm("Clear this browser’s validation-lab data? Export first if you need a copy.")) return;
    localStorage.removeItem(KEY);
    setLedger(emptyLedger());
    setPendingStatus({});
    setMessage("This browser’s local trial data was cleared. Legacy v1 data, if present, was not touched.");
  }

  const exportPayload = () =>
    JSON.stringify(
      {
        exportedAt: new Date().toISOString(),
        mode: "local prototype; unverified identities",
        claimStatus: "draft",
        appVersion: APP_VERSION,
        schemaVersion: SCHEMA_VERSION,
        pathwayId: PATHWAY_ID,
        pathwayVersion: PATHWAY_VERSION,
        currentTargetCommit: ledger.currentTargetCommit,
        entries: ledger.entries,
      },
      null,
      2,
    );

  async function importLedger(file: File) {
    try {
      const parsed = parseLedger(JSON.parse(await file.text()));
      if (!parsed) {
        setMessage("Import rejected: the file is not a valid v2 lab ledger for this pathway version.");
        return;
      }
      if (!window.confirm("Replace the current local ledger with the imported file?")) return;
      setPendingStatus({});
      persist(parsed, `Imported ${Object.keys(parsed.entries).length} sub-step records from ${file.name}.`);
    } catch {
      setMessage("Import failed: the file is not valid JSON.");
    }
  }

  const phases = VALIDATION_PHASES.filter((phase) => filter === "all" || phase.id === filter);
  return (
    <section id="validation-lab" className="scroll-mt-8 border-t-[3px] border-ink py-16 sm:py-20">
      <p className="mono text-[12px] font-bold uppercase tracking-[0.16em] text-ink">08 / Validation lab · experimental</p>
      <div className="mt-3 grid gap-8 xl:grid-cols-[minmax(0,1.4fr)_minmax(18rem,0.6fr)]">
        <div>
          <h2 className="display max-w-4xl text-[clamp(2.5rem,6vw,5rem)] leading-[0.95]">Make the method earn its claims.</h2>
          <p className="mt-5 max-w-3xl text-[1.05rem] text-ink-2">A local test harness for the V0–V10 refinement pathway from the Drive prototype. It is intentionally browser-only: no accounts, server writes, shared study database or user research are enabled here.</p>
        </div>
        <aside className="border-2 border-wire bg-paper-2 p-4 sm:p-5" aria-label="Prototype security notice">
          <p className="label font-bold text-ink">LOCAL PILOT ONLY · NOT SECURE FOR STUDY DATA</p>
          <p className="mt-2 text-sm">The ledger is editable in browser storage and is not identity-verified. Don’t enter participant names, contact details, sensitive data or confidential builds. A digest detects byte changes only; it does not prove authorship or independence.</p>
          <p className="mt-2 label text-ink">Implements V0–V10 only · not P-progress</p>
        </aside>
      </div>

      <div className="mt-10 grid gap-5 lg:grid-cols-3">
        <article className="border-2 border-ink bg-paper-2 p-5 lg:col-span-2">
          <p className="label text-ink">DRAFT CLAIM · NOT PREREGISTERED</p>
          <h3 className="display mt-2 text-2xl">What this pilot can test</h3>
          <p className="mt-3 max-w-3xl">On an explicitly sampled, permission-cleared set of frozen web builds, a pinned UI Tripwire version helps trained reviewers find and document candidate UI/UX issues. Findings still require human verification; results do not generalize to unsampled pages, states, devices or users.</p>
          <p className="mt-3 text-sm text-ink-2">Non-claims: no WCAG certification; no guarantee of usability or business outcomes; no aesthetic verdict; no proof that a clean scan is a clean UI.</p>
          <button className="mono mt-4 inline-block underline decoration-wire decoration-2 underline-offset-4" type="button" onClick={() => download("UI-Tripwire-CLAIMS-draft.md", CLAIMS_MD)}>Download draft claim</button>
        </article>
        <article className="border-2 border-ink bg-paper-2 p-5">
          <p className="label text-ink">PROTOCOL GATES · PROPOSALS</p>
          <ul className="mt-3 space-y-2 text-sm">
            <li><strong>T1:</strong> ≥0.80 pooled precision and seeded recall with corpus minima; per-rule gates apply only where the stated denominator exists.</li>
            <li><strong>Repeatability:</strong> ≤5% result flips across 10 runs per condition.</li>
            <li><strong>T2:</strong> ≥0.80 raw agreement and κ/α ≥0.60 with 3+ raters.</li>
            <li><strong>T3:</strong> exploratory only; no user-benefit pass threshold is set.</li>
          </ul>
          <p className="mt-3 label text-ink">All numbers are unapproved project conventions. Do not collect hold-out data until independent sign-off and a timestamped freeze.</p>
          <button className="mono mt-4 inline-block underline decoration-wire decoration-2 underline-offset-4" type="button" onClick={() => download("UI-Tripwire-PREREGISTRATION-draft.md", PREREG_MD)}>Download preregistration draft</button>
        </article>
      </div>

      <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[["Sub-steps", total], ["Evidence-backed done", overall.done], ["Failed / inconclusive", overall.failed + overall.inconclusive + overall.not_tested + overall.stale], ["Blocked", overall.blocked]].map(([label, value]) => (
          <div key={label} className="border-2 border-ink p-3"><span className="label text-muted">{label}</span><strong className="display mt-1 block text-3xl">{value}</strong></div>
        ))}
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-3 border-y-2 border-ink py-3">
        <label className="label" htmlFor="phase-filter">Phase</label>
        <select id="phase-filter" className="min-h-11 w-full min-w-0 max-w-xs border-2 border-ink bg-paper px-2.5 text-[15px]" value={filter} onChange={(e) => setFilter(e.target.value)}>
          <option value="all">All phases ({VALIDATION_PHASES.length})</option>
          {VALIDATION_PHASES.map((p) => <option key={p.id} value={p.id}>{p.id} · {p.title}</option>)}
        </select>
        <label className="label" htmlFor="target-commit">Target commit</label>
        <input id="target-commit" className="min-h-11 min-w-0 max-w-xs border-2 border-ink bg-paper px-2.5 text-[15px]" value={ledger.currentTargetCommit} placeholder="commit under test" onChange={(e) => persist({ ...ledger, currentTargetCommit: e.target.value.trim() })} />
        <button className="btn" type="button" onClick={() => download("ui-tripwire-validation-ledger.json", exportPayload())}>Export local ledger</button>
        <button className="btn" type="button" onClick={() => importInput.current?.click()}>Import ledger</button>
        <input ref={importInput} className="hidden" type="file" accept="application/json,.json" onChange={(e) => { const f = e.target.files?.[0]; if (f) void importLedger(f); e.target.value = ""; }} />
        <button className="btn" type="button" onClick={clearAll}>Clear local data</button>
        <span className="label text-dim" role="status" aria-live="polite">{message}</span>
      </div>
      <p className="mt-2 label text-dim">Done is derived: latest evidence is a pass, has target commit, tool version and environment, and ≥{MIN_REVIEWERS} distinct reviewers agree. A later fail or inconclusive evidence reverts it.</p>

      <div className="mt-8 space-y-5">
        {phases.map((phase) => {
          const ids = phase.steps.flatMap((step) => step.subs.map((sub) => sub.id));
          const c = counts(ids, ledger);
          return <details key={phase.id} className="border-2 border-ink bg-paper-2" open={filter !== "all"}>
            <summary className="cursor-pointer list-none p-4 sm:p-5">
              <span className="mono mr-3 text-ink">{phase.id}</span><span className="display text-xl sm:text-2xl">{phase.title}</span>
              <span className="label ml-3 text-dim">{c.done}/{ids.length} evidenced · {c.failed + c.inconclusive + c.not_tested + c.stale} not passing · {c.blocked} blocked · {c.out_of_scope + c.not_applicable} excluded</span>
              <p className="mt-2 max-w-4xl text-sm text-ink-2">{phase.goal}</p>
              <p className="mt-2 text-sm"><strong>Exit gate:</strong> {phase.gate}</p>
            </summary>
            <div className="border-t-2 border-ink px-4 sm:px-5">
              {phase.steps.map((step) => <section key={step.id} className="border-b border-ink/30 py-5">
                <p className="mono text-sm font-bold">{step.id} · {step.title}</p>
                <p className="mt-1 max-w-3xl text-sm text-ink-2">{step.why}</p>
                <ol className="mt-4 space-y-4">
                  {step.subs.map((sub) => {
                    const entry = { ...blank, ...ledger.entries[sub.id] };
                    const shown = pendingStatus[sub.id] ?? entry.status;
                    const effective = deriveStatus(entry, ledger);
                    const needsExclusion = EXCLUSIONS.includes(shown) || EXCLUSIONS.includes(entry.status);
                    return <li key={sub.id} className="border-l-4 border-wire pl-4">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="mono text-xs font-bold">{sub.id}</span>
                        <select aria-label={`Status for ${sub.id}`} className="min-h-9 min-w-0 max-w-full border-2 border-ink bg-paper px-2 text-sm sm:w-auto" value={shown} onChange={(e) => setStatus(sub.id, e.target.value as Disposition)}>
                          {DISPOSITIONS.map((s) => <option key={s} value={s}>{DISPOSITION_LABEL[s]}</option>)}
                        </select>
                        <span className="label text-ink" data-effective-status={effective}>{LABEL[effective]}</span>
                      </div>
                      <p className="mt-1 font-semibold">{sub.text}</p>
                      <dl className="mt-2 grid gap-2 text-sm md:grid-cols-2">
                        <div><dt className="label text-muted">Expected evidence</dt><dd>{sub.evidence}</dd></div>
                        <div><dt className="label text-muted">Pass when</dt><dd>{sub.pass}</dd></div>
                      </dl>
                      {effective === "in_progress" && entry.evidence[0]?.result === "pass" && <p className="mt-2 text-sm text-ink-2">A pass is attached. It needs target commit, tool version, environment and {MIN_REVIEWERS} distinct reviewers on the same commit, tool version and environment before the sub-step counts as done.</p>}
                      {needsExclusion && <div className="mt-3 grid max-w-2xl gap-2 md:grid-cols-2">
                        <label className="block md:col-span-2"><span className="label text-muted">Reason required for {(pendingStatus[sub.id] ?? entry.status).replace(/_/g, " ")}</span><textarea className="mt-1 min-h-20 w-full min-w-0 border-2 border-ink bg-paper px-2.5 py-2 text-[15px]" rows={2} value={entry.reason} onChange={(e) => changeExclusionField(sub.id, "reason", e.target.value)} placeholder="Record the specific condition/decision (at least 10 characters)." /></label>
                        <label className="block"><span className="label text-muted">Approver</span><input className="mt-1 min-h-11 w-full min-w-0 border-2 border-ink bg-paper px-2.5 text-[15px]" value={entry.approver} onChange={(e) => changeExclusionField(sub.id, "approver", e.target.value)} placeholder="Who approved this exclusion" /></label>
                        <label className="block"><span className="label text-muted">Date (YYYY-MM-DD)</span><input className="mt-1 min-h-11 w-full min-w-0 border-2 border-ink bg-paper px-2.5 text-[15px]" value={entry.approvedAt} onChange={(e) => changeExclusionField(sub.id, "approvedAt", e.target.value)} placeholder="2026-12-19" /></label>
                        <label className="block md:col-span-2"><span className="label text-muted">Revisit trigger</span><input className="mt-1 min-h-11 w-full min-w-0 border-2 border-ink bg-paper px-2.5 text-[15px]" value={entry.revisitTrigger} onChange={(e) => changeExclusionField(sub.id, "revisitTrigger", e.target.value)} placeholder="When should this exclusion be reviewed again?" /></label>
                      </div>}
                      {entry.evidence.length > 0 && <ul className="mt-3 space-y-2">{entry.evidence.map((ev) => <li key={ev.id} className="break-words border border-ink/30 p-3 text-sm">
                        <strong>{ev.result.toUpperCase()}</strong> · {ev.title} · reviewer: {ev.reviewer}{ev.independent ? " (self-declared independent)" : ""}
                        <div className="mono mt-1 text-xs">{ev.fileName} · SHA-256 {ev.sha256}</div>
                        <div className="mt-1 text-ink-2">Target commit: {ev.targetCommit} · Tool version: {ev.toolVersion} · Environment: {ev.environment}</div>
                        {ev.reference && <div className="mt-1">Reference: {ev.reference}</div>}{ev.limitation && <div className="mt-1 text-ink-2">Limitations: {ev.limitation}</div>}
                        <div className="label mt-1 text-muted">{ev.createdAt} · local timestamp, not trusted</div>
                      </li>)}</ul>}
                      <details className="mt-3 max-w-3xl">
                        <summary className="label cursor-pointer underline underline-offset-2">Attach hashed evidence (file stays on this device)</summary>
                        <form className="mt-3 grid min-w-0 gap-3 border-2 border-ink p-3 sm:grid-cols-2" onSubmit={(e) => { e.preventDefault(); void addEvidence(sub.id, e.currentTarget); }}>
                          <label className="block"><span className="label text-muted">Evidence file</span><input className="mt-1 block min-h-11 w-full min-w-0 max-w-full border-2 border-ink bg-paper px-2 py-1 text-sm" type="file" name="artifact" required /></label>
                          <label className="block"><span className="label text-muted">Result</span><select className="mt-1 min-h-11 w-full min-w-0 border-2 border-ink bg-paper px-2.5 text-[15px]" name="result">{RESULTS.map((r) => <option key={r} value={r}>{r.replace(/_/g, " ")}</option>)}</select></label>
                          <label className="block"><span className="label text-muted">Reviewer name / study ID (not verified)</span><input className="mt-1 min-h-11 w-full min-w-0 border-2 border-ink bg-paper px-2.5 text-[15px]" name="reviewer" minLength={2} required /></label>
                          <label className="flex items-center gap-2 self-end text-sm"><input type="checkbox" name="independent" /> I declare I am independent of the method author</label>
                          <label className="block"><span className="label text-muted">Target commit</span><input className="mt-1 min-h-11 w-full min-w-0 border-2 border-ink bg-paper px-2.5 text-[15px]" name="targetCommit" required /></label>
                          <label className="block"><span className="label text-muted">Tool version</span><input className="mt-1 min-h-11 w-full min-w-0 border-2 border-ink bg-paper px-2.5 text-[15px]" name="toolVersion" required /></label>
                          <label className="block sm:col-span-2"><span className="label text-muted">Environment</span><input className="mt-1 min-h-11 w-full min-w-0 border-2 border-ink bg-paper px-2.5 text-[15px]" name="environment" placeholder="OS, browser, viewport, device" required /></label>
                          <label className="block sm:col-span-2"><span className="label text-muted">Evidence title</span><input className="mt-1 min-h-11 w-full min-w-0 border-2 border-ink bg-paper px-2.5 text-[15px]" name="title" placeholder="Browser run, protocol review…" /></label>
                          <label className="block sm:col-span-2"><span className="label text-muted">Immutable reference (optional; e.g. commit/path or private registry ID)</span><input className="mt-1 min-h-11 w-full min-w-0 border-2 border-ink bg-paper px-2.5 text-[15px]" name="reference" /></label>
                          <label className="block sm:col-span-2"><span className="label text-muted">Limitations / what this evidence does not show</span><input className="mt-1 min-h-11 w-full min-w-0 border-2 border-ink bg-paper px-2.5 text-[15px]" name="limitation" /></label>
                          <button className="btn btn-primary justify-self-start" type="submit">Hash and attach</button>
                        </form>
                      </details>
                    </li>;
                  })}
                </ol>
              </section>)}
            </div>
          </details>;
        })}
      </div>
      <p className="mt-8 max-w-4xl border-l-4 border-hold pl-4 text-sm text-ink-2">Pilot safety: this is an untrusted local ledger, not an audit trail. Anyone with browser access can alter it; reviewer identity, consent and independence are unverified; attached files are not uploaded. Use synthetic test artifacts only. Do not report this prototype as having secured the Drive application or run validation research.</p>
    </section>
  );
}
