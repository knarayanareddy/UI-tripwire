// Pure logic for the Validation Lab ledger. The component passes window.localStorage in.
export const PATHWAY_ID = "V0-V10";
export const PATHWAY_VERSION = "1";
export const APP_VERSION = "1.0.0";
export const SCHEMA_VERSION = 2;
export const LEGACY_KEY = "ui-tripwire-validation-lab-v1";
export const KEY = `ui-tripwire-validation-lab:v${SCHEMA_VERSION}:${PATHWAY_ID}@${PATHWAY_VERSION}`;
export const MIN_REVIEWERS = 2;

export type EvidenceResult = "pass" | "fail" | "inconclusive" | "not_tested";
export type Disposition = "not_started" | "in_progress" | "blocked" | "not_applicable" | "out_of_scope";
export type EffectiveStatus = Disposition | "done" | "failed" | "inconclusive" | "not_tested" | "stale";
export type EvidenceRecord = {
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
export type ProgressRecord = {
  status: Disposition;
  reason: string;
  approver: string;
  approvedAt: string;
  revisitTrigger: string;
  evidence: EvidenceRecord[];
};
export type Ledger = {
  schemaVersion: 2;
  pathwayId: string;
  pathwayVersion: string;
  currentTargetCommit: string;
  entries: Record<string, ProgressRecord>;
};
export type Counts = Record<EffectiveStatus, number>;
export interface LabStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}
export type LedgerExport = {
  exportedAt: string;
  mode: string;
  claimStatus: string;
  appVersion: string;
  schemaVersion: number;
  pathwayId: string;
  pathwayVersion: string;
  currentTargetCommit: string;
  entries: Record<string, ProgressRecord>;
};

export const DISPOSITIONS: Disposition[] = ["not_started", "in_progress", "blocked", "not_applicable", "out_of_scope"];
export const EXCLUSIONS: Disposition[] = ["blocked", "not_applicable", "out_of_scope"];
export const RESULTS: EvidenceResult[] = ["pass", "fail", "inconclusive", "not_tested"];
export const LABEL: Record<EffectiveStatus, string> = {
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
export const DISPOSITION_LABEL: Record<Disposition, string> = {
  not_started: LABEL.not_started,
  in_progress: LABEL.in_progress,
  blocked: LABEL.blocked,
  not_applicable: LABEL.not_applicable,
  out_of_scope: LABEL.out_of_scope,
};
export const blank: ProgressRecord = { status: "not_started", reason: "", approver: "", approvedAt: "", revisitTrigger: "", evidence: [] };

export function emptyLedger(): Ledger {
  return { schemaVersion: SCHEMA_VERSION, pathwayId: PATHWAY_ID, pathwayVersion: PATHWAY_VERSION, currentTargetCommit: "", entries: {} };
}

const isObject = (v: unknown): v is Record<string, unknown> => !!v && typeof v === "object" && !Array.isArray(v);
const isString = (v: unknown): v is string => typeof v === "string";

/** Strict YYYY-MM-DD check. Rejects dates that roll over, such as 2026-02-30. */
export function isValidDate(v: string): boolean {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(v);
  if (!match) return false;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
}

export function parseEvidence(raw: unknown): EvidenceRecord | null {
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

export function parseProgress(raw: unknown): ProgressRecord | null {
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
export function parseLedger(raw: unknown): Ledger | null {
  if (!isObject(raw)) return null;
  if (raw.schemaVersion !== SCHEMA_VERSION) return null;
  if (raw.pathwayId !== PATHWAY_ID || raw.pathwayVersion !== PATHWAY_VERSION) return null;
  if (!isString(raw.currentTargetCommit)) return null;
  if (!isObject(raw.entries)) return null;
  const entries: Record<string, ProgressRecord> = {};
  for (const [id, value] of Object.entries(raw.entries)) {
    // Reject keys that could alter the prototype of the entries object.
    if (id === "__proto__" || id === "constructor" || id === "prototype") return null;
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

export function readLedger(storage: LabStorage): { ledger: Ledger; invalid: boolean; legacy: boolean } {
  let invalid = false;
  let legacy = false;
  try {
    legacy = storage.getItem(LEGACY_KEY) !== null;
  } catch {
    legacy = false;
  }
  try {
    const raw = storage.getItem(KEY);
    if (!raw) return { ledger: emptyLedger(), invalid, legacy };
    const parsed = parseLedger(JSON.parse(raw));
    if (!parsed) invalid = true;
    return { ledger: parsed ?? emptyLedger(), invalid, legacy };
  } catch {
    return { ledger: emptyLedger(), invalid: true, legacy };
  }
}

export function saveLedger(ledger: Ledger, storage: LabStorage): boolean {
  try {
    storage.setItem(KEY, JSON.stringify(ledger));
    return true;
  } catch {
    return false;
  }
}

/** Remove only the v2 ledger. The legacy v1 key is never changed. */
export function clearLedger(storage: LabStorage): boolean {
  try {
    storage.removeItem(KEY);
    return true;
  } catch {
    return false;
  }
}

export function exclusionIssues(entry: ProgressRecord): string[] {
  const issues: string[] = [];
  if (entry.reason.trim().length < 10) issues.push("reason of at least 10 characters");
  if (entry.approver.trim().length < 2) issues.push("approver");
  if (!isValidDate(entry.approvedAt)) issues.push("date (YYYY-MM-DD)");
  if (entry.revisitTrigger.trim().length < 3) issues.push("revisit trigger");
  return issues;
}

/** Done is derived, never stored: latest evidence must be a pass, have complete
 *  context (commit, tool version, environment) and at least two distinct reviewers. */
export function deriveStatus(entry: ProgressRecord, ledger: Ledger): EffectiveStatus {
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

export function counts(ids: string[], ledger: Ledger): Counts {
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

export function buildExport(ledger: Ledger, exportedAt: string = new Date().toISOString()): LedgerExport {
  return {
    exportedAt,
    mode: "local prototype; unverified identities",
    claimStatus: "draft",
    appVersion: APP_VERSION,
    schemaVersion: SCHEMA_VERSION,
    pathwayId: PATHWAY_ID,
    pathwayVersion: PATHWAY_VERSION,
    currentTargetCommit: ledger.currentTargetCommit,
    entries: ledger.entries,
  };
}
