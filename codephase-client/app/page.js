"use client";
import { useState } from "react";
import { defaultCodes } from "@/lib/samples";

export default function Home() {
  const [language, setLanguage] = useState("c");

  return (
    <div className="p-4">
      <h1 className="text-xl font-bold">CodePhase</h1>
      <select
        value={language}
        onChange={(e) => setLanguage(e.target.value)}
        className="my-2 rounded border px-2 py-1"
      >
        <option value="c">C</option>
        <option value="cpp">C++</option>
        <option value="java">Java</option>
      </select>
      <pre className="rounded bg-gray-100 p-3 text-sm">{defaultCodes[language]}</pre>
    </div>
  );
}