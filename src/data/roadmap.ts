import { phasesA } from "./roadmapA";
import { phasesB } from "./roadmapB";
import type { Phase } from "./types";

export const phases: Phase[] = [...phasesA, ...phasesB];

export const subId = (stepId: string, i: number) => `${stepId}.${i + 1}`;

export const allSubIds: string[] = phases.flatMap((p) =>
  p.steps.flatMap((s) => s.subs.map((_, i) => subId(s.id, i)))
);

export const totals = {
  phases: phases.length,
  steps: phases.reduce((n, p) => n + p.steps.length, 0),
  subs: allSubIds.length,
};
