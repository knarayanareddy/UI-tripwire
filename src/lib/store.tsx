import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type Dispatch,
  type ReactNode,
  type SetStateAction,
} from "react";

export function useLocalState<T>(key: string, initial: T): [T, Dispatch<SetStateAction<T>>] {
  const [val, setVal] = useState<T>(() => {
    try {
      const raw = localStorage.getItem(key);
      return raw ? (JSON.parse(raw) as T) : initial;
    } catch {
      return initial;
    }
  });
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(val));
    } catch {
      /* storage unavailable: keep working in memory */
    }
  }, [key, val]);
  return [val, setVal];
}

export interface AuditCtx {
  repo: string;
  commit: string;
  product: string;
  audience: string;
  stack: string;
  depth: string;
}

export const defaultAudit: AuditCtx = {
  repo: "https://github.com/owner/project",
  commit: "<commit-sha>",
  product: "<one sentence: what it is and who it is for>",
  audience: "<primary users and context of use>",
  stack: "React + Vite + Tailwind",
  depth: "Full audit: all phases, evidence for every finding",
};

interface AppState {
  audit: AuditCtx;
  setAudit: (a: AuditCtx) => void;
  done: Record<string, true>;
  toggle: (id: string) => void;
  resetProgress: () => void;
  phase: number;
  setPhase: (n: number) => void;
  goPhase: (n: number) => void;
}

const Ctx = createContext<AppState | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [audit, setAudit] = useLocalState<AuditCtx>("ut:audit:v1", defaultAudit);
  const [done, setDone] = useLocalState<Record<string, true>>("ut:progress:v1", {});
  const [phase, setPhase] = useLocalState<number>("ut:phase:v1", 0);

  const toggle = useCallback(
    (id: string) =>
      setDone((d) => {
        const next = { ...d };
        if (next[id]) delete next[id];
        else next[id] = true;
        return next;
      }),
    [setDone]
  );
  const resetProgress = useCallback(() => setDone({}), [setDone]);
  const goPhase = useCallback(
    (n: number) => {
      setPhase(n);
      requestAnimationFrame(() => document.getElementById("roadmap")?.scrollIntoView());
    },
    [setPhase]
  );

  const value = useMemo(
    () => ({ audit, setAudit, done, toggle, resetProgress, phase, setPhase, goPhase }),
    [audit, setAudit, done, toggle, resetProgress, phase, setPhase, goPhase]
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useApp() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useApp outside provider");
  return v;
}

const swap = (t: string, k: string, v: string) => t.split(k).join(v);

export function fillPrompt(text: string, a: AuditCtx) {
  let out = text;
  out = swap(out, "{{REPO_URL}}", a.repo);
  out = swap(out, "{{COMMIT}}", a.commit);
  out = swap(out, "{{PRODUCT}}", a.product);
  out = swap(out, "{{AUDIENCE}}", a.audience);
  out = swap(out, "{{STACK}}", a.stack);
  out = swap(out, "{{DEPTH}}", a.depth);
  return out;
}

export function useActiveSection(ids: string[]) {
  const [active, setActive] = useState(ids[0]);
  useEffect(() => {
    const els = ids.map((id) => document.getElementById(id)).filter(Boolean) as HTMLElement[];
    const io = new IntersectionObserver(
      (entries) => {
        const vis = entries.filter((e) => e.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (vis[0]) setActive(vis[0].target.id);
      },
      { rootMargin: "-20% 0px -60% 0px", threshold: [0, 0.25, 0.5, 1] }
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [ids]);
  return active;
}
