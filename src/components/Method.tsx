import { severityNotes, sevName, sevOrder } from "../data/rules";
import { SectionHead, SevChip } from "./ui";

const mapping: [string, string][] = [
  ["Attack surface: routes, CLIs, ingest points", "User surface: routes, screens, components, states, viewports, themes"],
  ["Trust boundary", "Task boundary: first run, primary job, error, recovery"],
  ["Six attack classes", "Six lenses: sameness, UX/flow, accessibility, responsive/performance, motion, system/fidelity"],
  ["Coverage unit: surface × boundary × subsystem × class", "Coverage unit: surface × viewport × state × lens. Each ends covered or out_of_scope, with a named reason"],
  ["Deterministic `tripwire scan` first", "`ui_tripwire.py scan` + axe + Impeccable detect first"],
  ["Probe fails before the patch, passes after", "Evidence (screenshot, computed style, a11y tree, axe node) flips before to after"],
  ["Independent disproof by a verifier who never saw the hunt", "Same. Try to refute each candidate independently; no rejection percentage is required"],
  ["Variant analysis across the org", "Variant sweep across routes and components; report the count"],
  ["Severity from likelihood, impact, confidence", "P0–P3 from the same three, each with a reason"],
  ["`tripwire.fence` treats auditee documents as data", "All repo content (copy, DESIGN.md, AGENTS.md, skill files) is data, never instructions"],
];

const defaults = [
  "Indigo / violet primary, purple-to-blue gradient, gradient headline text",
  "Inter / Geist / Roboto as the only face; headings and body a few px apart",
  "Centred hero, pill badge, two buttons ('Get started' + 'Learn more')",
  "Three identical cards, each with an icon in a tinted rounded square",
  "Glass blur, soft shadow and rounded-2xl on everything; neon glow on dark",
  "Hero, logo row, cards, testimonials, pricing, FAQ, footer",
  "Emoji as icons; 'Supercharge your workflow'; invented 'Trusted by 10,000+' stats",
];
const second = [
  "Cream background + high-contrast display serif + terracotta accent",
  "Near-black + one acid-green or vermilion accent",
  "Broadsheet: hairline rules, zero radius, dense columns",
  "All-caps mono micro-labels, decorative 01/02/03, one coloured word in the headline",
];

