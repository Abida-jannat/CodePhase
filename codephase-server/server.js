require("dotenv").config();
const express = require("express");
const cors = require("cors");
const rateLimit = require("./middleware/rateLimit");
const { notFound, errorHandler } = require("./middleware/errorHandler");


const app = express();
app.use(cors());
app.use(express.json({ limit: "100kb" }));


app.get("/api/health", (_req, res) => res.json({ status: "ok" }));

app.use("/api", rateLimit({ windowMs: 60000, max: 30 }));
app.use("/api", require("./routes/run.routes"));
app.use("/api", require("./routes/phases.routes"));

app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`CodePhase server running on http://localhost:${PORT}`));
