const { analyzeCode } = require("../compiler");

function analyze(language, code) {
  const start = Date.now();
  const result = analyzeCode(language, code);
  result.time = (Date.now() - start) / 1000;
  return result;
}

module.exports = { analyze };
