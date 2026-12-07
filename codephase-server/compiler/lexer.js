
// Phase 1: Lexical Analysis
// Converts source code into tokens

const KEYWORDS = new Set([
  "int", "float", "double", "char", "void", "return",
  "class", "public", "private", "protected", "static",
  "using", "namespace", "String", "if", "else",
  "for", "while", "do", "break", "continue",
  "switch", "case", "default", "const", "long",
  "short", "unsigned", "signed", "new", "this",
  "true", "false", "null", "boolean", "byte",
  "final", "import", "package", "extends",
  "implements", "try", "catch", "finally",
  "throw", "throws"
]);

// Recognize comments, strings, numbers, identifiers and operators
const RE =
  /\s*(?:(\/\/[^\n]*|\/\*[\s\S]*?\*\/)|(#[^\n]*)|("(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*')|(\d+\.?\d*)|([A-Za-z_]\w*)|(<<=|>>=|\+\+|--|->|::|&&|\|\||==|!=|<=|>=|\+=|-=|\*=|\/=|%=|&=|\|=|\^=|<<|>>|[+\-*/%=<>(){};,.%\[\]&|!^~?:]))/y;

const count = (s) => (s.match(/\n/g) || []).length;

function lex(src) {
  const tokens = [];

  let i = 0;
  let line = 1;

  while (i < src.length) {
    if (!/\S/.test(src.slice(i))) break;

    RE.lastIndex = i;

    const lead = src.slice(i).match(/^\s*/)[0];

    const m = RE.exec(src);

    if (!m) {
      throw new Error(
        `Lexical error: unexpected character '${src[i + lead.length]}' at line ${line + count(lead)}`
      );
    }

    const chunk = src.slice(i, RE.lastIndex);
    const tokLine = line + count(lead);

    line += count(chunk);
    i = RE.lastIndex;

    // Ignore comments
    if (m[1]) continue;

    const v = (m[2] || m[3] || m[4] || m[5] || m[6]).trim();

    const t = m[2]
      ? "Preprocessor"
      : m[3]
      ? "String"
      : m[4]
      ? "Number"
      : m[5]
      ? (KEYWORDS.has(v) ? "Keyword" : "Identifier")
      : "Operator";

    tokens.push({
      t,
      v,
      line: tokLine
    });
  }

  return tokens;
}

module.exports = { lex };