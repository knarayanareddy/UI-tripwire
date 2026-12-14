import { phases } from "../data/roadmap";
import { tools } from "../data/toolchain";
import type { Tool } from "../data/types";
import { useApp } from "../lib/store";
import { CodeBlock, SectionHead } from "./ui";

function ToolRow({ t, i }: { t: Tool; i?: number }) {
  const { goPhase } = useApp();
  return (
    <li className="grid gap-x-8 gap-y-2 border-b-2 border-ink py-5 lg:grid-cols-[minmax(0,15rem)_1fr]">
      <div>
        {i !== undefined && (
          <p className="display text-[2.6rem] leading-none text-ink/55" aria-hidden="true">
            {i}
          </p>
        )}
        <h4 className="display text-[1.7rem] leading-[0.98]">
          <a
            href={t.url}
            className="underline decoration-wire decoration-4 underline-offset-4 hover:bg-wire focus-visible:bg-wire"
            rel="noreferrer"
          >
            {t.name}
          </a>
        </h4>
        <p className="mt-1 text-[13px] text-muted">{t.author}</p>
        <p className="mt-2 text-[14px] font-semibold">{t.role}</p>
      </div>
      <div className="min-w-0">
        <p className="max-w-[70ch] text-[15px] leading-relaxed text-ink-2">{t.use}</p>
        {t.note && <p className="mt-1.5 max-w-[70ch] text-[13px] text-muted">Note: {t.note}</p>}
        {t.install && (
          <div className="mt-3 max-w-[760px]">
            <CodeBlock code={t.install} label="install" />
          </div>
        )}
        <p className="mt-3 flex flex-wrap items-center gap-1.5 text-[13px] text-ink-2">
          Used in phase
          {t.phases.map((n) => (
            <button
              key={n}
              type="button"
              onClick={() => goPhase(n)}
              title={phases[n].title}
              aria-label={`Phase ${n}: ${phases[n].title}`}
              className="press mono min-h-8 min-w-8 border-2 border-ink bg-paper px-1.5 text-[12px] hover:bg-wire"
            >
              {n}
            </button>
          ))}
        </p>
      </div>
    </li>
  );
}

export function Toolchain() {
  const post = tools.filter((t) => t.kind === "post");
  const found = tools.filter((t) => t.kind === "found");
  const std = tools.filter((t) => t.kind === "standard");
  return (
    <section id="toolchain" aria-labelledby="toolchain-title" className="py-16">
      <SectionHead
        id="toolchain"
        index="04"
        title="Toolchain"
        lede={
          <>
            The eight skills from the thread, matched to the phase each one serves, plus what a deeper dive turned up: more slop catalogues, and the
            standards a review has to be grounded in. These projects move fast: re-check upstream before relying on a count or a flag.
          </>
        }
      />

      <h3 className="display text-4xl">The eight from the thread</h3>
      <p className="mt-1 max-w-[70ch] text-[14px] text-muted">
        The post's links are shortened, so I matched each named skill to its upstream repository by name. Verify the repo owner before you install.
      </p>
      <ol className="mt-3 list-none border-t-2 border-ink p-0">
        {post.map((t, i) => (
          <ToolRow key={t.id} t={t} i={i + 1} />
        ))}
      </ol>

      <h3 className="display mt-14 text-4xl">Found in the deep dive</h3>
      <ul className="mt-3 list-none border-t-2 border-ink p-0">
        {found.map((t) => (
          <ToolRow key={t.id} t={t} />
        ))}
      </ul>

      <h3 className="display mt-14 text-4xl">Standards and conventional tooling</h3>
      <ul className="mt-3 list-none border-t-2 border-ink p-0">
        {std.map((t) => (
          <ToolRow key={t.id} t={t} />
        ))}
      </ul>
    </section>
  );
}
