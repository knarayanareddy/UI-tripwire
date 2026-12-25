import type { ReactNode } from "react";
import decisions from "../../docs/DECISIONS.md?raw";
import vetting from "../../docs/SKILL-VETTING.md?raw";
import review14 from "../../docs/REVIEW-1.4.md?raw";
import review13 from "../../docs/REVIEW-1.3.md?raw";
import { SectionHead } from "./ui";

/** Renders only the markdown used by the docs above: ##, paragraphs, lists, tables, code, bold, links. */
function inline(text: string): ReactNode[] {
  return text.split(/(`[^`]+`|\*\*[^*]+\*\*|\[[^\]]+\]\(https:\/\/[^)\s]+\))/g).map((part, i) => {
    if (part.startsWith("`")) return <code key={i} className="mono bg-paper-3 px-1 text-[0.9em] [overflow-wrap:anywhere]">{part.slice(1, -1)}</code>;
    if (part.startsWith("**")) return <strong key={i}>{part.slice(2, -2)}</strong>;
    const link = /^\[([^\]]+)\]\((.+)\)$/.exec(part);
    if (link) return <a key={i} href={link[2]} rel="noreferrer" className="underline decoration-wire decoration-2 underline-offset-4 hover:bg-wire">{link[1]}</a>;
    return part;
  });
}

const cells = (row: string) => row.slice(1, -1).split("|").map((c) => c.trim());

function Block({ block, label }: { block: string; label: string }) {
  const lines = block.split("\n");
  if (lines[0].startsWith("|")) {
    const [head, , ...rows] = lines;
    return (
      <div className="scroll-thin overflow-x-auto" tabIndex={0} role="region" aria-label={`${label} table`}>
        <table className="w-full min-w-[640px] border-collapse text-left text-[14px]">
          <thead>
            <tr className="border-b-[3px] border-ink">
              {cells(head).map((c, i) => <th key={i} className="p-2 align-bottom">{inline(c)}</th>)}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, r) => (
              <tr key={r} className="border-b border-ink/25">
                {cells(row).map((c, i) => <td key={i} className="p-2 align-top first:whitespace-nowrap">{inline(c)}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }
  if (/^(- |\d+\. )/.test(lines[0])) {
    const List = lines[0].startsWith("-") ? "ul" : "ol";
    return (
      <List className={`max-w-[72ch] space-y-1.5 pl-5 ${List === "ul" ? "list-disc" : "list-decimal"}`}>
        {lines.map((line, i) => <li key={i}>{inline(line.replace(/^(- |\d+\. )/, ""))}</li>)}
      </List>
    );
  }
  return <p className="max-w-[72ch]">{inline(block)}</p>;
}

function Markdown({ source }: { source: string }) {
  const parts = source.trim().split(/^## /m).filter(Boolean);
  return (
    <div className="border-t-[3px] border-ink">
      {parts.map((part, index) => {
        const [title, ...rest] = part.split("\n");
        const blocks = rest.join("\n").trim().split(/\n{2,}/);
        return (
          <details key={title} open={index === 0} className="group border-b-2 border-ink">
            <summary className="flex min-h-12 cursor-pointer items-center justify-between gap-3 py-3 hover:bg-paper-2">
              <h3 className="text-[17px] font-semibold">{inline(title)}</h3>
              <span aria-hidden="true" className="inline-block transition-transform duration-150 group-open:rotate-90">▸</span>
            </summary>
            <div className="space-y-3 pb-5 text-[15px] leading-relaxed text-ink-2">
              {blocks.map((block, i) => <Block key={i} block={block} label={title} />)}
            </div>
          </details>
        );
      })}
    </div>
  );
}

export function SkillReview() {
  return (
    <section id="skill-review" aria-labelledby="skill-review-title" className="py-16">
      <SectionHead id="skill-review" index="09" title="Skill review" lede="Ten skills from a popular post, read at source. Should any of them be part of this kit?" />
      <Markdown source={vetting} />
    </section>
  );
}

export function Decisions() {
  return (
    <section id="decisions" aria-labelledby="decisions-title" className="py-16">
      <SectionHead id="decisions" index="10" title="Decisions" lede="What the end-to-end review found, what changed, why, what it costs and what is still open." />
      <Markdown source={decisions} />
    </section>
  );
}

export function SecondReview() {
  return (
    <section id="review-1-3" aria-labelledby="review-1-3-title" className="py-16">
      <SectionHead id="review-1-3" index="11" title="Gate review 1.3" lede="A second end-to-end pass: two silent P1 passes, the exit-code contract, and every decision behind the fixes." />
      <Markdown source={review13} />
    </section>
  );
}

export function ThirdReview() {
  return (
    <section id="review-1-4" aria-labelledby="review-1-4-title" className="py-16">
      <SectionHead id="review-1-4" index="12" title="Review 1.4" lede="The ten skills re-checked, five scanner defects fixed, and the reasoning and cost of every decision." />
      <Markdown source={review14} />
    </section>
  );
}
