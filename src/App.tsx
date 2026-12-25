import { Decisions, SecondReview, SkillReview, ThirdReview } from "./components/Docs";
import { Hero } from "./components/Hero";
import { Kit } from "./components/Kit";
import { Method } from "./components/Method";
import { Prompts } from "./components/Prompts";
import { Rail } from "./components/Rail";
import { Roadmap } from "./components/Roadmap";
import { Rules } from "./components/Rules";
import { Toolchain } from "./components/Toolchain";
import { ValidationLab } from "./components/ValidationLab";
import { Verdict } from "./components/Verdict";
import { AppProvider } from "./lib/store";

const sources: [string, string][] = [
  ["saaf-tripwire (method origin)", "https://github.com/knarayanareddy/saaf-tripwire"],
  ["BuBBliK's thread: 8 skills for better-looking sites", "https://x.com/k1rallik/status/2132227610235355458"],
  ["Impeccable", "https://github.com/pbakaus/impeccable"],
  ["UI UX Pro Max", "https://github.com/nextlevelbuilder/ui-ux-pro-max-skill"],
  ["Taste Skill", "https://github.com/Leonxlnx/taste-skill"],
  ["Anthropic frontend-design", "https://github.com/anthropics/skills/tree/main/skills/frontend-design"],
  ["Emil Kowalski skills", "https://github.com/emilkowalski/skills"],
  ["Vercel Web Interface Guidelines", "https://vercel.com/design/guidelines"],
  ["shadcn/ui skills", "https://ui.shadcn.com/docs/skills"],
  ["Figma implement-design", "https://github.com/figma/mcp-server-guide"],
  ["ui-ux-ai-slop-fixer", "https://github.com/SEOKLZ/ui-ux-ai-slop-fixer"],
  ["WCAG 2.2 Quick Reference", "https://www.w3.org/WAI/WCAG22/quickref/"],
];

function Footer() {
  return (
    <footer className="border-t-[3px] border-ink py-12">
      <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <div>
          <h2 className="display text-4xl">Honest limits</h2>
          <ul className="mt-3 list-disc space-y-2 pl-5 text-[15px] text-ink-2 marker:text-ink">
            <li>
              The post's links are shortened and the article it mentions ("more prompts below") could not be read, so the prompts here are
              original, built from the method and the skills' own documentation.
            </li>
            <li>
              Skills, rule counts and flags are as of this research. Re-read each upstream README before depending on one.
            </li>
            <li>
              The static scanner is regex-based and approximate by design: a hit is a candidate, a clean scan is not a clean UI. The CLI is the
              reference implementation; the browser scanner mirrors it.
            </li>
            <li>Score weights are local triage conventions, not validated UX metrics. There is no target rejection rate: every candidate must be independently tested and reported honestly.</li>
          </ul>
        </div>
        <div>
          <h2 className="display text-4xl">Sources</h2>
          <ul className="mt-3 list-none columns-1 gap-8 p-0 text-[14px] sm:columns-2">
            {sources.map(([t, u]) => (
              <li key={u} className="mb-1.5 break-inside-avoid">
                <a href={u} rel="noreferrer" className="inline-block py-1 underline decoration-wire decoration-2 underline-offset-4 hover:bg-wire">
                  {t}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <p className="mono mt-10 text-[12px] text-muted">UI Tripwire · observed, not inferred · the source-only self-scan found no P0–P2 candidates; this is not a rendered UI or accessibility audit.</p>
    </footer>
  );
}

export default function App() {
  return (
    <AppProvider>
      <a
        href="#main"
        className="absolute left-2 top-2 z-50 -translate-y-20 bg-ink px-4 py-2 font-semibold text-paper focus:translate-y-0"
      >
        Skip to content
      </a>
      <Rail />
      <main id="main" className="px-5 sm:px-8 lg:ml-[272px] lg:px-12 xl:px-16">
        <div className="mx-auto max-w-[1120px]">
          <Hero />
          <Method />
          <Roadmap />
          <Rules />
          <Toolchain />
          <Prompts />
          <Verdict />
          <Kit />
          <ValidationLab />
          <SkillReview />
          <Decisions />
          <SecondReview />
          <ThirdReview />
          <Footer />
        </div>
      </main>
    </AppProvider>
  );
}
