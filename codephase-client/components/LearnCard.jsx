import { Lightbulb, ArrowRight } from "lucide-react";

export default function LearnCard() {
  return (
    <section className="rounded-2xl border border-blue-500/40 bg-[#0b1237] p-5">
      <div className="mb-2 flex items-center gap-3">
        <Lightbulb size={22} className="text-yellow-400" />
        <h2 className="text-lg font-semibold">Learn Compiler Construction</h2>
      </div>
      <p className="mb-4 text-sm text-slate-300">
        Explore all six phases of compiler design and understand how your code is transformed.
      </p>
      <a
        href="#phases"
        className="inline-flex items-center gap-2 rounded-lg bg-violet-600 px-4 py-2 text-sm font-semibold hover:bg-violet-500"
      >
        Explore More <ArrowRight size={16} />
      </a>
    </section>
  );
}