const LANGS = require("../config/languages");

const MAX_CODE = 50000; // characters
const MAX_STDIN = 10000;

module.exports = function validateCode(req, res, next) {
  const { language, code, stdin = "" } = req.body || {};
  const fail = (msg) => res.status(400).json({ ok: false, output: msg, error: msg });

  if (!Object.hasOwn(LANGS, language)) return fail("Unsupported language. Use c, cpp or java.");
  if (typeof code !== "string" || !code.trim()) return fail("Code is empty.");
  if (code.length > MAX_CODE) return fail(`Code is too long (max ${MAX_CODE} characters).`);
  if (String(stdin).length > MAX_STDIN) return fail(`Input is too long (max ${MAX_STDIN} characters).`);

  req.validated = { language, code, stdin: String(stdin) };
  next();
};
