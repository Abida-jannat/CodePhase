const router = require("express").Router();
const validateCode = require("../middleware/validateCode");
const { analyze } = require("../services/compiler.service");

router.post("/phases", validateCode, (req, res, next) => {
  try {
    const { language, code } = req.validated;
    res.json(analyze(language, code));
  } catch (err) {
    next(err);
  }
});

module.exports = router;
