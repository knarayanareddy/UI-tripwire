import raw from "../../repo-kit/rules/ui-tripwire-rules.json";
import type { BasisDefinition, Rule, RuleBasis, Severity } from "./types";

export const rules = raw.rules as unknown as Rule[];
export const severityNotes = raw.severities as Record<Severity, string>;
export const basisDefinitions = raw.basis_definitions as Record<RuleBasis, BasisDefinition>;
export const basisOrder: RuleBasis[] = ["accessibility-standard", "published-guidance", "tool-heuristic", "author-judgment"];

export const categories = Array.from(new Set(rules.map((r) => r.category)));

export const sevOrder: Severity[] = ["P0", "P1", "P2", "P3"];
export const sevName: Record<Severity, string> = {
  P0: "Blocking",
  P1: "Major",
  P2: "Minor",
  P3: "Polish",
};
export const sevWeight: Record<Severity, number> = { P0: 10, P1: 5, P2: 2, P3: 1 };

export function scoreOf(counts: Record<Severity, number>) {
  const score = Math.max(
    0,
    100 - (counts.P0 * 10 + counts.P1 * 5 + counts.P2 * 2 + counts.P3 * 1)
  );
  let verdict: "BLOCKED" | "FIX FIRST" | "REVIEW" | "CLEAN";
  if (counts.P0 > 0) verdict = "BLOCKED";
  else if (counts.P1 > 0) verdict = "FIX FIRST";
  else if (counts.P2 > 0) verdict = "REVIEW";
  else verdict = "CLEAN";
  return { score, verdict };
}
