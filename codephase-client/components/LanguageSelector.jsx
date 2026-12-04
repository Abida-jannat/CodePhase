
"use client";

import { ChevronDown, Code2 } from "lucide-react";

export default function LanguageSelector({
  language,
  setLanguage,
}) {
  return (
    <div className="flex items-center gap-2">
      <Code2 size={17} className="text-lime-400" />

      <select
        value={language}
        onChange={(e) => setLanguage(e.target.value)}
        className="bg-[#1f2937] text-white border border-gray-700 rounded-lg px-3 py-2 text-sm outline-none focus:border-lime-400"
      >
        <option value="c">C</option>
        <option value="cpp">C++</option>
        <option value="java">Java</option>
      </select>
    </div>
  );
}
