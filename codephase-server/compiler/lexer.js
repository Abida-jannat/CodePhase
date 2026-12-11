// Phase 1: Lexical Analysis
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


const OPERATORS = /^(<<=|>>=|\+\+|--|->|::|&&|\|\||==|!=|<=|>=|\+=|-=|\*=|\/=|%=|&=|\|=|\^=|<<|>>|[+\-*/%=<>(){};,.%\[\]&|!^~?:])/;

function countLines(text) {
  return (text.match(/\n/g) || []).length;
}

// Main lexer function
function lex(source) {
  const tokens = [];

  let position = 0;
  let line = 1;

  while (position < source.length) {

    const remaining = source.slice(position);

    const spaces = remaining.match(/^\s+/);

    if (spaces) {
      line += countLines(spaces[0]);
      position += spaces[0].length;
      continue;
    }

    const tokenLine = line;

    if (remaining.startsWith("//")) {
      const comment = remaining.match(/^\/\/[^\n]*/)[0];

      position += comment.length;
      continue;
    }

    if (remaining.startsWith("/*")) {
      const comment = remaining.match(/^\/\*[\s\S]*?\*\//);

      if (!comment) {
        throw new Error(`Unclosed comment at line ${line}`);
      }

      line += countLines(comment[0]);
      position += comment[0].length;
      continue;
    }

    const preprocessor = remaining.match(/^#[^\n]*/);

    if (preprocessor) {
      tokens.push({
        t: "Preprocessor",
        v: preprocessor[0],
        line: tokenLine
      });

      position += preprocessor[0].length;
      continue;
    }

    const string = remaining.match(
      /^(?:"(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*')/
    );

    if (string) {
      tokens.push({
        t: "String",
        v: string[0],
        line: tokenLine
      });

      position += string[0].length;
      continue;
    }

    const number = remaining.match(/^\d+\.?\d*/);

    if (number) {
      tokens.push({
        t: "Number",
        v: number[0],
        line: tokenLine
      });

      position += number[0].length;
      continue;
    }

    const word = remaining.match(/^[A-Za-z_]\w*/);

    if (word) {
      const value = word[0];

      const type = KEYWORDS.has(value)
        ? "Keyword"
        : "Identifier";

      tokens.push({
        t: type,
        v: value,
        line: tokenLine
      });

      position += value.length;
      continue;
    }

    const operator = remaining.match(OPERATORS);

    if (operator) {
      tokens.push({
        t: "Operator",
        v: operator[0],
        line: tokenLine
      });

      position += operator[0].length;
      continue;
    }

    throw new Error(
      `Lexical error: unexpected character '${source[position]}' at line ${line}`
    );
  }

  return tokens;
}

module.exports = { lex };
