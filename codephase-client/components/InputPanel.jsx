import { Keyboard } from "lucide-react";

export default function InputPanel({ value, onChange }) {
  return (
    <section className="rounded-2xl border border-white/10 bg-[#0b1030]/80">
      <div className="flex items-center gap-3 border-b border-white/10 px-4 py-3">
        <Keyboard size={18} className="text-cyan-400" />
        <h2 className="font-semibold">Input (stdin)</h2>
      </div>
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Enter your input here..."
        className="h-40 w-full resize-none bg-transparent p-4 font-mono text-sm outline-none placeholder:text-slate-500"
      />
    </section>
  );
}