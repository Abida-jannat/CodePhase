"use client";
import { useEffect, useState } from "react";
import { Layers, FileText, Network, ShieldCheck, GitBranch, Zap, Cpu, Check, X } from "lucide-react";

const PHASES = [
  { title: "Lexical Analysis", sub: "Token generation", Icon: FileText, box: "bg-emerald-900/50 text-emerald-400", ring: "border-emerald-400 text-emerald-400" },
  { title: "Syntax Analysis", sub: "Parse tree construction", Icon: Network, box: "bg-blue-900/50 text-blue-400", ring: "border-blue-400 text-blue-400" },
  { title: "Semantic Analysis", sub: "Type checking", Icon: ShieldCheck, box: "bg-violet-900/50 text-violet-400", ring: "border-violet-400 text-violet-400" },
  { title: "Intermediate Code", sub: "IR generation", Icon: GitBranch, box: "bg-orange-900/50 text-orange-400", ring: "border-orange-400 text-orange-400" },
  { title: "Code Optimization", sub: "Optimize code", Icon: Zap, box: "bg-cyan-900/50 text-cyan-400", ring: "border-cyan-400 text-cyan-400" },
  { title: "Code Generation", sub: "Generate target code", Icon: Cpu, box: "bg-teal-900/50 text-teal-400", ring: "border-teal-400 text-teal-400" },
];

const PRE =
  "max-h-64 overflow-auto rounded-xl border border-[#303653] bg-[#090d18] p-3 font-mono text-xs leading-5 text-slate-200";

function statusOf(phases, n) {
  if (!phases) return "idle";
  if (phases.failedAt === null || phases.failedAt === undefined) return "done";
  if (n < phases.failedAt) return "done";
  if (n === phases.failedAt) return "failed";
  return "skipped";
}

function Detail({ index, phases, loading }) {
  const n = index + 1;
  const status = statusOf(phases, n);

  if (loading) return <p className="text-sm text-slate-400">Analyzing your code...</p>;
  if (!phases) return <p className="text-sm text-slate-400">Press Run Code to see the result of this phase.</p>;
  if (status === "skipped") {
    return (
      <p className="text-sm text-slate-400">
        Not reached, because phase {phases.failedAt} found an error.
      </p>
    );
  }

  const error =
    status === "failed" ? (
      <pre className="mb-3 whitespace-pre-wrap rounded-xl border border-red-500/40 bg-red-500/10 p-3 text-xs text-red-300">
        {phases.error}
      </pre>
    ) : null;

  if (index === 0) {
    if (!phases.tokens?.length) return error;
    return (
      <>
        {error}
        <div className="max-h-64 overflow-auto rounded-xl border border-[#303653]">
          <table className="w-full text-left text-xs">
            <thead className="sticky top-0 bg-[#1b2140] text-slate-300">
              <tr>
                <th className="px-3 py-2">#</th>
                <th className="px-3 py-2">Line</th>
                <th className="px-3 py-2">Type</th>
                <th className="px-3 py-2">Lexeme</th>
              </tr>
            </thead>
            <tbody>
              {phases.tokens.map((t, i) => (
                <tr key={i} className="border-t border-[#303653]">
                  <td className="px-3 py-1.5 text-slate-500">{i + 1}</td>
                  <td className="px-3 py-1.5">{t.line}</td>
                  <td className="px-3 py-1.5 text-cyan-300">{t.type}</td>
                  <td className="px-3 py-1.5 font-mono">{t.lexeme}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </>
    );
  }

  if (index === 1) {
    return (
      <>
        {error}
        {phases.treeText && <pre className={PRE}>{phases.treeText}</pre>}
      </>
    );
  }

  if (index === 2) {
    return (
      <>
        {error}
        {phases.symbols?.length > 0 && (
          <div className="mb-3 overflow-auto rounded-xl border border-[#303653]">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#1b2140] text-slate-300">
                <tr>
                  <th className="px-3 py-2">Name</th>
                  <th className="px-3 py-2">Type</th>
                  <th className="px-3 py-2">Initialized</th>
                  <th className="px-3 py-2">Scope</th>
                </tr>
              </thead>
              <tbody>
                {phases.symbols.map((s) => (
                  <tr key={s.name} className="border-t border-[#303653]">
                    <td className="px-3 py-1.5 font-mono">{s.name}</td>
                    <td className="px-3 py-1.5 text-violet-300">{s.type}</td>
                    <td className="px-3 py-1.5">{s.initialized ? "yes" : "no"}</td>
                    <td className="px-3 py-1.5">{s.scope}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {phases.semanticLog?.length > 0 && <pre className={PRE}>{phases.semanticLog.join("\n")}</pre>}
      </>
    );
  }

  if (index === 3) {
    return (
      <>
        {error}
        <pre className={PRE}>{phases.tac.map((l, i) => `${i + 1}: ${l}`).join("\n")}</pre>
      </>
    );
  }

  if (index === 4) {
    return (
      <>
        {error}
        {phases.stats?.before !== undefined && (
          <p className="mb-2 text-xs text-slate-300">
            Constant folding, constant propagation and dead code elimination:{" "}
            <span className="font-bold text-cyan-300">
              {phases.stats.before} → {phases.stats.after} instructions
            </span>
          </p>
        )}
        <pre className={PRE}>
          {phases.optimized.length
            ? phases.optimized.map((l, i) => `${i + 1}: ${l}`).join("\n")
            : "(nothing left to compute)"}
        </pre>
      </>
    );
  }

  return (
    <>
      {error}
      {phases.target?.length > 0 && <pre className={PRE}>{phases.target.join("\n")}</pre>}
    </>
  );
}

export default function CompilerPhases({ phases, loading }) {
  const [active, setActive] = useState(0);

 
  return (
    <section id="phases" className="rounded-2xl border border-[#39365f] bg-[#151a30]">
      <div className="flex items-center gap-3 border-b border-[#39365f] px-5 py-4">
        <Layers size={22} className="text-violet-400" />
        <h2 className="mr-auto text-lg font-bold">Compiler Phases</h2>
        <span className="rounded-full bg-violet-800/60 px-3 py-1 text-xs">6 Phases</span>
      </div>

      <ul className="flex flex-col gap-1 p-3">
        {PHASES.map(({ title, sub, Icon, box, ring }, i) => {
          const status = loading ? "idle" : statusOf(phases, i + 1);
          return (
            <li key={title}>
              <button
                onClick={() => setActive(i)}
                className={`flex w-full items-center gap-3 rounded-xl p-2 text-left transition hover:bg-white/5 ${
                  active === i ? "bg-white/5 ring-1 ring-violet-500/60" : ""
                } ${status === "skipped" ? "opacity-50" : ""}`}
              >
                <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border text-xs ${ring}`}>
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full ${box}`}>
                  <Icon size={20} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-semibold">{title}</span>
                  <span className="block text-sm text-slate-400">{sub}</span>
                </span>
                {status === "done" && <Check size={18} className="text-green-400" />}
                {status === "failed" && <X size={18} className="text-red-400" />}
              </button>
            </li>
          );
        })}
      </ul>

      <div className="border-t border-[#39365f] p-4">
        <h3 className="mb-3 text-sm font-bold text-slate-200">
          Phase {active + 1}: {PHASES[active].title}
        </h3>
        <Detail index={active} phases={phases} loading={loading} />
      </div>
    </section>
  );
}
