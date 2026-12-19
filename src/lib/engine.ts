import { rules } from "../data/rules";
import type { Rule, Severity } from "../data/types";

export interface Hit {
  rule: Rule;
  line: number;
  evidence: string;
}

interface Compiled {
  rule: Rule;
  re: RegExp;
  unless: RegExp | null;
}

export interface CompileFailure {
  ruleId: string;
  message: string;
}

const compiled: Compiled[] = [];
export const compileFailures: CompileFailure[] = [];
for (const rule of rules) {
  if (rule.detect !== "static" || !rule.pattern) continue;
  const f = (rule.flags ?? "").replace(/[^iu]/g, "");
  try {
    compiled.push({
      rule,
      re: new RegExp(rule.pattern, f + "g"),
      unless: rule.unless ? new RegExp(rule.unless, f) : null,
    });
  } catch (err) {
    // a rule that cannot compile in this engine is skipped; the Python CLI is the reference implementation
    compileFailures.push({ ruleId: rule.id, message: err instanceof Error ? err.message : String(err) });
  }
}

export const staticRuleCount = compiled.length;

function lineOf(text: string, index: number) {
  let n = 1;
  for (let i = 0; i < index; i++) if (text.charCodeAt(i) === 10) n++;
  return n;
}

function lineText(text: string, index: number) {
  const start = text.lastIndexOf("\n", index - 1) + 1;
  let end = text.indexOf("\n", index);
  if (end === -1) end = text.length;
  return text.slice(start, end).trim().slice(0, 140);
}

/** Mirrors scripts/ui_tripwire.py: absence rules fire only if `unless` never matches; one hit per rule per line. */
export function scanText(text: string): Hit[] {
  const hits: Hit[] = [];
  for (const { rule, re, unless } of compiled) {
    if (unless && unless.test(text)) continue;
    re.lastIndex = 0;
    const seen = new Set<number>();
    let m: RegExpExecArray | null;
    let count = 0;
    while ((m = re.exec(text)) !== null && count < 25) {
      if (m[0] === "") {
        re.lastIndex++;
        continue;
      }
      const line = lineOf(text, m.index);
      if (!seen.has(line)) {
        seen.add(line);
        hits.push({ rule, line, evidence: lineText(text, m.index) });
        count++;
      }
      if (unless) break;
    }
  }
  const order: Record<Severity, number> = { P0: 0, P1: 1, P2: 2, P3: 3 };
  return hits.sort((a, b) => order[a.rule.severity] - order[b.rule.severity] || a.line - b.line);
}

export const SAMPLE = `<!-- Paste your JSX / HTML / CSS here. This sample is deliberately sloppy. -->
<html>
<head><title>Acme</title></head>
<body>
<section className="min-h-screen bg-gradient-to-r from-indigo-500 to-purple-600 text-center">
  <span className="rounded-full backdrop-blur">✨ New: AI-powered</span>
  <h1 className="bg-clip-text text-transparent text-gray-400 font-['Inter']">
    Supercharge your workflow
  </h1>
  <div onClick={() => go()} className="outline-none transition-all ease-in animate-pulse">
    Get Started
  </div>
  <button><X className="h-4 w-4" /></button>
  <div className="grid md:grid-cols-3 gap-6">
    <div className="size-12 rounded-xl bg-indigo-100 flex items-center justify-center">⚡</div>
  </div>
  <p>Trusted by 10,000+ teams</p>
  <input placeholder="Email" />
  <img src="/hero.png" />
  <a href="#">Learn More</a>
</section>
</body>
</html>`;
