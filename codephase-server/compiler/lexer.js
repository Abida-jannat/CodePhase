// Phase 1: Lexical analysis - converts source code into tokens
const KEYWORDS = new Set([
  "int", "float", "double", "char", "void", "return",
  "class", "public", "static", "using", "namespace", "String",
]);
const RE = /\s*(?:(\/\/[^\n]*|\/\*[\s\S]*?\*\/)|(#[^\n]*)|("(?:[^"\\\n]|\\.)*")|(\d+\.?\d*)|([A-Za-z_]\w*)|(<<|>>|==|!=|<=|>=|[-+*\/=<>(){};,.%\[\]]))/y;
const count = (s) => (s.match(/\n/g) || []).length;

function lex(src) {
  const tokens = [];
  let i = 0, line = 1;
  while (i < src.length) {
    if (!/\S/.test(src.slice(i))) break;
    RE.lastIndex = i;
    const m = RE.exec(src);
    const lead = src.slice(i).match(/^\s*/)[0];
    if (!m) {
      throw new Error(`Lexical error: unexpected character '${src[i + lead.length]}' at line ${line + count(lead)}`);
    }
    const chunk = src.slice(i, RE.lastIndex);
    const tokLine = line + count(lead);
    line += count(chunk);
    i = RE.lastIndex;
    if (m[1]) continue; // comment

    const v = (m[2] || m[3] || m[4] || m[5] || m[6]).trim();
    const t = m[2] ? "Preprocessor"
      : m[3] ? "String"
      : m[4] ? "Number"
      : m[5] ? (KEYWORDS.has(v) ? "Keyword" : "Identifier")
      : "Operator";
    tokens.push({ t, v, line: tokLine });
  }
  return tokens;
}

module.exports = { lex };