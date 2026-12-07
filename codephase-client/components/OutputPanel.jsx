import { Terminal, Trash2 } from "lucide-react";

export default function OutputPanel({ result, onClear }) {
  const color = !result ? "text-slate-500" : result.ok ? "text-green-400" : "text-red-400";
  return (
    <section className="rounded-2xl border border-white/10 bg-[#0b1030]/80">
      <div className="flex items-center gap-3 border-b border-white/10 px-4 py-3">
        <Terminal size={18} className="text-cyan-400" />
        <h2 className="mr-auto font-semibold">Output</h2>
        <button onClick={onClear} aria-label="Clear output">
          <Trash2 size={18} className="text-slate-400 hover:text-white" />
        </button>
      </div>
      <pre className={`h-40 overflow-auto p-4 font-mono text-sm ${color}`}>
        {result ? result.output : "Output will appear here"}
      </pre>
    </section>
  );
}