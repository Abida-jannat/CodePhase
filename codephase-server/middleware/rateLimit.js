module.exports = function rateLimit({ windowMs = 60000, max = 30 } = {}) {
  const hits = new Map();
  setInterval(() => hits.clear(), windowMs).unref();
  return (req, res, next) => {
    const n = (hits.get(req.ip) || 0) + 1;
    hits.set(req.ip, n);
    if (n > max) {
      return res.status(429).json({ ok: false, output: "Too many requests. Please wait a minute." });
    }
    next();
  };
};
