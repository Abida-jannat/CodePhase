"use client";

import { ChevronDown } from "lucide-react";

export default function LanguageSelector({ language, setLanguage }) {
  return (
    <div className="relative">
      <select
        value={language}
        onChange={(event) => setLanguage(event.target.value)}
        aria-label="Select programming language"
        className="min-w-[112px] appearance-none rounded-xl border border-[#414365] bg-[#11182c] py-3 pl-4 pr-10 text-sm font-semibold text-white outline-none transition focus:border-[#08bdeb]"
      >
        <option value="c">🔵　C</option>
        <option value="cpp">🟦　C++</option>
        <option value="java">☕　Java</option>
      </select>
      <ChevronDown size={16} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[#aeb8d2]" />
    </div>
  );
}
