// Runs all 6 phases and returns one JSON result
const { lex } = require("./lexer");
const { parse, toTree, drawTree } = require("./parser");
const { analyzeSemantics } = require("./semantic");
const { genTAC, formatTAC } = require("./tac");
const { optimizeProgram } = require("./optimizer");
const { codegen } = require("./codegen");

function analyzeCode(language, code) {
  const res = {
    failedAt: null, error: null,
    tokens: [], tree: null, treeText: "",
    symbols: [], semanticLog: [],
    tac: [], optimized: [], target: [], stats: {},
  };
  let stage = 1;

  try {
    // Phase 1: lexical analysis
    const tokens = lex(code);
    if (!tokens.length) throw new Error("Lexical error: empty program");
    res.tokens = tokens.map((t) => ({ type: t.t, lexeme: t.v, line: t.line }));

    // Phase 2: syntax analysis
    stage = 2;
    const prog = parse(tokens);
    res.tree = toTree(prog);
    res.treeText = drawTree(res.tree);

    // Phase 3: semantic analysis
    stage = 3;
    const sem = analyzeSemantics(prog, language);
    res.symbols = sem.symbols;
    res.semanticLog = sem.log;
    if (sem.errors.length) throw new Error(sem.errors.join("\n"));

    // Phase 4: intermediate code
    stage = 4;
    const tac = genTAC(prog);
    res.tac = tac.map(formatTAC);

    // Phase 5: optimization
    stage = 5;
    const opt = genTAC(optimizeProgram(prog));
    res.optimized = opt.map(formatTAC);
    res.stats = { before: tac.length, after: opt.length };

    // Phase 6: code generation
    stage = 6;
    res.target = codegen(opt, language);
  } catch (e) {
    res.failedAt = stage;
    res.error = e.message;
  }
  return res;
}

module.exports = { analyzeCode };