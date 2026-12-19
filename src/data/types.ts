export interface Step {
  id: string;
  title: string;
  /** one-line reason this step exists */
  why: string;
  subs: string[];
  /** optional command(s) or prompt fragment */
  cmd?: string;
}

export interface Phase {
  n: number;
  id: string;
  title: string;
  /** what the same phase is called in the SAAF method */
  saaf: string;
  goal: string;
  time: string;
  lens: "setup" | "scan" | "judge" | "report" | "fix";
  tools: string[];
  outputs: string[];
  gate: string[];
  steps: Step[];
  prompt: string;
}

export type Severity = "P0" | "P1" | "P2" | "P3";

export type RuleBasis = "accessibility-standard" | "published-guidance" | "tool-heuristic" | "author-judgment";

export interface BasisDefinition {
  label: string;
  claim: string;
}

export interface Rule {
  id: string;
  name: string;
  category: string;
  severity: Severity;
  detect: "static" | "rendered" | "judgment";
  kinds?: "web" | "style" | "all";
  pattern?: string;
  unless?: string;
  unless_scope?: "file";
  flags?: string;
  scope?: "file" | "project";
  basis: RuleBasis;
  basis_note: string;
  applies_when: string;
  min_reviewers: number;
  why: string;
  fix: string;
  how?: string;
  refs?: string[];
}

export interface Tool {
  id: string;
  name: string;
  author: string;
  url: string;
  kind: "post" | "found" | "standard";
  role: string;
  use: string;
  install?: string;
  phases: number[];
  note?: string;
}