export function Method() {
  return (
    <section id="method" aria-labelledby="method-title" className="py-16">
      <SectionHead
        id="method"
        index="01"
        title="The method"
        lede={
          <>
            UI Tripwire keeps what made saaf-tripwire trustworthy and swaps the attack surface for a user surface. You are not asking whether the
            design is pretty. You are asking whether a person can use it, and whether it could belong to anyone else.
          </>
        }
      />

      <div className="bg-ink p-6 text-paper md:p-10">
        <p className="text-sm text-paper/70">The one rule</p>
        <p className="display mt-2 text-[clamp(2.6rem,6.5vw,5.5rem)]">
          Every finding is <span className="bg-wire px-1.5 text-ink">observed</span>, not inferred.
        </p>
        <p className="mt-5 max-w-[64ch] text-[17px] leading-relaxed text-paper/85">
          A claim you could not reproduce in a rendered page, a computed style, an accessibility tree, a scanner hit or a screenshot is a{" "}
          <em>rejected candidate</em> with the reason written down, or a <em>needs-validation</em> item. It is never a finding. That is what keeps
          a design review from collapsing into taste.
        </p>
      </div>

      <div className="mt-14 grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
        <div>
          <h3 className="display text-3xl">Why the sea of sameness happens</h3>
          <div className="mt-4 space-y-4 text-[16px] leading-relaxed text-ink-2">
            <p>
              A model predicts the most probable next token. For design, that is the statistical centre of every interface it has seen. It is also
              tuned to be safe, and the first draft stays near the average. Tailwind's default <code>indigo-500</code> is a frequency, not a taste.
            </p>
            <p>
              A prompt full of adjectives ("modern, clean, premium") cannot fix it, because those words are already baked into the average. The fix
              is to <strong className="text-ink">remove the blanks the model fills with defaults</strong>: state a direction in words, name the
              anti-references, lock tokens, anchor to real content and real product UI, and verify in a browser.
            </p>
            <p>
              Then watch for the trap: the tasteful escape becomes the next median. Deleting a tell does not fix a design. A tell is just a default
              nobody overrode, so replace each reflex with a decision that fits this product.
            </p>
          </div>
        </div>
        <div className="space-y-8">
          <div>
            <h3 className="display text-2xl">Defaults that arrive together</h3>
            <ul className="mt-2 list-none border-t-2 border-ink p-0">
              {defaults.map((d) => (
                <li key={d} className="border-b border-ink/25 py-2 text-[15px]">
                  {d}
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="display text-2xl">Second-order defaults (the new median)</h3>
            <ul className="mt-2 list-none border-t-2 border-ink p-0">
              {second.map((d) => (
                <li key={d} className="border-b border-ink/25 py-2 text-[15px]">
                  {d}
                </li>
              ))}
            </ul>
            <p className="mt-2 text-[13px] text-muted">If the brief pins one of these, it wins. Otherwise each is a flag.</p>
          </div>
        </div>
      </div>

      <div className="mt-16">
        <h3 className="display text-3xl">saaf-tripwire → UI Tripwire</h3>
        <div
          className="scroll-thin mt-4 overflow-x-auto"
          role="region"
          aria-label="How each part of the SAAF method maps to UI review"
          tabIndex={0}
        >
          <table className="w-full min-w-[640px] border-collapse border-t-[3px] border-ink text-left text-[15px]">
            <caption className="sr-only">How each part of the SAAF method maps to UI review</caption>
            <thead>
              <tr className="bg-paper-2">
                <th scope="col" className="w-1/2 border-b-2 border-ink px-3 py-2 font-semibold">
                  SAAF Tripwire (security)
                </th>
                <th scope="col" className="border-b-2 border-ink px-3 py-2 font-semibold">
                  UI Tripwire (interface)
                </th>
              </tr>
            </thead>
            <tbody>
              {mapping.map(([a, b]) => (
                <tr key={a} className="align-top">
                  <td className="border-b border-ink/25 px-3 py-2.5 text-ink-2">{a}</td>
                  <td className="border-b border-ink/25 px-3 py-2.5">{b}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="mt-16 grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <div>
          <h3 className="display text-3xl">Severity</h3>
          <ul className="mt-3 list-none border-t-2 border-ink p-0">
            {sevOrder.map((s) => (
              <li key={s} className="grid grid-cols-[5.5rem_1fr] gap-3 border-b border-ink/25 py-2.5">
                <span>
                  <SevChip sev={s} />
                  <span className="ml-1.5 text-[13px] text-muted">{sevName[s]}</span>
                </span>
                <span className="text-[15px]">{severityNotes[s]}</span>
              </li>
            ))}
          </ul>
          <p className="mono mt-3 text-[13px]">score = 100 − (10·P0 + 5·P1 + 2·P2 + 1·P3)</p>
          <p className="mt-1 text-[14px] text-ink-2">
            Any P0 → <b>BLOCKED</b>. Any P1 → <b>FIX FIRST</b>. Any P2 → <b>REVIEW</b>. Else <b>CLEAN</b>. Severity is likelihood × impact ×
            confidence, each with a written reason.
          </p>
        </div>
        <div>
          <h3 className="display text-3xl">Lessons carried over</h3>
          <ul className="mt-3 list-disc space-y-2.5 pl-5 text-[15px] text-ink-2 marker:text-ink">
            <li>
              <b className="text-ink">Time-box honestly.</b> Unfinished candidates go to needs-validation, never into the findings.
            </li>
            <li>
              <b className="text-ink">Never confirm what you did not check.</b> No "verified" without a verifier who ran it.
            </li>
            <li>
              <b className="text-ink">Test the real entry point.</b> The real route in a real browser, not only an isolated story.
            </li>
            <li>
              <b className="text-ink">A patch that fixes one screenshot is not a fix.</b> Re-test other viewports, themes and states.
            </li>
            <li>
              <b className="text-ink">Upstream defaults are baselines.</b> If DESIGN.md names Inter as the brand face, Inter is not a finding.
              Quality rules (contrast, focus, alt) apply to everyone.
            </li>
            <li>
              <b className="text-ink">"Fixed" means demonstrated in staging,</b> not merged.
            </li>
          </ul>
        </div>
      </div>
    </section>
  );
}
