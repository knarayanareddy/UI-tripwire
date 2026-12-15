import { PHASES_A } from "./phases-a";
import { PHASES_B } from "./phases-b";
import type { Phase } from "./types";

export const VALIDATION_PHASES: Phase[] = [...PHASES_A, ...PHASES_B];
export const VALIDATION_SUBSTEPS = VALIDATION_PHASES.flatMap((phase) =>
  phase.steps.flatMap((step) => step.subs.map((sub) => ({ ...sub, phaseId: phase.id, stepId: step.id }))),
);
