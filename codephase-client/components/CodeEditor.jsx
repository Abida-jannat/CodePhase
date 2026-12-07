"use client";

import Editor from "@monaco-editor/react";

export default function CodeEditor({ language, code, setCode }) {
  const editorLanguage = { c: "c", cpp: "cpp", java: "java" };

  function handleEditorMount(editor, monaco) {
    monaco.editor.defineTheme("codephase-dark", {
      base: "vs-dark",
      inherit: true,
      rules: [
        { token: "comment", foreground: "75819D", fontStyle: "italic" },
        { token: "keyword", foreground: "36BDF2" },
        { token: "string", foreground: "F5D76E" },
        { token: "number", foreground: "B68CFF" },
      ],
      colors: {
        "editor.background": "#090D18",
        "editor.foreground": "#E7EAF4",
        "editorLineNumber.foreground": "#7D86A3",
        "editorLineNumber.activeForeground": "#D7DDF0",
        "editorCursor.foreground": "#08BDEB",
        "editor.selectionBackground": "#44307880",
        "editor.lineHighlightBackground": "#151A2A",
        "editorIndentGuide.background": "#252B40",
        "editorIndentGuide.activeBackground": "#51418A",
      },
    });
    monaco.editor.setTheme("codephase-dark");
  }

  return (
    <div className="overflow-hidden rounded-xl border border-[#303653] bg-[#090d18]">
      <Editor
        height="365px"
        language={editorLanguage[language]}
        theme="codephase-dark"
        value={code}
        onChange={(value) => setCode(value ?? "")}
        onMount={handleEditorMount}
        options={{
          minimap: { enabled: false },
          fontSize: 15,
          lineNumbers: "on",
          roundedSelection: true,
          scrollBeyondLastLine: false,
          automaticLayout: true,
          tabSize: 4,
          padding: { top: 18, bottom: 18 },
          wordWrap: "on",
          fontFamily: "Consolas, 'Courier New', monospace",
          cursorBlinking: "smooth",
          smoothScrolling: true,
          renderLineHighlight: "all",
        }}
      />
    </div>
  );
}
