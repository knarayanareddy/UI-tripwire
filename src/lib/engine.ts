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
  return text.slice(start, end).trim().slice(0, 160);
}

const MAX_TAG_CHARS = 4000;
const MAX_PER_RULE = 25;

/** Mirrors mask_tags() in the Python CLI: hide ">" that does not close a tag, keeping offsets. */
export function maskTags(text: string): string {
  const out = text.split("");
  let budget = 4 * text.length + MAX_TAG_CHARS;
  const opening = /(?<![A-Za-z0-9_)\]])<[A-Za-z]/g;
  while (budget > 0 && opening.exec(text) !== null) {
    let quote = "";
    let depth = 0;
    const hidden: number[] = [];
    const start = opening.lastIndex;
    const limit = Math.min(text.length, start + MAX_TAG_CHARS);
    let i = start;
    for (; i < limit; i++) {
      const ch = text[i];
      if (quote) {
        if (ch === quote) quote = "";
        else if (ch === ">") hidden.push(i);
      } else if (ch === '"' || ch === "'" || (ch === "`" && depth > 0)) quote = ch;
      else if (ch === "{") depth++;
      else if (ch === "}") depth--;
      else if (ch === ">") {
        if (depth <= 0) {
          for (const index of hidden) out[index] = "\u0001";
          break;
        }
        const before = text[i - 1];
        const after = text[i + 1];
        if (before === "=" || (before === " " && (after === " " || after === "="))) hidden.push(i);
      } else if (ch === "<" && depth <= 0) break;
    }
    budget -= Math.min(i, limit - 1) - start + 1;
  }
  return out.join("");
}

/** Mirrors exemption_unit() in the Python CLI: the line of the match, or the CSS block it opens. */
function exemptionUnit(text: string, index: number, maxLines = 20): string {
  let start = text.lastIndexOf("\n", index - 1) + 1;
  let end = text.indexOf("\n", start);
  if (end === -1) end = text.length;
  // a bare CSS `outline:` declaration walks back to the line that opened its block
  if (/^\s*outline(?:-style|-width)?\s*:[^"'<>{}]*$/.test(text.slice(start, end))) {
    let pos = start;
    for (let n = 0; n < maxLines && pos > 0; n++) {
      const previous = text.slice(0, pos - 1).lastIndexOf("\n") + 1;
      const line = text.slice(previous, pos);
      if (line.includes("}")) break;
      pos = previous;
      if (line.includes("{")) {
        start = pos;
        end = text.indexOf("\n", start);
        break;
      }
    }
  }
  const count = (s: string, c: string) => s.split(c).length - 1;
  for (let n = 0; n < maxLines; n++) {
    const unit = text.slice(start, end);
    if (count(unit, "{") <= count(unit, "}")) return unit;
    const next = text.indexOf("\n", end + 1);
    if (next === -1) return text.slice(start);
    end = next;
  }
  return text.slice(start, end);
}

/**
 * Mirrors the CLI's matching for a single file: `unless` is checked per match unless the rule
 * is file- or project-scoped. Parity is enforced by tests/test-engine-parity.mjs.
 */
export function scanText(text: string): Hit[] {
  const hits: Hit[] = [];
  let masked: string | null = null;
  for (const { rule, re, unless } of compiled) {
    const subject = rule.pattern?.startsWith("<") ? (masked ??= maskTags(text)) : text;
    const wholeFile = rule.scope === "project" || rule.unless_scope === "file";
    if (unless && wholeFile && unless.test(subject)) continue;
    re.lastIndex = 0;
    const seen = new Set<number>();
    let m: RegExpExecArray | null;
    let count = 0;
    while (count < MAX_PER_RULE && (m = re.exec(subject)) !== null) {
      if (m[0] === "") {
        re.lastIndex++;
        continue;
      }
      if (unless && !wholeFile && unless.test(exemptionUnit(text, m.index))) continue;
      count++;
      const line = lineOf(text, m.index);
      if (!seen.has(line)) {
        seen.add(line);
        hits.push({ rule, line, evidence: lineText(text, m.index) });
      }
      if (rule.scope === "project") break;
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
