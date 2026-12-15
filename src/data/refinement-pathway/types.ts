export type Status =
  | "not_started"
  | "in_progress"
  | "blocked"
  | "done"
  | "not_applicable"
  | "out_of_scope";

export const STATUSES: Status[] = [
  "not_started",
  "in_progress",
  "blocked",
  "done",
  "not_applicable",
  "out_of_scope",
];

export const STATUS_LABEL: Record<Status, string> = {
  not_started: "Not started",
  in_progress: "In progress",
  blocked: "Blocked",
  done: "Done · evidenced",
  not_applicable: "Not applicable",
  out_of_scope: "Out of scope",
};

/** Statuses that need a written reason (and an approver/owner). */
export const NEEDS_REASON: Status[] = [
  "blocked",
  "not_applicable",
  "out_of_scope",
];

export type Sub = {
  id: string;
  text: string;
  /** What artifact must exist before this can be marked done. */
  evidence: string;
  /** The observable condition that makes the evidence a pass. */
  pass: string;
};

export type Step = {
  id: string;
  title: string;
  why: string;
  /** Which of the five known gaps this step closes (0 = foundation). */
  gaps: number[];
  subs: Sub[];
};

export type Phase = {
  id: string;
  title: string;
  goal: string;
  gate: string;
  steps: Step[];
};

type SubTuple = [text: string, evidence: string, pass: string];

const LETTERS = "abcdefghij";

export function step(
  id: string,
  title: string,
  why: string,
  gaps: number[],
  subs: SubTuple[],
): Step {
  return {
    id,
    title,
    why,
    gaps,
    subs: subs.map(([text, evidence, pass], i) => ({
      id: `${id}.${LETTERS[i]}`,
      text,
      evidence,
      pass,
    })),
  };
}

export const GAPS: { n: number; short: string; quote: string }[] = [
  {
    n: 1,
    short: "Progress tied to evidence",
    quote:
      "Keep roadmap progress tied to evidence for each step; a parent step’s status shouldn’t imply its sub-steps are complete.",
  },
  {
    n: 2,
    short: "Explicit evidence and pass criteria",
    quote:
      "Make the expected evidence and pass criteria explicit for every rule, especially judgment-based ones.",
  },
  {
    n: 3,
    short: "Automation is a signal, not a guarantee",
    quote:
      "Treat automated accessibility and performance results as signals, not conformance or user-outcome guarantees.",
  },
  {
    n: 4,
    short: "Tailored scope, with reasons",
    quote:
      "Tailor the roadmap to the product and record what is out of scope, blocked, or not applicable.",
  },
  {
    n: 5,
    short: "Validated on real builds and people",
    quote:
      "Validate the method on a few different builds, ideally with independent reviewers and actual users where appropriate.",
  },
];
