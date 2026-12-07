"use client";

import Link from "next/link";
import { Code2,  CircleHelp, Home, Play, Layers3 } from "lucide-react";

export default function Navbar() {
  return (
    <header className="sticky top-0 z-50 border-b border-[#292d48] bg-[#101629]/95 backdrop-blur-xl">
      <nav className="mx-auto flex h-[78px] max-w-[1700px] items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex shrink-0 items-center gap-3">
          <Code2 size={43} strokeWidth={2.5} className="text-[#08bdeb]" />
          <span className="leading-none">
            <span className="block text-2xl font-extrabold tracking-tight">
              <span className="text-white">Code</span><span className="text-[#9145f5]">Phase</span>
            </span>
            <span className="mt-1 block text-[10px] tracking-[2px] text-[#b4bed8]">ONLINE COMPILER</span>
          </span>
        </Link>

        <div className="hidden items-center gap-2 md:flex">
          <Link href="/" className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#6420c7] to-[#45208e] px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-purple-950/30">
            <Home size={19} fill="currentColor" /> Home
          </Link>
          <a href="#compiler" className="inline-flex items-center gap-3 rounded-xl px-5 py-3 text-sm text-[#d1d8eb] transition hover:bg-white/5 hover:text-white">
            <Play size={19} fill="currentColor" /> Compiler
          </a>
          <a href="#phases" className="inline-flex items-center gap-3 rounded-xl px-5 py-3 text-sm text-[#d1d8eb] transition hover:bg-white/5 hover:text-white">
            <Layers3 size={22} /> Compiler Phases
          </a>
        </div>

        <div className="flex items-center gap-4 sm:gap-7">
          
          <a href="#about" aria-label="Help and about" className="text-white transition hover:text-[#08bdeb]">
            <CircleHelp size={27} />
          </a>
        </div>
      </nav>
    </header>
  );
}
