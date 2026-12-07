import {
  FileText, Share2, ShieldCheck, Network, Zap, Cpu, Layers3,
} from "lucide-react";

const phases = [
  { number: "01", title: "Lexical Analysis", subtitle: "Token generation", Icon: FileText, color: "#39E75F", glow: "rgba(57,231,95,.13)" },
  { number: "02", title: "Syntax Analysis", subtitle: "Parse tree construction", Icon: Share2, color: "#328BFF", glow: "rgba(50,139,255,.15)" },
  { number: "03", title: "Semantic Analysis", subtitle: "Type checking", Icon: ShieldCheck, color: "#B34DFF", glow: "rgba(179,77,255,.15)" },
  { number: "04", title: "Intermediate Code", subtitle: "IR generation", Icon: Network, color: "#F59E0B", glow: "rgba(245,158,11,.15)" },
  { number: "05", title: "Code Optimization", subtitle: "Optimize code", Icon: Zap, color: "#08C9D9", glow: "rgba(8,201,217,.15)" },
  { number: "06", title: "Code Generation", subtitle: "Generate target code", Icon: Cpu, color: "#84CC16", glow: "rgba(132,204,22,.15)" },
];

export default function CompilerPhases() {
  return (
    <section id="phases" className="overflow-hidden rounded-2xl border border-[#39365f] bg-[#11182b] shadow-[0_12px_40px_rgba(0,0,0,.2)]">
      <div className="flex items-center justify-between border-b border-[#303653] px-5 py-5">
        <div className="flex items-center gap-4">
          <Layers3 size={30} className="text-[#328bff]" />
          <h2 className="text-xl font-extrabold">Compiler Phases</h2>
        </div>
        <span className="rounded-full bg-[#5421a4]/60 px-3 py-1.5 text-xs font-semibold text-[#e6d8ff]">6 Phases</span>
      </div>

      <div className="relative space-y-0 px-5 py-4 sm:px-7">
        <div className="absolute bottom-12 left-[48px] top-12 w-px bg-gradient-to-b from-[#39e75f] via-[#9b45ef] to-[#08c9d9] sm:left-[55px]" />
        {phases.map(({ number, title, subtitle, Icon, color, glow }) => (
          <div key={number} className="relative flex min-h-[88px] items-center gap-4 sm:gap-5">
            <div className="z-10 flex w-9 shrink-0 items-center justify-center">
              <div className="flex h-[30px] w-[30px] items-center justify-center rounded-full border-2 bg-[#11182b] text-xs font-bold" style={{ borderColor: color, color }}>
                {number}
              </div>
            </div>
            <div className="flex h-[62px] w-[62px] shrink-0 items-center justify-center rounded-full" style={{ backgroundColor: glow }}>
              <Icon size={32} strokeWidth={2.2} style={{ color }} />
            </div>
            <div className="min-w-0">
              <h3 className="text-base font-bold text-white sm:text-lg">{title}</h3>
              <p className="mt-1 text-sm text-[#b4bed8]">{subtitle}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
