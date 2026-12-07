"use client";

import { useEffect, useRef, useState } from "react";
import {
  Play, RotateCcw, Code2, Terminal, Trash2, Lightbulb, ArrowRight,
} from "lucide-react";
import Navbar from "@/components/Navbar";
import LanguageSelector from "@/components/LanguageSelector";
import CodeEditor from "@/components/CodeEditor";
import CompilerPhases from "@/components/CompilerPhases";
import { defaultCodes } from "@/lib/samples";
import { runCode, getPhases, checkHealth } from "@/lib/api";

export default function HomePage() {
  const [language, setLanguage] = useState("c");
  const [code, setCode] = useState(defaultCodes.c);
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [hasError, setHasError] = useState(false);
  const [loading, setLoading] = useState(false);
  const [online, setOnline] = useState(null);
  const [phases, setPhases] = useState(null);
  const inputRef = useRef(null);

  useEffect(() => {
    checkHealth().then(setOnline);
  }, []);

  function changeLanguage(nextLanguage) {
    setLanguage(nextLanguage);
    setCode(defaultCodes[nextLanguage]);
    setOutput("");
    setHasError(false);
    setPhases(null);
  }

  function resetEditor() {
    setCode(defaultCodes[language]);
    setInput("");
    setOutput("");
    setHasError(false);
    setPhases(null);
  }

  async function runProgram() {
    const requiresInput = /\b(scanf|cin|nextInt|nextDouble|nextFloat|nextLine|next)\b/.test(code);
    if (requiresInput && !input.trim()) {
      setHasError(true);
      setOutput("Input required first!\nPlease enter your input values in the 'Input (stdin)' box (e.g. 10 20), then click 'Run Code'.");
      inputRef.current?.focus();
      return;
    }

    setLoading(true);
    setOutput("");
    setPhases(null);
    try {
      const [result, phaseResult] = await Promise.all([
        runCode(language, code, input),
        getPhases(language, code),
      ]);
      setOutput(result.output);
      setHasError(!result.ok);
      setPhases(
        phaseResult.failedAt === undefined
          ? { failedAt: 1, error: phaseResult.error || "Phase analysis request failed" }
          : phaseResult
      );
      setOnline(true);
    } catch {
      setOutput("Cannot reach the server.\nIs it running on port 5000? (cd codephase-server, npm run dev)");
      setHasError(true);
      setOnline(false);
    }
    setLoading(false);
  }

  return (
    <main className="min-h-screen overflow-hidden bg-[#0c0f19] text-slate-100">
      <Navbar />

      <div className="mx-auto max-w-[1700px] px-4 pb-6 pt-7 sm:px-6 lg:px-7">
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1fr)_440px]">
          <div className="min-w-0">
            <section className="relative mb-6 flex flex-col justify-between gap-5 px-1 sm:flex-row sm:items-center">
              <div className="pointer-events-none absolute -right-10 -top-16 h-64 w-64 rounded-full bg-violet-700/10 blur-3xl" />
              <div className="relative">
                <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl">
                  Online <span className="bg-gradient-to-r from-[#9b4dff] to-[#7137ed] bg-clip-text text-transparent">Compiler</span>
                </h1>
                <p className="mt-2 text-base text-[#b4bed8] sm:text-lg">
                  Write, compile and execute your programs with ease.
                </p>
                <div className="mt-3 h-1 w-20 rounded-full bg-gradient-to-r from-[#08bdeb] to-[#7c2ff2]" />
              </div>

              <div className="relative inline-flex w-fit items-center gap-3 rounded-full border border-[#6d45c9] bg-[#151a30]/90 px-5 py-3 text-sm shadow-[0_0_25px_rgba(124,47,242,0.12)]">
                <span
                  className={`h-3 w-3 rounded-full ${
                    online === null
                      ? "bg-yellow-400"
                      : online
                      ? "bg-green-400 shadow-[0_0_12px_#22e66b]"
                      : "bg-red-500"
                  }`}
                />
                <span className="font-medium">
                  CodePhase v1.0 · {online === null ? "Checking..." : online ? "Backend connected" : "Backend offline"}
                </span>
              </div>
            </section>

            <section id="compiler" className="overflow-hidden rounded-2xl border border-[#51418a] bg-[#151a30] shadow-[0_15px_55px_rgba(0,0,0,0.22)]">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#39365f] bg-gradient-to-r from-[#171c34] to-[#12182b] px-4 py-3 sm:px-6">
                <div className="flex items-center gap-3">
                  <Code2 className="text-[#08bdeb]" size={27} />
                  <span className="font-bold">Code Editor</span>
                </div>

                <div className="flex flex-1 flex-wrap items-center justify-end gap-2 sm:gap-4">
                  <LanguageSelector language={language} setLanguage={changeLanguage} />
                  <button
                    onClick={resetEditor}
                    className="inline-flex items-center gap-2 rounded-xl border border-[#555174] px-3 py-2.5 text-sm text-slate-200 transition hover:border-violet-400 hover:bg-violet-500/10"
                  >
                    <RotateCcw size={17} /> <span>Reset</span>
                  </button>
                  <button
                    onClick={runProgram}
                    disabled={loading}
                    className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#852cf5] to-[#328bff] px-4 py-2.5 text-sm font-bold text-white shadow-[0_5px_22px_rgba(124,47,242,0.28)] transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    <span>{loading ? "Running..." : "Run Code"}</span>
                    <Play size={16} fill="currentColor" />
                  </button>
                </div>
              </div>

              <div className="p-2 sm:p-3">
                <CodeEditor language={language} code={code} setCode={setCode} />
              </div>
              <div className="flex items-center justify-between border-t border-[#39365f] px-5 py-2.5 text-xs text-[#8792b2]">
                <span>{language.toUpperCase()}</span>
                <span>Monaco Editor</span>
              </div>
            </section>

            <section className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="rounded-2xl border border-[#39365f] bg-[#151a30] p-3">
                <div className="mb-3 flex items-center gap-3 px-1">
                  <Terminal size={23} className="text-[#328bff]" />
                  <h2 className="font-bold">Input (stdin)</h2>
                </div>
                <textarea
                  ref={inputRef}
                  value={input}
                  onChange={(event) => setInput(event.target.value)}
                  rows={5}
                  placeholder="Enter your input here..."
                  className="min-h-[145px] w-full resize-y rounded-xl border border-[#303653] bg-[#090d18] p-4 font-mono text-sm leading-6 text-slate-200 outline-none placeholder:text-[#8d96b0] focus:border-[#328bff]"
                />
              </div>

              <div className="rounded-2xl border border-[#39365f] bg-[#151a30] p-3">
                <div className="mb-3 flex items-center justify-between px-1">
                  <div className="flex items-center gap-3">
                    <Terminal size={24} className="text-[#08bdeb]" />
                    <h2 className="font-bold">Output</h2>
                  </div>
                  <button
                    onClick={() => {
                      setOutput("");
                      setHasError(false);
                    }}
                    aria-label="Clear output"
                    className="rounded-md p-1 text-[#9ca7c2] transition hover:bg-white/5 hover:text-white"
                  >
                    <Trash2 size={20} />
                  </button>
                </div>
                <pre
                  className={`min-h-[145px] whitespace-pre-wrap break-words rounded-xl border border-[#303653] bg-[#090d18] p-4 font-mono text-sm leading-6 ${
                    hasError ? "text-red-400" : "text-green-400"
                  }`}
                >
                  {output || <span className="text-[#8d96b0]">Your program output will appear here...</span>}
                </pre>
              </div>
            </section>
          </div>

          <aside className="min-w-0 space-y-5">
            <CompilerPhases phases={phases} loading={loading} />

            <section className="relative isolate overflow-hidden rounded-2xl border border-[#328bff] bg-gradient-to-br from-[#171d39] via-[#171a36] to-[#20205a] p-5">
              <div className="pointer-events-none absolute -right-12 -top-16 -z-10 h-48 w-48 rotate-12 rounded-[35px] bg-gradient-to-br from-[#a42cff]/90 to-[#328bff]/80 blur-[1px]" />
              <div className="pointer-events-none absolute -bottom-20 right-10 -z-10 h-36 w-56 -rotate-12 rounded-[40px] bg-[#4532d8]/70 blur-[1px]" />
              <div className="flex items-center gap-3">
                <Lightbulb size={28} className="text-yellow-300" />
                <h2 className="text-lg font-bold">Learn Compiler Construction</h2>
              </div>
              <p className="mt-3 text-sm leading-6 text-[#c3cbe0]">
                Explore all six phases of compiler design and understand how your code is transformed.
              </p>
              <a
                href="#phases"
                className="mt-4 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#852cf5] to-[#5946ed] px-5 py-3 text-sm font-bold text-white transition hover:brightness-110"
              >
                Explore More <ArrowRight size={16} />
              </a>
            </section>
          </aside>
        </div>
      </div>

      <footer className="relative mt-2 flex min-h-16 items-center justify-center border-t border-[#292d48] px-4 py-5 text-center text-xs text-[#aeb8d2]">
        <span>© 2026 CodePhase. Online Compiler and Compiler Construction Learning Platform.</span>
        <div className="pointer-events-none absolute left-0 top-1/2 hidden h-8 w-32 -translate-y-1/2 border-b-2 border-violet-600/60 sm:block" />
        <div className="pointer-events-none absolute right-0 top-1/2 hidden h-8 w-32 -translate-y-1/2 border-b-2 border-violet-600/60 sm:block" />
      </footer>
    </main>
  );
}