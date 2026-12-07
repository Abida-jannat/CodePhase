const router = require("express").Router();
const validateCode = require("../middleware/validateCode");
const { runCode } = require("../services/runner.service");

router.post("/run", validateCode, async (req, res, next) => {
  try {
    const { language, code, stdin } = req.validated;
    res.json(await runCode(language, code, stdin));
  } catch (err) {
    next(err);
  }
});

module.exports = router;
