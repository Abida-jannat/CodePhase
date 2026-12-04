import LanguageSelector from "./LanguageSelector";

export default function Navbar({ language, onLanguageChange, onRun, loading }) {
  return (
    <nav className="flex items-center gap-3 border-b bg-white px-4 py-3">
      <h1 className="flex-1 text-lg font-bold">CodePhase</h1>
      <LanguageSelector language={language} onChange={onLanguageChange} />
      <button
        onClick={onRun}
        disabled={loading}
        className="rounded bg-blue-600 px-4 py-1 font-semibold text-white disabled:opacity-50"
      >
        {loading ? "Running..." : "▶ Run"}
      </button>
    </nav>
  );
}