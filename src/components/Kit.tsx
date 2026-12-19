import { useMemo, useState } from "react";
import { kitFiles, kitPaths } from "../data/kit";
import { cn } from "../utils/cn";
import { CodeBlock, CopyButton, SectionHead } from "./ui";

const generated = new Set(["docs/ROADMAP.md", "docs/RULES.md", "docs/TOOLCHAIN.md", "prompts/PHASE-PROMPTS.md"]);

function saveBlob(name: string, blob: Blob) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  URL.revokeObjectURL(url);
}

const push = `# Extract the downloaded portable kit into a disposable review/tools directory
unzip ~/Downloads/ui-tripwire-kit.zip -d ./ui-tripwire-kit
cd ui-tripwire-kit

# Inspect the rules and try a static pass on a separate project
python3 -P scripts/ui_tripwire.py rules | head -20
python3 -P scripts/ui_tripwire.py scan /path/to/project --fail-on P1 --no-ignore

# The workflow is an inert template under github/workflows/.
# Copy it only after reviewing the permissions and replacing every SHA placeholder.`;

export function Kit() {
  const [sel, setSel] = useState("README.md");
  const [busy, setBusy] = useState(false);
  const content = kitFiles[sel] ?? "";
  const lines = content ? content.split("\n").length : 0;

  const tree = useMemo(() => {
    const out: { path: string; dir: string; name: string }[] = [];
    for (const p of kitPaths) {
      const i = p.lastIndexOf("/");
      out.push({ path: p, dir: i === -1 ? "" : p.slice(0, i), name: i === -1 ? p : p.slice(i + 1) });
    }
    return out;
  }, []);

  const downloadZip = async () => {
    setBusy(true);
    try {
      const JSZip = (await import("jszip")).default;
      const zip = new JSZip();
      for (const p of kitPaths) zip.file(p, kitFiles[p]);
      const blob = await zip.generateAsync({ type: "blob" });
      saveBlob("ui-tripwire-kit.zip", blob);
    } finally {
      setBusy(false);
    }
  };

  let lastDir: string | null = null;

  return (
    <section id="kit" aria-labelledby="kit-title" className="py-16">
      <SectionHead
        id="kit"
        index="07"
        title="Repo kit"
        lede={
          <>
            A portable review toolkit: method and roadmap docs, the master and per-phase prompts, the rule catalogue, Python scanner, agent
            skill, report and design-contract templates, Playwright examples, and an inert CI workflow template. {kitPaths.length} files, one download.
          </>
        }
      >
        <div className="mt-5 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={downloadZip}
            disabled={busy}
            className="press min-h-11 border-2 border-ink bg-ink px-5 font-semibold text-paper hover:bg-wire hover:text-ink disabled:opacity-60"
          >
            {busy ? "Packing…" : "Download ui-tripwire-kit.zip"}
          </button>
        </div>
      </SectionHead>

      <div className="grid border-[3px] border-ink lg:grid-cols-[18.5rem_minmax(0,1fr)]">
        <nav aria-label="Kit files" className="scroll-thin max-h-[300px] overflow-auto border-b-[3px] border-ink bg-paper-2 lg:max-h-[640px] lg:border-b-0 lg:border-r-[3px]">
          <ul className="m-0 list-none p-0 py-1">
            {tree.map((f) => {
              const header = f.dir !== lastDir ? f.dir : null;
              lastDir = f.dir;
              return (
                <li key={f.path}>
                  {header !== null && header !== "" && <p className="mono mt-2 px-3 pt-1 text-[12px] text-muted">{header}/</p>}
                  <button
                    type="button"
                    onClick={() => setSel(f.path)}
                    aria-current={sel === f.path ? "true" : undefined}
                    className={cn(
                      "flex min-h-9 w-full items-center justify-between gap-2 py-1.5 pr-3 text-left text-[14px] transition-colors duration-100",
                      f.dir ? "pl-6" : "pl-3",
                      sel === f.path ? "bg-wire font-semibold" : "hover:bg-paper-3"
                    )}
                  >
                    <span className="mono [overflow-wrap:anywhere]">{f.name}</span>
                    {generated.has(f.path) && <span className="text-[12px] text-muted">generated</span>}
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b-[3px] border-ink px-3 py-2">
            <p className="mono text-[13px]">
              {sel} <span className="text-muted">· {lines} lines · {(content.length / 1024).toFixed(1)} KB</span>
            </p>
            <div className="flex gap-2">
              <CopyButton text={content} label="Copy file" />
              <button
                type="button"
                onClick={() => saveBlob(sel.split("/").pop() || "file.txt", new Blob([content], { type: "text/plain" }))}
                className="press min-h-8 border-2 border-ink bg-paper px-2.5 text-[13px] font-semibold hover:bg-wire"
              >
                Download file
              </button>
            </div>
          </div>
          <pre
            tabIndex={0}
            role="region"
            aria-label={`Contents of ${sel}`}
            className="scroll-thin m-0 h-[520px] overflow-auto bg-ink p-4 text-[12.5px] leading-relaxed text-paper lg:h-[580px]"
          >
            <code>{content || "(empty placeholder file)"}</code>
          </pre>
        </div>
      </div>

      <div className="mt-10 grid gap-6 lg:grid-cols-[minmax(0,18rem)_1fr]">
        <div>
          <h3 className="display text-3xl">Use the portable kit</h3>
          <p className="mt-2 text-[15px] text-ink-2">
            Extract it to a dedicated tooling directory or copy the reviewed docs and templates into an audit workspace. The workflow stays inert
            under <code className="mono bg-paper-3 px-1">github/workflows/</code>; only activate it after replacing placeholders with reviewed full SHAs.
          </p>
        </div>
        <CodeBlock code={push} label="git" />
      </div>
    </section>
  );
}
