exports.notFound = (_req, res) => res.status(404).json({ error: "Route not found" });

exports.errorHandler = (err, _req, res, _next) => {
  console.error(err);
  res.status(err.status || 500).json({ ok: false, output: "Server error: " + err.message });
};
